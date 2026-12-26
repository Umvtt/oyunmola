/* Hills and surprises. A hill is a list of pieces, each piece gives the slope (positive = downhill) along its length. */
const STEP = 10, ease = (k) => k * k * (3 - 2 * k);
const PIECES = {
  duz: (L) => [[L.r(200, 320), (k) => .46]],
  dalga: (L) => { const n = L.r(260, 340), a = L.r(.42, .6), m = 2 + ((L.r(0, 2)) | 0); return [[n * m, (k) => .4 - a * Math.sin(k * TAU * m)]]; },
  tepe: (L) => { const a = L.r(.25, .5); return [[150, (k) => mix(.46, .6, k)], [210, (k) => mix(.6, -a, ease(k))], [240, (k) => mix(-a, .95, ease(k))], [130, (k) => mix(.95, .5, k)]]; },
  rampa: (L) => { const a = L.r(.35, .55); return [[190, (k) => mix(.46, .72, k)], [180, (k) => mix(.72, -a, ease(k))], [30, () => -a], [70, () => 1.9], [260, (k) => mix(1.2, .55, k)]]; },
  ucurum: (L) => [[170, (k) => mix(.46, .1, k)], [130, () => 2.1], [280, (k) => mix(1.3, .5, k)]],
  merdiven: () => [0, 1, 2].flatMap(() => [[120, () => .12], [50, () => 1.5]]),
  bas: () => [[90, () => .02], [330, (k) => mix(.1, .62, ease(k))]],
  son: () => [[240, (k) => mix(.46, .02, ease(k))], [1500, () => .012]]
};
function makeHill(len, list) {
  const L = { r: rnd }, h = [0, 0]; let y = 0, x = STEP, last = ''; const add = (name) => { const from = x; for (const [n, f] of PIECES[name](L)) for (let i = 0; i < n; i += STEP) { y += f(i / n) * STEP; x += STEP; h.push(y); } marks.push([name, from, x]); }, marks = [];
  add('bas'); while (x < len) { const p = pick(list.filter((q) => q !== last)); add(p); last = p; } const fin = x + 330; add('son'); return { h, fin, marks };
}
const FUN = ['dalga', 'tepe', 'rampa', 'ucurum', 'tepe', 'rampa', 'merdiven', 'duz'], EASY = ['dalga', 'tepe', 'tepe', 'rampa', 'duz'];
/* world fields: g gravity, hop, vmax, drag, head, size, spin. on() at the start, step() every tick, draw() over the hill, top() over everything */
const RULES = [
  { id: 'normal', ad: 'Hazır!', alt: '', list: EASY },
  { id: 'koyun', ad: 'Koyun sürüsü!', alt: 'Kafana yapışırsa takla at', on(M) { sow(M, 'koyun', 9); } },
  { id: 'kardan', ad: 'Kardan adamlar!', alt: 'Üstünden atla ya da hızlıca parçala', on(M) { sow(M, 'kardan', 9); } },
  { id: 'yeti', ad: 'Yeti geliyor!', alt: 'Yakaladığını fırlatır', on(M) { M.yeti = { x: -460, y: 0, v: 5, hit: 0, ph: 0 }; }, step: yetiStep, draw: yetiDraw },
  { id: 'cig', ad: 'Çığ düştü!', alt: 'Kaç!', on(M) { M.lav = -560; M.lavV = 6; }, step: lavStep, behind: lavDraw },
  { id: 'ay', ad: 'Ay\'da kızak!', alt: 'Uç, uç, uç', g: .17, hop: 6.6 },
  { id: 'kafa', ad: 'Koca kafalar!', alt: '', head: 2.3 },
  { id: 'gece', ad: 'Elektrik gitti!', alt: 'Fenerini takip et', dark: 1 },
  { id: 'kuvet', ad: 'Küvet yarışı!', alt: '', tub: 1, spin: .8, boost: 1.4 },
  { id: 'trambolin', ad: 'Trambolinler!', alt: 'Takla at', on(M) { sow(M, 'tramp', 6); } },
  { id: 'ruzgar', ad: 'Fırtına!', alt: 'Rüzgâr seni kaldırır', g: .24, step(M) { M.gust = Math.max(0, Math.sin(M.t * .03)) * .14; if (M.t % 3 === 0 && FX.length < 120) FX.push({ k: 1, x: -10, y: rnd(40, H), vx: rnd(16, 26), vy: rnd(-3, 0), g: 0, s: 2, t: 0, m: 60, c: 'rgba(255,250,240,.55)', w: 1 }); } },
  { id: 'buz', ad: 'Buz pisti!', alt: 'Fren yok', vmax: 1.32, ice: 1 },
  { id: 'dev', ad: 'Dev ve cüce!', alt: '', on(M) { const i = Math.random() < .5 ? 0 : 1; M.run[i].resize(1.45); M.run[1 - i].resize(.62); } },
  { id: 'ters', ad: 'Ters oturdular!', alt: '', back: 1 },
  { id: 'roket', ad: 'Roketli tepsi!', alt: 'Havada basılı tut, uç', jet: 1, list: ['rampa', 'ucurum', 'tepe', 'dalga'] },
  { id: 'ip', ad: 'İple bağlısınız!', alt: 'Son düzlükte ip kopar', rope: 1 },
  { id: 'kartopu', ad: 'Dev kartopu!', alt: 'Üstünden atla', step: bigBallStep, draw: bigBallDraw, on(M) { M.big = []; } }
];
/* objects along the hill, away from steep pieces, never right at the start or the end */
function sow(M, k, n) { const a = 700, b = M.hill.fin - 500; for (let i = 0; i < n; i++) for (let q = 0; q < 12; q++) { const x = a + (b - a) * (i + rnd(.1, .9)) / n; if (Math.abs(M.slope(x)) < .85 && Math.abs(M.slope(x + 40)) < .85 && Math.abs(M.slope(x - 40)) < .85 && !M.obj.some((o) => Math.abs(o.x - x) < 170)) { M.obj.push({ k, x, y: M.hy(x), a: 0, vx: 0, vy: 0, w: rnd(0, TAU), on: 1 }); break; } } }

/* ---------- yeti: runs after the last one, grabs and throws them over the leader ---------- */
function yetiStep(M) {
  const y = M.yeti, last = M.run[0].x < M.run[1].x ? M.run[0] : M.run[1]; if (y.hold) { const r = y.hold; r.x = y.x + (realYeti() ? 58 : 52); r.y = M.hy(y.x) - (realYeti() ? 168 : 118) + Math.sin(M.t) * 5; r.vx = r.vy = 0; r.a += .3; r.held = 2; if (++y.hit > 26) { y.hold = null; y.hit = 0; y.rest = 170; r.held = 0; r.air(); r.vx = 17; r.vy = -12; r.va = -.3; r.thrown = 1; Snd.throw(); shout('FIRLATTI!', M.sx(r.x) + 80, M.sy(r.y) - 40, 38, '#bfe4ff', 60); quake(9); } return; }
  if (y.rest > 0) y.rest--; const gap = last.x - y.x, want = Math.max(20, 290 - M.t * .3), to = y.rest > 0 ? 6 : clamp(last.vx + (gap - want) * .02, 5, 17); y.v += (to - y.v) * .09; y.x += y.v; y.ph += y.v * .035; if (gap > 700) y.x = last.x - 700;
  if (M.t % 24 === 0) { quake(3); Snd.tone(70, 40, .16, 'sine', .3); }
  if (!y.rest && !M.over) for (const r of M.run) if (!r.fin && Math.abs(r.x - y.x - 40) < 46 && r.y > M.hy(y.x) - 160) { y.hold = r; y.hit = 0; r.rider = null; r.wreck = 0; r.bury = 0; r.boost = 0; Snd.tone(120, 50, .5, 'sawtooth', .22); Snd.grab(); freeze(5); quake(14); shout('YAKALADI!', M.sx(r.x) + 40, M.sy(r.y) - 190, 40, '#ff9d3c', 55); count('yeti'); break; }
}
function yetiDraw(M, c) { const y = M.yeti, x = M.sx(y.x), h = M.sy(M.hy(y.x)); if (x < -120) { return; } c.save(); c.translate(x, h + 8 - Math.abs(Math.sin(y.ph)) * 16); c.rotate(Math.sin(y.ph) * .09 + .06); if (!realYeti()) { c.save(); c.translate(38, -92); c.rotate(y.hold ? -.9 : Math.sin(y.ph * 2) * .4 - .2); c.drawImage(yetiArm(), -8, -20, 90, 40); c.restore(); } const big = realYeti() ? 1.12 : 1; c.drawImage(yetiPic(), -85 * big, -178 * big, 170 * big, 180 * big); if (!realYeti()) { c.save(); c.translate(-10, -86); c.rotate(y.hold ? -1.1 : -Math.sin(y.ph * 2) * .4 + .1); c.drawImage(yetiArm(), -8, -20, 90, 40); c.restore(); } c.restore(); }

/* ---------- avalanche ---------- */
function lavStep(M) {
  const last = Math.min(M.run[0].x, M.run[1].x); M.lavV = mix(M.lavV, clamp(8.2 + (last - M.lav - Math.max(90, 380 - M.t * .4)) * .016, 5, 14), .08); M.lav += M.lavV; if (M.lav > M.hill.fin + 120) M.lav = M.hill.fin + 120; if (M.t % 7 === 0) { quake(clamp(5 - (last - M.lav) / 130, 0, 5)); if (M.t % 14 === 0) Snd.noise(.3, .13, 300, 120); }
  if (Loop.tick % 3 === 0 && M.sx(M.lav) > -120) puff(M.sx(M.lav + 70), M.sy(M.hy(M.lav + 70)) - rnd(0, 90), 2, 'rgba(255,244,232,.8)', 4);
  if (!M.over) for (const r of M.run) if (!r.fin && r.x < M.lav + 40) { r.x = Math.max(r.x, M.lav + 10); if (!r.wreck) { r.crash('ÇIĞ YUTTU!'); r.br = 40; } r.x += 30; r.vx = Math.max(r.vx, M.lavV + 6); r.vy = -7; r.ground = false; r.y -= 4; }
}
function lavDraw(M, c) { const x = M.sx(M.lav); if (x < -200) return; const y = M.sy(M.hy(M.lav)) + 60, w = Math.sin(M.t * .3) * 7; if (x > 150) { c.fillStyle = '#f6e6dc'; c.fillRect(-30, y - 470, x - 118, 900); } c.drawImage(lavPic(), x - 190 + w, y - 520 + Math.cos(M.t * .23) * 8, 340, 560); }

/* ---------- giant snowballs roll in from behind ---------- */
function bigBallStep(M) {
  if (M.t % 210 === 100 && !M.over) { const lead = Math.max(M.run[0].x, M.run[1].x), last = Math.min(M.run[0].x, M.run[1].x); if (lead < M.hill.fin - 600) { M.big.push({ x: Math.max(20, Math.min(last - 420, lead - 560)), y: 0, r: 46, a: 0, v: 15, hit: {} }); shout('ARKANA BAK!', M.vw / 2, 200, 34, '#ffd23e', 60); Snd.noise(.8, .3, 200, 90); } }
  for (const b of M.big) { b.v = mix(b.v, 13.5, .01); b.x += b.v; b.r = Math.min(64, b.r + .06); b.a += b.v / b.r; b.y = M.hy(b.x) - b.r + 6; if (M.t % 5 === 0) quake(2.5);
    M.run.forEach((r, i) => { if (!b.hit[i] && !r.fin && hyp(r.x - b.x, r.y - 24 - b.y) < b.r + 20) { b.hit[i] = 1; r.air(); r.vx = b.v * .9; r.vy = -9.5; r.va = -.28; r.thrown = 1; r.boost = 0; Snd.slam(); freeze(4); quake(13); shout(pick(['STRAYK!', 'GÜÜÜM!']), M.sx(r.x), M.sy(r.y) - 80, 40, '#ff9d3c'); } }); }
  M.big = M.big.filter((b) => M.sx(b.x) < M.vw + 200);
}
function bigBallDraw(M, c) { for (const b of M.big) { c.save(); c.translate(M.sx(b.x), M.sy(b.y)); c.rotate(b.a); c.drawImage(ballPic(), -b.r, -b.r, b.r * 2, b.r * 2); c.restore(); } if (M.big.length && M.sx(M.big[0].x) < -50) text(c, '!', 36, 300, 60 + Math.sin(M.t * .5) * 8, '#ff5a3c'); }
