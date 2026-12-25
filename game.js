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
Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 15, bottom: -15, near: 1, far: 40 });
scene.add(amb, hemi, sun, sun.target);
let W = 1, H = 1, dpr = Math.min(devicePixelRatio || 1, 2), shift = 0;
function size() { W = innerWidth; H = innerHeight; R3.setPixelRatio(dpr); R3.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 70 : 58; nozzle.position.x = W < H ? .1 : .2; view(); }
// slide the picture so an open panel never covers your figure
function view() { const land = H <= 520; if (G.phase === 'menu') cam.setViewOffset(W, H, land ? W * .22 : 0, land ? 0 : H * .16, W, H); else if (shift) cam.setViewOffset(W, H, land ? shift * W * .24 : 0, land ? 0 : shift * 22, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
addEventListener('resize', size);

function target(n, m = n) { const t = new THREE.WebGLRenderTarget(n, m, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); t.texture.colorSpace = THREE.SRGBColorSpace; t.buf = new Uint8Array(n * m * 4); return t; } // sRGB storage, so reads come back as ordinary colour values
const rtPick = target(1), rtWall = target(256), rtA = target(48), rtB = target(48), rtM = target(48);

// ---------- state
let world = null, G = { phase: 'menu', figs: [] }, map = store.get('map', 'gallery'), mode = store.get('mode', 'hide'), soundOn = store.get('sound', true);
if (!MAPS[map]) map = 'gallery';
const LEVEL = [{ n: 'Relaxed', eye: .55, bot: 170, speed: 1.9 }, { n: 'Sharp', eye: 1, bot: 380, speed: 2.3 }, { n: 'Ruthless', eye: 1.7, bot: 800, speed: 2.7 }];

function loadMap(k) {
  if (world?.def === MAPS[k]) return;
  world?.dispose(); const d = MAPS[k]; world = new World(d); scene.add(world.group);
  amb.intensity = d.amb; hemi.color.set(d.hemi[0]); hemi.groundColor.set(d.hemi[1]); hemi.intensity = d.hemi[2];
  sun.color.set(d.sun[0]); sun.intensity = d.sun[1]; sun.position.set(...d.sun[2]);
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, d.sky[0]); gr.addColorStop(1, d.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
  scene.background?.dispose?.(); scene.background = new THREE.CanvasTexture(c); scene.background.colorSpace = THREE.SRGBColorSpace;
}
const everyone = () => [...G.figs, G.cleaner].filter(Boolean);

// ---------- reading colours back from the scene
function flatRender(camera, rt, hide) {
  const fs = everyone(), vis = fs.map(f => f.root.visible), sh = R3.shadowMap.enabled;
  for (const m of world.meshes) m.material = m.userData.flat;
  for (const f of fs) { if (hide) f.root.visible = false; for (const m of f.meshes) m.material = f.flat; }
  R3.shadowMap.autoUpdate = false; R3.setRenderTarget(rt); R3.render(scene, camera); R3.setRenderTarget(null); R3.shadowMap.autoUpdate = true;
  for (const m of world.meshes) m.material = m.userData.lit;
  fs.forEach((f, i) => { f.root.visible = vis[i]; for (const m of f.meshes) m.material = f.lit; });
  R3.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, rt.buf); return rt.buf;
}
function pickAt(x, y) { // the paint colour of whatever is under the finger, before lighting
  const land = H <= 520, ox = shift && land ? shift * W * .24 : 0, oy = shift && !land ? shift * 22 : 0;
  cam.setViewOffset(W, H, x + ox, y + oy, 1, 1); const b = flatRender(cam, rtPick, false); view(); return [b[0], b[1], b[2]];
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
  const c = f.center(V()); eyeCam.position.copy(from); eyeCam.fov = clamp(2 * Math.atan(.62 / Math.max(.6, from.distanceTo(c))) * 57.3, 3, 75); eyeCam.lookAt(c); eyeCam.updateProjectionMatrix();
  const hid = everyone().filter(o => o !== f && o.root.visible), eo = f.eyes[0].visible; hid.forEach(o => o.root.visible = false); f.eyesOpen(false);
  const gun = nozzle.visible; nozzle.visible = false; drops.visible = false; const auto = R3.shadowMap.autoUpdate; R3.shadowMap.autoUpdate = false;
  const shot = rt => { R3.setRenderTarget(rt); R3.render(scene, eyeCam); R3.readRenderTargetPixels(rt, 0, 0, 48, 48, rt.buf); return rt.buf; };
  const A = shot(rtA); f.root.visible = false; const B = shot(rtB); f.root.visible = true;
  const bg = scene.background; scene.background = black; world.group.visible = false; for (const m of f.meshes) m.material = shared.white; const M = shot(rtM);
  for (const m of f.meshes) m.material = f.lit; world.group.visible = true; scene.background = bg; R3.setRenderTarget(null); R3.shadowMap.autoUpdate = auto;
  hid.forEach(o => o.root.visible = true); f.eyesOpen(eo); nozzle.visible = gun; drops.visible = true;
  const ds = [];
  for (let i = 0; i < M.length; i += 4) if (M[i] > 128) { const a = lab(A, i), b = lab(B, i); ds.push(Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.4, (a[2] - b[2]) * 1.4)); }
  if (!ds.length) return 1; ds.sort((a, b) => a - b); const mean = ds.reduce((a, b) => a + b, 0) / ds.length, hi = ds[ds.length * .85 | 0];
  return clamp(1.08 - (mean * .6 + hi * .4) / .23);
}

// ---------- computer painters
function capture(f) {
  const lie = Math.abs((f.goal.rx || 0)) > 1.2 && !f.stuck, c = f.center(V()), n = lie ? V(0, 1, 0) : V(Math.sin(f.yaw), 0, Math.cos(f.yaw));
  const o = new THREE.OrthographicCamera(-.95, .95, .95, -.95, .01, 4); if (lie) o.up.set(0, 0, -1);
  o.position.copy(c).addScaledVector(n, .5); o.lookAt(c); o.updateMatrixWorld(true); return { o, px: flatRender(o, rtWall, true).slice() };
}
function* painter(f, dabs) {
  const { o, px } = capture(f), p = V(), q = V(); f.root.updateMatrixWorld(true);
  const off = [rand(-9, 9), rand(-9, 9), rand(-9, 9)].map(v => v * (400 / (dabs + 100)));
  for (let i = 0; i < dabs; i++) {
    const t = i / dabs; f.skin(p); q.copy(p).project(o);
    const x = clamp((q.x + 1) * 128 | 0, 0, 255), y = clamp((q.y + 1) * 128 | 0, 0, 255), k = (y * 256 + x) * 4;
    f.dab(p, lerp(.14, dabs > 500 ? .022 : .035, Math.sqrt(t)), [0, 1, 2].map(j => clamp(px[k + j] + off[j], 0, 255)));
    if (i % 4 === 3) yield;
  }
}
// find somewhere sensible for a computer Blank to hide
function hideBot(f, taken) {
  for (let tries = 0; tries < 400; tries++) {
    const [x, z] = world.cell(any(world.reach)); f.stuck = null; f.pos.set(x, 0, z);
    if (taken.some(t => t.distanceTo(f.pos) < 3) || Math.hypot(x - world.def.entry[0], z - world.def.entry[1]) < 4) continue;
    if (Math.random() < .12) { if (world.blocked(x, z, .05, .6, .8)) continue; f.yaw = any([0, 1, 2, 3]) * Math.PI / 2; f.setPose(any(['Lie flat', 'Lie star']), true); taken.push(f.pos.clone()); return; }
    const w = world.face(f.pos, 2.5); if (!w || w.hi - w.lo < .9) continue;
    const u = rand(w.lo + .35, w.hi - .35), y = Math.random() < .5 ? w.y0 : rand(w.y0, Math.max(w.y0, w.y1));
    const at = V(); at[w.ax] = w.pl + w.sg * .1; at[w.o] = u; at.y = y;
    const cx = at.x + (w.ax === 'x' ? w.sg * .2 : 0), cz = at.z + (w.ax === 'z' ? w.sg * .2 : 0);
    if (world.blocked(cx, cz, y + .05, y + .95, .16, w.box) || taken.some(t => t.distanceTo(at) < 2.4)) continue;
    const front = V(at.x + (w.ax === 'x' ? w.sg * 1.6 : 0), y + .6, at.z + (w.ax === 'z' ? w.sg * 1.6 : 0)); if (world.blocked(front.x, front.z, .3, 1.3, .1)) continue;
    f.stuck = w; f.pos.copy(at); f.yaw = Math.atan2(w.ax === 'x' ? w.sg : 0, w.ax === 'z' ? w.sg : 0); f.setPose(any(['Stand', 'Soldier', 'T-shape', 'Star', 'Diver', 'Teapot', 'Headstand']), true); taken.push(at.clone()); return;
  }
}

// ---------- water, sound
const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.045, 6, 5), new THREE.MeshBasicMaterial({ color: 0x8fdcff }), 90), D = [];
drops.frustumCulled = false; scene.add(drops);
const nozzle = new THREE.Group(); { const m = (r1, r2, h, c, z, y = 0) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 14), new THREE.MeshLambertMaterial({ color: c })); q.rotation.x = -Math.PI / 2; q.position.set(0, y, z); nozzle.add(q); }; m(.028, .04, .34, 0x22303c, -.12); m(.05, .05, .1, 0xff5c3c, -.3); m(.075, .075, .22, 0x3aa8ff, .02, .09); nozzle.position.set(.2, -.2, -.42); nozzle.scale.setScalar(.75); cam.add(nozzle); nozzle.visible = false; }
function jet(from, to) { const v = V().subVectors(to, from), L = v.length(); for (let i = 0; i < 34; i++) D.push({ p: from.clone().addScaledVector(v, i / 60), v: v.clone().multiplyScalar(12 / L).add(V(rand(-.5, .5), rand(-.3, .9), rand(-.5, .5))), t: L / 12 + .12, end: 0 }); }
function splash(at) { for (let i = 0; i < 24; i++) D.push({ p: at.clone(), v: V(rand(-2, 2), rand(0, 3), rand(-2, 2)), t: .6 }); }
const mat4 = new THREE.Matrix4();
function water(dt) { let n = 0; for (let i = D.length - 1; i >= 0; i--) { const d = D[i]; d.t -= dt; if (d.t <= 0) { D.splice(i, 1); continue; } d.v.y -= 6 * dt; d.p.addScaledVector(d.v, dt); if (n < 90) { mat4.makeTranslation(d.p.x, d.p.y, d.p.z); drops.setMatrixAt(n++, mat4); } } drops.count = n; drops.instanceMatrix.needsUpdate = true; }

let AC = null, master;
function audio() { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); master = AC.createGain(); master.gain.value = soundOn ? .5 : 0; master.connect(AC.destination); } if (AC.state !== 'running') AC.resume().catch(() => { }); }
function tone(f0, f1, dur, type = 'sine', vol = .3, when = 0, pan = 0) { if (!AC || AC.state !== 'running') return; const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master); o.start(t); o.stop(t + dur + .02); }
function hiss(dur, vol, fq) { if (!AC || AC.state !== 'running') return; const b = AC.createBuffer(1, AC.sampleRate * dur, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = fq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(); }
const sfx = { spray() { hiss(.45, .8, 2400); }, pick() { tone(700, 1100, .09, 'sine', .25); }, dab() { hiss(.05, .12, 900); }, found() { tone(400, 1300, .18, 'square', .12); tone(1300, 500, .3, 'sine', .25, .16); }, win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .28, 'triangle', .3, i * .11)); }, lose() { [440, 370, 311, 233].forEach((f, i) => tone(f, f * .97, .32, 'triangle', .3, i * .15)); }, whistle(p = 0, v = .3) { tone(1500, 2300, .2, 'sine', v, 0, p); tone(2300, 1700, .28, 'sine', v, .22, p); }, step(v) { tone(95, 50, .09, 'sine', v); } };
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
const say = (t, s = 5) => { $('tip').textContent = t; G.tipT = s; };
function clearFigs() { for (const f of everyone()) f.dispose(); G.figs = []; G.cleaner = null; D.length = 0; }
function newFig() { const f = new Fig(); scene.add(f.root); return f; }
function begin() {
  audio(); store.set('map', map); store.set('mode', mode); clearFigs(); loadMap(map); $('menu').hidden = $('cover').hidden = true; $('hud').hidden = false; panel(null);
  const L = +$('level').value; shift = 0; G = { mode, L, phase: 'prep', figs: [], jobs: [], t: +$('prep').value || Infinity, tipT: 0, whistles: 0, sus: 0, color: [255, 75, 51], recent: [], camo: 0, next: .6, tool: 'brush' }; view();
  P.yaw = .6; P.pitch = .22; P.dist = W < H ? 2.7 : 3; nozzle.visible = false; const taken = [];
  if (mode === 'seek') { addBots(5, taken); G.phase = 'wait'; G.t = 5; G.total = 5; say('Eyes shut. Five Blanks are painting themselves.', 6); G.p = null; seat(); }
  else {
    const f = G.p = newFig(); G.figs.push(f); const s = world.cell(world.at(...world.def.start)); f.pos.set(s[0], 0, s[1]); f.yaw = P.yaw; taken.push(f.pos.clone()); addBots(3, taken);
    say('Find a hiding spot. Walk up to a wall and tap Cling.', 8);
  }
  setColor(G.color, true); ui();
}
function addBots(n, taken) { for (let i = 0; i < n; i++) { const f = newFig(); f.bot = true; hideBot(f, taken); f.animate(1, true); G.figs.push(f); G.jobs.push([f, null]); } }
function seat() { const e = world.cell(world.at(...world.def.entry)); G.me = { pos: V(e[0], 0, e[1]), vy: 0 }; P.yaw = Math.atan2(e[0], e[1]); P.pitch = 0; }
function startHunt() {
  while (G.jobs.length) work(1e9); panel(null); G.figs.forEach(f => f.eyesOpen(false)); G.start = G.figs.length;
  if (G.mode === 'hide') {
    const c = G.cleaner = makeCleaner(), e = world.cell(world.at(...world.def.entry)); scene.add(c.root); c.pos.set(e[0], 0, e[1]);
    Object.assign(c, { route: [], state: 'go', wait: 0, bored: 0, look: 0, seen: new Map(), cool: 2 }); c.yaw = Math.atan2(-e[0], -e[1]); G.phase = 'hunt'; G.t = G.total = 120; G.blendStart = G.camo; say('The Cleaner is in. Hold still.', 5); tone(180, 90, .7, 'sawtooth', .2);
  } else if (G.mode === 'pass' && G.phase === 'prep') {
    G.phase = 'pass'; $('hud').hidden = true; cover('Pass the phone', 'Your paint is dry. Hand the phone to the hunter. There are three computer Blanks hiding too, but finding you is what counts.', [], [['I’m the hunter', () => { $('cover').hidden = true; $('cover').className = ''; $('hud').hidden = false; seat(); hunter(); }]]); $('cover').className = 'solid';
  } else hunter();
  ui();
}
function hunter() { G.p && (G.p.isPrey = true); G.phase = 'hunt'; G.t = G.total = [180, 150, 120][G.L]; G.tank = G.figs.length * 2 + [8, 5, 3][G.L]; G.next = 14; nozzle.visible = true; say('Look for edges that don’t line up, then spray.', 6); ui(); }
function caught(f) {
  f.out = true; f.eyesOpen(true); f.fill([255, 255, 255]); splash(f.center(V())); sfx.found(); f.stuck = null; f.vy = 2.2; f.setPose('Star'); f.gone = 2.2; ui();
}
function finish(win, title, text, stats) {
  if (G.phase === 'over') return; G.phase = 'over'; G.win = win; ui(); win ? sfx.win() : sfx.lose();
  setTimeout(() => { if (G.phase !== 'over') return; $('hud').hidden = true; cover(title, text, stats, [['Play again', begin], ['Next map', () => { const k = Object.keys(MAPS); map = k[(k.indexOf(map) + 1) % k.length]; begin(); }], ['Menu', toMenu]]); }, 1500);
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
    s.see = d < 15 && face < .85 && (world.sees(eye, mid) || world.sees(eye, V(mid.x, mid.y + .4, mid.z)));
    if (s.see) {
      s.t -= dt; if (s.t <= 0 && G.probe <= 0) { s.blend = blend(f, eye); s.t = .45; G.probe = .12; }
      const near = clamp(1.25 - d / 13, .12, 1) * clamp((G.total - G.t + 1) / 12) /* ease in */, bad = Math.max(0, .9 - s.blend) * 1.05, move = f.moving ? .9 : 0;
      s.sus = clamp(s.sus + dt * ((bad ** 1.5 * 1.15 + move) * near * lv.eye - (bad < .16 && !move ? .1 : .015)));
    } else s.sus = Math.max(0, s.sus - dt * .07);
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
      if (c.state === 'look' && !c.narrow && Math.random() < .16 && c.cool <= 0) { const h = V(Math.sin(c.yaw), -.05, Math.cos(c.yaw)), L = world.ray(eye, h, 6); if (!prey.some(f => f.center(V()).distanceTo(eye.clone().addScaledVector(h, L)) < 1.6)) { jet(V(c.pos.x, 1.2, c.pos.z), eye.clone().addScaledVector(h, L)); sfx.spray(); say('It sprayed an empty wall.', 2.5); } }
      c.chase = null; const h = Math.random() < .45 ? any(prey) : null; if (h) goTo(c, h.pos.x + rand(-3.5, 3.5), h.pos.z + rand(-3.5, 3.5)); else goTo(c, ...world.cell(any(world.reach)));
    }
  }
  c.yaw += clamp(wrap(want - c.yaw), -dt * 4.5, dt * 4.5); c.walk = sp / 2.4;
  if (sp > 1) { const h = Math.floor(c.phase / Math.PI); if (h !== c.foot) { c.foot = h; const d = c.pos.distanceTo(G.p.pos); sfx.step(clamp(.5 - d / 18, 0, .5)); } }
  const mine = c.seen.get(G.p); G.sus = mine ? mine.sus : 0; G.seen = !!mine?.see;
}

// ---------- your controls
function axes() { let x = joy.x + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), y = joy.y + (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0); const L = Math.hypot(x, y); return L > 1 ? [x / L, y / L] : [x, y]; }
function drive(b, dt, sp, r, h) { // walk, slide along walls, fall, land
  const [ax, ay] = axes(), s = Math.sin(P.yaw), c = Math.cos(P.yaw), dx = (ax * c - ay * s) * sp * dt, dz = (-ax * s - ay * c) * sp * dt, y = b.pos.y;
  if (!world.blocked(b.pos.x + dx, b.pos.z, y + .1, y + h, r) || world.blocked(b.pos.x, b.pos.z, y + .1, y + h, r)) b.pos.x += dx;
  if (!world.blocked(b.pos.x, b.pos.z + dz, y + .1, y + h, r) || world.blocked(b.pos.x, b.pos.z, y + .1, y + h, r)) b.pos.z += dz;
  const S = world.def.size; b.pos.x = clamp(b.pos.x, -S[0] / 2 + r, S[0] / 2 - r); b.pos.z = clamp(b.pos.z, -S[1] / 2 + r, S[1] / 2 - r);
  b.vy -= 13 * dt; const g = world.ground(b.pos.x, b.pos.z, Math.max(y, b.pos.y), r * .6); b.pos.y += b.vy * dt; if (b.pos.y <= g) { b.pos.y = g; b.vy = 0; b.air = false; } else b.air = b.pos.y > g + .02;
  return Math.hypot(ax, ay) > .08 ? [ax, ay, Math.atan2(dx, dz)] : null;
}
function moveHider(dt) {
  const f = G.p; if (!f || f.out) return; f.moving = false; f.walk = 0; if (G.phase !== 'prep' && G.phase !== 'hunt') return;
  if (f.stuck) {
    const w = f.stuck, [ax, ay] = axes(); if (Math.hypot(ax, ay) < .08) return;
    const right = w.ax === 'x' ? -Math.cos(0) * w.sg * 1 : w.sg, n = f.pos.clone(); // right as seen by someone facing the wall
    const u = clamp(f.pos[w.o] + ax * right * 1.1 * dt, w.lo, w.hi), y = clamp(f.pos.y + ay * 1.1 * dt, w.y0, Math.max(w.y0, w.y1)); n[w.o] = u; n.y = y;
    const cx = n.x + (w.ax === 'x' ? w.sg * .16 : 0), cz = n.z + (w.ax === 'z' ? w.sg * .16 : 0); if (!world.blocked(cx, cz, y + .08, y + .9, .13, w.box)) { f.pos.copy(n); f.moving = true; } return;
  }
  const m = drive(f, dt, 2.7, .24, .95); if (m) { f.moving = true; f.walk = 1; f.yaw += clamp(wrap(m[2] - f.yaw), -dt * 12, dt * 12); if (f.pose !== 'Stand') f.setPose('Stand'); }
}
function cling() {
  const f = G.p; if (f.stuck) { const w = f.stuck; f.pos[w.ax] = w.pl + w.sg * .27; f.stuck = null; ui(); return; }
  const w = world.face(f.pos, .95); if (!w) return say('Get closer to a wall or a big flat object.', 3);
  f.stuck = w; f.vy = 0; f.pos[w.ax] = w.pl + w.sg * .1; f.pos[w.o] = clamp(f.pos[w.o], w.lo, w.hi); f.pos.y = clamp(f.pos.y, w.y0, Math.max(w.y0, w.y1));
  f.yaw = Math.atan2(w.ax === 'x' ? w.sg : 0, w.ax === 'z' ? w.sg : 0); P.yaw = f.yaw; P.pitch = .08; sfx.pick(); if (G.phase === 'prep') say('Slide with the stick, even up the wall. Then tap Paint.', 6); ui();
}
function whistle() { if (G.cd > 0) return; G.cd = 4; sfx.whistle(); if (G.phase !== 'hunt') return; const c = G.cleaner, d = c.pos.distanceTo(G.p.pos); if (d < 12) { G.whistles++; say('Cheeky. +50, and it heard you.', 3); } else say('Too far away to earn points.', 3); if (c.state !== 'spray') { c.chase = null; goTo(c, G.p.pos.x + rand(-3, 3), G.p.pos.z + rand(-3, 3)); } }
const ray = new THREE.Raycaster();
function sprayNow() {
  if (G.phase !== 'hunt' || G.cd > 0 || G.tank <= 0) return; G.cd = .7; G.tank--; sfx.spray();
  const o = cam.getWorldPosition(V()), d = cam.getWorldDirection(V()), wall = world.ray(o, d, 14); jet(nozzle.localToWorld(V(0, 0, -.4)), o.clone().addScaledVector(d, wall));
  let hit = null; for (const [a, b] of [[0, 0], [.02, 0], [-.02, 0], [0, .025], [0, -.025]]) { ray.setFromCamera({ x: a / cam.aspect * 2, y: b * 2 }, cam); for (const f of G.figs) { if (f.out) continue; const h = ray.intersectObjects(f.meshes, false)[0]; if (h && h.distance < 14 && h.distance < wall + .35 && (!hit || h.distance < hit.d)) hit = { f, d: h.distance }; } if (hit) break; }
  if (hit) setTimeout(() => { if (hit.f.out) return; caught(hit.f); const left = G.figs.filter(f => !f.out).length; if (G.mode === 'pass' ? hit.f === G.p : !left) huntDone(true); else { say(G.mode === 'pass' ? 'That one was a computer. Keep looking.' : left + ' to go.', 3); checkTank(); } }, 180); else setTimeout(checkTank, 200);
  ui();
}
function checkTank() { if (G.phase === 'hunt' && G.tank <= 0) huntDone(false); }
function huntDone(win) {
  const left = G.figs.filter(f => !f.out), used = Math.round(G.total - Math.max(0, G.t)); left.forEach(f => { f.eyesOpen(true); f.fill([255, 80, 60]); });
  const pass = G.mode === 'pass'; finish(win, pass ? (win ? 'Hunter wins' : 'Hider wins') : win ? 'Spotless' : G.tank <= 0 ? 'Out of water' : 'Time’s up', pass ? (win ? `Found after ${used} seconds. Swap places and beat it.` : 'The painted player was never found.') : win ? `Every Blank found in ${used} seconds.` : `${left.length} still hiding.`, [[G.figs.length - left.length + '/' + G.figs.length, 'found'], [used + 's', 'time'], [G.tank, 'water left']]);
}

// ---------- painting
function setColor(c, quiet) { G.color = c.map(v => clamp(Math.round(v), 0, 255)); $('cur').style.background = $('cin').value = hex(G.color); if (!quiet) remember(); }
function remember() { const h = hex(G.color); G.recent = [h, ...(G.recent || []).filter(x => x !== h)].slice(0, 5); $('recent').replaceChildren(...G.recent.map(x => { const b = document.createElement('button'); b.style.background = x; b.ariaLabel = 'Use ' + x; b.onclick = () => { setColor(unhex(x), true); tool('brush'); }; return b; })); }
function tool(t) { G.tool = t; $('tBrush').ariaPressed = t === 'brush'; $('tPick').ariaPressed = t === 'pick'; $('tBrush').setAttribute('aria-pressed', t === 'brush'); $('tPick').setAttribute('aria-pressed', t === 'pick'); if (t === 'pick') say('Touch anything in the room to copy its colour.', 4); }
const brushR = () => lerp(.012, .16, ($('size').value / 100) ** 1.6);
function bodyHit(x, y) { ray.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, cam); return ray.intersectObjects(G.p.meshes, false)[0]?.point; }
let lastDab = null;
function stroke(x, y, first) { const h = bodyHit(x, y); if (!h) { lastDab = null; return false; } if (first) { G.p.snap(); lastDab = null; } const r = brushR(); if (lastDab && lastDab.distanceTo(h) < .4) { const n = Math.min(12, Math.ceil(lastDab.distanceTo(h) / (r * .5))); for (let i = 1; i < n; i++) G.p.dab(V().lerpVectors(lastDab, h, i / n), r, G.color); } G.p.dab(h, r, G.color); lastDab = h; if (Math.random() < .3) sfx.dab(); return true; }
function panel(p) { G.panel = p; $('paint').hidden = p !== 'paint'; $('poses').hidden = p !== 'pose'; $('hud').classList.toggle('painting', !!p); shift = p ? 1 : 0; view(); if (p === 'paint') { P.dist = Math.min(P.dist, 1.9); tool('pick'); } else if (G.p) P.dist = W < H ? 2.7 : 3; ui(); }

// ---------- touch, mouse, keys
const ptr = new Map(); let pinch = 0;
canvas.addEventListener('pointerdown', e => {
  audio(); if (G.phase === 'menu') return; try { canvas.setPointerCapture(e.pointerId); } catch { }
  const q = { x: e.clientX, y: e.clientY, act: 'look' }; ptr.set(e.pointerId, q); if (ptr.size === 2) { for (const o of ptr.values()) o.act = 'pinch'; pinch = 0; $('loupe').hidden = true; return; }
  if (G.panel === 'pose') return panel(null);
  if (G.panel === 'paint' && ptr.size === 1) { if (G.tool === 'pick') { q.act = 'pick'; loupe(q); } else if (e.button === 0 && stroke(q.x, q.y, true)) q.act = 'paint'; }
});
function loupe(q) { const c = pickAt(q.x, q.y); setColor(c, true); const l = $('loupe'); l.hidden = false; l.style.left = q.x + 'px'; l.style.top = q.y + 'px'; l.style.background = hex(c); }
canvas.addEventListener('pointermove', e => {
  const q = ptr.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
  if (q.act === 'pinch') { const [a, b] = [...ptr.values()]; if (!b) return; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) P.dist = clamp(P.dist * pinch / d, .8, 5); pinch = d; return; }
  if (q.act === 'pick') return loupe(q); if (q.act === 'paint') return void stroke(q.x, q.y);
  const k = first() ? .0052 : .0065; P.yaw -= dx * k; P.pitch = clamp(P.pitch + (first() ? -1 : 1) * dy * k, first() ? -1.2 : -.35, 1.35);
});
const up = e => { const q = ptr.get(e.pointerId); if (!q) return; ptr.delete(e.pointerId); if (q.act === 'pick') { $('loupe').hidden = true; if (G.phase === 'prep' || G.phase === 'hunt') { remember(); sfx.pick(); tool('brush'); say('Now rub it onto your figure. Drag beside it to turn.', 4); } } lastDab = null; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', e => { P.dist = clamp(P.dist * (1 + e.deltaY * .001), .8, 5); }, { passive: true }); canvas.addEventListener('contextmenu', e => e.preventDefault());
const st = $('stick'); let sid = null;
const joyTo = e => { const b = st.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1, L = Math.max(1, Math.hypot(x, y)); joy.x = x / L; joy.y = -y / L; st.firstElementChild.style.transform = `translate(${joy.x * 36}px,${-joy.y * 36}px)`; };
st.addEventListener('pointerdown', e => { audio(); sid = e.pointerId; try { st.setPointerCapture(sid); } catch { } joyTo(e); }); st.addEventListener('pointermove', e => e.pointerId === sid && joyTo(e));
const joyEnd = () => { sid = null; joy.x = joy.y = 0; st.firstElementChild.style.transform = ''; }; st.addEventListener('pointerup', joyEnd); st.addEventListener('pointercancel', joyEnd);
addEventListener('keydown', e => { if (G.phase === 'menu' || e.target.matches?.('input,select')) return; if (!e.repeat) { if (e.code === 'KeyF') first() ? sprayNow() : $('aPaint').click(); if (e.code === 'KeyE') $('aCling').click(); if (e.code === 'KeyR') $('aPose').click(); if (e.code === 'KeyQ') $('aWhistle').click(); if (e.code === 'KeyZ') $('undo').click(); if (e.code === 'Space') { e.preventDefault(); jump(); } } keys[e.code] = true; }); addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
for (const t of ['gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) AC?.suspend(); else AC?.resume(); });
const first = () => !!G.me && (G.phase === 'hunt' || G.phase === 'wait' || G.phase === 'over');
function jump() { const b = first() ? G.me : G.p; if (!b || G.phase === 'pass' || G.phase === 'over' || G.phase === 'wait') return; if (b.stuck) return cling(); if (!b.air) { b.vy = first() ? 4.6 : 5.6; tone(260, 520, .12, 'sine', .15); } }

$('aJump').onclick = jump; $('aCling').onclick = () => $('aCling').hidden || cling(); $('aWhistle').onclick = () => $('aWhistle').hidden || whistle(); $('aSpray').onclick = sprayNow; $('aGo').onclick = startHunt;
$('aPaint').onclick = () => { if (G.p && !first() && !G.p.out) panel(G.panel === 'paint' ? null : 'paint'); }; $('aPose').onclick = () => { if (G.p && !first() && !G.p.out) panel(G.panel === 'pose' ? null : 'pose'); }; $('done').onclick = () => panel(null);
$('tBrush').onclick = () => tool('brush'); $('tPick').onclick = () => tool('pick'); $('undo').onclick = () => G.p?.back() || say('Nothing to undo.', 2); $('fill').onclick = () => { G.p.snap(); G.p.fill(G.color); remember(); };
$('dark').onclick = () => setColor(G.color.map(v => v * .92)); $('light').onclick = () => setColor(G.color.map(v => v + (255 - v) * .09)); $('cin').oninput = e => { setColor(unhex(e.target.value)); tool('brush'); };
$('quit').onclick = toMenu; $('mute').onclick = () => { soundOn = !soundOn; store.set('sound', soundOn); if (master) master.gain.value = soundOn ? .5 : 0; $('mute').style.opacity = soundOn ? 1 : .5; }; $('mute').style.opacity = soundOn ? 1 : .5;
$('poses').replaceChildren(...Object.keys(POSES).map(n => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { G.p.setPose(n); sfx.pick(); ui(); }; b.dataset.p = n; return b; }));

function ui() {
  if (G.phase === 'menu') return; const f = first(), prep = G.phase === 'prep', alive = G.p && !G.p.out && !f, act = prep || G.phase === 'hunt';
  $('aGo').hidden = !prep; $('aPaint').hidden = $('aPose').hidden = $('aCling').hidden = !alive || !act; $('aWhistle').hidden = !alive || G.phase !== 'hunt'; $('aSpray').hidden = !f || G.phase !== 'hunt'; $('aJump').hidden = !act; $('aJump').className = f ? 'wide' : ''; $('acts').hidden = $('stick').hidden = !!G.panel || !act; $('cross').hidden = !f || G.phase !== 'hunt';
  $('aCling').textContent = G.p?.stuck ? 'Let go' : 'Cling'; for (const b of $('poses').children) b.setAttribute('aria-pressed', b.dataset.p === G.p?.pose);
  $('meter').hidden = G.phase === 'wait' || G.phase === 'over'; $('dots').hidden = G.phase !== 'hunt'; $('dots').replaceChildren(...G.figs.map(x => { const i = document.createElement('i'); if (x.out) i.className = 'x'; return i; }));
}
function meter(l, v, t, c) { $('mlabel').textContent = l; $('mfill').style.width = v * 100 + '%'; $('mfill').style.background = c; $('mval').textContent = t; }

// ---------- menu
const MODES = { hide: ['Hide', 'The Cleaner hunts you'], seek: ['Hunt', 'Find five Blanks'], pass: ['Pass & play', 'A friend hunts you'] };
function menu() {
  const btn = (k, sel, html, fn) => { const b = document.createElement('button'); b.innerHTML = html; b.setAttribute('aria-pressed', sel); b.dataset.k = k; b.onclick = fn; return b; };
  $('modes').replaceChildren(...Object.entries(MODES).map(([k, [n, s]]) => btn(k, k === mode, `${n}<small>${s}</small>`, () => { mode = k; menu(); })));
  $('mapsel').replaceChildren(...Object.entries(MAPS).map(([k, m]) => btn(k, k === map, m.name, () => { map = k; menu(); diorama(); })));
  const b = store.get('best.' + map, 0); $('best').textContent = b ? `Best hide here: ${b}` : MAPS[map].blurb;
}
function diorama() { // the menu picture: a few Blanks mid-paint, with the Cleaner behind them
  clearFigs(); loadMap(map); G = { phase: 'menu', figs: [], jobs: [], panel: null }; shift = 0; view(); addBots(4, []);
  const c = world.def.cam, d = V(c[3] - c[0], 0, c[5] - c[2]).normalize(), s = V(-d.z, 0, d.x), put = (f, a, b) => { f.pos.set(c[0], 0, c[2]).addScaledVector(d, a).addScaledVector(s, b); f.yaw = Math.atan2(c[0] - f.pos.x, c[2] - f.pos.z); f.animate(1, true); };
  [['Teapot', 3.3, -.85, 0], ['Star', 3.6, .1, 300], ['Stand', 3.2, .92, 70]].forEach(([p, a, b, n]) => { const f = newFig(); f.setPose(p, true); put(f, a, b); G.figs.push(f); if (n) G.jobs.push([f, null, n]); });
  G.cleaner = makeCleaner(); scene.add(G.cleaner.root); put(G.cleaner, 5, -.75);
}
function toMenu() { nozzle.visible = false; $('hud').hidden = $('cover').hidden = true; $('cross').hidden = true; $('menu').hidden = false; diorama(); menu(); }
$('play').onclick = begin;

// ---------- frame
function work(ms) { const end = performance.now() + ms; while (G.jobs?.length && performance.now() < end) { const j = G.jobs[0]; j[1] ||= painter(j[0], j[2] || (G.phase === 'menu' ? 300 : LEVEL[G.L].bot)); if (j[1].next().done) G.jobs.shift(); else if (ms < 1e8) G.jobs.push(G.jobs.shift()); } }
function placeCam(dt) {
  if (G.phase === 'menu') { const c = world.def.cam, a = performance.now() / 9000; const d = V(c[3] - c[0], 0, c[5] - c[2]).normalize(), k = Math.sin(a) * .35; cam.position.set(c[0] - d.z * k, 1.15, c[2] + d.x * k); cam.lookAt(c[0] + d.x * 2.4, .72, c[2] + d.z * 2.4); return; }
  if (first()) { cam.position.copy(G.me.pos); cam.position.y += 1.5; cam.rotation.set(P.pitch, P.yaw, 0, 'YXZ'); return; }
  if (!G.p) return; const t = G.p.center(V()); t.y += .06; const d = V(Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), Math.cos(P.yaw) * Math.cos(P.pitch));
  let L = Math.max(.35, world.ray(t, d, P.dist + .2) - .2); const S = world.def.size; if (d.y < 0) L = Math.min(L, (t.y - .08) / -d.y); G.cl = L < (G.cl ?? L) ? L : lerp(G.cl ?? L, L, 1 - Math.exp(-dt * 8)); cam.position.copy(t).addScaledVector(d, G.cl); cam.rotation.order = 'XYZ'; cam.lookAt(t);
}
let last = performance.now(), slow = 0;
function step(dt) {
  G.cd = Math.max(0, (G.cd || 0) - dt); G.probe = Math.max(0, (G.probe || 0) - dt); if (G.tipT > 0 && (G.tipT -= dt) <= 0) $('tip').textContent = '';
  if (['prep', 'wait', 'hunt'].includes(G.phase)) {
    G.t -= dt; $('time').textContent = mmss(Math.max(0, G.t)); $('phase').textContent = { prep: 'to paint', wait: 'eyes shut', hunt: first() ? 'to find them' : 'to survive' }[G.phase]; $('clock').className = G.t < 15 && G.phase !== 'wait' ? 'hot' : '';
    if (G.phase === 'prep' && (G.next -= dt) <= 0 && !ptr.size) { G.next = .8; G.camo = blend(G.p, cam.position.clone()); }
    if (G.phase === 'prep') meter('Blend', G.camo, Math.round(G.camo * 100) + '%', G.camo > .75 ? '#1f9d63' : '#2947e8');
    if (G.phase === 'hunt') {
      if (!first()) { if (!G.p.out) moveHider(dt); cleaner(dt); meter(G.seen ? 'Looking at you' : 'Suspicion', G.sus, '', G.sus > .6 ? '#ff4b33' : '#f0a000'); if (G.t <= 0 && G.phase === 'hunt') endHide(true); }
      else {
        const m = drive(G.me, dt, 3.6, .3, 1.5); if (m && !G.me.air) { G.me.w = (G.me.w || 0) + dt * 2.3; if (G.me.w > 1) { G.me.w = 0; sfx.step(.2); } nozzle.position.y = -.2 + Math.sin(G.me.w * 6.28) * .008; } meter('Water', G.tank / (G.start * 2 + [8, 5, 3][G.L]), G.tank, '#2b9fe8');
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
  if (G.phase === 'wait') { $('cover').hidden = false; if ($('ct').textContent !== 'Eyes shut') cover('Eyes shut', 'Five Blanks are painting themselves into the room. They whistle now and then, so listen.', [], []); $('cover').className = 'solid'; } else if ($('ct').textContent === 'Eyes shut') { $('cover').hidden = true; $('ct').textContent = ''; }
  R3.render(scene, cam); music();
  if (raw > .034 && raw < .2) { if (++slow > 90 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; size(); } } else slow = Math.max(0, slow - 1);
}
size(); toMenu(); requestAnimationFrame(frame);
