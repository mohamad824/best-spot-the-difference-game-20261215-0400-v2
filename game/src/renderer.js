// renderer.js — hand-written WebGL1 renderer for PRISM PAIRS.
// Low-poly flat-shaded primitives (box, cone, cylinder, sphere, pyramid),
// one lambert shader with fog + emissive, a gradient sky quad, and a
// gl.POINTS pass for ambient particles. No libraries, fully offline.

export function hexColor(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
export function shadeColor(hex, f) {
  const c = hexColor(hex);
  return [Math.min(1, c[0] * f), Math.min(1, c[1] * f), Math.min(1, c[2] * f)];
}

// ---------- small column-major mat4 toolkit ----------
export function mat4Identity() { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
export function mat4Multiply(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
    for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}
export function mat4Perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return [f / aspect,0,0,0, 0,f,0,0, 0,0,(far + near) * nf,-1, 0,0,2 * far * near * nf,0];
}
export function mat4LookAt(eye, center, up) {
  const z = norm3(sub3(eye, center)), x = norm3(cross3(up, z)), y = cross3(z, x);
  return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
          -dot3(x, eye), -dot3(y, eye), -dot3(z, eye), 1];
}
function sub3(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function cross3(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
function dot3(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
function norm3(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }

// Model matrix: translate * rotY * rotX * rotZ * scale.
export function mat4Compose(o) {
  const cy = Math.cos(o.ry || 0), sy = Math.sin(o.ry || 0);
  const cx = Math.cos(o.rx || 0), sx = Math.sin(o.rx || 0);
  const cz = Math.cos(o.rz || 0), sz = Math.sin(o.rz || 0);
  const ry = [cy,0,-sy,0, 0,1,0,0, sy,0,cy,0, 0,0,0,1];
  const rx = [1,0,0,0, 0,cx,sx,0, 0,-sx,cx,0, 0,0,0,1];
  const rz = [cz,sz,0,0, -sz,cz,0,0, 0,0,1,0, 0,0,0,1];
  const s = [o.sx,0,0,0, 0,o.sy,0,0, 0,0,o.sz,0, 0,0,0,1];
  const t = [1,0,0,0, 0,1,0,0, 0,0,1,0, o.x, o.y, o.z, 1];
  return mat4Multiply(t, mat4Multiply(ry, mat4Multiply(rx, mat4Multiply(rz, s))));
}

// Project a world point to panel-local pixels. Returns {x, y, behind}.
export function projectPoint(mvp, p, w, h) {
  const x = mvp[0]*p[0] + mvp[4]*p[1] + mvp[8]*p[2] + mvp[12];
  const y = mvp[1]*p[0] + mvp[5]*p[1] + mvp[9]*p[2] + mvp[13];
  const z = mvp[2]*p[0] + mvp[6]*p[1] + mvp[10]*p[2] + mvp[14];
  const wgt = mvp[3]*p[0] + mvp[7]*p[1] + mvp[11]*p[2] + mvp[15];
  if (wgt <= 0.01) return { x: -999, y: -999, behind: true };
  return { x: (x / wgt * 0.5 + 0.5) * w, y: (0.5 - y / wgt * 0.5) * h, z: z / wgt, behind: false };
}

// ---------- primitive geometry (unit size, centred, flat shaded) ----------
function pushTri(arr, a, b, c) {
  const u = sub3(b, a), v = sub3(c, a), n = norm3(cross3(u, v));
  for (const p of [a, b, c]) arr.push(p[0], p[1], p[2], n[0], n[1], n[2]);
}
function pushQuad(arr, a, b, c, d) { pushTri(arr, a, b, c); pushTri(arr, a, c, d); }

export function buildBoxGeometry() {
  const a = [], h = 0.5;
  const v = [[-h,-h,-h],[h,-h,-h],[h,h,-h],[-h,h,-h],[-h,-h,h],[h,-h,h],[h,h,h],[-h,h,h]];
  pushQuad(a, v[4], v[5], v[6], v[7]); pushQuad(a, v[1], v[0], v[3], v[2]);
  pushQuad(a, v[5], v[1], v[2], v[6]); pushQuad(a, v[0], v[4], v[7], v[3]);
  pushQuad(a, v[7], v[6], v[2], v[3]); pushQuad(a, v[0], v[1], v[5], v[4]);
  return a;
}
export function buildPyramidGeometry() {
  const a = [], h = 0.5, apex = [0, h, 0];
  const c = [[-h,-h,-h],[h,-h,-h],[h,-h,h],[-h,-h,h]];
  for (let i = 0; i < 4; i++) pushTri(a, c[(i + 1) % 4], c[i], apex);
  pushQuad(a, c[0], c[1], c[2], c[3]);
  return a;
}
export function buildConeGeometry(seg = 14) {
  const a = [], apex = [0, 0.5, 0], centre = [0, -0.5, 0];
  for (let i = 0; i < seg; i++) {
    const t0 = i / seg * Math.PI * 2, t1 = (i + 1) / seg * Math.PI * 2;
    const p0 = [Math.cos(t0) * 0.5, -0.5, Math.sin(t0) * 0.5];
    const p1 = [Math.cos(t1) * 0.5, -0.5, Math.sin(t1) * 0.5];
    pushTri(a, p1, p0, apex); pushTri(a, p0, p1, centre);
  }
  return a;
}
export function buildCylinderGeometry(seg = 14) {
  const a = [];
  for (let i = 0; i < seg; i++) {
    const t0 = i / seg * Math.PI * 2, t1 = (i + 1) / seg * Math.PI * 2;
    const b0 = [Math.cos(t0) * 0.5, -0.5, Math.sin(t0) * 0.5], b1 = [Math.cos(t1) * 0.5, -0.5, Math.sin(t1) * 0.5];
    const u0 = [b0[0], 0.5, b0[2]], u1 = [b1[0], 0.5, b1[2]];
    pushQuad(a, b1, b0, u0, u1);
    pushTri(a, u1, u0, [0, 0.5, 0]); pushTri(a, b0, b1, [0, -0.5, 0]);
  }
  return a;
}
export function buildSphereGeometry(lat = 9, lon = 13) {
  const a = [], pt = (la, lo) => {
    const phi = la / lat * Math.PI, th = lo / lon * Math.PI * 2;
    return [Math.sin(phi) * Math.cos(th) * 0.5, Math.cos(phi) * 0.5, Math.sin(phi) * Math.sin(th) * 0.5];
  };
  for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++)
    pushQuad(a, pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j));
  return a;
}

const VERT = `
attribute vec3 aPos; attribute vec3 aNorm;
uniform mat4 uMVP; uniform mat4 uModel;
varying vec3 vNorm; varying float vDepth;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vNorm = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNorm;
  vec4 clip = uMVP * vec4(aPos, 1.0);
  vDepth = clip.w;
  gl_Position = clip;
}`;
const FRAG = `
precision mediump float;
uniform vec3 uColor; uniform float uEmissive; uniform vec3 uFog;
varying vec3 vNorm; varying float vDepth;
void main() {
  vec3 n = normalize(vNorm);
  vec3 sun = normalize(vec3(0.45, 0.85, 0.55));
  float diff = max(dot(n, sun), 0.0);
  float hemi = 0.5 + 0.5 * n.y;
  vec3 col = uColor * (0.33 + 0.30 * hemi + 0.66 * diff);
  col += uColor * uEmissive;
  float fog = smoothstep(20.0, 38.0, vDepth);
  col = mix(col, uFog, fog * 0.55);
  gl_FragColor = vec4(col, 1.0);
}`;
const SKY_VERT = `
attribute vec2 aPos; attribute vec3 aCol; varying vec3 vCol;
void main() { vCol = aCol; gl_Position = vec4(aPos, 0.999, 1.0); }`;
const SKY_FRAG = `
precision mediump float; varying vec3 vCol;
void main() { gl_FragColor = vec4(vCol, 1.0); }`;
const PT_VERT = `
attribute vec3 aPos; uniform mat4 uMVP; uniform float uSize;
void main() {
  vec4 clip = uMVP * vec4(aPos, 1.0);
  gl_PointSize = uSize * 14.0 / max(clip.w, 1.0);
  gl_Position = clip;
}`;
const PT_FRAG = `
precision mediump float; uniform vec3 uColor; uniform float uAlpha;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  if (dot(d, d) > 0.25) discard;
  gl_FragColor = vec4(uColor, uAlpha);
}`;

function compileProgram(gl, vs, fs) {
  const make = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  return p;
}

export class DioramaRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    this.prog = compileProgram(gl, VERT, FRAG);
    this.skyProg = compileProgram(gl, SKY_VERT, SKY_FRAG);
    this.ptProg = compileProgram(gl, PT_VERT, PT_FRAG);
    this.meshes = {};
    const defs = { box: buildBoxGeometry(), pyramid: buildPyramidGeometry(),
      cone: buildConeGeometry(), cylinder: buildCylinderGeometry(), sphere: buildSphereGeometry() };
    for (const [name, data] of Object.entries(defs)) {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      this.meshes[name] = { buf, count: data.length / 6 };
    }
    this.skyBuf = gl.createBuffer();
    this.ptBuf = gl.createBuffer();
    gl.enable(gl.DEPTH_TEST);
  }
  resize(w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.dpr = dpr;
  }
  // Draw one diorama panel into a CSS-pixel rect of the canvas.
  drawPanel(rect, objects, sky, fogHex, camAngle, particles, particleColor) {
    const gl = this.gl, dpr = this.dpr || 1;
    const vx = Math.round(rect.x * dpr), vy = Math.round((this.canvas.height / dpr - rect.y - rect.h) * dpr);
    const vw = Math.round(rect.w * dpr), vh = Math.round(rect.h * dpr);
    gl.viewport(vx, vy, vw, vh);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(vx, vy, vw, vh);
    // sky gradient quad
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    gl.useProgram(this.skyProg);
    const top = hexColor(sky[0]), mid = hexColor(sky[1]), bot = hexColor(sky[2]);
    const quad = new Float32Array([
      -1,-1,...bot, 1,-1,...bot, -1,0.1,...mid, 1,0.1,...mid, -1,1,...top, 1,1,...top]);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.skyBuf);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.DYNAMIC_DRAW);
    const sp = gl.getAttribLocation(this.skyProg, 'aPos'), sc = gl.getAttribLocation(this.skyProg, 'aCol');
    gl.enableVertexAttribArray(sp); gl.enableVertexAttribArray(sc);
    gl.vertexAttribPointer(sp, 2, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(sc, 3, gl.FLOAT, false, 20, 8);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 6);
    gl.disableVertexAttribArray(sp); gl.disableVertexAttribArray(sc);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    // camera + objects
    const eye = [Math.sin(camAngle) * 3.4, 13.9, 17.6];
    const view = mat4LookAt(eye, [0, 0.1, -0.4], [0, 1, 0]);
    const proj = mat4Perspective(0.82, rect.w / rect.h, 0.1, 90);
    const vp = mat4Multiply(proj, view);
    gl.useProgram(this.prog);
    const uMVP = gl.getUniformLocation(this.prog, 'uMVP'), uModel = gl.getUniformLocation(this.prog, 'uModel');
    const uColor = gl.getUniformLocation(this.prog, 'uColor'), uEm = gl.getUniformLocation(this.prog, 'uEmissive');
    const uFog = gl.getUniformLocation(this.prog, 'uFog');
    gl.uniform3fv(uFog, hexColor(fogHex));
    const aPos = gl.getAttribLocation(this.prog, 'aPos'), aNorm = gl.getAttribLocation(this.prog, 'aNorm');
    gl.enableVertexAttribArray(aPos); gl.enableVertexAttribArray(aNorm);
    let lastKind = null;
    for (const o of objects) {
      if (o.hidden) continue;
      if (o.kind !== lastKind) {
        const m = this.meshes[o.kind];
        gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0);
        gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 24, 12);
        lastKind = o.kind;
      }
      const model = mat4Compose(o);
      gl.uniformMatrix4fv(uModel, false, model);
      gl.uniformMatrix4fv(uMVP, false, mat4Multiply(vp, model));
      gl.uniform3fv(uColor, hexColor(o.color));
      gl.uniform1f(uEm, o.emissive || 0);
      gl.drawArrays(gl.TRIANGLES, 0, this.meshes[o.kind].count);
    }
    gl.disableVertexAttribArray(aPos); gl.disableVertexAttribArray(aNorm);
    // ambient particles
    if (particles && particles.length) {
      gl.useProgram(this.ptProg);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      const data = new Float32Array(particles.length * 3);
      particles.forEach((p, i) => { data[i*3] = p[0]; data[i*3+1] = p[1]; data[i*3+2] = p[2]; });
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ptBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      const pp = gl.getAttribLocation(this.ptProg, 'aPos');
      gl.enableVertexAttribArray(pp);
      gl.vertexAttribPointer(pp, 3, gl.FLOAT, false, 0, 0);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.ptProg, 'uMVP'), false, vp);
      gl.uniform3fv(gl.getUniformLocation(this.ptProg, 'uColor'), hexColor(particleColor || '#ffffff'));
      gl.uniform1f(gl.getUniformLocation(this.ptProg, 'uAlpha'), 0.75);
      gl.uniform1f(gl.getUniformLocation(this.ptProg, 'uSize'), 3.4 * dpr);
      gl.drawArrays(gl.POINTS, 0, particles.length);
      gl.disableVertexAttribArray(pp);
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
    gl.disable(gl.SCISSOR_TEST);
    return vp; // caller projects difference anchors with this
  }
}
