// Four original maps, built from boxes, cylinders and pictures drawn in code.
const TAU = Math.PI * 2;
const TEX = {};
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pickOf = a => a[Math.floor(rnd() * a.length)];
function tex(name, w, h, draw) { TEX[name] = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); seed = [...name].reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 7) >>> 1 || 5; draw(g, w, h); return c; }; }
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const O = (g, c, x, y, r, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, TAU); g.fill(); };
const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); };
const T = (g, s, x, y, px, c, f = '900 {}px "Arial Black",Impact,sans-serif', al = 'center') => { g.font = f.replace('{}', px); g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const speck = (g, w, h, n, cs, a = .15) => { g.globalAlpha = a; for (let i = 0; i < n; i++) R(g, pickOf(cs), rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); g.globalAlpha = 1; };

// ---- surfaces that tile
tex('parquet', 256, 256, (g, w) => { const cs = ['#b67a45', '#a96d3b', '#c0854e', '#9f6536']; for (let y = 0; y < 8; y++) for (let x = 0; x < 2; x++) { const o = y % 2 * 64; const X = (x * 128 + o); for (const q of [X, X - 256]) { R(g, pickOf(cs), q, y * 32, 128, 32); R(g, '#7e4d27', q, y * 32, 1.5, 32); } R(g, '#7e4d27', 0, y * 32, w, 1.5); } });
tex('marble', 256, 256, (g, w) => { R(g, '#efe9df', 0, 0, w, w); R(g, '#2f3b46', 0, 0, 128, 128); R(g, '#2f3b46', 128, 128, 128, 128); g.globalAlpha = .25; for (let i = 0; i < 14; i++) { let x = rnd() * w, y = rnd() * w; const p = [x, y]; for (let k = 0; k < 5; k++) p.push(x += rnd() * 40 - 10, y += rnd() * 40 - 20); line(g, i % 2 ? '#fff' : '#8a8f94', 1.3, ...p); } g.globalAlpha = 1; });
tex('damask', 256, 256, (g, w) => { R(g, '#9c1f35', 0, 0, w, w); for (const [x, y] of [[64, 64], [192, 192]]) { for (const s of [1, -1]) { O(g, '#7d152a', x + s * 26, y, 15, 34); O(g, '#9c1f35', x + s * 31, y, 9, 25); } O(g, '#7d152a', x, y - 30, 14, 22); O(g, '#7d152a', x, y + 34, 9, 16); O(g, '#c2405a', x, y, 7, 14); } });
tex('teal', 256, 256, (g, w) => { R(g, '#1f7a7c', 0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.strokeStyle = '#2d9694'; g.lineWidth = 3; for (const r of [30, 20, 10]) { g.beginPath(); g.arc(i * 64 + 32 + (0), j * 64 + 64, r, Math.PI, TAU); g.stroke(); } } });
tex('mustard', 128, 128, (g, w) => { R(g, '#e3a92c', 0, 0, w, w); R(g, '#f0c04e', 0, 0, 32, w); R(g, '#f0c04e', 64, 0, 32, w); R(g, '#c98c17', 32, 0, 2, w); R(g, '#c98c17', 96, 0, 2, w); });
tex('plaster', 128, 128, (g, w) => { R(g, '#ece9e4', 0, 0, w, w); speck(g, w, w, 160, ['#d5d0c8', '#fff'], .35); });
tex('brick', 256, 256, (g, w) => { R(g, '#c9b6a4', 0, 0, w, w); const cs = ['#a8432f', '#b65039', '#983a28', '#bd5c42']; for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) R(g, x === -1 || x === 3 ? cs[y % 4] : pickOf(cs), x * 64 + (y % 2 ? 32 : 0) + 2, y * 32 + 2, 60, 28); });
tex('bluebrick', 256, 256, (g, w) => { R(g, '#23344f', 0, 0, w, w); const cs = ['#3c5f8f', '#456a9c', '#355682']; for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) R(g, x === -1 || x === 3 ? cs[y % 3] : pickOf(cs), x * 64 + (y % 2 ? 32 : 0) + 2, y * 32 + 2, 60, 28); });
tex('asphalt', 256, 256, (g, w) => { R(g, '#4a4c57', 0, 0, w, w); speck(g, w, w, 900, ['#6a6c78', '#33353f', '#7c7e88'], .5); });
tex('paving', 256, 256, (g, w) => { R(g, '#8d8478', 0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) R(g, pickOf(['#c9beac', '#bfb3a0', '#d2c8b8', '#b8ab98']), x * 64 + 1.5, y * 64 + 1.5, 61, 61); speck(g, w, w, 250, ['#8f8472', '#fff'], .3); });
tex('sub', 256, 128, (g, w, h) => { R(g, '#b9c4c0', 0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = -1; x < 4; x++) { R(g, x < 0 || x > 2 ? '#f3f3ea' : pickOf(['#f3f3ea', '#ecece0', '#f8f8f2']), x * 64 + (y % 2 ? 32 : 0) + 1.5, y * 32 + 1.5, 61, 29); } });
tex('mosaic', 256, 256, (g, w) => { R(g, '#e8dfc8', 0, 0, w, w); const n = 16, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.abs(x % 8 - 3.5) + Math.abs(y % 8 - 3.5); R(g, d < 2 ? '#f2b632' : d < 4 ? '#e2533b' : d < 6 ? '#1f6f8b' : '#173f5f', x * s + 1, y * s + 1, s - 2, s - 2); } });
tex('platform', 256, 256, (g, w) => { R(g, '#5d646e', 0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) R(g, (x + y) % 2 ? '#a9adb0' : '#979ca1', x * 64 + 1, y * 64 + 1, 62, 62); speck(g, w, w, 700, ['#6b7078', '#d9dcdd'], .45); });
tex('tactile', 128, 128, (g, w) => { R(g, '#f0b91f', 0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { O(g, '#c8930c', x * 32 + 17, y * 32 + 18, 10); O(g, '#ffd24a', x * 32 + 16, y * 32 + 15, 9); } });
tex('ballast', 256, 256, (g, w) => { R(g, '#3a3633', 0, 0, w, w); for (let i = 0; i < 420; i++) O(g, pickOf(['#57504a', '#6a625b', '#45403c', '#7a7068']), rnd() * w, rnd() * w, 4 + rnd() * 6, 3 + rnd() * 5); });
tex('dots', 256, 256, (g, w) => { R(g, '#8fd3e8', 0, 0, w, w); const cs = ['#ff6b5e', '#ffd84d', '#fff', '#4b7bec']; let k = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) O(g, cs[(k++ + y) % 4], x * 64 + (y % 2 ? 48 : 16), y * 64 + 32, 15); });
tex('candy', 128, 128, (g, w) => { for (let i = 0; i < 4; i++) R(g, i % 2 ? '#fff1f3' : '#ff8fa8', i * 32, 0, 32, w); });
tex('stars', 256, 256, (g, w) => { R(g, '#3b3f92', 0, 0, w, w); for (let i = 0; i < 9; i++) { const x = (i % 3) * 85 + 42, y = (i / 3 | 0) * 85 + 42, r = 20, p = []; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - TAU / 4, q = k % 2 ? r * .45 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } poly(g, i % 2 ? '#ffd84d' : '#a8b1ff', ...p); } });
tex('foam', 256, 256, (g, w) => { const cs = ['#ff7f6b', '#ffd166', '#5cc8a8', '#5a9bea']; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { R(g, cs[y * 2 + x], x * 128, y * 128, 128, 128); } for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { O(g, cs[y * 2 + x], x * 128 + 128, y * 128 + 64, 15); O(g, cs[y * 2 + x], x * 128 + 64, y * 128 + 128, 15); if (x) O(g, cs[y * 2 + x], 0, y * 128 + 64, 15); if (y) O(g, cs[y * 2 + x], x * 128 + 64, 0, 15); } });
tex('planks', 256, 256, (g, w) => { for (let i = 0; i < 4; i++) { R(g, ['#d9a566', '#cf9857', '#e0b076', '#c98f4e'][i], 0, i * 64, w, 64); for (let k = 0; k < 5; k++) { g.globalAlpha = .3; line(g, '#a87334', 1.5, 0, i * 64 + 8 + k * 11, 128, i * 64 + 8 + k * 11 + (k % 2 ? 4 : -4), 256, i * 64 + 8 + k * 11); g.globalAlpha = 1; } R(g, '#8c5a26', 0, i * 64, w, 2); } });
tex('leaves', 256, 256, (g, w) => { R(g, '#1f5a35', 0, 0, w, w); for (let i = 0; i < 260; i++) { g.save(); g.translate(rnd() * w, rnd() * w); g.rotate(rnd() * TAU); O(g, pickOf(['#2f8048', '#3f9a58', '#246b3c', '#5bb36a']), 0, 0, 14, 6); g.restore(); } });
tex('metal', 128, 128, (g, w) => { R(g, '#3f8f6d', 0, 0, w, w); for (let i = 0; i < 8; i++) { R(g, '#4fa27e', i * 16, 0, 5, w); R(g, '#2f7356', i * 16 + 12, 0, 3, w); } });
tex('crate', 128, 128, (g, w) => { R(g, '#c78d4a', 0, 0, w, w); for (let i = 1; i < 4; i++) R(g, '#93602a', 0, i * 32, w, 3); line(g, '#a96f33', 14, 10, 10, 118, 118); g.strokeStyle = '#a96f33'; g.lineWidth = 16; g.strokeRect(6, 6, 116, 116); });

// ---- paintings
tex('art1', 384, 256, (g, w, h) => { R(g, '#f3e6c8', 0, 0, w, h); const b = [['#e4572e', 0, 0, 120, 90], ['#17bebb', 130, 0, 90, 150], ['#ffc914', 230, 0, 154, 70], ['#2e282a', 0, 100, 60, 156], ['#76b041', 70, 160, 150, 96], ['#e4572e', 300, 80, 84, 100], ['#3b5ba9', 230, 80, 60, 176], ['#f29ca3', 300, 190, 84, 66]]; for (const [c, ...r] of b) R(g, c, ...r); });
tex('art2', 256, 320, (g, w, h) => { R(g, '#142850', 0, 0, w, h); for (let i = 0; i < 9; i++) O(g, ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'][i % 5], w / 2, h / 2, 118 - i * 13, 145 - i * 16); });
tex('art3', 448, 256, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#f7b267'); s.addColorStop(.6, '#f25c54'); R(g, '#fff', 0, 0, w, h); R(g, s, 0, 0, w, h); O(g, '#ffe8a3', 310, 110, 38); poly(g, '#7a306c', 0, 180, 90, 90, 170, 160, 260, 100, 370, 180, 448, 130, 448, 256, 0, 256); poly(g, '#3d1e58', 0, 220, 120, 160, 230, 215, 330, 165, 448, 215, 448, 256, 0, 256); R(g, '#1f1140', 0, 236, w, 20); });
tex('art4', 256, 256, (g, w) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { R(g, (x + y) % 2 ? '#111' : '#fafafa', x * 32, y * 32, 32, 32); O(g, (x + y) % 2 ? '#fafafa' : '#111', x * 32 + 16, y * 32 + 16, 3 + 10 * Math.abs(Math.sin((x + y) * .45))); } });
tex('art5', 256, 320, (g, w, h) => { R(g, '#d9704a', 0, 0, w, h); O(g, '#2c4a3b', 128, 330, 110, 100); O(g, '#f2d0a9', 128, 150, 62, 84); O(g, '#3a2218', 128, 88, 70, 42); R(g, '#3a2218', 60, 90, 18, 90); R(g, '#3a2218', 180, 90, 18, 90); O(g, '#3a2218', 104, 146, 7); O(g, '#3a2218', 152, 146, 7); line(g, '#b5654a', 5, 128, 150, 122, 176, 132, 178); line(g, '#a32c2c', 6, 108, 204, 128, 210, 148, 202); O(g, '#f6bd3b', 128, 250, 10); });
tex('art6', 384, 256, (g, w, h) => { R(g, '#0d1b3e', 0, 0, w, h); for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h * .7; g.strokeStyle = pickOf(['#3f6fc4', '#5fa8d3', '#f6d55c', '#274690']); g.lineWidth = 4; g.beginPath(); g.arc(x, y, 8 + rnd() * 26, rnd() * 6, rnd() * 6 + 2); g.stroke(); } for (let i = 0; i < 12; i++) { const X = i * 34, H = 40 + rnd() * 50; R(g, '#10131f', X, h - H, 30, H); for (let k = 0; k < 4; k++) R(g, '#f6d55c', X + 5 + (k % 2) * 12, h - H + 8 + (k / 2 | 0) * 16, 7, 9); } });
tex('art7', 256, 256, (g, w) => { for (let i = 16; i > 0; i--) { g.save(); g.translate(128, 128); g.rotate(i * .12); R(g, i % 2 ? '#ff4d6d' : '#fff0f3', -i * 12, -i * 12, i * 24, i * 24); g.restore(); } });
tex('art8', 384, 256, (g, w, h) => { R(g, '#fbf3e4', 0, 0, w, h); for (let i = 0; i < 46; i++) { let x = rnd() * w, y = rnd() * h; const p = [x, y]; for (let k = 0; k < 6; k++) p.push(x += rnd() * 90 - 45, y += rnd() * 70 - 35); line(g, pickOf(['#e63946', '#1d3557', '#f4a261', '#2a9d8f', '#111']), 2 + rnd() * 9, ...p); } });
tex('art9', 256, 320, (g, w, h) => { R(g, '#cfe8dc', 0, 0, w, h); R(g, '#8b5e3c', 0, 240, w, 80); poly(g, '#2b6cb0', 90, 160, 166, 160, 182, 262, 74, 262); for (const [x, y, c] of [[80, 90, '#e63946'], [128, 60, '#ffb703'], [176, 96, '#f28482'], [108, 122, '#ffb703'], [152, 126, '#e63946']]) { line(g, '#386641', 6, 128, 164, x, y); for (let k = 0; k < 6; k++) O(g, c, x + Math.cos(k) * 15, y + Math.sin(k) * 15, 11); O(g, '#6b2d0e', x, y, 8); } });
tex('art10', 448, 256, (g, w, h) => { for (let i = 0; i < 14; i++) R(g, ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51', '#f1faee', '#457b9d'][i % 7], i * 32, 0, 32, h); });
tex('art11', 384, 384, (g, w) => { R(g, '#f6bd60', 0, 0, w, w); const cs = ['#84a59d', '#f28482', '#f7ede2', '#3d405b', '#f5cac3']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 96, Y = y * 96; R(g, pickOf(cs), X, Y, 96, 96); g.fillStyle = pickOf(cs); g.beginPath(); const q = rnd() * 4 | 0; g.moveTo(X + (q % 2) * 96, Y + (q > 1) * 96); g.arc(X + (q % 2) * 96, Y + (q > 1) * 96, 96, [0, 1, 3, 2][q] * TAU / 4, ([0, 1, 3, 2][q] + 1) * TAU / 4); g.fill(); } });

// ---- street and station graphics
const windows = (base, lit, frame) => (g, w, h) => { R(g, base, 0, 0, w, h); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const X = x * 85 + 16, Y = y * 85 + 14; R(g, frame, X - 5, Y - 5, 64, 66); R(g, rnd() < .55 ? lit : '#27365a', X, Y, 54, 56); R(g, frame, X + 25, Y, 4, 56); R(g, frame, X, Y + 26, 54, 4); R(g, frame, X - 9, Y + 60, 72, 7); } };
tex('win1', 256, 256, windows('#d98b5f', '#ffe08a', '#7a3d25')); tex('win2', 256, 256, windows('#5d8aa8', '#ffd98a', '#e7eef2')); tex('win3', 256, 256, windows('#e8c7a0', '#fff0b8', '#3f6b5c'));
const shop = (name, bg, sign, ink, inside) => tex(name, 512, 320, (g, w, h) => { R(g, bg, 0, 0, w, h); R(g, sign, 0, 0, w, 74); T(g, inside.t, w / 2, 39, 46, ink); R(g, '#1c2440', 22, 92, 300, 180); R(g, inside.glow, 30, 100, 284, 164); inside.draw(g); R(g, '#1c2440', 350, 92, 130, 228); R(g, inside.door, 360, 102, 110, 218); R(g, inside.glow, 374, 116, 82, 100); O(g, '#ffd84d', 460, 238, 6); });
shop('ramen', '#b3262d', '#fff3da', '#b3262d', { t: 'NOODLE OWL', glow: '#ffc96b', door: '#6b1a1f', draw(g) { for (let i = 0; i < 4; i++) { O(g, '#fff', 66 + i * 70, 200, 28, 9); poly(g, '#e2533b', 38 + i * 70, 202, 94 + i * 70, 202, 82 + i * 70, 232, 50 + i * 70, 232); line(g, '#fff', 4, 60 + i * 70, 184, 66 + i * 70, 168, 60 + i * 70, 152); } R(g, '#8a4b20', 30, 234, 284, 30); } });
shop('books', '#2c5e4a', '#143b2d', '#ffe9b0', { t: 'PAGE & PINE', glow: '#ffe3a1', door: '#1b4636', draw(g) { const cs = ['#e4572e', '#17bebb', '#ffc914', '#3b5ba9', '#8e44ad', '#f3e6c8']; for (let r = 0; r < 3; r++) { let x = 36; while (x < 300) { const b = 9 + rnd() * 14, H = 30 + rnd() * 16; R(g, pickOf(cs), x, 148 + r * 54 - H, b, H); x += b + 1; } R(g, '#7a4a22', 30, 148 + r * 54, 284, 6); } } });
shop('laundry', '#f2f4f6', '#2b7fff', '#fff', { t: 'SUDS CITY', glow: '#cfeaff', door: '#2b7fff', draw(g) { for (let i = 0; i < 4; i++) { R(g, '#fff', 38 + i * 70, 150, 60, 112); O(g, '#8a99a8', 68 + i * 70, 206, 25); O(g, ['#ff6b5e', '#ffd84d', '#5cc8a8', '#b48cff'][i], 68 + i * 70, 206, 18); R(g, '#2b7fff', 44 + i * 70, 158, 26, 8); } } });
tex('mural', 1024, 320, (g, w, h) => { R(g, '#ff7f51', 0, 0, w, h); for (let i = 0; i < 9; i++) O(g, ['#ffd166', '#06d6a0', '#118ab2', '#ef476f'][i % 4], i * 128, 330, 130 - i % 3 * 20); poly(g, '#073b4c', 90, 320, 180, 120, 230, 60, 330, 60, 370, 130, 440, 150, 450, 190, 380, 200, 330, 320); O(g, '#fff', 320, 108, 15); O(g, '#073b4c', 324, 108, 7); for (let i = 0; i < 6; i++) line(g, ['#ef476f', '#ffd166', '#06d6a0', '#fff', '#118ab2', '#b48cff'][i], 18, 440, 170 + i * 4, 560, 90 + i * 22, 700, 190 + i * 14, 840, 70 + i * 26, 1024, 130 + i * 22); T(g, 'LOOK TWICE', 720, 262, 74, '#fff'); });
tex('graffiti', 640, 320, (g, w, h) => { R(g, '#6d6875', 0, 0, w, h); for (let i = 0; i < 26; i++) { g.globalAlpha = .8; O(g, pickOf(['#ff4d6d', '#ffb703', '#3a86ff', '#80ed99', '#c77dff']), rnd() * w, rnd() * h, 24 + rnd() * 60, 20 + rnd() * 40); } g.globalAlpha = 1; g.lineWidth = 16; g.strokeStyle = '#111'; g.font = '900 150px "Arial Black",Impact,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeText('BLEND', w / 2, 210); T(g, 'BLEND', w / 2, 210 - 53 * 0, 150, '#fff'); });
tex('vending', 160, 320, (g, w, h) => { R(g, '#e63950', 0, 0, w, h); R(g, '#fff', 12, 14, 136, 180); for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { R(g, pickOf(['#3a86ff', '#ffbe0b', '#06d6a0', '#fb5607', '#8338ec']), 19 + x * 26, 22 + y * 44, 18, 32); R(g, '#e8edf2', 19 + x * 26, 22 + y * 44, 18, 6); } R(g, '#241a2e', 20, 240, 120, 50); T(g, 'FIZZ', 80, 217, 30, '#fff'); });
tex('bus', 1024, 300, (g, w, h) => { R(g, '#ffb703', 0, 0, w, h); R(g, '#e85d04', 0, 190, w, 36); R(g, '#22304a', 0, 34, w, 120); for (let i = 0; i < 8; i++) { R(g, '#a9d6e5', i * 128 + 8, 42, 112, 104); poly(g, '#cfeaf3', i * 128 + 20, 146, i * 128 + 60, 42, i * 128 + 84, 42, i * 128 + 44, 146); } T(g, '27  HARBOUR LOOP', 512, 255, 42, '#22304a'); });
tex('taxi', 512, 200, (g, w, h) => { R(g, '#3bb273', 0, 0, w, h); R(g, '#fff', 0, 92, w, 26); for (let i = 0; i < 32; i++) R(g, '#1c2b24', i * 16, 92 + (i % 2) * 13, 16, 13); R(g, '#2f9862', 170, 0, 4, h); R(g, '#2f9862', 340, 0, 4, h); T(g, 'HOP CAB', 256, 50, 40, '#fff'); });
tex('zebra', 256, 128, (g, w, h) => { R(g, '#4a4c57', 0, 0, w, h); for (let i = 0; i < 4; i++) R(g, '#f3f1e8', i * 64 + 8, 0, 36, h); speck(g, w, h, 160, ['#4a4c57', '#fff'], .4); });
const poster = (n, bg, fn) => tex(n, 256, 360, (g, w, h) => { R(g, bg, 0, 0, w, h); fn(g, w, h); });
poster('po1', '#ffd84d', g => { O(g, '#ff4b33', 128, 150, 90); O(g, '#ffd84d', 158, 130, 76); T(g, 'MOON', 128, 285, 56, '#22223b'); T(g, 'CIRCUS', 128, 328, 40, '#22223b'); });
poster('po2', '#1a936f', g => { for (let i = 0; i < 5; i++) poly(g, i % 2 ? '#f3e9d2' : '#88d498', 128, 40 + i * 34, 30 + i * 14, 240, 226 - i * 14, 240); T(g, 'GO', 128, 285, 60, '#fff'); T(g, 'OUTSIDE', 128, 330, 36, '#fff'); });
poster('po3', '#22223b', g => { for (let i = 0; i < 7; i++) line(g, ['#ff595e', '#ffca3a', '#8ac926', '#4cc9f0'][i % 4], 12, 20, 60 + i * 28, 90, 30 + i * 32, 170, 90 + i * 24, 240, 40 + i * 30); T(g, 'JAZZ', 128, 310, 72, '#fff'); });
poster('po4', '#f28482', g => { O(g, '#fff', 128, 150, 86, 60); O(g, '#3d405b', 128, 150, 42); O(g, '#fff', 142, 136, 12); T(g, 'EYES', 128, 270, 58, '#3d405b'); T(g, 'OPEN', 128, 322, 58, '#3d405b'); });
tex('train', 1024, 300, (g, w, h) => { R(g, '#dfe6ec', 0, 0, w, h); R(g, '#e2334d', 0, 196, w, 34); R(g, '#1f4e9c', 0, 230, w, 26); for (let i = 0; i < 4; i++) { const X = i * 256; R(g, '#aab6c0', X + 8, 24, 100, 276); for (const q of [14, 62]) { R(g, '#f6c443', X + q, 32, 42, 268); R(g, '#253447', X + q + 7, 48, 28, 110); } R(g, '#253447', X + 124, 48, 116, 96); R(g, '#fff0bf', X + 130, 54, 104, 84); O(g, '#3b5ba9', X + 160, 138, 18, 30); O(g, '#e76f51', X + 206, 138, 18, 26); } });
tex('ticket', 200, 320, (g, w, h) => { R(g, '#1f6f8b', 0, 0, w, h); R(g, '#0f3f52', 16, 16, 168, 40); T(g, 'TICKETS', 100, 37, 28, '#ffd84d'); R(g, '#bdeeff', 24, 74, 100, 80); for (let i = 0; i < 6; i++) R(g, ['#ff6b5e', '#ffd84d', '#5cc8a8'][i % 3], 32 + (i % 3) * 30, 84 + (i / 3 | 0) * 32, 22, 22); for (let i = 0; i < 9; i++) R(g, '#dfe6ec', 138 + (i % 3) * 16, 78 + (i / 3 | 0) * 18, 11, 12); R(g, '#0b2a36', 40, 220, 120, 46); });
tex('metro', 512, 300, (g, w, h) => { R(g, '#fbfaf4', 0, 0, w, h); line(g, '#e2334d', 12, 30, 60, 200, 60, 280, 140, 480, 140); line(g, '#1f4e9c', 12, 40, 250, 160, 250, 280, 140, 340, 60, 470, 60); line(g, '#2a9d8f', 12, 100, 20, 100, 180, 200, 260, 470, 260); line(g, '#f2b632', 12, 400, 20, 400, 280); for (const [x, y] of [[100, 60], [200, 60], [280, 140], [400, 140], [160, 250], [340, 60], [100, 180], [300, 260], [400, 260], [400, 60]]) { O(g, '#222', x, y, 12); O(g, '#fff', x, y, 7); } });
tex('station', 512, 96, (g, w, h) => { R(g, '#173f5f', 0, 0, w, h); R(g, '#f2b632', 0, 0, w, 8); R(g, '#f2b632', 0, 88, w, 8); T(g, 'LANTERN SQ', w / 2, 50, 52, '#fff'); });
tex('kiosk', 512, 200, (g, w, h) => { R(g, '#f4a261', 0, 0, w, h); for (let y = 0; y < 3; y++) { for (let i = 0; i < 12; i++) { R(g, pickOf(['#e63946', '#fff', '#457b9d', '#2a9d8f', '#ffd84d', '#6a4c93']), 10 + i * 42, 10 + y * 64, 34, 46); R(g, '#22223b', 14 + i * 42, 20 + y * 64, 26, 5); O(g, pickOf(['#ffb4a2', '#ffe066', '#a0c4ff']), 27 + i * 42, 41 + y * 64, 9); } R(g, '#9c5a24', 0, 60 + y * 64, w, 6); } });
tex('abc', 1024, 200, (g, w, h) => { [...'BLOCKYTOWN'].forEach((c, i) => { R(g, ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'][i % 5], i * 102.4, 0, 103, h); T(g, c, i * 102.4 + 51, h / 2 + 4, 104, '#fff'); }); });
for (const [i, c] of [...'ABGRSZ'].entries()) tex('blk' + c, 128, 128, g => { const col = ['#ff595e', '#2f80ed', '#22a565', '#f2994a', '#9b51e0', '#eb5fa0'][i]; R(g, col, 0, 0, 128, 128); R(g, '#fff4dd', 12, 12, 104, 104); T(g, c, 64, 69, 84, col); });
tex('road', 512, 512, (g, w) => { R(g, '#7ccf7a', 0, 0, w, w); g.strokeStyle = '#59606e'; g.lineWidth = 70; g.strokeRect(80, 80, 352, 352); line(g, '#59606e', 70, 256, 80, 256, 432); g.setLineDash([22, 18]); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(80, 80, 352, 352); g.beginPath(); g.moveTo(256, 80); g.lineTo(256, 432); g.stroke(); g.setLineDash([]); O(g, '#4aa8e0', 168, 200, 34, 24); O(g, '#2f8048', 340, 190, 24); O(g, '#2f8048', 360, 320, 20); R(g, '#e4572e', 140, 300, 50, 40); poly(g, '#7a3d25', 132, 300, 165, 270, 198, 300); });
tex('toys', 512, 320, (g, w, h) => { R(g, '#b9793c', 0, 0, w, h); for (let r = 0; r < 3; r++) { const y = 12 + r * 104; R(g, '#7a4a22', 8, y, w - 16, 90); for (let i = 0; i < 7; i++) { const x = 45 + i * 70, c = pickOf(['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b48cff', '#ff8fa8']), k = (i + r * 2) % 4; if (k === 0) { O(g, c, x, y + 58, 28); O(g, '#fff', x - 8, y + 48, 7); } else if (k === 1) { R(g, c, x - 26, y + 34, 52, 54); R(g, '#fff', x - 5, y + 34, 10, 54); R(g, '#fff', x - 26, y + 54, 52, 9); } else if (k === 2) { O(g, c, x, y + 66, 22, 24); O(g, c, x, y + 34, 18); O(g, c, x - 15, y + 20, 8); O(g, c, x + 15, y + 20, 8); O(g, '#222', x - 6, y + 32, 2.6); O(g, '#222', x + 6, y + 32, 2.6); } else { poly(g, c, x, y + 8, x + 22, y + 44, x + 22, y + 80, x - 22, y + 80, x - 22, y + 44); O(g, '#dff3ff', x, y + 48, 9); } } } });
tex('rainbow', 640, 320, (g, w, h) => { R(g, '#bfe9ff', 0, 0, w, h); ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#bfe9ff'].forEach((c, i) => O(g, c, 320, 330, 270 - i * 28)); for (const [x, y] of [[70, 280], [570, 280], [120, 70], [540, 90]]) for (const q of [-30, 0, 30]) O(g, '#fff', x + q, y - (q ? 0 : 12), 30, 26); });

const MAPS = {};
const matCache = {};
function material(name) {
  if (matCache[name]) return matCache[name];
  let map = null;
  if (name !== 'plain') { map = new THREE.CanvasTexture(TEX[name]()); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; }
  return matCache[name] = { lit: new THREE.MeshLambertMaterial({ map, vertexColors: true }), flat: new THREE.MeshBasicMaterial({ map, vertexColors: true }) };
}

class World {
  constructor(def) {
    this.def = def; this.group = new THREE.Group(); this.sol = []; this.buf = {}; this.meshes = []; seed = 42;
    def.build(this);
    for (const [k, b] of Object.entries(this.buf)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.i);
      const [name, noCast] = k.split('|'), M = material(name), m = new THREE.Mesh(g, M.lit);
      m.castShadow = !noCast; m.receiveShadow = true; m.userData = M; this.group.add(m); this.meshes.push(m);
    }
    this.buf = null; this.grid();
  }
  add(geo, name, color, uvFn, noCast) {
    const b = this.buf[name + (noCast ? '|1' : '')] ||= { p: [], n: [], u: [], c: [], i: [] }, o = b.p.length / 3, col = new THREE.Color(color || '#fff');
    const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      const p = [P.getX(i), P.getY(i), P.getZ(i)], n = [N.getX(i), N.getY(i), N.getZ(i)];
      b.p.push(...p); b.n.push(...n); b.c.push(col.r, col.g, col.b); b.u.push(...(uvFn ? uvFn(p, n) : [U.getX(i), U.getY(i)]));
    }
    for (let i = 0; i < geo.index.count; i++) b.i.push(geo.index.getX(i) + o);
  }
  hit(x, y, z, w, h, d) { this.sol.push({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2 }); }
  // box: centred on x,z, standing on y
  B(x, y, z, w, h, d, o = {}) {
    if (typeof o === 'string') o = { c: o };
    const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); const s = o.s || 1;
    this.add(g, o.m || 'plain', o.c, o.fit ? null : (p, n) => Math.abs(n[0]) > .5 ? [p[2] / s, p[1] / s] : Math.abs(n[1]) > .5 ? [p[0] / s, p[2] / s] : [p[0] / s, p[1] / s], o.noCast);
    if (o.solid !== false) this.hit(x, y, z, w, h, d); return this;
  }
  C(x, y, z, r, h, o = {}) {
    if (typeof o === 'string') o = { c: o };
    const g = new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg || 20); if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz); g.translate(x, y + h / 2, z);
    this.add(g, o.m || 'plain', o.c); if (o.solid !== false) this.hit(x, y, z, r * 1.7, h, r * 1.7); return this;
  }
  S(x, y, z, r, o = {}) {
    if (typeof o === 'string') o = { c: o };
    const g = new THREE.SphereGeometry(r, 20, 14); g.scale(1, o.sy || 1, 1); g.translate(x, y, z);
    this.add(g, o.m || 'plain', o.c); if (o.solid !== false) this.hit(x, y - r, z, r * 1.6, r * 2, r * 1.6); return this;
  }
  // picture on a wall, facing n (-z), s (+z), e (+x) or w (-x); x,z is a point on the wall face
  P(x, y, z, w, h, dir, m, frame) {
    const a = { s: 0, e: TAU / 4, n: TAU / 2, w: -TAU / 4 }[dir], nx = Math.round(Math.sin(a)), nz = Math.round(Math.cos(a));
    if (frame) { const f = .09; this.B(x + nx * .02, y - f, z + nz * .02, nx ? .04 : w + 2 * f, h + 2 * f, nx ? w + 2 * f : .04, { c: frame, solid: false }); }
    const g = new THREE.PlaneGeometry(w, h); g.rotateY(a); g.translate(x + nx * .046, y + h / 2, z + nz * .046); this.add(g, m, '#fff', null, true); return this;
  }
  floor(x, z, w, d, m, s, y = 0) { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-TAU / 4); g.translate(x, y, z); this.add(g, m, '#fff', p => [p[0] / s, p[2] / s], true); return this; }
  ceil(x, y, z, w, d, c) { const g = new THREE.PlaneGeometry(w, d); g.rotateX(TAU / 4); g.translate(x, y, z); this.add(g, 'plain', c, null, true); return this; }
  // walls with a different finish on each side; low/high are the -/+ sides
  wallX(x, z0, z1, h, lo, hi, s = 1.6) { z0 -= .03; z1 += .03; this.B(x - .1, 0, (z0 + z1) / 2, .2, h, z1 - z0, { m: lo, s }); this.B(x + .1, 0, (z0 + z1) / 2, .2, h, z1 - z0, { m: hi, s }); this.trim(x, (z0 + z1) / 2, .44, z1 - z0 + .04); return this; }
  wallZ(z, x0, x1, h, lo, hi, s = 1.6) { x0 -= .03; x1 += .03; this.B((x0 + x1) / 2, 0, z - .1, x1 - x0, h, .2, { m: lo, s }); this.B((x0 + x1) / 2, 0, z + .1, x1 - x0, h, .2, { m: hi, s }); this.trim((x0 + x1) / 2, z, x1 - x0 + .04, .44); return this; }
  trim(x, z, w, d) { if (this.def.trim) this.B(x, 0, z, w, .16, d, { c: this.def.trim, solid: false }); }
  plant(x, z, k = 1) { this.C(x, 0, z, .24 * k, .45 * k, { c: '#d96c47', r2: .32 * k }); for (let i = 0; i < 5; i++) this.S(x + Math.cos(i * 1.3) * .2 * k, (.75 + i * .13) * k, z + Math.sin(i * 1.3) * .2 * k, .3 * k, { m: 'leaves', solid: false }); }
  // is a circle of radius r at (x,z), spanning y0..y1, inside anything solid?
  blocked(x, z, y0, y1, r, skip) {
    const s = this.def.size; if (Math.abs(x) > s[0] / 2 - r || Math.abs(z) > s[1] / 2 - r) return true;
    for (const b of this.sol) { if (b === skip || b.y0 >= y1 || b.y1 <= y0) continue; const dx = x - clamp(x, b.x0, b.x1), dz = z - clamp(z, b.z0, b.z1); if (dx * dx + dz * dz < r * r) return true; }
    return false;
  }
  ground(x, z, y, r) { let g = 0; for (const b of this.sol) if (b.y1 <= y + .12 && b.y1 > g && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) g = b.y1; return g; }
  // distance along a ray to the first solid, up to max
  ray(o, d, max) {
    let best = max;
    for (const b of this.sol) {
      let t0 = 0, t1 = best;
      for (const a of ['x', 'y', 'z']) { const lo = b[a + '0'], hi = b[a + '1']; if (Math.abs(d[a]) < 1e-7) { if (o[a] < lo || o[a] > hi) { t0 = 1e9; break; } continue; } let p = (lo - o[a]) / d[a], q = (hi - o[a]) / d[a]; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) break; }
      if (t0 <= t1 && t0 < best) best = t0;
    }
    return best;
  }
  sees(a, b) { const d = new THREE.Vector3().subVectors(b, a), L = d.length(); d.divideScalar(L); return this.ray(a, d, L) >= L - .22; }
  // nearest upright face to cling to
  face(p, reach) {
    let best = null, bd = reach;
    for (const b of this.sol) {
      if (b.y1 - b.y0 < .85 || b.y0 > p.y + .5 || b.y1 < p.y + .8) continue;
      for (const [ax, sg] of [['x', 1], ['x', -1], ['z', 1], ['z', -1]]) {
        const o = ax === 'x' ? 'z' : 'x', pl = b[ax + (sg > 0 ? 1 : 0)], d = (p[ax] - pl) * sg;
        if (d < -.05 || d > bd || p[o] < b[o + 0] + .1 || p[o] > b[o + 1] - .1) continue;
        bd = d; best = { ax, sg, pl, o, lo: b[o + 0] + .12, hi: b[o + 1] - .12, y0: b.y0, y1: Math.min(b.y1 - .95, 2.3), box: b };
      }
    }
    return best;
  }
  grid() {
    const [W, D] = this.def.size; this.gw = Math.round(W * 2); this.gd = Math.round(D * 2); this.free = new Uint8Array(this.gw * this.gd);
    for (let j = 0; j < this.gd; j++) for (let i = 0; i < this.gw; i++) { const [x, z] = this.cell(j * this.gw + i); this.free[j * this.gw + i] = this.blocked(x, z, .25, 1.5, .36) ? 0 : 1; }
    const s = this.at(...this.def.start), seen = this.flood(s); this.reach = [];
    for (let i = 0; i < seen.length; i++) if (seen[i] >= 0) this.reach.push(i);
  }
  cell(k) { return [(k % this.gw + .5) / 2 - this.def.size[0] / 2, ((k / this.gw | 0) + .5) / 2 - this.def.size[1] / 2]; }
  at(x, z) {
    const W = this.def.size, ci = clamp(Math.floor((x + W[0] / 2) * 2), 0, this.gw - 1), cj = clamp(Math.floor((z + W[1] / 2) * 2), 0, this.gd - 1); let best = 0, bd = 1e9;
    for (let j = Math.max(0, cj - 5); j <= Math.min(this.gd - 1, cj + 5); j++) for (let i = Math.max(0, ci - 5); i <= Math.min(this.gw - 1, ci + 5); i++) { const d = (i - ci) ** 2 + (j - cj) ** 2; if (this.free[j * this.gw + i] && d < bd) { bd = d; best = j * this.gw + i; } }
    return best;
  }
  flood(from) {
    const prev = new Int32Array(this.free.length).fill(-1), q = [from]; prev[from] = from;
    for (let h = 0; h < q.length; h++) { const k = q[h], x = k % this.gw; for (const [n, ok] of [[k - 1, x > 0], [k + 1, x < this.gw - 1], [k - this.gw, k >= this.gw], [k + this.gw, k < prev.length - this.gw]]) if (ok && this.free[n] && prev[n] < 0) { prev[n] = k; q.push(n); } }
    return prev;
  }
  path(x0, z0, x1, z1) {
    const a = this.at(x0, z0), b = this.at(x1, z1), prev = this.flood(b); if (prev[a] < 0) return [];
    const out = []; for (let k = a; k !== b; k = prev[k]) out.push(this.cell(k)); out.push(this.cell(b));
    const short = []; let i = 0;                       // cut corners where the way is clear
    while (i < out.length - 1) { let j = Math.min(out.length - 1, i + 14); while (j > i + 1 && !this.clear(out[i], out[j])) j--; short.push(out[j]); i = j; }
    return short;
  }
  clear(a, b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .25); for (let i = 1; i < n; i++) if (this.blocked(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), .25, 1.5, .34)) return false; return true; }
  dispose() { this.group.removeFromParent(); for (const m of this.meshes) m.geometry.dispose(); }
}

MAPS.gallery = {
  name: 'Gallery After Hours', blurb: 'Four painted rooms. Climb into a frame or pose as a statue.', size: [26, 20], start: [6.5, 1.2], entry: [11.5, 8.5],
  sky: ['#1b2140', '#39406b'], amb: 2.15, hemi: ['#fff6e8', '#b98d6a', .75], sun: ['#fff1d8', 1.5, [6, 14, 4]], trim: '#3b2a24', cam: [10.6, 1.7, -.9, 5, 1.2, -8],
  build(w) {
    const H = 4;
    w.floor(-6.5, -5, 13, 10, 'marble', 2).floor(6.5, 5, 13, 10, 'marble', 2).floor(6.5, -5, 13, 10, 'parquet', 1.6).floor(-6.5, 5, 13, 10, 'parquet', 1.6).ceil(0, H, 0, 26, 20, '#d9d2c6');
    w.wallZ(-9.9, -13, 0, H, 'damask', 'damask').wallZ(-9.9, 0, 13, H, 'teal', 'teal').wallZ(9.9, -13, 0, H, 'mustard', 'mustard').wallZ(9.9, 0, 13, H, 'plaster', 'plaster');
    w.wallX(-12.9, -10, 0, H, 'damask', 'damask').wallX(-12.9, 0, 10, H, 'mustard', 'mustard').wallX(12.9, -10, 0, H, 'teal', 'teal').wallX(12.9, 0, 10, H, 'plaster', 'plaster');
    w.wallX(0, -9.7, -6.6, H, 'damask', 'teal').wallX(0, -3.6, -.2, H, 'damask', 'teal').wallX(0, .2, 3.6, H, 'mustard', 'plaster').wallX(0, 6.6, 9.7, H, 'mustard', 'plaster');
    w.wallZ(0, -12.7, -8.6, H, 'damask', 'mustard').wallZ(0, -5.6, .2, H, 'damask', 'mustard').wallZ(0, -.2, 5.6, H, 'teal', 'plaster').wallZ(0, 8.6, 12.7, H, 'teal', 'plaster');
    const gold = '#d8a63a', blk = '#22202a', wh = '#f8f5ee', wd = '#7a4a28';
    // red room
    w.P(-9, 1.0, -9.7, 2.4, 1.6, 's', 'art3', gold).P(-4.5, .5, -9.7, 2, 2.5, 's', 'art5', gold).P(-12.7, .7, -6.5, 3, 2, 'e', 'art6', gold).P(-12.7, .9, -2.6, 1.6, 2, 'e', 'art9', gold).P(-.2, .6, -1.9, 1.7, 2.1, 'w', 'art2', gold).P(-3, .9, -.2, 2.4, 1.5, 'n', 'art3', gold);
    // teal room
    w.P(3.4, .5, -9.7, 3.6, 2.4, 's', 'art1', blk).P(9, .4, -9.7, 2.6, 2.6, 's', 'art11', blk).P(12.7, .6, -6.8, 3.4, 2, 'w', 'art10', blk).P(12.7, .6, -2.6, 2, 2, 'w', 'art7', blk).P(.2, .5, -8.2, 2.2, 2.2, 'e', 'art4', blk).P(2.8, .7, -.2, 3, 2, 'n', 'art8', blk);
    // yellow room
    w.P(-9.5, .5, 9.7, 3.6, 2.2, 'n', 'art10', wh).P(-4, .5, 9.7, 2.4, 2.4, 'n', 'art7', wh).P(-12.7, .5, 3, 2.6, 2.6, 'e', 'art4', wh).P(-12.7, .5, 7.4, 2, 2.5, 'e', 'art2', wh).P(-.2, .6, 2, 2, 2, 'w', 'art11', wh).P(-2.9, .6, .2, 3, 2, 's', 'art6', wh);
    // white room
    w.P(3.6, .3, 9.7, 4.2, 2.8, 'n', 'art8', wd).P(9.2, .5, 9.7, 2, 2.5, 'n', 'art9', wd).P(12.7, .4, 3.2, 3.6, 2.4, 'w', 'art1', wd).P(.2, .6, 2, 1.8, 2.2, 'e', 'art5', wd).P(3, .7, .2, 3.4, 2, 's', 'art3', wd).P(12.7, .6, 7.6, 2, 2, 'w', 'art11', wd);
    // sculpture
    const plinth = (x, z, h = .6, c = '#f3f0ea') => w.B(x, 0, z, .9, h, .9, c);
    const statue = (x, z, h) => { plinth(x, z, h); const c = '#f4f2ee'; w.S(x, h + .48, z, .2, { c, sy: 1.3, solid: false }).S(x, h + .84, z, .17, { c, sy: 1.1, solid: false }).C(x - .08, h, z, .06, .35, { c, solid: false }).C(x + .08, h, z, .06, .35, { c, solid: false }).C(x - .22, h + .35, z, .045, .35, { c, solid: false }).C(x + .22, h + .35, z, .045, .35, { c, solid: false }); };
    statue(-9.5, -5, .5); statue(-7.3, -5, .5); statue(3.8, 6.2, .5); statue(8.4, 6.2, .5); statue(6.1, 3.6, .7); plinth(-5.1, -5, .5);
    plinth(4, -5, .5); w.S(4, 1, -5, .5, '#e4572e'); plinth(6.6, -5, .5); w.B(6.6, .5, -5, .7, .9, .7, '#ffc914'); plinth(9.2, -5, .5); w.C(9.2, .5, -5, .45, 1.1, { c: '#17bebb', r2: .02 });
    for (let i = 0; i < 5; i++) w.B(-7 + (i % 2) * .16, i * .55, 5 - (i % 3) * .1, 1.5 - i * .22, .55, 1.5 - i * .22, ['#e4572e', '#17bebb', '#ffc914', '#3b5ba9', '#f29ca3'][i]);
    for (const [x, z] of [[-9.8, -7.6], [6.5, -7.6], [-3.4, 7.2], [10.6, 5]]) { w.B(x, .38, z, 1.9, .12, .55, '#8a5530'); w.B(x - .75, 0, z, .12, .38, .5, blk); w.B(x + .75, 0, z, .12, .38, .5, blk); }
    w.plant(-12.1, -9.1); w.plant(12.1, -9.1); w.plant(-12.1, 9.1); w.plant(12.1, 9.1); w.plant(-.8, -9.1, .8); w.plant(.8, 9.1, .8);
  },
};

MAPS.downtown = {
  name: 'Downtown Dusk', blurb: 'Shopfronts, a mural, a bus and a back alley full of crates.', size: [32, 22], start: [0, 2], entry: [-14.5, 0],
  sky: ['#38246b', '#ff9a6b'], amb: 1.8, hemi: ['#ffd9c2', '#5a4a7a', 1.1], sun: ['#ffc38a', 2, [-9, 13, 7]], cam: [-12.6, 2.1, 2.6, -6.5, 1.4, -8],
  build(w) {
    w.floor(0, 0, 32, 7, 'asphalt', 3).floor(0, -7.2, 32, 7.6, 'paving', 2.4, .001).floor(0, 7.2, 32, 7.6, 'paving', 2.4, .001);
    w.B(0, 0, -3.5, 32, .1, .2, { c: '#d9d2c4', solid: false }).B(0, 0, 3.5, 32, .1, .2, { c: '#d9d2c4', solid: false }).floor(-9, 0, 3.4, 6.8, 'zebra', 1, .012).floor(12, 0, 3.4, 6.8, 'zebra', 1, .012);
    for (let i = 0; i < 7; i++) w.floor(-5.6 + i * 2.6, 0, 1.3, .16, 'plaster', 1, .012);
    const Hh = 7;
    // north side
    const row = (x, wd, m, s, z = -10.4) => { w.B(x, 0, z, wd, Hh, 1.2, { m, s }); };
    row(-12.5, 7, 'win1', 3); row(-5.5, 7, 'win2', 3); row(5, 8, 'win3', 3); row(12.5, 7, 'brick', 1.6);
    w.P(-12.5, 0, -9.8, 6, 3.4, 's', 'ramen').P(-5.5, 0, -9.8, 6, 3.4, 's', 'books').P(5, 0, -9.8, 6.4, 3.6, 's', 'laundry').P(12.4, .3, -9.8, 6.4, 2.9, 's', 'mural', '#22223b');
    const awn = (x, wd, z, a, b) => { const n = Math.round(wd / .5); for (let i = 0; i < n; i++) w.B(x - wd / 2 + (i + .5) * wd / n, 2.75, z, wd / n, .12, 1.1, { c: i % 2 ? a : b, solid: false }); };
    awn(-12.5, 6, -9.3, '#fff3da', '#d8323b'); awn(5, 6.4, -9.3, '#fff', '#2b7fff');
    // alley in the north row, between bookshop and laundry
    w.B(-.5, 0, -10.9, 3, Hh, .2, { m: 'brick', s: 1.6 }); w.P(-.5, .4, -10.8, 2.7, 2.2, 's', 'graffiti');
    w.B(-1.5, 0, -10.3, .8, .8, .8, { m: 'crate', s: .8 }).B(.4, 0, -10.2, .8, .8, .8, { m: 'crate', s: .8 });
    // south side
    const S = 10.4; row(-11.5, 9, 'bluebrick', 1.6, S); row(-3.5, 7, 'win3', 3, S); row(4.5, 9, 'brick', 1.6, S); row(12.5, 7, 'win1', 3, S);
    w.P(-11.5, .4, 9.8, 5.4, 2.7, 'n', 'graffiti').P(-3.5, 0, 9.8, 6, 3.4, 'n', 'laundry').P(12.5, 0, 9.8, 6, 3.4, 'n', 'books');
    ['po1', 'po2', 'po3', 'po4'].forEach((p, i) => w.P(1.7 + i * 1.9, .6, 9.8, 1.5, 2.1, 'n', p, '#22223b'));
    // ends of the street
    w.B(-15.9, 0, 0, .2, Hh, 22, { m: 'win2', s: 3 }).B(15.9, 0, 0, .2, Hh, 22, { m: 'win3', s: 3 });
    w.P(-15.8, .5, 0, 5.4, 2.2, 'e', 'mural').P(15.8, .5, 0, 5.4, 2.4, 'w', 'rainbow', '#fff');
    // bus, cab and delivery van
    const wheel = (x, z) => w.C(x, 0, z, .42, .3, { c: '#1d1f2a', rx: TAU / 4, solid: false });
    w.B(4.4, .4, -2.2, 7.6, 2.5, 2, '#ffb703').P(4.4, .4, -1.2, 7.6, 2.4, 's', 'bus').P(4.4, .4, -3.2, 7.6, 2.4, 'n', 'bus'); for (const x of [2, 6.8]) { wheel(x, -1.3); wheel(x, -3.1); }
    w.B(-3.6, .35, 2, 3.8, .75, 1.7, '#3bb273').B(-3.7, 1.1, 2, 2, .65, 1.5, '#26384a').P(-3.6, .35, 1.15, 3.8, .75, 'n', 'taxi').P(-3.6, .35, 2.85, 3.8, .75, 's', 'taxi'); for (const x of [-4.8, -2.4]) { wheel(x, 1.25); wheel(x, 2.75); } w.B(-3.7, 1.75, 2, .5, .2, .3, { c: '#ffd84d', solid: false });
    w.B(9.6, .4, 2.3, 3.4, 2.1, 1.8, '#f4f1ea').B(7.5, .4, 2.3, .8, 1.3, 1.7, '#f28482').P(9.6, .9, 3.2, 2.6, 1.1, 's', 'station'); wheel(8, 1.45); wheel(10.6, 1.45); wheel(8, 3.15); wheel(10.6, 3.15);
    // street things
    for (const [x, z, d] of [[-8.7, -9.2, 's'], [1.4, -9.2, 's'], [-7.4, 9.2, 'n']]) { w.B(x, 0, z, .95, 1.95, .75, '#c02b40'); w.P(x, .02, z + (d === 's' ? .375 : -.375), .93, 1.9, d, 'vending'); }
    w.B(-14.2, 0, 8.7, 2, 1.25, 1.2, { m: 'metal', s: .8 }).B(-14.2, 1.25, 8.7, 2.1, .1, 1.3, '#26493c').B(-12.2, 0, 8.9, .8, .8, .8, { m: 'crate', s: .8 }).B(-12.1, .8, 8.9, .7, .7, .7, { m: 'crate', s: .7 }).B(-11.2, 0, 8.8, .8, .8, .8, { m: 'crate', s: .8 });
    for (const [x, z] of [[-7, -4.2], [8.8, -4.2], [-7, 4.2], [6.5, 4.2]]) { w.C(x, 0, z, .09, 4.4, '#2d2a45'); w.S(x, 4.5, z, .26, { c: '#fff0b0', solid: false }); w.C(x, 0, z, .18, .35, { c: '#2d2a45', solid: false }); }
    w.C(-1.5, 0, -4.3, .2, .6, '#ff4b33'); w.S(-1.5, .66, -4.3, .2, { c: '#ff4b33', solid: false }); w.B(2.4, 0, 4.3, .7, 1.2, .6, '#2b50c8').C(2.4, 1.05, 4.3, .3, .6, { c: '#2b50c8', rx: TAU / 4, solid: false });
    w.B(-.4, 0, 7, 3, .9, 1.1, '#e2533b').B(-.4, 0, 7.4, 3, 2.1, .2, '#9c5a24').P(-.4, .95, 7.3, 2.9, 1.1, 'n', 'kiosk'); for (let i = 0; i < 6; i++) w.B(-1.65 + i * .5, 2.1, 6.9, .5, .1, 1.4, { c: i % 2 ? '#fff' : '#17bebb', solid: false });
    for (const [x, z] of [[14.3, -5.2], [-14.3, -5.2], [10.7, 7.6], [-7.2, 6.6]]) { w.B(x, 0, z, 1.3, .55, 1.3, '#a8432f'); w.S(x, 1.15, z, .75, { m: 'leaves', solid: false }); w.S(x + .3, 1.6, z, .5, { m: 'leaves', solid: false }); }
    for (const [x, z] of [[.6, .6], [1.5, 1], [2.3, .5]]) { w.B(x, 0, z, .45, .06, .45, { c: '#ff7b1c', solid: false }).C(x, .05, z, .17, .6, { c: '#ff7b1c', r2: .04 }).C(x, .25, z, .125, .13, { c: '#fff', r2: .1, solid: false }); }
  },
};

MAPS.station = {
  name: 'Lantern Square Station', blurb: 'Tiles, mosaics and a waiting train. Straight lines give you away.', size: [30, 18], start: [0, 4], entry: [13, 6],
  sky: ['#20242e', '#20242e'], amb: 2.1, hemi: ['#f3fbff', '#8d8a80', .9], sun: ['#fff6df', 1.25, [4, 14, 6]], trim: '#173f5f', cam: [-3.6, 1.9, 7.2, -7, 1.2, -2],
  build(w) {
    const H = 4;
    w.floor(0, 2.5, 30, 13, 'platform', 2.4).floor(0, -6.5, 30, 5, 'ballast', 2).ceil(0, H, 0, 30, 18, '#c3c9c4').floor(0, -3.6, 30, .7, 'tactile', .7, .01);
    w.wallZ(8.9, -15, 15, H, 'sub', 'sub', 1.4).wallZ(-8.9, -15, 15, H, 'sub', 'sub', 1.4).wallX(-14.9, -9, 9, H, 'mosaic', 'mosaic', 1.8).wallX(14.9, -9, 9, H, 'mosaic', 'mosaic', 1.8);
    w.B(0, 1.5, 8.68, 29.6, .5, .05, { m: 'mosaic', s: .5, solid: false }).B(0, 3.2, 8.68, 29.6, .3, .05, { m: 'mosaic', s: .5, solid: false });
    // train
    w.B(-2, .35, -5.6, 21, 2.9, 2.4, '#dfe6ec').P(-7.25, .35, -4.4, 10.5, 2.9, 's', 'train').P(3.25, .35, -4.4, 10.5, 2.9, 's', 'train').B(-2, 3.25, -5.6, 21, .2, 2, '#8d98a3').B(-2, 0, -5.6, 20, .35, 1.8, '#23262e');
    w.B(12, 0, -5.6, 4.6, 1.6, 1.2, { m: 'crate', s: 1 }).B(11, 1.6, -5.6, 1, 1, 1, { m: 'crate', s: 1 });
    // columns
    for (let i = 0; i < 6; i++) { const x = -12.5 + i * 5, m = i % 2; w.B(x, 0, -1.6, .9, H, .9, { m: m ? 'mosaic' : 'sub', s: m ? .9 : 1.4 }).B(x, 0, -1.6, 1.02, .2, 1.02, { c: '#173f5f', solid: false }); if (!m) w.P(x, 1.9, -1.15, .9, .5, 's', 'station'); }
    // back wall
    w.P(-12, .4, 8.7, 1.5, 2.1, 'n', 'po1', '#173f5f').P(-9.9, .4, 8.7, 1.5, 2.1, 'n', 'po3', '#173f5f').P(-6, .7, 8.7, 3.2, 1.9, 'n', 'metro', '#173f5f').P(-.6, 2.2, 8.65, 4.2, .8, 'n', 'station').P(3.6, .4, 8.7, 1.5, 2.1, 'n', 'po4', '#173f5f').P(5.7, .4, 8.7, 1.5, 2.1, 'n', 'po2', '#173f5f').P(12.6, .5, 8.7, 2.6, 2, 'n', 'art11', '#173f5f');
    w.P(-14.7, .5, 1, 4.6, 2.3, 'e', 'rainbow', '#f2b632').P(14.7, .4, 0, 5, 2.4, 'w', 'mural', '#f2b632').P(-14.7, .5, 6, 2.2, 2.2, 'e', 'art7', '#f2b632');
    for (let i = 0; i < 3; i++) { const x = 8 + i * 1.25; w.B(x, 0, 8.3, 1.1, 1.8, .7, '#1f6f8b').P(x, .02, 7.95, 1.08, 1.75, 'n', 'ticket'); }
    w.B(-2.6, 0, 8.25, .95, 1.95, .75, '#c02b40').P(-2.6, .02, 7.875, .93, 1.9, 'n', 'vending').B(1.6, 0, 8.25, .95, 1.95, .75, '#c02b40').P(1.6, .02, 7.875, .93, 1.9, 'n', 'vending');
    // kiosk island
    w.B(1.5, 0, 3.6, 4, 1, 1.6, '#e76f51').B(1.5, 1, 4.2, 4, 1.4, .3, '#f4a261').P(1.5, 1.02, 4.05, 3.9, 1.35, 'n', 'kiosk').P(1.5, .3, 4.4, 3.9, 2, 's', 'kiosk').B(1.5, 2.4, 3.6, 4.4, .14, 2.1, { c: '#2a9d8f', solid: false }); w.P(1.5, .1, 2.8, 3.9, .85, 'n', 'station');
    for (const [x, z] of [[-10, 1.6], [-5, 1.6], [8, 1.6]]) { w.B(x, .4, z, 2.4, .12, .6, '#e2533b').B(x, .52, z + .28, 2.4, .6, .08, '#e2533b').B(x - 1, 0, z, .12, .4, .5, '#22303c').B(x + 1, 0, z, .12, .4, .5, '#22303c'); }
    for (let i = 0; i < 4; i++) { const x = -9 + i * .85; w.B(x, 0, 5, .55, .95, .3 + i % 2 * .2, ['#3b5ba9', '#f2b632', '#2a9d8f', '#e2533b'][i]); w.B(x, .95, 5, .3, .3, .05, { c: '#22303c', solid: false }); }
    for (let i = 0; i < 5; i++) { w.B(8 + i * 1.1, 0, 4.4, .25, 1, 1.4, '#aab6c0').B(8 + i * 1.1, .85, 4.4, .27, .16, 1.42, { c: '#e2334d', solid: false }); }
    w.plant(-14, 7.9); w.plant(14, 3.2); w.plant(-4.2, 7.9, .9); w.C(-7.6, 0, -2.4, .28, .9, '#2a9d8f'); w.C(4.8, 0, -2.4, .28, .9, '#f2b632');
  },
};

MAPS.toys = {
  name: 'Blockytown Toy Shop', blurb: 'Loud patterns everywhere. Giant blocks, crayons and a ball pit.', size: [26, 20], start: [0, 5], entry: [0, 8.8],
  sky: ['#8fd3ff', '#e9f8ff'], amb: 2.25, hemi: ['#ffffff', '#e0a36a', .8], sun: ['#fff3d6', 1.35, [5, 14, 7]], trim: '#fff', cam: [9.6, 2.2, .3, 4.5, 1, -9],
  build(w) {
    const H = 4.2;
    w.floor(0, 0, 26, 20, 'planks', 2.4).floor(-6.5, 4.6, 7, 7, 'road', 7, .01).floor(7.2, -4.6, 8, 7, 'foam', 2, .01).ceil(0, H, 0, 26, 20, '#fff4e2');
    w.wallZ(-9.9, -13, -2, H, 'dots', 'dots', 2).wallZ(-9.9, -2, 13, H, 'stars', 'stars', 2).wallZ(9.9, -13, 13, H, 'candy', 'candy', 1.4).wallX(-12.9, -10, 10, H, 'candy', 'candy', 1.4).wallX(12.9, -10, 10, H, 'dots', 'dots', 2);
    w.P(-7.4, 1.9, -9.7, 9, 1.75, 's', 'abc', '#fff').P(5.4, .5, -9.7, 5, 2.5, 's', 'rainbow', '#fff').P(-12.7, .5, 0, 5, 2.5, 'e', 'rainbow', '#1982c4').P(12.7, .6, 5.5, 3, 2, 'w', 'art1', '#fff').P(12.7, .5, -7, 3, 2.4, 'w', 'art11', '#fff').P(7.5, .4, 9.7, 5, 3.1, 'n', 'toys').P(-9.5, .5, 9.7, 2.5, 2.5, 'n', 'art4', '#ffca3a');
    // shelves
    const shelf = (x, z, wd, d = .9) => { w.B(x, 0, z, wd, 2.5, d, '#b9793c').P(x, .04, z + d / 2, wd - .06, 2.42, 's', 'toys').P(x, .04, z - d / 2, wd - .06, 2.42, 'n', 'toys'); };
    shelf(-3.8, -5.8, 3.8); shelf(-9.4, -5.8, 3.8); shelf(1.4, .2, 3.8); shelf(8.6, 1.4, 3.8);
    // giant blocks
    const L = 'ABGRSZ'; const blk = (x, y, z, s, i) => w.B(x, y, z, s, s, s, { m: 'blk' + L[i], fit: true });
    blk(-10.8, 0, 2.2, 1.3, 0); blk(-10.8, 1.3, 2.2, 1.2, 1); blk(-9.4, 0, 2.3, 1.2, 2); blk(3.2, 0, 6.6, 1.3, 3); blk(4.6, 0, 6.7, 1.2, 4); blk(3.9, 1.3, 6.6, 1.1, 5); blk(-1.4, 0, -8.8, 1.2, 1); blk(12, 0, -2.5, 1.2, 0); blk(-6, 0, .6, 1.1, 4);
    // crayons
    ['#ff595e', '#ffca3a', '#22a565', '#1982c4', '#9b51e0'].forEach((c, i) => { const x = 8.4 + i * .85; w.C(x, 0, 9.1, .34, 1.9, c).C(x, 1.9, 9.1, .3, .5, { c, r2: .07, solid: false }).C(x, .3, 9.1, .355, .12, { c: '#22223b', solid: false }).C(x, 1.5, 9.1, .355, .12, { c: '#22223b', solid: false }); });
    // stacking rings
    ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#1982c4'].forEach((c, i) => w.C(-.8, i * .36, 3.8, 1 - i * .14, .36, c)); w.S(-.8, 2, 3.8, .3, { c: '#6a4c93', solid: false });
    // ball pit
    for (const [x, z, a, b] of [[7.2, -7.6, 5, .3], [7.2, -3.4, 5, .3], [4.8, -5.5, .3, 4], [9.6, -5.5, .3, 4]]) w.B(x, 0, z, a, .65, b, a > b ? '#ff595e' : '#ffca3a');
    for (let i = 0; i < 130; i++) w.S(5.15 + rnd() * 4.1, .12 + rnd() * .22, -7.25 + rnd() * 3.5, .19, { c: pickOf(['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b48cff', '#ff8fa8']), solid: false });
    // bear
    const b = '#b5713a', l = '#efcf9f'; w.S(-11, .85, 7.6, .85, b).S(-11, 1.95, 7.6, .6, b).S(-11.4, 2.45, 7.6, .22, { c: b, solid: false }).S(-10.6, 2.45, 7.6, .22, { c: b, solid: false }).S(-10.6, 1.85, 7.35, .27, { c: l, solid: false }).S(-10.6, .85, 7.3, .55, { c: l, solid: false }).S(-10.2, .4, 8.2, .38, { c: b, solid: false }).S(-10.3, .4, 6.8, .38, { c: b, solid: false });
    // rocket
    w.C(11.3, .5, 4.6, .62, 2, '#f4f6f8').C(11.3, 2.5, 4.6, .62, .9, { c: '#ff4b33', r2: .03, solid: false }).C(11.3, .2, 4.6, .45, .3, { c: '#59606e', solid: false }).S(10.75, 1.8, 4.6, .2, { c: '#4cc9f0', solid: false }).B(11.3, 0, 4.6, .12, 1, 2, '#ff4b33').B(11.3, 0, 4.6, 2, 1, .12, '#ff4b33');
    // till
    w.B(-3, 0, 8.4, 2.6, 1, .9, { m: 'candy', s: .8 }).B(-3, 1, 8.4, 2.7, .08, 1, '#fff').B(-3.6, 1.08, 8.4, .5, .4, .4, '#1982c4');
  },
};
