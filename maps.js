// Four original maps, built from boxes, cylinders and pictures drawn in code.
const TAU = Math.PI * 2;
const TEX = {};
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pickOf = a => a[Math.floor(rnd() * a.length)];
function tex(name, w, h, draw) { TEX[name] = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); seed = [...name].reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 7) >>> 1 || 5; draw(g, w, h); finish(g, w, h, /^art|^po|tapestry/.test(name)); return c; }; }
// every surface gets a little tooth: canvas weave on pictures, fine grain on the rest
function finish(g, w, h, weave) { const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0, p = 0; p < d.length; i++, p += 4) { const x = i % w, y = i / w | 0, n = weave ? ((x >> 1 & 1) ^ (y >> 1 & 1) ? 6 : -6) : ((x * 73 ^ y * 151 ^ x * y * 7) % 13) - 6; d[p] += n; d[p + 1] += n; d[p + 2] += n; } g.putImageData(im, 0, 0); }
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const O = (g, c, x, y, r, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, TAU); g.fill(); };
const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); };
const T = (g, s, x, y, px, c, f = '900 {}px "Arial Black",Impact,sans-serif', al = 'center') => { g.font = f.replace('{}', px); g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const speck = (g, w, h, n, cs, a = .15) => { g.globalAlpha = a; for (let i = 0; i < n; i++) R(g, pickOf(cs), rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); g.globalAlpha = 1; };

// ---- surfaces that tile
tex('parquet', 512, 512, (g, w) => { const cs = ['#b67a45', '#a96d3b', '#c0854e', '#9f6536', '#c98f5a']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) for (let k = 0; k < 4; k++) { const v = (x + y) % 2, X = x * 128 + (v ? k * 32 : 0), Y = y * 128 + (v ? 0 : k * 32), a = v ? 32 : 128, b = v ? 128 : 32; R(g, '#6f421f', X, Y, a, b); R(g, pickOf(cs), X + 1, Y + 1, a - 2, b - 2); g.globalAlpha = .28; for (let q = 0; q < 4; q++) { const o = 5 + q * 7 + rnd() * 3; v ? line(g, '#6f421f', 1.3, X + o, Y + 4, X + o + rnd() * 4 - 2, Y + 64, X + o, Y + 123) : line(g, '#6f421f', 1.3, X + 4, Y + o, X + 64, Y + o + rnd() * 4 - 2, X + 123, Y + o); } g.globalAlpha = 1; } });
tex('marble', 256, 256, (g, w) => { R(g, '#efe9df', 0, 0, w, w); R(g, '#2f3b46', 0, 0, 128, 128); R(g, '#2f3b46', 128, 128, 128, 128); g.globalAlpha = .25; for (let i = 0; i < 14; i++) { let x = rnd() * w, y = rnd() * w; const p = [x, y]; for (let k = 0; k < 5; k++) p.push(x += rnd() * 40 - 10, y += rnd() * 40 - 20); line(g, i % 2 ? '#fff' : '#8a8f94', 1.3, ...p); } g.globalAlpha = 1; });
tex('damask', 512, 512, (g, w) => { R(g, '#96203a', 0, 0, w, w); for (let i = 0; i < 128; i++) R(g, '#8b1c34', i * 4, 0, 1.5, w); for (const [x, y] of [[128, 128], [384, 384], [384, 128 - 256], [128, 384 + 256], [384, 128], [128, 384]]) { const a = (x === 128) === (y === 128) ? '#6f1128' : '#b63a53'; for (const k of [1, -1]) { O(g, a, x + k * 50, y, 30, 66); O(g, '#96203a', x + k * 60, y - 2, 19, 50); O(g, a, x + k * 26, y + 62, 14, 26); O(g, a, x + k * 24, y - 70, 12, 22); O(g, a, x + k * 74, y + 34, 9, 15); } O(g, a, x, y - 54, 22, 42); O(g, '#96203a', x, y - 50, 11, 26); O(g, a, x, y + 60, 15, 40); O(g, a, x, y, 16, 26); O(g, '#d9a64a', x, y, 6, 11); O(g, '#d9a64a', x, y - 104, 5); O(g, '#d9a64a', x, y + 106, 5); } });
tex('teal', 512, 512, (g, w) => { R(g, '#17686b', 0, 0, w, w); for (let j = 8; j >= 0; j--) for (let i = -1; i < 5; i++) { const x = i * 128 + (j % 2 ? 64 : 0) + 64, y = j * 64 + 64; for (const q of [0]) { O(g, '#1f7f80', x, y, 64); g.lineWidth = 3; for (const [r, c] of [[61, '#d9b45a'], [50, '#2f9a96'], [38, '#17686b'], [26, '#2f9a96'], [13, '#d9b45a']]) { g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, Math.PI, TAU); g.stroke(); } } } });
tex('mustard', 256, 256, (g, w) => { for (let i = 0; i < 4; i++) R(g, i % 2 ? '#d99b22' : '#ecb740', i * 64, 0, 64, w); for (let i = 0; i < 4; i++) { R(g, '#b67a12', i * 64, 0, 2, w); R(g, '#f8d67c', i * 64 + 5, 0, 2, w); } for (const [x, y] of [[32, 64], [160, 192], [96, 192], [224, 64]]) { const c = x === 32 || x === 160 ? '#c98718' : '#f4cb66'; O(g, c, x, y - 20, 6, 15); for (const k of [-1, 1]) { O(g, c, x + k * 12, y - 4, 7, 10); O(g, c, x + k * 8, y + 18, 5, 8); } O(g, c, x, y + 5, 8, 7); R(g, c, x - 2, y, 4, 30); } });
tex('plaster', 512, 512, (g, w) => { R(g, '#ece4d3', 0, 0, w, w); for (let k = 0; k < 4; k++) { const x0 = k * 128 + 64; const p = []; for (let y = 0; y <= w; y += 16) p.push(x0 + Math.sin(y / w * TAU * 2) * 22, y); line(g, '#a9b59a', 4, ...p); for (let y = 0; y < 8; y++) { const Y = y * 64 + 20, X = x0 + Math.sin(Y / w * TAU * 2) * 22, sd = y % 2 ? 1 : -1; g.save(); g.translate(X + sd * 20, Y); g.rotate(sd * -.6); O(g, y % 3 ? '#b9c3a5' : '#94a887', 0, 0, 20, 8); line(g, '#dfe3cb', 1.5, -16, 0, 16, 0); g.restore(); if (y % 2) { for (let q = 0; q < 5; q++) O(g, '#dc9c86', X - 24 + Math.cos(q * TAU / 5) * 8, Y + 14 + Math.sin(q * TAU / 5) * 8, 6); O(g, '#c98a2e', X - 24, Y + 14, 4.5); } } } });
tex('brick', 256, 256, (g, w) => { R(g, '#c9b6a4', 0, 0, w, w); const cs = ['#a8432f', '#b65039', '#983a28', '#bd5c42']; for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) R(g, x === -1 || x === 3 ? cs[y % 4] : pickOf(cs), x * 64 + (y % 2 ? 32 : 0) + 2, y * 32 + 2, 60, 28); });
tex('bluebrick', 256, 256, (g, w) => { R(g, '#23344f', 0, 0, w, w); const cs = ['#3c5f8f', '#456a9c', '#355682']; for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) R(g, x === -1 || x === 3 ? cs[y % 3] : pickOf(cs), x * 64 + (y % 2 ? 32 : 0) + 2, y * 32 + 2, 60, 28); });
tex('asphalt', 512, 512, (g, w) => { R(g, '#4a4c57', 0, 0, w, w); speck(g, w, w, 3600, ['#6a6c78', '#33353f', '#7c7e88'], .5); O(g, '#424450', 150, 130, 70, 44); O(g, '#52545f', 370, 350, 80, 50); for (let i = 0; i < 5; i++) { let x = 40 + rnd() * 380, y = 40 + rnd() * 380; const p = [x, y]; for (let k = 0; k < 6; k++) p.push(x += rnd() * 40 - 14, y += rnd() * 34 - 10); line(g, '#33353f', 2.4, ...p); } O(g, '#33353f', 390, 120, 40); O(g, '#5b5d68', 390, 120, 35); for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) if (i * i + j * j < 7) R(g, '#3d3f4a', 384 + i * 12, 114 + j * 12, 8, 8); });
tex('paving', 256, 256, (g, w) => { R(g, '#8d8478', 0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) R(g, pickOf(['#c9beac', '#bfb3a0', '#d2c8b8', '#b8ab98']), x * 64 + 1.5, y * 64 + 1.5, 61, 61); speck(g, w, w, 250, ['#8f8472', '#fff'], .3); });
tex('sub', 512, 256, (g, w, h) => { R(g, '#a9b5b0', 0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = -1; x < 4; x++) { const X = x * 128 + (y % 2 ? 64 : 0) + 3, Y = y * 64 + 3; R(g, '#d3d6c8', X, Y, 122, 58); R(g, x < 0 || x > 2 ? '#f3f3ea' : pickOf(['#f3f3ea', '#e9eadc', '#f8f8f2']), X + 2, Y + 2, 118, 52); R(g, '#ffffff', X + 8, Y + 7, 70, 4); R(g, '#ffffff', X + 8, Y + 7, 4, 20); if (y === 1) { poly(g, '#2a7f7a', X + 61, Y + 10, X + 84, Y + 29, X + 61, Y + 48, X + 38, Y + 29); poly(g, '#f2b632', X + 61, Y + 20, X + 72, Y + 29, X + 61, Y + 38, X + 50, Y + 29); } } });
tex('mosaic', 256, 256, (g, w) => { R(g, '#e8dfc8', 0, 0, w, w); const n = 16, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.abs(x % 8 - 3.5) + Math.abs(y % 8 - 3.5); R(g, d < 2 ? '#f2b632' : d < 4 ? '#e2533b' : d < 6 ? '#1f6f8b' : '#173f5f', x * s + 1, y * s + 1, s - 2, s - 2); } });
tex('platform', 256, 256, (g, w) => { R(g, '#5d646e', 0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) R(g, (x + y) % 2 ? '#a9adb0' : '#979ca1', x * 64 + 1, y * 64 + 1, 62, 62); speck(g, w, w, 700, ['#6b7078', '#d9dcdd'], .45); });
tex('tactile', 128, 128, (g, w) => { R(g, '#f0b91f', 0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { O(g, '#c8930c', x * 32 + 17, y * 32 + 18, 10); O(g, '#ffd24a', x * 32 + 16, y * 32 + 15, 9); } });
tex('ballast', 256, 256, (g, w) => { R(g, '#3a3633', 0, 0, w, w); for (let i = 0; i < 420; i++) O(g, pickOf(['#57504a', '#6a625b', '#45403c', '#7a7068']), rnd() * w, rnd() * w, 4 + rnd() * 6, 3 + rnd() * 5); });
tex('dots', 512, 512, (g, w) => { R(g, '#84cce4', 0, 0, w, w); for (let i = 0; i < 32; i++) { R(g, '#7bc4dd', i * 16, 0, 5, w); } const cs = ['#ff6b5e', '#ffd84d', '#fff', '#4b7bec']; let k = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 128 + (y % 2 ? 96 : 32), Y = y * 128 + 64, c = cs[(k++ + y) % 4]; O(g, c, X, Y, 32); g.strokeStyle = '#ffffffaa'; g.lineWidth = 4; g.beginPath(); g.arc(X, Y, 24, 0, TAU); g.stroke(); O(g, '#ffffff99', X, Y, 8); for (const [a, b] of [[64, 0], [64, 14], [57, 7], [71, 7]]) O(g, '#fff', (X + a) % w, Y + b - 7, 4); } });
tex('candy', 256, 256, (g, w) => { for (let i = 0; i < 4; i++) { R(g, i % 2 ? '#fff1ea' : '#ff8aa5', i * 64, 0, 64, w); R(g, i % 2 ? '#ffc9d4' : '#ffb3c4', i * 64 + 4, 0, 3, w); R(g, i % 2 ? '#ffc9d4' : '#ffb3c4', i * 64 + 57, 0, 3, w); } for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = i * 64 + 32, y = j * 128 + (i % 2 ? 96 : 32), c = i % 2 ? '#ff8aa5' : '#fff1ea'; if (j) { O(g, c, x - 7, y - 4, 9); O(g, c, x + 7, y - 4, 9); poly(g, c, x - 15.5, y, x + 15.5, y, x, y + 19); } else for (let k = 0; k < 6; k++) { O(g, c, x + Math.cos(k * TAU / 6) * 10, y + Math.sin(k * TAU / 6) * 10, 6); if (k === 5) O(g, '#ffca3a', x, y, 6); } } });
tex('stars', 256, 256, (g, w) => { R(g, '#3b3f92', 0, 0, w, w); for (let i = 0; i < 9; i++) { const x = (i % 3) * 85 + 42, y = (i / 3 | 0) * 85 + 42, r = 20, p = []; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - TAU / 4, q = k % 2 ? r * .45 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } poly(g, i % 2 ? '#ffd84d' : '#a8b1ff', ...p); } });
tex('foam', 256, 256, (g, w) => { const cs = ['#ff7f6b', '#ffd166', '#5cc8a8', '#5a9bea']; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { R(g, cs[y * 2 + x], x * 128, y * 128, 128, 128); } for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { O(g, cs[y * 2 + x], x * 128 + 128, y * 128 + 64, 15); O(g, cs[y * 2 + x], x * 128 + 64, y * 128 + 128, 15); if (x) O(g, cs[y * 2 + x], 0, y * 128 + 64, 15); if (y) O(g, cs[y * 2 + x], x * 128 + 64, 0, 15); } });
tex('planks', 256, 256, (g, w) => { for (let i = 0; i < 4; i++) { R(g, ['#d9a566', '#cf9857', '#e0b076', '#c98f4e'][i], 0, i * 64, w, 64); for (let k = 0; k < 5; k++) { g.globalAlpha = .3; line(g, '#a87334', 1.5, 0, i * 64 + 8 + k * 11, 128, i * 64 + 8 + k * 11 + (k % 2 ? 4 : -4), 256, i * 64 + 8 + k * 11); g.globalAlpha = 1; } R(g, '#8c5a26', 0, i * 64, w, 2); } });
tex('leaves', 256, 256, (g, w) => { R(g, '#1f5a35', 0, 0, w, w); for (let i = 0; i < 260; i++) { g.save(); g.translate(rnd() * w, rnd() * w); g.rotate(rnd() * TAU); O(g, pickOf(['#2f8048', '#3f9a58', '#246b3c', '#5bb36a']), 0, 0, 14, 6); g.restore(); } });
tex('metal', 256, 256, (g, w) => { R(g, '#3f8f6d', 0, 0, w, w); for (let i = 0; i < 8; i++) { R(g, '#54a883', i * 32, 0, 9, w); R(g, '#2f7356', i * 32 + 23, 0, 6, w); } for (let i = 0; i < 26; i++) O(g, pickOf(['#8a5a34', '#2f7356', '#6fc09c']), rnd() * w, rnd() * w, 2 + rnd() * 7, 2 + rnd() * 4); for (let i = 0; i < 8; i++) O(g, '#cfe8dc', i * 32 + 16, 12, 3); });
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

// ---- textures for the larger wings
tex('terrazzo', 256, 256, (g, w) => { R(g, '#e9e1d6', 0, 0, w, w); for (let i = 0; i < 260; i++) { g.save(); g.translate(rnd() * w, rnd() * w); g.rotate(rnd() * TAU); R(g, pickOf(['#c65b4a', '#2f6f73', '#e0aa3e', '#6d6875', '#b9aa98']), -4, -3, 5 + rnd() * 8, 4 + rnd() * 5); g.restore(); } });
tex('carpet', 256, 256, (g, w) => { R(g, '#5c1a33', 0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 64 + 32, Y = y * 64 + 32; poly(g, '#7d2745', X, Y - 30, X + 30, Y, X, Y + 30, X - 30, Y); poly(g, '#d8a63a', X, Y - 14, X + 14, Y, X, Y + 14, X - 14, Y); O(g, '#5c1a33', X, Y, 6); } });
tex('library', 512, 384, (g, w, h) => { R(g, '#5a3320', 0, 0, w, h); for (let r = 0; r < 5; r++) { const y = 10 + r * 75; R(g, '#301a10', 10, y, w - 20, 64); let x = 14; while (x < w - 30) { const b = 8 + rnd() * 15, H = 40 + rnd() * 20, c = pickOf(['#8c2f39', '#2f5d62', '#c98b2b', '#e8dcc0', '#3b3f6b', '#5c7a3c', '#a44a3f']); R(g, c, x, y + 64 - H, b, H); R(g, '#e8c46a', x + 1.5, y + 64 - H + 8, b - 3, 3); R(g, '#e8c46a', x + 1.5, y + 52, b - 3, 2); x += b + 1; if (rnd() < .08) x += 14; } } });
tex('stained', 384, 512, (g, w, h) => { R(g, '#1c1a28', 0, 0, w, h); const cs = ['#e4572e', '#ffc914', '#17bebb', '#3b5ba9', '#7b2d8b', '#76b041', '#f29ca3']; for (let r = 7; r > 0; r--) for (let i = 0; i < 12; i++) { g.fillStyle = cs[(i * 3 + r * 2) % 7]; g.strokeStyle = '#1c1a28'; g.lineWidth = 6; g.beginPath(); g.moveTo(192, 200); g.arc(192, 200, r * 38, i * TAU / 12 + r * .13, (i + 1) * TAU / 12 + r * .13); g.closePath(); g.fill(); g.stroke(); } g.strokeStyle = '#1c1a28'; g.lineWidth = 18; g.strokeRect(0, 0, w, h); });
tex('tapestry', 512, 384, (g, w, h) => { R(g, '#24405c', 0, 0, w, h); for (let i = 0; i < 120; i++) { const x = rnd() * w, y = rnd() * h; O(g, pickOf(['#c9a24b', '#a63d40', '#dfe3d0', '#4f7c5a']), x, y, 4 + rnd() * 7); } for (const x of [130, 380]) { R(g, '#5a3d22', x - 9, 170, 18, 170); for (const [a, b, r] of [[0, 120, 62], [-46, 170, 40], [46, 170, 40]]) O(g, '#4f7c5a', x + a, b, r); for (let i = 0; i < 9; i++) O(g, '#a63d40', x - 50 + rnd() * 100, 80 + rnd() * 110, 8); } g.strokeStyle = '#c9a24b'; g.lineWidth = 26; g.strokeRect(13, 13, w - 26, h - 26); g.strokeStyle = '#a63d40'; g.lineWidth = 6; g.strokeRect(24, 24, w - 48, h - 48); });
tex('navy', 256, 256, (g, w) => { R(g, '#262d55', 0, 0, w, w); g.strokeStyle = '#4a5596'; g.lineWidth = 3; for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128]]) for (const r of [90, 78]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); } for (const [x, y] of [[128, 0], [0, 128], [256, 128], [128, 256], [128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) { poly(g, '#39427a', x, y - 40, x + 13, y - 13, x + 40, y, x + 13, y + 13, x, y + 40, x - 13, y + 13, x - 40, y, x - 13, y - 13); poly(g, '#c9a24b', x, y - 17, x + 5, y - 5, x + 17, y, x + 5, y + 5, x, y + 17, x - 5, y + 5, x - 17, y, x - 5, y - 5); } });
tex('coral', 256, 256, (g, w, h) => { R(g, '#e27a68', 0, 0, w, h); for (let i = -1; i < 9; i++) { for (const [o, c, l] of [[0, '#f3a08b', 9], [9, '#c95a49', 4], [16, '#f6c48f', 2.5]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, i * 32 + o + Math.sin(x / w * TAU * 2) * 9); g.stroke(); } for (let x = 0; x < 4; x++) O(g, '#fbe0b4', x * 64 + 16, i * 32 + 22 + Math.sin((x * 64 + 16) / w * TAU * 2) * 9, 3); } });
tex('grass', 256, 256, (g, w) => { R(g, '#5a9e4b', 0, 0, w, w); for (let i = 0; i < 700; i++) { const x = rnd() * w, y = rnd() * w; line(g, pickOf(['#4b8a3f', '#6fb35a', '#7cc065']), 2, x, y, x + rnd() * 6 - 3, y - 6 - rnd() * 6); } for (let i = 0; i < 26; i++) O(g, pickOf(['#fff', '#ffd84d', '#ff8fa8']), rnd() * w, rnd() * w, 3); });
tex('cobble', 256, 256, (g, w) => { R(g, '#6e6259', 0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) O(g, pickOf(['#a3968a', '#b5a89a', '#918478', '#bfb1a0']), x * 32 + (y % 2 ? 16 : 0) + 8, y * 32 + 16, 14.5, 13.5); for (let y = 1; y < 8; y += 2) O(g, '#a3968a', 264, y * 32 + 16, 14.5, 13.5); });
tex('court', 768, 512, (g, w, h) => { R(g, '#3a86c8', 0, 0, w, h); R(g, '#e8693f', 60, 50, w - 120, h - 100); g.strokeStyle = '#fff'; g.lineWidth = 7; g.strokeRect(60, 50, w - 120, h - 100); line(g, '#fff', 7, w / 2, 50, w / 2, h - 50); for (const [x, a] of [[60, -1], [w - 60, 1]]) { g.beginPath(); g.arc(x, h / 2, 150, a < 0 ? -TAU / 4 : TAU / 4, a < 0 ? TAU / 4 : TAU * .75); g.stroke(); R(g, '#ffd23f', a < 0 ? 60 : w - 170, h / 2 - 55, 110, 110); g.strokeRect(a < 0 ? 60 : w - 170, h / 2 - 55, 110, 110); } O(g, '#ffd23f', w / 2, h / 2, 62); g.beginPath(); g.arc(w / 2, h / 2, 62, 0, TAU); g.stroke(); });
tex('fruit', 512, 160, (g, w, h) => { R(g, '#8a5a2c', 0, 0, w, h); for (let i = 0; i < 5; i++) { R(g, '#5f3b19', i * 102 + 6, 10, 92, 140); const c = ['#e63946', '#ff9f1c', '#8ac926', '#ffca3a', '#9b5de5'][i]; for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) { O(g, c, i * 102 + 20 + x * 21, 26 + y * 26, 12); O(g, '#ffffff66', i * 102 + 16 + x * 21, 21 + y * 26, 3.5); } } });
tex('truck', 768, 300, (g, w, h) => { R(g, '#2ec4b6', 0, 0, w, h); R(g, '#ff9f1c', 0, 230, w, 70); R(g, '#23344f', 250, 50, 330, 120); R(g, '#ffe8b0', 260, 60, 310, 100); for (let i = 0; i < 4; i++) { O(g, '#c97b3a', 300 + i * 75, 128, 28, 18); O(g, '#76b041', 300 + i * 75, 118, 26, 7); O(g, '#e63946', 300 + i * 75, 112, 22, 6); O(g, '#e0964a', 300 + i * 75, 98, 27, 15); } for (let i = 0; i < 11; i++) R(g, i % 2 ? '#fff' : '#e63946', 240 + i * 32, 20, 32, 30); T(g, 'BUN', 120, 90, 62, '#fff'); T(g, 'VOYAGE', 120, 150, 42, '#ffe8b0'); T(g, 'HOT & FRESH', 415, 205, 34, '#fff'); });
tex('market', 512, 320, (g, w, h) => { const cs = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#fff3da']; for (let i = 0; i < 40; i++) { const x = (i % 8) * 64, y = (i / 8 | 0) * 64; R(g, cs[(i * 7 + (i / 8 | 0) * 2) % 5], x, y, 64, 64); poly(g, cs[(i * 3 + 1) % 5], x, y, x + 64, y, x, y + 64); } T(g, 'SUNDAY MARKET', 256, 160, 50, '#22223b'); });
tex('lockers', 512, 320, (g, w, h) => { R(g, '#22303c', 0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { const X = x * 64 + 3, Y = y * 80 + 3; R(g, ['#f2b632', '#e2533b', '#1f6f8b', '#2a9d8f'][(x * 3 + y * 5) % 4], X, Y, 58, 74); for (let k = 0; k < 3; k++) R(g, '#00000033', X + 12, Y + 12 + k * 8, 34, 4); O(g, '#22303c', X + 46, Y + 50, 5); } });
tex('depart', 768, 300, (g, w, h) => { R(g, '#14181f', 0, 0, w, h); const t = ['NORTHWICK', 'PEAR HARBOUR', 'OLD OBSERVATORY', 'MILL LANE', 'GREENFINCH', 'SALT PIER']; t.forEach((n, i) => { R(g, i % 2 ? '#1d232d' : '#232b37', 14, 14 + i * 46, w - 28, 42); T(g, '1' + i + ':' + (i * 7 + 12), 30, 36 + i * 46, 28, '#ffd84d', '700 {}px monospace', 'left'); T(g, n, 160, 36 + i * 46, 28, '#ffd84d', '700 {}px monospace', 'left'); O(g, ['#e2334d', '#2a9d8f', '#1f4e9c'][i % 3], 700, 35 + i * 46, 13); }); });
tex('flowers', 512, 320, (g, w, h) => { R(g, '#3d6b4f', 0, 0, w, h); for (let i = 0; i < 150; i++) { const x = rnd() * w, y = 10 + rnd() * 230, c = pickOf(['#ff6b8b', '#ffd84d', '#fff', '#b48cff', '#ff924c']), r = 7 + rnd() * 8; for (let k = 0; k < 5; k++) O(g, c, x + Math.cos(k * TAU / 5) * r * .7, y + Math.sin(k * TAU / 5) * r * .7, r * .6); O(g, '#7a4a22', x, y, r * .35); } for (let i = 0; i < 8; i++) poly(g, i % 2 ? '#c96f4a' : '#e08a5f', i * 64 + 4, 246, i * 64 + 60, 246, i * 64 + 52, 320, i * 64 + 12, 320); });
tex('coffee', 512, 320, (g, w, h) => { R(g, '#5b3a29', 0, 0, w, h); R(g, '#f3dfc1', 0, 0, w, 76); T(g, 'SECOND SIP', 256, 40, 48, '#5b3a29'); R(g, '#2d1b12', 20, 92, 220, 208); for (let i = 0; i < 6; i++) { R(g, '#f3dfc1', 40, 112 + i * 30, 90 + (i * 37) % 60, 8); R(g, '#e0964a', 196, 112 + i * 30, 26, 8); } for (let r = 0; r < 2; r++) { R(g, '#8a5a3c', 260, 180 + r * 110, 236, 10); for (let i = 0; i < 4; i++) { R(g, ['#e2533b', '#fff', '#2a9d8f', '#f2b632'][(i + r) % 4], 272 + i * 58, 130 + r * 110, 40, 50); R(g, '#f3dfc1', 272 + i * 58, 148 + r * 110, 40, 12); } } });
tex('booth', 256, 360, (g, w, h) => { R(g, '#ff5d8f', 0, 0, w, h); T(g, 'PHOTO', 128, 38, 50, '#fff'); R(g, '#22223b', 16, 74, 120, 270); for (let i = 0; i < 6; i++) R(g, i % 2 ? '#8338ec' : '#a56cf5', 16 + i * 20, 74, 20, 200); for (let i = 0; i < 4; i++) { R(g, '#fff', 158, 80 + i * 66, 76, 58); R(g, ['#ffd84d', '#4cc9f0', '#8ac926', '#ff924c'][i], 164, 86 + i * 66, 64, 46); O(g, '#fff', 196, 114 + i * 66, 14, 17); } });
tex('hexfloor', 256, 222, (g, w, h) => { R(g, '#f4efe4', 0, 0, w, h); const hx = (x, y, c) => { const p = []; for (let k = 0; k < 6; k++) p.push(x + Math.cos(k * TAU / 6) * 40, y + Math.sin(k * TAU / 6) * 40); poly(g, c, ...p); const q = []; for (let k = 0; k <= 6; k++) q.push(x + Math.cos(k * TAU / 6) * 29, y + Math.sin(k * TAU / 6) * 29); line(g, '#ffffff66', 2.5, ...q); for (let k = 0; k < 6; k++) O(g, '#ffffff55', x + Math.cos(k * TAU / 6 + .52) * 13, y + Math.sin(k * TAU / 6 + .52) * 13, 5.5); O(g, '#22222233', x, y, 5); }; for (let i = -1; i < 3; i++) for (let j = -1; j < 4; j++) { hx(i * 128, j * 74, j % 3 ? '#1f6f8b' : '#e2533b'); hx(i * 128 + 64, j * 74 + 37, j % 3 ? '#f2b632' : '#2a9d8f'); } });
tex('castle', 512, 384, (g, w, h) => { R(g, '#c8b6e8', 0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) R(g, pickOf(['#b7a1df', '#d5c6f0', '#c2aee6']), x * 68 + (y % 2 ? 34 : 0) + 2, y * 48 + 2, 64, 44); R(g, '#6a4c93', 196, 200, 120, 184); O(g, '#6a4c93', 256, 200, 60); for (const x of [90, 420]) { R(g, '#3d2c63', x - 22, 120, 44, 70); O(g, '#3d2c63', x, 120, 22); } for (let i = 0; i < 5; i++) R(g, '#4b3570', 204 + i * 24, 200, 5, 184); });
tex('jungle', 640, 384, (g, w, h) => { R(g, '#1f8a70', 0, 0, w, h); for (let i = 0; i < 60; i++) { g.save(); g.translate(rnd() * w, rnd() * h); g.rotate(rnd() * TAU); O(g, pickOf(['#2bb58f', '#16705a', '#58c98b', '#0f5c4a']), 0, 0, 62, 17); g.restore(); } for (const [x, y, c] of [[110, 250, '#ff924c'], [330, 130, '#ffca3a'], [540, 270, '#ff595e']]) { O(g, c, x, y, 48, 44); O(g, c, x - 36, y - 38, 16); O(g, c, x + 36, y - 38, 16); O(g, '#fff4dd', x, y + 14, 25, 19); O(g, '#222', x - 17, y - 8, 6); O(g, '#222', x + 17, y - 8, 6); O(g, '#222', x, y + 6, 8, 6); } });
tex('arcade', 200, 360, (g, w, h) => { R(g, '#5a2ca0', 0, 0, w, h); R(g, '#ffca3a', 10, 10, 180, 46); T(g, 'ZAPPO', 100, 35, 34, '#5a2ca0'); R(g, '#101428', 18, 70, 164, 120); for (let i = 0; i < 9; i++) R(g, pickOf(['#4cc9f0', '#ff595e', '#8ac926', '#fff']), 28 + rnd() * 130, 80 + rnd() * 90, 14, 10); R(g, '#8a4de0', 0, 204, w, 44); O(g, '#ff595e', 60, 220, 13); for (let i = 0; i < 3; i++) O(g, ['#ffca3a', '#8ac926', '#4cc9f0'][i], 116 + i * 26, 226, 9); poly(g, '#ff595e', 0, 260, w, 300, w, 330, 0, 290); poly(g, '#ffca3a', 0, 295, w, 335, w, 360, 0, 325); });
tex('puzzle', 256, 256, (g, w) => { const cs = ['#8ac926', '#1982c4', '#ff924c', '#ff8fa8']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) R(g, cs[(x + y * 2 + (y >> 1)) % 4], x * 64, y * 64, 64, 64); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { O(g, cs[(x + y * 2 + (y >> 1)) % 4], x * 64 + 64, y * 64 + 32, 10); O(g, cs[(x + y * 2 + (y >> 1)) % 4], x * 64 + 32, y * 64 + 64, 10); }  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 64 + 32, Y = y * 64 + 32; for (let q = -20; q <= 20; q += 8) line(g, '#ffffff30', 2, X - 20, Y + q, X + 20, Y + q); O(g, '#ffffff40', X, Y, 7); } });
tex('plush', 512, 320, (g, w, h) => { R(g, '#ffe3ec', 0, 0, w, h); for (let r = 0; r < 3; r++) { R(g, '#ff8fa8', 0, 96 + r * 106, w, 10); for (let i = 0; i < 8; i++) { const x = 34 + i * 63, y = 66 + r * 106, c = pickOf(['#b5713a', '#8d99ae', '#ffca3a', '#b48cff', '#fff', '#7ac7a0']); O(g, c, x - 13, y - 34, 8, i % 2 ? 18 : 8); O(g, c, x + 13, y - 34, 8, i % 2 ? 18 : 8); O(g, c, x, y + 14, 22, 18); O(g, c, x, y - 16, 19); O(g, '#222', x - 7, y - 18, 2.6); O(g, '#222', x + 7, y - 18, 2.6); O(g, '#ff595e', x, y - 9, 3.6, 2.6); } } });

// ---- tone-on-tone patterns, tinted by each object's own colour
tex('~wood', 256, 256, (g, w) => { R(g, '#f2f2f2', 0, 0, w, w); for (let i = 0; i < 4; i++) { R(g, ['#f6f6f6', '#e6e6e6', '#efefef', '#dedede'][i], 0, i * 64, w, 64); R(g, '#a9a9a9', 0, i * 64, w, 2.5); for (let k = 0; k < 6; k++) { const y = i * 64 + 9 + k * 9; line(g, '#cfcfcf', 1.6, 0, y, 80, y + (k % 2 ? 5 : -3), 170, y + (k % 3 ? -3 : 4), 256, y); } O(g, '#c4c4c4', 60 + i * 47, i * 64 + 32, 11, 6); O(g, '#e2e2e2', 60 + i * 47, i * 64 + 32, 6, 3); } });
tex('~stone', 256, 256, (g, w) => { R(g, '#f3f3f3', 0, 0, w, w); speck(g, w, w, 500, ['#c8c8c8', '#fff', '#dadada'], .5); for (let i = 0; i < 7; i++) { let x = rnd() * 200, y = rnd() * 200; const p = [x, y]; for (let k = 0; k < 6; k++) p.push(x += rnd() * 36 - 10, y += rnd() * 30 - 12); line(g, '#dcdcdc', 1 + rnd() * 2, ...p); } });
tex('~brush', 256, 256, (g, w) => { R(g, '#ececec', 0, 0, w, w); for (let i = 0; i < 260; i++) R(g, pickOf(['#d9d9d9', '#fafafa', '#e2e2e2']), rnd() * w - 60, rnd() * w, 40 + rnd() * 120, 1.4); for (const x of [10, 246]) for (const y of [10, 246]) { O(g, '#c2c2c2', x, y, 5); O(g, '#fff', x - 1, y - 1, 2); } R(g, '#cdcdcd', 0, 0, w, 2); R(g, '#cdcdcd', 0, 0, 2, w); });
tex('~weave', 256, 256, (g, w) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = (x + y) % 2; R(g, v ? '#f7f7f7' : '#dcdcdc', x * 16, y * 16, 16, 16); for (let k = 2; k < 16; k += 5) v ? R(g, '#e4e4e4', x * 16 + k, y * 16, 1.6, 16) : R(g, '#c9c9c9', x * 16, y * 16 + k, 16, 1.6); } });
tex('~quilt', 256, 256, (g, w) => { R(g, '#f1f1f1', 0, 0, w, w); for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const X = x * 64, Y = y * 64; poly(g, '#e3e3e3', X, Y - 32, X + 32, Y, X, Y + 32, X - 32, Y); } for (let i = -4; i < 9; i++) { line(g, '#c6c6c6', 2.4, i * 64, 0, i * 64 + 256, 256); line(g, '#c6c6c6', 2.4, i * 64, 0, i * 64 - 256, 256); } for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if ((x + y) % 2 === 0) O(g, '#fff', x * 32, y * 32, 4); });
tex('~spots', 256, 256, (g, w) => { R(g, '#f0f0f0', 0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { O(g, (x + y) % 2 ? '#d4d4d4' : '#ffffff', x * 32 + 16, y * 32 + 16, (x + y) % 2 ? 9 : 5); } });
tex('~zig', 256, 256, (g, w) => { R(g, '#f2f2f2', 0, 0, w, w); for (let i = -1; i < 9; i++) { const p = [], q = []; for (let x = 0; x <= 8; x++) { p.push(x * 32, i * 32 + (x % 2 ? 16 : 0)); q.push(x * 32, i * 32 + 14 + (x % 2 ? 16 : 0)); } line(g, '#d6d6d6', 7, ...p); line(g, '#ffffff', 2.5, ...q); } });
tex('coffer', 256, 256, (g, w) => { R(g, '#f4f4f4', 0, 0, w, w); R(g, '#d2d2d2', 0, 0, w, 10); R(g, '#d2d2d2', 0, 0, 10, w); R(g, '#dedede', 26, 26, 214, 214); R(g, '#f8f8f8', 34, 34, 198, 198); for (let k = 0; k < 8; k++) { g.save(); g.translate(133, 133); g.rotate(k * TAU / 8); O(g, '#e0e0e0', 0, -44, 11, 26); g.restore(); } O(g, '#d2d2d2', 133, 133, 17); O(g, '#fafafa', 133, 133, 9); });
function detail(c) { const q = {}; c.getHSL(q, THREE.SRGBColorSpace); if (q.h > .035 && q.h < .115 && q.s > .22 && q.l < .62 && q.l > .1 && q.s < .72) return '~wood'; if (q.s < .3) return q.l > .72 ? '~stone' : '~brush'; return ['~weave', '~quilt', '~spots', '~zig', '~brush'][Math.floor(q.h * 47 + q.l * 13) % 5]; }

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
    this.def = def; this.o = [0, 0]; this.group = new THREE.Group(); this.sol = []; this.buf = {}; this.meshes = []; seed = 42;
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
  at0(x, z) { this.o = [x, z]; return this; }   // everything built next is shifted by this much
  add(geo, name, color, uvFn, noCast) {
    const col = new THREE.Color(color || '#fff'); let k = [1, 1]; if (name === 'plain') { name = detail(col); k = uvFn ? [1.3, 1.3] : geo.userData.k || [2, 2]; }
    const b = this.buf[name + (noCast ? '|1' : '')] ||= { p: [], n: [], u: [], c: [], i: [] }, o = b.p.length / 3;
    const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      const p = [P.getX(i), P.getY(i), P.getZ(i)], n = [N.getX(i), N.getY(i), N.getZ(i)];
      b.p.push(p[0] + this.o[0], p[1], p[2] + this.o[1]); b.n.push(...n); b.c.push(col.r, col.g, col.b); const u = uvFn ? uvFn(p, n) : [U.getX(i), U.getY(i)]; b.u.push(u[0] * k[0], u[1] * k[1]);
    }
    for (let i = 0; i < geo.index.count; i++) b.i.push(geo.index.getX(i) + o);
  }
  hit(x, y, z, w, h, d) { x += this.o[0]; z += this.o[1]; this.sol.push({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2 }); }
  // box: centred on x,z, standing on y
  B(x, y, z, w, h, d, o = {}) {
    if (typeof o === 'string') o = { c: o };
    const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); const s = o.s || 1;
    this.add(g, o.m || 'plain', o.c, o.fit ? null : (p, n) => Math.abs(n[0]) > .5 ? [p[2] / s, p[1] / s] : Math.abs(n[1]) > .5 ? [p[0] / s, p[2] / s] : [p[0] / s, p[1] / s], o.noCast);
    if (o.solid !== false) this.hit(x, y, z, w, h, d); return this;
  }
  C(x, y, z, r, h, o = {}) {
    if (typeof o === 'string') o = { c: o };
    const g = new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg || 20); g.userData.k = [Math.max(1, Math.round(r * 8)), Math.max(.3, h * 1.3)]; if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz); g.translate(x, y + h / 2, z);
    this.add(g, o.m || 'plain', o.c); if (o.solid !== false) this.hit(x, y, z, r * 1.7, h, r * 1.7); return this;
  }
  S(x, y, z, r, o = {}) {
    if (typeof o === 'string') o = { c: o };
    const g = new THREE.SphereGeometry(r, r < .25 ? 12 : 20, r < .25 ? 8 : 14); g.userData.k = [Math.max(1, Math.round(r * 8)), Math.max(1, r * 4)]; g.scale(1, o.sy || 1, 1); g.translate(x, y, z);
    this.add(g, o.m || 'plain', o.c); if (o.solid !== false) this.hit(x, y - r, z, r * 1.6, r * 2, r * 1.6); return this;
  }
  // picture on a wall, facing n (-z), s (+z), e (+x) or w (-x); x,z is a point on the wall face
  P(x, y, z, w, h, dir, m, frame) {
    const a = { s: 0, e: TAU / 4, n: TAU / 2, w: -TAU / 4 }[dir], nx = Math.round(Math.sin(a)), nz = Math.round(Math.cos(a));
    if (frame) { const f = .09; this.B(x + nx * .02, y - f, z + nz * .02, nx ? .04 : w + 2 * f, h + 2 * f, nx ? w + 2 * f : .04, { c: frame, solid: false }); }
    const g = new THREE.PlaneGeometry(w, h); g.rotateY(a); g.translate(x + nx * .046, y + h / 2, z + nz * .046); this.add(g, m, '#fff', null, true); return this;
  }
  floor(x, z, w, d, m, s, y = 0) { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-TAU / 4); g.translate(x, y, z); this.add(g, m, '#fff', p => [p[0] / s, p[2] / s], true); return this; }
  ceil(x, y, z, w, d, c) { const g = new THREE.PlaneGeometry(w, d); g.rotateX(TAU / 4); g.translate(x, y, z); this.add(g, 'coffer', c, p => [p[0] / 2, p[2] / 2], true); return this; }
  // Walls with a different finish on each side; lo/hi are the -/+ sides. gaps are doorways [from, to].
  wallX(x, z0, z1, h, lo, hi, s = 1.6, gaps = []) {
    const run = (a, b, y, top) => { for (const [k, m] of [[-.1, lo], [.1, hi]]) this.B(x + k, y, (a + b) / 2, .2, top - y, b - a, { m, s }); if (!y) this.trim(x, (a + b) / 2, .44, b - a + .04); };
    let a = z0 - .03; for (const [g, e] of gaps) { run(a, g, 0, h); run(g, e, 2.6, h); a = e; } run(a, z1 + .03, 0, h); return this;
  }
  wallZ(z, x0, x1, h, lo, hi, s = 1.6, gaps = []) {
    const run = (a, b, y, top) => { for (const [k, m] of [[-.1, lo], [.1, hi]]) this.B((a + b) / 2, y, z + k, b - a, top - y, .2, { m, s }); if (!y) this.trim((a + b) / 2, z, b - a + .04, .44); };
    let a = x0 - .03; for (const [g, e] of gaps) { run(a, g, 0, h); run(g, e, 2.6, h); a = e; } run(a, x1 + .03, 0, h); return this;
  }
  trim(x, z, w, d) { if (this.def.trim) this.B(x, 0, z, w, .16, d, { c: this.def.trim, solid: false }); }
  plant(x, z, k = 1) { this.C(x, 0, z, .24 * k, .45 * k, { c: '#d96c47', r2: .32 * k }); for (let i = 0; i < 5; i++) this.S(x + Math.cos(i * 1.3) * .2 * k, (.75 + i * .13) * k, z + Math.sin(i * 1.3) * .2 * k, .3 * k, { m: 'leaves', solid: false }); }
  bench(x, z, c = '#8a5530', turn) { const [w, d] = turn ? [.55, 1.9] : [1.9, .55]; this.B(x, .38, z, w, .12, d, c); for (const k of [-.75, .75]) this.B(x + (turn ? 0 : k), 0, z + (turn ? k : 0), turn ? .5 : .12, .38, turn ? .12 : .5, '#22202a'); return this; }
  statue(x, z, h, c = '#f4f2ee') { this.B(x, 0, z, .9, h, .9, '#f3f0ea'); this.S(x, h + .48, z, .2, { c, sy: 1.3, solid: false }).S(x, h + .84, z, .17, { c, sy: 1.1, solid: false }); for (const k of [-1, 1]) this.C(x + k * .08, h, z, .06, .35, { c, solid: false }).C(x + k * .22, h + .35, z, .045, .35, { c, solid: false }); return this; }
  // which way the nearest solid surface faces at a point
  normal(p) { let bd = Math.abs(p.y), n = [0, 1, 0]; for (const b of this.sol) { if (p.x < b.x0 - .05 || p.x > b.x1 + .05 || p.y < b.y0 - .05 || p.y > b.y1 + .05 || p.z < b.z0 - .05 || p.z > b.z1 + .05) continue; for (const [d, q] of [[p.x - b.x0, [-1, 0, 0]], [b.x1 - p.x, [1, 0, 0]], [p.y - b.y0, [0, -1, 0]], [b.y1 - p.y, [0, 1, 0]], [p.z - b.z0, [0, 0, -1]], [b.z1 - p.z, [0, 0, 1]]]) if (Math.abs(d) < bd) { bd = Math.abs(d); n = q; } } return new THREE.Vector3(...n); }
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
      if (b.y1 - b.y0 < .6 || b.y0 > p.y + .5 || b.y1 < p.y + .55) continue;
      for (const [ax, sg] of [['x', 1], ['x', -1], ['z', 1], ['z', -1]]) {
        const o = ax === 'x' ? 'z' : 'x', pl = b[ax + (sg > 0 ? 1 : 0)], d = (p[ax] - pl) * sg;
        if (d < -.05 || d > bd || p[o] < b[o + 0] + .1 || p[o] > b[o + 1] - .1) continue;
        bd = d; best = { ax, sg, pl, o, lo: b[o + 0] + .12, hi: b[o + 1] - .12, y0: b.y0, y1: Math.min(b.y1 - .66, 2.4), box: b };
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
  name: 'Gallery After Hours', blurb: 'Seven rooms, a library and a sculpture court. Climb into a frame or pose as a statue.', size: [40, 30], start: [-.5, -3.8], entry: [18.6, 13.4],
  sky: ['#1b2140', '#39406b'], amb: 2.15, hemi: ['#fff6e8', '#b98d6a', .75], sun: ['#fff1d8', 1.5, [6, 14, 4]], trim: '#3b2a24', cam: [3.6, 1.7, -5.9, -2, 1.2, -13],
  build(w) {
    const H = 4; w.at0(-7, -5);
    w.floor(-6.5, -5, 13, 10, 'marble', 2).floor(6.5, 5, 13, 10, 'marble', 2).floor(6.5, -5, 13, 10, 'parquet', 1.6).floor(-6.5, 5, 13, 10, 'parquet', 1.6).ceil(7, H, 5, 40, 30, '#d9d2c6');
    w.wallZ(-9.9, -13, 0, H, 'damask', 'damask').wallZ(-9.9, 0, 13, H, 'teal', 'teal').wallZ(9.9, -13, 0, H, 'mustard', 'navy', 1.6, [[-7.4, -5.4]]).wallZ(9.9, 0, 13, H, 'plaster', 'navy', 1.6, [[5.9, 8]]);
    w.wallX(-12.9, -10, 0, H, 'damask', 'damask').wallX(-12.9, 0, 10, H, 'mustard', 'mustard').wallX(12.9, -10, 0, H, 'teal', 'coral', 1.6, [[-4.4, -1.6]]).wallX(12.9, 0, 10, H, 'plaster', 'coral', 1.6, [[5.6, 8.2]]);
    w.wallX(0, -9.7, -6.6, H, 'damask', 'teal').wallX(0, -3.6, -.2, H, 'damask', 'teal').wallX(0, .2, 3.6, H, 'mustard', 'plaster').wallX(0, 6.6, 9.7, H, 'mustard', 'plaster');
    w.wallZ(0, -12.7, -8.6, H, 'damask', 'mustard').wallZ(0, -5.6, .2, H, 'damask', 'mustard').wallZ(0, -.2, 5.6, H, 'teal', 'plaster').wallZ(0, 8.6, 12.7, H, 'teal', 'plaster');
    const gold = '#d8a63a', blk = '#22202a', wh = '#f8f5ee', wd = '#7a4a28';
    // red room
    w.P(-9, 1.0, -9.7, 2.4, 1.6, 's', 'art3', gold).P(-4.5, .5, -9.7, 2, 2.5, 's', 'art5', gold).P(-12.7, .7, -6.5, 3, 2, 'e', 'art6', gold).P(-12.7, .9, -2.6, 1.6, 2, 'e', 'art9', gold).P(-.2, .6, -1.9, 1.7, 2.1, 'w', 'art2', gold).P(-3, .9, -.2, 2.4, 1.5, 'n', 'art3', gold);
    // teal room
    w.P(3.4, .5, -9.7, 3.6, 2.4, 's', 'art1', blk).P(9, .4, -9.7, 2.6, 2.6, 's', 'art11', blk).P(12.7, .6, -6.8, 3.4, 2, 'w', 'art10', blk).P(.2, .5, -8.2, 2.2, 2.2, 'e', 'art4', blk).P(2.8, .7, -.2, 3, 2, 'n', 'art8', blk);
    // yellow room
    w.P(-9.5, .5, 9.7, 3.6, 2.2, 'n', 'art10', wh).P(-4, .5, 9.7, 2.4, 2.4, 'n', 'art7', wh).P(-12.7, .5, 3, 2.6, 2.6, 'e', 'art4', wh).P(-12.7, .5, 7.4, 2, 2.5, 'e', 'art2', wh).P(-.2, .6, 2, 2, 2, 'w', 'art11', wh).P(-2.9, .6, .2, 3, 2, 's', 'art6', wh);
    // white room
    w.P(3.6, .3, 9.7, 4.2, 2.8, 'n', 'art8', wd).P(9.2, .5, 9.7, 2, 2.5, 'n', 'art9', wd).P(12.7, .4, 3.2, 3.6, 2.4, 'w', 'art1', wd).P(.2, .6, 2, 1.8, 2.2, 'e', 'art5', wd).P(3, .7, .2, 3.4, 2, 's', 'art3', wd);
    // sculpture
    const plinth = (x, z, h = .6, c = '#f3f0ea') => w.B(x, 0, z, .9, h, .9, c), statue = (x, z, h) => w.statue(x, z, h);
    statue(-9.5, -5, .5); statue(-7.3, -5, .5); statue(3.8, 6.2, .5); statue(8.4, 6.2, .5); statue(6.1, 3.6, .7); plinth(-5.1, -5, .5);
    plinth(4, -5, .5); w.S(4, 1, -5, .5, '#e4572e'); plinth(6.6, -5, .5); w.B(6.6, .5, -5, .7, .9, .7, '#ffc914'); plinth(9.2, -5, .5); w.C(9.2, .5, -5, .45, 1.1, { c: '#17bebb', r2: .02 });
    for (let i = 0; i < 5; i++) w.B(-7 + (i % 2) * .16, i * .55, 5 - (i % 3) * .1, 1.5 - i * .22, .55, 1.5 - i * .22, ['#e4572e', '#17bebb', '#ffc914', '#3b5ba9', '#f29ca3'][i]);
    for (const [x, z] of [[-9.8, -7.6], [6.5, -7.6], [-3.4, 7.2], [10.6, 5]]) { w.B(x, .38, z, 1.9, .12, .55, '#8a5530'); w.B(x - .75, 0, z, .12, .38, .5, blk); w.B(x + .75, 0, z, .12, .38, .5, blk); }
    w.plant(-12.1, -9.1); w.plant(12.1, -9.1); w.plant(-12.1, 9.1); w.plant(12.1, 9.1); w.plant(-.8, -9.1, .8); w.plant(.8, 9.1, .8);
    for (const [x, z, m] of [[-10.6, -2.9, 'art7'], [-3.6, -7.4, 'art1'], [3, -2.4, 'art2'], [10, -7.4, 'art9'], [-10.4, 6.6, 'art3'], [-3.6, 3, 'art8'], [10.4, 2.2, 'art10']]) { w.B(x, 0, z, .16, 2.4, 2, '#f3f0ea'); w.P(x + .08, .5, z, 1.5, 1.5, 'e', m, blk).P(x - .08, .5, z, 1.5, 1.5, 'w', m, blk); }
    // east wing: stained glass and colour columns
    w.at0(0, 0); w.floor(13, -5, 14, 20, 'terrazzo', 2).floor(0, 10, 40, 10, 'carpet', 2.4);
    w.wallZ(-14.9, 6, 20, H, 'coral', 'coral').wallX(19.9, -15, 5, H, 'coral', 'coral').wallZ(4.9, 6, 20, H, 'coral', 'navy', 1.6, [[11.5, 14.5]]).wallZ(-5, 9.5, 16.5, H, 'coral', 'coral');
    [8, 11.2, 14.4, 17.6].forEach((x, i) => w.P(x, .5, -14.7, 2.1, 2.8, 's', i % 2 ? 'stained' : 'art5', gold)); [-12, -8.4, -1.4, 2.2].forEach((z, i) => w.P(19.7, .4, z, 2.4, 2.9, 'w', i % 2 ? 'art2' : 'stained', gold));
    w.P(11.2, .5, -5.2, 2.8, 2.1, 'n', 'art6', gold).P(14.9, .5, -5.2, 2.6, 2.1, 'n', 'art1', gold).P(13, .4, -4.8, 5.6, 2.6, 's', 'mural', gold).P(8.6, .5, 4.7, 3.6, 2.3, 'n', 'tapestry', gold).P(17.2, .5, 4.7, 3.6, 2.3, 'n', 'art8', gold).P(6.1, .6, -13.2, 2.4, 2, 'e', 'art4', gold).P(6.1, .6, -4.3, 2.6, 2, 'e', 'art11', gold);
    ['#e4572e', '#17bebb', '#ffc914', '#3b5ba9', '#f29ca3', '#76b041'].forEach((c, i) => { const x = 8.6 + (i % 3) * 4.3, z = i < 3 ? -11.2 : -1.2; w.C(x, 0, z, .42, 1.2 + (i % 3) * .5, c); w.S(x, 1.55 + (i % 3) * .5, z, .42, ['#ffc914', '#f29ca3', '#e4572e'][i % 3]); });
    for (const [x, z] of [[8.5, -7.6], [13, -8.2], [17.4, -7.6], [9, 2.4], [17, 2.2]]) w.statue(x, z, .5); w.bench(13, -13, '#e4572e').bench(13, 1.6, '#17bebb').bench(18.4, -5, '#8a5530', true); w.plant(19, -14); w.plant(19, 4); w.plant(7, -14); w.plant(7, 4);
    // south wing: library, tapestries and the sculpture court
    w.wallZ(14.9, -20, 20, H, 'navy', 'navy').wallX(-19.9, 5, 15, H, 'navy', 'navy').wallX(19.9, 5, 15, H, 'navy', 'navy').wallX(-5, 5.1, 14.8, H, 'navy', 'navy', 1.6, [[8.4, 11.2]]).wallX(7, 5.1, 14.8, H, 'navy', 'navy', 1.6, [[8.4, 11.2]]);
    const shelf = (x, z, wd) => { w.B(x, 0, z, wd, 2.7, .7, '#5a3320').P(x, .03, z + .35, wd - .04, 2.64, 's', 'library').P(x, .03, z - .35, wd - .04, 2.64, 'n', 'library'); };
    shelf(-17.4, 8, 3.6); shelf(-17.4, 11.6, 3.6); shelf(-9, 7.3, 3.6); shelf(-9, 12.4, 3.6); w.P(-16, .02, 14.7, 5.4, 3, 'n', 'library').P(-9, .02, 14.7, 5.4, 3, 'n', 'library').P(-19.7, .02, 10, 5, 3, 'e', 'library').P(-17, .5, 5.1, 3.6, 2.4, 's', 'tapestry', gold).P(-9.4, .5, 5.1, 2.8, 2.4, 's', 'art3', gold);
    w.B(-12.9, 0, 10, 1.4, .75, 2.4, '#7a4a28').B(-12.9, .75, 9.4, .5, .3, .35, '#a44a3f').B(-12.7, .75, 10.6, .4, .22, .5, '#2f5d62'); for (const [x, z, c] of [[-14.4, 9.4, '#a44a3f'], [-14.4, 10.8, '#c98b2b'], [-11.4, 9.2, '#2f5d62'], [-11.4, 10.8, '#a44a3f']]) w.B(x, 0, z, .6, .5, .6, c).B(x + (x < -13 ? -.26 : .26), .5, z, .1, .6, .6, c);
    [[-3, 7.2], [1, 7.2], [5, 7.2], [-3, 12.8], [1, 12.8], [5, 12.8]].forEach(([x, z], i) => i % 2 ? w.statue(x, z, .6) : (plinth(x, z, .6), i % 4 ? w.S(x, 1.15, z, .52, '#17bebb') : w.C(x, .6, z, .45, 1.4, { c: '#e4572e', r2: .1 })));
    w.P(1, .4, 14.7, 5.4, 2.6, 'n', 'tapestry', gold).P(-3.4, .5, 14.7, 1.8, 2.4, 'n', 'stained', gold).P(5.3, .5, 14.7, 1.8, 2.4, 'n', 'stained', gold).P(3, .5, 5.1, 3.4, 2.2, 's', 'art10', gold).P(-4.8, .5, 6.8, 2, 2.4, 'e', 'art9', gold).P(6.8, .5, 13, 2, 2.4, 'w', 'art5', gold);
    w.C(1, 0, 10, 1.5, .5, '#cfc7ba').C(1, .5, 10, .35, .9, '#cfc7ba').C(1, 1.4, 10, .8, .22, '#e4dccf');
    w.P(10, .5, 14.7, 3.4, 2.3, 'n', 'art6', gold).P(15, .5, 14.7, 4, 2.3, 'n', 'art3', gold).P(19.7, .5, 10, 4.6, 2.6, 'w', 'rainbow', gold).P(9.2, .5, 5.1, 2.6, 2.2, 's', 'art7', gold).P(17.3, .5, 5.1, 3, 2.2, 's', 'art1', gold);
    ['#e4572e', '#ffc914', '#3b5ba9', '#17bebb'].forEach((c, i) => { w.B(10 + i * 2.2, 0, 9 + (i % 2) * 2.6, 1.3, 1.5 + (i % 2) * .5, 1.3, c); w.B(10 + i * 2.2, 1.5 + (i % 2) * .5, 9 + (i % 2) * 2.6, .8, .8, .8, ['#17bebb', '#e4572e', '#f29ca3', '#ffc914'][i]); });
    w.bench(12, 13.6).bench(-1.2, 10, '#8a5530', true).bench(3.6, 10, '#8a5530', true); w.plant(-19, 14); w.plant(-5.8, 14); w.plant(19, 6); w.plant(7.9, 14);
  },
};

MAPS.downtown = {
  name: 'Downtown Dusk', blurb: 'A shopping street, back alleys and a market square with a ball court.', size: [32, 40], start: [0, -7], entry: [-14.5, -9],
  sky: ['#38246b', '#ff9a6b'], amb: 1.8, hemi: ['#ffd9c2', '#5a4a7a', 1.1], sun: ['#ffc38a', 2, [-9, 13, 7]], cam: [-12.6, 2.1, -6.4, -6.5, 1.4, -17],
  build(w) {
    w.at0(0, -9); w.floor(0, 0, 32, 7, 'asphalt', 3).floor(0, -7.2, 32, 7.6, 'paving', 2.4, .001).floor(0, 7.2, 32, 7.6, 'paving', 2.4, .001);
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
    const S = 10.4; row(-11.5, 9, 'bluebrick', 1.6, S); row(-4, 6, 'win3', 3, S); row(5, 8, 'brick', 1.6, S); row(13.5, 5, 'win1', 3, S);
    w.P(-11.5, .4, 9.8, 5.4, 2.7, 'n', 'graffiti').P(-4, 0, 9.8, 5.6, 3.3, 'n', 'laundry').P(13.5, 0, 9.8, 4.8, 3.2, 'n', 'books');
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
    w.B(-10.4, 0, 5.4, 1.6, .5, .5, '#8a5530').B(6.2, 0, 8.6, .8, .8, .8, { m: 'crate', s: .8 }).B(12.8, 0, 5.6, 1.6, .5, .5, '#8a5530').B(14.6, 0, 3.9, .5, 1.1, .5, '#2b50c8');
    // market square
    w.at0(0, 11); w.floor(0, 0, 32, 18, 'cobble', 2.2).B(0, 0, 8.9, 32, Hh, .2, { m: 'win1', s: 3 }).B(-15.9, 0, 0, .2, Hh, 18, { m: 'bluebrick', s: 1.6 }).B(15.9, 0, 0, .2, Hh, 18, { m: 'brick', s: 1.6 });
    w.P(-11.5, .3, -9, 7.4, 2.9, 's', 'mural', '#22223b').P(-4, .5, -9, 4.6, 2.4, 's', 'market', '#fff').P(5, .3, -9, 6.6, 2.7, 's', 'graffiti').P(13.5, .5, -9, 1.6, 2.2, 's', 'po3', '#22223b');
    w.P(-12.5, 0, 8.8, 6, 3.4, 'n', 'ramen').P(-5.4, 0, 8.8, 6, 3.4, 'n', 'books').P(2, 0, 8.8, 6, 3.4, 'n', 'coffee').P(8.4, .4, 8.8, 4.4, 2.6, 'n', 'flowers', '#fff').P(13.4, .4, 8.8, 3.6, 2.4, 'n', 'graffiti').P(-15.8, .4, -4.4, 6.4, 2.7, 'e', 'market', '#22223b').P(-15.8, .4, 4, 5, 2.4, 'e', 'rainbow', '#fff').P(15.8, .3, 0, 7, 2.8, 'w', 'mural', '#22223b');
    awn(-12.5, 6, 8.3, '#fff3da', '#d8323b'); awn(2, 6, 8.3, '#f3dfc1', '#5b3a29');
    const stall = (x, z, a, b, m) => { w.B(x, 0, z, 2.8, .95, 1.2, { m: 'crate', s: 1 }).P(x, .1, z + .6, 2.76, .84, 's', m).P(x, .1, z - .6, 2.76, .84, 'n', m); for (const [i, k] of [[-1.3, -.8], [1.3, -.8], [-1.3, .8], [1.3, .8]]) w.C(x + i, 0, z + k, .05, 2.3, { c: '#fff', solid: false }); for (let i = 0; i < 6; i++) w.B(x - 1.25 + i * .5, 2.3 + Math.min(i, 5 - i) * .1, z, .5, .1, 1.9, { c: i % 2 ? a : b, solid: false }); for (let i = 0; i < 9; i++) w.S(x - 1.1 + i * .27, 1.03, z + (i % 2 ? .25 : -.2), .13, { c: pickOf(['#e63946', '#ff9f1c', '#8ac926', '#ffca3a', '#9b5de5']), solid: false }); };
    stall(-11.6, -4.6, '#fff', '#e63946', 'fruit'); stall(-6.8, -4.6, '#fff', '#2a9d8f', 'flowers'); stall(-11.6, -.6, '#ffd84d', '#118ab2', 'market'); stall(-6.8, -.6, '#fff', '#ff9f1c', 'fruit'); stall(-11.6, 3.6, '#fff', '#8338ec', 'flowers');
    w.C(-1.2, 0, -1.4, 2, .55, '#b9ada0').C(-1.2, .5, -1.4, 1.75, .1, { c: '#5fc4e8', solid: false }).C(-1.2, .5, -1.4, .3, 1.3, '#cfc4b6').C(-1.2, 1.7, -1.4, .85, .2, '#cfc4b6').S(-1.2, 2.1, -1.4, .28, '#ff4b33');
    { const g = new THREE.PlaneGeometry(9, 6); g.rotateX(-TAU / 4); g.translate(9.6, .012, -3.4); w.add(g, 'court', '#fff', null, true); } for (const x of [5.4, 13.8]) { w.C(x, 0, -3.4, .1, 3, '#22223b'); w.B(x + (x < 9 ? .25 : -.25), 2.3, -3.4, .1, 1.1, 1.7, { c: '#fff', solid: false }); } w.B(9.6, 0, -6.9, 5, .45, .6, '#e8693f').B(9.6, 0, -7.6, 5, .9, .7, '#3a86c8');
    w.B(9.4, .4, 4.2, 5, 2.4, 2, '#2ec4b6').P(9.4, .4, 3.2, 5, 2.35, 'n', 'truck').P(9.4, .4, 5.2, 5, 2.35, 's', 'truck').B(12.5, .4, 4.2, 1.2, 1.5, 1.9, '#ff9f1c'); for (const x of [7.8, 12.2]) { wheel(x, 3.3); wheel(x, 5.1); }
    for (const [x, z] of [[-4, 4], [-1, 5.6], [2.4, 4], [14.2, 7.2], [-14.6, 7]]) { w.B(x, 0, z, 1.3, .5, 1.3, '#8c5a3c'); w.C(x, .4, z, .14, 1.6, { c: '#6b4226' }); w.S(x, 2.3, z, .85, { m: 'leaves', solid: false }).S(x + .5, 2.9, z + .2, .6, { m: 'leaves', solid: false }).S(x - .5, 2.8, z - .2, .6, { m: 'leaves', solid: false }); }
    w.bench(-3.4, -4.6, '#2a9d8f').bench(1.4, -4.6, '#e63946').bench(-5.4, 6.9).bench(5.2, 6.6); for (const [x, z] of [[4, 1.2], [5, 1.9], [4.4, 2.6]]) w.C(x, 0, z, .38, .75, '#fff').C(x, .75, z, .5, .06, '#ff9f1c');
    w.B(14.8, 0, 1.4, 1, 1, 1, { m: 'crate', s: 1 }).B(14.8, 1, 1.4, .8, .8, .8, { m: 'crate', s: .8 }).B(13.6, 0, 1.2, .9, .9, .9, { m: 'crate', s: .9 }).B(-1, 0, 7.9, .95, 1.95, .75, '#c02b40').P(-1, .02, 7.525, .93, 1.9, 'n', 'vending');
  },
};

MAPS.station = {
  name: 'Lantern Square Station', blurb: 'A platform with a waiting train, and a busy concourse of shops and lockers.', size: [30, 34], start: [0, -4], entry: [13, 14.5],
  sky: ['#20242e', '#20242e'], amb: 2.1, hemi: ['#f3fbff', '#8d8a80', .9], sun: ['#fff6df', 1.25, [4, 14, 6]], trim: '#173f5f', cam: [-3.6, 1.9, -.8, -7, 1.2, -10],
  build(w) {
    const H = 4; w.at0(0, -8);
    w.floor(0, 2.5, 30, 13, 'platform', 2.4).floor(0, -6.5, 30, 5, 'ballast', 2).ceil(0, H, 8, 30, 34, '#c3c9c4').floor(0, -3.6, 30, .7, 'tactile', .7, .01);
    w.wallZ(8.9, -15, 15, H, 'sub', 'sub', 1.4, [[-3.9, -1.3], [11.9, 14.3]]).wallZ(-8.9, -15, 15, H, 'sub', 'sub', 1.4).wallX(-14.9, -9, 9, H, 'mosaic', 'mosaic', 1.8).wallX(14.9, -9, 9, H, 'mosaic', 'mosaic', 1.8);
    for (const [a, b] of [[-14.8, -3.9], [-1.3, 11.9]]) w.B((a + b) / 2, 1.5, 8.68, b - a, .5, .05, { m: 'mosaic', s: .5, solid: false }); w.B(0, 3.2, 8.68, 29.6, .3, .05, { m: 'mosaic', s: .5, solid: false });
    // train
    w.B(-2, .35, -5.6, 21, 2.9, 2.4, '#dfe6ec').P(-7.25, .35, -4.4, 10.5, 2.9, 's', 'train').P(3.25, .35, -4.4, 10.5, 2.9, 's', 'train').B(-2, 3.25, -5.6, 21, .2, 2, '#8d98a3').B(-2, 0, -5.6, 20, .35, 1.8, '#23262e');
    w.B(12, 0, -5.6, 4.6, 1.6, 1.2, { m: 'crate', s: 1 }).B(11, 1.6, -5.6, 1, 1, 1, { m: 'crate', s: 1 });
    // columns
    for (let i = 0; i < 6; i++) { const x = -12.5 + i * 5, m = i % 2; w.B(x, 0, -1.6, .9, H, .9, { m: m ? 'mosaic' : 'sub', s: m ? .9 : 1.4 }).B(x, 0, -1.6, 1.02, .2, 1.02, { c: '#173f5f', solid: false }); if (!m) w.P(x, 1.9, -1.15, .9, .5, 's', 'station'); }
    // back wall
    w.P(-12, .4, 8.7, 1.5, 2.1, 'n', 'po1', '#173f5f').P(-9.9, .4, 8.7, 1.5, 2.1, 'n', 'po3', '#173f5f').P(-6, .7, 8.7, 3.2, 1.9, 'n', 'metro', '#173f5f').P(-2.6, 2.65, 8.7, 2.8, .5, 'n', 'station').P(3.6, .4, 8.7, 1.5, 2.1, 'n', 'po4', '#173f5f').P(5.7, .4, 8.7, 1.5, 2.1, 'n', 'po2', '#173f5f');
    w.P(-14.7, .5, 1, 4.6, 2.3, 'e', 'rainbow', '#f2b632').P(14.7, .4, 0, 5, 2.4, 'w', 'mural', '#f2b632').P(-14.7, .5, 6, 2.2, 2.2, 'e', 'art7', '#f2b632');
    for (let i = 0; i < 3; i++) { const x = 8 + i * 1.25; w.B(x, 0, 8.3, 1.1, 1.8, .7, '#1f6f8b').P(x, .02, 7.95, 1.08, 1.75, 'n', 'ticket'); }
    w.B(1.6, 0, 8.25, .95, 1.95, .75, '#c02b40').P(1.6, .02, 7.875, .93, 1.9, 'n', 'vending');
    // kiosk island
    w.B(1.5, 0, 3.6, 4, 1, 1.6, '#e76f51').B(1.5, 1, 4.2, 4, 1.4, .3, '#f4a261').P(1.5, 1.02, 4.05, 3.9, 1.35, 'n', 'kiosk').P(1.5, .3, 4.4, 3.9, 2, 's', 'kiosk').B(1.5, 2.4, 3.6, 4.4, .14, 2.1, { c: '#2a9d8f', solid: false }); w.P(1.5, .1, 2.8, 3.9, .85, 'n', 'station');
    for (const [x, z] of [[-10, 1.6], [-5, 1.6], [8, 1.6]]) { w.B(x, .4, z, 2.4, .12, .6, '#e2533b').B(x, .52, z + .28, 2.4, .6, .08, '#e2533b').B(x - 1, 0, z, .12, .4, .5, '#22303c').B(x + 1, 0, z, .12, .4, .5, '#22303c'); }
    for (let i = 0; i < 4; i++) { const x = -9 + i * .85; w.B(x, 0, 5, .55, .95, .3 + i % 2 * .2, ['#3b5ba9', '#f2b632', '#2a9d8f', '#e2533b'][i]); w.B(x, .95, 5, .3, .3, .05, { c: '#22303c', solid: false }); }
    for (let i = 0; i < 5; i++) { w.B(8 + i * 1.1, 0, 4.4, .25, 1, 1.4, '#aab6c0').B(8 + i * 1.1, .85, 4.4, .27, .16, 1.42, { c: '#e2334d', solid: false }); }
    w.plant(-14, 7.9); w.plant(14, 3.2); w.plant(-4.6, 7.9, .7); w.C(-7.6, 0, -2.4, .28, .9, '#2a9d8f'); w.C(4.8, 0, -2.4, .28, .9, '#f2b632');
    for (const [x, z, c] of [[-12.6, 4.2, '#e2533b'], [-12, 4.6, '#3b5ba9'], [5.6, 6.4, '#2a9d8f'], [6.2, 6.7, '#f2b632'], [-5.4, 3.9, '#8d98a3']]) w.B(x, 0, z, .55, .85, .4, c);
    // concourse
    w.at0(0, 9); w.floor(0, 0, 30, 16, 'hexfloor', 2.6).wallZ(7.9, -15, 15, H, 'sub', 'sub', 1.4).wallX(-14.9, -8, 8, H, 'coral', 'coral').wallX(14.9, -8, 8, H, 'mosaic', 'mosaic', 1.8);
    w.P(-9.6, .1, -7.9, 6, 2.6, 's', 'lockers', '#173f5f').P(4.4, .6, -7.9, 6.4, 2.5, 's', 'depart', '#f2b632').P(.2, .4, -7.9, 1.5, 2.1, 's', 'po2', '#173f5f').P(9.8, .4, -7.9, 1.5, 2.1, 's', 'po1', '#173f5f');
    w.P(-11, 0, 7.7, 6, 3.4, 'n', 'coffee').P(-4.4, 0, 7.7, 5.6, 3.3, 'n', 'flowers').P(2.6, 0, 7.7, 6, 3.4, 'n', 'books').P(10.4, .4, 7.7, 6.6, 2.6, 'n', 'lockers', '#173f5f').P(-14.7, .3, 0, 7.6, 2.8, 'e', 'mural', '#fff').P(14.7, .4, 1, 5.6, 2.6, 'w', 'metro', '#f2b632').P(14.7, .5, -4.4, 2.2, 2.4, 'w', 'stained', '#f2b632');
    const col = (x, z, m) => w.B(x, 0, z, 1, H, 1, { m, s: 1 }); col(-8.4, -3.2, 'mosaic'); col(-1, -3.2, 'coral'); col(6.4, -3.2, 'mosaic'); col(-8.4, 3.4, 'coral'); col(-1, 3.4, 'mosaic'); col(6.4, 3.4, 'coral');
    for (const x of [-12.6, -11.3]) w.B(x, 0, -4.6, 1.2, 2, .9, '#ff5d8f').P(x, .02, -4.15, 1.16, 1.95, 's', 'booth').P(x, .02, -5.05, 1.16, 1.95, 'n', 'booth');
    const island = (x, z, m, c) => { w.B(x, 0, z, 4.2, 2.3, 1.6, c).P(x, .05, z + .8, 4.1, 2.2, 's', m).P(x, .05, z - .8, 4.1, 2.2, 'n', m).B(x, 2.3, z, 4.6, .16, 2, { c: '#fff', solid: false }); }; island(-4.8, 0, 'kiosk', '#f4a261'); island(2.7, 0, 'flowers', '#3d6b4f'); island(10.4, -.6, 'coffee', '#5b3a29');
    for (let i = 0; i < 6; i++) w.B(-13.6, 0, 1.6 + i * .5, 1.8, .3 + i * .3, .5, i % 2 ? '#aab6c0' : '#8d98a3'); w.B(-12.6, 0, 3, .14, 2.4, 3.4, '#1f6f8b');
    for (const [x, z, c] of [[-4.8, 4.6, '#e2533b'], [2.7, 4.6, '#2a9d8f'], [10.4, 3.4, '#f2b632'], [2.7, -5, '#3b5ba9']]) w.B(x, .4, z, 2.6, .12, .6, c).B(x, .52, z + .28, 2.6, .6, .08, c).B(x - 1.1, 0, z, .12, .4, .5, '#22303c').B(x + 1.1, 0, z, .12, .4, .5, '#22303c');
    for (const [x, z, c, h] of [[-6.9, -5.8, '#e2533b', .9], [-6.3, -5.6, '#f2b632', .7], [8.3, 1.6, '#2a9d8f', .95], [8.9, 1.9, '#8338ec', .7], [-2.6, 5.4, '#3b5ba9', .9], [12.8, 5.2, '#ff924c', .8], [13.3, 4.7, '#e2533b', 1]]) w.B(x, 0, z, .6, h, .4, c).B(x, h, z, .3, .25, .05, { c: '#22303c', solid: false });
    w.plant(-14, -7); w.plant(14, -7); w.plant(-14, 7); w.plant(14, 7); w.plant(-7.6, 7, .8); w.plant(6.2, 7, .8); w.C(4.9, 0, 2.9, .28, .9, '#e2533b'); w.C(-6.8, 0, 2.9, .28, .9, '#2a9d8f');
  },
};

MAPS.toys = {
  name: 'Blockytown Toy Shop', blurb: 'Giant blocks, a ball pit, a castle, a plush jungle and an arcade.', size: [40, 30], start: [-7.5, .6], entry: [18.5, 13.4],
  sky: ['#8fd3ff', '#e9f8ff'], amb: 2.25, hemi: ['#ffffff', '#e0a36a', .8], sun: ['#fff3d6', 1.35, [5, 14, 7]], trim: '#fff', cam: [2.6, 2.2, -4.7, -2.5, 1, -14],
  build(w) {
    const H = 4.2; w.at0(-7, -5);
    w.floor(0, 0, 26, 20, 'planks', 2.4).floor(-6.5, 4.6, 7, 7, 'road', 7, .01).floor(7.2, -4.6, 8, 7, 'foam', 2, .01).ceil(7, H, 5, 40, 30, '#fff4e2');
    w.wallZ(-9.9, -13, -2, H, 'dots', 'dots', 2).wallZ(-9.9, -2, 13, H, 'stars', 'stars', 2).wallZ(9.9, -13, 13, H, 'candy', 'stars', 1.8, [[-1.2, 1.8]]).wallX(-12.9, -10, 10, H, 'candy', 'candy', 1.4).wallX(12.9, -10, 10, H, 'dots', 'candy', 1.8, [[-1.6, 1.6]]);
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
    blk(12, 0, 8, 1.1, 2); blk(-12, 0, -8.8, 1.3, 3); blk(-12, 1.3, -8.8, 1, 0); for (const [x, z, c] of [[-1.6, -3, '#ff595e'], [3, -3, '#8ac926'], [-6.5, 8.6, '#1982c4']]) w.S(x, .5, z, .5, c);
    // castle hall
    w.at0(0, 0); w.floor(13, -5, 14, 20, 'puzzle', 3).floor(0, 10, 40, 10, 'planks', 2.4);
    w.wallZ(-14.9, 6, 20, H, 'dots', 'dots', 2).wallX(19.9, -15, 5, H, 'stars', 'stars', 2).wallZ(4.9, 6, 20, H, 'dots', 'candy', 1.8, [[11.4, 14.6]]);
    w.P(13, .2, -14.7, 8.6, 3.3, 's', 'castle').P(8, .5, 4.7, 3, 2.4, 'n', 'plush', '#fff').P(17.4, .5, 4.7, 3.4, 2.4, 'n', 'toys').P(19.7, .4, -10, 5.6, 2.8, 'w', 'jungle', '#ffca3a').P(19.7, .4, -1, 5.6, 2.8, 'w', 'rainbow', '#fff').P(6.1, .4, -12, 4, 2.6, 'e', 'plush', '#fff');
    for (const [x, z] of [[10, -10.4], [16, -10.4], [10, -5.6], [16, -5.6]]) { w.C(x, 0, z, .85, 2.9, { c: '#c8b6e8', m: 'castle' }).C(x, 2.9, z, 1, .9, { c: '#ff8fa8', r2: .05, solid: false }); }
    for (const [x, z, a, b] of [[13, -10.4, 4.3, .5], [10, -8, .5, 3.1], [16, -8, .5, 3.1]]) { w.B(x, 0, z, a, 1.7, b, { m: 'castle', s: 2 }); for (let i = 0; i < 4; i++) w.B(x + (a > b ? (i - 1.5) * 1.1 : 0), 1.7, z + (b > a ? (i - 1.5) * .8 : 0), .5, .35, .5, { c: '#d5c6f0', solid: false }); } w.B(11.3, 0, -5.6, 1, 1.7, .5, { m: 'castle', s: 2 }).B(14.7, 0, -5.6, 1, 1.7, .5, { m: 'castle', s: 2 }).B(13, 0, -8.4, 1, .5, 1, '#ffca3a').B(13, .5, -8.8, 1, 1.2, .2, '#ff595e');
    ['#ff595e', '#1982c4', '#8ac926', '#ffca3a'].forEach((c, i) => { const x = 8 + i * 2.5; w.B(x, .2, -.6, 2, 1, 1.2, c).B(x, 0, -.6, 1.6, .2, 1, '#22223b'); if (!i) w.B(x - .4, 1.2, -.6, .9, .8, 1.1, c).C(x + .6, 1.2, -.6, .2, .6, '#22223b'); else w.B(x, 1.2, -.6, 1.6, .5, .9, pickOf(['#ff924c', '#b48cff', '#4cc9f0'])); });
    blk(18.6, 0, -13.4, 1.3, 1); blk(17.2, 0, -13.6, 1.1, 4); blk(18.5, 1.3, -13.4, 1.1, 2); blk(7.2, 0, 3.4, 1.2, 5); blk(18.6, 0, 3.2, 1.2, 3); w.S(8, .7, -13.2, .7, '#ff924c'); w.S(7.6, .45, 1.4, .45, '#8ac926'); w.S(18.8, .55, -5, .55, '#1982c4');
    // plush jungle and arcade
    w.wallZ(14.9, -20, 20, H, 'dots', 'dots', 2).wallX(-19.9, 5, 15, H, 'candy', 'candy', 1.8).wallX(19.9, 5, 15, H, 'stars', 'stars', 2).wallX(3.5, 5.1, 14.8, H, 'dots', 'stars', 2, [[8.6, 11.4]]);
    w.P(-14.5, .3, 14.7, 8, 3.2, 'n', 'jungle').P(-5, .3, 14.7, 7.4, 3.2, 'n', 'plush').P(-19.7, .4, 10, 5.4, 2.8, 'e', 'jungle', '#ffca3a').P(-15, .4, 5.1, 6, 2.7, 's', 'plush', '#fff').P(-1.6, .4, 5.1, 3.4, 2.7, 's', 'toys').P(7.8, .4, 14.7, 5, 2.8, 'n', 'rainbow', '#fff').P(16, .4, 14.7, 5, 2.8, 'n', 'toys').P(19.7, .4, 9.4, 4, 2.6, 'w', 'abc', '#fff').P(8.6, .4, 5.1, 4, 2.6, 's', 'art1', '#fff');
    for (const [x, z] of [[-17, 7.6], [-12.4, 8.2], [-8, 12.2], [-16.4, 12], [-2, 12.4]]) { w.C(x, 0, z, .3, 2, '#8c5a26'); for (let i = 0; i < 6; i++) w.S(x + Math.cos(i) * .7, 2.1 + (i % 2) * .4, z + Math.sin(i) * .7, .6, { m: 'leaves', solid: false }); }
    const pet = (x, z, c, l) => { w.S(x, .6, z, .62, c).S(x, 1.45, z, .46, c).S(x - .3, 1.85, z, .17, { c, solid: false }).S(x + .3, 1.85, z, .17, { c, solid: false }).S(x, .6, z + .26, .42, { c: l, solid: false }).S(x, 1.38, z + .3, .2, { c: l, solid: false }).S(x - .16, 1.56, z + .4, .055, { c: '#222', solid: false }).S(x + .16, 1.56, z + .4, .055, { c: '#222', solid: false }); }; pet(-14.4, 9.8, '#ff924c', '#ffe3c2'); pet(-10, 9.6, '#8d99ae', '#edf2f4'); pet(-5, 8.4, '#7ac7a0', '#e4fff1'); pet(1.6, 13.4, '#ff8fa8', '#fff0f4'); pet(-18.6, 9.6, '#ffca3a', '#fff6d6');
    for (let i = 0; i < 5; i++) for (const z of [8.2, 11.6]) { const x = 6.4 + i * 2.5; w.B(x, 0, z, .95, 1.9, .8, '#5a2ca0').P(x, .02, z + .4, .93, 1.86, 's', 'arcade').P(x, .02, z - .4, .93, 1.86, 'n', 'arcade'); }
    for (const [x, z, c] of [[5, 13.4, '#ff595e'], [11.5, 13.6, '#8ac926'], [18.8, 7, '#ffca3a'], [-3.6, 10.6, '#b48cff'], [0, 7.4, '#1982c4']]) w.C(x, 0, z, .5, .55, c);
  },
};
