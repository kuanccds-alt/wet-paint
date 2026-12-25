const $ = id => document.getElementById(id);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const unhex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rand = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('wetpaint.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('wetpaint.' + k, JSON.stringify(v)); } catch { } } };

// ---------- renderer
const canvas = $('view');
const R3 = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .05, 80); scene.add(cam);
const amb = new THREE.AmbientLight('#fff', 2), hemi = new THREE.HemisphereLight('#fff', '#888', 1), sun = new THREE.DirectionalLight('#fff', 1);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 24, bottom: -24, near: 1, far: 75 });
scene.add(amb, hemi, sun, sun.target);
let lift = 1, W = 1, H = 1, dpr = Math.min(devicePixelRatio || 1, 2), shift = 0;
const fov = () => (W < H ? 70 : 58) + (first() ? 6 : 0);
function size() { W = innerWidth; H = innerHeight; R3.setPixelRatio(dpr); R3.setSize(W, H, false); cam.aspect = W / H; cam.fov = fov(); view(); }
// slide the picture so an open panel never covers your figure
function view() { const land = H <= 520; if (G.phase === 'menu') cam.setViewOffset(W, H, land ? W * .22 : 0, land ? 0 : H * .1, W, H); else if (shift) cam.setViewOffset(W, H, land ? shift * W * .24 : 0, land ? 0 : shift * lift * 44, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
addEventListener('resize', size);

function target(n, m = n) { const t = new THREE.WebGLRenderTarget(n, m, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); t.texture.colorSpace = THREE.SRGBColorSpace; t.buf = new Uint8Array(n * m * 4); return t; } // sRGB storage, so reads come back as ordinary colour values
const rtPick = target(11), rtWall = target(256), rtA = target(48), rtB = target(48), rtM = target(48);

// ---------- state
let world = null, G = { phase: 'menu', figs: [] }, map = store.get('map', 'gallery'), mode = store.get('mode', 'hide'), soundOn = store.get('sound', true);
if (!MAPS[map]) map = 'gallery';
const LEVEL = [{ n: 'Relaxed', eye: .38, bot: 170, speed: 1.9 }, { n: 'Sharp', eye: .66, bot: 380, speed: 2.3 }, { n: 'Ruthless', eye: 1.2, bot: 800, speed: 2.7 }];

function loadMap(k) {
  if (world?.def === MAPS[k]) return;
  world?.dispose(); const d = MAPS[k]; world = new World(d); scene.add(world.group);
  amb.intensity = d.amb; hemi.color.set(d.hemi[0]); hemi.groundColor.set(d.hemi[1]); hemi.intensity = d.hemi[2];
  sun.color.set(d.sun[0]); sun.intensity = d.sun[1]; sun.position.set(...d.sun[2]).multiplyScalar(2);
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, d.sky[0]); gr.addColorStop(1, d.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
  scene.background?.dispose?.(); scene.background = new THREE.CanvasTexture(c); scene.background.colorSpace = THREE.SRGBColorSpace;
}
const everyone = () => [...G.figs, G.cleaner].filter(Boolean);

// ---------- reading colours back from the scene
function flatRender(camera, rt, hide) {
  const fs = everyone(), vis = fs.map(f => f.root.visible), sh = R3.shadowMap.enabled;
  const gv = nozzle.visible; nozzle.visible = drops.visible = decals.visible = false; for (const m of world.meshes) m.material = m.userData.flat;
  for (const f of fs) { if (hide) f.root.visible = false; for (const m of f.meshes) m.material = f.flat; }
  R3.shadowMap.autoUpdate = false; R3.setRenderTarget(rt); R3.render(scene, camera); R3.setRenderTarget(null); R3.shadowMap.autoUpdate = true;
  nozzle.visible = gv; drops.visible = decals.visible = true; for (const m of world.meshes) m.material = m.userData.lit;
  fs.forEach((f, i) => { f.root.visible = vis[i]; for (const m of f.meshes) m.material = f.lit; });
  R3.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, rt.buf); return rt.buf;
}
function pickAt(x, y) { // the paint colour of whatever is under the finger, before lighting
  const land = H <= 520, ox = shift && land ? shift * W * .24 : 0, oy = shift && !land ? shift * lift * 44 : 0;
  cam.setViewOffset(W, H, x + ox - 5, y + oy - 5, 11, 11); const b = flatRender(cam, rtPick, false); view(); return [b[240], b[241], b[242]];
}
const lin = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
function lab(b, o) {
  const r = lin[b[o]], g = lin[b[o + 1]], u = lin[b[o + 2]];
  const l = Math.cbrt(.4122 * r + .5363 * g + .0515 * u), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * u), s = Math.cbrt(.0883 * r + .2817 * g + .63 * u);
  return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s];
}
// How well does a figure blend, seen from a point? Renders the view with and
// without the figure and compares the two, so real paint, light and shadow count.
const eyeCam = new THREE.PerspectiveCamera(20, 1, .05, 60), black = new THREE.Color(0);
function blend(f, from) {
  const c = f.center(V()); eyeCam.position.copy(from); eyeCam.fov = clamp(2 * Math.atan(.62 * f.scale / Math.max(.4, from.distanceTo(c))) * 57.3, 3, 75); eyeCam.lookAt(c); eyeCam.updateProjectionMatrix(); decals.visible = ring.visible = false;
  const hid = everyone().filter(o => o !== f && o.root.visible); hid.forEach(o => o.root.visible = false); 
  const gun = nozzle.visible; nozzle.visible = false; drops.visible = false; const auto = R3.shadowMap.autoUpdate; R3.shadowMap.autoUpdate = false;
  const shot = rt => { R3.setRenderTarget(rt); R3.render(scene, eyeCam); R3.readRenderTargetPixels(rt, 0, 0, 48, 48, rt.buf); return rt.buf; };
  const A = shot(rtA); f.root.visible = false; const B = shot(rtB); f.root.visible = true;
  const bg = scene.background; scene.background = black; world.group.visible = false; for (const m of f.meshes) m.material = shared.white; const M = shot(rtM);
  for (const m of f.meshes) m.material = f.lit; world.group.visible = true; scene.background = bg; R3.setRenderTarget(null); R3.shadowMap.autoUpdate = auto;
  hid.forEach(o => o.root.visible = true); nozzle.visible = gun; drops.visible = decals.visible = true;
  const ds = [];
  for (let i = 0; i < M.length; i += 4) if (M[i] > 128) { const a = lab(A, i), b = lab(B, i); ds.push(Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.4, (a[2] - b[2]) * 1.4)); }
  if (!ds.length) return 1; ds.sort((a, b) => a - b); const mean = ds.reduce((a, b) => a + b, 0) / ds.length, hi = ds[ds.length * .85 | 0];
  return clamp(1.08 - (mean * .6 + hi * .4) / .23);
}

// ---------- computer painters
function capture(f) {
  const lie = Math.abs((f.goal.rx || 0)) > 1.2 && !f.stuck, c = f.center(V()), n = lie ? V(0, 1, 0) : V(Math.sin(f.yaw), 0, Math.cos(f.yaw));
  const o = new THREE.OrthographicCamera(-.95 * SIZE, .95 * SIZE, .95 * SIZE, -.95 * SIZE, .01, 4); if (lie) o.up.set(0, 0, -1);
  o.position.copy(c).addScaledVector(n, .4); o.lookAt(c); o.updateMatrixWorld(true); return { o, px: flatRender(o, rtWall, true).slice() };
}
function* painter(f, dabs) {
  const { o, px } = capture(f), p = V(), q = V(); f.root.updateMatrixWorld(true);
  const off = [rand(-9, 9), rand(-9, 9), rand(-9, 9)].map(v => v * (400 / (dabs + 100)));
  for (let i = 0; i < dabs; i++) {
    const t = i / dabs; f.skin(p); q.copy(p).project(o);
    const x = clamp((q.x + 1) * 128 | 0, 0, 255), y = clamp((q.y + 1) * 128 | 0, 0, 255), k = (y * 256 + x) * 4;
    f.dab(p, SIZE * lerp(.14, dabs > 500 ? .024 : .036, Math.sqrt(t)), [0, 1, 2].map(j => clamp(px[k + j] + off[j], 0, 255)));
    if (i % 4 === 3) yield;
  }
}
// find somewhere sensible for a computer Blank to hide
function hideBot(f, taken) {
  for (let tries = 0; tries < 400; tries++) {
    const [x, z] = world.cell(any(world.reach)); f.stuck = null; f.pos.set(x, 0, z);
    if (taken.some(t => t.distanceTo(f.pos) < 3) || Math.hypot(x - world.def.entry[0], z - world.def.entry[1]) < 4) continue;
    if (Math.random() < .12) { if (world.blocked(x, z, .05, .5, .55)) continue; f.yaw = any([0, 1, 2, 3]) * Math.PI / 2; f.setPose(any(['Lie flat', 'Lie star']), true); taken.push(f.pos.clone()); return; }
    const w = world.face(f.pos, 2.5); if (!w || w.hi - w.lo < .6) continue;
    const u = rand(w.lo + .24, w.hi - .24), y = Math.random() < .5 ? w.y0 : rand(w.y0, Math.max(w.y0, w.y1));
    const at = V(); at[w.ax] = w.pl + w.sg * .068; at[w.o] = u; at.y = y;
    const cx = at.x + (w.ax === 'x' ? w.sg * .14 : 0), cz = at.z + (w.ax === 'z' ? w.sg * .14 : 0);
    if (world.blocked(cx, cz, y + .04, y + .64, .11, w.box) || taken.some(t => t.distanceTo(at) < 2.4)) continue;
    const front = V(at.x + (w.ax === 'x' ? w.sg * 1.6 : 0), y + .4, at.z + (w.ax === 'z' ? w.sg * 1.6 : 0)); if (world.blocked(front.x, front.z, .3, 1.3, .1)) continue;
    f.stuck = w; f.pos.copy(at); f.yaw = Math.atan2(w.ax === 'x' ? w.sg : 0, w.ax === 'z' ? w.sg : 0); f.setPose(any(['Stand', 'Soldier', 'T-shape', 'Star', 'Diver', 'Teapot', 'Headstand', 'Wave', 'Arrow', 'Lunge', 'Flamingo']), true); f.lean2 = Math.random() < .35 ? rand(-1.2, 1.2) : 0; if (y <= w.y0 + .1) f.lean2 = 0; taken.push(at.clone()); return;
  }
}

// ---------- water, blaster, splashes
const NDROP = 260, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), NDROP), D = [], blue = [143, 220, 255];
drops.frustumCulled = false; drops.setColorAt(0, new THREE.Color()); scene.add(drops);
const decals = new THREE.Group(), marks = []; scene.add(decals);
const splatTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; const o = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; o(64, 64, 30); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 24 + (i * 17) % 30; o(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 4 + (i * 5) % 9); } for (let i = 0; i < 4; i++) g.fillRect(44 + i * 12, 64, 5, 34 + (i * 13) % 24); return new THREE.CanvasTexture(c); })();
for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: splatTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.visible = false; m.life = 0; decals.add(m); marks.push(m); }
let markN = 0;
function mark(p, n, size, col = '#bfeaff') { const m = marks[markN++ % marks.length]; m.position.copy(p).addScaledVector(n, .055); m.lookAt(m.position.clone().add(n)); m.scale.setScalar(size); m.material.color.set(col); m.life = 7; m.visible = true; }
const ring = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, side: THREE.DoubleSide, depthWrite: false })); ring.visible = false; ring.t = 1; scene.add(ring);
// the Splasher: a see-through tank that empties as you spray, a pump and a brass nozzle
const nozzle = new THREE.Group(), gun = {}; {
  const L = c => new THREE.MeshLambertMaterial({ color: c }), put = (geo, c, x, y, z, rx = 0, to = nozzle, mat) => { const m = new THREE.Mesh(geo, mat || L(c)); m.position.set(x, y, z); m.rotation.x = rx; to.add(m); return m; }, cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), Q = -Math.PI / 2;
  put(cyl(.055, .065, .34), 0xff5c3c, 0, 0, -.06, Q); put(cyl(.068, .068, .035), 0xffd23f, 0, 0, -.17, Q); put(cyl(.032, .04, .26), 0xf4f6f8, 0, 0, -.33, Q); put(cyl(.05, .034, .07), 0xe0a93a, 0, 0, -.47, Q); put(cyl(.036, .036, .012), 0x22303c, 0, 0, -.507, Q);
  gun.water = put(cyl(.055, .055, .12), 0x3aa8ff, 0, .11, -.02); put(cyl(.063, .063, .135), 0, 0, .112, -.02, 0, nozzle, new THREE.MeshLambertMaterial({ color: 0xdff5ff, transparent: true, opacity: .35 })); put(cyl(.04, .065, .03), 0x147c80, 0, .193, -.02); put(cyl(.068, .068, .025), 0x147c80, 0, .04, -.02);
  gun.pump = new THREE.Group(); nozzle.add(gun.pump); put(cyl(.052, .052, .12), 0x147c80, 0, -.045, -.3, Q, gun.pump); for (let i = 0; i < 3; i++) put(cyl(.056, .056, .012), 0x0f5f66, 0, -.045, -.34 + i * .04, Q, gun.pump);
  put(new THREE.SphereGeometry(.058, 14, 10), 0xff5c3c, 0, -.09, -.29, 0, gun.pump).scale.set(1, .8, 1.15);
  const grip = put(new THREE.BoxGeometry(.05, .17, .07), 0x147c80, 0, -.12, .08); grip.rotation.x = .35; put(new THREE.SphereGeometry(.062, 14, 10), 0xff5c3c, 0, -.12, .1).scale.set(1, 1.15, 1); put(cyl(.05, .062, .34), 0x147c80, .02, -.2, .27, 1.05);
  nozzle.scale.setScalar(.46); cam.add(nozzle); nozzle.visible = false;
}
function jet(from, to) { const v = V().subVectors(to, from), L = v.length(), n = Math.min(46, 16 + L * 4 | 0); for (let i = 0; i < n; i++) D.push({ p: from.clone().addScaledVector(v, i / n * .5), v: v.clone().multiplyScalar(17 / L).add(V(rand(-.6, .6), rand(-.2, 1), rand(-.6, .6))), t: L / 17 * (1 - i / n * .5) + .03, s: rand(.012, .036), c: Math.random() < .25 ? [255, 255, 255] : blue, g: 4 }); }
function burst(at, n, cols, sp = 3, nrm) { for (let i = 0; i < n; i++) { const v = V(rand(-1, 1), rand(-.2, 1.2), rand(-1, 1)).multiplyScalar(sp); if (nrm) v.addScaledVector(nrm, sp * .8); D.push({ p: at.clone(), v, t: rand(.4, .9), s: rand(.012, .045), c: cols[i % cols.length], g: 9 }); } }
const mat4 = new THREE.Matrix4(), tint = new THREE.Color();
function water(dt) {
  if (D.length > NDROP) D.splice(0, D.length - NDROP); let n = 0;
  for (let i = D.length - 1; i >= 0; i--) { const d = D[i]; d.t -= dt; if (d.t <= 0) { D.splice(i, 1); continue; } d.v.y -= d.g * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < .02) { d.p.y = .02; d.v.set(0, 0, 0); } mat4.makeScale(d.s, d.s, d.s).setPosition(d.p); drops.setMatrixAt(n, mat4); drops.setColorAt(n++, tint.setRGB(d.c[0] / 255, d.c[1] / 255, d.c[2] / 255, THREE.SRGBColorSpace)); }
  drops.count = n; drops.instanceMatrix.needsUpdate = drops.instanceColor.needsUpdate = true;
  for (const m of marks) if (m.visible) { m.life -= dt; m.material.opacity = Math.min(.55, m.life * .2); m.position.y -= dt * .012; if (m.life <= 0) m.visible = false; }
  if (ring.t < 1) { ring.t += dt * 1.9; ring.visible = ring.t < 1; ring.scale.setScalar(.15 + ring.t * 1.1); ring.material.opacity = 1 - ring.t; ring.lookAt(cam.getWorldPosition(V())); } else ring.visible = false;
  for (const f of G.figs) if (f.wash > 0) { // the paint runs off from the top down
    f.wash -= dt; const p = V(), top = f.pos.y + 1.2 * SIZE * (f.wash / .8); f.root.updateMatrixWorld(true); for (let i = 0; i < 9; i++) { f.skin(p); if (p.y > top - .15) f.dab(p, .1, f.washTo); }
    if (Math.random() < .7) { f.skin(p); D.push({ p: p.clone(), v: V(0, -.4, 0), t: .7, s: rand(.015, .035), c: any(f.washCols), g: 7 }); } if (f.wash <= 0) f.fill(f.washTo);
  }
}
function pop(t) { const e = $('pop'); e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'on'; }

let AC = null, master;
function audio() { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); master = AC.createGain(); master.gain.value = soundOn ? .5 : 0; master.connect(AC.destination); } if (AC.state !== 'running') AC.resume().catch(() => { }); }
function tone(f0, f1, dur, type = 'sine', vol = .3, when = 0, pan = 0) { if (!AC || AC.state !== 'running') return; const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master); o.start(t); o.stop(t + dur + .02); }
function hiss(dur, vol, fq) { if (!AC || AC.state !== 'running') return; const b = AC.createBuffer(1, AC.sampleRate * dur, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = fq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(); }
const sfx = {
  spray() { tone(190, 70, .1, 'square', .12); hiss(.12, .9, 900); hiss(.42, .75, 3000); tone(900, 260, .16, 'sine', .12, .02); }, pump() { tone(150, 210, .06, 'square', .07, .28); tone(230, 160, .06, 'square', .07, .37); }, splat() { hiss(.14, .7, 600); tone(240, 60, .12, 'sine', .3); }, dry() { tone(160, 120, .07, 'square', .1); },
  pick() { tone(700, 1100, .09, 'sine', .25); }, dab() { hiss(.05, .12, 900); }, giggle(p = 0) { [900, 1150, 980, 1240].forEach((f, i) => tone(f, f * 1.15, .07, 'sine', .16, i * .08, p)); },
  found() { hiss(.5, .5, 1700); tone(400, 1500, .2, 'triangle', .25); [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, .16, 'square', .07, .14 + i * .07)); }, win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .28, 'triangle', .3, i * .11)); }, lose() { [440, 370, 311, 233].forEach((f, i) => tone(f, f * .97, .32, 'triangle', .3, i * .15)); },
  whistle(p = 0, v = .3) { tone(1500, 2300, .2, 'sine', v, 0, p); tone(2300, 1700, .28, 'sine', v, .22, p); }, step(v) { tone(95, 50, .09, 'sine', v); } };
// a small tiptoe tune that thins out and quickens during the hunt
let beat = 0, nextBeat = 0;
function music() {
  if (!AC || AC.state !== 'running') return; if (nextBeat < AC.currentTime - 1) nextBeat = AC.currentTime + .1;
  while (nextBeat < AC.currentTime + .25) {
    const hunt = G.phase === 'hunt', s = beat++ % 32, w = nextBeat - AC.currentTime, root = [110, 110, 146.8, 98][s >> 3];
    if (s % 4 === 0) tone(root, root * .99, .2, 'triangle', .22, w); if (s % 4 === 2) tone(root * 1.5, root * 1.48, .1, 'triangle', .12, w);
    const m = hunt ? [0, , , 3, , , 6, ,][s % 8] : [0, , 7, 3, , 10, 7, ,][(s + (s >> 3)) % 8]; if (m !== undefined) tone(root * 4 * 2 ** (m / 12), root * 4 * 2 ** (m / 12), hunt ? .1 : .17, 'sine', hunt ? .06 : .1, w);
    nextBeat += hunt ? .2 : .235;
  }
}

// ---------- rounds
const P = { yaw: 0, pitch: .25, dist: 3 }, keys = {}, joy = { x: 0, y: 0 };
const far = () => W < H ? 2.1 : 2.3;
const say = (t, s = 5) => { $('tip').textContent = t; G.tipT = s; };
function clearFigs() { for (const f of everyone()) f.dispose(); G.figs = []; G.cleaner = null; D.length = 0; marks.forEach(m => { m.visible = false; }); }
function newFig(detail) { const f = new Fig(SIZE, detail); scene.add(f.root); return f; }
function begin() {
  audio(); document.activeElement?.blur(); store.set('map', map); store.set('mode', mode); clearFigs(); loadMap(map); $('menu').hidden = $('cover').hidden = true; $('hud').hidden = false; panel(null);
  const L = +$('level').value; shift = 0; G = { mode, L, phase: 'prep', figs: [], jobs: [], t: +$('prep').value || Infinity, tipT: 0, whistles: 0, sus: 0, color: [255, 75, 51], recent: [], camo: 0, next: .6, tool: 'brush' }; view();
  P.yaw = .6; P.pitch = .22; P.dist = far(); nozzle.visible = false; const taken = [];
  if (mode === 'seek') { addBots(7, taken); G.phase = 'wait'; G.t = 5; G.total = 5; say('Eyes shut. Seven Blanks are painting themselves.', 6); G.p = null; seat(); }
  else {
    const f = G.p = newFig(FINE); G.figs.push(f); const s = world.cell(world.at(...world.def.start)); f.pos.set(s[0], 0, s[1]); f.yaw = P.yaw; taken.push(f.pos.clone()); addBots(4, taken);
    say('Find a hiding spot. Walk up to a wall and tap Cling.', 8);
  }
  setColor(G.color, true); ui();
}
function addBots(n, taken) { for (let i = 0; i < n; i++) { const f = newFig(); f.bot = true; hideBot(f, taken); f.animate(1, true); G.figs.push(f); G.jobs.push([f, null]); } }
function seat() { const e = world.cell(world.at(...world.def.entry)); G.me = { pos: V(e[0], 0, e[1]), vy: 0 }; P.yaw = Math.atan2(e[0], e[1]); P.pitch = 0; }
function startHunt() {
  while (G.jobs.length) work(1e9); panel(null);  G.start = G.figs.length;
  if (G.mode === 'hide') {
    const c = G.cleaner = makeCleaner(), e = world.cell(world.at(...world.def.entry)); scene.add(c.root); c.pos.set(e[0], 0, e[1]);
    Object.assign(c, { route: [], state: 'go', wait: 0, bored: 0, look: 0, seen: new Map(), cool: 2 }); c.yaw = Math.atan2(-e[0], -e[1]); G.phase = 'hunt'; G.t = G.total = 150; G.blendStart = G.camo; say('The Cleaner is in. Hold still, or tap Paint to touch up any time.', 7); tone(180, 90, .7, 'sawtooth', .2);
  } else if (G.mode === 'pass' && G.phase === 'prep') {
    G.phase = 'pass'; $('hud').hidden = true; cover('Pass the phone', 'Your paint is dry. Hand the phone to the hunter. There are four computer Blanks hiding too, but finding you is what counts.', [], [['I’m the hunter', () => { $('cover').hidden = true; $('cover').className = ''; $('hud').hidden = false; seat(); hunter(); }]]); $('cover').className = 'solid';
  } else hunter();
  ui();
}
function hunter() { G.p && (G.p.isPrey = true); G.phase = 'hunt'; G.t = G.total = [300, 240, 180][G.L]; G.tank = G.figs.length * 2 + [8, 5, 3][G.L]; G.next = 12; nozzle.visible = true; say('Look for edges that don’t line up, then spray.', 6); ui(); }
function reveal(f, to = [255, 255, 255]) { f.washCols = f.sample(24).concat([blue]); f.washTo = to; f.wash = .8; const c = f.center(V()); burst(c, 60, f.washCols, 2.6); ring.position.copy(c); ring.t = 0; sfx.found(); }
function caught(f) { f.out = true; reveal(f); f.stuck = null; f.turn = f.lean2 = 0; f.vy = 2.6; f.setPose('Star'); f.gone = 2.6; G.shake = .35; ui(); }
function finish(win, title, text, stats) {
  if (G.phase === 'over') return; G.phase = 'over'; G.win = win; $('tip').textContent = ''; ui(); win ? sfx.win() : sfx.lose();
  const g = G; setTimeout(() => { if (G !== g) return; G.tour = null; $('hud').hidden = true; cover(title, text, stats, [['Play again', begin], ['Next map', () => { const k = Object.keys(MAPS); map = k[(k.indexOf(map) + 1) % k.length]; begin(); }], ['Menu', toMenu]]); }, 2000 + (G.tour?.length || 0) * 1700);
}
const mmss = s => s === Infinity ? '∞' : (s = Math.ceil(s), (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'));
function endHide(win) {
  const lived = Math.round(G.total - Math.max(0, G.t)), score = lived * 5 + G.whistles * 50 + (win ? 400 : 0) + Math.round(G.blendStart * 200), key = 'best.' + map, best = store.get(key, 0); if (score > best) store.set(key, score);
  finish(win, win ? 'Never saw you' : 'Washed off', win ? 'The Cleaner packed up and went home.' : `The Cleaner got you after ${lived} seconds.` + (score > best ? ' Still your best score here.' : ''), [[score, score > best ? 'new best' : 'score'], [Math.round(G.blendStart * 100) + '%', 'blend'], [G.whistles, 'whistles']]);
}
function cover(t, p, stats, btns) {
  $('ct').textContent = t; $('cp').textContent = p; $('cs').replaceChildren(...stats.map(([a, b]) => { const d = document.createElement('div'), n = document.createElement('b'); n.textContent = a; d.append(n, b); return d; }));
  $('cb').replaceChildren(...btns.map(([l, fn], i) => { const b = document.createElement('button'); b.textContent = l; if (!i) b.className = 'go'; b.onclick = fn; return b; })); $('cover').className = ''; $('cover').hidden = false;
}

// ---------- computer Cleaner
function goTo(c, x, z) { c.route = world.path(c.pos.x, c.pos.z, x, z); c.state = 'go'; }
function cleaner(dt) {
  const c = G.cleaner, lv = LEVEL[G.L], eye = V(c.pos.x, 1.5, c.pos.z); c.cool -= dt;
  const prey = G.figs.filter(f => !f.out); let top = null;
  for (const f of prey) {
    const s = c.seen.get(f) || { sus: 0, blend: .5, t: 0 }; c.seen.set(f, s);
    const mid = f.center(V()), d = mid.distanceTo(eye), face = Math.abs(wrap(Math.atan2(mid.x - eye.x, mid.z - eye.z) - c.yaw));
    s.see = d < 15 && face < .85 && (world.sees(eye, mid) || world.sees(eye, V(mid.x, mid.y + .28, mid.z)));
    if (s.see) {
      s.t -= dt; if (s.t <= 0 && G.probe <= 0) { s.blend = blend(f, eye); s.t = .45; G.probe = .12; }
      const side = f.stuck ? lerp(.3, 1, Math.max(0, Math.cos(Math.atan2(eye.x - mid.x, eye.z - mid.z) - f.yaw))) : 1; // edge-on, a flat figure is hard to notice
      const near = side * clamp(1.25 - d / 13, .12, 1) * clamp((G.total - G.t + 1) / 18) /* ease in */, bad = Math.max(0, .82 - s.blend) * 1.15, move = f.moving ? .9 : 0;
      s.sus = clamp(s.sus + dt * ((bad ** 1.5 * 1.15 + move) * near * lv.eye - (bad < .16 && !move ? .1 : .015)));
    } else s.sus = Math.max(0, s.sus - dt * .1);
    if (!top || s.sus > top.s.sus) top = { f, s, d, mid };
  }
  if (top && top.s.sus > .95 && top.s.see && top.d < 7 && c.cool <= 0) { // sure enough: spray
    c.state = 'spray'; c.wait = .8; c.cool = 2; c.route = []; c.aim = top.mid; c.yaw = Math.atan2(top.mid.x - c.pos.x, top.mid.z - c.pos.z);
    jet(V(c.pos.x, 1.2, c.pos.z), top.mid); sfx.spray(); const f = top.f; setTimeout(() => { if (G.phase === 'hunt' && !f.out) { caught(f); if (f === G.p) endHide(false); } }, 350);
  } else if (top && top.s.sus > .42 && c.state !== 'spray' && top.d > 2.2 && c.chase !== top.f) { c.chase = top.f; goTo(c, top.f.pos.x + Math.sin(top.f.yaw) * 1.6, top.f.pos.z + Math.cos(top.f.yaw) * 1.6); }
  let want = c.yaw, sp = 0;
  if (c.state === 'go' && c.route.length) {
    const [x, z] = c.route[0], dx = x - c.pos.x, dz = z - c.pos.z, L = Math.hypot(dx, dz); want = Math.atan2(dx, dz);
    if (L < .15) c.route.shift(); else { sp = lv.speed * (Math.abs(wrap(want - c.yaw)) < .9 ? 1 : .15); const m = Math.min(L, sp * dt); c.pos.x += dx / L * m; c.pos.z += dz / L * m; }
  } else {
    if (c.state === 'go') { c.state = 'look'; c.wait = rand(2.4, 3.8); c.base = c.chase && !c.chase.out ? Math.atan2(c.chase.pos.x - c.pos.x, c.chase.pos.z - c.pos.z) : c.yaw; c.look = 0; c.narrow = !!c.chase; }
    c.wait -= dt; c.look += dt; if (c.state === 'look') want = c.base + Math.sin(c.look * 1.7) * (c.narrow ? .35 : 1.7); else if (c.aim) want = Math.atan2(c.aim.x - c.pos.x, c.aim.z - c.pos.z);
    if (c.wait <= 0) {
      if (c.state === 'look' && !c.narrow && Math.random() < .16 && c.cool <= 0) { const h = V(Math.sin(c.yaw), -.05, Math.cos(c.yaw)), L = world.ray(eye, h, 6), wet = eye.clone().addScaledVector(h, L); if (L < 5.9) setTimeout(() => { mark(wet, world.normal(wet), .7); sfx.splat(); }, 300); if (!prey.some(f => f.center(V()).distanceTo(eye.clone().addScaledVector(h, L)) < 1.6)) { jet(V(c.pos.x, 1.2, c.pos.z), eye.clone().addScaledVector(h, L)); sfx.spray(); say('It sprayed an empty wall.', 2.5); } }
      c.chase = null; const h = Math.random() < .35 ? any(prey) : null; if (h) goTo(c, h.pos.x + rand(-3.5, 3.5), h.pos.z + rand(-3.5, 3.5)); else goTo(c, ...world.cell(any(world.reach)));
    }
  }
  c.yaw += clamp(wrap(want - c.yaw), -dt * 4.5, dt * 4.5); c.walk = sp / 2.4;
  if (sp > 1) { const h = Math.floor(c.phase / Math.PI); if (h !== c.foot) { c.foot = h; const d = c.pos.distanceTo(G.p.pos); sfx.step(clamp(.5 - d / 18, 0, .5)); } }
  const mine = c.seen.get(G.p); G.sus = mine ? mine.sus : 0; G.seen = !!mine?.see;
}

// ---------- your controls
function axes() { let x = joy.x + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), y = joy.y + (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0); const L = Math.hypot(x, y); return L > 1 ? [x / L, y / L] : [x, y]; }
function drive(b, dt, sp, r, h) { // walk, slide along walls, fall, land
  const [ax, ay] = axes(), s = Math.sin(P.yaw), c = Math.cos(P.yaw), tx = (ax * c - ay * s) * sp, tz = (-ax * s - ay * c) * sp, y = b.pos.y, on = Math.hypot(ax, ay) > .08;
  if (!b.air) { b.vx = tx; b.vz = tz; } else if (on) { const k = 1 - Math.exp(-dt * 3); b.vx += (tx - b.vx) * k; b.vz += (tz - b.vz) * k; } // in the air you keep your speed and can only steer a little
  const dx = b.vx * dt, dz = b.vz * dt;
  if (!world.blocked(b.pos.x + dx, b.pos.z, y + .1, y + h, r) || world.blocked(b.pos.x, b.pos.z, y + .1, y + h, r)) b.pos.x += dx; else b.vx = 0;
  if (!world.blocked(b.pos.x, b.pos.z + dz, y + .1, y + h, r) || world.blocked(b.pos.x, b.pos.z, y + .1, y + h, r)) b.pos.z += dz; else b.vz = 0;
  const S = world.def.size; b.pos.x = clamp(b.pos.x, -S[0] / 2 + r, S[0] / 2 - r); b.pos.z = clamp(b.pos.z, -S[1] / 2 + r, S[1] / 2 - r);
  b.vy -= 13 * dt; const g = world.ground(b.pos.x, b.pos.z, Math.max(y, b.pos.y), r * .6); b.pos.y += b.vy * dt; if (b.pos.y <= g) { b.pos.y = g; b.vy = 0; b.air = false; if (b.hop > 0) leap(b); } else b.air = b.pos.y > g + .02; b.hop = Math.max(0, (b.hop || 0) - dt);
  return on || (b.air && Math.hypot(b.vx, b.vz) > .3) ? [ax, ay, Math.atan2(b.vx, b.vz)] : null;
}
function moveHider(dt) {
  const f = G.p; if (!f || f.out) return; f.moving = false; f.walk = 0; if (G.phase !== 'prep' && G.phase !== 'hunt') return;
  if (f.stuck) {
    const w = f.stuck, [ax, ay] = axes(); if (Math.hypot(ax, ay) < .08) return;
    const right = w.ax === 'x' ? -Math.cos(0) * w.sg * 1 : w.sg, n = f.pos.clone(); // right as seen by someone facing the wall
    const u = clamp(f.pos[w.o] + ax * right * 1.1 * dt, w.lo, w.hi), y = clamp(f.pos.y + ay * 1.1 * dt, w.y0, Math.max(w.y0, w.y1)); n[w.o] = u; n.y = y;
    const cx = n.x + (w.ax === 'x' ? w.sg * .12 : 0), cz = n.z + (w.ax === 'z' ? w.sg * .12 : 0); if (!world.blocked(cx, cz, y + .06, y + .62, .09, w.box)) { f.pos.copy(n); f.moving = true; } return;
  }
  const m = drive(f, dt, 2.5, .17, .64); if (m) { f.moving = true; f.walk = 1; f.yaw += clamp(wrap(m[2] - f.yaw), -dt * 12, dt * 12); if (f.pose !== 'Stand') { f.want = f.pose; f.setPose('Stand'); } } else if (f.want) { f.setPose(f.want); f.want = null; }
}
function cling() {
  const f = G.p; f.turn = 0; if (f.stuck) { const w = f.stuck; f.pos[w.ax] = w.pl + w.sg * .2; f.stuck = null; f.lean2 = 0; ui(); return; }
  const w = world.face(f.pos, .85); if (!w) return say('Get closer to a wall or a big flat object.', 3);
  f.stuck = w; f.vy = 0; if (f.want) { f.setPose(f.want); f.want = null; } f.pos[w.ax] = w.pl + w.sg * .068; f.pos[w.o] = clamp(f.pos[w.o], w.lo, w.hi); f.pos.y = clamp(f.pos.y, w.y0, Math.max(w.y0, w.y1));
  f.yaw = Math.atan2(w.ax === 'x' ? w.sg : 0, w.ax === 'z' ? w.sg : 0); P.yaw = f.yaw; P.pitch = .08; sfx.pick(); if (G.phase === 'prep') { if (!G.posed) { G.posed = true; panel('pose'); say('Swipe for more poses. Tap one to try it.', 6); } else say('Slide with the stick, even up the wall.', 5); } ui();
}
function whistle() { if (G.cd > 0) return; G.cd = 4; sfx.whistle(); if (G.phase !== 'hunt') return; const c = G.cleaner, d = c.pos.distanceTo(G.p.pos); if (d < 12) { G.whistles++; say('Cheeky. +50, and it heard you.', 3); } else say('Too far away to earn points.', 3); if (c.state !== 'spray') { c.chase = null; goTo(c, G.p.pos.x + rand(-3, 3), G.p.pos.z + rand(-3, 3)); } }
const ray = new THREE.Raycaster();
function sprayNow() {
  if (G.phase !== 'hunt' || G.cd > 0) return; if (G.tank <= 0) return sfx.dry(); G.cd = .5; G.tank--; G.kick = 1; sfx.spray(); sfx.pump();
  const o = cam.getWorldPosition(V()), d = cam.getWorldDirection(V()); let wall = world.ray(o, d, 16); if (d.y < 0) wall = Math.min(wall, -o.y / d.y);
  let hit = null; for (const [a, b] of [[0, 0], [.014, 0], [-.014, 0], [0, .018], [0, -.018]]) { ray.setFromCamera({ x: a / cam.aspect * 2, y: b * 2 }, cam); for (const f of G.figs) { if (f.out) continue; const h = ray.intersectObjects(f.touch, false)[0]; if (h && h.distance < 16 && h.distance < wall + .35 && (!hit || h.distance < hit.d)) hit = { f, d: h.distance }; } if (hit) break; }
  const L = hit ? hit.d : wall, at = o.clone().addScaledVector(d, L), g = G; jet(nozzle.localToWorld(V(0, 0, -.52)), at);
  setTimeout(() => {
    if (G !== g || G.phase !== 'hunt') return;
    if (L < 15.9) { const w = hit ? o.clone().addScaledVector(d, wall) : at, n = world.normal(w); if (wall < 15.9) mark(w, n, rand(.5, .75)); burst(at, 16, [blue, [255, 255, 255]], 1.5, n); sfx.splat(); }
    if (hit && !hit.f.out) { caught(hit.f); const left = G.figs.filter(f => !f.out).length; if (G.mode === 'pass' ? hit.f === G.p : !left) return huntDone(true); pop(G.mode === 'pass' ? 'A computer!' : `Found! ${left} to go`); }
    else if (!hit) { const near = G.figs.find(f => !f.out && f.center(V()).distanceTo(at) < 1.1); if (near) { sfx.giggle(); say('Someone giggled. So close!', 2.5); } }
    checkTank();
  }, 40 + L * 45); ui();
}
function checkTank() { if (G.phase === 'hunt' && G.tank <= 0) huntDone(false); }
function huntDone(win) {
  const left = G.figs.filter(f => !f.out), used = Math.round(G.total - Math.max(0, G.t)); G.tour = win ? null : left.slice(0, 4).map(f => ({ f })); nozzle.visible = false;
  const pass = G.mode === 'pass'; finish(win, pass ? (win ? 'Hunter wins' : 'Hider wins') : win ? 'Spotless' : G.tank <= 0 ? 'Out of water' : 'Time’s up', pass ? (win ? `Found after ${used} seconds. Swap places and beat it.` : 'The painted player was never found.') : win ? `Every Blank found in ${used} seconds.` : `${left.length} still hiding.`, [[G.figs.length - left.length + '/' + G.figs.length, 'found'], [used + 's', 'time'], [G.tank, 'water left']]);
}

// ---------- painting
let hsv = [0, .8, 1];
const toHsv = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const m = Math.max(r, g, b), d = m - Math.min(r, g, b), h = !d ? hsv[0] : m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h / 6 % 1, m ? d / m : 0, m]; };
const toRgb = ([h, s, v]) => [5, 3, 1].map(n => { const k = (n + h * 6) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); });
let chan = 'HSV';
const CH = { HSV: [['H', 360], ['S', 100], ['V', 100]], RGB: [['R', 255], ['G', 255], ['B', 255]] };
function setColor(c, quiet, keep) {
  G.color = c.map(v => clamp(Math.round(v), 0, 255)); if (!keep) hsv = toHsv(G.color); $('cur').style.background = $('hexv').textContent = hex(G.color);
  const a = hsv[0] * 6.2832; $('wDot').style.left = 50 + Math.cos(a) * hsv[1] * 50 + '%'; $('wDot').style.top = 50 + Math.sin(a) * hsv[1] * 50 + '%'; $('wDot').style.background = hex(G.color); $('wheel').style.filter = `brightness(${.25 + hsv[2] * .75})`;
  const v = chan === 'HSV' ? [hsv[0] * 360, hsv[1] * 100, hsv[2] * 100] : G.color, at = (i, x) => { const q = [...(chan === 'HSV' ? hsv : G.color)]; q[i] = x; return hex((chan === 'HSV' ? toRgb(q) : q).map(n => clamp(Math.round(n), 0, 255))); };
  [...$('chans').children].forEach((l, i) => { const e = l.children[0]; e.value = v[i]; l.children[1].textContent = Math.round(v[i]); e.style.background = `linear-gradient(90deg,${(chan === 'HSV' && !i ? [0, .17, .33, .5, .67, .83, 1] : chan === 'HSV' ? [0, 1] : [0, 255]).map(x => at(i, x)).join()})`; });
  if (!quiet) remember();
}
function channels(m) { chan = m; for (const k of ['HSV', 'RGB']) $('m' + k).setAttribute('aria-pressed', k === m); $('chans').replaceChildren(...CH[m].map(([n, max], i) => { const l = document.createElement('label'), e = document.createElement('input'); e.type = 'range'; e.max = max; e.id = 'ch' + i; e.setAttribute('aria-label', { H: 'Hue', S: 'Saturation', V: 'Brightness', R: 'Red', G: 'Green', B: 'Blue' }[n]); e.oninput = () => { if (chan === 'HSV') { hsv[i] = Math.min(e.value / max, i ? 1 : .999); setColor(toRgb(hsv), true, true); } else { const c = [...G.color]; c[i] = +e.value; setColor(c, true); } if (G.tool !== 'brush') tool('brush'); }; e.onchange = remember; l.append(n, e, document.createElement('output')); return l; })); setColor(G.color || [255, 75, 51], true); }
function swatches() { // colours you keep, remembered between games
  const list = store.get('swatches', ['#ffffff', '#201a3d', '#a8432f', '#1f7a7c', '#e3a92c', '#ff8aa5']), add = document.createElement('button'); add.textContent = 'Save'; add.className = 'save'; add.onclick = () => { const h = hex(G.color); store.set('swatches', [h, ...list.filter(x => x !== h)].slice(0, 16)); sfx.pick(); swatches(); $('saved').scrollLeft = 0; };
  $('saved').replaceChildren(add, ...list.map(x => { const b = document.createElement('button'); b.style.background = x; b.setAttribute('aria-label', 'Saved colour ' + x); b.onclick = () => { setColor(unhex(x), true); tool('brush'); }; return b; }));
}
function drawWheel() { const n = 220, g = $('wheel').getContext('2d'), im = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (x + .5) / n * 2 - 1, dy = (y + .5) / n * 2 - 1, r = Math.hypot(dx, dy); if (r > 1) continue; im.data.set([...toRgb([(Math.atan2(dy, dx) / 6.2832 + 1) % 1, r, 1]), Math.min(1, (1 - r) * 90) * 255], (y * n + x) * 4); } g.putImageData(im, 0, 0); }
function remember() { const h = hex(G.color); G.recent = [h, ...(G.recent || []).filter(x => x !== h)].slice(0, 6); $('recent').replaceChildren(...G.recent.map(x => { const b = document.createElement('button'); b.style.background = x; b.setAttribute('aria-label', 'Use ' + x); b.onclick = () => { setColor(unhex(x), true); tool('brush'); }; return b; })); }
function tool(t) { G.tool = t; for (const [id, k] of [['tBrush', 'brush'], ['tPick', 'pick'], ['tErase', 'erase']]) $(id).setAttribute('aria-pressed', t === k); if (t === 'pick') say('Touch anything in the room to copy its colour.', 4); else if ($('tip').textContent.startsWith('Touch')) $('tip').textContent = ''; }
const brushR = () => lerp(.005, .115, ($('size').value / 100) ** 1.7);
const bodyHit = (x, y) => { ray.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, cam); return ray.intersectObjects(G.p.touch, false)[0]?.point; };
const px = r => r / (Math.tan(cam.fov / 114.6) * cam.position.distanceTo(G.p.center(V()))) * H / 2;
function showBrush(x, y, on = true) { const e = $('ringc'); e.hidden = !on; if (!on) return; const r = Math.max(3, px(brushR())); e.style.cssText = `left:${x}px;top:${y}px;width:${r * 2}px;height:${r * 2}px;margin:${-r}px;`; }
let lastPt = null;
function stroke(x, y, fresh) { // follow the finger across the skin, a dab every fraction of a brush width
  if (fresh) { if (!bodyHit(x, y)) return false; G.p.snap(); lastPt = null; }
  const r = brushR(), gap = Math.max(1.5, px(r) * .35), a = lastPt || [x, y], n = Math.min(24, Math.max(1, Math.ceil(Math.hypot(x - a[0], y - a[1]) / gap))), c = G.tool === 'erase' ? [255, 255, 255] : G.color, al = ($('flow').value / 100) ** 1.5;
  for (let i = 1; i <= n; i++) { const h = bodyHit(lerp(a[0], x, i / n), lerp(a[1], y, i / n)); if (h) G.p.dab(h, r, c, al, .2 + (1 - al) * .75, G.mirror); }
  lastPt = [x, y]; showBrush(x, y); if (Math.random() < .2) sfx.dab(); return true;
}
function setTurn(v) { const f = G.p; if (!f) return; f.turn = clamp(v, -Math.PI, Math.PI); $('turn').value = f.turn * 57.3; $('front').disabled = !f.turn; }
function panel(p) {
  document.activeElement?.blur(); // so the keyboard drives the figure again, not the last slider
  G.panel = p; $('paint').hidden = p !== 'paint'; $('poses').hidden = p !== 'pose'; $('hud').classList.toggle('painting', !!p); shift = p ? 1 : 0; view(); picker(false); showBrush(0, 0, false); if (G.p) setTurn(0);
  if (p) P.dist = Math.min(P.dist, p === 'paint' ? (W < H ? 1.35 : 1.15) : 1.5); else if (G.p) P.dist = far();
  if (p === 'paint') tool(G.recent?.length ? 'brush' : 'pick'); if (p === 'pose') { $('tiltR').value = (G.p?.lean2 || 0) * 57.3; requestAnimationFrame(() => $('strip').querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' })); } ui();
}
function picker(on) { $('picker').hidden = !on; $('sliders').hidden = on; $('hud').classList.toggle('mixing', on); lift = on ? 1.75 : 1; view(); $('cur').setAttribute('aria-expanded', on); }
function dragOn(el, fn) { let id = null; const go = e => { const b = el.getBoundingClientRect(); fn(clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)); }; el.addEventListener('pointerdown', e => { id = e.pointerId; try { el.setPointerCapture(id); } catch { } go(e); }); el.addEventListener('pointermove', e => e.pointerId === id && go(e)); const end = () => { if (id !== null) { id = null; remember(); } }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); }
dragOn($('wheel'), (x, y) => { const dx = x * 2 - 1, dy = y * 2 - 1; hsv = [(Math.atan2(dy, dx) / 6.2832 + 1) % 1, Math.min(1, Math.hypot(dx, dy)), Math.max(hsv[2], .15)]; setColor(toRgb(hsv), true, true); if (G.tool !== 'brush') tool('brush'); });
$('mHSV').onclick = () => channels('HSV'); $('mRGB').onclick = () => channels('RGB');

// ---------- pose pictures, drawn once from the real figure
function poseCards() {
  const n = 120, t = target(n), sc = new THREE.Scene(), c = new THREE.OrthographicCamera(-.72, .72, .72, -.72, .1, 10), f = new Fig(1, .011), l = new THREE.DirectionalLight('#fff', 2.2); l.position.set(-2, 3, 4); sc.add(new THREE.AmbientLight('#cfd4ff', 1.5), l, f.root); c.position.set(1.5, 1, 4); c.lookAt(0, .5, 0);
  f.lit.color.set('#fff'); R3.setClearColor(0, 0); const sh = R3.shadowMap.enabled; R3.shadowMap.enabled = false;
  $('strip').replaceChildren(...Object.keys(POSES).map(k => {
    f.setPose(k, true); const lie = Math.abs(POSES[k].rx || 0) > 1.2; f.yaw = lie ? 1.2 : 0; f.animate(1, true); const m = f.center(V()); c.position.set(m.x + 1.2, m.y + (lie ? 2.6 : .7), m.z + 4); c.lookAt(m.x, m.y + (lie ? 0 : .06), m.z);
    R3.setRenderTarget(t); R3.clear(); R3.render(sc, c); R3.readRenderTargetPixels(t, 0, 0, n, n, t.buf);
    const cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n); for (let y = 0; y < n; y++) im.data.set(t.buf.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4); g.putImageData(im, 0, 0);
    const b = document.createElement('button'); b.dataset.p = k; b.append(cv, k); b.onclick = () => { G.p.want = null; G.p.setPose(k); sfx.pick(); ui(); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }; return b;
  })); R3.setRenderTarget(null); R3.shadowMap.enabled = sh; f.dispose(); t.dispose();
}

// ---------- touch, mouse, keys
const ptr = new Map(); let pinch = 0;
canvas.addEventListener('pointerdown', e => {
  audio(); if (G.phase === 'menu') return; try { canvas.setPointerCapture(e.pointerId); } catch { }
  if (G.panel === 'paint' && !$('picker').hidden) picker(false); const q = { x: e.clientX, y: e.clientY, act: 'look' }; ptr.set(e.pointerId, q); if (ptr.size === 2) { const was = [...ptr.values()][0]; if (was.act === 'paint' && performance.now() - was.at < 250) G.p.back(); for (const o of ptr.values()) o.act = 'pinch'; pinch = 0; lastPt = null; $('loupe').hidden = true; showBrush(0, 0, false); return; }
  if (G.panel === 'paint' && ptr.size === 1) { if (G.tool === 'pick') { q.act = 'pick'; loupe(q); } else if (e.button === 0 && stroke(q.x, q.y, true)) { q.act = 'paint'; q.at = performance.now(); } }
});
function loupe(q) { const c = pickAt(q.x, q.y); setColor(c, true); const l = $('loupe'); l.hidden = false; l.style.left = q.x + 'px'; l.style.top = q.y + 'px'; l.style.borderColor = hex(c); const g = l.firstElementChild.getContext('2d'), im = g.createImageData(11, 11); for (let y2 = 0; y2 < 11; y2++) im.data.set(rtPick.buf.subarray((10 - y2) * 44, (11 - y2) * 44), y2 * 44); for (let i = 3; i < 484; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); }
canvas.addEventListener('pointermove', e => {
  const q = ptr.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
  if (q.act === 'pinch') { const [a, b] = [...ptr.values()]; if (!b) return; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) P.dist = clamp(P.dist * pinch / d, .38, 5); pinch = d; P.yaw -= dx * .003; P.pitch = clamp(P.pitch + dy * .003, -.35, 1.35); return; }
  if (q.act === 'pick') return loupe(q); if (q.act === 'paint') { for (const o of e.getCoalescedEvents?.() || []) stroke(o.clientX, o.clientY); return void stroke(q.x, q.y); }
  const k = first() ? .0052 : .0065; P.yaw -= dx * k; P.pitch = clamp(P.pitch + (first() ? -1 : 1) * dy * k, first() ? -1.2 : -.35, 1.35);
});
const up = e => { const q = ptr.get(e.pointerId); if (!q) return; ptr.delete(e.pointerId); if (q.act === 'pick') { $('loupe').hidden = true; if (G.phase === 'prep' || G.phase === 'hunt') { remember(); sfx.pick(); tool('brush'); say('Now rub it onto your figure. Use Turn to reach your back.', 4); } } lastPt = null; showBrush(0, 0, false); };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', e => { P.dist = clamp(P.dist * (1 + e.deltaY * .001), .38, 5); }, { passive: true }); canvas.addEventListener('contextmenu', e => e.preventDefault());
const st = $('stick'); let sid = null;
const joyTo = e => { const b = st.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1, L = Math.max(1, Math.hypot(x, y)); joy.x = x / L; joy.y = -y / L; st.firstElementChild.style.transform = `translate(${joy.x * 36}px,${-joy.y * 36}px)`; };
st.addEventListener('pointerdown', e => { audio(); sid = e.pointerId; try { st.setPointerCapture(sid); } catch { } joyTo(e); }); st.addEventListener('pointermove', e => e.pointerId === sid && joyTo(e));
const joyEnd = () => { sid = null; joy.x = joy.y = 0; st.firstElementChild.style.transform = ''; }; st.addEventListener('pointerup', joyEnd); st.addEventListener('pointercancel', joyEnd);
addEventListener('keydown', e => { if (G.phase === 'menu' || e.target.matches?.('input,select')) return; if (!e.repeat) { if (e.code === 'KeyF') first() ? sprayNow() : $('aPaint').click(); if (e.code === 'KeyE') $('aCling').click(); if (e.code === 'KeyR') $('aPose').click(); if (e.code === 'KeyQ') $('aWhistle').click(); if (e.code === 'KeyZ') $('undo').click(); if (e.code === 'Space') { e.preventDefault(); jump(); } } keys[e.code] = true; }); addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
for (const t of ['gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) AC?.suspend(); else AC?.resume(); });
const first = () => !!G.me && (G.phase === 'hunt' || G.phase === 'wait' || G.phase === 'over');
function jump() { const b = first() ? G.me : G.p; if (!b || G.phase === 'pass' || G.phase === 'over' || G.phase === 'wait') return; if (b.stuck) return cling(); if (b.air) b.hop = .15; else leap(b); } // a tap just before landing still counts
function leap(b) { b.hop = 0; b.air = true; b.vy = b === G.me ? 4.6 : 5.6; tone(260, 520, .12, 'sine', .15); }
// Browsers only send a click for the first finger down, so play buttons listen for the finger itself.
// Buttons that open a panel wait for the finger to lift, or it would land on the panel.
function press(id, fn, lift) { const e = $(id); e.addEventListener(lift ? 'pointerup' : 'pointerdown', ev => { if (ev.button) return; audio(); fn(); }); e.addEventListener('touchend', ev => ev.cancelable && ev.preventDefault(), { passive: false }); e.onclick = ev => { if (!ev.detail) fn(); }; }

press('aJump', jump); press('aSpray', sprayNow); press('aWhistle', () => $('aWhistle').hidden || whistle()); press('aCling', () => $('aCling').hidden || cling(), true); press('aGo', () => G.phase === 'prep' && startHunt(), true);
press('aPaint', () => { if (G.p && !first() && !G.p.out) panel(G.panel === 'paint' ? null : 'paint'); }, true); press('aPose', () => { if (G.p && !first() && !G.p.out) panel(G.panel === 'pose' ? null : 'pose'); }, true); $('done').onclick = () => panel(null);
$('tBrush').onclick = () => tool('brush'); $('tPick').onclick = () => tool('pick'); $('undo').onclick = () => G.p?.back() || say('Nothing to undo.', 2); $('fill').onclick = () => { G.p.snap(); G.p.fill(G.color); remember(); };
$('cur').onclick = () => picker($('picker').hidden); $('tErase').onclick = () => tool('erase'); $('mirror').onclick = () => { G.mirror = !G.mirror; $('mirror').setAttribute('aria-pressed', G.mirror); };
$('size').oninput = () => { const v = G.p.center(V()).project(cam); showBrush((v.x + 1) / 2 * W, (1 - v.y) / 2 * H); clearTimeout(showBrush.t); showBrush.t = setTimeout(() => showBrush(0, 0, false), 700); };
$('turn').oninput = e => setTurn(e.target.value / 57.3); $('front').onclick = () => setTurn(0); $('tl').onclick = () => setTurn(wrap(G.p.turn - Math.PI / 4)); $('tr').onclick = () => setTurn(wrap(G.p.turn + Math.PI / 4));
$('tiltR').oninput = e => { G.p.lean2 = Math.abs(e.target.value) < 6 ? 0 : e.target.value / 57.3; }; $('poseOk').onclick = () => panel(null); $('poseUp').onclick = () => { G.p.lean2 = 0; $('tiltR').value = 0; };
$('quit').onclick = toMenu; $('mute').onclick = () => { soundOn = !soundOn; store.set('sound', soundOn); if (master) master.gain.value = soundOn ? .5 : 0; $('mute').style.opacity = soundOn ? 1 : .5; }; $('mute').style.opacity = soundOn ? 1 : .5;

function ui() {
  if (G.phase === 'menu') return; const f = first(), prep = G.phase === 'prep', alive = G.p && !G.p.out && !f, act = prep || G.phase === 'hunt';
  $('aGo').hidden = !prep; $('aPaint').hidden = $('aPose').hidden = $('aCling').hidden = !alive || !act; $('aWhistle').hidden = !alive || G.phase !== 'hunt'; $('aSpray').hidden = !f || G.phase !== 'hunt'; $('aJump').hidden = !act; $('aJump').className = f ? 'wide' : ''; $('acts').hidden = $('stick').hidden = !!G.panel || !act; if ($('stick').hidden) joyEnd(); $('cross').hidden = !f || G.phase !== 'hunt';
  $('aCling').textContent = G.p?.stuck ? 'Let go' : 'Cling'; for (const b of $('strip').children) b.setAttribute('aria-pressed', b.dataset.p === (G.p?.want || G.p?.pose));
  $('meter').hidden = G.phase === 'wait' || G.phase === 'over'; $('left').hidden = G.phase !== 'hunt'; $('hud').classList.toggle('hunter', f); const n = G.figs.filter(x => !x.out).length; $('nleft').textContent = G.mode === 'pass' && f ? '?' : n; $('lname').textContent = f ? (G.mode === 'pass' ? 'find the player' : 'left to find') : 'still hidden'; $('dots').replaceChildren(...G.figs.map(x => { const i = document.createElement('i'); if (x.out) i.className = 'x'; return i; }));
}
function meter(l, v, t, c) { $('mlabel').textContent = l; $('mfill').style.width = v * 100 + '%'; $('mfill').style.background = c; $('mval').textContent = t; }

// ---------- home screen
const MODES = { hide: ['Hide', 'The Cleaner hunts you', 'Star'], seek: ['Hunt', 'Find seven Blanks', 'Zombie'], pass: ['Pass & play', 'A friend hunts you', 'Wave'] };
function logo() { // the title: fat wet letters running down over three splats
  const L = [['W', 60, 78, 88, '#ff4b33', 34], ['E', 150, 78, 58, '#ffd23f', 18], ['T', 210, 78, 60, '#22b8a6', 46], ['P', 16, 166, 64, '#3f63ff', 26], ['A', 80, 166, 76, '#ff7ab0', 52], ['I', 158, 166, 36, '#ffd23f', 20], ['N', 196, 166, 76, '#ff4b33', 40], ['T', 274, 166, 62, '#22b8a6', 24]];
  const drip = (x, y, w, h, c) => `<path d="M${x - w} ${y - 14}h${w * 2}v${h}a${w} ${w} 0 0 1 ${-w * 2} 0z" fill="${c}"/>`, blob = (x, y, r, c, n) => { let d = `<ellipse cx="${x}" cy="${y}" rx="${r * 1.25}" ry="${r * .86}"/>`; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, q = 1 + (i * 5 % 4) * .09, u = (i * 7 % 5) * 2.2 + r * .15; d += `<circle cx="${x + Math.cos(a) * r * 1.25 * q}" cy="${y + Math.sin(a) * r * .86 * q}" r="${u}"/>`; if (i % 3 === 0) d += `<circle cx="${x + Math.cos(a) * r * 1.68}" cy="${y + Math.sin(a) * r * 1.2}" r="${u * .4}"/>`; } return `<g fill="${c}">${d}</g>`; };
  const letters = (st, dx, dy) => L.map(([t, x, y, w, c]) => `<text x="${x + dx}" y="${y + dy}" textLength="${w}" lengthAdjust="spacingAndGlyphs" ${st || `fill="${c}"`}>${t}</text>`).join('');
  $('logo').innerHTML = `<svg viewBox="0 0 352 236" role="img" aria-label="Wet Paint" font-family="Chango,'Arial Black',sans-serif" font-size="86" stroke-linejoin="round">${blob(96, 92, 74, '#201a3d', 11)}${blob(246, 112, 82, '#201a3d', 13)}${blob(176, 60, 56, '#201a3d', 9)}<g transform="rotate(-4 176 110)">${L.map(([, x, y, w, , h]) => drip(x + w * .5, y, 8.5, h + 14, '#fff')).join('')}${letters('fill="#fff" stroke="#fff" stroke-width="13"', 0, 0)}${L.map(([, x, y, w, c, h]) => drip(x + w * .5, y, 4.6, h + 11, c)).join('')}${letters('', 0, 0)}${L.map(([, x, y, w]) => `<ellipse cx="${x + w * .27}" cy="${y - 48}" rx="7" ry="4" fill="#fff" opacity=".75" transform="rotate(-24 ${x + w * .27} ${y - 48})"/>`).join('')}</g></svg>`;
}
function menu() {
  const btn = (k, sel, fn, ...kids) => { const b = document.createElement('button'); b.setAttribute('aria-pressed', sel); b.dataset.k = k; b.onclick = fn; b.append(...kids); return b; }, el = (t, s) => { const e = document.createElement(t); e.textContent = s; return e; };
  $('modes').replaceChildren(...Object.entries(MODES).map(([k, [n, s, p]]) => { const c = document.createElement('canvas'); c.width = c.height = 120; c.getContext('2d').drawImage($('strip').querySelector(`[data-p="${p}"] canvas`), 0, 0); return btn(k, k === mode, () => { mode = k; menu(); }, c, el('b', n), el('small', s)); }));
  const at = $('mapsel').scrollLeft; $('mapsel').replaceChildren(...Object.entries(MAPS).map(([k, m]) => { const i = new Image(); i.src = `thumbs/${k}.jpg`; i.alt = ''; return btn(k, k === map, () => { map = k; menu(); diorama(); }, i, el('span', m.name)); })); $('mapsel').scrollLeft = at; $('mapsel').querySelector('[aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest' });
  const b = store.get('best.' + map, 0); $('best').textContent = b ? `Best hide here: ${b}` : MAPS[map].blurb;
}
$('gear').onclick = () => { const o = $('opts').hidden; $('opts').hidden = !o; $('gear').setAttribute('aria-expanded', o); };
$('how').onclick = () => { cover('How to play', '', [], [['Got it', () => { $('cover').hidden = true; }]]); const o = document.createElement('ol'); for (const t of ['Walk to a good spot and tap Cling to stick to a wall, a painting or a shelf.', 'Pick a pose that suits the shapes around you.', 'Tap Paint. Copy colours from the room or mix your own, then brush them on. You can keep painting during the hunt.', 'Hold still. The Cleaner notices anything that moves or doesn’t match.', 'When you hunt, look for edges that don’t line up, and don’t waste water.']) { const l = document.createElement('li'); l.textContent = t; o.append(l); } $('cp').replaceChildren(o); };
function diorama() { // the menu picture: a few Blanks mid-paint
  clearFigs(); loadMap(map); G = { phase: 'menu', figs: [], jobs: [], panel: null }; shift = 0; view(); addBots(4, []);
  const c = world.def.cam, d = V(c[3] - c[0], 0, c[5] - c[2]).normalize(), s = V(-d.z, 0, d.x), put = (f, a, b) => { f.pos.set(c[0], 0, c[2]).addScaledVector(d, a).addScaledVector(s, b); f.yaw = Math.atan2(c[0] - f.pos.x, c[2] - f.pos.z); f.animate(1, true); };
  [['Teapot', 2.25, -.58, 0], ['Star', 2.45, .06, 300], ['Wave', 2.15, .62, 70]].forEach(([p, a, b, n]) => { const f = newFig(); f.setPose(p, true); put(f, a, b); G.figs.push(f); if (n) G.jobs.push([f, null, n]); });
}
function toMenu() { nozzle.visible = false; $('hud').hidden = $('cover').hidden = true; $('cross').hidden = true; $('menu').hidden = false; diorama(); menu(); }
$('play').onclick = begin;

// ---------- frame
function work(ms) { const end = performance.now() + ms; while (G.jobs?.length && performance.now() < end) { const j = G.jobs[0]; j[1] ||= painter(j[0], j[2] || (G.phase === 'menu' ? 300 : LEVEL[G.L].bot)); if (j[1].next().done) G.jobs.shift(); else if (ms < 1e8) G.jobs.push(G.jobs.shift()); } }
function placeCam(dt) {
  if (cam.fov !== fov()) { cam.fov = fov(); cam.updateProjectionMatrix(); }
  if (G.phase === 'menu') { const c = world.def.cam, a = performance.now() / 9000; const d = V(c[3] - c[0], 0, c[5] - c[2]).normalize(), k = Math.sin(a) * .35; cam.position.set(c[0] - d.z * k, 1, c[2] + d.x * k); cam.lookAt(c[0] + d.x * 2.4, .22, c[2] + d.z * 2.4); return; }
  if (G.tour?.length && G.phase === 'over') { // show where the last ones were
    const k = G.tour[0]; k.t = (k.t || 0) + dt; const f = k.f, c = f.center(V()), lie = Math.abs(f.goal.rx || 0) > 1.2, a = f.yaw + .5 - k.t * .25, n = V(Math.sin(a), lie ? 1 : .25, Math.cos(a)), L = Math.min(1.7, world.ray(c.clone().addScaledVector(n, .25), n.clone().normalize(), 2.6)); cam.position.copy(c).addScaledVector(n.normalize(), Math.max(.6, L)); cam.rotation.order = 'XYZ'; cam.lookAt(c);
    if (k.t > .75 && !k.done) { k.done = true; reveal(f, [255, 90, 60]); pop('Here all along'); } if (k.t > 1.7 && G.tour.length > 1) G.tour.shift(); return;
  }
  G.kick = Math.max(0, (G.kick || 0) - dt * 3.2); G.shake = Math.max(0, (G.shake || 0) - dt);
  if (first()) { const k = G.kick, walk = (G.me.w || 0) * 6.28, por = W < H; nozzle.position.set((por ? .1 : .2) + Math.sin(walk) * .006, (por ? -.15 : -.16) + Math.abs(Math.cos(walk)) * .006 - k * .012, -.38 + k * k * .07); nozzle.rotation.set(k * k * .22, .07, 0); gun.pump.position.z = Math.sin(clamp(1 - k, 0, 1) * Math.PI) * (k > 0 ? .09 : 0); const q = clamp(G.tank / (G.start * 2 + [8, 5, 3][G.L]) || 0, .02, 1); gun.water.scale.y = q; gun.water.position.y = .05 + q * .06;
    cam.position.copy(G.me.pos); cam.position.y += 1.5; cam.rotation.set(P.pitch + k * k * .025 + rand(-1, 1) * G.shake * .03, P.yaw + rand(-1, 1) * G.shake * .03, 0, 'YXZ'); return; }
  if (!G.p) return; const t = G.p.center(V()); t.y += .04; const d = V(Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), Math.cos(P.yaw) * Math.cos(P.pitch));
  let L = Math.max(.28, world.ray(t.clone().addScaledVector(d, .1), d, P.dist + .1) - .02); const S = world.def.size; if (d.y < 0) L = Math.min(L, (t.y - .08) / -d.y); G.cl = L < (G.cl ?? L) ? L : lerp(G.cl ?? L, L, 1 - Math.exp(-dt * 8)); cam.position.copy(t).addScaledVector(d, G.cl); cam.rotation.order = 'XYZ'; cam.lookAt(t);
}
let last = performance.now(), slow = 0;
function step(dt) {
  G.cd = Math.max(0, (G.cd || 0) - dt); G.probe = Math.max(0, (G.probe || 0) - dt); if (G.tipT > 0 && (G.tipT -= dt) <= 0) $('tip').textContent = '';
  if (['prep', 'wait', 'hunt'].includes(G.phase)) {
    G.t -= dt; $('time').textContent = mmss(Math.max(0, G.t)); $('phase').textContent = { prep: 'to paint', wait: 'eyes shut', hunt: first() ? 'to find them' : 'to survive' }[G.phase]; $('clock').className = G.t < 15 && G.phase !== 'wait' ? 'hot' : ''; $('tfill').style.width = (G.t === Infinity ? 100 : clamp(G.t / (G.phase === 'prep' ? +$('prep').value : G.total)) * 100) + '%'; if (G.t < 10 && G.t > 0 && G.phase === 'hunt' && Math.ceil(G.t) !== G.tick) { G.tick = Math.ceil(G.t); tone(880, 860, .06, 'square', .06); }
    if (G.phase === 'prep' && (G.next -= dt) <= 0 && !ptr.size && !G.p.turn && Math.abs(G.p.turned) < .02) { G.next = .8; G.camo = blend(G.p, cam.position.clone()); }
    if (G.phase === 'prep') meter('Blend', G.camo, Math.round(G.camo * 100) + '%', G.camo > .75 ? '#1f9d63' : '#2947e8');
    if (G.phase === 'hunt') {
      if (!first()) { if (!G.p.out) moveHider(dt); cleaner(dt); if (G.p.turn) G.p.moving = true; meter(G.seen ? 'Looking at you' : 'Suspicion', G.sus, '', G.sus > .6 ? '#ff4b33' : '#f0a000'); if (G.t <= 0 && G.phase === 'hunt') endHide(true); }
      else {
        const m = drive(G.me, dt, 3.6, .3, 1.5); if (m && !G.me.air) { G.me.w = (G.me.w || 0) + dt * 2.3; if (G.me.w > 1) { G.me.w = 0; sfx.step(.2); } } { const full = G.start * 2 + [8, 5, 3][G.L]; meter('Water', G.tank / full, G.tank, G.tank < 5 ? '#ff4b33' : '#2b9fe8'); $('mfill').parentNode.style.setProperty('--n', full); }
        if ((G.next -= dt) <= 0) { G.next = 15; const f = any(G.figs.filter(x => !x.out)); if (f) { const a = wrap(Math.atan2(f.pos.x - G.me.pos.x, f.pos.z - G.me.pos.z) - (P.yaw + Math.PI)); sfx.whistle(-Math.sin(a), clamp(.4 - f.pos.distanceTo(G.me.pos) / 50, .08, .4)); say('A whistle ' + (Math.abs(a) < .6 ? 'ahead of you' : Math.abs(a) > 2.5 ? 'behind you' : a > 0 ? 'to your left' : 'to your right'), 3); } }
        if (G.t <= 0 && G.phase === 'hunt') huntDone(false);
      }
    } else if (G.phase === 'prep') { moveHider(dt); if (G.t <= 0) startHunt(); } else if (G.t <= 0) { if (!G.jobs.length) startHunt(); }
  }
  for (const f of everyone()) { if (f.out) { f.vy -= 9 * dt; f.pos.y = Math.max(0, f.pos.y + f.vy * dt); f.yaw += dt * 5; if (f !== G.p && (f.gone -= dt) < 0) f.root.visible = false; } f.animate(dt); }
  water(dt); work(G.phase === 'wait' ? 14 : 5);
}
let paused = false;
function frame(now) {
  requestAnimationFrame(frame); if (paused) return; const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; step(dt); placeCam(dt);
  if (G.phase === 'wait') { $('cover').hidden = false; if ($('ct').textContent !== 'Eyes shut') cover('Eyes shut', 'Seven Blanks are painting themselves into the room. They whistle now and then, so listen.', [], []); $('cover').className = 'solid'; } else if ($('ct').textContent === 'Eyes shut') { $('cover').hidden = true; $('ct').textContent = ''; }
  R3.render(scene, cam); music();
  if (raw > .034 && raw < .2) { if (++slow > 90 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; size(); } } else slow = Math.max(0, slow - 1);
}
size(); poseCards(); logo(); drawWheel(); channels('HSV'); swatches(); toMenu(); requestAnimationFrame(frame);
