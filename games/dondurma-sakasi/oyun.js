/* Dondurma Şakası. The ice cream seller's trick as a duel of nerves, one button each.
   Customer: hold to grab, tap to fake a grab. Seller: press to whip the cone away.
   Four tricks for nothing and the scoop falls on the seller. Three empty grabs and the customer wears it. */
const GOAL = 5, CART = 418, S = 2.75, STICK = 262, SHX = 121, SHY = 385, REACH = 338, REST = [150, 446];
let M = null;

/* ---------- sounds: every sound of the game goes through this table ---------- */
const SES = {
  uzan: () => Snd.throw(), hile: () => { Snd.noise(.14, .16, 900, 3600, 'bandpass', 1.4); Snd.tone(420, 1250, .12, 'triangle', .1); }, zil: () => { Snd.tone(2093, 2080, .32, 'sine', .035); Snd.tone(3140, 3120, .2, 'sine', .018); },
  bos: () => { Snd.noise(.06, .3, 1500, 500); Snd.tone(300, 120, .12, 'triangle', .2); }, gul: () => { for (let i = 0; i < 5; i++) Snd.tone(430 - i * 26, 300 - i * 16, .085, 'triangle', .13, i * .105); }, kap: () => { Snd.grab(); Snd.punch(.7); }, isir: () => { Snd.noise(.07, .34, 2600, 700, 'bandpass', 1.1); Snd.tone(210, 120, .07, 'square', .06); },
  slap: () => { Snd.slam(); Snd.splat(); }, plop: () => Snd.splat(), dus: () => Snd.tone(1700, 330, 1.05, 'sine', .07), tezahurat: (v) => Snd.cheer(v), ooo: () => Snd.aww(), kafa: () => Snd.bonk(), boing: () => Snd.boing(), geger: () => { Snd.tone(98, 58, .8, 'sawtooth', .24); Snd.noise(.75, .2, 420, 170, 'bandpass', 2.5); },
  dondu: () => { for (let i = 0; i < 6; i++) Snd.tone(1900 + i * 210, 1850 + i * 210, .12, 'sine', .035, i * .05); }, ates: () => { Snd.noise(.8, .4, 1400, 300, 'bandpass', .7); Snd.tone(300, 900, .3, 'sawtooth', .06); }, ciglik: () => Snd.tone(520, 1150, .3, 'sawtooth', .06), miyav: () => { Snd.tone(560, 860, .16, 'sawtooth', .05); Snd.tone(860, 470, .28, 'sawtooth', .05, .16); }, zipla: () => Snd.jump(), kon: () => Snd.land(.6), vizz: () => Snd.tone(210, 250, .4, 'sawtooth', .05),
  kalp: () => { Snd.tone(74, 46, .11, 'sine', .4); Snd.tone(68, 40, .12, 'sine', .3, .17); }, dusus: () => Snd.tone(620, 90, .55, 'triangle', .1), hik: () => Snd.tone(260, 920, .08, 'square', .07), degis: () => Snd.tone(700, 1000, .08, 'triangle', .09), of: () => Snd.tone(230, 130, .3, 'sawtooth', .06), tik: () => Snd.tick(), duduk: () => Snd.whistle(), bitti: () => Snd.buzzer(), sapka: () => Snd.tone(240, 700, .18, 'sine', .14), davul: (n) => Snd.drum(n), cik: () => Snd.tone(180, 520, .09, 'sine', .2), altin: () => Snd.coin(), koku: () => Snd.tone(330, 160, .5, 'sawtooth', .05)
};
const ses = (n, v) => { if (M && !M.idle) SES[n](v); };

/* ---------- pictures: real art drops in by file name, until then these painted stand-ins ---------- */
const FLAV = { cilek: ['Çilek', 0, '#ff8db4'], sade: ['Sade', 30, '#fff3da'], cikolata: ['Çikolata', 40, '#86461f'], fistik: ['Fıstık', 50, '#a4d25c'], limon: ['Limon', 60, '#ffe04a'], visne: ['Vişne', 80, '#d3224f'], mavi: ['Bulut', 100, '#62c9ff'], gokkusagi: ['Gökkuşağı', 150, '#ff8db4'], altin: ['Altın', 250, '#ffc52e'] };
const HATS = { fes: ['Fes', 0], asci: ['Aşçı', 40], parti: ['Parti', 60], karpuz: ['Karpuz', 90], korsan: ['Korsan', 120], tac: ['Taç', 200] };
function scoopPaint(c, col, k) {
  const g = c.createRadialGradient(38, 26, 4, 54, 46, 58); g.addColorStop(0, shade(col, .7)); g.addColorStop(.42, col); g.addColorStop(1, shade(col, -.42)); c.fillStyle = g; c.beginPath(); c.moveTo(8, 66); c.bezierCurveTo(-2, 20, 28, 2, 55, 3); c.bezierCurveTo(86, 3, 112, 24, 101, 66);
  for (const [x, y, r] of [[92, 80, 9], [76, 74, 8], [62, 86, 9], [47, 75, 8], [32, 82, 9], [16, 74, 9]]) c.quadraticCurveTo(x + 9, y + r * .9, x, y); c.closePath(); c.fill(); c.save(); c.clip();
  if (k === 'gokkusagi') ['#ff5d6e', '#ff9f3a', '#ffe14a', '#6ed36a', '#58b7ff', '#a97bff'].forEach((q, i) => { c.strokeStyle = q; c.globalAlpha = .8; c.lineWidth = 12; c.beginPath(); c.arc(54, 100, 96 - i * 13, PI, TAU); c.stroke(); }); c.globalAlpha = 1;
  if (k === 'cikolata' || k === 'fistik' || k === 'sade') { c.fillStyle = k === 'fistik' ? '#4f8a26' : k === 'sade' ? '#e8c27a' : '#4a2410'; for (let i = 0; i < 13; i++) { c.beginPath(); c.ellipse(18 + (i * 37) % 78, 18 + (i * 23) % 50, 3.2, 2, i, 0, TAU); c.fill(); } }
  if (k === 'cilek' || k === 'visne') { c.fillStyle = '#fff8'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(20 + (i * 41) % 74, 24 + (i * 19) % 44, 2, 3, i, 0, TAU); c.fill(); } }
  c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(60, 74, 50, 14, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.62)'; c.beginPath(); c.ellipse(34, 24, 15, 8, -.6, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(20, 46, 4, 11, .2, 0, TAU); c.fill(); c.restore();
  if (k === 'aci') { c.fillStyle = '#7bd34e'; c.beginPath(); c.ellipse(54, 5, 9, 5, 0, 0, TAU); c.fill(); }
}
const SCOOP = {}; for (const k of [...Object.keys(FLAV), 'aci']) SCOOP[k] = pic('dondurma-' + k, 108, 94, (c) => scoopPaint(c, k === 'aci' ? '#e6291c' : FLAV[k][2], k));
const conePic = pic('kulah-bos', 66, 100, (c) => { const g = c.createLinearGradient(0, 0, 66, 0); g.addColorStop(0, '#f3b765'); g.addColorStop(.35, '#e59a3f'); g.addColorStop(1, '#a55a1b'); c.fillStyle = g; c.beginPath(); c.moveTo(5, 14); c.lineTo(61, 14); c.lineTo(37, 95); c.quadraticCurveTo(33, 100, 29, 95); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(120,58,14,.55)'; c.lineWidth = 2.4; for (let i = -6; i < 12; i++) { c.beginPath(); c.moveTo(i * 13, 0); c.lineTo(i * 13 + 60, 100); c.moveTo(i * 13 + 40, 0); c.lineTo(i * 13 - 20, 100); c.stroke(); } c.restore(); gBox(c, 1, 4, 64, 16, 7, '#eeaa52'); });
const sockPic = pic('corap', 92, 100, (c) => { c.lineJoin = c.lineCap = 'round'; const P = () => { c.beginPath(); c.moveTo(22, 8); c.lineTo(56, 8); c.lineTo(58, 48); c.quadraticCurveTo(84, 60, 86, 78); c.quadraticCurveTo(84, 94, 60, 92); c.quadraticCurveTo(20, 88, 20, 58); c.closePath(); }; const g = c.createLinearGradient(16, 0, 84, 90); g.addColorStop(0, '#b9c77a'); g.addColorStop(1, '#5d6b33'); c.fillStyle = g; P(); c.fill(); c.save(); P(); c.clip(); c.fillStyle = '#e9e2c4'; c.fillRect(0, 4, 90, 14); c.fillStyle = '#c4532f'; c.fillRect(0, 22, 90, 7); c.fillRect(0, 34, 90, 7); c.fillStyle = '#e9e2c4'; c.beginPath(); c.arc(86, 82, 18, 0, TAU); c.fill(); c.fillStyle = '#ffc9a0'; c.beginPath(); c.arc(62, 78, 8, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(27, 4, 6, 62); c.restore(); });
const broccoliPic = pic('brokoli', 96, 100, (c) => { gBox(c, 36, 46, 24, 50, 9, '#a9cf6a'); for (const [x, y, r] of [[26, 42, 21], [70, 42, 21], [48, 26, 25], [48, 48, 20]]) gBall(c, x, y, r, '#3f9a3a'); });
const stickPic = pic('sopa', 300, 24, (c) => { const g = c.createLinearGradient(0, 3, 0, 21); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#cfd4dc'); g.addColorStop(1, '#6f7784'); c.fillStyle = g; c.beginPath(); c.roundRect(40, 7, 238, 10, 5); c.fill(); c.beginPath(); c.roundRect(262, 2, 36, 20, 9); c.fill(); gBox(c, 0, 3, 54, 18, 8, '#8a4a22'); c.fillStyle = '#ffd36b'; c.fillRect(50, 4, 6, 16); });
const splatPic = pic('dondurma-lekesi', 190, 176, (c) => { const g = c.createRadialGradient(76, 56, 8, 95, 86, 104); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#fff3e0'); g.addColorStop(1, '#e2b487'); c.fillStyle = g; c.beginPath(); c.ellipse(95, 80, 70, 62, 0, 0, TAU); for (let i = 0; i < 13; i++) { const a = i * TAU / 13 + .2, d = 58 + (i * 5) % 4 * 6, r = 13 + (i * 7) % 5 * 2.6, x = 95 + Math.cos(a) * d * 1.08, y = 80 + Math.sin(a) * d * .94; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } for (const [x, h] of [[52, 146], [78, 170], [106, 156], [134, 172]]) { c.roundRect(x - 9, 96, 18, h - 96, 9); } c.fill('nonzero'); c.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, y, a, b] of [[62, 44, 20, 9], [120, 38, 9, 5], [46, 76, 5, 10]]) { c.beginPath(); c.ellipse(x, y, a, b, -.5, 0, TAU); c.fill(); } c.fillStyle = 'rgba(190,120,60,.18)'; c.beginPath(); c.ellipse(104, 112, 44, 14, .1, 0, TAU); c.fill(); });
const SPL = {}, splatOf = (k) => (SPL[k] ||= cache(() => stamp(190, 176, (c) => { c.drawImage(splatPic(), 0, 0, 190, 176); if (k !== 'sade') { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .6; c.fillStyle = FLAV[k][2]; c.fillRect(0, 0, 190, 176); } })))();
const cartPic = pic('tezgah', 500, 134, (c) => {
  gBox(c, 14, 24, 472, 118, 12, '#b9371f'); c.save(); c.beginPath(); c.roundRect(14, 24, 472, 118, 12); c.clip(); for (let i = 0; i < 12; i += 2) { const g = c.createLinearGradient(0, 24, 0, 134); g.addColorStop(0, '#fff6e2'); g.addColorStop(1, '#c9a988'); c.fillStyle = g; c.fillRect(14 + i * 40, 24, 40, 118); } c.fillStyle = 'rgba(40,10,0,.28)'; c.fillRect(0, 24, 500, 10); c.restore();
  gBox(c, 0, 4, 500, 24, 10, '#d9893a'); gBox(c, 112, 50, 276, 58, 16, '#6d2410'); c.strokeStyle = '#ffc861'; c.lineWidth = 3; c.beginPath(); c.roundRect(117, 55, 266, 48, 12); c.stroke(); text(c, 'DONDURMA', 250, 80, 34, '#ffe2a0', 'center', '#3a1006'); for (const x of [56, 444]) { gBall(c, x, 80, 23, '#f3b765'); gBall(c, x, 72, 15, x < 99 ? '#ff8db4' : '#a4d25c'); }
}, 1);
const tubPic = pic('kova', 96, 46, (c) => { gBox(c, 6, 14, 84, 32, 7, '#c98a3c'); c.fillStyle = '#ffe2a0'; c.fillRect(6, 26, 84, 4); gBall(c, 48, 14, 45, '#ffd98f', 11); });
const catPic = pic('kedi', 128, 118, (c) => { catBody(c, 0); }), catJump = pic('kedi-zipla', 150, 130, (c) => { catBody(c, 1); });
function catBody(c, up) { const o = '#f08a2c'; c.lineCap = 'round'; c.strokeStyle = shade(o, -.2); c.lineWidth = 13; c.beginPath(); c.moveTo(24, up ? 96 : 104); c.quadraticCurveTo(0, 74, 14, up ? 116 : 52); c.stroke(); gBall(c, up ? 66 : 58, up ? 84 : 82, up ? 34 : 38, o, up ? 38 : 32); for (const x of up ? [98, 122] : [40, 78]) { c.strokeStyle = o; c.lineWidth = 15; c.beginPath(); c.moveTo(up ? 84 : x, up ? 66 : 94); c.lineTo(x, up ? 26 : 108); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, up ? 21 : 109, 8, 0, TAU); c.fill(); } const hx = up ? 72 : 78, hy = up ? 52 : 46; for (const s of [-1, 1]) { c.fillStyle = o; c.beginPath(); c.moveTo(hx + s * 33, hy - 4); c.lineTo(hx + s * 30, hy - 42); c.lineTo(hx + s * 8, hy - 26); c.fill(); c.fillStyle = '#ffb7a0'; c.beginPath(); c.moveTo(hx + s * 28, hy - 12); c.lineTo(hx + s * 27, hy - 33); c.lineTo(hx + s * 14, hy - 24); c.fill(); } gBall(c, hx, hy, 36, o, 31); c.strokeStyle = shade(o, -.35); c.lineWidth = 5; for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(hx + s * 10, hy - 28); c.lineTo(hx + s * 8, hy - 18); c.stroke(); } gEyes(c, hx, hy - 4, 11, 15, .2); c.fillStyle = '#fff3e0'; c.beginPath(); c.ellipse(hx, hy + 14, 15, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#7a2413'; c.beginPath(); if (up) c.ellipse(hx, hy + 16, 8, 9, 0, 0, TAU); else c.arc(hx, hy + 9, 4, 0, TAU); c.fill(); }
const beePic = pic('ari', 62, 50, (c) => { c.fillStyle = 'rgba(225,245,255,.85)'; for (const q of [-.5, .3]) { c.beginPath(); c.ellipse(27 + q * 14, 13, 10, 15, q, 0, TAU); c.fill(); } gBall(c, 30, 31, 23, '#ffc62e', 17); c.save(); c.beginPath(); c.ellipse(30, 31, 23, 17, 0, 0, TAU); c.clip(); c.fillStyle = '#2a1508'; c.fillRect(14, 10, 7, 40); c.fillRect(27, 10, 7, 40); c.restore(); c.fillStyle = '#2a1508'; c.beginPath(); c.moveTo(8, 28); c.lineTo(0, 32); c.lineTo(8, 35); c.fill(); gEyes(c, 45, 28, 7, 6, .3); });
const apronPic = pic('onluk', 150, 150, (c) => { const g = c.createLinearGradient(0, 0, 150, 40); g.addColorStop(0, '#fff'); g.addColorStop(1, '#d9c7b4'); c.fillStyle = g; c.beginPath(); c.moveTo(50, 6); c.lineTo(104, 6); c.quadraticCurveTo(108, 50, 126, 62); c.lineTo(130, 142); c.quadraticCurveTo(78, 156, 28, 142); c.lineTo(32, 62); c.quadraticCurveTo(47, 50, 50, 6); c.fill(); c.fillStyle = '#c9321f'; c.fillRect(50, 10, 54, 6); c.fillRect(31, 62, 96, 6); gBall(c, 78, 36, 11, '#ff8db4'); c.fillStyle = '#e59a3f'; c.beginPath(); c.moveTo(68, 42); c.lineTo(88, 42); c.lineTo(78, 60); c.fill(); });
const HATP = {
  fes: pic('sapka-fes', 124, 92, (c) => { const g = c.createLinearGradient(20, 0, 108, 0); g.addColorStop(0, '#e8402e'); g.addColorStop(.35, '#c91f1c'); g.addColorStop(1, '#740c10'); c.fillStyle = g; c.beginPath(); c.moveTo(30, 14); c.lineTo(94, 14); c.lineTo(108, 84); c.quadraticCurveTo(62, 98, 16, 84); c.fill(); c.fillStyle = '#e2473a'; c.beginPath(); c.ellipse(62, 14, 32, 8, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffc74a'; c.lineWidth = 7; c.beginPath(); c.moveTo(18, 76); c.quadraticCurveTo(62, 90, 106, 76); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(62, 12); c.quadraticCurveTo(108, 6, 112, 40); c.stroke(); gBox(c, 105, 36, 14, 26, 5, '#ffc74a'); }, 1),
  asci: pic('sapka-asci', 130, 104, (c) => { for (const [x, y, r] of [[34, 40, 30], [96, 40, 30], [65, 28, 32]]) gBall(c, x, y, r, '#fbf4ea'); gBox(c, 24, 54, 82, 46, 8, '#efe4d4'); }, 1),
  parti: pic('sapka-parti', 100, 120, (c) => { const g = c.createLinearGradient(12, 0, 88, 0); g.addColorStop(0, '#ff6fa8'); g.addColorStop(1, '#b0246a'); c.fillStyle = g; c.beginPath(); c.moveTo(50, 12); c.lineTo(90, 112); c.quadraticCurveTo(50, 124, 10, 112); c.fill(); for (const [x, y, q] of [[50, 50, '#ffe14a'], [36, 84, '#6fe0ff'], [66, 92, '#ffe14a'], [58, 72, '#7be495']]) gBall(c, x, y, 7, q); gBall(c, 50, 14, 13, '#ffe14a'); }, 1),
  karpuz: pic('sapka-karpuz', 136, 80, (c) => { gBall(c, 68, 74, 62, '#2f8f3a', 66); c.strokeStyle = '#1c5a26'; c.lineWidth = 7; for (const x of [-36, -12, 12, 36]) { c.beginPath(); c.moveTo(68 + x * .3, 12); c.quadraticCurveTo(68 + x * 1.5, 34, 68 + x * 1.4, 74); c.stroke(); } gBox(c, 2, 66, 132, 14, 7, '#ff5a55'); }, 1),
  korsan: pic('sapka-korsan', 156, 84, (c) => { const g = c.createLinearGradient(0, 0, 0, 84); g.addColorStop(0, '#4b4654'); g.addColorStop(1, '#17131d'); c.fillStyle = g; c.beginPath(); c.moveTo(2, 66); c.quadraticCurveTo(34, 2, 78, 6); c.quadraticCurveTo(122, 2, 154, 66); c.quadraticCurveTo(78, 96, 2, 66); c.fill(); c.strokeStyle = '#ffc74a'; c.lineWidth = 4; c.stroke(); gBall(c, 78, 36, 14, '#fff'); c.fillStyle = '#17131d'; for (const x of [73, 84]) { c.beginPath(); c.arc(x, 36, 3.6, 0, TAU); c.fill(); } gBox(c, 71, 46, 15, 9, 3, '#ffffff'); }, 1),
  tac: pic('sapka-tac', 120, 78, (c) => { const g = c.createLinearGradient(0, 0, 120, 0); g.addColorStop(0, '#fff0a0'); g.addColorStop(.4, '#ffc52e'); g.addColorStop(1, '#b2700c'); c.fillStyle = g; c.beginPath(); c.moveTo(12, 74); c.lineTo(4, 16); c.lineTo(34, 42); c.lineTo(60, 6); c.lineTo(86, 42); c.lineTo(116, 16); c.lineTo(108, 74); c.fill(); for (const [x, y, q] of [[60, 56, '#e02a4a'], [30, 60, '#2f78e0'], [90, 60, '#2fa04f'], [60, 9, '#ff7a2b'], [6, 17, '#ff7a2b'], [114, 17, '#ff7a2b']]) gBall(c, x, y, 7, q); }, 1)
};
const heartPic = [0, 1].map((k) => cache(() => stamp(38, 36, (c) => { c.beginPath(); c.moveTo(19, 33); c.bezierCurveTo(-8, 14, 6, -4, 19, 9); c.bezierCurveTo(32, -4, 46, 14, 19, 33); c.fillStyle = k ? '#ff3b4e' : 'rgba(20,8,5,.75)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#2a0c08'; c.stroke(); if (k) { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(11, 11, 5, 3.4, -.7, 0, TAU); c.fill(); } }))), glowPic = cache(() => stamp(150, 150, (c) => { const g = c.createRadialGradient(75, 75, 12, 75, 75, 75); g.addColorStop(0, 'rgba(255,224,140,.75)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 150, 150); }));
const lumpPic = cache(() => stamp(64, 60, (c) => { gBall(c, 32, 31, 28, '#ff5a45', 26); c.fillStyle = '#fff9'; c.beginPath(); c.ellipse(23, 19, 8, 5, -.6, 0, TAU); c.fill(); })), icePic = cache(() => stamp(200, 74, (c) => { c.fillStyle = '#d6f4ff'; c.strokeStyle = '#8fd4f2'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = 10 + i * 20, h = [30, 52, 38, 66, 44, 70, 36, 54, 28][i]; c.beginPath(); c.moveTo(x - 10, 4); c.lineTo(x + 12, 4); c.lineTo(x, h); c.closePath(); c.fill(); c.stroke(); } }));
const words = {}, tagPic = (s, size, col) => { const k = s + size + col; if (!words[k]) words[k] = cache(() => textStamp(s, size, col, '#3a1206')); return words[k](); };
const eyeHole = cache(() => { const k = document.createElement('canvas'); k.width = k.height = 340; const c = k.getContext('2d'), g = c.createRadialGradient(170, 170, 70, 170, 170, 168); g.addColorStop(0, 'rgba(6,3,8,0)'); g.addColorStop(1, 'rgb(6,3,8)'); c.fillStyle = g; c.fillRect(0, 0, 340, 340); return k; });
/* seaside evening: the ready city sky, with sea, railing, palms and lamps painted over it until a-sahil is there */
function seaside(c) {
  const i = IMG['a-cati']; if (has('a-cati')) c.drawImage(i, 0, i.height * .1, i.width, i.height * .68, 0, 0, W, 372); else { c.fillStyle = '#7a3414'; c.fillRect(0, 0, W, 372); }
  let g = c.createLinearGradient(0, 366, 0, H); g.addColorStop(0, '#e08a35'); g.addColorStop(.16, '#8c4a2c'); g.addColorStop(1, '#231219'); c.fillStyle = g; c.fillRect(0, 366, W, 180); for (let n = 0; n < 90; n++) { const y = 370 + ((n * 37) % 100) * .8, w = 12 + (n * 13) % 46, x = W / 2 + Math.sin(n * 7.3) * (60 + (y - 366) * 4.4); c.fillStyle = `rgba(255,205,120,${.5 - (y - 366) / 220})`; c.fillRect(x - w / 2, y, w, 2.2); }
  g = c.createLinearGradient(0, 440, 0, H); g.addColorStop(0, '#6a3d26'); g.addColorStop(1, '#2a150f'); c.fillStyle = g; c.fillRect(0, 446, W, 100); c.fillStyle = '#25130e'; for (let x = 14; x < W; x += 58) c.fillRect(x, 392, 7, 58); c.fillRect(0, 388, W, 8); c.fillRect(0, 418, W, 4); c.fillStyle = 'rgba(255,190,110,.5)'; c.fillRect(0, 388, W, 2);
  c.lineCap = 'round'; for (const [x, s] of [[-6, 1], [W + 8, -1]]) { c.strokeStyle = '#1a0d0b'; c.lineWidth = 17; c.beginPath(); c.moveTo(x, 450); c.quadraticCurveTo(x + s * 4, 220, x + s * 40, 96); c.stroke(); for (let n = 0; n < 9; n++) { const a = -PI + n * PI / 7.2 - .2, L = 118; for (let q = 0; q < 15; q++) { const u = q / 14, px = x + s * 40 + Math.cos(a) * L * u, py = 96 + Math.sin(a) * L * .55 * u + u * u * 78; c.lineWidth = 5 * (1 - u) + 2; c.strokeStyle = n % 2 ? '#20120e' : '#2c1810'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 9 - 4, py + 26 * Math.sin(u * PI * .85) + 5); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 9 + 6, py + 22 * Math.sin(u * PI * .85) + 5); c.stroke(); } } }
  c.strokeStyle = '#1a0d0b'; c.lineWidth = 2.5; const Y = (x) => 74 + Math.pow((((x + 20) % 200) - 100) / 100, 2) * -34 + 26; c.beginPath(); for (let x = -20; x <= W + 20; x += 10) c.lineTo(x, Y(x)); c.stroke(); let n = 0; for (let x = 0; x <= W; x += 40, n++) { const y = Y(x) + 9, q = ['#ffd57a', '#ff9c5a', '#ffe9b8', '#ff7f6a'][n % 4], r = c.createRadialGradient(x, y, 1, x, y, 30); r.addColorStop(0, shade(q, 0).replace('rgb', 'rgba').replace(')', ',.55)')); r.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = r; c.fillRect(x - 30, y - 30, 60, 60); gBall(c, x, y, 6.5, q); }
}

/* straight pictures land on whole pixels at their real size: several times quicker to paint than a turned or scaled one */
const blit = (c, p, x, y) => c.drawImage(p, Math.round(x * scale) / scale, Math.round(y * scale) / scale, p.width / scale, p.height / scale);
const mirror = (get, on) => (on ? cache(() => { const p = get(); return stamp(p.w, p.h, (b) => { b.translate(p.w, 0); b.scale(-1, 1); b.drawImage(p, 0, 0, p.w, p.h); }); }) : get);
/* turned copies of the arms, one every 4 degrees, made when first needed. (px, py) is the pivot in the picture, it lands on (X, Y) */
const SPUN = new Map(); let spunNo = -1;
function spin(c, img, id, a, sy, px, py, X, Y) {
  if (spunNo !== sizeNo || SPUN.size > 440) { SPUN.clear(); spunNo = sizeNo; } const N = 96, n = ((Math.round(a / TAU * N) % N) + N) % N, key = id + n + (sy < 0 ? 'm' : ''); let s = SPUN.get(key);
  if (!s) { const t = n * TAU / N, C = Math.cos(t), K = Math.sin(t); let x0 = 0, y0 = 0, x1 = 0, y1 = 0; for (const u of [-px, img.w - px]) for (const v of [-py * sy, (img.h - py) * sy]) { const x = u * C - v * K, y = u * K + v * C; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } x0 -= 1; y0 -= 1; s = { x: x0, y: y0, p: stamp(x1 - x0 + 1, y1 - y0 + 1, (b) => { b.translate(-x0, -y0); b.rotate(t); b.scale(1, sy); b.drawImage(img, -px, -py, img.w, img.h); }) }; SPUN.set(key, s); }
  blit(c, s.p, X + s.x, Y + s.y);
}
const HAT2 = {}, hatPic = (k, m) => (HAT2[k + m] ||= mirror(HATP[k], m))();

/* ---------- a person from the waist up ---------- */
/* where the face is in each head picture (0 to 1): n nose, m mouth, e eyes, h top for the hat */
const YUZ = { samet: { n: [.72, .37], m: [.66, .62], e: [.46, .3, .77, .28], h: [.5, .13] }, kaan: { n: [.7, .4], m: [.66, .6], e: [.5, .36, .75, .34], h: [.45, .15] }, tosun: { n: [.7, .65], m: [.74, .77], e: [.5, .54, .83, .55], h: [.52, .19] }, panik: { n: [.55, .6], m: [.62, .77], e: [.34, .57, .72, .48], h: [.52, .19] }, koca: { n: [.58, .64], m: [.56, .76], e: [.48, .53, .72, .65], h: [.52, .17] }, kaleci: { n: [.66, .58], m: [.48, .78], e: [.47, .48, .75, .57], h: [.55, .17] }, tarik: { n: [.78, .7], m: [.68, .8], e: [.65, .56, .83, .64], h: [.58, .13] }, kirpi: { n: [.7, .6], m: [.74, .8], e: [.49, .62, .78, .53], h: [.42, .25] }, cem: { n: [.4, .66], m: [.34, .8], e: [.23, .58, .55, .64], h: [.45, .2] }, elif: { n: [.7, .74], m: [.62, .83], e: [.6, .56, .8, .7], h: [.68, .1] }, pilot: { n: [.57, .82], m: [.5, .88], e: [.44, .68, .72, .75], h: [.5, .1] }, bilgin: { n: [.52, .76], m: [.48, .86], e: [.37, .63, .68, .69], h: [.46, .14] }, portakal: { n: [.68, .46], m: [.75, .61], e: [.54, .48, .87, .36], h: [.62, .16] }, limon: { n: [.62, .48], m: [.61, .58], e: [.5, .4, .8, .54], h: [.5, .15] }, yilan: { n: [.9, .45], m: [.66, .66], e: [.42, .26, .83, .26], h: [.5, .1] }, tahta: { n: [.53, .5], m: [.53, .76], e: [.28, .36, .74, .37], h: [.5, .09] } };
const TINT = { r1: 'rgba(255,40,10,.26)', r2: 'rgba(255,20,0,.46)', mavi: 'rgba(60,170,255,.55)', yesil: 'rgba(110,190,40,.5)', kara: 'rgba(24,14,10,.72)' };
class Adam {
  constructor(o) { Object.assign(this, { k: 0, ox: 0, oy: 0, vx: 0, vy: 0, lx: 0, ly: 0, a: 0, va: 0, ta: 0, ha: 0, hva: 0, tha: 0, sq: 0, vsq: 0, hy: 0, hvy: 0, z: 1, taps: 0, fly: 0, laugh: 0, shake: 0, tint: '', mess: [], cone: 0, lump: 0, ice: 0, star: 0, blink: rnd(0, 200), G: null, hat: 0, haty: 0, hatv: 0, hata: 0, squash: 0, ph: rnd(0, 6), lock: 0 }, o); this.dir = this.k ? -1 : 1; this.st = KISI[this.kim]; this.f = YUZ[this.kim]; this.x0 = this.k ? W - 160 : 160; this.y0 = 494; this.q = S * 1.06; this.h = [0, 1].map((i) => ({ x: this.x0 + this.dir * (REST[0] - i * 40), y: REST[1] + i * 8 })); this.pic = cache(() => this.make()); }
  make() {
    const s = S, m = this.k, o = IMG['o-' + this.kim], f = IMG['f-' + this.kit], st = this.st, hw = Math.round(st.w * 2), hh = st.h * 2, w = st.w * this.q, h = st.h * this.q, bw = 62 * s, bh = 84 * s, ok = o && o.width, flip = (b, W0) => { if (m) { b.translate(W0, 0); b.scale(-1, 1); } };
    const body = (seller) => stamp(bw, bh, (b) => { flip(b, bw); if (f && f.width) { b.drawImage(f, 0, 132, 124, 124, 0, 49 * s, bw, bw); b.drawImage(f, 0, 0, 124, 132, 0, 0, bw, 66 * s); } if (ok) b.drawImage(o, hw + 4, 0, 124, 66, 0, 0, bw, 33 * s); if (seller) b.drawImage(apronPic(), 7 * s, 15 * s, 52 * s, 52 * s); });
    const head = (t) => stamp(w, h, (b) => { flip(b, w); if (ok) b.drawImage(o, 0, 0, hw, hh, 0, 0, w, h); if (t) { b.globalCompositeOperation = 'source-atop'; b.fillStyle = TINT[t]; b.fillRect(0, 0, 999, 999); } }), P = { b: [body(0), body(1)], n: head(''), t: {}, fore: cut(o, 0, hh + 4, 150, 64, 75 * s, 32 * s), up: cut(o, 154, hh + 4, 92, 42, 46 * s, 21 * s) };
    P.tint = (t) => (t ? (P.t[t] ||= head(t)) : P.n); return P;
  }
  get x() { return this.x0 + this.ox; } get y() { return this.y0 + this.oy; }
  at(u, v) { const s = S * this.z, c = Math.cos(this.a), k = Math.sin(this.a); u *= this.dir * s; v *= s; return [this.x + u * c + v * k, this.y + u * k - v * c]; }
  neck() { const [x, y] = this.at(2, 46); return [x, y + this.hy]; }
  /* a point of the head picture in stage units */
  spot(u, v) { const [x, y] = this.neck(), a = this.a + this.ha, w = this.st.w * this.q * this.z, h = this.st.h * this.q * this.z, px = (u - .5) * w * this.dir * (1 - this.sq), py = (v - .93) * h * (1 + this.sq); return [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)]; }
  face(k) { return this.spot(this.f[k][0], this.f[k][1]); }
  head() { const [x, y] = this.spot(.5, .5); return { x, y }; }
  kick(vx, vy = 0, va = 0) { this.vx += vx; this.vy += vy; this.hva += va; }
  step() {
    if (this.fly) { this.fly--; this.vy += .55; this.ox += this.vx; this.oy += this.vy; this.a += this.va; if (!this.fly) { this.a = this.va = 0; this.ox = -this.dir * 330; this.oy = 60; this.vx = this.vy = 0; } }
    else { this.vx = (this.vx + (this.lx - this.ox) * .14) * .7; this.vy = (this.vy + (this.ly - this.oy) * .16) * .72; this.ox += this.vx; this.oy += this.vy; this.va = (this.va + (this.ta - this.a) * .16) * .7; this.a += this.va; }
    const L = this.laugh ? 1 : 0; if (L) { this.laugh--; const t = Math.sin(Loop.tick * .62); this.vsq += t * .016; this.hva += Math.cos(Loop.tick * .31) * .006; this.tha = -.16 * this.dir; this.oy += t * 1.4; } else this.tha = 0;
    if (this.shake) { this.shake--; this.hva += Math.sin(Loop.tick * 1.9) * .035; }
    this.hva = (this.hva + (this.tha + (this.look || 0) - this.ha) * .13 - this.va * .12) * .8; this.ha = clamp(this.ha + this.hva, -1.1, 1.1); this.vsq = (this.vsq - (this.sq - this.squash) * .2) * .8; this.sq = clamp(this.sq + this.vsq, -.42, .55);
    this.hvy += 1.1; this.hy += this.hvy; if (this.hy > 0) { if (this.hvy > 5) { this.vsq -= .12; ses('boing'); } this.hy = 0; this.hvy *= -.25; if (this.hvy > -1.5) this.hvy = 0; }
    this.hatv += .8; this.haty += this.hatv; if (this.haty > 0) { this.haty = 0; this.hatv *= -.3; this.hata *= .6; } this.hata *= .97; if (this.star) this.star--; if (this.lock) this.lock--;
    for (const m of this.mess) if (m.t++ > 20 && m.y < .95) m.y += .0011;
  }
  /* the arm bends at the elbow and stretches like rubber when the hand is far. h = where the palm is */
  arm(c, i, wavy) {
    const p = this.pic(), s = S * this.z, h = this.h[i], [sx, sy] = this.at(i ? 17 : -13, 38), A = 34 * s, B = 50 * s, dx = h.x - sx, dy = h.y - sy, d = hyp(dx, dy) || 1, q = Math.max(1, d / ((A + B) * .985)), a = A * q, b = B * q, D = clamp(d, Math.abs(a - b) + 1, a + b - .5), t = Math.atan2(dy, dx), e = Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1)) * this.dir, a1 = t + e, ex = sx + Math.cos(a1) * a, ey = sy + Math.sin(a1) * a, a2 = Math.atan2(h.y - ey, h.x - ex), f = this.dir * (i ? 1 : -1) * (this.flip ? -1 : 1), th = clamp(1.08 - (q - 1) * .3, .7, 1.1);
    if (q < 1.015 && this.z === 1) { const id = this.kim + this.k; spin(c, p.up, id + 'u', a1, f * 1.08, 9 * s, 10.5 * s, sx, sy); return spin(c, p.fore, id + 'f', a2, f * 1.1, 58 * s, 16 * s, h.x, h.y); }
    c.save(); c.translate(sx, sy); c.rotate(a1); c.scale(q, f * th); c.drawImage(p.up, -9 * s, -10.5 * s, 46 * s, 21 * s); c.restore(); c.save(); c.translate(ex, ey); c.rotate(a2); c.scale(mix(q, 1, .15), f * mix(th, 1.12, .5)); c.drawImage(p.fore, -8 * s, -16 * s, 75 * s, 32 * s); c.restore();
  }
  body(c, seller) {
    const p = this.pic().b[seller ? 1 : 0], s = S * this.z; if (this.fly && this.y > 900) return; this.arm(c, 1);
    if (Math.abs(this.a) < .012 && this.z === 1) blit(c, p, this.x - 31 * s, this.y - 57 * s); else { c.save(); c.translate(this.x, this.y); c.rotate(this.a); c.drawImage(p, -31 * s, -57 * s, 62 * s, 84 * s); c.restore(); } this.headDraw(c);
  }
  headDraw(c) {
    const p = this.pic(), z = this.z, d = this.dir, w = this.st.w * this.q, h = this.st.h * this.q, [x, y] = this.neck(), F = this.f, X = (u) => (u - .5) * w * d, Y = (v) => (v - .93) * h, img = p.tint(this.tint || (this.red > .7 ? 'r2' : this.red > .3 ? 'r1' : '')), an = this.a + this.ha, still = Math.abs(an) < .02 && Math.abs(this.sq) < .012 && z === 1, H0 = this.hat && hatPic(this.hatk, this.k);
    if (still) blit(c, img, x - w / 2, y - h * .93); if (still && H0 && this.haty === 0 && !this.hats && Math.abs(this.hata) < .02 && !this.mess.length) return blit(c, H0, x + X(F.h[0]) - H0.w / 2, y + Y(F.h[1]) - H0.h + 16);
    c.save(); c.translate(x, y); if (!still) { c.rotate(an); c.scale((1 - this.sq) * z, (1 + this.sq) * z); c.drawImage(img, -w / 2, -h * .93, w, h); }
    if (this.lump) { const k = this.lump * (1 + Math.sin(Loop.tick * .3) * .06); c.drawImage(lumpPic(), X(F.n[0]) - 32 * k, Y(F.n[1]) - 30 * k, 64 * k, 60 * k); }
    if (this.ice) c.drawImage(icePic(), -w * .42, Y(F.h[1]) - 6, w * .84, 74);
    for (const m of this.mess) { const n = m.s * Math.min(1, .4 + m.t * .12); c.save(); c.translate(X(m.x), Y(m.y)); c.rotate(m.a); c.drawImage(splatOf(m.f || M.flav), -95 * n, -82 * n, 190 * n, 176 * n); c.restore(); }
    if (this.wide) for (const i of [0, 2]) { const ex = X(F.e[i]), ey = Y(F.e[i + 1]), b = (Loop.tick + this.blink) % 46 < 5 ? .12 : 1; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 17, 20 * b, 0, 0, TAU); c.fill(); c.strokeStyle = '#5b2a12'; c.lineWidth = 2.5; c.stroke(); if (b > .5) { c.fillStyle = '#1b0d06'; c.beginPath(); c.arc(ex + 3 * d, ey + 2, 7.5, 0, TAU); c.fill(); } }
    if (this.cone) { c.save(); c.translate(X(F.n[0]), Y(F.n[1] + .02)); c.rotate(-1.45 * d); c.drawImage(conePic(), -33, -12, 66, 100); c.restore(); }
    if (H0) { c.save(); c.translate(X(F.h[0]), Y(F.h[1]) + this.haty + this.hats * 40); c.rotate(this.hata * d); if (this.hats) c.scale(1, .65); c.drawImage(H0, -H0.w / 2, -H0.h + 16, H0.w, H0.h); c.restore(); }
    c.restore(); if (this.star) { const q = this.head(), t = Loop.tick * .14; for (let i = 0; i < 4; i++) star(c, q.x + Math.cos(t + i * TAU / 4) * 82 * z, q.y - 96 * z + Math.sin(t + i * TAU / 4) * 17, 13); }
  }
}

/* ---------- match and rounds ---------- */
const U = (u) => (M.c ? W - u : u), inTrick = () => M.trick && M.trick.t <= M.trick.safe, canGrab = () => M.ph === 'oyna' && !M.cu.G && !M.cu.lock && !(M.rule.busy && M.rule.busy(M)), after = (n, f) => M.tl.push([n, f]);
function newMatch(o, idle) {
  M = { ...o, idle, drops: [], sc: [0, 0], coins: 0, round: 0, c: 0, tl: [], bag: Bag(RULES.filter((r) => r.id !== 'x')), get cu() { return this.men[this.c]; }, get se() { return this.men[1 - this.c]; } };
  FX.length = WORDS.length = 0; M.men = o.teams.map((t, k) => new Adam({ k, kim: t.kim[0], kit: t.kit, hatk: k === 0 || o.mode === 'iki' || idle ? hatNow() : pick(Object.keys(HATS)), hats: 0 })); if (idle) M.men.forEach((p) => (p.hatk = 'fes')); M.c = idle ? 1 : o.mode === 'iki' ? pick([0, 1]) : 0; M.c = 1 - M.c; M.flav = Mine.ball || 'cilek'; newRound(true); if (!idle) { ses('duduk'); Snd.hall(true); }
}
const hatNow = () => (Mine.x0 && Mine.x0.now) || 'fes';
function newRound(first) {
  const last = M.sc[0] === GOAL - 1 && M.sc[1] === GOAL - 1, r = M.rule = first ? RULES.find((q) => q.id === M.rule0) || RULES[0] : last ? RULES.find((q) => q.duel) : M.round === 1 && !M.idle ? pick(RULES.filter((q) => /^(dev|uzun|kedi|dil)$/.test(q.id))) : M.bag();
  M.round++; M.c = 1 - M.c; Object.assign(M, { ph: 'gir', t: 0, tl: [], trick: null, hearts: r.hearts || 3, maxH: r.hearts || 3, loose: 0, maxL: (r.loose || 3) + (M.humans === 1 && M.c === 1 ? Math.round(Math.pow(1 - M.level, 3) * 4.6) : 0), safe: r.safe || 1, open: r.open || 11, cat: null, bee: null, hot: 0, duel: null, seg: null, sw: 0, baited: 0, flying: null, ai: [{}, {}], fakeT: -99 });
  M.cone = { x: U(520), y: 250, vx: 0, vy: 0, a: 0, va: 0, sa: 0, sva: 0, k: 1, on: 'sopa', ph: 0, spin: 0, trail: [] }; M.tip = { x: U(520), y: 250, vx: 0, vy: 0 };
  M.men.forEach((p, i) => { Object.assign(p, { G: null, tint: '', mess: [], empty: 0, cone: 0, lump: 0, ice: 0, star: 0, wide: 0, laugh: 0, shake: 0, squash: 0, lx: 0, ly: 0, ta: 0, look: 0, red: 0, lock: 0, z: 1, hats: 0, G2: null, tongue: null }); const was = p.hat; p.hat = !r.duel && i !== M.c ? 1 : 0; if (p.hat && !was) { p.haty = -190; p.hatv = -4; p.hata = 1.4 * p.dir; } if (p.fly) { p.fly = 1; } });
  if (!M.peek) { const k = Object.keys(KISI).filter((q) => !M.men.some((p) => p.kim === q)).sort(() => Math.random() - .5).slice(0, 3); M.peek = k.map((kim, i) => ({ kim, x: 396 + i * 84, y: 0, v: 0, ph: i * 2, pic: headPic(kim, 74) })); const P = M.peek; load(k.map((q) => 'o-' + q)).then(() => P.forEach((p) => (p.pic = headPic(p.kim, 74)))); }
  if (r.mini) { M.se.z = r.mini; } if (r.duel) { M.duel = { n: 0, t: 0, wait: 40, item: null, left: 2 + (Math.random() * 3 | 0) }; M.cone.on = 'yok'; } if (r.on) r.on(M); if (!first) ses('sapka'); M.ad = last ? 'Son külah!' : r.ad; Banner.show(M.ad, last ? 'Dondurma çıkınca bas' : r.alt);
  after(first ? 55 : 48, () => { M.ph = 'oyna'; M.t = 0; M.seg = { d: SWING[5], t: -34, m: false }; if (!r.duel) ses('zil'); });
}
function swapRoles() { M.c = 1 - M.c; M.swapAt = M.t + rnd(210, 300); M.hearts = M.maxH; M.loose = 0; M.men.forEach((p, i) => { p.G = null; p.red = 0; p.lx = p.ta = 0; p.hat = i !== M.c ? 1 : 0; if (p.hat) { p.haty = -200; p.hatv = -6; } p.vsq += .14; }); M.ai = [{}, {}]; M.seg = null; M.cone.x = U(520); word('DEĞİŞ TONTON!', W / 2, 210, 46, '#7fe3ff', 60); ses('duduk'); quake(7); freeze(5); }
function point(team) { M.sc[team]++; if (team === 0 && M.humans === 1) M.coins++; bits(M.men[team].x, 200, 24, [KITCOL[M.teams[team].kit], '#ffd23e', '#fff', '#ff5d8f', '#4cd964'], 11, .17, 9, 95); ses('tezahurat', M.sc[team] >= GOAL ? 1.4 : 1); if (M.sc[team] >= GOAL) M.over = 1; }

/* ---------- the cone: swings by itself, whips away in a trick ---------- */
/* swing patterns: distance from the customer's edge (small = close) and height, t from 0 to 1 */
const SWING = [
  { n: 130, f: (t) => [430 + 108 * Math.cos(t * TAU * 1.5), 285 + 34 * Math.sin(t * TAU * 3)] },
  { n: 104, f: (t) => [420 + 92 * Math.cos(t * TAU * 2), 285 + 74 * Math.sin(t * TAU * 2)] },
  { n: 62, f: (t) => [t < .72 ? 312 + 9 * Math.sin(t * 40) : 480, 292 + 8 * Math.cos(t * 31)] },
  { n: 84, f: (t) => [400 + 60 * Math.sin(t * TAU), 240 + 95 * Math.sin(t * TAU * 2)] },
  { n: 70, f: (t) => [t % .5 < .25 ? 350 : 500, t % .5 < .25 ? 330 : 230] },
  { n: 92, f: (t) => [540 - 215 * Math.sin(t * PI), 300 - 60 * Math.sin(t * TAU)] }
];
/* every trick has its own length in ticks: who learns them by eye knows when the cone comes back */
const TRICKS = { burun: 21, ters: 25, bos: 28, pervane: 31, yukari: 35, arka: 38 };
function startTrick(free) {
  if (M.trick || M.ph !== 'oyna') return false; const c = M.cone, near = U(M.rule.big ? 390 : 372), k = pick(Object.keys(TRICKS).filter((q) => q !== M.lastK && !(M.rule.cones && (q === 'bos' || q === 'arka')) && !(M.rule.mini && q === 'arka')));
  M.lastK = k; M.trick = { k, k0: k, vs: M.cu.G, t: 0, x: c.x, y: c.y, ex: near + rnd(-18, 18), ey: rnd(318, 350), a0: c.a, won: 0, free: free || 0, end: 0, safe: Math.round(TRICKS[k] * M.safe) }; c.trail.length = 0; if (M.cu.G && M.cu.G.kind < 2) { M.cu.G.fx = c.x; M.cu.G.fy = c.y; M.trick.real = 1; M.trick.left = M.cu.G.T - M.cu.G.t; } c.spin = 0; ses('hile'); const s = M.se; s.vsq += .1; s.kick(-s.dir * 5, -2, -.05 * s.dir); return true;
}
function trickAt(q, p) {
  const s = Math.sin(p * PI), d = M.c ? 1 : -1, e = p * p * (3 - 2 * p), bx = mix(q.x, q.ex, e), by = mix(q.y, q.ey, e), se = M.se, wide = Math.pow(s, .55);
  if (q.k === 'ters') return [bx - d * 70 * wide, by - 50 * s, PI * Math.min(1, wide * 1.15) * d * (p < .5 ? 1 : 1)];
  if (q.k === 'arka') return [mix(bx, se.x - d * 96, wide), by - 175 * Math.pow(Math.sin(p * TAU), 2) * .9, -2.2 * wide * d];
  if (q.k === 'pervane') { const [hx, hy] = se.at(26, 30), R = 205, a0 = Math.atan2(q.y - hy, q.x - hx), g = Math.sin(clamp(p * 1.25, 0, 1) * PI) ; return [mix(bx, hx + Math.cos(a0 - d * p * TAU) * R, Math.min(1, g * 1.6)), mix(by, hy + Math.sin(a0 - d * p * TAU) * R, Math.min(1, g * 1.6)), -d * p * TAU]; }
  if (q.k === 'yukari') return [bx - d * 40 * wide, mix(by, 96, wide), d * p * TAU * 2]; if (q.k === 'bos') return [mix(bx, se.x + d * 70, wide), mix(by, 250, wide), -.5 * wide * d];
  const f = M.cu.face('n'), g = p < .5 ? Math.sin(p * TAU) : 0; if (p > .2 && p < .3 && !q.dab) { q.dab = 1; M.cu.mess.push({ x: M.cu.f.n[0], y: M.cu.f.n[1], s: .3, a: rnd(-1, 1), t: 0 }); M.cu.vsq -= .1; ses('plop'); sparks(f[0], f[1], 6, '#fff'); } return p < .5 ? [mix(q.x, f[0] - d * 34, g), mix(q.y, f[1] + 34, g), -.8 * g * d] : [mix(q.x, q.ex, (p - .5) * 2) - d * 90 * s, mix(q.y, q.ey, (p - .5) * 2), 0];
}
function coneStep() {
  const c = M.cone, r = M.rule, px = c.x, py = c.y, sp = (r.speed || 1) * (M.t > 720 ? .8 : 1) * (1 + Math.min(M.round, 9) * .025);
  if (c.on === 'sopa') {
    const q = M.trick; if (q) {
      q.t++; if (q.t <= q.safe) { const [x, y, a] = trickAt(q, q.t / q.safe), k = q.k === 'pervane' || q.k === 'burun' ? .8 : .62; c.x = mix(c.x, x, k); c.y = mix(c.y, y, k); c.a = a; c.va = 0; if (q.t % 2 === 0) { c.trail.push(c.x, c.y); if (c.trail.length > 16) c.trail.splice(0, 2); }
        if (r.cones) c.ph += TAU / 3 / q.safe; if (q.t === q.safe && !q.won && !q.free && M.ph === 'oyna') wasted(); }
      else if (q.won) { M.trick = null; M.seg = null; } else { if (c.trail.length) c.trail.splice(0, 2); const w = Math.sin(q.t * .3); c.x = mix(c.x, q.ex + w * 5, .3); c.y = mix(c.y, q.ey + Math.abs(w) * 5, .3); c.a = mix(c.a % TAU, .16 * (M.c ? 1 : -1) + w * .08, .3); if (q.t >= q.safe + (q.free ? 2 : M.open) || q.end) { M.trick = null; M.seg = null; } }
    } else {
      if (!M.seg || (M.seg.t += sp) > M.seg.d.n) { const d = pick(SWING.filter((s) => !M.seg || s !== M.seg.d)); M.seg = { d, t: 0, m: Math.random() < .5 }; if (!M.idle && M.ph === 'oyna') ses('zil'); }
      let [u, y] = M.seg.d.f(M.seg.m && M.seg.d.n > 80 ? 1 - M.seg.t / M.seg.d.n : M.seg.t / M.seg.d.n); u = 415 + (u - 415) * (r.amp || 1) + (r.near || 0); y = 285 + (y - 285) * Math.min(1.2, r.amp || 1); if (M.ph === 'olay' || M.ph === 'son') { u = 500; y = 230; } if (M.ph === 'gir') { u = 500; y = 290; }
      u = clamp(u, 262, 610); const k = r.big ? .05 : .085; c.vx = (c.vx + (U(u) - c.x) * k) * .74; c.vy = (c.vy + (y - c.y) * k) * .74; c.x += c.vx; c.y += c.vy; if (r.cones) c.ph += .026; c.va = (c.va + (clamp(-c.vx * .05, -.5, .5) - c.a) * .12) * .84; c.a = Math.atan2(Math.sin(c.a), Math.cos(c.a)) + c.va; if (c.trail.length) c.trail.splice(0, 2);
    }
    M.tip.x = c.x; M.tip.y = c.y; M.tip.vx = c.x - px;
  } else { c.trail.length = 0; const p = M.tip; p.vx = (p.vx + (U(560) - p.x) * .1) * .82; p.vy = (p.vy + (210 - p.y) * .1) * .82; p.x += p.vx; p.y += p.vy; if (c.on === 'el') { const h = M.cu.h[0]; const l = M.rule.tongue && M.cu.tongue; c.x = l ? l[2] : mix(c.x, h.x, .45); c.y = l ? l[3] + 26 : mix(c.y, h.y - 14, .45); c.a *= .8; } if (c.on === 'at') { c.vy += .7; c.x += c.vx; c.y += c.vy; c.a += .3; if (c.y > 700) c.on = 'yok'; } }
  const lean = (M.loose / M.maxL) * .62 * (M.c ? 1 : -1); c.sva = (c.sva + (lean + clamp((px - c.x) * .012, -.3, .3) - c.sa) * .2) * .86; c.sa = clamp(c.sa + c.sva, -.95, .95); if (M.loose >= M.maxL - 1 && M.ph === 'oyna') c.sa += Math.sin(Loop.tick * .8) * .03;
  if (M.t > 600 && Loop.tick % 7 === 0) drip();
}
const drip = () => { const c = M.cone; if (FX.length < 110 && c.on === 'sopa') FX.push({ k: 2, x: c.x + rnd(-24, 24), y: c.y + 4, vx: 0, vy: 1, g: .25, s: 7, t: 0, m: 40, c: FLAV[M.flav][2], a: 0, va: 0 }); }, sweat = (p) => { const h = p.head(); if (FX.length < 110) FX.push({ k: 2, x: h.x + rnd(-60, 60), y: h.y - 60, vx: rnd(-2, 2), vy: -2, g: .25, s: 6, t: 0, m: 34, c: '#9fe2ff', a: 0, va: 0 }); };
/* the three cones of the shell game turn around the tip of the stick, number 0 is the real one */
const coneAt = (i) => { const c = M.cone; if (!M.rule.cones) return [c.x, c.y]; const a = c.ph + i * TAU / 3; return [c.x + Math.cos(a) * 86, c.y + 6 + Math.sin(a) * 74]; };
function nearestCone() { if (!M.rule.cones) return 0; const [sx, sy] = [U(SHX), SHY]; let b = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const [x, y] = coneAt(i), d = hyp(x - sx, y - sy); if (d < bd) { bd = d; b = i; } } return b; }
function wasted() {
  const G = M.cu.G, c = M.cone, q = M.trick; q.vs = q.vs || G; if (q.vs && q.vs.kind === 2 && !q.vs.fresh) return; M.loose++; c.sva += .16 * (M.c ? 1 : -1); M.baited = M.cuFake || (M.cu.G && M.cu.G.kind === 2) ? 1 : 0; if (M.loose >= M.maxL) return win(M.c, 'dustu'); if (M.loose === M.maxL - 1) { word('DÜŞÜYOR!', c.x, c.y - 96, 32, '#ff8f5a', 50); ses('ooo'); } else word('BOŞA!', c.x, c.y - 96, 24, '#fff', 34);
}

/* ---------- the customer's hand ---------- */
function grabTime() { const q = M.trick, c = q ? { x: q.ex, y: q.ey } : M.cone, d = hyp(c.x - U(SHX), c.y - SHY); return Math.round((22 + Math.max(0, d - 190) * .05 - (M.cu.st.hiz - 3) * .5) * (M.rule.T || 1)); }
function startGrab(kind = 0) { const p = M.cu; p.G = { t: 0, kind, T: grabTime(), n: 0 }; if (!kind) ses('uzan'); p.vsq -= .05; }
const ease = (k) => k * .35 + k * k * (3 - 2 * k) * .65;
function grabStep() {
  const p = M.cu, b = BTN[M.c], G = p.G, r = M.rule; if (!G) { if (b.hit && canGrab()) startGrab(); return; } if (M.ph !== 'oyna') return; G.t++;
  if (G.kind === 0 && G.t < 9 && !b.d && (p.taps = M.t - (M.fakeT || -99) < 45 ? p.taps + 1 : 0) >= 2) { G.kind = 1; p.taps = 0; } // wild tapping: the third tap grabs for real
  if (G.kind === 0 && !b.d && G.t <= 9) { G.kind = 2; G.end = G.t; M.cuFake = 55; G.fresh = M.t - (M.fakeT || -99) > 72; M.fakeT = M.t; } if (G.kind === 0 && G.t === 9) { G.kind = 1; p.taps = 0; }
  if (G.kind === 1) { if (G.t === G.T) arrive(0); else if (r.twin && G.t === G.T + r.twin) arrive(1); }
  if (G.kind === 2 && G.t > 26) { p.G = null; }
}
function arrive(n) {
  const p = M.cu, G = p.G, r = M.rule, d0 = [U(SHX), SHY], i = nearestCone(), [cx0, cy0] = coneAt(i), d = hyp(cx0 - d0[0], cy0 - d0[1]), limit = REACH * (1 + (p.st.zip - 3) * .02) * (r.reach || 1), more = r.twin && n === 0; let why = '';
  if (inTrick()) why = 'kac'; else if (d > limit) why = 'kisa'; else if (i) why = 'corap'; else if (r.touch) why = r.touch(M);
  if (!why) return win(M.c, 'kap'); if (more) { G.first = why; G.fx = M.cone.x; G.fy = M.cone.y; ses('bos'); return; }
  if (why === 'kac') { const q = M.trick; q.won = 1; if (hyp(M.cone.x - p.h[0].x, M.cone.y - p.h[0].y) < 190 && q.k !== 'arka' || q.k === 'burun') { q.k = 'yukari'; q.x = M.cone.x; q.y = M.cone.y; q.t = 3; } else if (q.t > q.safe - 12) q.t = q.safe - 12; q.ex = U(520); q.ey = 230; if (q.left !== undefined && q.left <= 6) { word('SON ANDA!', M.se.x0 + M.se.dir * 185, 176, 36, '#7be495', 60); M.late = 1; if (M.c === 1) { count('sonan'); if (M.humans === 1) M.coins++; } } if (M.c === 1) count('kacir'); } miss(why);
}
const SAY = { kac: ['HOOOP!', 'OLMADI!', 'KAÇTI!', 'BİR DAHA!', 'ELİN BOŞ!', 'YAVAŞ!'], kisa: ['YETİŞMEDİ!'], corap: ['ÇORAP!'], ari: ['VIZZT!'], aci: ['YANDIM!'], kedi: ['PENÇE!'] };
function miss(why) {
  const p = M.cu, s = M.se, c = M.cone, G = p.G || { fx: c.x }, hx = p.h[0].x, hy = p.h[0].y; M.ph = 'olay'; M.hearts = Math.max(0, Math.ceil(M.hearts - .001) - 1); if (G) G.kind = 3; ses('bos'); freeze(4); quake(6); const kk = why === 'kac' && M.trick ? M.trick.k0 : ''; if (kk === 'bos') p.empty = 52; if (why !== 'kedi') word(kk === 'bos' ? 'BOŞ KÜLAH!' : kk === 'burun' ? 'BURNUNA!' : pick(SAY[why]), (hx + W / 2) / 2, clamp(hy - 90, 130, 330), 44, '#ffd23e', 55);
  p.red = 1 - M.hearts / M.maxH; p.vsq += .16; p.kick(p.dir * 7, 0, .16 * p.dir); s.laugh = 52; ses('gul'); sparks(hx, hy, 9); let n = 54;
  if (why === 'corap') { p.tint = 'yesil'; p.shake = 40; ses('koku'); puff(hx, hy, 8, 'rgba(150,200,60,.6)'); } if (why === 'ari') { p.lump = 1; p.star = 60; ses('ciglik'); p.hvy = -11; } if (why === 'aci') { n = 74; p.tint = 'r2'; p.hvy = -9; ses('ates'); M.fire = 46; } if (why === 'kac' && M.trick && M.trick.k0 !== 'bos' && !M.late && Math.random() < .7) after(12, () => { if (M.ph === 'olay') { const h = p.head(); M.bonk = 14; ses('kafa'); p.vsq -= .26; p.star = 40; quake(5); word('TOK!', h.x - p.dir * 30, h.y - 110, 34, '#fff'); } });
  M.late = 0; if (M.hearts === 1) after(16, () => { steam(p); ses('of'); }); if (M.hearts <= 0) return after(why === 'aci' ? 48 : 30, () => win(1 - M.c, 'slap'));
  after(n, () => { M.ph = 'oyna'; p.G = null; p.tint = ''; M.trick = null; M.seg = null; });
}
function steam(p) { for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const h = p.head(); FX.push({ k: 0, x: h.x + k * 74, y: h.y - 10, vx: k * rnd(2, 5), vy: rnd(-2, 0), g: -.03, s: rnd(8, 14), t: 0, m: rnd(18, 30), c: 'rgba(255,255,255,.75)' }); } p.hvy = -7; }
function splash(x, y, n = 34) { ring(x, y, 130, '#fff'); bits(x, y, n, [FLAV[M.flav][2], '#fff', '#ffe9c8'], 13, .32, 13, 60); }

/* ---------- how a round ends: small scenes ---------- */
function win(team, how) {
  if (M.ph === 'son') return; M.ph = 'son'; if (how === 'slap') M.hearts = 0; if (how === 'dustu') M.loose = M.maxL; M.tl = []; M.how = how; const p = M.cu, s = M.se, c = M.cone, mine = team === 0, q = M.trick; let end = 128;
  if (how === 'kap') {
    c.on = 'el'; const bait = q && M.baited; freeze(7); quake(12); slow(20, .4); ses('kap'); ring(c.x, c.y, 120, '#7be495'); sparks(c.x, c.y, 16); word(bait ? 'KANDIRDI!' : pick(['KAPTI!', 'YAKALADI!', 'BENİM!']), W / 2, 150, 56, '#7be495', 70); point(team); if (mine) { count('kap'); if (bait) { count('kandir'); if (M.humans === 1) M.coins++; } }
    s.squash = .3; s.hvy = -13; s.hatv = -11; s.hata = .5; s.vsq += .3; ses('ciglik'); p.G.kind = 4; M.trick = null; p.lx = 0; p.ta = 0;
    [24, 37, 50].forEach((t, i) => after(t, () => { c.k = [.72, .4, 0][i]; const [x, y] = p.face('m'); bits(x, y, 12, [FLAV[M.flav][2], '#e59a3f', '#fff'], 7, .3, 9, 40); p.vsq -= .2; ses('isir'); word(['HAM!', 'HUM!', 'HAM!'][i], x + p.dir * [70, 20, 90][i], y - [50, 96, 60][i], 34, '#fff', 20); if (i === 2) { c.on = 'at'; c.vx = -p.dir * 9; c.vy = -13; } })); after(40, () => (s.squash = 0, s.shake = 30, tears(s)));
    after(66, () => pick([freezeBrain, burp, dance])(p, s));
  } else if (how === 'slap') {
    if (q) M.trick = null; p.shake = 26; p.red = 1; p.lx = p.dir * 26; steam(p); s.laugh = 0; s.lx = -s.dir * 46; s.ta = -s.dir * .16; M.wind = 1; slow(12, .5);
    after(20, () => { M.wind = 2; s.lx = s.dir * 80; s.ta = s.dir * .26; ses('hile'); }); after(27, () => {
      const [x, y] = p.face('n'); M.wind = 0; c.on = 'yok'; p.mess.push({ x: p.f.n[0] - .06, y: p.f.n[1], s: 1.08, a: rnd(-.3, .3), t: 0 }); p.cone = 1; p.wide = 1; p.red = 0; freeze(9); quake(22); slow(24, .35); ses('slap'); splash(x, y, 32); word('ŞLAP!', W / 2 - p.dir * 40, 210, 84, '#fff', 60); point(team); if (mine) count('slap');
      p.ta = -p.dir * .22; p.lx = -p.dir * 26; p.kick(-p.dir * 16, 0, -.1 * p.dir); s.lx = 0; s.ta = 0; }); [50, 60].forEach((t) => after(t, () => ses('tik')));
    after(74, () => { p.fly = 60; p.vx = -p.dir * 2.4; p.vy = -7; p.va = -p.dir * .035; p.lx = p.ta = 0; ses('dusus'); s.laugh = 90; ses('gul'); }); after(112, () => { quake(10); ses('kon'); puff(p.x0 - p.dir * 60, 520, 12, 'rgba(255,230,200,.6)', 6); word('PAT!', p.x0 - p.dir * 40, 470, 40, '#fff', 40); }); end = 158;
  } else if (how === 'dustu' || how === 'sicak') {
    M.trick = null; c.k = 0; const [hx, hy] = s.spot(s.f.h[0], s.f.h[1]); M.flying = { x: c.x, y: c.y - 34, vx: (hx - c.x) / 66, vy: -14.5, a: 0, t: 0 }; M.flying.g = (2 * (hy - 20 - M.flying.y + 14.5 * 66)) / (66 * 66); ses('dus'); s.look = -.32 * s.dir; p.look = -.32 * p.dir; s.shake = 60; word('EYVAH!', W / 2, 190, 60, '#fff', 60); slow(16, .5); end = 170; s.lock = 1;
    after(66, () => { const h = s.spot(s.f.h[0], s.f.h[1]); M.flying = null; s.look = p.look = 0; s.hats = 1; s.mess.push({ x: s.f.h[0], y: s.f.h[1] + .06, s: 1, a: 0, t: 0 }); s.wide = 1; freeze(9); quake(20); ses('slap'); splash(h[0], h[1], 32); s.vsq -= .42; s.vy += 12; s.star = 90; word('ŞAP!', h[0], h[1] - 40, 74, '#fff', 60); point(team); p.laugh = 80; if (mine) count('sallat'); }); after(84, () => ses('gul'));
  } else if (how === 'kedi') { c.on = 'kedi'; M.trick = null; freeze(6); quake(10); ses('miyav'); ses('kap'); word('KEDİ KAPTI!', W / 2, 150, 54, '#ffb14a', 76); point(team); s.squash = .3; s.hvy = -12; s.hatv = -11; ses('ciglik'); p.laugh = 80; after(46, () => { s.squash = 0; tears(s); s.shake = 40; }); after(60, () => ses('gul')); }
  if (M.over) { end += 70; after(end - 80, () => rain(M.men[1 - team])); after(end - 84, () => { const w = M.men[team]; w.laugh = 130; ses('gul'); ses('tezahurat', 1.2); word('AFİYET OLSUN!', W / 2, 190, 48, '#ffd23e', 110); }); } after(end, next1);
}
function next1() { if (!M.over) return newRound(); if (M.idle) return Def.idle(); Snd.hall(false); matchOver(M.sc, M.coins); }
const tears = (p) => { for (let i = 0; i < 7; i++) after(i * 6 + 1, () => { for (const j of [0, 2]) { const [x, y] = p.spot(p.f.e[j], p.f.e[j + 1] + .05); FX.push({ k: 2, x, y, vx: (j ? 1 : -1) * rnd(2, 5), vy: rnd(-6, -3), g: .4, s: 10, t: 0, m: 40, c: '#8fdcff', a: 0, va: .1 }); } }); };
function freezeBrain(p) { p.tint = 'mavi'; p.ice = 1; p.shake = 60; p.vsq += .2; ses('dondu'); const h = p.head(); word('BEYNİM DONDU!', h.x, h.y - 120, 32, '#bfefff', 62); sparks(h.x, h.y - 60, 14, '#d6f4ff'); }
function burp(p, s) { p.squash = .16; p.ta = -p.dir * .1; ses('boing'); after(12, () => { p.squash = -.1; p.ta = p.dir * .16; ses('geger'); const [x, y] = p.face('m'); word('GEĞĞĞK!', W / 2, y - 50, 48, '#c9f27a', 60); quake(9); for (let i = 0; i < 16; i++) FX.push({ k: 0, x, y, vx: p.dir * rnd(4, 11), vy: rnd(-2, 1.4), g: -.01, s: rnd(9, 20), t: 0, m: rnd(26, 46), c: 'rgba(190,230,110,.55)' }); s.ta = -s.dir * .3; s.lx = -s.dir * 30; s.hatv = -13; s.hata = -2; s.tint = 'yesil'; s.shake = 40; }); after(48, () => { p.squash = 0; p.ta = 0; }); }
function dance(p) { word('OH, MİS!', p.head().x, p.head().y - 120, 38, '#ffd23e', 60); for (let i = 0; i < 6; i++) after(i * 9 + 1, () => { p.vy -= 8; p.lx = (i % 2 ? 1 : -1) * 22; p.hva += (i % 2 ? .1 : -.1); if (i % 2) ses('zil'); }); after(58, () => (p.lx = 0)); }
/* the loser of the match gets the rest of the ice cream */
function rain(p) { p.fly = 0; for (let i = 0; i < 6; i++) after(i * 9 + 1, () => { const h = p.head(); M.drops.push({ x: h.x + rnd(-50, 50), y: -60, v: 9, k: pick(Object.keys(FLAV)), p }); }); }

/* ---------- "Kim kapar": things pop out of the cart, first hand on the ice cream wins ---------- */
const FAKES = ['corap', 'brokoli', 'kedi'], DX = W / 2, DY = 340;
function duelStep() {
  const D = M.duel; if (M.ph !== 'oyna') return; D.t++; if (!D.item) { if (D.t >= D.wait) { D.t = 0; D.item = D.left-- > 0 ? pick(FAKES.filter((k) => k !== D.old)) : 'dondurma'; D.old = D.item; D.up = 0; ses('cik'); puff(DX, CART, 7); } return; }
  D.up = Math.min(1, D.up + .2); const hit = [0, 1].filter((k) => BTN[k].hit && !M.men[k].lock); if (!hit.length) { if (D.item !== 'dondurma' && D.t > 44) { D.item = null; D.t = 0; D.wait = rnd(26, 64); } return; }
  for (const k of hit) M.men[k].R = { t: 0 };
  if (D.item === 'dondurma') { if (hit.length > 1) { D.item = null; D.t = 0; D.wait = 60; D.left = 1; word('AYNI ANDA!', DX, 200, 46, '#fff', 60); quake(10); ses('kafa'); for (const p of M.men) { p.vsq -= .2; p.lock = 30; p.kick(-p.dir * 9); } return; } M.ph = 'son'; const k = hit[0], p = M.men[k], o = M.men[1 - k]; o.R = { t: -5 }; M.c = k; p.G = { kind: 4, t: 0 }; after(9, () => { M.ph = 'x'; D.item = null; M.cone.x = p.h[0].x; M.cone.y = p.h[0].y; M.cuFake = 0; if (k === 0) count('duello'); win(k, 'kap'); }); return; }
  for (const k of hit) { const p = M.men[k], it = D.item; p.lock = 95; after(9, () => { const h = p.head(); freeze(4); quake(8); word(it === 'corap' ? 'ÇORAP!' : it === 'kedi' ? 'TIRMIK!' : 'IYYY!', DX + (k ? 90 : -90), 210, 44, '#ffb14a', 60); p.shake = 50; ses(it === 'kedi' ? 'miyav' : 'koku'); p.tint = it === 'kedi' ? 'r1' : 'yesil'; if (it === 'kedi') p.star = 60; else puff(h.x, h.y + 40, 9, 'rgba(150,200,60,.6)'); M.men[1 - k].laugh = 50; ses('gul'); }); after(95, () => (p.tint = '')); }
  D.item2 = D.item; D.keep = 14; after(12, () => { D.item = null; D.t = 0; D.wait = rnd(30, 60); });
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; const r = M.rule; M.t++; for (let i = 0; i < M.tl.length; i++) { const e = M.tl[i]; if (--e[0] <= 0) { M.tl.splice(i--, 1); e[1](); if (!M || !M.tl.length) break; } } if (!M || screenNow === 'sonuc') return;
  if (!M.idle && !M.over && Loop.tick % 9 === 0) ses('davul', (Loop.tick / 9) | 0); if (M.cuFake) M.cuFake--; if (M.bonk) M.bonk--; if (M.ph === 'oyna' && !r.duel && M.hearts <= 1 && M.t % 34 === 0) { ses('kalp'); M.cu.vsq += .07; } if (r.step && (M.ph === 'oyna' || (r.id === 'kedi' && M.ph !== 'gir'))) r.step(M);
  if (r.duel) { duelStep(); if (M.cone.on !== 'yok') coneStep(); } else {
    if (M.ph === 'oyna') { if (BTN[1 - M.c].hit) startTrick(); if (M.ph === 'oyna') { const was = Math.ceil(M.hearts); M.hearts -= (r.drain || 1) / (330 + (M.cu.st.guc - 3) * 14); if (M.hearts <= 0) { word('SABRI BİTTİ!', M.cu.head().x, 130, 34, '#ff8f5a', 60); win(1 - M.c, 'slap'); } else if (Math.ceil(M.hearts) < was) { M.cu.red = 1 - Math.ceil(M.hearts) / M.maxH; word(pick(['HADİ!', 'OFFF!', 'YETER!']), M.cu.head().x, 140, 30, '#ff8f5a', 45); ses('of'); steam(M.cu); } } }
    grabStep(); coneStep();
  }
  scene(); for (const p of M.men) p.step(); if (M.fire) { M.fire--; const [x, y] = M.cu.face('m'); for (let i = 0; i < 2 && FX.length < 150; i++) FX.push({ k: 3, x, y, vx: M.cu.dir * rnd(9, 17), vy: rnd(-2.5, 2.5), g: 0, s: rnd(18, 34), t: 0, m: rnd(16, 26) }); if (M.fire === 26) { M.se.tint = 'kara'; M.se.shake = 20; M.se.laugh = 0; } if (M.fire === 1) after(30, () => { if (M.se.tint === 'kara') M.se.tint = ''; }); }
  for (const p of M.peek) { const up = (M.duel && !M.over) || (M.cat && !M.over) ? -70 : M.ph === 'son' ? 66 + Math.sin(M.t * .35 + p.ph) * 14 : 40 + Math.sin(Loop.tick * .05 + p.ph) * 7; p.v = (p.v + (up - p.y) * .12) * .72; p.y += p.v; }
  if (M.flying) { const f = M.flying; f.vy += f.g; f.x += f.vx; f.y += f.vy; f.a += .09; } for (let i = M.drops.length; i--;) { const f = M.drops[i]; f.v += .6; f.y += f.v; const h = f.p.head(); if (f.y > h.y - 80) { M.drops.splice(i, 1); f.p.mess.push({ x: rnd(.2, .8), y: rnd(.05, .5), s: .62, a: rnd(-1, 1), t: 0, f: f.k }); f.p.wide = 1; f.p.vsq -= .2; ses('plop'); quake(8); bits(f.x, f.y, 10, [FLAV[f.k][2], '#fff'], 8, .3, 10, 40); } }
}
/* hands, leaning and little poses */
function scene() {
  const r = M.rule, c = M.cone; for (const p of M.men) {
    const cust = p === M.cu && !r.duel, t = Loop.tick * .07 + p.ph, z = p.z, near = p.h[0], far = p.h[1]; let nx = p.x0 + p.dir * REST[0] + p.ox * .5, ny = REST[1] + Math.sin(t) * 3, fx = p.x0 + p.dir * (REST[0] - 46) + p.ox * .5, fy = REST[1] + 6, kn = .4, kf = .3; p.flip = 0; const G = p.G;
    if (M.ph === 'oyna' && !(G && G.kind < 3)) { p.lx = 0; p.ta = 0; }
    if (r.duel && (M.ph !== 'son' || p.R) && !(G && G.kind === 4 && c.on !== 'yok')) { nx = p.x0 + p.dir * 170; ny = 392 + Math.sin(t * 3) * 6; if (p.R) { const k = p.R.t++ / 9; if (k >= 0) { const e = k < 1 ? ease(k) : clamp(1 - (k - 1.8) / 1.4, 0, 1); nx = mix(nx, DX - p.dir * 8, e); ny = mix(ny, DY - 14, e); kn = 1; p.lx = p.dir * 70 * e; p.ta = p.dir * .2 * e; } if (k > 3.3) p.R = null; } }
    else if (cust && G && !r.tongue) reachPose(p, G); else if (cust && r.tongue && G) tonguePose(p, G);
    else if (cust && M.ph === 'oyna') { const d = hyp(c.x - U(SHX), c.y - SHY); if (d < REACH * .97 && !r.tongue) { nx += p.dir * 14; ny = 412 + Math.sin(Loop.tick * .5) * 4; } }
    if (cust && G && !r.tongue) { [nx, ny] = [G.hx, G.hy]; kn = 1; if (r.twin && G.kind === 1) { [fx, fy] = [G.hx2, G.hy2]; kf = 1; } }
    if (c.on === 'el' && p === M.cu && !r.tongue) { const [mx, my] = p.face('m'), k = Math.min(1, (p.eat = (p.eat || 0) + 1) / 22); nx = mix(near.x, mx + p.dir * 26, k > .3 ? .24 : .06); ny = mix(near.y, my + 34, k > .3 ? .24 : .06); kn = 1; } else p.eat = 0;
    if (p.fly) { const h = p.at(30 + Math.sin(Loop.tick * .7) * 8, 78), g = p.at(-34, 84 + Math.sin(Loop.tick * .8) * 8); [fx, fy] = h; [nx, ny] = g; kn = kf = .8; }
    if (p === M.se && !r.duel && !p.fly) { // the stick hand lies on the line from the shoulder to the cone
      const [sx, sy] = p.at(-13, 38), L = STICK * mix(z, 1, .15); if (M.wind) { const f = M.cu.face('n'); const k = M.wind === 1 ? .16 : .5, tx = M.wind === 1 ? p.x - p.dir * 40 : f[0], ty = M.wind === 1 ? 170 : f[1] + 20; c.x = mix(c.x, tx, k); c.y = mix(c.y, ty, k); c.a = mix(c.a, M.wind === 2 ? p.dir * 1.3 : -p.dir * .5, .3); M.tip.x = c.x; M.tip.y = c.y; }
      const dx = M.tip.x - sx, dy = M.tip.y - sy, D = hyp(dx, dy) || 1, g = clamp(D - L, 76 * z, 190 * mix(z, 1, .3)); nx = sx + dx / D * g; ny = sy + dy / D * g + 8; kn = 1; if (p.laugh) { fx = p.x + p.dir * 42; fy = p.y - 62 + Math.sin(Loop.tick * .62) * 12; } else if (M.trick && M.trick.k === 'bos') { fx = mix(far.x, M.trick.x - p.dir * 6, .5); fy = mix(far.y, M.trick.y + 30, .5); kf = 1; } else if (M.trick && M.trick.t > M.trick.safe) { fx = p.x + p.dir * 80; fy = p.y - 40; } else { fx = p.x + p.dir * (96 + Math.sin(t * 2.2) * 16) * z; fy = p.y - (96 + Math.cos(t * 2.2) * 20) * z; }
    } else if (p.laugh && !G && !p.fly) { nx = p.x + p.dir * 50; ny = p.y - 56 + Math.sin(Loop.tick * .62) * 12; }
    if (p.squash > .2 || (p.star && !cust)) { const h = p.head(); nx = p === M.se && !r.duel ? nx : h.x - 90; fx = h.x + p.dir * 92; fy = h.y - 20; } near.x += (nx - near.x) * kn; near.y += (ny - near.y) * kn; far.x += (fx - far.x) * kf; far.y += (fy - far.y) * kf;
    if (r.mini && p === M.se) { p.ly = -76; p.lx = p.dir * (150 + Math.sin(M.t * .055 * (M.ph === 'oyna' ? 1 : 0)) * 58); if (M.ph === 'oyna') p.oy -= Math.abs(Math.sin(M.t * .3)) * 5; }
  }
}
function aimAt(p, G) { const q = M.trick; if (G.fx !== undefined) return [G.fx, G.fy]; const [x, y] = coneAt(nearestCone()); if (q && q.t <= q.safe) { G.fx = q.x; G.fy = q.y; return [q.x, q.y]; } return [x, y]; }
function reachPose(p, G) {
  const r = M.rule, x0 = p.x0 + p.dir * REST[0], y0 = REST[1], [tx, ty] = G.kind < 3 ? aimAt(p, G) : [G.lx || p.h[0].x, G.ly || p.h[0].y], lim = REACH * (r.reach || 1) + 14, sx = U(SHX), D = hyp(tx - sx, ty - SHY), m = D > lim ? lim / D : 1, ax = sx + (tx - sx) * m, ay = SHY + (ty - SHY) * m + 10; let e = 0;
  if (G.kind < 2) { e = ease(Math.min(1, G.t / G.T)); if (r.twin && G.t > G.T) e = 1; } else if (G.kind === 2) { const k = G.t, top = ease(Math.min(12, k) / G.T); e = k <= 12 ? top : top * (1 - ease((k - 12) / 11)); } else { G.b = (G.b || 0) + 1; e = G.b < 14 ? 1 : Math.max(0, 1 - (G.b - 14) / 26); }
  if (G.kind < 3) { G.lx = tx; G.ly = ty; } G.hx = mix(x0, ax, e); G.hy = mix(y0, ay, e) - Math.sin(Math.min(1, e) * PI) * 16; if (r.rubber && e > .1) G.hy += Math.sin(Loop.tick * .6) * 7; if (r.twin) { const e2 = G.kind < 2 ? ease(clamp((G.t - r.twin) / G.T, 0, 1)) : e; G.hx2 = mix(x0 - p.dir * 40, ax, e2); G.hy2 = mix(y0, ay + 16, e2); }
  if (G.kind < 4) { p.lx = p.dir * 52 * e; p.ta = p.dir * .2 * e; }
}
/* the frog tongue: goes straight for the place where the cone was when it started */
function tonguePose(p, G) { const [mx, my] = p.face('m'); if (G.kind < 2 && G.ax === undefined) { [G.ax, G.ay] = aimAt(p, G); } if (G.kind < 2) [G.ax, G.ay] = aimAt(p, G); let e = G.kind < 2 ? ease(Math.min(1, G.t / G.T)) : G.kind === 2 ? Math.max(0, ease(Math.min(12, G.t) / G.T) * (G.t < 12 ? 1 : 1 - (G.t - 12) / 11)) : (G.b = (G.b || 0) + 1, Math.max(0, 1 - Math.max(0, G.b - 16) / 14)); if (G.kind === 2 && G.ax === undefined) [G.ax, G.ay] = aimAt(p, G); p.tongue = [mx, my, mix(mx, G.ax, e), mix(my, G.ay, e), e]; p.lx = p.dir * 20 * e; p.ta = p.dir * .1 * e; p.vsq += e > .8 && G.kind < 3 ? .01 : 0; G.hx = p.x0 + p.dir * REST[0]; G.hy = REST[1]; if (G.kind === 3 && e > .9) { p.hva += Math.sin(Loop.tick * 1.3) * .03; } if (G.kind > 2 && e <= 0) p.tongue = null; }

/* ---------- computer player: sees what a person sees, late and with errors that shrink with the level ---------- */
const HAB = { fake: .5, open: .8, wait: 1, greed: .5, panic: .5, late: 0, eye: .6 };
robot = (team, was) => {
  if (!M || M.ph !== 'oyna') return 0; const L = M.idle ? .6 : Math.pow(M.level, .85), b = M.ai[team], h = { ...HAB, ...(M.habit || {}) }, p = M.men[team], c = M.cone; if (M.bots) { const v = M.bots(team, was, b); if (v !== undefined) return v; }
  if (M.rule.duel) { const D = M.duel; if (was) return 0; if (!D.item || p.lock) { b.it = null; return 0; } if (b.it !== D.item) { b.it = D.item; b.n = D.item === 'dondurma' ? mix(33, 15, L) + rnd(-3, 6) : Math.random() < mix(.3, .06, L) ? rnd(14, 30) : 999; } return --b.n <= 0 ? ((b.n = 999), 1) : 0; }
  if (team !== M.c) { // seller
    const G = M.cu.G; if (was || M.trick) return 0; if (G && b.G !== G && G.t > 0) { b.G = G; b.wait = Math.random() < L * h.eye * .75; b.at = Math.max(4, (b.wait ? rnd(17, 20) : mix(26, 15.3, L) + rnd(-3.5, 5)) + h.late * (1 - L * .6)); b.done = 0; if (Math.random() < L * .02 + .06 + .66 * Math.pow(1 - L, 3.4)) b.done = 1; }
    if (G && b.G === G && !b.done && G.t >= b.at) { b.done = 1; if (!(G.kind === 2 && b.wait)) return 1; } if (M.cat && M.cat.st === 2 && M.cat.vy < 0 && Math.abs(M.cat.x - c.x) < 90 && Math.random() < .04 + L * .16) return 1;
    return !G && Math.random() < mix(.011, .0016, L) * (.4 + h.panic * 1.6) ? 1 : 0;
  }
  if (b.hold > 0) { b.hold--; return 1; } if (was || p.G) return 0; if (M.rule.busy && M.rule.busy(M)) return 0; b.n = b.n === undefined ? rnd(30, 60) * h.wait : b.n - 1; const q = M.trick;
  if (q && b.q !== q) { b.q = q; b.go = Math.random() < mix(.2, .9, L) * h.open ? mix(29, q.safe, L) + mix(rnd(-20, 24), rnd(-5, 15), L) - grabTime() : 999; } if (q) { if (q.t >= b.go && b.go < 900) { b.go = 999; b.hold = 11; return 1; } return 0; }
  if (b.n > 0) return 0; const d = hyp(c.x - U(SHX), c.y - SHY), bad = (M.rule.touch && M.rule.touch(M)) || (M.rule.cones && nearestCone() !== 0) || (M.cat && M.cat.st > 0); if ((d > REACH * (M.rule.reach || 1) - 25 || bad) && Math.random() < .5 + L * .5) return 0;
  const fake = Math.random() < h.fake * (M.loose > 1 ? 1.25 : 1) && (b.f = (b.f || 0) + 1) < 4; if (!fake) b.f = 0; b.hold = fake ? (rnd(2, 5) | 0) : 11; b.n = fake ? rnd(24, 44) : mix(rnd(80, 170), rnd(30, 74), Math.sqrt(L)) * h.wait; return 1;
};

/* ---------- drawing ---------- */
function drawScoop(c, k, x, y, a, z) { if (z <= 0) return; c.save(); c.translate(x, y); if (a) c.rotate(a); c.drawImage(SCOOP[k](), -54 * z, -80 * z, 108 * z, 94 * z); c.restore(); }
function drawCone(c, x, y, a, sa, z, k) { c.save(); c.translate(x, y); if (a) c.rotate(a); c.drawImage(conePic(), -33, -12, 66, 100); drawScoop(c, k, 0, 2, sa, z); c.restore(); }
function drawStick(c, h, tip, z) { const dx = tip.x - h.x, dy = tip.y - h.y, L = hyp(dx, dy); c.save(); c.translate(h.x, h.y); c.rotate(Math.atan2(dy, dx)); c.drawImage(stickPic(), -44, -12 * z, L + 60, 24 * z); c.restore(); }
function coneAll(c) {
  const k = M.cone, r = M.rule, z = (r.big || 1) * k.k, f = M.hot ? 'aci' : M.flav; if (k.on === 'yok') return; if (r.cones && k.on === 'sopa') { c.strokeStyle = '#aab1bd'; c.lineWidth = 8; c.beginPath(); for (let i = 0; i < 3; i++) { const [x, y] = coneAt(i); c.moveTo(k.x, k.y); c.lineTo(x, y); } c.stroke(); for (const i of [1, 2]) { const [x, y] = coneAt(i); c.drawImage(conePic(), x - 26, y - 8, 52, 79); c.save(); c.translate(x, y - 34); c.rotate(-.25 + Math.sin(Loop.tick * .1 + i) * .1); c.drawImage(sockPic(), -40, -48, 80, 87); c.restore(); } const [x, y] = coneAt(0); drawCone(c, x, y, k.a * .3, k.sa, .84, f); return; }
  if (k.on === 'kedi') return; drawCone(c, k.x, k.y, k.a, k.sa, z, f);
}
function draw(c) {
  if (!M) return; if (shake > .4) { const t = c.getTransform(); c.setTransform(t.a, 0, 0, t.d, Math.round(t.e), Math.round(t.f)); } // whole pixels keep the shaking cheap
  const r = M.rule, k = M.cone, s = M.se, u = M.cu, q = M.trick, back = q && q.k === 'arka' && q.t > 4 && q.t < q.safe - 5, stickOn = !r.duel;
  if (back) { drawStick(c, s.h[0], M.tip, s.z); coneAll(c); }
  // the cart is part of the backdrop: things behind it are cut off at its top edge, and its ends are painted again when somebody leans in
  const D = M.duel, shaky = D && !D.item && M.ph === 'oyna' && D.wait - D.t < 16; if (r.mini) { u.body(c, 0); cartEnd(c, u); s.body(c, 1); } else for (const p of M.men) { p.body(c, p === s && !D); cartEnd(c, p); }
  for (const p of M.peek) if (p.y > -30) { const i = p.pic(), v = clamp(CART - 4 - (CART + 24 - p.y - i.h / 2), 0, i.h), n = Math.round(v * scale); if (n > 1) c.drawImage(i, 0, 0, i.width, n, Math.round((p.x - i.w / 2) * scale) / scale, Math.round((CART - 2) * scale - n) / scale, i.width / scale, n / scale); }
  if (D && D.item) { c.save(); c.beginPath(); c.rect(330, 0, 300, CART - 2); c.clip(); drawItem(c, D); c.restore(); } if (shaky) { const j = Math.sin(D.t * 1.7) * 4; c.drawImage(cartPic(), W / 2 - 250 + j, CART - 4 - Math.abs(j), 500, 134); }
  if (M.cat) drawCat(c, M.cat); const ready = M.ph === 'oyna' && k.on === 'sopa' && !r.duel; if (ready && !inTrick()) { const [x, y] = coneAt(0), near = hyp(x - U(SHX), y - SHY) < REACH * (r.reach || 1); if (q && !(r.touch && r.touch(M))) { c.strokeStyle = '#7be495'; c.lineWidth = 8; c.beginPath(); c.arc(x, y - 6, 74 + Math.sin(Loop.tick * .5) * 5, 0, TAU); c.stroke(); } else if (near && !M.hot) blit(c, glowPic(), x - 75, y - 90); }
  if (k.trail.length > 3) { // one tapered white swoosh
    const t = k.trail, n = t.length, L = []; c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); for (let i = 0; i < n; i += 2) { const j = Math.min(i + 2, n - 2), q = Math.max(0, j - 2), dx = t[j] - t[q], dy = t[j + 1] - t[q + 1], d = hyp(dx, dy) || 1, w = 2 + i * 1.5; c.lineTo(t[i] - dy / d * w, t[i + 1] + dx / d * w); L.push(t[i] + dy / d * w, t[i + 1] - dx / d * w); } for (let i = L.length; i; i -= 2) c.lineTo(L[i - 2], L[i - 1]); c.fill(); }
  if (stickOn && !back) { drawStick(c, s.h[0], M.bonk ? { x: u.head().x + s.dir * -20, y: u.head().y - 90 } : M.tip, s.z); if (!M.bonk || k.on !== 'sopa') coneAll(c); else drawCone(c, k.x, k.y, k.a, k.sa, k.k * (r.big || 1), M.flav); } else if (!stickOn) coneAll(c);
  if (q && q.k === 'bos' && q.t < q.safe) drawCone(c, s.h[1].x + s.dir * 6, s.h[1].y - 26, .1, 0, 0, M.flav); if (r.tongue && u.tongue && u.G) { const [x0, y0, x1, y1] = u.tongue; c.lineCap = 'round'; for (const [w, col] of [[36, '#8f1c38'], [28, '#ff6f8d'], [8, '#ff9db1']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 24, x1, y1); c.stroke(); } c.fillStyle = '#ff6f8d'; c.beginPath(); c.arc(x1, y1, 17, 0, TAU); c.fill(); c.fillStyle = '#ffb3c2'; c.beginPath(); c.arc(x1 - 5, y1 - 6, 5, 0, TAU); c.fill(); c.lineCap = 'butt'; }
  if (r.twin && u.G) u.arm(c, 1); for (const p of M.men) if (!p.fly || p.y < 800) { if (p.empty) { p.empty--; drawCone(c, p.h[0].x + p.dir * 8, p.h[0].y - 34, .12 * p.dir, 0, 0, M.flav); } p.arm(c, 0); } if (M.bee) drawBee(c, M.bee); if (M.flying) drawScoop(c, M.flav, M.flying.x, M.flying.y + 34, M.flying.a, r.big || 1); for (const f of M.drops) drawScoop(c, f.k, f.x, f.y, .3, 1.1);
  if (r.dark && M.ph !== 'son') dark(c); drawFx(c); if (M.idle) return; c.save(); c.translate(Math.round(290 * scale) / scale - 290, Math.round(2 * scale) / scale - 2); Bar.draw(c, M.teams, M.sc); c.restore(); if (!r.duel) meters(c); hints(c); Banner.draw(c, 122);
}
function cartEnd(c, p) { if (Math.abs(p.ox) < 5 || p.fly) return; const i = cartPic(), n = Math.round(130 * scale), x = p.k ? i.width - n : 0; c.drawImage(i, x, 0, n, i.height, Math.round((W / 2 - 250) * scale + x) / scale, Math.round((CART - 4) * scale) / scale, n / scale, i.height / scale); }
function drawItem(c, D) { const e = D.up, y = CART + 20 - 128 * (e < 1 ? e * (2 - e) : 1) + Math.sin(D.t * .4) * 3, j = Math.sin(D.t * .5) * .06; c.save(); c.translate(DX, y); c.rotate(j); if (D.item === 'dondurma') { c.drawImage(glowPic(), -105, -120, 210, 210); drawCone(c, 0, 10, 0, 0, 1.1, M.flav); } else if (D.item === 'kedi') c.drawImage(catPic(), -70, -64, 140, 129); else { c.drawImage(conePic(), -33, 0, 66, 100); c.drawImage(D.item === 'corap' ? sockPic() : broccoliPic(), -48, -70, 98, 104); } c.restore(); }
function drawCat(c, k) { const up = k.st === 2, d = M.cone.x > k.x ? 1 : -1, w = k.st === 1 ? Math.sin(k.t * .9) * .05 : 0, q = k.st === 1 ? .84 : 1; c.save(); c.translate(k.x, CART + 6 + k.y); c.scale(d, q); c.rotate(w); if (up) c.drawImage(catJump(), -75, -126, 150, 130); else c.drawImage(catPic(), -64, -116, 128, 118); c.restore(); if (k.got) drawCone(c, k.x + d * 34, CART - 46 + k.y, .3 * d, 0, Math.max(0, 1 - k.t++ / 90), M.flav); }
function drawBee(c, b) { const f = Math.sin(Loop.tick * 1.8) > 0; c.save(); c.translate(b.x, b.y); c.scale(b.x < M.cone.x ? 1 : -1, f ? 1 : .94); c.drawImage(beePic(), -36, -29, 72, 58); c.restore(); if (b.on === 1) { c.strokeStyle = '#ff4b3a'; c.lineWidth = 6; c.beginPath(); c.arc(M.cone.x, M.cone.y - 10, 72, 0, TAU); c.stroke(); } }
/* only the cone is lit: solid black around it is quicker to paint than see-through black. Eyes shine in the dark */
function dark(c) {
  const x = clamp(M.cone.x, 0, W), y = clamp(M.cone.y - 10, 40, H), y0 = Math.max(0, y - 170), hh = Math.min(H, y + 170) - y0; c.fillStyle = '#060308'; c.fillRect(-30, -30, W + 60, Math.max(0, y - 169) + 30); c.fillRect(-30, y + 169, W + 60, H); c.fillRect(-30, y0, Math.max(0, x - 169) + 30, hh); c.fillRect(x + 169, y0, W, hh); c.drawImage(eyeHole(), 0, y0 - y + 170, 340, hh, x - 170, y0, 340, hh);
  for (const p of M.men) for (const j of [0, 2]) { const [ex, ey] = p.spot(p.f.e[j], p.f.e[j + 1]), g = p.G ? 1.3 : 1, b = (Loop.tick + p.blink) % 150 < 6 ? .1 : 1; if (hyp(ex - x, ey - y) < 100) continue; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 15 * g, 18 * g * b, 0, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(ex + clamp((x - ex) * .02, -6, 6), ey + clamp((y - ey) * .03, -5, 5), 7, 0, TAU); c.fill(); }
}
const TINY = {};
function meters(c) {
  if (M.ph === 'gir') return; const cx0 = M.cu.x0, sx = M.se.x0, n = M.maxH, m = M.maxL, dark = heartPic[0](), red = heartPic[1](), low = M.hearts < 1 && Loop.tick % 20 < 10 ? 3 : 0;
  for (let i = 0; i < n; i++) { const f = clamp(M.hearts - (n - 1 - i), 0, 1), x = cx0 - n * 21 + i * 42 + 2, h = Math.round(red.height * f), y = 82 + (f > 0 ? low : 0); if (f < 1) blit(c, dark, x, y); if (h > 0) c.drawImage(red, 0, red.height - h, red.width, h, Math.round(x * scale) / scale, (Math.round(y * scale) + red.height - h) / scale, red.width / scale, h / scale); }
  const p = (TINY[M.flav] ||= [1, .22].map((o) => cache(() => stamp(38, 33, (b) => { b.globalAlpha = o; b.drawImage(SCOOP[M.flav](), 0, 0, 38, 33); })))); for (let i = 0; i < m; i++) blit(c, p[i < m - M.loose ? 0 : 1](), sx - m * 19 + i * 38, 84);
}
function hints(c) {
  if (M.rule.duel || M.ph === 'son') return; const t = M.ph === 'gir' ? M.t : M.t + 60, long = M.round < 3 && M.humans > 0; if (t > (long ? 420 : 130)) return;
  for (const p of M.men) { const seller = p === M.se, a = tagPic(seller ? 'SATICI' : 'MÜŞTERİ', 30, seller ? '#ffd23e' : '#fff'), e = Math.min(1, t / 8), z = e < 1 ? 1.5 - e * .5 : 1; if (t < 130) { if (z === 1) blit(c, a, p.x0 - a.w / 2, 128 - a.h / 2); else c.drawImage(a, p.x0 - a.w * z / 2, 128 - a.h * z / 2, a.w * z, a.h * z); } if (long && p.k < M.humans) { const w = M.humans === 1 ? 'Boşluk' : p.k ? '↑' : 'W', l = seller ? [w + ' bas: kaçır'] : [w + ' basılı tut: kap', 'Kısa dokun: kandır']; l.forEach((s, i) => { const b = tagPic(s, 20, '#fff'); blit(c, b, p.x0 - b.w / 2, (seller ? 474 : 456) + i * 34); }); } }
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const R = (kim, kit, level, note, habit) => ({ kim: [kim], kit, level, note, habit });
function boot() {
  fit(); background((c) => { const i = IMG['a-sahil']; if (has('a-sahil')) { const k = Math.max(W / i.width, H / i.height); c.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); } else seaside(c); c.drawImage(tubPic(), W / 2 - 210, CART - 34, 96, 46); c.drawImage(tubPic(), W / 2 + 114, CART - 34, 96, 46); c.drawImage(cartPic(), W / 2 - 250, CART - 4, 500, 134); });
  const kadro = V.kadro; V.kadro = () => kadro().replace('Takımları seç', 'Oyuncuları seç').replace('Takımını seç', 'Oyuncunu seç').replace('Zıplama', 'Uzanma').replace('>Hız<', '>El hızı<').replace('>Güç<', '>Sabır<');
  Menu({
    id: 'dondurma', title: 'Dondurma Şakası', logo: 'Dondurma<em>Şakası</em>', team: 1, balls: FLAV, ballsName: 'Dondurmalar', icon: (k) => iconOf(SCOOP[k]()), extra: [{ name: 'Satıcı şapkaları', list: HATS, icon: (k) => iconOf(HATP[k]()) }], act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Müşteri: basılı tut, kap. Kısa dokun, kandır. Satıcı: bas, kaçır.',
    daily: [['kap', 8, '8 külah kap'], ['kacir', 10, '10 kez külahı kaçır'], ['sonan', 4, '4 kez son anda kaçır'], ['kandir', 4, '4 kez kandırıp kap'], ['slap', 5, '5 surata dondurma yapıştır'], ['sallat', 2, '2 kez dondurmayı kafasına düşür']],
    stats: [['kap', 'Kaptığın'], ['kacir', 'Kaçırdığın'], ['sonan', 'Son anda'], ['kandir', 'Kandırma'], ['slap', 'Surata dondurma'], ['duello', 'Kim kapar']],
    rivals: [R('tosun', 'kirmizi', .05, 'Uykulu', { late: 5, fake: .1 }), R('panik', 'mavi', .15, 'Boşuna sallar', { panic: 2.2, fake: .2 }), R('limon', 'yesil', .26, 'Hemen atlar', { wait: .45, fake: .1 }), R('koca', 'mor', .36, 'Hiç kandırmaz', { fake: 0, late: 2 }), R('kirpi', 'pembe', .45, 'Kolay kanar', { eye: 0, panic: 1.2 }), R('bilgin', 'mavi', .54, 'Hep açığı bekler', { open: 1.3, fake: .75, wait: 1.4 }), R('tarik', 'yesil', .62, 'Eli çabuk', { wait: .6 }), R('kaleci', 'kirmizi', .7, 'Geç kaçırır', { late: 3, eye: 1 }), R('portakal', 'siyah', .78, 'İki kez kandırır', { fake: .85 }), R('pilot', 'kirmizi', .85, 'Hiç durmaz', { wait: .5, fake: .6 }), R('yilan', 'turkuaz', .93, 'Sinsi', { fake: .7, eye: 1, open: 1.2 }), R('tahta', 'altin', 1, 'Son patron', { fake: .55, eye: .9, open: 1.2, panic: 0 })],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load(k.slice(0, 2).map((n) => 'o-' + n).concat('f-turuncu', 'f-turkuaz')).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .6, teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); humans = 0; } }); },
    start(o) { humans = DEMO ? 0 : o.humans; o.rule0 = o.rule; if (o.mode === 'turnuva') o.habit = Def.rivals[next.i].habit; newMatch(o, false); }
  });
}
load(['a-sahil', 'a-cati', 'kulah-bos', 'corap', 'brokoli', 'sopa', 'dondurma-lekesi', 'tezgah', 'kova', 'kedi', 'kedi-zipla', 'ari', 'onluk', ...Object.keys(HATS).map((k) => 'sapka-' + k), ...Object.keys(SCOOP).map((k) => 'dondurma-' + k)]).then(boot);
