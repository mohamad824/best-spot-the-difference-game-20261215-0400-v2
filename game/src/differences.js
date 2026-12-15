// differences.js — seeded difference generation for PRISM PAIRS.
// Each level picks diffable objects with a deterministic RNG and mutates
// the right-hand twin: missing, recolored, moved, resized, rotated,
// lamp toggled, or an extra object that only exists on the right.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RECOLORS = ['#e2483d', '#2e7fb8', '#f29c38', '#3d9970', '#b84a7a',
  '#7a5fb0', '#ffd23e', '#2ec4b6', '#ff8fab', '#f4f1e8'];
export const DIFF_KINDS = ['missing', 'recolor', 'moved', 'resized',
  'rotated', 'lamp', 'added'];

function cloneObjects(objects) {
  return objects.map((o) => ({ ...o }));
}

// Pick `count` well-spread diffable objects: shuffle with the seed, then
// greedily keep ones at least `minDist` from those already chosen.
export function pickDifferenceTargets(objects, count, rng) {
  const pool = objects.filter((o) => o.diff);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const chosen = [];
  for (const minDist of [2.1, 1.5, 0.9, 0]) {
    for (const cand of pool) {
      if (chosen.length >= count) break;
      if (chosen.includes(cand)) continue;
      const far = chosen.every((c) =>
        Math.hypot(c.x - cand.x, (c.anchorY - cand.anchorY) * 0.8, c.z - cand.z) >= minDist);
      if (far) chosen.push(cand);
    }
    if (chosen.length >= count) break;
  }
  return chosen.slice(0, count);
}

// Apply one mutation to the right twin's copy of `target`.
// Returns a difference record with the anchor used for picking/markers.
export function mutateObject(rightObj, kind, rng) {
  const before = { ...rightObj };
  if (kind === 'missing') rightObj.hidden = true;
  else if (kind === 'recolor') {
    let c = RECOLORS[Math.floor(rng() * RECOLORS.length)];
    if (c === rightObj.color) c = RECOLORS[(RECOLORS.indexOf(c) + 3) % RECOLORS.length];
    rightObj.color = c;
  } else if (kind === 'moved') {
    const dir = rng() < 0.5 ? -1 : 1;
    rightObj.x += dir * (0.75 + rng() * 0.45);
    rightObj.z += (rng() - 0.5) * 0.5;
  } else if (kind === 'resized') {
    const f = rng() < 0.5 ? 1.42 : 0.66;
    rightObj.sx *= f; rightObj.sy *= f; rightObj.sz *= f;
    rightObj.y = before.y + (rightObj.sy - before.sy) / 2;
  } else if (kind === 'rotated') {
    rightObj.ry = (rightObj.ry || 0) + 0.85;
    if (rightObj.kind === 'sphere') rightObj.rz = (rightObj.rz || 0) + 0.6;
  } else if (kind === 'lamp') {
    if ((rightObj.emissive || 0) > 0.3) { rightObj.emissive = 0; rightObj.color = '#5d6d80'; }
    else { rightObj.emissive = 0.95; rightObj.color = '#ffe9a3'; }
  }
  const anchor = kind === 'moved'
    ? [(before.x + rightObj.x) / 2, before.anchorY, (before.z + rightObj.z) / 2]
    : [before.x, before.anchorY, before.z];
  return { id: before.id, kind, label: before.label, anchor,
    radius: Math.max(0.55, Math.max(before.sx, before.sy) * 0.62), found: false };
}

// Build the twin pair for a level: left objects, right objects (mutated),
// and the difference records. Same seed => same hunt, every time.
export function buildTwinPair(scene, diffCount, seed) {
  const rng = mulberry32(seed);
  const left = cloneObjects(scene.objects);
  const right = cloneObjects(scene.objects);
  const rightById = new Map(right.map((o) => [o.id, o]));
  const kinds = [...DIFF_KINDS];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const differences = [];
  // One "added" difference when the scene offers extras and count allows.
  let remaining = diffCount;
  if (scene.extras.length && diffCount >= 5) {
    const extra = { ...scene.extras[Math.floor(rng() * scene.extras.length)] };
    right.push(extra);
    differences.push({ id: extra.id, kind: 'added', label: extra.label,
      anchor: [extra.x, extra.anchorY, extra.z],
      radius: Math.max(0.55, Math.max(extra.sx, extra.sy) * 0.62), found: false });
    remaining -= 1;
  }
  const targets = pickDifferenceTargets(scene.objects, remaining, rng);
  targets.forEach((target, i) => {
    let kind = kinds[i % kinds.length];
    if (kind === 'added') kind = 'recolor';
    if (kind === 'lamp' && target.kind !== 'sphere' && target.kind !== 'box' &&
        target.kind !== 'cylinder') kind = 'recolor';
    if (kind === 'rotated' && target.kind === 'cylinder') kind = 'moved';
    differences.push(mutateObject(rightById.get(target.id), kind, rng));
  });
  // Stable left-to-right order so markers and hints read naturally.
  differences.sort((a, b) => a.anchor[0] - b.anchor[0]);
  return { left, right, differences };
}
