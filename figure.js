// The Blanks: little plaster figures with a paint-drop head. Every body part is a
// surface of revolution, so each texel's 3D position is known and the brush can
// paint in real space with no seams or stretching.
const TS = 512;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const PARTS = [
  { n: 'torso', x: 0, y: 0, w: 256, h: 256, pivot: [0, .24, 0],
    prof: t => [Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), .5) * lerp(.175, .125, t), t * .43], dz: .82 },
  { n: 'head', x: 256, y: 0, w: 256, h: 256, pivot: [0, .62, 0],
    prof: t => { const s = Math.pow(t, .82); return [Math.pow(Math.max(0, Math.sin(Math.PI * s)), .72) * .172 * (1 - .22 * t), t * .4]; }, dz: .95 },
  { n: 'armL', x: 0, y: 256, w: 128, h: 256, pivot: [.125, .58, 0], limb: [.36, .046, .062] },
  { n: 'armR', x: 128, y: 256, w: 128, h: 256, pivot: [-.125, .58, 0], limb: [.36, .046, .062] },
  { n: 'legL', x: 256, y: 256, w: 128, h: 256, pivot: [.08, .31, 0], limb: [.31, .068, .082] },
  { n: 'legR', x: 384, y: 256, w: 128, h: 256, pivot: [-.08, .31, 0], limb: [.31, .068, .082] },
];
PARTS.forEach((p, i) => p.twin = [0, 1, 3, 2, 5, 4][i]);
for (const p of PARTS) {
  if (p.limb) {
    const [L, r0, r1] = p.limb;                       // t=0 is the hand or foot, t=1 the joint
    p.prof = t => [Math.pow(Math.max(0, Math.sin(Math.PI * clamp(t))), .38) * lerp(r1, r0, clamp(t * 1.7)), -L + t * L];
    p.dz = 1;
  }
  p.rowR = new Float32Array(p.h); p.rowY = new Float32Array(p.h);
  for (let j = 0; j < p.h; j++) { const q = p.prof((j + .5) / p.h); p.rowR[j] = q[0]; p.rowY[j] = q[1]; }
  p.sin = new Float32Array(p.w); p.cos = new Float32Array(p.w);
  for (let i = 0; i < p.w; i++) { const a = (i + .5) / p.w * Math.PI * 2; p.sin[i] = Math.sin(a); p.cos[i] = Math.cos(a) * p.dz; }
  const NU = 28, NV = 18, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const [r, y] = p.prof(j / NV), a = i / NU * Math.PI * 2;
    pos.push(r * Math.sin(a), y, r * Math.cos(a) * p.dz);
    uv.push((p.x + .5 + i / NU * (p.w - 1)) / TS, (p.y + .5 + j / NV * (p.h - 1)) / TS);
    if (i < NU && j < NV) { const k = j * (NU + 1) + i; idx.push(k, k + 1, k + NU + 2, k, k + NU + 2, k + NU + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal;                      // weld the normals where the surface closes
  for (let j = 0; j <= NV; j++) {
    const a = j * (NU + 1), b = a + NU, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  p.geo = g;
}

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

const shared = { white: new THREE.MeshBasicMaterial({ color: 0xffffff }), eye: new THREE.MeshBasicMaterial({ color: 0x17152b }) };
const eyeGeo = new THREE.SphereGeometry(.019, 10, 8);
const _v = new THREE.Vector3(), _m = new THREE.Matrix4();

class Fig {
  constructor(scale = 1) {
    this.data = new Uint8Array(TS * TS * 4).fill(255);
    this.tex = new THREE.DataTexture(this.data, TS, TS, THREE.RGBAFormat);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter;
    this.lit = new THREE.MeshLambertMaterial({ map: this.tex });
    this.flat = new THREE.MeshBasicMaterial({ map: this.tex });
    // pressed against a surface, the skin takes that surface's light, so a good colour match really matches
    this.lean = { value: new THREE.Vector4(0, 1, 0, 0) };
    this.lit.onBeforeCompile = sh => { sh.uniforms.lean = this.lean; sh.fragmentShader = 'uniform vec4 lean;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, (viewMatrix * vec4(lean.xyz, 0.)).xyz, lean.w));'); };
    this.root = new THREE.Group(); this.squash = new THREE.Group(); this.body = new THREE.Group();
    this.tilt = new THREE.Group(); this.tilt.position.y = .5; this.body.position.y = -.5; this.lean2 = 0; this.turn = 0; this.turned = 0;
    this.root.add(this.squash); this.squash.add(this.tilt); this.tilt.add(this.body); this.root.scale.setScalar(scale);
    this.scale = scale; this.part = {}; this.meshes = [];
    for (const p of PARTS) {
      const g = new THREE.Group(); g.position.set(...p.pivot);
      const m = new THREE.Mesh(p.geo, this.lit); m.castShadow = m.receiveShadow = true; m.userData.p = p;
      g.add(m); this.body.add(g); this.part[p.n] = g; this.meshes.push(m);
    }
    this.eyes = [-1, 1].map(s => {
      const e = new THREE.Mesh(eyeGeo, shared.eye); e.scale.set(1, 1.5, .5); e.position.set(s * .058, .155, .148);
      this.part.head.add(e); return e;
    });
    this.cur = {}; this.walk = 0; this.phase = 0; this.sq = 1; this.stuck = null; this.yaw = 0; this.setPose('Stand', true);
    this.pos = this.root.position; this.yaw = 0; this.vy = 0; this.stuck = null; this.undo = []; this.dirty();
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
  }
  center(out = new THREE.Vector3()) { this.root.updateMatrixWorld(true); return this.part.torso.localToWorld(out.set(0, .24, 0)); }
  eyesOpen(b) { this.eyes[0].visible = this.eyes[1].visible = b; }
  dirty() { this.tex.needsUpdate = true; }
  fill(c) { const d = this.data; for (let i = 0; i < d.length; i += 4) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } this.dirty(); }
  fillPart(n, c) {
    const p = PARTS.find(q => q.n === n);
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const o = ((p.y + j) * TS + p.x + i) * 4; this.data[o] = c[0]; this.data[o + 1] = c[1]; this.data[o + 2] = c[2]; }
    this.dirty();
  }
  snap() { this.undo.push(this.data.slice()); if (this.undo.length > 10) this.undo.shift(); }
  back() { const s = this.undo.pop(); if (s) { this.data.set(s); this.dirty(); } return !!s; }
  // Paint every texel within r metres of a world point.
  // soft 0..1 feathers the edge; mirror paints the matching spot on the other side.
  dab(w, r, c, alpha = 1, soft = .25, mirror = false) {
    const R = r / this.scale;
    for (const m of this.meshes) {
      const p = m.userData.p, l = _v.copy(w).applyMatrix4(_m.copy(m.matrixWorld).invert());
      this.stamp(p, l, R, c, alpha, soft); if (mirror) { l.x = -l.x; this.stamp(PARTS[p.twin], l, R, c, alpha, soft); }
    }
    this.dirty();
  }
  stamp(p, l, R, c, alpha, soft) {
    const d = this.data, R2 = R * R, core = R2 * (1 - soft); if (Math.abs(l.x) > R + .2 || Math.abs(l.z) > R + .2) return;
    for (let j = 0; j < p.h; j++) {
      const dy = p.rowY[j] - l.y, dy2 = dy * dy; if (dy2 > R2) continue;
      const rr = p.rowR[j]; let o = ((p.y + j) * TS + p.x) * 4;
      for (let i = 0; i < p.w; i++, o += 4) {
        const dx = rr * p.sin[i] - l.x, dz = rr * p.cos[i] - l.z, q = dx * dx + dy2 + dz * dz; if (q > R2) continue;
        const a = (q < core ? 1 : (R2 - q) / (R2 - core)) * alpha;
        for (let k = 0; k < 3; k++) d[o + k] = Math.round(d[o + k] + (c[k] - d[o + k]) * a);
      }
    }
  }
  // the paint colours on show, for coloured splashes
  sample(n) { const o = []; for (let i = 0; i < n; i++) { const k = (Math.random() * TS * TS | 0) * 4; o.push([this.data[k], this.data[k + 1], this.data[k + 2]]); } return o; }
  // A random spot on the skin, in world space.
  skin(out) {
    const m = this.meshes[[0, 0, 0, 1, 1, 1, 2, 3, 4, 5][Math.random() * 10 | 0]], p = m.userData.p;
    const j = Math.random() * p.h | 0, i = Math.random() * p.w | 0;
    return m.localToWorld(out.set(p.rowR[j] * p.sin[i], p.rowY[j], p.rowR[j] * p.cos[i]));
  }
  dispose() { this.root.removeFromParent(); this.tex.dispose(); this.lit.dispose(); this.flat.dispose(); }
}

function makeCleaner() {
  const f = new Fig(1.6), teal = [20, 124, 128], skin = [246, 196, 92], glove = [255, 92, 60];
  f.fillPart('torso', teal); f.fillPart('head', skin);
  for (const n of ['armL', 'armR']) f.fillPart(n, teal);
  for (const n of ['legL', 'legR']) f.fillPart(n, [15, 88, 96]);
  f.root.updateMatrixWorld(true);
  for (const n of ['armL', 'armR', 'legL', 'legR']) f.dab(f.part[n].localToWorld(new THREE.Vector3(0, n[0] === 'a' ? -.34 : -.3, 0)), .17, glove);
  const add = (g, c, x, y, z, to) => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.castShadow = true; to.add(m); return m; };
  add(new THREE.CylinderGeometry(.13, .2, .17, 20), 0xff5c3c, 0, .33, 0, f.part.head);
  add(new THREE.CylinderGeometry(.27, .28, .025, 24), 0xff5c3c, 0, .25, 0, f.part.head);
  add(new THREE.CylinderGeometry(.095, .095, .32, 16), 0xf4f6f8, 0, .25, -.2, f.part.torso);
  add(new THREE.CylinderGeometry(.097, .097, .09, 16), 0x3aa8ff, 0, .22, -.2, f.part.torso);
  const gun = add(new THREE.CylinderGeometry(.018, .03, .34, 10), 0x22303c, 0, -.38, .12, f.part.armR); gun.rotation.x = Math.PI / 2;
  f.goal = POSES.Stand; f.setPose('Stand', true); return f;
}
