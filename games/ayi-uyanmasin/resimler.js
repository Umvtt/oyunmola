'use strict';
/* Ayı Uyanmasın: all pictures. Real art from resim/, cut and tinted once. Code only paints light, puddles, bubbles and shadows. */
/* ---------- the bear: three pictures of one size, 777 x 672, standing on the same floor point ---------- */
const BK = .62, BX = 746, BY = 526, PIV = [436, 668];
const at0 = (x, y) => [BX + (x - PIV[0]) * BK, BY + (y - PIV[1]) * BK]; // picture pixels to stage
const POZ = [['ayi-uyku', 103, 110, 764, 668], ['ayi-tek-goz', 107, 118, 760, 668], ['ayi-kizgin', 4, 4, 773, 668]];
const NOSES = [at0(186, 345), at0(190, 308), at0(238, 125)], EYE = at0(226, 250), NOSE = NOSES[0], SHOULDER = at0(300, 272), RAISED = at0(85, 150);
/* one pose painted at size sx, sy. dark: lights out. flip: turned round. arm: the raised arm taken off, the long rubber arm takes its place */
const bearPic = (k, sx = 1, sy = 1, o = {}) => cache(() => {
  const [n, l, y0, x1, y1] = POZ[k], x0 = o.arm ? 120 : l, w = (x1 - x0) * BK * sx, h = (y1 - y0) * BK * sy, q = stamp(w, h, (c) => {
    if (o.flip) { c.translate(w, 0); c.scale(-1, 1); } if (has(n)) c.drawImage(IMG[n], x0, y0, x1 - x0, y1 - y0, 0, 0, w, h);
    if (o.arm) { c.save(); c.scale(BK * sx, BK * sy); c.translate(-x0, -y0); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(-9, 40); c.lineTo(222, 40); c.lineTo(226, 170); c.lineTo(262, 232); c.lineTo(258, 352); c.lineTo(190, 392); c.lineTo(-9, 392); c.fill(); c.restore(); }
    if (o.dark) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(10,7,20,.84)'; c.fillRect(0, 0, w, h); }
  }); q.ox = (o.flip ? PIV[0] - x1 : x0 - PIV[0]) * BK * sx; q.oy = (y0 - PIV[1]) * BK * sy; return q;
});
/* paw at the left end (0 to 105), arm from 105 to 260: the arm half gets stretched like rubber, its end melts into the fur */
const pawPic = cache(() => stamp(260, 116, (c) => { if (has('ayi-pati')) c.drawImage(IMG['ayi-pati'], 0, 0, 260, 116); const g = c.createLinearGradient(214, 0, 258, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(214, 0, 46, 116); }));
const cubPic = cache(() => stamp(96, 81, (c) => { const p = POZ[1]; if (has(p[0])) c.drawImage(IMG[p[0]], p[1], p[2], p[3] - p[1], p[4] - p[2], 0, 0, 96, 81); }));

/* ---------- things ---------- */
/* a real picture in another colour */
const tinted = (name, w, h, col, mode = 'color') => cache(() => stamp(w, h, (c) => { const i = IMG[name]; if (!has(name)) return; c.drawImage(i, 0, 0, w, h); c.globalCompositeOperation = mode; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0, w, h); }));
const JW = 40, JH = 47, STACK = 30; // honey pot, and how much a pot adds to a tower
const jarPic = pic('bal-kupu', JW, JH, null, 1), goldPic = cache(() => stamp(JW, JH, (c) => { const i = IMG['bal-kupu']; if (!i) return; c.drawImage(i, 0, 0, JW, JH); c.globalCompositeOperation = 'color'; c.fillStyle = '#ffc800'; c.fillRect(0, 0, JW, JH); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,236,140,.8)'; c.fillRect(0, 0, JW, JH); c.globalCompositeOperation = 'source-over'; c.globalAlpha = .38; c.drawImage(i, 0, 0, JW, JH); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0, JW, JH); }));
const duckPic = pic('ordek', 50, 48, null, 1), beePic = pic('ari', 62, 60), slipperPic = pic('terlik', 46, 21), balePic = pic('saman', 118, 110, null, 1);
const pots = (w, h, list) => cache(() => stamp(w, h, (c) => { for (const [x, y, k] of list) c.drawImage(jarPic(), x - JW * k / 2, y - JH * k, JW * k, JH * k); }));
/* the honey: a small heap by the back path, a big one at the bear's feet */
const PILE = [{ x: 484, y: 292, w: 92, h: 116, p: pots(92, 116, [[46, 74, 1], [24, 108, 1.05], [66, 110, 1.08]]) }, { x: 546, y: 382, w: 150, h: 148, p: pots(150, 148, [[74, 70, 1.05], [52, 106, 1.1], [98, 106, 1.1], [26, 142, 1.15], [74, 144, 1.18], [122, 142, 1.15]]) }];

/* ---------- light and fluids ---------- */
const bubblePic = cache(() => stamp(80, 80, (c) => { const g = c.createRadialGradient(32, 28, 4, 40, 40, 38); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(.4, 'rgba(150,225,255,.2)'); g.addColorStop(1, 'rgba(150,225,255,.62)'); c.fillStyle = g; c.beginPath(); c.arc(40, 40, 37, 0, TAU); c.fill(); c.strokeStyle = 'rgba(235,250,255,.9)'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(26, 24, 8, 5, -.7, 0, TAU); c.fill(); }));
const zPics = ['#a9dcff', '#ffd23e', '#ff6a4a'].map((col) => cache(() => textStamp('Z', 44, col)));
const stainPic = cache(() => stamp(110, 34, (c) => { const blob = (dy, k, f) => { c.fillStyle = f; c.beginPath(); for (const [x, y, r] of [[52, 17, 34], [24, 20, 16], [84, 15, 18], [100, 22, 7], [8, 12, 6]]) { c.moveTo(x + r * k, y + dy); c.ellipse(x, y + dy, r * k, r * .42 * k, 0, 0, TAU); } c.fill(); }; const g = c.createLinearGradient(0, 2, 0, 32); g.addColorStop(0, '#ffcf5a'); g.addColorStop(.5, '#f29a12'); g.addColorStop(1, '#a9520a'); blob(1.6, 1, 'rgba(70,28,4,.65)'); blob(0, .97, g); c.strokeStyle = 'rgba(255,246,205,.85)'; c.lineWidth = 2; c.lineCap = 'round'; for (const [x, y, r] of [[50, 16, 24], [82, 14, 11], [24, 19, 9]]) { c.beginPath(); c.ellipse(x, y, r, r * .3, 0, PI * 1.08, PI * 1.6); c.stroke(); } }));
const puddlePic = cache(() => stamp(140, 38, (c) => { c.globalAlpha = .9; c.drawImage(stainPic(), 0, 0, 140, 38); })), discoPics = ['#ff3d8b', '#35c8ff', '#ffd23e', '#5be07f'].map((col) => cache(() => stamp(160, 56, (c) => { c.globalAlpha = .3; c.fillStyle = col; c.beginPath(); c.ellipse(80, 28, 79, 27, 0, 0, TAU); c.fill(); })));
const gasPic = cache(() => stamp(190, 170, (c) => { const L = [[95, 88, 52], [48, 96, 38], [142, 92, 40], [74, 48, 36], [120, 44, 34], [96, 130, 34], [40, 62, 22], [156, 60, 22]]; for (const [x, y, r] of L) { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, 'rgba(232,240,130,.5)'); g.addColorStop(.6, 'rgba(160,190,50,.36)'); g.addColorStop(.92, 'rgba(96,128,24,.3)'); g.addColorStop(1, 'rgba(96,128,24,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }));
const crackPic = cache(() => stamp(420, 340, (c) => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; for (let i = 0; i < 13; i++) { let a = i * TAU / 13 + (i % 3) * .1, x = 210, y = 170; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { a += [.25, -.3, .2, -.2][(k + i) % 4]; x += Math.cos(a) * (26 + (i * 7) % 24); y += Math.sin(a) * (22 + (i * 5) % 20); c.lineTo(x, y); } c.stroke(); } }));
const heartPic = cache(() => stamp(34, 32, (c) => { c.fillStyle = '#ff4f86'; c.beginPath(); c.moveTo(17, 29); c.bezierCurveTo(-6, 12, 6, -4, 17, 8); c.bezierCurveTo(28, -4, 40, 12, 17, 29); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(10, 10, 4, 3, -.6, 0, TAU); c.fill(); }));
/* soft light behind a thief, so that nobody gets lost in the dark cave */
const glowPic = cache(() => stamp(130, 160, (c) => { c.scale(1, 160 / 130); const g = c.createRadialGradient(65, 65, 8, 65, 65, 65); g.addColorStop(0, 'rgba(255,214,150,.5)'); g.addColorStop(.55, 'rgba(255,190,120,.25)'); g.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = g; c.fillRect(0, 0, 130, 130); }));
/* key cap for the first round: down = hold, up = let go */
const capPic = (s, on) => cache(() => stamp(50, 54, (c) => { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.roundRect(3, 10, 44, 42, 11); c.fill(); c.fillStyle = on ? '#3f8f3a' : '#a8482c'; c.beginPath(); c.roundRect(4, 8, 42, 42, 10); c.fill(); c.fillStyle = on ? '#8ff07a' : '#fff'; c.beginPath(); c.roundRect(5, on ? 7 : 1, 40, 38, 9); c.fill(); const y = on ? 26 : 20; if (s === 'W') text(c, s, 25, y + 1, 24, '#2a1208', 'center', null); else { c.fillStyle = '#2a1208'; c.beginPath(); c.moveTo(25, y - 12); c.lineTo(36, y); c.lineTo(29, y); c.lineTo(29, y + 11); c.lineTo(21, y + 11); c.lineTo(21, y); c.lineTo(14, y); c.fill(); } }));

/* ---------- disguises on the head. w, h: size on a normal head, dy: how far it slips down, f: -1 when the picture looks left, u: height that a pot stands on ---------- */
const KILIK = { yok: ['Yok', 0], peruk: ['Peruk', 30], terlik: ['Terlik', 50], ordek: ['Ördek', 70], ari: ['Kızgın Arı', 100], saman: ['Saman Kafa', 130], yavru: ['Yavru Ayı', 170], koyun: ['Koyun', 230] };
const hat = (n, w, h, dy, u, f = 1, x = 0, p) => ({ w, h, dy, u, f, x, p: p || pic(n, w, h, null, 1) });
const HATS = { peruk: hat('peruk', 100, 70, 36, 18, 1, 5), terlik: hat('terlik', 84, 37, 8, 20, 1, 2), ordek: hat('ordek', 62, 59, 8, 46, -1), ari: hat('ari', 74, 72, 14, 46, 1), saman: hat('saman', 80, 74, 16, 50), yavru: hat('', 78, 66, 8, 54, -1, 0, cache(() => stamp(78, 66, (c) => c.drawImage(cubPic(), 0, 0, 78, 66)))), koyun: hat('koyun', 100, 75, 10, 58) };

/* ---------- the cave: the wall as it is, the narrow floor pulled towards us so that two paths fit on it ---------- */
const HORIZON = 360;
function paintCave(c) {
  const i = IMG['a-magara']; if (!has('a-magara')) { c.fillStyle = '#2a170e'; c.fillRect(0, 0, W, H); return; }
  const k = W / i.width, y1 = 652, y0 = y1 - HORIZON / k; c.drawImage(i, 0, y0, i.width, y1 - y0, 0, 0, W, HORIZON + .5);
  c.drawImage(i, 0, y1, i.width, i.height - y1, 0, HORIZON, W, H - HORIZON);
  // moonlight from the way out, firelight on the paths
  c.globalCompositeOperation = 'lighter'; const lamp = (x, y, rx, ry, col, a) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 4, 0, 0, rx); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
  lamp(330, 455, 420, 120, '255,150,70', .34); lamp(330, 230, 380, 260, '255,150,80', .17); lamp(50, 380, 230, 190, '90,140,255', .2); lamp(760, 330, 330, 300, '255,130,50', .2); c.globalCompositeOperation = 'source-over';
}
