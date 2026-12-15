// hud.js — DOM heads-up display for PRISM PAIRS: the big FOUND counter,
// timer bar, combo meter, marker rings on both twins, pop particles,
// banners, and the campaign map overlay.

export function el(id) { return document.getElementById(id); }

export class Hud {
  constructor() {
    this.foundNum = el('foundNum'); this.foundOf = el('foundOf');
    this.leftNum = el('leftNum'); this.scoreNum = el('scoreNum');
    this.comboBadge = el('comboBadge'); this.timerFill = el('timerFill');
    this.timerText = el('timerText'); this.levelName = el('levelName');
    this.hintBtn = el('hintBtn'); this.banner = el('banner');
    this.markers = { left: el('markersLeft'), right: el('markersRight') };
    this.fx = el('fxCanvas').getContext('2d');
    this.popParticles = [];
    this.bannerTimer = 0;
  }
  setCounter(found, total) {
    this.foundNum.textContent = found;
    this.foundOf.textContent = '/ ' + total + ' FOUND';
    this.leftNum.textContent = (total - found) + ' LEFT';
    this.foundNum.classList.remove('bump'); void this.foundNum.offsetWidth;
    this.foundNum.classList.add('bump');
  }
  setScore(score, combo) {
    this.scoreNum.textContent = score.toLocaleString('en-US');
    if (combo >= 2) {
      this.comboBadge.textContent = 'COMBO x' + combo;
      this.comboBadge.classList.add('show');
    } else this.comboBadge.classList.remove('show');
  }
  setTimer(left, total) {
    const frac = Math.max(0, left / total);
    this.timerFill.style.width = (frac * 100).toFixed(1) + '%';
    this.timerFill.classList.toggle('danger', left <= 20);
    const s = Math.ceil(left);
    this.timerText.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    this.timerText.classList.toggle('danger', left <= 20);
  }
  setHints(n) { this.hintBtn.textContent = 'HINT x' + n; this.hintBtn.disabled = n <= 0; }
  showBanner(text, cls = '') {
    this.banner.textContent = text;
    this.banner.className = 'show ' + cls;
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => { this.banner.className = ''; }, 1500);
  }
  clearMarkers() { this.markers.left.innerHTML = ''; this.markers.right.innerHTML = ''; }
  addMarker(side, x, y, kind) {
    const d = document.createElement('div');
    d.className = 'marker ' + kind;
    d.style.left = x + 'px'; d.style.top = y + 'px';
    if (kind === 'found') d.innerHTML = '<span>&#10003;</span>';
    this.markers[side].appendChild(d);
    return d;
  }
  moveMarker(node, x, y) { node.style.left = x + 'px'; node.style.top = y + 'px'; }
  burst(x, y, color) {
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 190;
      this.popParticles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
        life: 0.75 + Math.random() * 0.4, t: 0, color,
        r: 2.5 + Math.random() * 3.5 });
    }
  }
  stepFx(dt, w, h) {
    const c = this.fx;
    c.clearRect(0, 0, w, h);
    this.popParticles = this.popParticles.filter((p) => (p.t += dt) < p.life);
    for (const p of this.popParticles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 340 * dt;
      c.globalAlpha = Math.max(0, 1 - p.t / p.life);
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  }
}

// Campaign map: 12 nodes on a winding prism path with stars and locks.
export function renderCampaignMap(container, levels, progress, onPick) {
  container.innerHTML = '';
  const title = document.createElement('div');
  title.className = 'map-title';
  title.innerHTML = 'PRISM PAIRS<span>Twin Diorama Hunt &mdash; pick a level</span>';
  container.appendChild(title);
  const path = document.createElement('div');
  path.className = 'map-path';
  levels.forEach((lv, i) => {
    const node = document.createElement('button');
    const stars = progress.stars[i] || 0;
    const unlocked = i === 0 || (progress.stars[i - 1] || 0) > 0 || progress.unlockedAll;
    node.className = 'map-node' + (unlocked ? '' : ' locked') + (stars ? ' done' : '');
    node.style.left = (8 + (i % 6) * 16.5) + '%';
    node.style.top = (i < 6 ? 30 : 68) + '%';
    if (i >= 6) node.style.left = (8 + (5 - (i - 6)) * 16.5) + '%';
    node.innerHTML = '<b>' + (i + 1) + '</b><small>' + lv.sceneName + '</small>' +
      '<i>' + (unlocked ? '&#9733;'.repeat(stars) + '&#9734;'.repeat(3 - stars) : '&#128274;') + '</i>' +
      '<em>' + lv.diffs + ' differences</em>';
    node.disabled = !unlocked;
    node.addEventListener('click', () => onPick(i));
    path.appendChild(node);
  });
  container.appendChild(path);
  const foot = document.createElement('div');
  foot.className = 'map-foot';
  const totalStars = progress.stars.reduce((a, b) => a + b, 0);
  foot.textContent = 'Total stars: ' + totalStars + ' / 36   ·   Click a difference in either twin   ·   H = hint, R = restart, P = pause';
  container.appendChild(foot);
}
