/* Drawing: the table, hands that swell (one stamp for each step), kids, things in the hand, darkness. */
const PICS = ['a-sinif', 'sandalye-tahta', 'terlik', 'simit', 'cay', 'telefon', 'balik', 'cekic', 'eldiven-kirmizi', 'ayi-pati', 'ordek', 'bal-kupu', 'ari', 'dondurma-lekesi', 'kedi', 'kulah', 'penguen-sisman', 'trambolin', 'kaz', 'koyun', 'o-samet'];
/* a real picture in one other colour, painted once */
const tinted = (name, w, h, col, op = 'color') => cache(() => stamp(w, h, (c) => { const i = IMG[name]; c.drawImage(i, 0, 0, w, h); c.globalCompositeOperation = op; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0, w, h); }));
/* held things: gx, gy = where the hand grips, reach = how much further it hits, rot = turned against the arm */
const tool = (name, w, h, gx, reach, o = {}) => ({ pic: pic(name, w, h), w, h, gx, gy: .5, reach, rot: 0, ...o });
const TOOLS = {
  simit: tool('simit', 142, 142, .08, 66, { snd() { tone(300, 220, .08, 'triangle', .2); } }), kulah: tool('kulah', 108, 206, .5, 96, { gy: .9, rot: PI / 2, snd() { SES.splat(); } }), ordek: { ...tool('ordek', 132, 126, .06, 62, { snd() { SES.squeak(); } }), pic: cache(() => stamp(132, 126, (c) => { c.scale(-1, 1); c.drawImage(IMG.ordek, -132, 0, 132, 126); })) },
  eldiven: tool('eldiven-kirmizi', 142, 90, .52, 12, { glove: 1 }), kaz: tool('kaz', 216, 168, .2, 84, { snd() { SES.quack(); } }), koyun: tool('koyun', 208, 156, .06, 84, { snd() { for (let i = 0; i < 5; i++) tone(i % 2 ? 420 : 470, i % 2 ? 470 : 410, .06, 'sawtooth', .09, i * .055); } }), altin: { ...tool('eldiven-kirmizi', 142, 90, .52, 12, { glove: 1, snd() { tone(1560, 1540, .4, 'sine', .1); } }), pic: cache(() => stamp(142, 90, (c) => { const i = IMG['eldiven-kirmizi']; c.drawImage(i, 0, 0, 142, 90); c.globalCompositeOperation = 'color'; c.fillStyle = '#ffb400'; c.fillRect(36, 0, 106, 90); c.globalCompositeOperation = 'soft-light'; c.fillStyle = '#fff2c0'; c.fillRect(36, 0, 106, 90); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(150,72,0,.6)'; c.fillRect(36, 0, 106, 90); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0, 142, 90); })) },
  balik: tool('balik', 176, 119, .1, 62), terlik: tool('terlik', 188, 83, .12, 74), cekic: tool('cekic', 168, 190, .5, 92, { gy: .92, rot: PI / 2 })
};
const toolOf = (p) => (M.rule.free || M.rule.hand ? null : TOOLS[M.rule.tool || p.tool] || null);
const PROP = {}; for (const [n, w, h] of [['trambolin', 250, 110], ['bal-kupu', 0, 0], ['ordek', 92, 88], ['kedi', 210, 129], ['ari', 76, 74], ['kulah', 58, 111], ['penguen-sisman', 158, 117]]) PROP[n] = pic(n, w || 78, h || 92, null, 1);
const THINGS = [{ n: 'cay', x: 62, b: 512, w: 74, h: 64 }, { n: 'simit', x: 898, b: 516, w: 70, h: 70 }, { n: 'telefon', x: 140, b: 526, w: 36, h: 56 }].map((q) => ({ ...q, pic: pic(q.n, q.w, q.h, null, 1) }));

/* ---------- quick turning ----------
   Turned pictures are the slow part on a weak PC. There (sharpness under .9) a picture that hardly moves is turned once, kept, and then copied straight. bx, by: the joint inside the picture */
let QX = 0, QY = 0, zoomed = false, kept = []; const last = []; // where the shaking stage is now, whether something is drawn with a zoom, all kept pictures
function turned(c, p, bx, by, x, y, a, f, kx, ky, slot) {
  if (scale < .9 && !zoomed) {
    const calm = Math.abs(a - last[slot]) < .035, q = Math.round(a / .03), u = Math.round(kx * 20), v = Math.round(ky * 20), key = (((q + 400) * 128 + u) * 128 + v) * 2 + (f > 0 ? 1 : 0), m = p.kept ||= new Map(); let r = m.get(key); last[slot] = a;
    if (typeof r !== 'object') { r = (r || 0) + 1; if (r < 4 || !calm) { m.set(key, r); r = null; } } // worth keeping from the fourth time on
    if (r > 3) { if (kept.length > 260) { for (const o of kept) o.clear(); kept = []; } kept.push(m); const A = q * .03, C = Math.cos(A), S = Math.sin(A), xs = [], ys = []; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = (i * p.w - bx) * u / 20, Y = (j * p.h - by) * f * v / 20; xs.push(X * C - Y * S); ys.push(X * S + Y * C); } const x0 = Math.min(...xs) - 1, y0 = Math.min(...ys) - 1; r = stamp(Math.max(...xs) - x0 + 1, Math.max(...ys) - y0 + 1, (b) => { b.translate(-x0, -y0); b.rotate(A); b.scale(u / 20, f * v / 20); b.drawImage(p, -bx, -by, p.w, p.h); }); r.ox = x0 * scale; r.oy = y0 * scale; m.set(key, r); }
    if (r) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(r, Math.round(scale * x + QX + r.ox), Math.round(scale * y + QY + r.oy)); c.setTransform(scale, 0, 0, scale, QX, QY); return; }
  }
  c.save(); c.translate(x, y); c.rotate(a); c.scale(kx, f * ky);
  if (p.wr) { const n = p.width / p.w, w = p.wr, th = p.th; c.drawImage(p, 0, (p.height - th * n) / 2, (w + 2) * n, th * n, -bx, -th / 2, w + 2, th); c.drawImage(p, w * n, 0, p.width - w * n, p.height, w - bx, -by, p.w - w, p.h); } // the thin arm and the big hand apart: less empty picture to paint
  else c.drawImage(p, -bx, -by, p.w, p.h); c.restore();
}
/* the same for pictures that are mirrored left to right: that is mirrored top to bottom plus half a turn */
const body = (c, p, bx, by, x, y, a, d, kx, ky, slot) => turned(c, p, bx, by, x, y, d > 0 ? a : a + PI, d, kx, ky, slot);

/* ---------- hands ----------
   The forearm picture is cut in thin slices and every slice gets its own size, so the hand swells like a balloon while the arm stays thin. */
const ARM = { el: { sx: 0, sw: 126, sh: 64, ex: 14, wx: 70, cx: 92, ax: 31, k: 1.35 }, pati: { sx: 0, sw: 520, sh: 232, ex: 60, wx: 300, cx: 420, ax: 116, k: .4 } };
const STEPS = 7, stepOf = (p) => clamp(Math.round(p.sis * STEPS), 0, STEPS), foreBox = {};
/* skin a bit lighter, so that hands stand out from the wood */
const lighter = (p, w, h) => stamp(w, h, (c) => { for (let q = 0; q < 3; q++) c.drawImage(p, 0, 0, w, h); c.globalCompositeOperation = 'soft-light'; c.fillStyle = '#f5cfae'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(110,44,22,.34)'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(p, 0, 0, w, h); });
const ups = {}, upPic = (p) => (ups[p.kim] ||= cache(() => { const u = p.pic().up; return lighter(u, u.w, u.h); }))();
function forePic(p) {
  const n = stepOf(p), bear = M.rule.hand === 'pati', key = (bear ? 'pati' : p.kim) + n + (M.rule.size || 1); return (foreBox[key] ||= cache(() => {
    const A = bear ? ARM.pati : ARM.el, S = handS(n / STEPS) / (bear ? 1.25 : 1), i = IMG[bear ? 'ayi-pati' : 'o-' + p.kim], sy = bear ? 0 : KISI[p.kim].h * 2 + 4, m = (x) => { const t = clamp((x - A.wx + 12 / A.k) / (30 / A.k), 0, 1); return mix(1 + Math.max(0, S - 1.3) * .22, S, t * t * (3 - 2 * t)); }, stepX = bear ? 4 : 1, X = [0]; for (let x = 0; x < A.sw; x += stepX) X.push(X[X.length - 1] + m(x) * A.k * stepX);
    const H = A.sh * A.k * S + 12, w = X[X.length - 1] + 4, base = stamp(w, H, (c) => { if (!i || !i.width) return; for (let q = 0, x = 0; x < A.sw; x += stepX, q++) { const v = m(x) * A.k, d = Math.min(stepX + .6, A.sw - x); c.drawImage(i, bear ? i.width - x - d : x, sy, d, A.sh, X[q], H / 2 - A.ax * v, d * v, A.sh * v); } });
    // small pictures get soft edges when they grow: laying the picture over itself makes them firm, a dark rim lifts the hand off the table
    const dark = stamp(w, H, (c) => { c.drawImage(base, 0, 0, w, H); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#3a0f06'; c.fillRect(0, 0, w, H); }), light = bear ? base : lighter(base, w, H), firm = stamp(w, H, (c) => { c.globalAlpha = .55; for (let q = 0; q < 8; q++) c.drawImage(dark, Math.cos(q * PI / 4) * 2.6, Math.sin(q * PI / 4) * 2.6 + 1, w, H); c.globalAlpha = 1; c.drawImage(light, 0, 0, w, H); c.drawImage(light, 0, 0, w, H); });
    // redder with every step, a little shine like a balloon
    const out = n ? stamp(w, H, (c) => { c.drawImage(firm, 0, 0, w, H); const a = X[Math.round(A.cx / stepX)], r = 34 * S * 1.35; c.globalCompositeOperation = 'source-atop'; const g = c.createRadialGradient(a, H / 2, 4, a, H / 2, r * 1.7); g.addColorStop(0, `rgba(240,30,18,${.17 + n * .068})`); g.addColorStop(.6, `rgba(225,20,20,${.13 + n * .055})`); g.addColorStop(1, 'rgba(210,20,10,0)'); c.fillStyle = g; c.fillRect(0, 0, w, H); if (n > 2) { const s = c.createRadialGradient(a - r * .1, H / 2 - r * .32, 1, a - r * .1, H / 2 - r * .3, r * .42); s.addColorStop(0, `rgba(255,235,220,${.12 + n * .05})`); s.addColorStop(1, 'rgba(255,220,200,0)'); c.fillStyle = s; c.fillRect(0, 0, w, H); } }) : firm;
    out.ex = X[Math.round(A.ex / stepX)]; out.cx = X[Math.round(A.cx / stepX)]; out.k = handS(n / STEPS); out.wr = X[Math.round((A.wx - 14 / A.k * 1.35) / stepX)]; out.th = Math.min(H, (bear ? 200 : 34) * A.k * (1 + Math.max(0, S - 1.3) * .22) + 10); return out; }))();
}
const handIcon = () => stamp(64, 60, (b) => b.drawImage(IMG['o-samet'], 66, KISI.samet.h * 2 + 4, 60, 64, 2, 0, 58, 60));
/* the arm on the near side: shoulder, elbow, swollen hand, and what it holds */
function heroArm(c, p) {
  const f = forePic(p), q = 1.35, [sx, sy] = p.at(-10, 37), A = 27 * p.s * q, k = clamp(handS(p.gs) / f.k, .8, 1.25), dx = p.hx - sx, dy = p.hy - sy, D = hyp(dx, dy) || 1; let B = (f.cx - f.ex) * k, e = 1; if (D > A + B - 1) e = D / (A + B - 1); const a = A * e, b = B * e, t = Math.atan2(dy, dx), w = Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1)), lowA = Math.sin(t + w) > Math.sin(t - w) ? t + w : t - w, x = sx + Math.cos(lowA) * a, y = Math.min(p.fly ? 999 : HY - 6, sy + Math.sin(lowA) * a), g = Math.atan2(p.hy - y, p.hx - x), up = upPic(p), d = p.dir;
  c.save(); c.translate(sx, sy); c.rotate(Math.atan2(y - sy, x - sx)); c.scale(1, d); const L = hyp(x - sx, y - sy); c.drawImage(up, -16, -14 * q, L + 34, 28 * q + 4); c.restore();
  const T = p.slapper || M.rule.free ? toolOf(p) : null, z = hyp(p.hx - x, p.hy - y) / Math.max(1, f.cx - f.ex); c.save(); c.translate(x, y); c.rotate(g); c.scale(1, d);
  const fy = k * (1 + p.flat * .9), fx = z * (1 - p.flat * .35); if (T && !T.glove) { c.save(); c.translate(p.hx === x ? 0 : D ? hyp(p.hx - x, p.hy - y) : 0, 0); toolAt(c, T, p); c.restore(); }
  c.restore(); turned(c, f, f.ex, f.h / 2, x, y, g, d, fx, fy, p.team);
  if (T && T.glove) { c.save(); c.translate(p.hx, p.hy); c.rotate(g); c.scale(1, d); toolAt(c, T, p); c.restore(); }
}
function toolAt(c, T, p) { const k = T.glove ? .8 + .32 * handS(p.gs) / BIG0 : 1 + clamp(p.gs, 0, 1) * .3; c.scale(k, k * (1 + p.flat * .6)); if (T.rot) c.rotate(T.rot); const s = p.mode === 'raise' ? Math.sin(Loop.tick * .8) * .06 * p.ch : 0; if (s) c.rotate(s); c.drawImage(T.pic(), -T.w * T.gx, -T.h * T.gy, T.w, T.h); }

/* ---------- kids ---------- */
const redHead = {};
function headOf(p) { const lv = p.sis > .75 || p.fly && !p.fly.free ? 2 : p.sis > .45 ? 1 : 0, k = p.kim + lv + p.headS; return lv ? (redHead[k] ||= cache(() => { const h = p.pic().head; return stamp(h.w, h.h, (c) => { c.drawImage(h, 0, 0, h.w, h.h); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 0, h.h); g.addColorStop(0, `rgba(225,20,10,${lv * .17})`); g.addColorStop(1, `rgba(225,20,10,${lv * .08})`); c.fillStyle = g; c.fillRect(0, 0, h.w, h.h); }); }))() : p.pic().head; }
function kid(c, p) {
  const s = p.s, k = p.pic(), fly = p.fly && p.fly.up; 
  if (fly || p.hands[1].y < TY + 8) p.arm(c, 1); if (fly) { p.leg(c, 1); p.leg(c, 0); c.save(); c.translate(p.x, p.y); c.rotate(p.a * .8); c.scale(p.dir, 1); c.drawImage(k.shorts, -31 * s, -10 * s, 62 * s, 62 * s); c.restore(); }
  body(c, k.shirt, 31 * s, 57 * s, p.x, p.y, p.a, p.dir, 1, 1, 2 + p.team);
  const [nx, ny] = p.neck(), h = headOf(p), hw = h.w, hh = h.h; body(c, h, hw / 2, hh * .93, nx, ny, p.a + p.ha, p.dir, 1 - p.sq, 1 + p.sq, 4 + p.team);
  if (p.cream > 0) { c.save(); c.translate(nx, ny); c.rotate(p.a + p.ha); c.scale(p.dir * (1 - p.sq), 1 + p.sq); p.cream--; const q = Math.min(1, p.cream / 30), m = splash(); c.globalAlpha = q; c.drawImage(m, -hw * .3, -hh * .95 + (200 - p.cream) * .12, 128, 135); c.globalAlpha = 1; c.restore(); }
}
const splash = pic('dondurma-lekesi', 128, 135), chair = pic('sandalye-tahta', 152, 205, null, 1), honey = cache(() => stamp(240, 62, (c) => { const g = c.createLinearGradient(0, 0, 0, 62); g.addColorStop(0, '#ffcf52'); g.addColorStop(1, '#d97a08'); c.fillStyle = g; for (const [x, y, r, q] of [[120, 30, 104, 25], [46, 36, 40, 15], [196, 26, 38, 14], [150, 44, 50, 14]]) { c.beginPath(); c.ellipse(x, y, r, q, 0, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(86, 18, 46, 5, -.05, 0, TAU); c.fill(); }));

/* ---------- room and table ---------- */
/* chairs and table keep still, so they are part of the backdrop; the kids are cut off at the edge of the table */
function room(c) { const i = IMG['a-sinif']; if (i && i.width) c.drawImage(i, -30, -34, W + 60, (W + 60) * i.height / i.width); const h = chair(); for (const k of [0, 1]) { c.save(); c.translate(X0[k] - (k ? -34 : 34), SEAT + 96); c.scale(k ? -1 : 1, 1); c.drawImage(h, -h.w / 2, -h.h, h.w, h.h); c.restore(); } c.drawImage(table(), -30, TY, W + 60, 160); }
/* the table top is cut from the wooden floor of the class picture, only lighter */
const table = cache(() => stamp(W + 60, 160, (c) => { const i = IMG['a-sinif'], w = W + 60; if (i && i.width) c.drawImage(i, 330, 560, 780, 250, 0, 0, w, 118); c.globalCompositeOperation = 'soft-light'; c.fillStyle = '#c98a58'; c.fillRect(0, 0, w, 118); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(112,46,14,.4)'; c.fillRect(0, 0, w, 118); c.globalCompositeOperation = 'source-over'; let g = c.createLinearGradient(0, 0, 0, 118); g.addColorStop(0, 'rgba(255,214,150,.4)'); g.addColorStop(.08, 'rgba(255,200,130,.1)'); g.addColorStop(1, 'rgba(60,20,0,.18)'); c.fillStyle = g; c.fillRect(0, 0, w, 118);
  g = c.createLinearGradient(0, 114, 0, 160); g.addColorStop(0, '#d98f4c'); g.addColorStop(.12, '#99501f'); g.addColorStop(.6, '#7c3f18'); g.addColorStop(1, '#3d1a08'); c.fillStyle = g; c.fillRect(0, 114, w, 46); }));
const handShade = cache(() => stamp(200, 34, (c) => { const g = c.createRadialGradient(100, 17, 4, 100, 17, 100); c.scale(1, .17); g.addColorStop(0, 'rgba(40,10,0,.55)'); g.addColorStop(1, 'rgba(40,10,0,0)'); c.translate(0, 83); c.fillStyle = g; c.fillRect(0, -100, 200, 240); }));

/* a key cap in the first round shows what the button does right now */
const capPic = {}; const keyCap = (s) => (capPic[s] ||= cache(() => stamp(66, 66, (c) => { c.fillStyle = '#5b3b28'; c.beginPath(); c.roundRect(3, 8, 60, 56, 13); c.fill(); c.fillStyle = '#fff4e2'; c.beginPath(); c.roundRect(3, 2, 60, 53, 13); c.fill(); text(c, s, 33, 29, 28, '#3a1d0c', 'center', null); })))();
const arrow = cache(() => stamp(40, 44, (c) => { c.fillStyle = '#ffd23e'; c.strokeStyle = '#1b0d06'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(20, 4); c.lineTo(36, 22); c.lineTo(26, 22); c.lineTo(26, 40); c.lineTo(14, 40); c.lineTo(14, 22); c.lineTo(4, 22); c.closePath(); c.stroke(); c.fill(); }));
function hints(c) {
  const m = M; if (!m.hint || m.round > 1 || m.wait || m.idle) return; for (const p of m.men) { if (p.robo) continue; const x = p.team ? 752 : 208, t = m.t % 100, y = 478; let dn, a = 0, show = 1; if (p.slapper) { dn = p.mode === 'hover' ? t > 20 && t < 72 : p.mode === 'raise'; a = dn ? 0 : PI; show = dn || p.mode === 'fall' || (t >= 72 && t < 92); } else { const danger = foe(p).mode === 'fall'; dn = danger || p.mode === 'out' || (t > 40 && t < 54); a = -p.dir * PI / 2; show = dn; }
    c.save(); c.translate(x, y + (dn ? 6 : 0)); c.scale(1, dn ? .9 : 1); c.drawImage(keyCap(p.team ? '↑' : 'W'), -33, -33, 66, 66); c.restore(); if (show) put(c, arrow(), x + p.dir * 58, y - 4 + (p.slapper ? (dn ? -1 : 1) * (t % 12) * .8 : 0), a); }
}
const crack = cache(() => stamp(520, 420, (c) => { c.translate(260, 210); c.lineCap = 'round'; for (let i = 0; i < 15; i++) { const a = i * TAU / 15 + rnd(-.15, .15), r = rnd(150, 255); let x = Math.cos(a) * 20, y = Math.sin(a) * 20; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); for (let q = 50; q < r; q += 34) { const b = a + rnd(-.13, .13); x = Math.cos(b) * q; y = Math.sin(b) * q * .82; c.lineTo(x, y); } c.stroke(); } c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.45)'; for (const r of [70, 130, 190]) { c.beginPath(); for (let i = 0; i <= 15; i++) { const a = i * TAU / 15, q = r * rnd(.85, 1.15); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * .82); } c.stroke(); } }));
const glow = cache(() => stamp(200, 200, (c) => { const g = c.createRadialGradient(100, 100, 6, 100, 100, 100); g.addColorStop(0, 'rgba(255,70,30,.75)'); g.addColorStop(1, 'rgba(255,40,10,0)'); c.fillStyle = g; c.fillRect(0, 0, 200, 200); }));
function eyes(c, p) { const [x, y] = headXY(p), b = (Loop.tick + p.team * 50) % 150 < 6; for (const e of [-8, 26]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + p.dir * e, y - 6, 14, b ? 2 : 17, 0, 0, TAU); c.fill(); if (b) continue; c.fillStyle = '#111'; c.beginPath(); c.arc(x + p.dir * (e + 5), y - 1, 6.5, 0, TAU); c.fill(); } }

function draw(c) {
  const m = M; if (!m || !m.men.length) return; if (scale < .9) c.imageSmoothingEnabled = false; QX = QY = 0; // quicker on a slow PC: what moves fast needs no smooth edges, what rests is kept smooth
  if (shake > .4) { const T = c.getTransform(); QX = T.e; QY = T.f; } const r = m.rule, [a, b] = m.men, dark = r.dark && m.t > 40 && !m.wait && !(m.lit > Loop.tick); if (r.dark && Loop.freeze > 0) m.lit = Loop.tick + 10;
  const low = m.men[m.sl ? 0 : 1], high = foe(low);
  if (dark) { c.fillStyle = '#090406'; c.fillRect(-30, -30, W + 60, H + 60); eyes(c, a); eyes(c, b); for (const p of [low, high]) { const k = .75 + p.sis * 1.3; c.globalAlpha = .45 + p.sis * .5; c.drawImage(glow(), p.hx - 100 * k, p.hy - 100 * k, 200 * k, 200 * k); c.globalAlpha = 1; heroArm(c, p); } }
  else {
    c.save(); c.beginPath(); c.rect(-40, -40, W + 80, TY + 40); c.clip(); for (const p of m.men) if (!p.fly || !p.fly.up) kid(c, p); c.restore(); if (r.under) r.under(m, c);
    for (const p of m.men) if (!p.fly) { const h = clamp(1 - (HY - p.hy) / 330, .15, 1), w = (60 + 60 * handS(p.gs)) * (1.3 - h * .3); c.globalAlpha = h; c.drawImage(handShade(), p.hx - w / 2, HY + 4, w, 26); } c.globalAlpha = 1;
    for (const q of m.things) { if (!q.y && Math.abs(q.a) < .02) { c.drawImage(q.pic(), q.x - q.w / 2, q.b - q.h, q.w, q.h); continue; } c.save(); c.translate(q.x, q.b + q.y - q.h / 2); if (q.a) c.rotate(q.a); c.drawImage(q.pic(), -q.w / 2, -q.h / 2, q.w, q.h); c.restore(); }
    for (const p of [low, high]) if (!p.fly) heroArm(c, p); if (r.draw) r.draw(m, c); for (const p of m.men) if (p.fly && !p.fly.gone) { const f = p.fly, z = f.z; if (f.crack) c.drawImage(crack(), f.crack[0] - 260, f.crack[1] - 210, 520, 420); if (z !== 1) { zoomed = true; c.save(); c.translate(f.bx, f.by - 60); c.scale(z, z); c.translate(-f.bx, 60 - f.by); } if (f.up) kid(c, p); heroArm(c, p); if (z !== 1) c.restore(); zoomed = false; }
  }
  hints(c); drawFx(c);
  for (let i = 0; i < 2; i++) { const s = SAY[i]; if (!s || s.t > s.m) continue; const k = s.t < 7 ? .5 + s.t / 10 + (s.t < 5 ? .2 : 0) : 1, x = s.x; c.globalAlpha = clamp((s.m - s.t) / 9, 0, 1); c.drawImage(s.img, x - s.img.w * k / 2, s.y - s.t * .2 - s.img.h * k / 2, s.img.w * k, s.img.h * k); c.globalAlpha = 1; }
  if (!m.idle) { Bar.draw(c, m.teams, m.sc); Banner.draw(c, 104); } c.imageSmoothingEnabled = true;
}
