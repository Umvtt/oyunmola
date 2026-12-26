'use strict';
/* Uçan İnek, pictures. Every object goes through pic(): the stand-in painted here is replaced by resim/<name>.webp as soon as that file exists. */
/* the pictures that are in resim/. A new one (keci, domuz, fil: whole flying animals; kumes, balon, ucak, ufo ...) only has to be added here */
const PICS = ['inek', 'inek-saskin', 'inek-roket', 'kaz', 'mancinik', 'mancinik-kol', 'trambolin', 'traktor', 'ciftci', 'saman', 'koyun-ucan', 'a-koy'];
const blob = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };

/* ---------- animals: body, head with four faces, leg. g = weight, gas = extra gas, v = start speed, z = bounce ---------- */
const HAYVAN = {
  inek: { ad: 'İnek', fiyat: 0, g: 1, gas: 0, v: 1, z: 1, col: '#f6efe6', spot: '#4a2a1c', nose: '#f2a0a0', leg: '#e9ddcf', hoof: '#3a2418', horn: 1, udder: 1, ear: '#5b3524', not: 'Dengeli' },
  keci: { ad: 'Keçi', fiyat: 120, g: .97, gas: -1, v: 1, z: 1.14, col: '#b98a5a', spot: '#7c5633', nose: '#e8c9a4', leg: '#8d653d', hoof: '#2d1c12', horn: 2, beard: 1, ear: '#8d653d', not: 'Çok zıplar' },
  domuz: { ad: 'Domuz', fiyat: 220, g: 1.05, gas: 2, v: 1, z: .97, col: '#ff9fae', spot: '#f2808f', nose: '#ff7d92', leg: '#f58a9b', hoof: '#7a3a44', snout: 1, ear: '#f2808f', not: 'Gazı bol' },
  koyun: { ad: 'Koyun', fiyat: 330, g: .82, gas: 0, v: .97, z: 1, col: '#fff7ea', spot: '#f1e2cd', nose: '#5a4038', leg: '#4b342c', hoof: '#251711', wool: 1, face: '#5a4038', ear: '#4b342c', not: 'Süzülür' },
  fil: { ad: 'Fil', fiyat: 450, g: 1.1, gas: 1, v: 1.12, z: 1.02, heavy: 1, big: 1.22, col: '#8fa3b8', spot: '#7b90a6', nose: '#8fa3b8', leg: '#7b90a6', hoof: '#e8dcc8', trunk: 1, ear: '#7b90a6', not: 'Çamur durduramaz' },
  uzay: { ad: 'Uzaylı İnek', fiyat: -1, g: .8, gas: 2, v: 1.06, z: 1.06, col: '#8ff06a', spot: '#3d9a3a', nose: '#d5ff9a', leg: '#6bd04e', hoof: '#1d4a2a', antenna: 1, udder: 1, ear: '#3d9a3a', not: 'Aydan geldi' }
};
const file = (id, part) => (id === 'koyun' ? 'koyun-ucan-' : id + '-') + part;
const Skins = {};
function skin(id) {
  if (Skins[id]) return Skins[id]; const s = HAYVAN[id];
  return (Skins[id] = { s, body: pic(file(id, 'govde'), 124, 84, (c) => bodyArt(c, s)), leg: pic(file(id, 'bacak'), 26, 54, (c) => legArt(c, s)), whole: cache(() => null),
    head: [0, 1, 2, 3].map((f) => pic(has(file(id, ['kafa', 'kafa-saskin', 'kafa-mutlu', 'kafa-saskin'][f])) ? file(id, ['kafa', 'kafa-saskin', 'kafa-mutlu', 'kafa-saskin'][f]) : file(id, 'kafa'), 104, 100, (c) => headArt(c, s, f))) });
}
function bodyArt(c, s) {
  if (s.udder) { gBall(c, 42, 68, 15, '#ff9db0', 12); c.fillStyle = '#ff7f98'; for (const x of [34, 42, 50]) { c.beginPath(); c.roundRect(x - 3, 74, 6, 9, 3); c.fill(); } }
  if (s.wool) { for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; gBall(c, 62 + Math.cos(a) * 44, 41 + Math.sin(a) * 24, 17, s.col); } gBall(c, 62, 40, 42, s.col, 28); return; }
  const g = c.createRadialGradient(46, 18, 6, 60, 42, 66); g.addColorStop(0, '#fff'); g.addColorStop(.25, s.col); g.addColorStop(.72, shade(s.col, -.1)); g.addColorStop(1, shade(s.col, -.5)); c.fillStyle = g; c.beginPath(); c.moveTo(6, 40); c.bezierCurveTo(4, 6, 34, 6, 62, 8); c.bezierCurveTo(96, 6, 120, 14, 118, 42); c.bezierCurveTo(118, 70, 90, 78, 60, 76); c.bezierCurveTo(26, 78, 6, 70, 6, 40); c.fill();
  c.save(); c.clip(); c.fillStyle = s.spot; if (s.snout || s.trunk) { c.globalAlpha = .4; blob(c, 60, 70, 46, 14); } else if (s.beard) { c.globalAlpha = .6; blob(c, 62, 8, 50, 13); } else { blob(c, 30, 24, 21, 17, .4); blob(c, 82, 52, 24, 17, -.3); blob(c, 74, 10, 14, 9); blob(c, 14, 58, 12, 10); } c.globalAlpha = .3; c.fillStyle = '#ff8a3c'; blob(c, 62, 86, 60, 18); c.globalAlpha = .55; c.fillStyle = '#fff'; blob(c, 48, 15, 24, 4.5, -.06); c.restore();
}
function legArt(c, s) { const g = c.createLinearGradient(3, 0, 23, 0); g.addColorStop(0, shade(s.leg, .3)); g.addColorStop(.5, s.leg); g.addColorStop(1, shade(s.leg, -.4)); c.fillStyle = g; c.beginPath(); c.roundRect(4, 0, 18, 46, 9); c.fill(); gBox(c, 2, 39, 22, 14, 5, s.hoof); }
/* face: 0 calm, 1 scared, 2 happy, 3 dizzy */
function headArt(c, s, f) {
  const col = s.face || s.col, X = 48, Y = 46;
  if (s.trunk) { gBall(c, 18, 46, 20, s.ear, 27); gBall(c, 18, 46, 13, '#d8a5b0', 19); } else for (const q of [[-1, 14], [1, 82]]) { c.save(); c.translate(q[1], 34); c.rotate(q[0] * .5); gBall(c, 0, 0, 15, s.ear, 8); c.restore(); }
  if (s.horn === 1) for (const q of [-1, 1]) { c.strokeStyle = '#ffe2b0'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + q * 19, 20); c.quadraticCurveTo(X + q * 29, 16, X + q * 26, 6); c.stroke(); }
  if (s.horn === 2) for (const q of [-1, 1]) { c.strokeStyle = '#6e533d'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + q * 20, 24); c.bezierCurveTo(X + q * 30, 2, X + q * 44, 6, X + q * 42, 26); c.stroke(); c.strokeStyle = 'rgba(255,230,190,.35)'; c.lineWidth = 3; c.stroke(); }
  if (s.antenna) for (const q of [-1, 1]) { line(c, '#3d9a3a', 4, X + q * 12, 18, X + q * 22, 7); gBall(c, X + q * 22, 7, 6, '#ffe14d'); }
  gBall(c, X, Y, 35, col, 33); if (!s.face && !s.trunk && !s.snout) { c.save(); c.beginPath(); c.ellipse(X, Y, 35, 33, 0, 0, TAU); c.clip(); c.fillStyle = s.spot; blob(c, X + 24, 26, 20, 22, .4); c.restore(); }
  if (s.wool) for (let i = -2; i < 3; i++) gBall(c, X + i * 12, 17 + Math.abs(i) * 4, 11, s.col);
  // eyes
  const ey = 36, big = f === 1 ? 14.5 : 12;
  for (const q of [-1, 1]) { const x = X + 3 + q * 14; if (f === 2) { c.strokeStyle = s.face ? '#fff' : '#1b0d06'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(x, ey + 5, 9, PI * 1.12, PI * 1.88); c.stroke(); continue; }
    c.fillStyle = '#fff'; blob(c, x, ey, big * .88, big); c.strokeStyle = 'rgba(40,20,10,.4)'; c.lineWidth = 1.5; c.stroke(); if (f === 3) { line(c, '#1b0d06', 4, x - 6, ey - 6, x + 6, ey + 6); line(c, '#1b0d06', 4, x + 6, ey - 6, x - 6, ey + 6); } else { c.fillStyle = '#1b0d06'; blob(c, x + (f ? -q * 2 : 3), ey + 1, f ? 4 : 6.5, f ? 4 : 6.5); c.fillStyle = '#fff'; blob(c, x + (f ? -q * 2 - 1 : 1), ey - 2, 2, 2); }
  }
  // mouth and nose
  const my = 64; if (s.trunk) { c.strokeStyle = shade(s.col, -.12); c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + 8, 52); if (f === 1) c.bezierCurveTo(X + 20, 80, X + 40, 70, X + 38, 44); else c.bezierCurveTo(X + 14, 84, X + 28, 92, X + 40, 80); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 5; c.stroke(); if (f) { c.fillStyle = '#7a1d25'; blob(c, X - 6, 70, 9, f === 1 ? 11 : 6); } return; }
  if (f === 1 || f === 3) { gBall(c, X + 4, my + 14, 23, s.nose, 21); c.fillStyle = '#6b141d'; blob(c, X + 5, my + 17, 16, 14); c.fillStyle = '#ff6b7d'; c.beginPath(); c.moveTo(X, my + 20); c.quadraticCurveTo(X + 26, my + 10, X + 37, my + 24); c.quadraticCurveTo(X + 40, my + 36, X + 28, my + 32); c.quadraticCurveTo(X + 18, my + 28, X + 2, my + 30); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(X - 3, my + 3, 8, 7, 2); c.roundRect(X + 6, my + 3, 8, 7, 2); c.fill(); }
  gBall(c, X + 5, my, s.snout ? 19 : 26, s.nose, s.snout ? 14 : 15); c.fillStyle = shade(s.nose, -.6); blob(c, X - 3, my - 3, 3.6, 4.6); blob(c, X + 13, my - 3, 3.6, 4.6);
  if (f === 0) { c.strokeStyle = shade(s.nose, -.6); c.lineWidth = 3; c.beginPath(); c.arc(X + 5, my, 12, .5, PI - .5); c.stroke(); } if (f === 2) { c.fillStyle = '#7a1d25'; c.beginPath(); c.arc(X + 5, my + 9, 14, 0, PI); c.fill(); c.fillStyle = '#ff7f90'; blob(c, X + 6, my + 19, 8, 6); }
  if (s.beard) { const y = my + 11 + (f === 1 || f === 3 ? 15 : 0); poly(c, '#8a6340', X - 8, y, X + 16, y, X + 12, y + 14, X + 8, y + 9, X + 5, y + 22, X + 1, y + 10, X - 4, y + 15); }
}
/* whole flying animals from real pictures. pose 0 calm, 1 scared, 2 with a rocket. The cheese-moon cow is the cow in green */
const WHOLE = { inek: ['inek', 'inek-saskin', 'inek-roket'], uzay: ['inek', 'inek-saskin', 'inek-roket'], koyun: ['koyun-ucan'], keci: ['keci'], domuz: ['domuz'], fil: ['fil'] }, HEADTOP = [[55, -34, .15], [38, -40, .3], [52, -34, .2]], wholes = {};
function wholePic(id, pose) {
  const L = WHOLE[id], name = has(L[pose]) ? L[pose] : L[0]; if (!has(name)) return null; const key = id + name;
  return (wholes[key] ||= cache(() => { const i = IMG[name], k = id === 'koyun' ? .6 : .56, w = i.width * k, h = i.height * k, q = 1.22; return stamp(w * q, h * q, (c) => { c.drawImage(i, 0, 0, w * q, h * q); if (id === 'uzay') { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#86f05a'; c.fillRect(0, 0, w * q, h * q); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0, w * q, h * q); } }); }))();
}
/* helmets, by level of the helmet upgrade */
const HELM = ['', '#c98b4a', '#4fae5b', '#2f78e0', '#e02a2a', '#8a4fd6', '#f0b52a'], helm = cache(() => HELM.map((col, i) => (i ? stamp(66, 40, (c) => { if (i === 1) { gBox(c, 8, 6, 50, 30, 12, '#b9c2cc'); gBox(c, 2, 26, 62, 10, 5, '#8d98a5'); line(c, '#8d98a5', 4, 8, 14, 1, 20); line(c, '#8d98a5', 4, 58, 14, 65, 20); return; } gBall(c, 33, 33, 30, col, 29); c.clearRect(0, 34, 66, 10); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.roundRect(28, 5, 10, 29, 4); c.fill(); gBox(c, 1, 29, 64, 8, 4, shade(col, -.25)); }) : null)));

/* ---------- things on the field. w, h in stage units, they stand on the ground ---------- */
const wheel = (c, x, y, r) => { gBall(c, x, y, r, '#2b211d'); gBall(c, x, y, r * .5, '#ffc12e'); c.fillStyle = '#7a4a10'; blob(c, x, y, r * .15, r * .15); };
const P = {
  trambolin: pic('trambolin', 150, 62, (c) => { for (const x of [16, 52, 98, 134]) line(c, '#59606b', 7, x, 20, x + (x < 75 ? -6 : 6), 58); gBall(c, 75, 20, 73, '#2f78e0', 15); c.fillStyle = '#16233d'; blob(c, 75, 18, 60, 10); c.fillStyle = 'rgba(120,200,255,.45)'; blob(c, 62, 15, 34, 4); }, 1),
  traktor: pic('traktor', 170, 128, (c) => { gBox(c, 66, 46, 92, 46, 12, '#e2331f'); gBox(c, 20, 60, 70, 36, 10, '#c4230f'); c.fillStyle = 'rgba(255,220,170,.35)'; c.fillRect(34, 20, 42, 42); line(c, '#8f1a0a', 7, 30, 62, 34, 14, 82, 14, 84, 50); gBox(c, 24, 6, 68, 12, 6, '#e2331f'); line(c, '#3a332f', 8, 128, 46, 128, 18); gBox(c, 146, 52, 14, 14, 6, '#ffe9a0'); wheel(c, 44, 92, 35); wheel(c, 136, 104, 23); gBall(c, 58, 40, 12, '#e8a97c'); gBox(c, 42, 24, 32, 9, 4, '#e8c46a'); }, 1),
  ciftci: pic('ciftci', 118, 150, (c) => { gBox(c, 32, 116, 20, 30, 7, '#5b3a22'); gBox(c, 66, 116, 20, 30, 7, '#5b3a22'); line(c, '#d9483a', 15, 26, 74, 8, 96); line(c, '#d9483a', 15, 92, 74, 110, 60); gBall(c, 8, 99, 9, '#e8a97c'); gBall(c, 111, 55, 9, '#e8a97c'); gBall(c, 59, 90, 44, '#d9483a', 40); c.save(); c.beginPath(); c.ellipse(59, 90, 44, 40, 0, 0, TAU); c.clip(); gBox(c, 24, 84, 70, 50, 14, '#2f5fae'); c.fillStyle = '#2f5fae'; c.fillRect(34, 52, 10, 40); c.fillRect(74, 52, 10, 40); c.restore(); gBall(c, 59, 100, 5, '#ffd23e'); gBall(c, 59, 36, 24, '#e8a97c', 25); gEyes(c, 61, 31, 7, 9); c.fillStyle = '#6b4023'; blob(c, 53, 46, 10, 5, -.2); blob(c, 69, 46, 10, 5, .2); gBall(c, 62, 40, 6, '#e08a66'); gBall(c, 59, 17, 32, '#e8c46a', 7); gBox(c, 41, 2, 36, 16, 8, '#e8c46a'); }, 1),
  saman: pic('saman', 128, 88, (c) => { gBall(c, 64, 72, 62, '#dba23a', 60); c.clearRect(0, 86, 128, 40); for (let i = 0; i < 60; i++) { const x = 10 + (i * 37) % 108, y = 26 + (i * 53) % 58; line(c, i % 2 ? '#ffd676' : '#a86f1c', 2, x, y, x + (i % 5) * 3 - 6, y + 11); } }, 1),
  gubre: pic('gubre', 112, 70, (c) => { gBall(c, 56, 58, 52, '#6b4020', 20); gBall(c, 54, 40, 36, '#7a4a26', 17); gBall(c, 57, 23, 22, '#8a552c', 13); gBall(c, 60, 10, 9, '#8a552c', 8); gEyes(c, 57, 38, 8, 11); c.strokeStyle = '#2b170b'; c.lineWidth = 3; c.beginPath(); c.arc(58, 50, 8, .2, PI - .2); c.stroke(); }, 1),
  kumes: pic('kumes', 136, 116, (c) => { gBox(c, 18, 46, 100, 58, 5, '#b8632c'); for (let x = 32; x < 116; x += 15) line(c, 'rgba(60,25,8,.45)', 2, x, 50, x, 100); poly(c, '#7a1f12', 4, 50, 68, 4, 132, 50); poly(c, '#c0392b', 12, 48, 68, 10, 124, 48); gBox(c, 26, 102, 9, 14, 2, '#5b3014'); gBox(c, 100, 102, 9, 14, 2, '#5b3014'); c.fillStyle = '#2b1208'; blob(c, 68, 76, 19, 20); gBall(c, 68, 80, 13, '#fff3e0'); poly(c, '#ffb02e', 78, 77, 90, 81, 78, 85); c.fillStyle = '#e02a2a'; blob(c, 68, 67, 5, 5); c.fillStyle = '#111'; blob(c, 73, 77, 2.4, 2.4); }, 1),
  suru: pic('koyun-ucan', 84, 72, (c) => { for (const x of [24, 34, 50, 60]) gBox(c, x - 4, 50, 8, 21, 3, '#3a2a24'); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; gBall(c, 40 + Math.cos(a) * 24, 36 + Math.sin(a) * 15, 13, '#fff4e2'); } gBall(c, 40, 35, 25, '#fff7ea', 18); gBall(c, 66, 28, 14, '#5a4038', 16); gEyes(c, 68, 24, 5.5, 6); }, 1),
  camur: stamp0(190, 34, (c) => { gBall(c, 95, 18, 93, '#5a3518', 14); c.fillStyle = '#6f4522'; blob(c, 80, 15, 60, 7); c.fillStyle = 'rgba(255,210,160,.4)'; blob(c, 66, 12, 24, 2.5); for (const [x, y, r] of [[40, 20, 6], [120, 13, 7], [148, 20, 4]]) gBall(c, x, y, r, '#7a5029'); }),
  // in the air
  kaz: pic('kaz', 74, 56, (c) => { gBall(c, 30, 34, 24, '#f4f1ec', 14); line(c, '#f4f1ec', 9, 48, 30, 58, 14); gBall(c, 60, 13, 9, '#f4f1ec'); poly(c, '#ff9d2e', 67, 9, 74, 14, 66, 17); c.fillStyle = '#111'; blob(c, 62, 11, 2.2, 2.6); poly(c, '#d8d2c8', 6, 30, 0, 24, 12, 38); }),
  kanat: stamp0(40, 34, (c) => { c.fillStyle = '#dcd5ca'; c.beginPath(); c.moveTo(4, 32); c.quadraticCurveTo(2, 4, 30, 2); c.quadraticCurveTo(38, 14, 34, 32); c.fill(); line(c, '#b9b0a3', 2, 14, 12, 20, 28); line(c, '#b9b0a3', 2, 24, 8, 27, 28); }),
  balon: pic('balon', 96, 150, (c) => { for (const [x, y] of [[24, 40], [70, 38], [48, 24]]) line(c, 'rgba(255,240,220,.7)', 1.5, x, y + 20, 48, 146); gBall(c, 24, 42, 21, '#25b5bd', 25); gBall(c, 72, 40, 21, '#ffd23e', 25); gBall(c, 48, 28, 23, '#f0476b', 27); c.fillStyle = 'rgba(255,255,255,.6)'; blob(c, 40, 17, 5, 8, .5); blob(c, 17, 33, 4, 7, .5); blob(c, 65, 31, 4, 7, .5); }),
  ucak: pic('ucak', 210, 96, (c) => { poly(c, '#c0392b', 8, 6, 34, 6, 52, 42, 14, 44); gBall(c, 106, 52, 96, '#f3b52b', 25); c.fillStyle = '#c0392b'; c.beginPath(); c.roundRect(24, 50, 164, 9, 4); c.fill(); gBox(c, 66, 66, 86, 13, 6, '#e2331f'); gBall(c, 122, 32, 22, '#bfe9ff', 17); gBall(c, 124, 34, 11, '#e8a97c', 12); gBox(c, 112, 22, 24, 8, 4, '#5b3524'); gBall(c, 200, 52, 8, '#444'); }),
  ufo: pic('ufo', 170, 86, (c) => { gBall(c, 85, 34, 40, '#8fe8ff', 32); gBall(c, 85, 38, 16, '#7bd64e', 18); gEyes(c, 85, 33, 6, 8); gBall(c, 85, 54, 82, '#8b93a7', 22); for (let i = 0; i < 6; i++) gBall(c, 22 + i * 25, 57 + (i > 0 && i < 5 ? 5 : 0), 6, i % 2 ? '#ffd23e' : '#ff5d8f'); }),
  roket: pic('roket', 92, 44, (c) => { poly(c, '#e02a2a', 8, 4, 32, 14, 32, 30, 8, 40); gBox(c, 14, 10, 56, 24, 10, '#f1ede6'); poly(c, '#e02a2a', 66, 10, 92, 22, 66, 34); gBall(c, 48, 22, 7, '#2f78e0'); }),
  fasulye: pic('fasulye', 54, 54, (c) => { gBall(c, 27, 36, 24, '#59606b', 16); gBall(c, 27, 26, 24, '#8a929e', 9); c.fillStyle = '#b5441f'; blob(c, 27, 25, 20, 6); for (const [x, y] of [[16, 23], [26, 20], [36, 23], [22, 27], [32, 27]]) gBall(c, x, y, 6, '#d9683a', 4.5); }),
  balya: pic('balya', 52, 48, (c) => { gBall(c, 26, 25, 22, '#e3aa3f'); c.strokeStyle = '#a86f1c'; c.lineWidth = 2.5; c.beginPath(); for (let a = 0; a < 19; a += .3) c.lineTo(26 + Math.cos(a) * a * 1.02, 25 + Math.sin(a) * a * 1.02); c.stroke(); }),
  uydu: pic('uydu', 120, 66, (c) => { for (const x of [2, 80]) { gBox(c, x, 18, 38, 30, 3, '#2f78e0'); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 9.5, 18); c.lineTo(x + i * 9.5, 48); c.stroke(); } c.beginPath(); c.moveTo(x, 33); c.lineTo(x + 38, 33); c.stroke(); } gBox(c, 40, 14, 40, 38, 8, '#e8b84a'); line(c, '#d8d2c8', 3, 60, 14, 60, 3); gBall(c, 60, 4, 4, '#e02a2a'); gEyes(c, 60, 30, 7, 9); }),
  para: stamp0(26, 26, (c) => { gBall(c, 13, 13, 12.5, '#ffc21f'); c.strokeStyle = '#b87807'; c.lineWidth = 2; c.beginPath(); c.arc(13, 13, 8, 0, TAU); c.stroke(); c.fillStyle = '#fff6c2'; blob(c, 9, 8, 3, 2, -.6); }),
  sinek: stamp0(14, 10, (c) => { c.fillStyle = 'rgba(255,255,255,.7)'; blob(c, 4, 3, 4, 2.5, .5); blob(c, 10, 3, 4, 2.5, -.5); c.fillStyle = '#1b120c'; blob(c, 7, 6, 3.6, 3); }),
  kaz2: pic('kaz', 112, 88), // the real goose has its wings
  // catapult
  man2: pic('mancinik', 477 * .48, 387 * .48), kol2: pic('mancinik-kol', 471 * .48, 198 * .48),
  mancinik: pic('mancinik', 190, 130, (c) => { line(c, '#5b3216', 15, 40, 112, 96, 22); line(c, '#8a4f24', 15, 150, 112, 96, 22); gBox(c, 14, 96, 164, 18, 6, '#a8642f'); wheel(c, 40, 112, 17); wheel(c, 152, 112, 17); gBall(c, 96, 24, 12, '#ffc12e'); }, 1),
  kol: pic('mancinik-kol', 176, 50, (c) => { gBox(c, 34, 18, 142, 14, 6, '#c07a3c'); gBall(c, 26, 26, 25, '#7a4420', 20); c.fillStyle = '#4a2611'; blob(c, 26, 20, 20, 9); gBox(c, 150, 8, 24, 34, 6, '#6d6a6c'); })
};
/* like stamp, for pictures without see-through parts: quicker to paint */
function solid(w, h, paint) { const k = document.createElement('canvas'); k.width = Math.ceil(w * scale); k.height = Math.ceil(h * scale); k.w = w; k.h = h; const b = k.getContext('2d', { alpha: false }); b.setTransform(scale, 0, 0, scale, 0, 0); paint(b); return k; }
function stamp0(w, h, paint) { return cache(() => stamp(w, h, paint)); }

/* ---------- landscape: one tall sky, and tiles for each part of the way ---------- */
const TEMA = [ // from metre, far hills, near hills, field, stripe, what stands behind the field
  { at: 0, far: '#7a3a22', mid: '#4f2614', top: '#d98a2e', field: '#8a4a1c', dark: '#5a2c10', kind: 'koy' },
  { at: 700, far: '#7d3f2a', mid: '#54301a', top: '#8fae3a', field: '#4f6a24', dark: '#324615', kind: 'aycicek' },
  { at: 1500, far: '#6b4560', mid: '#4a2d44', top: '#ffe9d6', field: '#c08a72', dark: '#7c4f4c', kind: 'kar' },
  { at: 2400, far: '#7f3520', mid: '#5a2412', top: '#ffb25a', field: '#c46a2a', dark: '#7c3a16', kind: 'col' },
  { at: 3300, far: '#2f2140', mid: '#241833', top: '#b46bd6', field: '#5b3578', dark: '#331c49', kind: 'tuhaf' }
];
const SKYH = 1560, SKYW = W + 48, sky = cache(() => solid(SKYW, SKYH, (c) => {
  const g = c.createLinearGradient(0, 0, 0, SKYH); g.addColorStop(0, '#05030c'); g.addColorStop(.3, '#150b20'); g.addColorStop(.52, '#241019'); g.addColorStop(.7, '#3c1a12'); g.addColorStop(.83, '#6e2f14'); g.addColorStop(.93, '#c4611f'); g.addColorStop(1, '#f0983e'); c.fillStyle = g; c.fillRect(0, 0, SKYW, SKYH);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 170; i++) { const y = r() * SKYH * .62; c.globalAlpha = (1 - y / (SKYH * .64)) * (.3 + r() * .7); c.fillStyle = r() < .2 ? '#ffd9a0' : '#fff'; const q = .8 + r() * 1.7; blob(c, r() * SKYW, y, q, q); } c.globalAlpha = 1;
  const y = SKYH - 190, h = c.createRadialGradient(640, y, 20, 640, y, 420); h.addColorStop(0, 'rgba(255,240,190,1)'); h.addColorStop(.13, 'rgba(255,214,120,.75)'); h.addColorStop(.4, 'rgba(255,150,60,.28)'); h.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = h; c.fillRect(0, SKYH - 620, SKYW, 620); c.fillStyle = '#ffeeb8'; blob(c, 640, y, 46, 46);
  if (has('a-koy')) { const i = IMG['a-koy'], k = Math.max(SKYW / i.width, H / i.height); c.drawImage(i, (SKYW - i.width * k) / 2, SKYH - i.height * k, i.width * k, i.height * k); }
}));
const wave = (x, L, a, b, p) => a * Math.sin(x / L * TAU + p) + b * Math.sin(x / L * TAU * 3 + p * 2);
const tiles = TEMA.map((t, n) => ({
  far: cache(() => stamp(W, 150, (c) => { const g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, shade(t.far, .22)); g.addColorStop(1, t.far); c.fillStyle = g; c.beginPath(); c.moveTo(0, 150); for (let x = 0; x <= W; x += 12) c.lineTo(x, 66 + (t.kind === 'kar' ? Math.abs(((x / 160) % 2) - 1) * 58 - 34 : wave(x, W, 30, 13, n))); c.lineTo(W, 150); c.fill(); if (t.kind === 'kar') for (let x = 0; x < W; x += 320) poly(c, '#ffe3d0', x, 32, x + 44, 50, x + 20, 48, x, 60, x - 20, 48, x - 44, 50); })),
  mid: cache(() => stamp(W, 190, (c) => { props(c, t); if (has('a-koy')) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(52,22,10,.5)'; c.fillRect(0, 0, W, 190); c.globalCompositeOperation = 'source-over'; } const g = c.createLinearGradient(0, 110, 0, 190); g.addColorStop(0, shade(t.mid, .2)); g.addColorStop(1, t.mid); c.fillStyle = g; c.beginPath(); c.moveTo(0, 190); for (let x = 0; x <= W; x += 12) c.lineTo(x, 136 + wave(x, W, 12, 5, n + 2)); c.lineTo(W, 190); c.fill(); })),
  // the field: bright edge, then furrows that get wider towards the viewer
  field: cache(() => solid(640, 200, (c) => { const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, t.top); g.addColorStop(.07, t.field); g.addColorStop(.6, t.dark); g.addColorStop(1, shade(t.dark, -.4)); c.fillStyle = g; c.fillRect(0, 0, 640, 200); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? 'rgba(255,200,120,.07)' : 'rgba(0,0,0,.12)'; const x = i * 40; c.beginPath(); c.moveTo(x, 12); c.lineTo(x + 22, 12); c.lineTo(x + 2, 200); c.lineTo(x - 34, 200); c.fill(); } c.fillStyle = shade(t.top, .25); for (let x = 0; x < 640; x += 9) { const h = 3 + ((x * 7) % 11); c.beginPath(); c.moveTo(x, 5); c.lineTo(x + 3, 5 - Math.min(h, 5)); c.lineTo(x + 6, 5); c.fill(); } }))
}));
function props(c, t) {
  const tree = (x, y, s, col) => { gBox(c, x - 4 * s, y - 30 * s, 8 * s, 34 * s, 2, '#3b1d0e'); gBall(c, x, y - 48 * s, 24 * s, col); gBall(c, x - 14 * s, y - 36 * s, 16 * s, col); gBall(c, x + 15 * s, y - 37 * s, 16 * s, col); };
  const house = (x, y, w, h, wall, roof) => { gBox(c, x, y - h, w, h, 3, wall); poly(c, roof, x - 9, y - h + 2, x + w / 2, y - h - w * .42, x + w + 9, y - h + 2); c.fillStyle = '#ffd676'; c.fillRect(x + w * .16, y - h * .7, w * .22, h * .3); c.fillRect(x + w * .6, y - h * .7, w * .22, h * .3); c.fillStyle = '#3b1d0e'; c.fillRect(x + w * .42, y - h * .42, w * .16, h * .42); };
  if (t.kind === 'koy') { house(60, 150, 84, 50, '#c98b5a', '#8a2f18'); tree(190, 150, 1, '#6d6a24'); house(300, 154, 66, 42, '#e0b088', '#a33a1c'); gBox(c, 424, 40, 17, 112, 5, '#e8d2b4'); gBall(c, 470, 126, 34, '#b88a5a', 28); poly(c, '#6b2614', 422, 44, 432, 12, 443, 44); tree(560, 156, 1.2, '#7d6a22'); house(650, 150, 96, 54, '#b8744a', '#7a2814'); tree(800, 152, .9, '#6d6a24'); tree(870, 156, 1.1, '#84601f'); }
  if (t.kind === 'aycicek') { for (let x = 14; x < W; x += 31) { const y = 128 + (x * 13) % 24; line(c, '#4c6a1f', 5, x, 160, x, y); gBall(c, x, y - 4, 15, '#ffc21f'); gBall(c, x + 1, y - 4, 8, '#5b2f12'); } for (const x of [230, 720]) { poly(c, '#d9b48a', x - 17, 144, x - 10, 58, x + 10, 58, x + 17, 144); gBall(c, x, 56, 14, '#8a2f18'); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5; line(c, '#f3dcc0', 8, x, 60, x + Math.cos(a) * 46, 60 + Math.sin(a) * 46); } } }
  if (t.kind === 'kar') for (let x = 30; x < W; x += 74) { const s = .8 + ((x * 7) % 10) / 16, y = 156; for (let i = 0; i < 3; i++) { poly(c, '#33443c', x - (30 - i * 7) * s, y - i * 24 * s, x, y - (44 + i * 24) * s, x + (30 - i * 7) * s, y - i * 24 * s); poly(c, '#ffeede', x - (13 - i * 3) * s, y - (25 + i * 24) * s, x, y - (44 + i * 24) * s, x + (13 - i * 3) * s, y - (25 + i * 24) * s); } }
  if (t.kind === 'col') { for (const [x, s] of [[90, 1], [330, .8], [560, 1.15], [830, .9]]) { line(c, '#5f7a34', 18 * s, x, 158, x, 158 - 76 * s); line(c, '#5f7a34', 12 * s, x, 158 - 34 * s, x + 25 * s, 158 - 34 * s, x + 25 * s, 158 - 60 * s); line(c, '#5f7a34', 12 * s, x, 158 - 24 * s, x - 23 * s, 158 - 24 * s, x - 23 * s, 158 - 46 * s); } poly(c, '#b8622c', 420, 160, 450, 70, 500, 62, 530, 160); poly(c, '#b8622c', 660, 160, 690, 96, 760, 90, 790, 160); }
  if (t.kind === 'tuhaf') for (let x = 40; x < W; x += 118) { const h = 40 + (x * 11) % 50; gBox(c, x - 8, 160 - h, 16, h, 6, '#d9c7f0'); gBall(c, x, 160 - h, 34, x % 3 ? '#ff5d8f' : '#25b5bd', 20); c.fillStyle = '#fff'; blob(c, x - 12, 152 - h, 5, 4); blob(c, x + 10, 150 - h, 6, 4); }
}
const cloud = cache(() => [0, 1].map((k) => stamp(200, 80, (c) => { const shape = k ? [[50, 50, 22], [90, 40, 30], [140, 50, 22]] : [[36, 54, 17], [76, 44, 25], [118, 40, 29], [162, 56, 16]]; for (const [col, dy, q] of (has('a-koy') ? [['#7a3a1c', 3, 1], ['#a85c30', -2, .94], ['#c67d4a', -7, .78]] : [['#8a452a', 3, 1], ['#c9774a', -2, .94], ['#f0a873', -7, .78]])) { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of shape) { c.moveTo(x + r * q, y + dy); c.arc(x, y + dy, r * q, 0, TAU); } if (q > .8) c.rect(shape[0][0], 50 + dy, shape[shape.length - 1][0] - shape[0][0], 20 * q); c.fill(); } c.clearRect(0, 70, 200, 10); })));
/* the cheese moon at the very end */
const moonScene = cache(() => solid(W, H, (c) => { c.drawImage(sky(), 0, 0, W * scale, H * scale, 0, 0, W, H); gBall(c, 180, 120, 54, '#3f8fd6'); c.fillStyle = '#4fae5b'; blob(c, 168, 108, 20, 13, .4); blob(c, 202, 136, 15, 10, -.4); gBall(c, W / 2, 800, 620, '#ffcf3e', 430); c.fillStyle = 'rgba(160,95,5,.55)'; for (const [x, y, r] of [[220, 470, 34], [350, 420, 22], [560, 440, 40], [720, 480, 28], [470, 505, 26], [840, 520, 30]]) blob(c, x, y, r, r * .45); }));
