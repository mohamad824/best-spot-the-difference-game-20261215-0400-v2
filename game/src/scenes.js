// scenes.js — six hand-built low-poly dioramas for PRISM PAIRS.
// Every builder returns plain object lists the renderer draws; objects
// flagged `diff:true` are candidates for a seeded difference, and
// `extras` only ever appear in the right-hand twin.

let uid = 0;
function obj(kind, x, y, z, sx, sy, sz, color, opt = {}) {
  return { id: 'o' + (uid++), kind, x, y, z, sx, sy, sz, color,
    ry: opt.ry || 0, rx: opt.rx || 0, rz: opt.rz || 0,
    emissive: opt.emissive || 0, diff: !!opt.diff, label: opt.label || kind,
    anchorY: opt.anchorY != null ? opt.anchorY : y };
}
function base(objects, ground, rim, water) {
  // Deep apron toward the camera so the portrait panels fill with ground,
  // edged with a dotted foreground border of stones and blossom tufts.
  objects.push(obj('box', 0, -0.55, 1.7, 13.6, 1.1, 13.2, rim));
  objects.push(obj('box', 0, -0.06, 1.7, 13, 0.14, 12.6, ground));
  if (water) objects.push(obj('box', 0, 0.02, 2.6, 13, 0.1, 3.9, water, { emissive: 0.12 }));
  const tuftCols = ['#ffffff', '#ffd23e', '#ff8fab', '#ffffff', '#ffb84d'];
  for (let i = 0; i < 11; i++) {
    const x = -6 + i * 1.2;
    objects.push(obj('sphere', x, 0.14, 6.9, 0.42, 0.3, 0.42, tuftCols[i % tuftCols.length]));
    objects.push(obj('cone', x + 0.6, 0.22, 7.7, 0.5, 0.45, 0.5, rim));
  }
  objects.push(obj('box', 0, 0.03, 6.15, 13, 0.08, 0.34, rim));
}
function tree(objects, x, z, s, trunk, leaf, label) {
  objects.push(obj('cylinder', x, 0.45 * s, z, 0.22 * s, 0.9 * s, 0.22 * s, trunk));
  objects.push(obj('sphere', x, 1.25 * s, z, 1.15 * s, 1.15 * s, 1.15 * s, leaf,
    { diff: true, label: label || 'tree crown', anchorY: 1.25 * s }));
}
function pine(objects, x, z, s, color, label) {
  objects.push(obj('cylinder', x, 0.3 * s, z, 0.18 * s, 0.6 * s, 0.18 * s, '#6b4a2f'));
  objects.push(obj('cone', x, 1.15 * s, z, 1.05 * s, 1.7 * s, 1.05 * s, color,
    { diff: true, label: label || 'pine', anchorY: 1.2 * s }));
  objects.push(obj('cone', x, 1.75 * s, z, 0.7 * s, 1.1 * s, 0.7 * s, color));
}
function house(objects, x, z, s, wall, roof, label, ry = 0) {
  objects.push(obj('box', x, 0.55 * s, z, 1.5 * s, 1.1 * s, 1.3 * s, wall, { ry }));
  objects.push(obj('pyramid', x, 1.45 * s, z, 1.85 * s, 0.75 * s, 1.65 * s, roof,
    { ry: ry + Math.PI / 4, diff: true, label: label || 'roof', anchorY: 1.45 * s }));
  objects.push(obj('box', x + Math.sin(ry) * 0.66 * s, 0.5 * s, z + Math.cos(ry) * 0.66 * s,
    0.34 * s, 0.42 * s, 0.08, '#ffd98a', { ry, emissive: 0.55, diff: true, label: 'lit window', anchorY: 0.55 * s }));
}
function cloud(objects, x, y, z, s, color) {
  objects.push(obj('sphere', x, y, z, 1.7 * s, 0.62 * s, 0.9 * s, color, { emissive: 0.25 }));
  objects.push(obj('sphere', x + 0.8 * s, y + 0.12 * s, z, 1.1 * s, 0.55 * s, 0.8 * s, color, { emissive: 0.25 }));
  objects.push(obj('sphere', x - 0.85 * s, y + 0.05 * s, z, 1.0 * s, 0.5 * s, 0.75 * s, color, { emissive: 0.25 }));
}
function sunBall(objects, x, y, z, r, color, label) {
  const cy = Math.min(y, 5.05); // keep the sun/moon (and its marker) in frame
  objects.push(obj('sphere', x, cy, z, r * 2, r * 2, r * 2, color,
    { emissive: 0.85, diff: true, label: label || 'sun', anchorY: cy }));
}
function lantern(objects, x, y, z, color, label) {
  objects.push(obj('cylinder', x, y / 2, z, 0.09, y, 0.09, '#3a3f4a'));
  objects.push(obj('sphere', x, y + 0.22, z, 0.42, 0.5, 0.42, color,
    { emissive: 0.8, diff: true, label: label || 'lantern', anchorY: y + 0.22 }));
}
function barrel(objects, x, z, color, label) {
  objects.push(obj('cylinder', x, 0.34, z, 0.55, 0.68, 0.55, color,
    { diff: true, label: label || 'barrel', anchorY: 0.4 }));
}
function crate(objects, x, y, z, s, color, label) {
  objects.push(obj('box', x, y, z, s, s, s, color,
    { ry: 0.3, diff: true, label: label || 'crate', anchorY: y }));
}

// ---------------- 1. Harbor Dawn ----------------
export function buildHarborDawn() {
  const o = [];
  base(o, '#e8c99a', '#8a6a4a', '#2e9db8');
  // lighthouse on the left point
  o.push(obj('cylinder', -5.2, 1.5, -2.6, 1.15, 3.0, 1.15, '#f4f1e8'));
  o.push(obj('cylinder', -5.2, 2.15, -2.6, 1.22, 0.65, 1.22, '#e2483d', { diff: true, label: 'lighthouse stripe', anchorY: 2.15 }));
  o.push(obj('cylinder', -5.2, 0.85, -2.6, 1.22, 0.6, 1.22, '#e2483d'));
  o.push(obj('cylinder', -5.2, 3.25, -2.6, 0.8, 0.55, 0.8, '#ffe9a3', { emissive: 0.9, diff: true, label: 'lighthouse lamp', anchorY: 3.25 }));
  o.push(obj('cone', -5.2, 3.85, -2.6, 1.05, 0.7, 1.05, '#37404f'));
  // cottages along the back
  house(o, -2.6, -3.2, 1.0, '#fdf3e0', '#e2483d', 'red roof');
  house(o, -0.6, -3.4, 0.9, '#e8f4f8', '#2e7fb8', 'blue roof');
  house(o, 1.4, -3.2, 1.05, '#fff7e6', '#f29c38', 'orange roof');
  house(o, 3.6, -3.3, 0.85, '#fdeef2', '#7a5fb0', 'violet roof');
  house(o, 5.4, -3.1, 0.95, '#eef7ea', '#3d9970', 'green roof');
  // dock planks into the water
  for (let i = 0; i < 5; i++)
    o.push(obj('box', -1.2, 0.22, 0.9 + i * 0.62, 1.5, 0.14, 0.55, i % 2 ? '#a97c50' : '#96693f'));
  o.push(obj('cylinder', -1.85, 0.3, 3.4, 0.14, 0.9, 0.14, '#6b4a2f'));
  o.push(obj('cylinder', -0.55, 0.3, 3.4, 0.14, 0.9, 0.14, '#6b4a2f'));
  // sailboats
  const boat = (x, z, hull, sail, label, ry) => {
    o.push(obj('box', x, 0.28, z, 1.5, 0.42, 0.62, hull, { ry, diff: true, label, anchorY: 0.45 }));
    o.push(obj('cylinder', x, 1.15, z, 0.07, 1.7, 0.07, '#6b4a2f', { ry }));
    o.push(obj('pyramid', x + 0.32, 1.25, z, 0.08, 1.5, 0.85, sail, { ry, diff: true, label: 'sail', anchorY: 1.3 }));
    o.push(obj('box', x, 2.05, z, 0.42, 0.2, 0.05, '#ffd23e', { ry, diff: true, label: 'boat flag', anchorY: 2.05 }));
  };
  boat(2.6, 2.9, '#e2483d', '#ffffff', 'red boat', 0.25);
  boat(4.9, 3.5, '#2e7fb8', '#ffe9a3', 'blue boat', -0.35);
  boat(-3.9, 3.2, '#3d9970', '#ffffff', 'green boat', 0.1);
  // crates, barrels, buoys
  crate(o, 0.4, 0.32, -0.9, 0.64, '#c98d54'); crate(o, 1.15, 0.32, -0.8, 0.64, '#b57a44');
  crate(o, 0.75, 0.95, -0.85, 0.6, '#d9a05f', 'top crate');
  barrel(o, 2.5, -1.0, '#8a5a34'); barrel(o, 3.15, -0.85, '#a9713f', 'second barrel');
  barrel(o, -3.4, -0.7, '#7a4f2c');
  o.push(obj('sphere', 5.9, 0.32, 1.6, 0.5, 0.5, 0.5, '#ff7a45', { diff: true, label: 'buoy', anchorY: 0.35 }));
  o.push(obj('sphere', -5.8, 0.3, 2.2, 0.46, 0.46, 0.46, '#ffd23e', { diff: true, label: 'yellow buoy', anchorY: 0.33 }));
  lantern(o, -2.2, 1.5, 0.2, '#ffb84d', 'dock lantern');
  lantern(o, 4.4, 1.5, -0.4, '#ffb84d', 'harbor lantern');
  tree(o, -4.3, -1.6, 1.0, '#6b4a2f', '#4caf7d');
  tree(o, 6.0, -1.9, 0.9, '#6b4a2f', '#66bb8a');
  sunBall(o, 4.6, 5.6, -6.5, 0.95, '#ffb84d');
  cloud(o, -3.4, 5.9, -6, 1.1, '#fff3e2'); cloud(o, 0.6, 6.5, -6.5, 0.9, '#ffe8d6');
  cloud(o, -6.2, 6.8, -5.5, 0.8, '#fff3e2');
  // gulls: two angled wings
  for (const [gx, gy, gz] of [[-1.5, 4.6, -3], [2.2, 5.1, -4], [5.6, 4.4, -2.5]]) {
    o.push(obj('box', gx - 0.28, gy, gz, 0.62, 0.07, 0.16, '#ffffff', { rz: 0.45, diff: true, label: 'gull', anchorY: gy }));
    o.push(obj('box', gx + 0.28, gy, gz, 0.62, 0.07, 0.16, '#ffffff', { rz: -0.45 }));
  }
  const extras = [
    obj('sphere', 0.9, 0.3, 3.9, 0.48, 0.48, 0.48, '#e2483d', { diff: true, label: 'extra buoy', anchorY: 0.33 }),
    obj('box', -4.9, 0.32, 0.6, 0.64, 0.64, 0.64, '#c98d54', { ry: 0.4, diff: true, label: 'extra crate', anchorY: 0.35 }),
  ];
  return { name: 'Harbor Dawn', sky: ['#7ec8e8', '#ffd9a0', '#ffb98a'], fog: '#ffd9a0',
    particle: { color: '#ffffff', kind: 'sparkle' }, objects: o, extras };
}

// ---------------- 2. Alpine Village ----------------
export function buildAlpineVillage() {
  const o = [];
  base(o, '#eef4fb', '#7d8aa0');
  // mountains with snow caps
  const peak = (x, z, s, rock) => {
    o.push(obj('cone', x, 1.9 * s, z, 4.4 * s, 3.8 * s, 4.4 * s, rock));
    o.push(obj('cone', x, 3.35 * s, z, 1.55 * s, 1.15 * s, 1.55 * s, '#ffffff',
      { diff: true, label: 'snow cap', anchorY: 3.4 * s }));
  };
  peak(-4.6, -4.6, 1.15, '#8fa3bd'); peak(0.2, -5.2, 1.35, '#7d94b4'); peak(4.9, -4.6, 1.05, '#8fa3bd');
  // chalets
  house(o, -3.6, -1.4, 1.1, '#f7e8d0', '#8a4b32', 'chalet roof', 0.15);
  house(o, -0.9, -1.9, 0.95, '#fdf3e0', '#b84a39', 'red chalet roof', -0.1);
  house(o, 1.9, -1.5, 1.05, '#efe6da', '#5d6d80', 'slate roof', 0.2);
  house(o, 4.4, -1.8, 0.9, '#f7e8d0', '#8a4b32', 'small chalet roof', -0.15);
  // church tower
  o.push(obj('box', 6.0, 1.35, -2.4, 0.95, 2.7, 0.95, '#f4efe4'));
  o.push(obj('cone', 6.0, 3.35, -2.4, 1.25, 1.35, 1.25, '#3d9970', { diff: true, label: 'church spire', anchorY: 3.4 }));
  o.push(obj('box', 6.0, 2.0, -1.9, 0.34, 0.6, 0.08, '#ffd98a', { emissive: 0.6, diff: true, label: 'church window', anchorY: 2.0 }));
  o.push(obj('sphere', 6.0, 4.25, -2.4, 0.22, 0.22, 0.22, '#ffd23e', { emissive: 0.5, diff: true, label: 'spire ball', anchorY: 4.25 }));
  // pines scattered
  pine(o, -5.8, 0.6, 1.15, '#2e7d5b'); pine(o, -4.9, 2.2, 0.9, '#35916a');
  pine(o, -2.2, 0.9, 1.0, '#2e7d5b', 'middle pine'); pine(o, 0.6, 0.4, 0.85, '#3da374');
  pine(o, 3.2, 1.1, 1.1, '#2e7d5b'); pine(o, 5.6, 0.8, 0.95, '#35916a', 'right pine');
  pine(o, -6.1, -2.2, 1.0, '#2e7d5b'); pine(o, 2.9, -3.1, 0.8, '#3da374');
  // snowman
  o.push(obj('sphere', -1.6, 0.42, 2.9, 0.95, 0.85, 0.95, '#ffffff'));
  o.push(obj('sphere', -1.6, 1.12, 2.9, 0.62, 0.6, 0.62, '#ffffff'));
  o.push(obj('cone', -1.6, 1.12, 3.32, 0.16, 0.42, 0.16, '#f2792f', { rx: Math.PI / 2, diff: true, label: 'carrot nose', anchorY: 1.15 }));
  o.push(obj('cylinder', -1.6, 1.52, 2.9, 0.52, 0.09, 0.52, '#37404f'));
  o.push(obj('cylinder', -1.6, 1.72, 2.9, 0.38, 0.36, 0.38, '#37404f', { diff: true, label: 'snowman hat', anchorY: 1.72 }));
  o.push(obj('box', -1.6, 0.88, 3.28, 0.5, 0.16, 0.1, '#e2483d', { diff: true, label: 'snowman scarf', anchorY: 0.9 }));
  // sled, fence, lanterns, frozen pond
  o.push(obj('box', 2.3, 0.14, 3.1, 1.25, 0.12, 0.6, '#b84a39', { ry: 0.4, diff: true, label: 'sled', anchorY: 0.2 }));
  o.push(obj('box', 2.3, 0.3, 3.1, 0.9, 0.1, 0.5, '#d98a54', { ry: 0.4 }));
  for (let i = 0; i < 6; i++)
    o.push(obj('box', -4.6 + i * 0.85, 0.32, 3.9, 0.11, 0.64, 0.11, '#8a6a4a',
      i === 3 ? { diff: true, label: 'fence post', anchorY: 0.35 } : {}));
  o.push(obj('box', -2.5, 0.48, 3.9, 4.6, 0.09, 0.07, '#a97c50'));
  o.push(obj('cylinder', 4.9, 0.05, 3.2, 2.3, 0.1, 1.7, '#a8dcf0', { emissive: 0.15 }));
  o.push(obj('sphere', 4.5, 0.3, 3.0, 0.4, 0.45, 0.4, '#f2792f', { diff: true, label: 'pond pumpkin', anchorY: 0.32 }));
  lantern(o, -3.0, 1.5, 1.9, '#ffd98a', 'village lantern');
  lantern(o, 1.2, 1.5, 2.2, '#ffd98a', 'path lantern');
  barrel(o, -4.4, -0.2, '#8a5a34'); crate(o, 5.9, 0.32, 2.2, 0.64, '#c98d54');
  sunBall(o, -5.4, 6.0, -6.5, 0.8, '#fff3b0');
  cloud(o, 2.8, 6.4, -6, 1.0, '#ffffff'); cloud(o, -1.8, 6.9, -6.5, 0.85, '#f2f7fc');
  const extras = [
    obj('cone', 0.1, 0.75, 3.6, 0.75, 1.5, 0.75, '#2e7d5b', { diff: true, label: 'extra pine', anchorY: 0.8 }),
    obj('sphere', -5.5, 0.35, 3.6, 0.55, 0.6, 0.55, '#ffd23e', { diff: true, label: 'extra snowball', anchorY: 0.4 }),
  ];
  return { name: 'Alpine Village', sky: ['#8ec9ee', '#cfe9f7', '#eaf6fd'], fog: '#dceef8',
    particle: { color: '#ffffff', kind: 'snow' }, objects: o, extras };
}

// ---------------- 3. Desert Oasis ----------------
export function buildDesertOasis() {
  const o = [];
  base(o, '#f2d492', '#c99a58');
  // dunes
  const dune = (x, z, s, c) => o.push(obj('sphere', x, -0.25 * s, z, 4.6 * s, 1.5 * s, 2.6 * s, c));
  dune(-4.8, -3.9, 1.15, '#eec27e'); dune(0.4, -4.4, 1.35, '#e8b96e'); dune(5.2, -3.8, 1.05, '#eec27e');
  dune(-6.0, 0.8, 0.8, '#f0c98a'); dune(6.2, 1.2, 0.75, '#f0c98a');
  // oasis pond
  o.push(obj('cylinder', 0.4, 0.05, 1.9, 4.4, 0.12, 2.9, '#2ec4b6', { emissive: 0.18 }));
  o.push(obj('cylinder', 0.4, 0.09, 1.9, 3.5, 0.08, 2.2, '#57d8c9', { emissive: 0.2 }));
  // palms: leaning trunk + fronds
  const palm = (x, z, s, lean, label) => {
    o.push(obj('cylinder', x, 0.95 * s, z, 0.26 * s, 1.9 * s, 0.26 * s, '#9a6b42', { rz: lean }));
    const tx = x - Math.sin(lean) * 1.85 * s, ty = 1.95 * s;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      o.push(obj('box', tx + Math.cos(a) * 0.62 * s, ty + 0.16 * s, z + Math.sin(a) * 0.62 * s,
        1.35 * s, 0.09 * s, 0.34 * s, i % 2 ? '#3da374' : '#2e9464',
        { ry: -a, rz: 0.5, diff: i === 0, label: label || 'palm fronds', anchorY: ty + 0.2 }));
    }
    o.push(obj('sphere', tx + 0.18, ty - 0.22, z + 0.1, 0.3, 0.3, 0.3, '#8a5a34',
      { diff: true, label: 'coconuts', anchorY: ty - 0.2 }));
  };
  palm(-2.3, 0.6, 1.15, 0.16, 'left palm'); palm(3.1, 0.4, 1.0, -0.13, 'right palm');
  palm(-3.6, 3.0, 0.85, 0.2); palm(4.4, 3.2, 0.9, -0.18);
  // tents
  const tent = (x, z, c, label, ry) => {
    o.push(obj('pyramid', x, 0.72, z, 1.9, 1.45, 1.9, c, { ry: ry + Math.PI / 4, diff: true, label, anchorY: 0.8 }));
    o.push(obj('box', x + Math.sin(ry) * 0.72, 0.42, z + Math.cos(ry) * 0.72, 0.5, 0.85, 0.08, '#5d4030', { ry }));
    o.push(obj('box', x, 1.62, z, 0.4, 0.24, 0.05, '#e2483d', { ry, diff: true, label: 'tent flag', anchorY: 1.62 }));
  };
  tent(-4.7, -1.5, '#f4e3c2', 'cream tent', 0.3);
  tent(4.9, -1.7, '#e88a5a', 'orange tent', -0.25);
  tent(-1.2, -2.5, '#d96a6a', 'rose tent', 0.1);
  // camel: body, neck, head, legs, saddle
  const camel = (x, z, ry) => {
    const g = { ry };
    o.push(obj('box', x, 1.05, z, 1.5, 0.72, 0.62, '#d9a05f', g));
    o.push(obj('sphere', x - 0.1, 1.5, z, 0.62, 0.5, 0.55, '#c98d54', g));
    o.push(obj('box', x + 0.85, 1.5, z, 0.3, 0.95, 0.3, '#d9a05f', { ry, rz: -0.5 }));
    o.push(obj('box', x + 1.25, 1.95, z, 0.55, 0.3, 0.32, '#e0aa68',
      { ry, diff: true, label: 'camel head', anchorY: 1.95 }));
    for (const [lx, lz] of [[-0.55, 0.2], [-0.55, -0.2], [0.55, 0.2], [0.55, -0.2]])
      o.push(obj('cylinder', x + lx, 0.36, z + lz, 0.17, 0.72, 0.17, '#c98d54', g));
    o.push(obj('box', x - 0.1, 1.78, z, 0.72, 0.16, 0.72, '#b84a7a',
      { ry, diff: true, label: 'camel saddle', anchorY: 1.8 }));
  };
  camel(2.2, -2.3, -0.35);
  // cacti, rocks, pots, rug
  const cactus = (x, z, s, label) => {
    o.push(obj('cylinder', x, 0.65 * s, z, 0.42 * s, 1.3 * s, 0.42 * s, '#3d9970',
      { diff: true, label: label || 'cactus', anchorY: 0.7 * s }));
    o.push(obj('cylinder', x + 0.36 * s, 0.85 * s, z, 0.22 * s, 0.6 * s, 0.22 * s, '#35916a'));
    o.push(obj('sphere', x, 1.38 * s, z, 0.26, 0.26, 0.26, '#ff8fab', { diff: true, label: 'cactus flower', anchorY: 1.4 * s }));
  };
  cactus(-6.0, 2.6, 1.0, 'tall cactus'); cactus(6.1, -0.4, 0.8, 'small cactus'); cactus(-2.9, -1.2, 0.7);
  o.push(obj('sphere', 1.6, 0.22, 3.6, 0.8, 0.5, 0.65, '#b8a88e', { diff: true, label: 'rock', anchorY: 0.3 }));
  o.push(obj('sphere', -1.9, 0.18, 3.9, 0.6, 0.4, 0.5, '#c4b294'));
  barrel(o, -3.9, -0.5, '#a9713f', 'water barrel');
  o.push(obj('cylinder', 3.9, 0.32, -0.6, 0.55, 0.64, 0.55, '#c96f4a', { diff: true, label: 'clay pot', anchorY: 0.36 }));
  o.push(obj('box', 0.2, 0.06, -0.9, 1.7, 0.07, 1.1, '#b84a7a', { ry: 0.2, diff: true, label: 'rug', anchorY: 0.15 }));
  o.push(obj('box', 0.2, 0.1, -0.9, 1.3, 0.05, 0.75, '#e8b96e', { ry: 0.2 }));
  sunBall(o, -4.9, 5.7, -6.5, 1.0, '#ffcf5c');
  cloud(o, 3.4, 6.3, -6, 0.8, '#fff6e0');
  const extras = [
    obj('cylinder', -0.9, 0.3, 3.3, 0.5, 0.6, 0.5, '#c96f4a', { diff: true, label: 'extra pot', anchorY: 0.35 }),
    obj('sphere', 5.7, 0.28, 2.4, 0.6, 0.5, 0.55, '#b8a88e', { diff: true, label: 'extra rock', anchorY: 0.32 }),
  ];
  return { name: 'Desert Oasis', sky: ['#6fc3e8', '#ffe3ae', '#ffd9a0'], fog: '#ffe0ae',
    particle: { color: '#ffe9b8', kind: 'sparkle' }, objects: o, extras };
}

// ---------------- 4. Neon Night Market ----------------
export function buildNeonMarket() {
  const o = [];
  base(o, '#3d4468', '#232842');
  // back buildings with lit windows
  const building = (x, w, h, c, sign, label) => {
    o.push(obj('box', x, h / 2, -3.6, w, h, 1.6, c));
    for (let r = 0; r < Math.floor(h / 0.85); r++) for (let col = 0; col < Math.floor(w / 0.62); col++) {
      if ((r * 3 + col * 7 + Math.round(x * 10)) % 3 === 0) continue;
      o.push(obj('box', x - w / 2 + 0.42 + col * 0.62, 0.55 + r * 0.85, -2.76, 0.34, 0.44, 0.07,
        (r + col) % 2 ? '#ffd98a' : '#a8e6ff', { emissive: 0.75 }));
    }
    o.push(obj('box', x, h + 0.32, -3.3, w * 0.72, 0.5, 0.14, sign,
      { emissive: 0.95, diff: true, label: label || 'neon sign', anchorY: h + 0.32 }));
  };
  building(-4.9, 2.6, 3.6, '#4a5178', '#ff4d8d', 'pink neon sign');
  building(-1.7, 2.9, 4.4, '#3f4a73', '#2ee6c8', 'teal neon sign');
  building(1.7, 2.7, 3.9, '#52497a', '#ffd23e', 'gold neon sign');
  building(4.9, 2.6, 4.7, '#434a70', '#7a5cff', 'violet neon sign');
  // market stalls with striped awnings
  const stall = (x, z, awn, goods, label, ry = 0) => {
    o.push(obj('box', x, 0.5, z, 1.7, 1.0, 1.05, '#7a5a40', { ry }));
    for (const dx of [-0.78, 0.78])
      o.push(obj('cylinder', x + dx, 1.25, z + 0.45, 0.09, 1.6, 0.09, '#5d4030', { ry }));
    o.push(obj('box', x, 2.0, z + 0.05, 2.05, 0.14, 1.5, awn,
      { ry, rx: 0.28, diff: true, label: label || 'stall awning', anchorY: 2.05 }));
    o.push(obj('box', x, 2.06, z + 0.05, 2.05, 0.1, 0.42, '#ffffff', { ry, rx: 0.28 }));
    for (let i = 0; i < 4; i++)
      o.push(obj('sphere', x - 0.6 + i * 0.4, 1.14, z + 0.28, 0.34, 0.3, 0.34, goods[i % goods.length],
        i === 1 ? { diff: true, label: 'market goods', anchorY: 1.18 } : {}));
    o.push(obj('sphere', x + 0.85, 1.72, z + 0.55, 0.34, 0.42, 0.34, '#ffb84d',
      { emissive: 0.9, diff: true, label: 'stall lantern', anchorY: 1.72 }));
  };
  stall(-4.3, -0.7, '#e2483d', ['#ff8a3d', '#ffd23e', '#ff5a5a'], 'red awning');
  stall(-1.4, -1.0, '#2e9db8', ['#7be0a3', '#2ee6c8', '#a8e6ff'], 'teal awning');
  stall(1.6, -0.7, '#b84a7a', ['#ff8fab', '#c77dff', '#ffd6e8'], 'pink awning');
  stall(4.5, -1.0, '#f29c38', ['#ffd23e', '#ff8a3d', '#ffe9a3'], 'orange awning');
  stall(-2.9, 2.3, '#7a5fb0', ['#c77dff', '#a8e6ff', '#ff8fab'], 'violet awning', 0.12);
  stall(3.0, 2.4, '#3d9970', ['#7be0a3', '#ffd23e', '#ff8a3d'], 'green awning', -0.12);
  // string lights between poles
  for (const px of [-5.9, 0, 5.9])
    o.push(obj('cylinder', px, 1.7, 0.9, 0.09, 3.4, 0.09, '#2b3049'));
  const bulbCols = ['#ff4d8d', '#ffd23e', '#2ee6c8', '#7a5cff', '#ff8a3d'];
  for (let span = 0; span < 2; span++) for (let i = 1; i < 8; i++) {
    const t = i / 8, x = -5.9 + span * 5.9 + t * 5.9;
    const y = 3.35 - Math.sin(t * Math.PI) * 0.55;
    o.push(obj('sphere', x, y, 0.9, 0.24, 0.3, 0.24, bulbCols[(i + span * 2) % 5],
      { emissive: 1.0, diff: i === 4, label: 'string bulb', anchorY: y }));
  }
  // crates, scooter-ish cart, moon, stars
  crate(o, -0.2, 0.32, 1.3, 0.64, '#8a6a4a'); barrel(o, 0.65, 1.5, '#5d6d80', 'metal barrel');
  o.push(obj('box', -5.6, 0.42, 2.9, 1.35, 0.5, 0.7, '#e2483d', { ry: 0.5, diff: true, label: 'red cart', anchorY: 0.5 }));
  o.push(obj('cylinder', -6.05, 0.26, 3.25, 0.52, 0.16, 0.52, '#232842', { rx: Math.PI / 2, ry: 0.5 }));
  o.push(obj('cylinder', -5.15, 0.26, 2.55, 0.52, 0.16, 0.52, '#232842', { rx: Math.PI / 2, ry: 0.5 }));
  o.push(obj('sphere', 5.7, 0.5, 3.3, 0.75, 0.9, 0.75, '#ff8fab', { emissive: 0.35, diff: true, label: 'cotton candy', anchorY: 0.6 }));
  o.push(obj('cylinder', 5.7, 0.2, 3.3, 0.09, 0.5, 0.09, '#8a6a4a'));
  sunBall(o, 5.3, 6.2, -6.5, 0.72, '#fdf6d8', 'moon');
  for (let i = 0; i < 14; i++)
    o.push(obj('sphere', -6.5 + (i * 37 % 13), 4.6 + (i * 23 % 26) / 10, -6.8, 0.11, 0.11, 0.11,
      '#ffffff', { emissive: 1.0 }));
  const extras = [
    obj('sphere', 0.1, 0.42, 3.6, 0.5, 0.6, 0.5, '#2ee6c8', { emissive: 0.8, diff: true, label: 'extra lantern', anchorY: 0.5 }),
    obj('box', -6.0, 0.32, 0.2, 0.64, 0.64, 0.64, '#8a6a4a', { ry: 0.3, diff: true, label: 'extra crate', anchorY: 0.35 }),
  ];
  return { name: 'Neon Night Market', sky: ['#141a38', '#2b2f5c', '#4a3a6e'], fog: '#2b2f5c',
    particle: { color: '#ffd98a', kind: 'sparkle' }, objects: o, extras };
}

// ---------------- 5. Cherry Garden ----------------
export function buildCherryGarden() {
  const o = [];
  base(o, '#69b87e', '#4a7a58');
  // pond with koi
  o.push(obj('cylinder', 0.6, 0.05, 2.2, 5.2, 0.12, 3.0, '#4db8d8', { emissive: 0.15 }));
  for (const [kx, kz, kc] of [[-0.7, 2.0, '#ff8a3d'], [1.4, 2.7, '#ffffff'], [0.4, 1.6, '#e2483d']])
    o.push(obj('sphere', kx, 0.16, kz, 0.62, 0.14, 0.3, kc, { ry: kx, diff: true, label: 'koi fish', anchorY: 0.2 }));
  o.push(obj('cylinder', 2.2, 0.14, 1.7, 0.62, 0.07, 0.62, '#3da374', { diff: true, label: 'lily pad', anchorY: 0.18 }));
  o.push(obj('sphere', 2.2, 0.3, 1.7, 0.3, 0.28, 0.3, '#ff8fab', { diff: true, label: 'lotus', anchorY: 0.32 }));
  // arched bridge over the pond
  for (let i = 0; i < 7; i++) {
    const t = i / 6, x = -1.9 + t * 3.8, y = 0.32 + Math.sin(t * Math.PI) * 0.55;
    o.push(obj('box', x, y, 2.2, 0.58, 0.13, 1.15, '#c94f42', { rz: Math.cos(t * Math.PI) * 0.42 }));
  }
  for (const bz of [1.68, 2.72]) for (let i = 0; i < 5; i++) {
    const t = i / 4, x = -1.7 + t * 3.4, y = 0.75 + Math.sin(t * Math.PI) * 0.55;
    o.push(obj('cylinder', x, y, bz, 0.09, 0.62, 0.09, '#a83e33',
      i === 2 && bz < 2 ? { diff: true, label: 'bridge post', anchorY: y } : {}));
  }
  // torii gate
  o.push(obj('cylinder', -4.6, 1.35, -1.6, 0.3, 2.7, 0.3, '#d93a2b'));
  o.push(obj('cylinder', -2.9, 1.35, -1.6, 0.3, 2.7, 0.3, '#d93a2b'));
  o.push(obj('box', -3.75, 2.95, -1.6, 3.1, 0.34, 0.42, '#e2483d', { diff: true, label: 'torii beam', anchorY: 2.95 }));
  o.push(obj('box', -3.75, 2.35, -1.6, 2.3, 0.24, 0.34, '#c93a2e'));
  o.push(obj('box', -3.75, 2.62, -1.6, 0.3, 0.62, 0.3, '#b83226'));
  // pagoda
  const pagoda = (x, z) => {
    let y = 0, w = 1.7;
    for (let tier = 0; tier < 3; tier++) {
      o.push(obj('box', x, y + 0.42, z, w, 0.84, w, tier % 2 ? '#fdf3e0' : '#f7e3c8'));
      o.push(obj('pyramid', x, y + 1.12, z, w + 0.85, 0.55, w + 0.85, '#37404f',
        { ry: Math.PI / 4, diff: tier === 1, label: 'pagoda roof', anchorY: y + 1.15 }));
      y += 1.18; w *= 0.78;
    }
    o.push(obj('cylinder', x, y + 0.35, z, 0.09, 0.8, 0.09, '#ffd23e', { emissive: 0.4 }));
    o.push(obj('sphere', x, y + 0.82, z, 0.24, 0.24, 0.24, '#ffd23e',
      { emissive: 0.7, diff: true, label: 'pagoda finial', anchorY: y + 0.82 }));
  };
  pagoda(4.6, -2.2);
  // cherry trees: dark trunk, pink cloud crowns
  const cherry = (x, z, s, label) => {
    o.push(obj('cylinder', x, 0.7 * s, z, 0.3 * s, 1.4 * s, 0.3 * s, '#5d4030', { rz: 0.08 }));
    o.push(obj('sphere', x, 1.95 * s, z, 1.9 * s, 1.35 * s, 1.9 * s, '#ff8fb8',
      { diff: true, label: label || 'cherry crown', anchorY: 1.95 * s }));
    o.push(obj('sphere', x + 0.75 * s, 1.6 * s, z + 0.3, 1.15 * s, 0.95 * s, 1.15 * s, '#ffa8c8'));
    o.push(obj('sphere', x - 0.8 * s, 1.65 * s, z - 0.25, 1.05 * s, 0.9 * s, 1.05 * s, '#ff7fab'));
  };
  cherry(-5.7, 0.9, 1.1, 'big cherry tree'); cherry(-0.9, -2.9, 1.0, 'back cherry tree');
  cherry(2.2, -3.0, 0.9); cherry(6.0, 0.6, 1.0, 'right cherry tree'); cherry(-2.2, -0.4, 0.75);
  // stone lanterns, rocks, bamboo, tea house
  const stoneLantern = (x, z, label) => {
    o.push(obj('cylinder', x, 0.4, z, 0.22, 0.8, 0.22, '#9aa5b1'));
    o.push(obj('box', x, 0.95, z, 0.52, 0.42, 0.52, '#ffe9a3', { emissive: 0.65, diff: true, label, anchorY: 0.95 }));
    o.push(obj('pyramid', x, 1.36, z, 0.85, 0.42, 0.85, '#7d8aa0', { ry: Math.PI / 4 }));
  };
  stoneLantern(-3.4, 1.4, 'stone lantern'); stoneLantern(3.9, 1.2, 'pond lantern'); stoneLantern(0.9, -1.3, 'garden lantern');
  house(o, -5.3, -3.0, 0.95, '#fdf6e8', '#5d6d80', 'tea house roof', 0.2);
  for (let i = 0; i < 5; i++)
    o.push(obj('cylinder', 5.9 - i * 0.32, 1.1, -3.6 + (i % 2) * 0.3, 0.13, 2.2, 0.13,
      i % 2 ? '#5da86e' : '#4c9860', i === 2 ? { diff: true, label: 'bamboo stalk', anchorY: 1.3 } : {}));
  o.push(obj('sphere', -1.4, 0.3, 3.9, 0.95, 0.62, 0.8, '#9aa5b1', { diff: true, label: 'garden rock', anchorY: 0.38 }));
  o.push(obj('sphere', 4.9, 0.24, 3.7, 0.75, 0.5, 0.65, '#aab5c1'));
  sunBall(o, -5.0, 6.0, -6.5, 0.82, '#fff0c0');
  cloud(o, 1.8, 6.5, -6, 0.95, '#fff0f5'); cloud(o, -2.6, 6.9, -6.5, 0.8, '#ffe8f2');
  const extras = [
    obj('sphere', -4.9, 0.3, 3.8, 0.55, 0.5, 0.55, '#ffb7d5', { diff: true, label: 'extra blossom bush', anchorY: 0.35 }),
    obj('cylinder', 1.9, 0.14, 3.3, 0.55, 0.07, 0.55, '#3da374', { diff: true, label: 'extra lily pad', anchorY: 0.18 }),
  ];
  return { name: 'Cherry Garden', sky: ['#8ecfee', '#ffe3ef', '#fff3e0'], fog: '#ffe3ef',
    particle: { color: '#ffb7d5', kind: 'petal' }, objects: o, extras };
}

// ---------------- 6. Arctic Camp ----------------
export function buildArcticCamp() {
  const o = [];
  base(o, '#e8f2f8', '#8fb3cc', '#7fc4de');
  // icebergs
  const berg = (x, z, s, label) => {
    o.push(obj('cone', x, 0.9 * s, z, 2.2 * s, 1.9 * s, 1.8 * s, '#cfeaf6',
      { diff: true, label: label || 'iceberg', anchorY: 1.0 * s }));
    o.push(obj('cone', x + 0.7 * s, 0.6 * s, z + 0.3, 1.3 * s, 1.25 * s, 1.1 * s, '#e2f3fb'));
  };
  berg(-5.4, 2.6, 1.0, 'left iceberg'); berg(5.6, 2.9, 0.85, 'right iceberg'); berg(2.8, 3.9, 0.6);
  // research huts on stilts
  const hut = (x, z, c, roof, label) => {
    for (const [dx, dz] of [[-0.6, -0.45], [0.6, -0.45], [-0.6, 0.45], [0.6, 0.45]])
      o.push(obj('cylinder', x + dx, 0.3, z + dz, 0.13, 0.6, 0.13, '#5d6d80'));
    o.push(obj('box', x, 1.15, z, 1.7, 1.1, 1.35, c));
    o.push(obj('pyramid', x, 1.98, z, 2.05, 0.6, 1.7, roof,
      { ry: Math.PI / 4, diff: true, label, anchorY: 2.0 }));
    o.push(obj('box', x, 1.2, z + 0.7, 0.42, 0.46, 0.08, '#ffd98a',
      { emissive: 0.8, diff: true, label: 'hut window', anchorY: 1.2 }));
  };
  hut(-3.9, -2.2, '#e2483d', '#f4f1e8', 'red hut roof');
  hut(-0.7, -2.7, '#f29c38', '#37404f', 'orange hut roof');
  hut(2.6, -2.3, '#2e9db8', '#f4f1e8', 'teal hut roof');
  // igloo
  o.push(obj('sphere', 5.3, 0.1, -1.6, 2.1, 1.7, 2.1, '#f2f9fd'));
  o.push(obj('box', 5.3, 0.42, -0.45, 0.72, 0.85, 0.7, '#dceef8', { diff: true, label: 'igloo door', anchorY: 0.5 }));
  o.push(obj('sphere', 5.3, 1.05, -1.6, 0.5, 0.35, 0.5, '#ffffff'));
  // penguins: body, belly, beak, feet
  const penguin = (x, z, s, ry, label) => {
    o.push(obj('sphere', x, 0.52 * s, z, 0.66 * s, 1.05 * s, 0.6 * s, '#2b3049', { ry }));
    o.push(obj('sphere', x + Math.sin(ry) * 0.2 * s, 0.46 * s, z + Math.cos(ry) * 0.2 * s,
      0.46 * s, 0.8 * s, 0.4 * s, '#ffffff', { ry }));
    o.push(obj('cone', x + Math.sin(ry) * 0.34 * s, 0.88 * s, z + Math.cos(ry) * 0.34 * s,
      0.2 * s, 0.34 * s, 0.2 * s, '#f2792f', { rx: Math.PI / 2, ry, diff: true, label: label || 'penguin beak', anchorY: 0.9 * s }));
    o.push(obj('box', x - 0.18 * s, 0.05, z + 0.22 * s, 0.26 * s, 0.09, 0.36 * s, '#f2792f', { ry }));
    o.push(obj('box', x + 0.18 * s, 0.05, z + 0.22 * s, 0.26 * s, 0.09, 0.36 * s, '#f2792f', { ry }));
    o.push(obj('box', x, 1.12 * s, z, 0.5 * s, 0.14 * s, 0.5 * s, '#e2483d',
      { ry, diff: true, label: 'penguin scarf', anchorY: 1.12 * s }));
  };
  penguin(-2.4, 1.2, 1.0, 0.25, 'big penguin'); penguin(-1.5, 1.7, 0.72, -0.2, 'small penguin');
  penguin(1.8, 0.9, 0.88, 0.5); penguin(4.2, 1.5, 0.78, -0.4, 'right penguin');
  // flag pole, sled dogs' sled, crates, antenna
  o.push(obj('cylinder', 0.9, 1.7, -0.9, 0.09, 3.4, 0.09, '#7d8aa0'));
  o.push(obj('box', 1.42, 3.15, -0.9, 1.0, 0.58, 0.06, '#2ee6c8',
    { emissive: 0.35, diff: true, label: 'camp flag', anchorY: 3.15 }));
  o.push(obj('box', -4.9, 0.16, 0.6, 1.7, 0.13, 0.75, '#b84a39', { ry: -0.3, diff: true, label: 'dog sled', anchorY: 0.25 }));
  crate(o, -4.9, 0.55, 0.6, 0.6, '#c98d54', 'sled crate');
  crate(o, 3.8, 0.32, -0.6, 0.64, '#a97c50'); barrel(o, 4.55, -0.5, '#e2483d', 'fuel barrel');
  barrel(o, -2.0, -0.8, '#2e7fb8', 'blue barrel');
  o.push(obj('cylinder', 6.1, 1.6, -3.4, 0.07, 3.2, 0.07, '#7d8aa0'));
  o.push(obj('sphere', 6.1, 3.3, -3.4, 0.55, 0.55, 0.18, '#e8f2f8', { rx: 0.7, diff: true, label: 'satellite dish', anchorY: 3.3 }));
  o.push(obj('sphere', 6.1, 3.62, -3.4, 0.16, 0.16, 0.16, '#ff4d4d', { emissive: 1.0, diff: true, label: 'antenna light', anchorY: 3.62 }));
  lantern(o, -0.4, 1.5, 0.3, '#ffd98a', 'camp lantern');
  // aurora ribbons + moon + stars
  for (let i = 0; i < 9; i++) {
    const x = -6.4 + i * 1.6, y = 6.1 + Math.sin(i * 0.9) * 0.55;
    o.push(obj('box', x, y, -7.2, 1.7, 1.15, 0.1, i % 2 ? '#2ee6a8' : '#3dd8c8',
      { rz: Math.cos(i * 0.9) * 0.35, emissive: 0.75 }));
  }
  for (let i = 0; i < 12; i++)
    o.push(obj('sphere', -6.5 + (i * 41 % 13), 4.4 + (i * 19 % 22) / 10, -7.0, 0.1, 0.1, 0.1,
      '#ffffff', { emissive: 1.0 }));
  sunBall(o, -5.6, 5.9, -6.8, 0.62, '#fdf6d8', 'arctic moon');
  const extras = [
    obj('sphere', 0.2, 0.34, 3.4, 0.55, 0.62, 0.55, '#ffffff', { diff: true, label: 'extra snowball', anchorY: 0.4 }),
    obj('box', -6.0, 0.32, -1.2, 0.64, 0.64, 0.64, '#c98d54', { ry: 0.4, diff: true, label: 'extra crate', anchorY: 0.35 }),
  ];
  return { name: 'Arctic Camp', sky: ['#101c3d', '#274a73', '#3d7a96'], fog: '#274a73',
    particle: { color: '#ffffff', kind: 'snow' }, objects: o, extras };
}

export const SCENE_BUILDERS = [
  buildHarborDawn, buildAlpineVillage, buildDesertOasis,
  buildNeonMarket, buildCherryGarden, buildArcticCamp,
];
export const SCENE_NAMES = ['Harbor Dawn', 'Alpine Village', 'Desert Oasis',
  'Neon Night Market', 'Cherry Garden', 'Arctic Camp'];
