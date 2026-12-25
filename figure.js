// The Blanks: smooth plaster figures with a paint-drop head. The body is a single
// skin, grown around a few invisible bones as one blended shape, so there are no
// joints or seams. Each vertex holds its own paint colour.
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SIZE = .66;                                     // how tall a Blank stands, in metres

// bone: where it pivots, then a tapered capsule from a to b (heights in its own space)
const BONES = [
  { n: 'torso', pivot: [0, .24, 0], a: .09, ra: .142, b: .35, rb: .098 },
  { n: 'head', pivot: [0, .62, 0], a: .145, ra: .15, b: .325, rb: .048 },
  { n: 'armL', pivot: [.115, .58, 0], a: -.01, ra: .046, b: -.31, rb: .054 },
  { n: 'armR', pivot: [-.115, .58, 0], a: -.01, ra: .046, b: -.31, rb: .054 },
  { n: 'legL', pivot: [.075, .31, 0], a: 0, ra: .076, b: -.235, rb: .073 },
  { n: 'legR', pivot: [-.075, .31, 0], a: 0, ra: .076, b: -.235, rb: .073 },
];

// aL/aR/lL/lR are [forward swing, sideways lift]
const POSES = {
  Stand: { aL: [0, .18], aR: [0, .18], lL: [0, .03], lR: [0, .03] },
  Soldier: { aL: [0, .02], aR: [0, .02], lL: [0, -.04], lR: [0, -.04] },
  'T-shape': { aL: [0, 1.57], aR: [0, 1.57], lL: [0, 0], lR: [0, 0] },
  Star: { aL: [0, 2.2], aR: [0, 2.2], lL: [0, .6], lR: [0, .6] },
  Diver: { aL: [0, 2.95], aR: [0, 2.95], lL: [0, 0], lR: [0, 0] },
  Teapot: { aL: [0, .85], aR: [0, 2.3], lL: [0, .1], lR: [0, .1], rz: .16 },
  Ball: { aL: [-1.1, .1], aR: [-1.1, .1], lL: [-1.9, .1], lR: [-1.9, .1], y: -.2, rx: .25, head: -.09 },
  Sit: { aL: [-.4, .2], aR: [-.4, .2], lL: [-1.5, .15], lR: [-1.5, .15], y: -.2 },
  'Lie flat': { aL: [0, .1], aR: [0, .1], lL: [0, .05], lR: [0, .05], rx: -Math.PI / 2, y: .14, z: .5 },
  'Lie star': { aL: [0, 1.9], aR: [0, 1.9], lL: [0, .6], lR: [0, .6], rx: -Math.PI / 2, y: .14, z: .5 },
  Sideways: { aL: [0, .1], aR: [0, .1], lL: [0, .05], lR: [0, .05], rz: Math.PI / 2, y: .18, x: .5 },
  Wave: { aL: [0, 2.6], aR: [0, .15], lL: [0, .08], lR: [0, .08], rz: -.06 },
  Runner: { aL: [-1.2, .15], aR: [1.1, .15], lL: [1, .05], lR: [-1.1, .05], rx: .18 },
  Kneel: { aL: [-.3, .2], aR: [-.3, .2], lL: [1.5, .05], lR: [-1.35, .08], y: -.2 },
  Bow: { aL: [-.5, .1], aR: [-.5, .1], lL: [-.9, .03], lR: [-.9, .03], rx: .9, y: -.05, z: -.28 },
  Zombie: { aL: [-1.5, .05], aR: [-1.5, .05], lL: [0, .05], lR: [0, .05] },
  Flamingo: { aL: [0, 1.35], aR: [0, 1.35], lL: [0, 0], lR: [-1.4, .05] },
  Arrow: { aL: [0, .75], aR: [0, .75], lL: [0, -.05], lR: [0, -.05] },
  Lunge: { aL: [0, 1.57], aR: [0, .5], lL: [0, .95], lR: [0, .1], y: -.08, rz: .12 },
  Headstand: { aL: [0, 2.3], aR: [0, 2.3], lL: [0, .3], lR: [0, .3], rz: Math.PI, y: 1.02 },
};

const shared = { white: new THREE.MeshBasicMaterial({ color: 0xffffff }), ghost: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }) };
const _v = new THREE.Vector3(), _m = new THREE.Matrix4();

// ---------- the blended shape. seg holds each bone's capsule: a, b-a, 1/|b-a|^2, ra, rb-ra
let fd = 0, fx = 0, fy = 0, fz = 0, ft = 0;
function capsule(s, i, x, y, z) {
  const o = i * 9, px = x - s[o], py = y - s[o + 1], pz = z - s[o + 2], u = (px * s[o + 3] + py * s[o + 4] + pz * s[o + 5]) * s[o + 6], q = px * px + py * py + pz * pz - u * u / s[o + 6], sl = s[o + 8] * Math.sqrt(s[o + 6]), t = clamp(u + Math.sqrt(q > 0 ? q : 0) * sl / Math.sqrt(1 - sl * sl) * Math.sqrt(s[o + 6]));
  fx = px - s[o + 3] * t; fy = py - s[o + 4] * t; fz = pz - s[o + 5] * t; const L = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1e-6; fd = L - s[o + 7] - s[o + 8] * t; fx /= L; fy /= L; fz /= L; ft = t;
}
// distance and direction to the skin; limbs melt into the body at the joint but not at the hand or foot
function skinAt(s, x, y, z) {
  capsule(s, 0, x, y, z); let d = fd, a = fx, b = fy, c = fz;
  for (let i = 1; i < 6; i++) {
    capsule(s, i, x, y, z); const u = clamp(ft * 1.7), k = i === 1 ? .11 : lerp(.095, .008, u * u * (3 - 2 * u)), h = clamp(.5 + .5 * (d - fd) / k);
    d = lerp(d, fd, h) - k * h * (1 - h); a = lerp(a, fx, h); b = lerp(b, fy, h); c = lerp(c, fz, h);
  }
  fd = d; fx = a; fy = b; fz = c;
}
function segments(mats, out = new Float32Array(54)) {
  BONES.forEach((q, i) => { const e = mats[i].elements, o = i * 9, d = q.b - q.a; for (let k = 0; k < 3; k++) { out[o + k] = e[4 + k] * q.a + e[12 + k]; out[o + 3 + k] = e[4 + k] * d; } out[o + 6] = 1 / (d * d); out[o + 7] = q.ra; out[o + 8] = q.rb - q.ra; }); return out;
}
const boneRig = () => { const body = new THREE.Group(), part = {}; for (const q of BONES) { const g = new THREE.Group(); g.position.set(...q.pivot); body.add(g); part[q.n] = g; } return { body, part }; };
const REST = (() => { const { body, part } = boneRig(); part.armL.rotation.z = 1.05; part.armR.rotation.z = -1.05; part.legL.rotation.z = .3; part.legR.rotation.z = -.3; body.updateMatrixWorld(true); const m = BONES.map(q => part[q.n].matrixWorld.clone()); return { seg: segments(m), inv: m.map(q => q.clone().invert()) }; })();

// Wrap the resting shape in an even mesh (surface nets) at a chosen spacing.
const SKINS = {};
function skinMesh(h) {
  if (SKINS[h]) return SKINS[h];
  const s = REST.seg, x0 = -.55, y0 = -.06, z0 = -.24, nx = Math.ceil(1.1 / h), ny = Math.ceil(1.16 / h), nz = Math.ceil(.48 / h), F = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx;) { skinAt(s, x0 + i * h, y0 + j * h, z0 + k * h); let n = Math.max(1, Math.floor(Math.abs(fd) / h * .8) - 1); const v = fd; for (; n-- && i < nx; i++) F[at(i, j, k)] = v; }
  const id = new Int32Array(F.length).fill(-1), P = [], I = [], C = [0, 1, 2, 3, 4, 5, 6, 7].map(q => [q & 1, q >> 1 & 1, q >> 2]), E = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const f0 = F[at(i, j, k)]; if (Math.abs(f0) > h * 3) continue; const f = C.map(c => F[at(i + c[0], j + c[1], k + c[2])]); let n = 0, x = 0, y = 0, z = 0;
    for (const [a, b] of E) if (f[a] < 0 !== f[b] < 0) { const t = f[a] / (f[a] - f[b]); x += lerp(C[a][0], C[b][0], t); y += lerp(C[a][1], C[b][1], t); z += lerp(C[a][2], C[b][2], t); n++; }
    if (n) { id[at(i, j, k)] = P.length / 3; P.push(x0 + (i + x / n) * h, y0 + (j + y / n) * h, z0 + (k + z / n) * h); }
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = F[at(i, j, k)] < 0, g = (p, q, r) => id[at(i - p, j - q, k - r)]; if (Math.abs(F[at(i, j, k)]) > h * 3) continue;
    if (a !== F[at(i + 1, j, k)] < 0) quad(g(0, 1, 1), g(0, 0, 1), g(0, 0, 0), g(0, 1, 0), !a); if (a !== F[at(i, j + 1, k)] < 0) quad(g(1, 0, 1), g(1, 0, 0), g(0, 0, 0), g(0, 0, 1), !a); if (a !== F[at(i, j, k + 1)] < 0) quad(g(1, 1, 0), g(0, 1, 0), g(0, 0, 0), g(1, 0, 0), !a);
  }
  const n = P.length / 3, w = new Float32Array(n * 6), main = new Uint8Array(n), along = new Float32Array(n);
  for (let v = 0; v < n; v++) { const d = []; let lo = 1e9; for (let i = 0; i < 6; i++) { capsule(s, i, P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); d.push(fd); if (fd < lo) { lo = fd; main[v] = i; along[v] = ft; } } let sum = 0; for (let i = 0; i < 6; i++) sum += w[v * 6 + i] = Math.max(0, 1 - (d[i] - lo) / .055) ** 2; for (let i = 0; i < 6; i++) w[v * 6 + i] /= sum; }
  return SKINS[h] = { n, rest: new Float32Array(P), index: new THREE.BufferAttribute(new Uint32Array(I), 1), w, main, along };
}
const FINE = .0085, MEDIUM = .0085, COARSE = .024;

class Shell { // one posed copy of the skin
  constructor(h) { const k = this.k = skinMesh(h), g = this.geo = new THREE.BufferGeometry(); this.pos = new Float32Array(k.n * 3); this.nor = new Float32Array(k.n * 3); for (const [n, a] of [['position', this.pos], ['normal', this.nor]]) g.setAttribute(n, new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(k.index); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .5, 0), 1.4); }
  // bend with the bones, then settle every vertex back onto the blended shape so joints stay round
  bend(mats, seg, steps) {
    const { n, rest, w } = this.k, M = mats.map((m, i) => _m.multiplyMatrices(m, REST.inv[i]).elements.slice()), P = this.pos, N = this.nor;
    for (let v = 0; v < n; v++) {
      const a = rest[v * 3], b = rest[v * 3 + 1], c = rest[v * 3 + 2]; let x = 0, y = 0, z = 0;
      for (let i = 0; i < 6; i++) { const q = w[v * 6 + i]; if (!q) continue; const e = M[i]; x += q * (e[0] * a + e[4] * b + e[8] * c + e[12]); y += q * (e[1] * a + e[5] * b + e[9] * c + e[13]); z += q * (e[2] * a + e[6] * b + e[10] * c + e[14]); }
      for (let s = 0; s < steps; s++) { skinAt(seg, x, y, z); const d = clamp(fd, -.05, .05); x -= fx * d; y -= fy * d; z -= fz * d; }
      P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; const L = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1; N[v * 3] = fx / L; N[v * 3 + 1] = fy / L; N[v * 3 + 2] = fz / L;
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}
// paint is stored as ordinary sRGB bytes and decoded in the shader
const DECODE = 'diffuseColor.rgb *= mix(pow((vColor.rgb + .055) / 1.055, vec3(2.4)), vColor.rgb / 12.92, vec3(lessThanEqual(vColor.rgb, vec3(.04045))));';

class Fig {
  constructor(scale = SIZE, detail = MEDIUM) {
    this.shell = new Shell(detail); this.low = new Shell(COARSE); this.n = this.shell.k.n; this.data = new Uint8Array(this.n * 4).fill(255);
    this.col = new THREE.BufferAttribute(this.data, 4, true).setUsage(THREE.DynamicDrawUsage); this.shell.geo.setAttribute('color', this.col);
    this.lit = new THREE.MeshLambertMaterial({ vertexColors: true }); this.flat = new THREE.MeshBasicMaterial({ vertexColors: true });
    // pressed against a surface, the skin takes that surface's light, so a good colour match really matches
    this.lean = { value: new THREE.Vector4(0, 1, 0, 0) };
    this.lit.onBeforeCompile = sh => { sh.uniforms.lean = this.lean; sh.fragmentShader = 'uniform vec4 lean;\n' + sh.fragmentShader.replace('#include <color_fragment>', DECODE).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, (viewMatrix * vec4(lean.xyz, 0.)).xyz, lean.w));'); };
    this.flat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', DECODE); };
    this.root = new THREE.Group(); this.squash = new THREE.Group(); this.tilt = new THREE.Group(); this.tilt.position.y = .5;
    const rig = boneRig(); this.body = rig.body; this.part = rig.part; this.body.position.y = -.5; this.lean2 = this.turn = this.turned = 0;
    this.root.add(this.squash); this.squash.add(this.tilt); this.tilt.add(this.body); this.root.scale.setScalar(scale); this.scale = scale;
    const m = new THREE.Mesh(this.shell.geo, this.lit), lo = new THREE.Mesh(this.low.geo, shared.ghost); m.receiveShadow = true; lo.castShadow = true; this.tilt.add(m, lo); this.meshes = [m]; this.touch = [lo]; // the coarse copy casts the shadow and feels for fingers
    this.cur = {}; this.walk = 0; this.phase = 0; this.sq = 1; this.stuck = null; this.pos = this.root.position; this.yaw = 0; this.vy = 0; this.undo = []; this.key = ''; this.setPose('Stand', true);
  }
  setPose(name, now) { this.pose = name; this.goal = POSES[name]; if (now) this.animate(1, true); }
  animate(dt, now) {
    const k = now ? 1 : 1 - Math.exp(-dt * 14), c = this.cur, g = this.goal;
    const go = (key, v) => c[key] = now || c[key] === undefined ? v : lerp(c[key], v, k);
    const sw = this.walk > .05 ? Math.sin(this.phase) * .75 * Math.min(1, this.walk) : 0;
    this.phase += dt * 11 * (this.walk > .05 ? 1 : 0);
    const P = this.part;
    P.armL.rotation.set(go('a', g.aL[0]) + sw, 0, go('b', g.aL[1]));
    P.armR.rotation.set(go('c', g.aR[0]) - sw, 0, -go('d', g.aR[1]));
    P.legL.rotation.set(go('e', g.lL[0]) - sw, 0, go('f', g.lL[1]));
    P.legR.rotation.set(go('g', g.lR[0]) + sw, 0, -go('h', g.lR[1]));
    P.head.position.y = .62 + go('i', g.head || 0);
    this.body.rotation.set(go('j', g.rx || 0), 0, go('k', g.rz || 0));
    this.body.position.set(go('l', g.x || 0), go('m', g.y || 0) + Math.abs(sw) * .04 - .5, go('n', g.z || 0));
    // the turntable: lift off the wall and spin so every side can be painted
    this.turned = now ? this.turn : lerp(this.turned, this.turn, k); const off = this.stuck ? Math.min(1, Math.abs(this.turned) * 1.6) : 0;
    this.squash.position.set(-Math.sin(this.turned) * off * .42, 0, Math.cos(this.turned) * off * .42); this.tilt.rotation.z = go('o', this.lean2);
    const flat = this.stuck ? lerp(.5, 1, off) : 1; this.sq = now ? flat : lerp(this.sq, flat, k);
    this.squash.scale.z = this.sq;
    this.root.rotation.y = this.yaw + this.turned;
    const lie = !this.stuck && Math.abs(g.rx || 0) > 1.2, L = this.lean.value;
    if (lie) L.set(0, 1, 0, .6); else if (this.stuck) L.set(Math.sin(this.yaw), 0, Math.cos(this.yaw), .72); else L.w = 0;
    this.settle(now);
  }
  settle(now) { // rebuild the skin only when a bone has moved
    let key = ''; const rough = a => Math.round(a * 400); for (const q of BONES) { const r = this.part[q.n].rotation; key += rough(r.x) + ',' + rough(r.z) + ','; } const b = this.body; key += [b.rotation.x, b.rotation.z, b.position.x, b.position.y, b.position.z, this.part.head.position.y].map(rough);
    const moved = key !== this.key; if (!moved && this.fine) return; this.key = key; this.fine = now || !moved;
    b.updateMatrix(); const mats = BONES.map(q => { const g = this.part[q.n]; g.updateMatrix(); return new THREE.Matrix4().multiplyMatrices(b.matrix, g.matrix); }), seg = segments(mats); this.shell.bend(mats, seg, this.fine ? 5 : 1); this.low.bend(mats, seg, 3);
  }
  center(out = new THREE.Vector3()) { this.root.updateMatrixWorld(true); return this.part.torso.localToWorld(out.set(0, .24, 0)); }
  dirty() { this.col.needsUpdate = true; }
  fill(c) { const d = this.data; for (let i = 0; i < d.length; i += 4) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } this.dirty(); }
  fillPart(n, c, from = 0) { const k = this.shell.k, b = BONES.findIndex(q => q.n === n), d = this.data; for (let v = 0; v < this.n; v++) if (k.main[v] === b && k.along[v] >= from) { d[v * 4] = c[0]; d[v * 4 + 1] = c[1]; d[v * 4 + 2] = c[2]; } this.dirty(); }
  snap() { this.undo.push(this.data.slice()); if (this.undo.length > 20) this.undo.shift(); }
  back() { const s = this.undo.pop(); if (s) { this.data.set(s); this.dirty(); } return !!s; }
  // Paint every vertex within r metres of a world point. soft 0..1 feathers the edge;
  // mirror also paints the matching spot on the other side of the body.
  dab(w, r, c, alpha = 1, soft = .25, mirror = false) {
    const l = _v.copy(w).applyMatrix4(_m.copy(this.meshes[0].matrixWorld).invert()), R = r / this.scale, k = this.shell.k, i = this.stamp(this.shell.pos, l.x, l.y, l.z, R, c, alpha, soft);
    if (mirror && i >= 0) this.stamp(k.rest, -k.rest[i * 3], k.rest[i * 3 + 1], k.rest[i * 3 + 2], R, c, alpha, soft); this.dirty();
  }
  stamp(P, x, y, z, R, c, alpha, soft) {
    const d = this.data, R2 = R * R, core = R2 * (1 - soft); let best = 1e9, near = -1;
    for (let v = 0, o = 0; v < this.n; v++, o += 3) {
      const dx = P[o] - x, dy = P[o + 1] - y, dz = P[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < best) { best = q; near = v; } if (q > R2) continue;
      const a = (q < core ? 1 : (R2 - q) / (R2 - core)) * alpha, j = v * 4; for (let k = 0; k < 3; k++) d[j + k] = Math.round(d[j + k] + (c[k] - d[j + k]) * a);
    }
    return near;
  }
  // the paint colours on show, for coloured splashes
  sample(n) { const o = []; for (let i = 0; i < n; i++) { const k = (Math.random() * this.n | 0) * 4; o.push([this.data[k], this.data[k + 1], this.data[k + 2]]); } return o; }
  // A random spot on the skin, in world space.
  skin(out) { const v = (Math.random() * this.n | 0) * 3, P = this.shell.pos; return this.meshes[0].localToWorld(out.set(P[v], P[v + 1], P[v + 2])); }
  dispose() { this.root.removeFromParent(); this.shell.geo.dispose(); this.low.geo.dispose(); this.lit.dispose(); this.flat.dispose(); }
}

function makeCleaner() {
  const f = new Fig(1.6, .013), teal = [20, 124, 128], skin = [246, 196, 92], glove = [255, 92, 60];
  f.fillPart('torso', teal); f.fillPart('head', skin);
  for (const n of ['armL', 'armR']) f.fillPart(n, teal);
  for (const n of ['legL', 'legR']) f.fillPart(n, [15, 88, 96]);
  for (const n of ['armL', 'armR', 'legL', 'legR']) f.fillPart(n, glove, .72);
  const add = (g, c, x, y, z, to) => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.castShadow = true; to.add(m); return m; };
  add(new THREE.CylinderGeometry(.13, .2, .17, 20), 0xff5c3c, 0, .33, 0, f.part.head);
  add(new THREE.CylinderGeometry(.27, .28, .025, 24), 0xff5c3c, 0, .25, 0, f.part.head);
  add(new THREE.CylinderGeometry(.095, .095, .32, 16), 0xf4f6f8, 0, .25, -.2, f.part.torso);
  add(new THREE.CylinderGeometry(.097, .097, .09, 16), 0x3aa8ff, 0, .22, -.2, f.part.torso);
  const gun = add(new THREE.CylinderGeometry(.018, .03, .34, 10), 0x22303c, 0, -.38, .12, f.part.armR); gun.rotation.x = Math.PI / 2;
  for (const k of [-1, 1]) { const g = add(new THREE.CylinderGeometry(.045, .045, .03, 16), 0x22303c, k * .056, .16, .145, f.part.head); g.rotation.x = Math.PI / 2; const l = add(new THREE.CylinderGeometry(.033, .033, .036, 16), 0x9fe3ff, k * .056, .16, .147, f.part.head); l.rotation.x = Math.PI / 2; }
  f.goal = POSES.Stand; f.setPose('Stand', true); return f;
}
