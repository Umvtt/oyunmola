/* Drawing: stand-ins for the pictures, coils cut in slices along a curve, boxers, ring, darkness. */
const COL = { kirmizi: '#e03a26', mavi: '#2f78e0', turuncu: '#ff7a2b', turkuaz: '#25b5bd', mor: '#8a4fd6' }, warm = (k) => HUE[k] === 'sicak';
/* wooden toy box, open on top, looks right. 128 x 112, stands on the bottom edge */
const boxPics = {}; const boxPic = (kit) => (boxPics[kit] ||= pic(warm(kit) ? 'kutu-kirmizi' : 'kutu-mavi', 128, 112, (c) => {
  const k = COL[kit] || KITCOL[kit]; gBox(c, 4, 12, 120, 98, 10, k); c.fillStyle = shade(k, -.5); c.fillRect(4, 12, 120, 5);
  c.fillStyle = '#ffc93a'; for (const y of [14, 96]) { c.beginPath(); c.roundRect(2, y, 124, 13, 5); c.fill(); } c.fillStyle = 'rgba(120,60,0,.35)'; c.fillRect(4, 104, 120, 4); c.fillRect(4, 23, 120, 3);
  c.fillStyle = shade(k, -.25); c.beginPath(); c.roundRect(16, 36, 62, 50, 8); c.fill(); c.fillStyle = '#ffd95c'; star(c, 47, 62, 21); c.fillStyle = '#1b0d06'; c.beginPath(); c.ellipse(108, 62, 11, 19, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffc93a'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#fff3c4'; for (const [x, y] of [[10, 20], [118, 20], [10, 102], [118, 102]]) { c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); } }, 1));
const lidPics = {}; const lidPic = (kit) => (lidPics[kit] ||= pic('kutu-kapak', 128, 24, (c) => { gBox(c, 2, 4, 124, 18, 7, COL[kit] || KITCOL[kit]); c.fillStyle = '#ffc93a'; c.beginPath(); c.roundRect(52, 1, 24, 9, 4); c.fill(); }));
/* straight upright spring, 48 x 160, 8 turns; looser springs turn red */
const TURNS = 8, springBase = pic('yay', 48, 160, (c) => {
  const h = 160 / TURNS; c.lineCap = 'round'; const g = c.createLinearGradient(0, 0, 48, 0); g.addColorStop(0, '#6d7683'); g.addColorStop(.3, '#fff'); g.addColorStop(.62, '#aeb8c6'); g.addColorStop(1, '#59616d');
  for (let i = -1; i <= TURNS; i++) { c.strokeStyle = '#4b525d'; c.lineWidth = 6; c.beginPath(); c.moveTo(43, i * h + h * .5); c.quadraticCurveTo(24, i * h + h * .55, 5, i * h + h); c.stroke(); } for (let i = -1; i <= TURNS; i++) { c.strokeStyle = '#2a2f37'; c.lineWidth = 11; c.beginPath(); c.moveTo(5, i * h); c.quadraticCurveTo(24, i * h + h * .62, 43, i * h + h * .5); c.stroke(); c.strokeStyle = g; c.lineWidth = 7.5; c.stroke(); } });
const HEAT = [null, 'rgba(255,200,60,.5)', 'rgba(255,120,30,.62)', 'rgba(255,40,20,.72)'], springs = HEAT.map((t) => (t ? cache(() => stamp(48, 160, (c) => { c.drawImage(springBase(), 0, 0, 48, 160); c.globalCompositeOperation = 'source-atop'; c.fillStyle = t; c.fillRect(0, 0, 48, 160); })) : springBase));
/* a coil along the curve a, control, b: the picture is cut in pieces and each piece is laid on its part of the curve.
   A nearly straight coil needs only a few long pieces, a bent one gets short ones (two turns each). */
function coil(c, img, x0, y0, cx, cy, x1, y1, w) {
  const ux = cx - x0, uy = cy - y0, vx = x1 - cx, vy = y1 - cy, a = hyp(ux, uy), b = hyp(vx, vy), len = a + b, bend = Math.abs(ux * vy - uy * vx) / (a * b + 1), long = bend < .3 && ux * vx + uy * vy > 0, n = long ? clamp(Math.round(len / 54), 1, 8) : clamp(Math.round(len / 27), 3, 13), m = long ? 2 : TURNS / 2, sh = img.height / m;
  if (scale < .9) c.imageSmoothingEnabled = false; // quicker on a slow PC, thin wire hides it
  let px = x0, py = y0; for (let i = 1; i <= n; i++) { const t = i / n, q = 1 - t, x = q * q * x0 + 2 * q * t * cx + t * t * x1, y = q * q * y0 + 2 * q * t * cy + t * t * y1, dx = x - px, dy = y - py, l = hyp(dx, dy); if (l > .5) { c.save(); c.transform(-dy / l, dx / l, -dx / l, -dy / l, px, py); c.drawImage(img, 0, img.height - (((i - 1) % m) + 1) * sh, img.width, sh, -w / 2, -.5, w, l + 1); c.restore(); } px = x; py = y; }
  c.imageSmoothingEnabled = true;
}

/* gloves look right, about 78 x 66, the wrist is on the left */
const cuff = (c, k) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(2, 20, 18, 30, 6); c.fill(); c.fillStyle = k; c.fillRect(8, 20, 5, 30); };
const PAINT = {
  klasik(c, k) { cuff(c, k); gBall(c, 45, 34, 31, k, 28); gBall(c, 36, 17, 17, shadeHex(k, .12), 11); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(54, 20, 11, 5, .3, 0, TAU); c.fill(); },
  tava(c) { gBox(c, 0, 29, 30, 9, 4, '#8a5a34'); gBall(c, 50, 34, 27, '#5a6270', 27); gBall(c, 50, 34, 20, '#39404b', 20); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(48, 35, 14, 11, .3, 0, TAU); c.fill(); gBall(c, 50, 34, 6, '#ffb81f'); },
  pelus(c) { cuff(c, '#ff9ec4'); gBall(c, 30, 12, 10, '#c98a5a'); gBall(c, 62, 12, 10, '#c98a5a'); gBall(c, 46, 36, 28, '#d99a66', 27); gBall(c, 52, 45, 13, '#ffe3c4', 10); c.fillStyle = '#2a1408'; for (const x of [40, 62]) { c.beginPath(); c.arc(x, 30, 4, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(52, 41, 5, 3.5, 0, 0, TAU); c.fill(); },
  pompa(c) { gBox(c, 0, 29, 42, 9, 4, '#e8b878'); c.fillStyle = '#b5241a'; c.beginPath(); c.moveTo(38, 24); c.quadraticCurveTo(52, 20, 68, 4); c.lineTo(74, 4); c.lineTo(74, 63); c.lineTo(68, 63); c.quadraticCurveTo(52, 47, 38, 43); c.fill(); gBox(c, 66, 2, 10, 63, 5, '#e23a2c'); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(54, 27, 9, 3, -.5, 0, TAU); c.fill(); },
  ordek(c) { gBall(c, 32, 44, 26, '#ffd021', 19); gBall(c, 48, 25, 21, '#ffd92e', 20); c.fillStyle = '#ff7a1a'; c.beginPath(); c.ellipse(70, 29, 10, 6, .1, 0, TAU); c.fill(); c.fillStyle = '#1b0d06'; c.beginPath(); c.arc(54, 19, 4.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(55.5, 17.5, 1.6, 0, TAU); c.fill(); },
  kaktus(c) { cuff(c, '#c9713a'); gBall(c, 46, 34, 28, '#3fa24a', 27); c.strokeStyle = '#1f6a2c'; c.lineWidth = 2.5; for (const q of [.35, .75]) { c.beginPath(); c.ellipse(46, 34, 28 * q, 26, 0, 0, TAU); c.stroke(); } c.strokeStyle = '#fff6cf'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? 24 : 13; c.beginPath(); c.moveTo(46 + Math.cos(a) * r, 34 + Math.sin(a) * r); c.lineTo(46 + Math.cos(a) * (r + 8), 34 + Math.sin(a) * (r + 8)); c.stroke(); } gBall(c, 42, 8, 8, '#ff5da0', 7); },
  karpuz(c) { cuff(c, '#2f8f3a'); gBall(c, 47, 34, 29, '#3fae4a', 28); c.save(); c.beginPath(); c.ellipse(47, 34, 29, 28, 0, 0, TAU); c.clip(); c.strokeStyle = '#17602a'; c.lineWidth = 6; for (const x of [28, 44, 60]) { c.beginPath(); c.moveTo(x, 2); c.quadraticCurveTo(x + 9, 18, x, 34); c.quadraticCurveTo(x - 9, 50, x, 66); c.stroke(); } c.restore(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(56, 17, 9, 4, .3, 0, TAU); c.fill(); },
  altin(c) { PAINT.klasik(c, '#f5b81e'); c.fillStyle = '#fff'; for (const [x, y, r] of [[60, 42, 6], [34, 26, 5]]) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * .3 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } },
  balik(c) { c.fillStyle = '#2f86c8'; c.beginPath(); c.moveTo(30, 34); c.lineTo(2, 12); c.quadraticCurveTo(10, 34, 2, 56); c.fill(); gBall(c, 62, 34, 42, '#58b7ea', 22); c.fillStyle = '#ffe9c9'; c.beginPath(); c.ellipse(66, 46, 30, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#2f86c8'; c.beginPath(); c.moveTo(46, 14); c.quadraticCurveTo(60, -4, 76, 14); c.fill(); gEyes(c, 88, 26, 7, 0); c.strokeStyle = '#1b4a70'; c.lineWidth = 3; c.beginPath(); c.arc(98, 40, 7, 2.6, 4.6); c.stroke(); },
  cekic(c) { gBox(c, 0, 45, 74, 13, 5, '#c98a4a'); gBox(c, 62, 8, 40, 88, 10, '#8f98a6'); c.fillStyle = '#ffb02e'; c.fillRect(62, 44, 40, 15); gBox(c, 58, 4, 48, 14, 6, '#c3cbd6'); gBox(c, 58, 86, 48, 14, 6, '#c3cbd6'); },
  pasta(c) { gBox(c, 4, 8, 14, 60, 6, '#c9d1db'); gBox(c, 14, 12, 18, 52, 8, '#d9924a'); gBall(c, 42, 38, 20, '#fff4e2', 27); for (const y of [16, 30, 45, 60]) gBall(c, 54, y, 9, '#ffffff', 9); gBall(c, 66, 37, 9, '#e8283a'); }
};
const shadeHex = (col, k) => '#' + shade(col, k).match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('');
const BIG = 1.22, SIZE = { balik: [112, 66], cekic: [110, 104], pasta: [78, 76] }, glovePics = {};
const glovePic = (k, kit) => (glovePics[k + (k === 'klasik' ? kit : '')] ||= pic(k === 'klasik' ? (warm(kit) ? 'eldiven-kirmizi' : 'eldiven-mavi') : SIZE[k] ? k : 'eldiven-' + k, ...(SIZE[k] || [78, 68]).map((v) => v * BIG), (c) => { c.scale(BIG, BIG); PAINT[k](c, COL[kit] || '#e03a26'); }));

/* heads with bumps and plasters as the spring gets loose */
const hurt = {}; function headOf(b) {
  const n = b.dmg > .72 ? 2 : b.dmg > .36 ? 1 : 0, k = b.kim + Math.round(b.hh) + n; return (hurt[k] ||= n ? cache(() => { const p = b.pic(); const q = stamp(p.w, p.h * 1.12, (c) => { const y = p.h * .12, s = b.hh / 150; gBall(c, p.w * .36, y + 9 * s, 15 * s, '#ff7a86', 17 * s); if (n > 1) gBall(c, p.w * .62, y + 6 * s, 20 * s, '#ff5a6e', 22 * s); c.drawImage(p, 0, y, p.w, p.h); c.save(); c.translate(p.w * .4, y + p.h * .2); c.rotate(-.5); const bar = () => { c.fillStyle = '#f4c896'; c.beginPath(); c.roundRect(-19 * s, -6 * s, 38 * s, 12 * s, 6 * s); c.fill(); c.fillStyle = '#e0a870'; c.fillRect(-6 * s, -5 * s, 12 * s, 10 * s); }; bar(); c.rotate(PI / 2); bar(); c.restore(); }); q.up = p.h * .12; return q; }) : b.pic)();
}
const creamPic = cache(() => stamp(120, 100, (c) => { for (const [x, y, r] of [[60, 48, 38], [30, 40, 22], [90, 38, 22], [42, 70, 18], [78, 72, 20], [60, 88, 10], [36, 86, 8]]) gBall(c, x, y, r, '#fff6e6'); gBall(c, 62, 30, 9, '#e8283a'); }));
function drawHead(c, b, x, y, a, z = 1) {
  const p = headOf(b), up = p.up || 0; c.save(); c.translate(x, y); if (b.sq) { c.rotate(b.sa); c.scale(1 + b.sq, 1 - b.sq * .8); c.rotate(-b.sa); } c.rotate(a); c.scale(b.dir * z, z); c.drawImage(p, -p.w / 2, -b.hh * .52 - up, p.w, p.h);
  if (b.cream) { const s = b.hh / 150 * (.55 + b.cream * .25); c.drawImage(creamPic(), 8 - 60 * s, -50 * s - 6, 120 * s, 100 * s); } c.restore();
}

/* ---------- ring ---------- */
function arena(c) {
  if (has('a-ring')) { const i = IMG['a-ring'], k = Math.max(W / i.width, H / i.height); c.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); return; }
  const i = IMG['a-salon']; if (i && i.width) c.drawImage(i, 0, -34, W, H); const g = c.createLinearGradient(0, 400, 0, H); g.addColorStop(0, '#a4582c'); g.addColorStop(1, '#5e2b14'); c.fillStyle = g; c.beginPath(); c.moveTo(112, 402); c.lineTo(848, 402); c.lineTo(1010, H); c.lineTo(-50, H); c.fill(); c.fillStyle = 'rgba(255,190,110,.16)'; c.beginPath(); c.ellipse(W / 2, 470, 400, 48, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,214,150,.4)'; c.lineWidth = 4; c.beginPath(); c.ellipse(W / 2, 474, 170, 26, 0, 0, TAU); c.stroke(); c.fillStyle = '#7a2c12'; c.fillRect(112, 398, 736, 6);
  ['#e8483a', '#f4ead8', '#3d86d8'].forEach((k, n) => { const y = 292 + n * 34; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 7; c.beginPath(); c.moveTo(112, y + 3); c.quadraticCurveTo(W / 2, y + 11, 848, y + 3); c.stroke(); c.strokeStyle = shadeHex(k, -.25); c.lineWidth = 6; c.beginPath(); c.moveTo(112, y); c.quadraticCurveTo(W / 2, y + 8, 848, y); c.stroke(); });
  for (const x of [112, 848]) { gBox(c, x - 9, 270, 18, 136, 5, '#59616d'); gBox(c, x - 13, 282, 26, 92, 8, x < 400 ? '#d0392a' : '#2c6fc4'); }
  rope(c, 0, 0); rope(c, 1, 0);
}
/* side ropes: at rest they are part of the still backdrop, a hit draws them bent on top, which looks like shaking */
function ropes(c) { for (const s of [0, 1]) if (M.rope[s] > .8) rope(c, s, M.rope[s]); }
function rope(c, s, bend) { for (let n = 0; n < 3; n++) { const f = s ? -1 : 1, X = (x) => (s ? W - x : x), y = 292 + n * 34, k = bend * (.4 + n * .3); c.strokeStyle = ['#e8483a', '#f4ead8', '#3d86d8'][n]; c.lineWidth = 8; c.beginPath(); c.moveTo(X(112), y); c.quadraticCurveTo(X(50 - k * 2), y + 20 + n * 6, X(-14), y + 26 + n * 16); c.stroke(); } }

const glow = cache(() => stamp(120, 120, (c) => { const g = c.createRadialGradient(60, 60, 4, 60, 60, 60); g.addColorStop(0, 'rgba(255,190,80,.75)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 120, 120); }));
const crack = cache(() => stamp(420, 340, (c) => { c.translate(210, 170); c.lineCap = 'round'; for (let i = 0; i < 13; i++) { const a = i * TAU / 13 + rnd(-.15, .15), r = rnd(110, 205); let x = Math.cos(a) * 26, y = Math.sin(a) * 26; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); for (let q = 50; q < r; q += 34) { const b = a + rnd(-.14, .14); x = Math.cos(b) * q; y = Math.sin(b) * q * .82; c.lineTo(x, y); } c.stroke(); } c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.5)'; for (const r of [62, 104]) { c.beginPath(); for (let i = 0; i <= 13; i++) { const a = i * TAU / 13, q = r * rnd(.85, 1.15); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * .82); } c.stroke(); } }));

const dot = [['#fff', 5], ['#ffd23e', 5], ['#fff', 10], ['#ffd23e', 10], ['star', 11]].map(([k, q]) => cache(() => stamp(24, 24, (c) => { if (k === 'star') return star(c, 12, 12, q); c.fillStyle = k; c.beginPath(); c.arc(12, 12, q, 0, TAU); c.fill(); }))), shadowPic = cache(() => stamp(160, 26, (c) => { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(80, 13, 78, 11, 0, 0, TAU); c.fill(); }));
function aimDots(c, b) { const [mx, my] = b.muzzle(), p = b.path(clamp(b.ch / FULL, 0, 1), b.aim), full = b.ch >= FULL; for (let i = 2; i < 10; i++) { const t = i / 9, q = 1 - t; c.globalAlpha = .35 + t * .6; c.drawImage(dot[(full ? 1 : 0) + (i === 9 ? 2 : 0)](), mx + 2 * t * q * p[0] + t * t * p[2] - 12, my + 2 * t * q * p[1] + t * t * p[3] - 12, 24, 24); } c.globalAlpha = 1; }
function drawGlove(c, b, g) {
  const [mx, my] = b.muzzle(g.i), out = g.st === 1 || g.st === 2, wx = Math.cos(g.a), wy = Math.sin(g.a), k = M.rule.glove || b.glove, p = glovePic(k, b.kit)(), s = (M.rule.gr && !SIZE[k] ? M.rule.gr : 1) * (g.st === 1 ? 1.12 + g.pow * .18 : 1), ex = g.x - wx * p.w * .4 * s, ey = g.y - wy * p.w * .4 * s;
  if (g.st !== 6 && g.st) { const cx = out ? mx + g.cx * (g.st === 1 ? g.s : 1) : (mx + ex) / 2 - g.vy * 1.5, cy = out ? my + g.cy * (g.st === 1 ? g.s : 1) : (my + ey) / 2 + 8 + Math.abs(g.vx) * 1.2; coil(c, springs[0](), mx, my, cx, cy, ex, ey, out ? 27 : 32); }
  put(c, p, g.x, g.y, g.a, s * (g.st === 1 ? 1.08 : 1), wx < 0 && g.st !== 6 ? -s : s);
}
function neckCoil(c, b) { const [ax, ay] = b.at(0, BH - 6), [nx, ny] = b.neck(), up = Math.max(6, b.L * .55), lv = b.team === 2 ? 0 : b.dmg > .72 ? 3 : b.dmg > .42 ? 2 : b.dmg > .15 ? 1 : 0; if (b.L > 8) coil(c, springs[lv](), ax, ay, ax + Math.sin(b.t) * up, ay - Math.cos(b.t) * up, nx, ny, 54 + b.dmg * 8); return [nx, ny]; }
const mouth = cache(() => stamp(116, 20, (c) => { c.fillStyle = '#170a05'; c.beginPath(); c.ellipse(58, 10, 56, 9, 0, 0, TAU); c.fill(); }));
function drawBoks(c, b) {
  const t = Math.abs(b.t) < .007 ? 0 : b.t; c.save(); c.translate(b.x, FL - b.y); if (t) c.rotate(t); c.scale(b.dir, 1); c.drawImage(mouth(), -58, -BH - 8, 116, 20);
  if (!b.lid) { c.save(); c.translate(-58, -BH + 2); c.rotate(-1.9 + Math.sin(M.t * .2) * .04 - b.vL * .006); c.drawImage(lidPic(b.kit)(), 0, -12, 118, 22); c.restore(); } c.restore();
  if (!b.lid) { neckCoil(c, b); if (!b.off && !b.fly) drawHead(c, b, b.hx + (b.held && b.ch > 30 ? rnd(-2.5, 2.5) : 0), b.hy, b.tip()); }
  c.save(); c.translate(b.x, FL - b.y); if (t) c.rotate(t); if (b.held) c.scale(1 + .05 + Math.sin(M.t * 1.6) * .012 * Math.min(1, b.ch / 30), .94); c.scale(b.dir, 1); c.drawImage(boxPic(b.kit)(), -64, -BH - 6, 128, 112); if (b.lid) c.drawImage(lidPic(b.kit)(), -64, -BH - 16 - Math.abs(b.t) * 90, 128, 24); c.restore();
}
function eyes(c, x, y, d, blink) { for (const e of [-6, 22]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + d * e, y - 4, 12, blink ? 2 : 15, 0, 0, TAU); c.fill(); if (blink) continue; c.fillStyle = '#111'; c.beginPath(); c.arc(x + d * (e + 4), y - 2, 5.5, 0, TAU); c.fill(); } }
function draw(c) {
  const m = M; if (!m || !m.men.length) return; const r = m.rule, dark = r.dark && m.t > 46 && !m.wait && Loop.freeze < 1 && !(m.lit > Loop.tick);
  if (r.dark) { if (Loop.freeze > 0) m.lit = Loop.tick + 12; }
  if (dark) { // only eyes, gloves and sparks can be seen: cheap and spooky
    c.fillStyle = '#0a0508'; c.fillRect(-30, -30, W + 60, H + 60); for (const b of m.men) { if (b.off) continue; eyes(c, b.hx, b.hy, b.dir, (Loop.tick + b.team * 50) % 150 < 6); c.fillStyle = COL[b.kit]; c.globalAlpha = .5; c.fillRect(b.x - 40, FL - 6, 80, 5); c.globalAlpha = 1; for (const g of b.g) { if (g.st) c.drawImage(glow(), g.x - 60, g.y - 60, 120, 120); put(c, glovePic(b.glove, b.kit)(), g.x, g.y, g.a, 1, Math.cos(g.a) < 0 ? -1 : 1); } if (b.held && b.ch > 5) aimDots(c, b); }
  } else {
    if (r.ice) { c.fillStyle = 'rgba(170,230,255,.4)'; c.fillRect(0, 404, W, H); } ropes(c); for (const b of m.men) { const q = 78 - Math.min(40, b.y * .2); c.drawImage(shadowPic(), b.x - q, FL - 10, q * 2, 26); };
    const men = m.men.length > 2 ? [m.men[2], m.men[0], m.men[1]] : m.men; for (const b of men) drawBoks(c, b); for (const b of m.men) { if (b.fly) drawHead(c, b, b.hx, b.hy, b.dir * TAU * (b.fly.t / b.fly.n)); for (const g of b.g) if (!b.lid) drawGlove(c, b, g); if (b.held && b.ch > 5) aimDots(c, b); if (b.off && !b.off.glass) drawHead(c, b, b.off.x, b.off.y, b.off.a); if (b.stun > 5 && !b.off) for (let i = 0; i < 3; i++) { const a = Loop.tick * .2 + i * TAU / 3; c.drawImage(dot[4](), b.hx + Math.cos(a) * b.r * .9 - 12, b.hy - b.hh * .5 + Math.sin(a) * 10 - 12, 24, 24); } }
  }
  if (r.draw) r.draw(m, c); for (const b of m.men) if (b.off && b.off.glass) { const o = b.off; drawHead(c, b, o.x, o.y, o.a, 1 + o.z * 1.5); if (o.t > 33) c.drawImage(crack(), o.gx - 230, 60, 420, 340); }
  drawFx(c); if (!m.idle) { Bar.draw(c, m.teams, m.sc); Banner.draw(c, 118); }
}
