// game.js — PRISM PAIRS state machine: 12 levels across 6 twin dioramas,
// seeded differences, picking by projected anchors, combo scoring,
// hints, timer pressure, campaign progress, and the render loop.

import { DioramaRenderer, projectPoint } from './renderer.js';
import { SCENE_BUILDERS, SCENE_NAMES } from './scenes.js';
import { buildTwinPair, mulberry32 } from './differences.js';
import { PrismAudio } from './audio.js';
import { Hud, el, renderCampaignMap } from './hud.js';

const DIFFS_PER_LEVEL = [5, 6, 6, 7, 7, 8, 7, 8, 8, 9, 9, 10];
const TIME_PER_LEVEL = [95, 100, 100, 110, 110, 120, 105, 115, 115, 125, 125, 140];
export const LEVELS = DIFFS_PER_LEVEL.map((diffs, i) => ({
  index: i, scene: i % 6, sceneName: SCENE_NAMES[i % 6] + (i >= 6 ? ' II' : ''),
  diffs, time: TIME_PER_LEVEL[i], seed: 20261215 + i * 7919,
}));

const params = new URLSearchParams(location.search);
const SHOT_MODE = params.has('shot');
const renderer = new DioramaRenderer(el('glCanvas'));
const hud = new Hud();
const audio = new PrismAudio();

const game = {
  state: 'tutorial', level: 0, scene: null, left: [], right: [], differences: [],
  found: 0, score: 0, combo: 0, bestCombo: 0, mistakes: 0, hints: 3,
  timeLeft: 0, timeTotal: 0, lastTickSecond: -1,
  vpLeft: null, vpRight: null, rectLeft: null, rectRight: null,
  foundMarkers: [], hintMarkers: null, hintUntil: 0, particles: [],
  progress: loadProgress(),
};

function loadProgress() {
  try {
    const raw = localStorage.getItem('prismPairsProgress');
    if (raw) return { stars: JSON.parse(raw).stars || [], unlockedAll: false };
  } catch (e) { /* storage unavailable: play session-only */ }
  return { stars: [], unlockedAll: false };
}
function saveProgress() {
  try { localStorage.setItem('prismPairsProgress', JSON.stringify({ stars: game.progress.stars })); }
  catch (e) { /* ignore */ }
}

// ---------- layout: rail + top bar frame the two twin panels ----------
function layoutPanels() {
  const W = window.innerWidth, H = window.innerHeight;
  renderer.resize(W, H);
  const fx = el('fxCanvas'); fx.width = W; fx.height = H;
  const x0 = 168 + 16, y0 = 74 + 14, gap = 34;
  const pw = (W - x0 - 16 - gap) / 2, ph = H - y0 - 16;
  game.rectLeft = { x: x0, y: y0, w: pw, h: ph };
  game.rectRight = { x: x0 + pw + gap, y: y0, w: pw, h: ph };
  for (const [node, r] of [[el('panelLeft'), game.rectLeft], [el('panelRight'), game.rectRight]]) {
    node.style.left = r.x + 'px'; node.style.top = r.y + 'px';
    node.style.width = r.w + 'px'; node.style.height = r.h + 'px';
  }
  const div = el('divider');
  div.style.left = (x0 + pw + gap / 2) + 'px';
  div.style.top = (y0 + ph / 2) + 'px';
}

// ---------- ambient particles (identical in both twins) ----------
function seedParticles(kind) {
  const rng = mulberry32(4242);
  game.particles = Array.from({ length: 110 }, () => ({
    x: -7 + rng() * 14, y: rng() * 6.5, z: -4 + rng() * 8,
    s: 0.5 + rng(), ph: rng() * Math.PI * 2, kind,
  }));
}
function stepParticles(dt, t) {
  for (const p of game.particles) {
    if (p.kind === 'snow') { p.y -= dt * 0.55 * p.s; p.x += Math.sin(t * 1.4 + p.ph) * dt * 0.35; }
    else if (p.kind === 'petal') { p.y -= dt * 0.42 * p.s; p.x += (0.35 + Math.sin(t * 2 + p.ph) * 0.4) * dt; }
    else { p.y += dt * 0.28 * p.s; p.x += Math.sin(t + p.ph) * dt * 0.2; }
    if (p.y < -0.2) p.y = 6.5;
    if (p.y > 6.8) p.y = 0;
    if (p.x > 7.4) p.x = -7.4;
  }
  return game.particles.map((p) => [p.x, p.y, p.z]);
}

// ---------- level lifecycle ----------
function startLevel(index, opts = {}) {
  game.level = index;
  const lv = LEVELS[index];
  game.scene = SCENE_BUILDERS[lv.scene]();
  const pair = buildTwinPair(game.scene, lv.diffs, lv.seed);
  game.left = pair.left; game.right = pair.right; game.differences = pair.differences;
  game.found = 0; game.combo = 0; game.bestCombo = 0; game.mistakes = 0; game.hints = 3;
  game.score = opts.score || 0;
  game.timeTotal = lv.time;
  game.timeLeft = opts.time != null ? opts.time : lv.time;
  game.lastTickSecond = -1;
  game.foundMarkers = []; game.hintMarkers = null;
  hud.clearMarkers();
  seedParticles(game.scene.particle.kind);
  el('levelName').textContent = 'Level ' + (index + 1) + ' · ' + lv.sceneName;
  hud.setCounter(0, lv.diffs);
  hud.setScore(game.score, 0);
  hud.setTimer(game.timeLeft, game.timeTotal);
  hud.setHints(game.hints);
  hideOverlays();
  game.state = 'playing';
  if (opts.found) preFind(opts.found, opts.combo || 0);
  if (opts.hint) useHint(true);
  if (opts.banner) { hud.showBanner(opts.banner); if (SHOT_MODE) clearTimeout(hud.bannerTimer); }
}

// Screenshot staging: pre-mark the first K differences as found.
function preFind(k, combo) {
  game.combo = combo; game.bestCombo = combo;
  game.differences.slice(0, k).forEach((d) => markFound(d, false));
  hud.setScore(game.score, game.combo);
}

function hideOverlays() {
  for (const id of ['mapOverlay', 'tutorialOverlay', 'pauseOverlay', 'completeOverlay'])
    el(id).classList.add('hidden');
}
function showMap() {
  game.state = 'map';
  hideOverlays();
  renderCampaignMap(el('mapBox'), LEVELS, game.progress, (i) => { audio.click(); startLevel(i); });
  el('mapOverlay').classList.remove('hidden');
}
function showPause() {
  if (game.state !== 'playing') return;
  game.state = 'paused'; el('pauseOverlay').classList.remove('hidden');
}
function resume() {
  if (game.state !== 'paused') return;
  game.state = 'playing'; el('pauseOverlay').classList.add('hidden');
}

function starsForResult() {
  const frac = game.timeLeft / game.timeTotal;
  if (game.mistakes <= 1 && frac > 0.32) return 3;
  if (game.mistakes <= 4 && frac > 0.12) return 2;
  return 1;
}
function completeLevel() {
  game.state = 'complete';
  const bonus = Math.round(game.timeLeft) * 5;
  game.score += bonus;
  const stars = starsForResult();
  if (stars > (game.progress.stars[game.level] || 0)) {
    game.progress.stars[game.level] = stars; saveProgress();
  }
  audio.win();
  hud.showBanner('ALL FOUND!');
  el('completeTitle').textContent = game.level === 11 ? 'PRISM MASTER!' : 'LEVEL CLEAR!';
  el('starsRow').innerHTML = '&#9733;'.repeat(stars) +
    '<span style="color:#3d4a96">' + '&#9733;'.repeat(3 - stars) + '</span>';
  el('completeStats').innerHTML =
    LEVELS[game.level].sceneName + ' solved with ' + Math.ceil(game.timeLeft) + 's to spare<br>' +
    'Best combo x' + Math.max(1, game.bestCombo) + ' · Mistakes ' + game.mistakes +
    ' · Time bonus +' + bonus + '<br><b>Score ' + game.score.toLocaleString('en-US') + '</b>';
  el('nextBtn').textContent = game.level === 11 ? 'BACK TO MAP' : 'NEXT LEVEL';
  setTimeout(() => el('completeOverlay').classList.remove('hidden'), SHOT_MODE ? 0 : 650);
}
function timeUp() {
  game.state = 'complete';
  audio.lose();
  const left = game.differences.length - game.found;
  el('completeTitle').textContent = 'TIME UP!';
  el('starsRow').innerHTML = '<span style="color:#3d4a96">&#9733;&#9733;&#9733;</span>';
  el('completeStats').innerHTML = left + ' difference' + (left === 1 ? '' : 's') +
    ' still hiding in ' + LEVELS[game.level].sceneName + '.<br>The twins keep their secrets... this time.';
  el('nextBtn').textContent = 'TRY AGAIN';
  el('completeOverlay').classList.remove('hidden');
}

// ---------- finding, missing, hinting ----------
function anchorScreen(diff, side) {
  const vp = side === 'left' ? game.vpLeft : game.vpRight;
  const rect = side === 'left' ? game.rectLeft : game.rectRight;
  if (!vp || !rect) return { x: -999, y: -999, r: 40 };
  const p = projectPoint(vp, diff.anchor, rect.w, rect.h);
  const edge = projectPoint(vp,
    [diff.anchor[0] + diff.radius, diff.anchor[1], diff.anchor[2]], rect.w, rect.h);
  return { x: p.x, y: p.y, r: Math.min(96, Math.max(42, Math.abs(edge.x - p.x))) };
}
function markFound(diff, celebrate = true) {
  diff.found = true; game.found += 1;
  const l = hud.addMarker('left', -100, -100, 'found');
  const r = hud.addMarker('right', -100, -100, 'found');
  game.foundMarkers.push({ diff, left: l, right: r });
  hud.setCounter(game.found, game.differences.length);
  if (game.hintMarkers && game.hintMarkers.diff === diff) clearHint();
  if (celebrate) {
    const lp = anchorScreen(diff, 'left'), rp = anchorScreen(diff, 'right');
    hud.burst(game.rectLeft.x + lp.x, game.rectLeft.y + lp.y, '#2ee66b');
    hud.burst(game.rectRight.x + rp.x, game.rectRight.y + rp.y, '#ffd23e');
  }
}
function onPanelClick(side, ev) {
  if (game.state !== 'playing') return;
  audio.ensure();
  const rect = side === 'left' ? game.rectLeft : game.rectRight;
  const cx = ev.clientX - rect.x, cy = ev.clientY - rect.y;
  let best = null, bestDist = Infinity;
  for (const diff of game.differences) {
    if (diff.found) continue;
    const p = anchorScreen(diff, side);
    const d = Math.hypot(p.x - cx, p.y - cy);
    if (d <= p.r && d < bestDist) { best = diff; bestDist = d; }
  }
  if (best) {
    game.combo += 1; game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gain = 100 + (game.combo - 1) * 25;
    game.score += gain;
    markFound(best);
    audio.found(game.combo);
    hud.setScore(game.score, game.combo);
    hud.showBanner(game.combo >= 3 ? 'COMBO x' + game.combo + '  +' + gain : '+' + gain);
    if (game.found >= game.differences.length) completeLevel();
  } else {
    game.combo = 0; game.mistakes += 1;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    audio.wrong();
    hud.setScore(game.score, 0);
    hud.setTimer(game.timeLeft, game.timeTotal);
    hud.showBanner('NOT THERE  -5s', 'bad');
    const panel = el(side === 'left' ? 'panelLeft' : 'panelRight');
    panel.classList.remove('shake'); void panel.offsetWidth; panel.classList.add('shake');
    const x = hud.addMarker(side, cx, cy, 'wrong');
    setTimeout(() => x.remove(), 750);
    if (game.timeLeft <= 0) timeUp();
  }
}
function clearHint() {
  if (!game.hintMarkers) return;
  game.hintMarkers.left.remove(); game.hintMarkers.right.remove();
  game.hintMarkers = null;
}
function useHint(free = false) {
  if (game.state !== 'playing' && !free) return;
  const open = game.differences.filter((d) => !d.found);
  if (!open.length) return;
  if (!free) {
    if (game.hints <= 0) { hud.showBanner('NO HINTS LEFT', 'bad'); return; }
    game.hints -= 1; game.score = Math.max(0, game.score - 50);
    hud.setHints(game.hints); hud.setScore(game.score, game.combo);
    audio.hint();
  }
  clearHint();
  const diff = open[Math.floor(Math.random() * open.length)];
  game.hintMarkers = { diff,
    left: hud.addMarker('left', -100, -100, 'hint'),
    right: hud.addMarker('right', -100, -100, 'hint') };
  game.hintUntil = performance.now() + (SHOT_MODE ? 60000 : 2600);
  if (!free) hud.showBanner('LOOK IN THE RING...');
}

// ---------- input wiring ----------
function wireInput() {
  el('panelLeft').addEventListener('click', (ev) => onPanelClick('left', ev));
  el('panelRight').addEventListener('click', (ev) => onPanelClick('right', ev));
  el('hintBtn').addEventListener('click', () => useHint());
  el('pauseBtn').addEventListener('click', () => { audio.click(); showPause(); });
  el('restartBtn').addEventListener('click', () => { audio.click(); startLevel(game.level); });
  el('mapBtn').addEventListener('click', () => { audio.click(); showMap(); });
  el('tutorialStart').addEventListener('click', () => { audio.ensure(); audio.click(); startLevel(0); });
  el('resumeBtn').addEventListener('click', resume);
  el('pauseRestartBtn').addEventListener('click', () => startLevel(game.level));
  el('pauseMapBtn').addEventListener('click', showMap);
  el('nextBtn').addEventListener('click', () => {
    if (game.state === 'complete' && game.found < game.differences.length) startLevel(game.level);
    else if (game.level >= 11) showMap();
    else startLevel(game.level + 1);
  });
  el('replayBtn').addEventListener('click', () => startLevel(game.level));
  el('completeMapBtn').addEventListener('click', showMap);
  window.addEventListener('resize', layoutPanels);
  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if (k === 'h') useHint();
    else if (k === 'r' && game.state !== 'map') startLevel(game.level);
    else if (k === 'p' || k === 'escape') game.state === 'paused' ? resume() : showPause();
    else if (k === 'm') showMap();
    else if (k === 'enter' && game.state === 'tutorial') startLevel(0);
  });
}

// ---------- render loop ----------
let lastNow = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
  const t = now / 1000;
  if (game.state === 'playing' && !SHOT_MODE) {
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec !== game.lastTickSecond) {
      game.lastTickSecond = sec;
      hud.setTimer(game.timeLeft, game.timeTotal);
      if (sec <= 10 && sec > 0) audio.tick();
    }
    if (game.timeLeft <= 0) { game.timeLeft = 0; hud.setTimer(0, game.timeTotal); timeUp(); }
  }
  if (game.hintMarkers && now > game.hintUntil) clearHint();
  const sway = SHOT_MODE ? 0.02 : Math.sin(t * 0.32) * 0.055;
  const pts = stepParticles(SHOT_MODE ? 0 : dt, t);
  const sky = game.scene.sky, fog = game.scene.fog, pc = game.scene.particle.color;
  game.vpLeft = renderer.drawPanel(game.rectLeft, game.left, sky, fog, sway, pts, pc);
  game.vpRight = renderer.drawPanel(game.rectRight, game.right, sky, fog, sway, pts, pc);
  // keep DOM rings glued to their 3D anchors as the camera sways
  for (const m of game.foundMarkers) {
    const lp = anchorScreen(m.diff, 'left'), rp = anchorScreen(m.diff, 'right');
    hud.moveMarker(m.left, lp.x, lp.y); hud.moveMarker(m.right, rp.x, rp.y);
  }
  if (game.hintMarkers) {
    const lp = anchorScreen(game.hintMarkers.diff, 'left');
    const rp = anchorScreen(game.hintMarkers.diff, 'right');
    hud.moveMarker(game.hintMarkers.left, lp.x, lp.y);
    hud.moveMarker(game.hintMarkers.right, rp.x, rp.y);
  }
  hud.stepFx(dt, window.innerWidth, window.innerHeight);
}

// ---------- boot (URL params stage deterministic screenshots) ----------
function boot() {
  layoutPanels();
  wireInput();
  const levelParam = Math.min(12, Math.max(1, parseInt(params.get('level') || '1', 10))) - 1;
  if (params.get('view') === 'map') {
    startLevel(levelParam, { found: 3, combo: 3, score: 900, time: 70 });
    if (SHOT_MODE) game.progress = { stars: [3, 3, 2, 3, 2, 1], unlockedAll: false };
    showMap();
  } else if (params.has('level') || SHOT_MODE) {
    startLevel(levelParam, {
      found: parseInt(params.get('found') || '0', 10),
      combo: parseInt(params.get('combo') || '0', 10),
      score: parseInt(params.get('score') || '0', 10),
      time: params.has('time') ? parseInt(params.get('time'), 10) : null,
      hint: params.has('hint'),
      banner: params.get('banner'),
    });
    // a celebratory burst frozen mid-pop for the cover shot
    if (SHOT_MODE && game.foundMarkers.length) {
      setTimeout(() => {
        for (const m of game.foundMarkers.slice(-1)) {
          const lp = anchorScreen(m.diff, 'left'), rp = anchorScreen(m.diff, 'right');
          hud.burst(game.rectLeft.x + lp.x, game.rectLeft.y + lp.y, '#2ee66b');
          hud.burst(game.rectRight.x + rp.x, game.rectRight.y + rp.y, '#ffd23e');
        }
      }, 60);
    }
  } else {
    startLevel(0);
    game.state = 'tutorial';
    el('tutorialOverlay').classList.remove('hidden');
  }
  requestAnimationFrame(frame);
}
boot();
