'use strict';
/* Müzik Durdu: pictures (stand-ins until the real art is there) and the game's own sounds. */

/* ---------- chairs: 70 x 96, seat 42 above the floor, seen from the front and a little from the side ---------- */
const CHW = 70, CHH = 96, SEAT = 42;
const legs = (c, col, xs = [[10, 60], [58, 60], [19, 52], [50, 52]]) => { for (const [x, y] of xs.slice().reverse()) gBox(c, x - 4, y - 6, 8, y === 60 ? 38 : 32, 3, col); };
const CHAIRS = {
  tahta: ['Tahta', 0, (c) => { gBox(c, 11, 3, 8, 54, 4, '#a8622a'); gBox(c, 51, 3, 8, 54, 4, '#a8622a'); gBox(c, 9, 5, 52, 13, 6, '#d98a42'); gBox(c, 12, 25, 46, 9, 4, '#d98a42'); legs(c, '#a8622a'); gBox(c, 5, 47, 60, 14, 6, '#e89a4c'); }],
  okul: ['Okul', 30, (c) => { c.strokeStyle = '#8f98a6'; c.lineWidth = 6; c.lineCap = 'round'; for (const x of [14, 56]) { c.beginPath(); c.moveTo(x, 10); c.lineTo(x, 52); c.lineTo(x + (x < 30 ? -5 : 5), 93); c.stroke(); } gBox(c, 9, 4, 52, 27, 9, '#2f9be0'); legs(c, '#7d8694', [[22, 58], [48, 58]]); gBox(c, 5, 46, 60, 13, 7, '#2f9be0'); }],
  tabure: ['Tabure', 40, (c) => { legs(c, '#c23f2a', [[16, 60], [54, 60], [35, 56]]); gBox(c, 14, 74, 42, 6, 3, '#e8e2d8'); gBall(c, 35, 52, 29, '#ff5a3c', 11); c.strokeStyle = '#ffd9b0'; c.lineWidth = 3; c.beginPath(); c.ellipse(35, 56, 28, 9, 0, .1, PI - .1); c.stroke(); }],
  koltuk: ['Koltuk', 60, (c) => { gBox(c, 8, 2, 54, 60, 18, '#8a3fd0'); gBox(c, 15, 10, 40, 38, 12, '#a65cea'); gBox(c, 6, 50, 58, 38, 9, '#7a35bb'); gBox(c, 12, 46, 46, 17, 8, '#b873f4'); gBox(c, 0, 36, 15, 50, 8, '#8a3fd0'); gBox(c, 55, 36, 15, 50, 8, '#8a3fd0'); gBox(c, 6, 87, 9, 8, 2, '#5a3416'); gBox(c, 55, 87, 9, 8, 2, '#5a3416'); }],
  klozet: ['Klozet', 80, (c) => { gBox(c, 13, 6, 44, 38, 8, '#f3f6f8'); gBox(c, 10, 2, 50, 10, 5, '#ffffff'); gBall(c, 50, 20, 4, '#ffd23e'); c.fillStyle = '#e4eaee'; c.beginPath(); c.moveTo(14, 56); c.quadraticCurveTo(18, 84, 24, 94); c.lineTo(48, 94); c.quadraticCurveTo(54, 80, 57, 56); c.fill(); gBox(c, 20, 88, 32, 7, 3, '#d3dbe0'); gBall(c, 35, 53, 30, '#ffffff', 12); c.fillStyle = '#7fd0ee'; c.beginPath(); c.ellipse(35, 52, 18, 6, 0, 0, TAU); c.fill(); }],
  fici: ['Fıçı', 100, (c) => { c.fillStyle = '#b5692c'; gBox(c, 8, 48, 54, 46, 12, '#b5692c'); c.strokeStyle = 'rgba(60,25,5,.45)'; c.lineWidth = 2; for (const x of [21, 35, 49]) { c.beginPath(); c.moveTo(x, 56); c.lineTo(x, 92); c.stroke(); } gBox(c, 6, 62, 58, 6, 2, '#8d949f'); gBox(c, 6, 82, 58, 6, 2, '#8d949f'); gBall(c, 35, 51, 27, '#e0a05a', 9); }],
  mantar: ['Mantar', 140, (c) => { gBox(c, 22, 56, 26, 38, 12, '#ffeccf'); gBall(c, 35, 50, 33, '#e8322a', 18); for (const [x, y, r] of [[20, 46, 6], [38, 40, 7], [53, 50, 5], [35, 56, 4]]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, r, r * .65, 0, 0, TAU); c.fill(); } }],
  roket: ['Roket', 200, (c) => { c.fillStyle = '#e03a2a'; c.beginPath(); c.moveTo(35, 0); c.quadraticCurveTo(58, 16, 56, 40); c.lineTo(14, 40); c.quadraticCurveTo(12, 16, 35, 0); c.fill(); gBox(c, 12, 26, 46, 56, 12, '#eef2f6'); gBall(c, 35, 32, 10, '#3fb6f0'); gBox(c, 6, 46, 58, 14, 7, '#ff8a2b'); gBox(c, 2, 62, 14, 30, 6, '#e03a2a'); gBox(c, 54, 62, 14, 30, 6, '#e03a2a'); gBox(c, 22, 82, 26, 10, 3, '#4a4d5c'); }]
};
const kralPaint = (c) => { gBox(c, 9, 14, 52, 50, 10, '#f0b52a'); gBox(c, 16, 22, 38, 36, 8, '#c8202e'); for (const [x, y] of [[13, 12], [35, 5], [57, 12]]) { gBall(c, x, y + 5, 6, '#ffd23e'); gBall(c, x, y, 4, '#ff4b5e'); } legs(c, '#d8992a'); gBox(c, 2, 34, 12, 26, 5, '#f0b52a'); gBox(c, 56, 34, 12, 26, 5, '#f0b52a'); gBox(c, 6, 47, 58, 14, 6, '#e0303e'); };
const chairPic = {}; for (const k in CHAIRS) chairPic[k] = pic('sandalye-' + k, CHW, CHH, CHAIRS[k][2], 1); chairPic.kral = pic('sandalye-kral', CHW, CHH, kralPaint, 1);

/* ---------- loudspeaker, 150 x 190, stands on the floor behind the ring. Three faces ---------- */
const spk = (mood) => (c) => {
  gBox(c, 8, 6, 134, 180, 22, '#7a3a1c'); gBox(c, 18, 16, 114, 160, 16, '#3a1a0e'); const mad = mood === 'sok';
  gBall(c, 75, 126, 47, '#ff8a2b'); gBall(c, 75, 126, 39, '#2a120a'); c.fillStyle = '#5a1512'; c.beginPath(); c.ellipse(75, 128, mad ? 20 : 31, mad ? 27 : 25, 0, 0, TAU); c.fill(); gBall(c, 75, mad ? 146 : 142, mad ? 12 : 20, '#ff5a6a', 9);
  if (!mad) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(75, 109, 24, 7, 0, 0, TAU); c.fill(); }
  const r = mad ? 24 : 20; gEyes(c, 75, 50, r, 29, mad ? .05 : .2); c.strokeStyle = '#1b0d06'; c.lineWidth = 7; c.lineCap = 'round';
  for (const s of [-1, 1]) { c.beginPath(); if (mad) { c.moveTo(75 + s * 14, 20); c.quadraticCurveTo(75 + s * 32, 10, 75 + s * 48, 24); } else { c.moveTo(75 + s * 14, 29); c.quadraticCurveTo(75 + s * 30, 17, 75 + s * 47, 27); } c.stroke(); }
};
const spkPic = pic('hoparlor', 150, 190, spk('iyi'), 1), spkSok = cache(() => (has('hoparlor') && !has('hoparlor-sok') ? spkPic() : spkSok0())), spkSok0 = pic('hoparlor-sok', 150, 190, spk('sok'), 1);

/* ---------- small things ---------- */
const yastik = pic('osuruk-yastigi', 54, 26, (c) => { gBall(c, 30, 15, 23, '#ff6fa8', 10); gBox(c, 0, 10, 14, 9, 3, '#e84e8c'); gEyes(c, 32, 12, 4, 6); }, 1);
const kaktus = pic('kaktus', 36, 44, (c) => { gBox(c, 12, 4, 13, 38, 6, '#3fae49'); gBox(c, 2, 14, 9, 17, 4, '#3fae49'); gBox(c, 26, 10, 9, 17, 4, '#3fae49'); c.strokeStyle = '#eaffd0'; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const x = 11 + (i % 3) * 7, y = 8 + i * 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (i % 2 ? 5 : -5), y - 3); c.stroke(); } gBall(c, 18, 5, 5, '#ff5d9e'); }, 1);
const kedi = pic('kedi', 60, 46, (c) => { gBall(c, 34, 31, 23, '#ff9a3c', 14); c.fillStyle = '#ff9a3c'; for (const x of [8, 24]) { c.beginPath(); c.moveTo(x - 5, 16); c.lineTo(x, 0); c.lineTo(x + 8, 12); c.fill(); } gBall(c, 18, 22, 15, '#ffa850', 13); c.strokeStyle = '#6b2f0a'; c.lineWidth = 2.4; c.lineCap = 'round'; for (const x of [11, 23]) { c.beginPath(); c.arc(x, 21, 3.6, .2, PI - .2); c.stroke(); } c.fillStyle = '#ff5d7a'; c.beginPath(); c.arc(17, 26, 2, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = '#d9731c'; for (const x of [36, 44, 52]) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x - 2, 28); c.stroke(); } c.lineWidth = 7; c.beginPath(); c.moveTo(54, 34); c.quadraticCurveTo(62, 20, 52, 12); c.stroke(); }, 1);
const kediMad = pic('kedi-kizgin', 70, 62, (c) => { c.strokeStyle = '#d9731c'; c.lineWidth = 9; c.lineCap = 'round'; for (const [x, y] of [[4, 24], [66, 24], [8, 54], [62, 54]]) { c.beginPath(); c.moveTo(35, 36); c.lineTo(x, y); c.stroke(); } gBall(c, 35, 34, 25, '#ff9a3c', 22); c.fillStyle = '#ff9a3c'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(35 + k * 8, 14); c.lineTo(35 + k * 22, 0); c.lineTo(35 + k * 23, 22); c.fill(); } gEyes(c, 35, 28, 8, 10, 0); c.strokeStyle = '#6b2f0a'; c.lineWidth = 4; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(35 + k * 3, 21); c.lineTo(35 + k * 18, 15); c.stroke(); } c.fillStyle = '#5a1512'; c.beginPath(); c.ellipse(35, 46, 10, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; for (const x of [29, 38]) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 5, 40); c.lineTo(x + 2.5, 46); c.fill(); } }), kediUp = cache(() => (has('kedi') && !has('kedi-kizgin') ? kedi() : kediMad()));
const bot = pic('dev-bot', 190, 150, (c) => { gBox(c, 20, 0, 72, 112, 20, '#8a4a1e'); gBox(c, 18, 74, 158, 56, 26, '#a55a26'); gBox(c, 12, 120, 170, 22, 8, '#33180c'); gBox(c, 14, 4, 84, 20, 9, '#ffd9a8'); c.strokeStyle = '#ffe9c8'; c.lineWidth = 5; for (const y of [44, 60, 76]) { c.beginPath(); c.moveTo(66, y); c.lineTo(96, y + 7); c.stroke(); } });
const yay = pic('yay', 64, 74, (c) => { c.strokeStyle = '#b9c2cf'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(32 + Math.sin(i * .9) * 22, 68 - i * 1.4); c.stroke(); gBox(c, 2, 2, 60, 12, 6, '#ff3d3d'); gBox(c, 6, 66, 52, 8, 3, '#4a4d5c'); }, 1);
const kanca = pic('kanca', 420, 74, (c) => { c.lineCap = 'round'; for (const [w, col] of [[17, '#6b2f0a'], [12, '#e8a24a'], [4, '#ffe2b0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(420, 22); c.lineTo(48, 22); c.arc(40, 40, 19, -PI / 2 + .3, PI * .6, true); c.stroke(); } });
const balon = pic('balon', 84, 124, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(42, 98); c.quadraticCurveTo(36, 110, 42, 124); c.stroke(); gBall(c, 42, 48, 40, '#ff3d5e', 47); c.fillStyle = '#c81e3c'; c.beginPath(); c.moveTo(42, 92); c.lineTo(35, 103); c.lineTo(49, 103); c.fill(); });
const topPic = pic('top-arabasi', 130, 96, (c) => { c.save(); c.translate(56, 52); c.rotate(-.5); gBox(c, -44, -25, 108, 50, 22, '#4b5060'); gBox(c, 52, -30, 16, 60, 7, '#6d7386'); gBox(c, -20, -27, 9, 54, 3, '#ffb02e'); c.restore(); gBall(c, 44, 70, 24, '#a8622a'); gBall(c, 44, 70, 15, '#5c300f'); gBall(c, 44, 70, 6, '#ffd23e'); }, 1);
const tac = pic('tac', 46, 32, (c) => { c.fillStyle = '#c88a10'; c.beginPath(); c.moveTo(3, 30); c.lineTo(0, 6); c.lineTo(12, 17); c.lineTo(23, 1); c.lineTo(34, 17); c.lineTo(46, 6); c.lineTo(43, 30); c.fill(); gBox(c, 3, 20, 40, 11, 4, '#ffd23e'); for (const x of [2, 23, 44]) gBall(c, x, x === 23 ? 4 : 8, 4, '#ffe88a'); gBall(c, 23, 25, 4, '#ff3d5e'); }, 1);
/* marks for the people who play */
const MARK = {}; const mark = (kit, no) => (MARK[kit + no] ||= cache(() => stamp(40, 40, (c) => { c.lineJoin = 'round'; for (const [w, col] of [[9, '#fff'], [0, KITCOL[kit]]]) { c.beginPath(); c.moveTo(8, 7); c.lineTo(32, 7); c.lineTo(20, 32); c.closePath(); if (w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); } else { c.fillStyle = col; c.fill(); } } if (no) text(c, no, 20, 15, 14, '#fff', 'center', null); })));
const RINGS = {}; const footRing = (kit) => (RINGS[kit] ||= cache(() => stamp(92, 34, (c) => { c.fillStyle = KITCOL[kit]; c.globalAlpha = .4; c.beginPath(); c.ellipse(46, 17, 40, 13, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); c.strokeStyle = KITCOL[kit]; c.lineWidth = 4; c.stroke(); })));
const shadowP = cache(() => stamp(80, 20, (c) => softShadow(c, 40, 10, 38, 9, .42)));
const noteP = ['#ffd23e', '#7be495', '#ff8fc0', '#7fe3ff'].map((col) => cache(() => stamp(26, 32, (c) => { c.fillStyle = col; c.strokeStyle = col; c.beginPath(); c.ellipse(8, 25, 7, 5.5, -.4, 0, TAU); c.fill(); c.lineWidth = 4; c.beginPath(); c.moveTo(14, 24); c.lineTo(14, 4); c.quadraticCurveTo(24, 8, 23, 17); c.stroke(); })));

/* ---------- the room ---------- */
function roomPaint(c) {
  let g = c.createLinearGradient(0, 0, 0, 322); g.addColorStop(0, '#2a130a'); g.addColorStop(1, '#6b3315'); c.fillStyle = g; c.fillRect(0, 0, W, 322);
  for (const x of [40, 742]) { g = c.createLinearGradient(0, 80, 0, 230); g.addColorStop(0, '#ff7a2b'); g.addColorStop(1, '#ffc56a'); c.fillStyle = '#3a1a0c'; c.fillRect(x - 8, 78, 194, 158); c.fillStyle = g; c.fillRect(x, 86, 178, 142); c.fillStyle = '#3a1a0c'; c.fillRect(x + 85, 86, 8, 142); c.fillRect(x, 152, 178, 7); }
  c.fillStyle = '#8a4a1e'; c.fillRect(250, 74, 460, 172); c.fillStyle = '#1f3a2c'; c.fillRect(260, 84, 440, 152); c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 3; for (const [x, y] of [[300, 120], [320, 190], [620, 130], [600, 196]]) { c.beginPath(); c.arc(x, y, 18, 0, 5); c.stroke(); }
  c.fillStyle = '#4a2210'; c.fillRect(0, 300, W, 22); g = c.createLinearGradient(0, 322, 0, H); g.addColorStop(0, '#7a3d18'); g.addColorStop(1, '#a85a26'); c.fillStyle = g; c.fillRect(0, 322, W, H - 322);
  c.strokeStyle = 'rgba(50,20,5,.35)'; c.lineWidth = 2; for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(480 + i * 52, 322); c.lineTo(480 + i * 108, H); c.stroke(); } for (const y of [344, 376, 420, 476]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  g = c.createRadialGradient(480, 380, 60, 480, 380, 560); g.addColorStop(0, 'rgba(255,170,80,.28)'); g.addColorStop(1, 'rgba(15,5,0,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
/* the running track is painted on the floor, so it is free to draw */
function rugPaint(c) {
  c.fillStyle = 'rgba(35,12,4,.42)'; c.beginPath(); c.ellipse(CX, CY + 2, RX + 62, RZ * K + 34, 0, 0, TAU); c.fill(); c.fillStyle = '#8f2f22'; c.beginPath(); c.ellipse(CX, CY, RX - 62, RZ * K - 27, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffb45c'; c.lineWidth = 4; c.beginPath(); c.ellipse(CX, CY, RX - 74, RZ * K - 34, 0, 0, TAU); c.stroke();
  c.strokeStyle = 'rgba(255,220,170,.35)'; c.lineWidth = 3; c.setLineDash([16, 14]); c.beginPath(); c.ellipse(CX, CY, RX, RZ * K, 0, 0, TAU); c.stroke(); c.setLineDash([]);
}
const plakP = cache(() => stamp(560, 180, (c) => { c.fillStyle = '#17131c'; c.beginPath(); c.ellipse(280, 90, 276, 86, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let r = .35; r < 1; r += .1) { c.beginPath(); c.ellipse(280, 90, 270 * r, 84 * r, 0, 0, TAU); c.stroke(); } gBall(c, 280, 90, 74, '#ff8a2b', 23); }));
const buzP = cache(() => stamp(840, 236, (c) => { const g = c.createLinearGradient(0, 0, 0, 236); g.addColorStop(0, '#a9dcf2'); g.addColorStop(1, '#e2f7ff'); c.fillStyle = g; c.globalAlpha = .82; c.beginPath(); c.ellipse(420, 118, 416, 114, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 4; for (const [x, y] of [[150, 70], [520, 40], [640, 170], [260, 180]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 46, y - 12); c.stroke(); } }));

/* ---------- sounds of this game ---------- */
Object.assign(Snd, {
  scratch() { this.tone(260, 1500, .07, 'sawtooth', .16); this.tone(1500, 130, .22, 'sawtooth', .18, .07); this.noise(.09, .4, 1200, 5200, 'bandpass', 1.6); this.noise(.24, .45, 4600, 500, 'bandpass', 1.6, .08); },
  stutter() { for (let i = 0; i < 4; i++) { this.tone(700, 300, .05, 'square', .09, i * .075); this.noise(.04, .3, 3000, 900, 'bandpass', 1.5, i * .075); } },
  squeak() { this.tone(780, 1450, .07, 'triangle', .16); this.tone(1350, 820, .09, 'triangle', .13, .08); this.noise(.05, .2, 700); },
  fart(d = .7) { let t = 0; while (t < d) { const k = t / d; this.tone(rnd(88, 128) * (1 - k * .35), 52, .055, 'sawtooth', .3 * (1 - k * .5), t); t += rnd(.024, .045) * (1 + k); } this.noise(d, .13, 420, 170, 'bandpass', 2); },
  burp() { for (let i = 0; i < 11; i++) this.tone(125 - i * 5, 64, .06, 'sawtooth', .22, i * .036); },
  meow() { this.tone(520, 980, .14, 'sawtooth', .11); this.tone(980, 430, .3, 'sawtooth', .12, .14); this.noise(.3, .2, 3500, 1500, 'bandpass', 1, .1); },
  fall() { this.tone(1500, 240, .95, 'sine', .13); }, zip() { this.tone(200, 1900, .28, 'sine', .15); this.noise(.25, .16, 700, 4200, 'bandpass', 1); },
  ping() { this.tone(2100, 2090, .5, 'sine', .09); this.tone(3150, 3140, .35, 'sine', .05, .04); }, pop() { this.tone(900, 90, .07, 'square', .16); this.noise(.06, .4, 2600); },
  ayy() { this.tone(440, 1050, .1, 'sawtooth', .1); this.tone(1050, 780, .3, 'sawtooth', .1, .1); }, face() { this.tone(230, 60, .14, 'sine', .4); this.noise(.12, .35, 1500, 300); this.noise(.3, .1, 900, 300, 'bandpass', 1, .1); },
  push() { this.tone(rnd(240, 330), 170, .06, 'triangle', .22); this.noise(.04, .16, 900); }, ups() { this.tone(330, 520, .08, 'triangle', .14); }
});
