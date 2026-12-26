'use strict';
/* Uçan İnek, pictures. Everything here comes from resim/. An extra whose picture isn't there yet simply doesn't appear in the game.
   PICS are needed for the first picture; LATE comes in the background while the menu is already up. */
const PICS = ['inek', 'inek-saskin', 'inek-roket', 'koyun-ucan', 'kedi', 'ordek', 'penguen', 'keci', 'domuz', 'fil', 'kaz', 'ari', 'mancinik', 'mancinik-kol', 'trambolin', 'traktor', 'ciftci', 'saman', 'osuruk', 'yuva', 'camur', 'roket', 'simit', 'cay', 'a-koy', 'koy-tepe'];
const LATE = ['ev', 'agac', 'aycicek', 'degirmen', 'kaktus', 'mantar', 'bulut', 'para', 'balon', 'ucak', 'uydu', 'kumes', 'tavuk', 'gubre', 'kask-1', 'kask-2', 'kask-3', 'kask-4', 'kask-5', 'kask-6', 'ufo', 'ay'];
const blob = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };

/* ---------- animals. g = weight, gas = extra gas, v = start speed, z = bounce, k = picture size, tone = how high the voice is ---------- */
const HAYVAN = {
  inek: { ad: 'İnek', fiyat: 0, g: 1, gas: 0, v: 1, z: 1, k: .56, tone: 1, not: 'Dengeli' },
  kedi: { ad: 'Kedi', fiyat: 90, g: .97, gas: -1, v: 1, z: 1.14, k: .56, tone: 2.6, not: 'Çok zıplar' },
  ordek: { ad: 'Banyo Ördeği', fiyat: 170, g: 1.02, gas: 2, v: 1, z: .98, k: .74, tone: 2.2, not: 'Gazı bol' },
  keci: { ad: 'Keçi', fiyat: 220, g: 1, gas: 0, v: 1.05, z: 1.1, k: .56, tone: 2.1, not: 'Hızlı ve zıpır' },
  koyun: { ad: 'Koyun', fiyat: 260, g: .82, gas: 0, v: .97, z: 1, k: .6, tone: 1.9, pic: ['koyun-ucan'], not: 'Süzülür' },
  domuz: { ad: 'Domuz', fiyat: 320, g: 1.04, gas: 3, v: 1, z: .98, k: .56, tone: 1.5, not: 'Gaz fabrikası' },
  penguen: { ad: 'Şişko Penguen', fiyat: 380, g: 1.1, gas: 1, v: 1.12, z: 1.02, heavy: 1, k: .54, tone: .7, not: 'Çamur durduramaz' },
  fil: { ad: 'Fil', fiyat: 480, g: 1.1, gas: 2, v: 1.16, z: 1.02, heavy: 1, big: 1.1, k: .5, tone: .62, not: 'Her şeyi ezer' },
  uzay: { ad: 'Uzaylı İnek', fiyat: -1, g: .8, gas: 2, v: 1.06, z: 1.06, k: .56, tone: 1.3, cow: 1, pic: ['inek', 'inek-saskin', 'inek-roket'], not: 'Uzaktan geldi' }
};
HAYVAN.inek.pic = HAYVAN.uzay.pic; HAYVAN.inek.cow = 1; for (const k in HAYVAN) HAYVAN[k].pic ||= [k];
/* pose 0 calm, 1 scared, 2 with a rocket. The secret cow is the cow in green */
const HEADTOP = [[46, -30, .15], [34, -38, .3], [46, -30, .2]], wholes = {};
function wholePic(id, pose) {
  const L = HAYVAN[id].pic, name = L[pose] || L[0], key = id + name;
  return (wholes[key] ||= cache(() => { const i = IMG[name], k = HAYVAN[id].k, w = i.width * k, h = i.height * k, q = 1.22; return stamp(w * q, h * q, (c) => { c.drawImage(i, 0, 0, w * q, h * q); if (id === 'uzay') { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#86f05a'; c.fillRect(0, 0, w * q, h * q); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0, w * q, h * q); } }); }))();
}
/* helmets, by level of the helmet upgrade: a pot first */
const helm = cache(() => [0, 1, 2, 3, 4, 5, 6].map((i) => { const n = 'kask-' + i; return i && has(n) ? stamp(62, 58, (c) => { const p = IMG[n], k = Math.min((i > 1 ? 52 : 58) / p.width, 56 / p.height); c.drawImage(p, 31 - p.width * k / 2, 57 - p.height * k, p.width * k, p.height * k); }) : null; }));

/* ---------- things on the field and in the air. w, h in stage units ---------- */
const P = {
  trambolin: pic('trambolin', 150, 62, null, 1), traktor: pic('traktor', 170, 128, null, 1), ciftci: pic('ciftci', 118, 150, null, 1), saman: pic('saman', 128, 88, null, 1), suru: pic('koyun-ucan', 84, 72, null, 1),
  yastik: pic('osuruk', 130, 73, null, 1), gubre: pic('gubre', 112, 70, null, 1), yuva: pic('yuva', 142, 98, null, 1), kumes: pic('kumes', 150, 120, null, 1), camur: pic('camur', 200, 46),
  kaz: pic('kaz', 112, 88), tavuk: pic('tavuk', 64, 72), balon: pic('balon', 96, 150), ucak: pic('ucak', 210, 100), ufo: pic('ufo', 170, 90), roket: pic('roket', 104, 60), simit: pic('simit', 58, 58), cay: pic('cay', 66, 57), fasulye: pic('fasulye', 60, 56), uydu: pic('uydu', 120, 70), ari: pic('ari', 78, 76), bulut: cache(() => stamp(360, 230, (c) => { // painted very small first, so it comes out soft like mist
    const i = IMG.bulut; if (!has('bulut')) return; const k = document.createElement('canvas'); k.width = 45; k.height = 29; const b = k.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(i, 4, 3, 37, 37 * i.height / i.width); b.globalCompositeOperation = 'source-atop'; b.fillStyle = 'rgba(214,132,84,.62)'; b.fillRect(0, 0, 45, 29); c.imageSmoothingEnabled = true; c.globalAlpha = .34; c.drawImage(k, 0, 0, 360, 232); })),
  mancinik: pic('mancinik', 477 * .48, 387 * .48), kol: pic('mancinik-kol', 471 * .48, 198 * .48),
  para: stamp0(26, 26, (c) => { if (has('para')) return c.drawImage(IMG.para, 0, 0, 26, 26); gBall(c, 13, 13, 12.5, '#ffc21f'); c.strokeStyle = '#b87807'; c.lineWidth = 2; c.beginPath(); c.arc(13, 13, 8, 0, TAU); c.stroke(); c.fillStyle = '#fff6c2'; blob(c, 9, 8, 3, 2, -.6); }),
  sinek: stamp0(14, 10, (c) => { c.fillStyle = 'rgba(255,255,255,.7)'; blob(c, 4, 3, 4, 2.5, .5); blob(c, 10, 3, 4, 2.5, -.5); c.fillStyle = '#1b120c'; blob(c, 7, 6, 3.6, 3); })
};
/* which picture a thing needs */
const NEED = { yastik: 'osuruk', suru: 'koyun-ucan' }, ready = (k) => has(NEED[k] || k);
/* like stamp, for pictures without see-through parts: quicker to paint */
function solid(w, h, paint) { const k = document.createElement('canvas'); k.width = Math.ceil(w * scale); k.height = Math.ceil(h * scale); k.w = w; k.h = h; const b = k.getContext('2d', { alpha: false }); b.setTransform(scale, 0, 0, scale, 0, 0); paint(b); return k; }
function stamp0(w, h, paint) { return cache(() => stamp(w, h, paint)); }

/* ---------- landscape: one tall sky, and tiles for each part of the way ---------- */
const TEMA = [ // from metre, colour of the hills, field, what stands on the hills
  { at: 0, hill: '#8a4a1e', k: .25, top: '#c98235', field: '#7c4319', dark: '#4a230d', kind: 'koy', on: ['ev', 'agac'] },
  { at: 700, hill: '#6f8a2c', k: .5, top: '#93a83c', field: '#556b26', dark: '#2f4114', kind: 'aycicek', on: ['aycicek', 'degirmen'] },
  { at: 1500, hill: '#f0c9b4', k: .62, top: '#ffe9d6', field: '#cf9d86', dark: '#7f5350', kind: 'kar', on: ['agac'] },
  { at: 2400, hill: '#d9772c', k: .55, top: '#ffb25a', field: '#c46a2a', dark: '#6f3213', kind: 'col', on: ['kaktus'] },
  { at: 3300, hill: '#8a4fb8', k: .6, top: '#b46bd6', field: '#5b3578', dark: '#2c1942', kind: 'tuhaf', on: ['mantar'] }
];
const SKYH = 1560, SKYW = W + 48, sky = cache(() => solid(SKYW, SKYH, (c) => {
  const g = c.createLinearGradient(0, 0, 0, SKYH); g.addColorStop(0, '#05030c'); g.addColorStop(.3, '#150b20'); g.addColorStop(.52, '#241019'); g.addColorStop(.7, '#3c1a12'); g.addColorStop(.83, '#6e2f14'); g.addColorStop(.93, '#c4611f'); g.addColorStop(1, '#f0983e'); c.fillStyle = g; c.fillRect(0, 0, SKYW, SKYH);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 170; i++) { const y = r() * SKYH * .62; c.globalAlpha = (1 - y / (SKYH * .64)) * (.3 + r() * .7); c.fillStyle = r() < .2 ? '#ffd9a0' : '#fff'; const q = .8 + r() * 1.7; blob(c, r() * SKYW, y, q, q); } c.globalAlpha = 1;
  const y = SKYH - 190, h = c.createRadialGradient(640, y, 20, 640, y, 420); h.addColorStop(0, 'rgba(255,240,190,1)'); h.addColorStop(.13, 'rgba(255,214,120,.75)'); h.addColorStop(.4, 'rgba(255,150,60,.28)'); h.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = h; c.fillRect(0, SKYH - 620, SKYW, 620);
  if (has('a-koy')) { const i = IMG['a-koy'], k = Math.max(SKYW / i.width, H / i.height); c.drawImage(i, (SKYW - i.width * k) / 2, SKYH - i.height * k, i.width * k, i.height * k); }
}));
/* the hills are the front hills of the village picture, coloured for each part of the way. It repeats sideways */
const TEPEW = 1064, TEPEH = 136;
const hills = (t, flip, light) => (c) => {
  const i = IMG['koy-tepe']; if (!has('koy-tepe')) return; const h = TEPEW * i.height / i.width;
  const back = document.createElement('canvas'); back.width = c.canvas.width; back.height = c.canvas.height; const b = back.getContext('2d'); b.setTransform(scale, 0, 0, scale, 0, 0);
  if (flip) { b.translate(TEPEW, 0); b.scale(-1, 1); } b.drawImage(i, 0, 70, TEPEW, h); if (flip) { b.translate(TEPEW, 0); b.scale(-1, 1); }
  const up = b.createLinearGradient(0, 70, 0, 70 + h); up.addColorStop(0, shade(t.hill, light)); up.addColorStop(.75, shade(t.hill, light - .45)); up.addColorStop(1, shade(t.hill, light - .6)); b.globalCompositeOperation = 'source-atop'; b.globalAlpha = t.k; b.fillStyle = up; b.fillRect(0, 0, TEPEW, 70 + h); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
  if (!flip) for (let n = 0; n < 6; n++) { const k = t.on[n % t.on.length]; if (!has(k)) continue; const p = IMG[k], z = (n % 2 ? 62 : 80) / p.height, x = 60 + n * 172; c.drawImage(p, x, 70 + topAt(x + p.width * z / 2) - p.height * z + 9, p.width * z, p.height * z); }
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(58,24,10,.34)'; c.fillRect(0, 0, TEPEW, 70 + TEPEH); c.globalCompositeOperation = 'source-over'; // dusk light, so they stay behind
  c.drawImage(back, 0, 0, TEPEW, 70 + TEPEH);
};
/* how high the hill is at x, read from the picture once */
let tops = null; const topAt = (x) => { if (!tops) { const i = IMG['koy-tepe'], k = document.createElement('canvas'); k.width = 133; k.height = 64; const b = k.getContext('2d', { willReadFrequently: true }); b.drawImage(i, 0, 0, 133, 64); const d = b.getImageData(0, 0, 133, 64).data, h = TEPEW * i.height / i.width; tops = Array.from({ length: 133 }, (_, x) => { let y = 0; while (y < 63 && d[(y * 133 + x) * 4 + 3] < 128) y++; return y / 64 * h; }); } return tops[clamp(Math.floor(x / 8), 0, 132)]; };
const tiles = TEMA.map((t) => ({
  far: cache(() => stamp(TEPEW, 70 + TEPEH, hills(t, 1, .25))), mid: cache(() => stamp(TEPEW, 70 + TEPEH, hills(t, 0, 0))),
  // the field: bright edge, then furrows that get wider towards the viewer
  field: cache(() => solid(640, 200, (c) => { const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, t.top); g.addColorStop(.07, t.field); g.addColorStop(.6, t.dark); g.addColorStop(1, shade(t.dark, -.4)); c.fillStyle = g; c.fillRect(0, 0, 640, 200); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? 'rgba(255,200,120,.04)' : 'rgba(0,0,0,.07)'; const x = i * 40; c.beginPath(); c.moveTo(x, 12); c.lineTo(x + 22, 12); c.lineTo(x + 2, 200); c.lineTo(x - 34, 200); c.fill(); } }))
}));
/* the cheese moon at the very end */
const moonScene = cache(() => solid(W, H, (c) => { c.drawImage(sky(), 0, 0, W * scale, H * scale, 0, 0, W, H); if (has('ay')) { const i = IMG.ay; c.drawImage(i, W / 2 - 330, 372, 660, 660 * i.height / i.width); } }));
