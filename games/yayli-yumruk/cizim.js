/* Drawing: the pictures cut to fit, springs cut in slices along a curve, boxers, words, darkness. */
const COL = { kirmizi: '#e02a2a', mavi: '#2f78e0' };
/* the box: the back rim is drawn behind the head, the front over it. The picture has its crank on the left, the wooden body is 113 wide, its middle 14 right of the picture's middle */
const BOX = { w: 143, h: 118.6, lip: 13.5, off: 14.3 }, boxPics = {};
const boxPic = (kit, front) => (boxPics[kit + front] ||= cache(() => { const i = IMG['kutu-' + kit], cutAt = BOX.lip * 2.378, y = front ? BOX.lip : 0, h = front ? BOX.h - BOX.lip : BOX.lip + 1; return stamp(BOX.w, h, (c) => { if (has('kutu-' + kit)) c.drawImage(i, 0, front ? cutAt : 0, i.width, front ? i.height - cutAt : cutAt + 2, 0, 0, BOX.w, h); }); }));
/* the uninvited guest sits in a bale of hay */
const hay = cache(() => stamp(142, 132, (c) => has('saman') && c.drawImage(IMG.saman, 0, 0, 142, 132)));
/* the spring picture: 8 even turns out of the middle of it. A worn spring glows red */
const TURNS = 8, HEAT = [null, '#ffcf8a', '#ff9a5a', '#ff5a40'], springs = HEAT.map((t) => cache(() => stamp(60, 128, (c) => { const i = IMG.yay; if (!has('yay')) return; c.drawImage(i, 0, 90, 154, 330, 0, 0, 60, 128); if (t) { c.globalCompositeOperation = 'multiply'; c.fillStyle = t; c.fillRect(0, 0, 60, 128); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .1; c.fillRect(0, 0, 60, 128); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 90, 154, 330, 0, 0, 60, 128); } })));
/* a spring along the curve a, control, b. It always has the same number of turns, so it stretches like a real one. The picture is cut in pieces of a few turns and each piece is laid on its part of the curve; a nearly straight spring needs only long pieces */
function coil(c, img, x0, y0, cx, cy, x1, y1, w, turns) {
  const ux = cx - x0, uy = cy - y0, vx = x1 - cx, vy = y1 - cy, a = hyp(ux, uy), b = hyp(vx, vy), bend = Math.abs(ux * vy - uy * vx) / (a * b + 1), back = ux * vx + uy * vy < 0, per = bend < .16 && !back ? 8 : bend < .5 && !back ? 4 : 2, n = Math.max(1, Math.round(turns / per)), sh = img.height * per / TURNS;
  let px = x0, py = y0; for (let i = 1; i <= n; i++) { const t = i / n, q = 1 - t, x = q * q * x0 + 2 * q * t * cx + t * t * x1, y = q * q * y0 + 2 * q * t * cy + t * t * y1, dx = x - px, dy = y - py, l = hyp(dx, dy); if (l > .5) { c.save(); c.transform(-dy / l, dx / l, -dx / l, -dy / l, x, y); c.drawImage(img, 0, img.height - sh, img.width, sh, -w / 2, -.5, w, l + 1.5); c.restore(); } px = x; py = y; }
}

/* ---------- gloves: everything looks right, hit point in the middle, the spring holds it at the left end ----------
   [picture, width, turn in quarter circles, mirrored, how far the picture sits behind the hit point, where the spring ends (part of the width)] */
const GLOVE = {
  klasik: ['', 112, 0, 0, 10, .47], terlik: ['terlik', 150, 0, 0, 14, .42], ordek: ['ordek', 88, 0, 1, 0, .38], simit: ['simit', 90, 0, 0, 0, .44], karpuz: ['toplar', 82, 0, 0, 0, .46], yastik: ['osuruk-yastigi', 118, 0, 1, 6, .4], kaz: ['kaz', 140, 0, 0, 14, .34], koyun: ['koyun', 124, 0, 0, 6, .4], pati: ['ayi-pati', 168, 0, 1, 32, .47], altin: ['eldiven-kirmizi', 112, 0, 0, 10, .47],
  balik: ['balik', 146, 0, 0, 14, .44], cekic: ['cekic', 136, 1, 0, 34, .47], kulah: ['kulah', 150, 1, 0, 34, .47], 'kulah-bos': ['kulah-bos', 99, 1, 0, 52, .47]
};
const glovePics = {}, glovePic = (k, kit) => (glovePics[k + (k === 'klasik' ? kit : '')] ||= cache(() => {
  const [name, w, quarter, flip] = GLOVE[k], n = name || 'eldiven-' + kit, i = IMG[n], ok = has(n), sx = k === 'karpuz' ? 172 : 0, iw = k === 'karpuz' ? 84 : ok ? i.width : 2, ih = ok ? i.height : 2, h = quarter ? w * iw / ih : w * ih / iw;
  return stamp(w, h, (c) => { if (!ok) return; const pose = () => { c.save(); c.translate(w / 2, h / 2); if (quarter) c.rotate(PI / 2); if (flip) c.scale(-1, 1); const a = quarter ? h : w, b = quarter ? w : h; c.drawImage(i, sx, 0, iw, ih, -a / 2, -b / 2, a, b); c.restore(); }; pose(); if (k === 'terlik' || k === 'pati') { c.globalCompositeOperation = 'color-dodge'; c.fillStyle = k === 'pati' ? '#4a4440' : '#6a5a50'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; pose(); } if (k === 'altin') { c.globalCompositeOperation = 'color'; c.fillStyle = '#ffb400'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'color-dodge'; c.fillStyle = '#6b5a10'; c.fillRect(w * .2, 0, w, h); c.globalCompositeOperation = 'destination-in'; pose(); } });
}));

/* heads turn red as their spring gets loose */
const hurt = {}; function headOf(b) {
  const n = b.dmg > .72 ? 2 : b.dmg > .4 ? 1 : 0, k = b.kim + Math.round(b.hh) + n; return (hurt[k] ||= n ? cache(() => { const p = b.pic(); return stamp(p.w, p.h, (c) => { c.drawImage(p, 0, 0, p.w, p.h); c.globalCompositeOperation = 'source-atop'; const g = c.createRadialGradient(p.w * .56, p.h * .6, p.h * .05, p.w * .56, p.h * .6, p.h * .55); g.addColorStop(0, `rgba(255,20,10,${n * .2})`); g.addColorStop(1, `rgba(255,30,10,${n * .06})`); c.fillStyle = g; c.fillRect(0, 0, p.w, p.h); }); }) : b.pic)();
}
const splat = cache(() => stamp(170, 180, (c) => has('dondurma-lekesi') && c.drawImage(IMG['dondurma-lekesi'], 0, 0, 170, 180))), duck = cache(() => stamp(30, 28.6, (c) => has('ordek') && c.drawImage(IMG.ordek, 0, 0, 30, 28.6)));
function drawHead(c, b, x, y, a, z = 1) {
  const p = headOf(b), tuck = b.off || b.fly ? 0 : clamp((14 - b.L) / 60, 0, 1), kx = 1 - tuck * Math.max(.1, Math.min(.3, 1 - 118 / b.hw)), ky = 1 - tuck * .16;
  c.save(); c.translate(x, y + b.hh * .5 * (1 - ky)); if (b.sq) { c.rotate(b.sa); c.scale(1 + b.sq, 1 - b.sq * .8); c.rotate(-b.sa); } c.rotate(a); c.scale(b.dir * z * kx, z * ky); c.drawImage(p, -p.w / 2, -b.hh * .52, p.w, p.h);
  if (b.cream) { const s = b.hh / 175 * (.32 + b.cream * .22); c.drawImage(splat(), 14 - 85 * s, -92 * s, 170 * s, 180 * s); } c.restore();
}

/* ---------- ring ---------- */
/* some rounds change the floor or the light. That is painted into the still backdrop once, so it costs nothing later */
let look = ''; const LOOK = {
  floor(c) { c.beginPath(); c.moveTo(192, 391); c.lineTo(768, 391); c.lineTo(932, 471); c.lineTo(28, 471); c.fill(); },
  ice(c) { c.fillStyle = 'rgba(190,236,255,.55)'; LOOK.floor(c); c.fillStyle = 'rgba(255,255,255,.35)'; for (const [x, y, w] of [[260, 410, 90], [560, 402, 60], [420, 440, 150], [700, 448, 90], [130, 455, 80]]) { c.beginPath(); c.ellipse(x, y, w, 3, 0, 0, TAU); c.fill(); } },
  rubber(c) { c.globalCompositeOperation = 'color'; c.globalAlpha = .75; c.fillStyle = '#ff5f9e'; LOOK.floor(c); c.globalCompositeOperation = 'soft-light'; c.fillStyle = '#ffb3dc'; LOOK.floor(c); },
  moon(c) { c.globalCompositeOperation = 'color'; c.globalAlpha = .75; c.fillStyle = '#5a6cb4'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; let q = 7; for (let i = 0; i < 70; i++) { q = (q * 16807) % 2147483647; const x = q % W, y = (q >> 9) % 380; c.fillStyle = i % 3 ? 'rgba(255,255,255,.55)' : '#fff'; c.beginPath(); c.arc(x, y, i % 5 ? 1.3 : 2.4, 0, TAU); c.fill(); } },
  tek(c) { const g = c.createRadialGradient(W / 2, 330, 150, W / 2, 330, 560); g.addColorStop(0, 'rgba(255,190,80,.16)'); g.addColorStop(.35, 'rgba(10,4,2,.35)'); g.addColorStop(1, 'rgba(10,4,2,.92)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
};
function arena(c) { const i = IMG['a-ring']; if (has('a-ring')) c.drawImage(i, 0, 0, W, H); if (LOOK[look]) { c.save(); LOOK[look](c); c.restore(); } }
function setLook(r) { const k = r.ice ? 'ice' : r.rubber ? 'rubber' : r.moon ? 'moon' : r.id === 'tek' ? 'tek' : ''; if (k !== look) { look = k; bgOld = true; } }
/* hit ropes shake: strips cut once out of the still backdrop, drawn a little higher and lower */
let strips = null, stripsOf = ''; const STRIP = [[206, 28], [288, 22], [366, 30]];
function ropes(c) {
  if (M.rope[0] < 2 && M.rope[1] < 2) return; const k = look + sizeNo; if (stripsOf !== k) { stripsOf = k; strips = [78, 700].map((x) => STRIP.map(([y, h]) => stamp(182, h, (q) => { q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(bgCv, -(x * scale | 0), -(y * scale | 0)); }))); }
  for (const s of [0, 1]) if (M.rope[s] >= 2) for (let n = 0; n < 3; n++) c.drawImage(strips[s][n], s ? 700 : 78, STRIP[n][0] + Math.sin(Loop.tick * 1.7 + n * 2) * Math.min(5, M.rope[s] * .16), 182, STRIP[n][1]);
}

const glow = cache(() => stamp(120, 120, (c) => { const g = c.createRadialGradient(60, 60, 4, 60, 60, 60); g.addColorStop(0, 'rgba(255,190,80,.75)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 120, 120); }));
const crack = cache(() => stamp(420, 340, (c) => { c.translate(210, 170); c.lineCap = 'round'; for (let i = 0; i < 13; i++) { const a = i * TAU / 13 + rnd(-.15, .15), r = rnd(110, 205); let x = Math.cos(a) * 26, y = Math.sin(a) * 26; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); for (let q = 50; q < r; q += 34) { const b = a + rnd(-.14, .14); x = Math.cos(b) * q; y = Math.sin(b) * q * .82; c.lineTo(x, y); } c.stroke(); } c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.5)'; for (const r of [62, 104]) { c.beginPath(); for (let i = 0; i <= 13; i++) { const a = i * TAU / 13, q = r * rnd(.85, 1.15); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * .82); } c.stroke(); } }));

const dot = [['#fff', 5], ['#ffd23e', 5], ['#fff', 10], ['#ffd23e', 10]].map(([k, q]) => cache(() => stamp(24, 24, (c) => { c.fillStyle = k; c.beginPath(); c.arc(12, 12, q, 0, TAU); c.fill(); }))), shadowPic = cache(() => stamp(160, 26, (c) => { c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(80, 13, 78, 11, 0, 0, TAU); c.fill(); }));
function aimDots(c, b) { const [mx, my] = b.muzzle(), p = b.path(clamp(b.ch / FULL, 0, 1), b.aim), full = b.ch >= FULL; for (let i = 3; i < 10; i++) { const t = i / 9, q = 1 - t; c.globalAlpha = .3 + t * .6; c.drawImage(dot[(full ? 1 : 0) + (i === 9 ? 2 : 0)](), mx + 2 * t * q * p[0] + t * t * p[2] - 12, my + 2 * t * q * p[1] + t * t * p[3] - 12, 24, 24); } c.globalAlpha = 1; }
function drawGlove(c, b, g) {
  const [mx, my] = b.muzzle(g.i), out = g.st === 1 || g.st === 2; let k = M.rule.glove || b.glove; if (k === 'kulah' && g.used) k = 'kulah-bos'; const G = GLOVE[k], p = glovePic(k, b.kit)(), limp = g.limp || 0, s = (M.rule.gr && !M.rule.glove ? M.rule.gr : 1) * (g.st === 1 ? 1.12 + g.pow * .18 : 1) * (1 - limp * .22);
  let a = g.a; if (k === 'cekic' && g.st !== 3) a = g.st ? Math.atan2(g.y - my, g.x - mx) : -PI / 2 + b.dir * .5;
  const wx = Math.cos(a), wy = Math.sin(a), tail = G[4] + p.w * G[5], ex = g.x - wx * tail * s, ey = g.y - wy * tail * s;
  if (g.st !== 6) { const lift = b.dir * 6, cx = out ? mx + g.cx * (g.st === 1 ? g.s : 1) : (mx + ex) / 2 + lift - g.vy * 1.5, cy = out ? my + g.cy * (g.st === 1 ? g.s : 1) : Math.min(my, ey) - 16 + Math.abs(g.vx) * 1.2; coil(c, springs[0](), mx, my, cx, cy, ex, ey, out ? 27 : 30, g.st ? 16 : 6); }
  put(c, p, g.x - wx * G[4] * s, g.y - wy * G[4] * s, a, s * (g.st === 1 ? 1.08 : 1), wx < 0 && g.st !== 6 ? -s : s);
}
function neckCoil(c, b) { if (b.L < 4) return; const [ax, ay] = b.at(0, BH - 6), [nx, ny] = b.neck(), up = Math.max(6, b.L * .55), lv = b.team === 2 ? 0 : b.dmg > .72 ? 3 : b.dmg > .42 ? 2 : b.dmg > .15 ? 1 : 0; coil(c, springs[lv](), ax, ay, ax + Math.sin(b.t) * up, ay - Math.cos(b.t) * up, nx, ny, 56 + b.dmg * 8, 8); }
const belt = cache(() => stamp(150, 56, (c) => has('kemer') && c.drawImage(IMG.kemer, 0, 0, 150, 56)));
function drawBoks(c, b) {
  const t = Math.abs(b.t) < .007 ? 0 : b.t, sx = b.held ? 1.04 + Math.sin(M.t * 1.6) * .012 * Math.min(1, b.ch / 30) : 1, sy = b.held ? .95 : 1, g = b.team === 2;
  const box = (front) => { c.save(); c.translate(b.x, FL - b.y); if (t) c.rotate(t); if (g) { if (front) c.drawImage(hay(), -71, -124, 142, 132); } else { c.scale(b.dir * sx, sy); const p = boxPic(b.kit, front)(); c.drawImage(p, -BOX.w / 2 - BOX.off, front ? BOX.lip - BOX.h : -BOX.h, p.w, p.h); } if (front && b.joy && M.over) { const k = Math.min(1, (230 - M.wait) / 60), z = k < .7 ? 0 : k < .85 ? 1.35 : 1; if (z) c.drawImage(belt(), -75 * z, -BH * .55 - 28 * z, 150 * z, 56 * z); } c.restore(); };
  box(0); neckCoil(c, b); if (!b.off && !b.fly) drawHead(c, b, b.hx + (b.held && b.ch > 30 ? rnd(-2.5, 2.5) : 0), b.hy, b.tip()); box(1);
}
function eyes(c, x, y, d, blink) { for (const e of [-6, 22]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + d * e, y - 4, 12, blink ? 2 : 15, 0, 0, TAU); c.fill(); if (blink) continue; c.fillStyle = '#111'; c.beginPath(); c.arc(x + d * (e + 4), y - 2, 5.5, 0, TAU); c.fill(); } }

/* ---------- words: one place for each side and one in the middle, always behind the heads ---------- */
const SAY = [null, null, null];
/* slot 0, 1: near the player of that team. 2: middle. A weaker word never pushes a stronger fresh one away */
function say(slot, s, size, col, life = 46, prio = 1) {
  const o = SAY[slot]; if (!M || o && o.t < 30 && o.prio > prio) return; if (slot === 2) SAY[0] = SAY[1] = null; else if (SAY[2] && SAY[2].t < 60) return;
  const img = textStamp(s, size, col), half = img.w / 2 + 8, me = slot < 2 ? M.men[slot].hx : W / 2; let best = null, room = -1e9, free = false;
  // the first place that is free of heads and other words, or else the emptiest one
  for (const [x0, y] of prio > 4 ? [[W / 2, 503]] : slot === 2 ? [[W / 2, 122], [250, 122], [710, 122], [W / 2, 250]] : [[me, 98], [me - 150, 98], [me + 150, 98], [slot ? 830 : 130, 98], [slot ? 130 : 830, 98]]) { const x = clamp(x0, half, W - half); let q = 1e9;
    for (const b of M.men) { const h = b.off || b, hx = b.off ? h.x : b.hx, hy = b.off ? h.y : b.hy; q = Math.min(q, hyp(Math.max(0, Math.abs(hx - x) - half), Math.max(0, Math.abs(hy - y) - size * .7)) - b.hh * .46); } for (const w of SAY) if (w && w !== o) q = Math.min(q, Math.abs(w.x - x) - half - w.img.w / 2); if (q > 0) { best = [x, y]; free = true; break; } if (q > room) { room = q; best = [x, y]; } }
  if (!free && room < -12 && prio < 3) return; // no room: a small word stays away
  SAY[slot] = { img, x: best[0], y: best[1], t: 0, m: life, prio };
}
word = (s, x, y, size, col, life) => say(2, s, size, col, life, 6);
function stepSay() { for (let i = 0; i < 3; i++) if (SAY[i] && ++SAY[i].t > SAY[i].m) SAY[i] = null; }
function drawSay(c) { for (const w of SAY) if (w) { const k = w.t < 7 ? .5 + w.t / 10 + (w.t < 5 ? .15 : 0) : 1, o = w.t > w.m - 8 ? (w.m - w.t) / 8 : 1; if (o < 1) c.globalAlpha = Math.max(0, o); c.drawImage(w.img, w.x - w.img.w * k / 2, w.y - w.img.h * k / 2, w.img.w * k, w.img.h * k); c.globalAlpha = 1; } }

/* ---------- first round only: a key beside the player goes down and up, and a glove jumps out of it ---------- */
const keyPics = [0, 1].map((dn) => ['W', '↑'].map((k) => cache(() => stamp(64, 70, (c) => { const y = dn ? 12 : 0; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.roundRect(3, 14, 58, 54, 13); c.fill(); c.fillStyle = '#a9927c'; c.beginPath(); c.roundRect(3, 10 + y / 2, 58, 54 - y / 2, 13); c.fill(); c.fillStyle = '#fff6ea'; c.beginPath(); c.roundRect(3, 2 + y, 58, 48, 13); c.fill(); text(c, k, 32, 27 + y, k === 'W' ? 32 : 42, '#3a1c0c', 'center', null); }))));
function keyHint(c, b) {
  const own = b.held, T = M.t % 130, dn = own || (b.home && T > 25 && T < 85), k = own ? clamp(b.ch / FULL, 0, 1) : clamp((T - 25) / 55, 0, 1), x = clamp(b.x - b.dir * 128, 40, W - 40), y = FL - 40; c.drawImage(keyPics[dn ? 1 : 0][b.team](), x - 32, y - 35, 64, 70);
  if (dn) { c.lineWidth = 7; c.strokeStyle = k >= 1 ? '#ffd23e' : '#fff'; c.beginPath(); c.arc(x, y - 58, 15, -PI / 2, -PI / 2 + TAU * k); c.stroke(); } else if (!own && b.home && T >= 85 && T < 112) { const q = Math.min(1, (T - 85) / 7), p = glovePic('klasik', b.kit)(); put(c, p, x + b.dir * 34 * q, y - 58, b.dir > 0 ? 0 : PI, .5, b.dir > 0 ? .5 : -.5); }
}

function draw(c) {
  const m = M; if (!m || !m.men.length) return; const r = m.rule, dark = r.dark && m.t > INTRO + 6 && !m.wait && Loop.freeze < 1 && !(m.lit > Loop.tick);
  if (r.dark) { if (Loop.freeze > 0) m.lit = Loop.tick + 12; }
  if (dark) { // only eyes, gloves and sparks can be seen: cheap and spooky
    Banner.t = 999; c.fillStyle = '#0a0508'; c.fillRect(-30, -30, W + 60, H + 60); drawSay(c); for (const b of m.men) { if (b.off) continue; eyes(c, b.hx, b.hy, b.dir, (Loop.tick + b.team * 50) % 150 < 6); c.fillStyle = COL[b.kit]; c.globalAlpha = .6; c.fillRect(b.x - 50, FL - 6, 100, 5); c.globalAlpha = 1; for (const g of b.g) { if (g.st) c.drawImage(glow(), g.x - 60, g.y - 60, 120, 120); put(c, glovePic(b.glove, b.kit)(), g.x, g.y, g.a, 1, Math.cos(g.a) < 0 ? -1 : 1); } if (b.held && b.ch > 5) aimDots(c, b); }
  } else {
    ropes(c); if (!m.idle) { drawSay(c); Banner.draw(c, 168); } for (const b of m.men) { const q = 86 - Math.min(40, b.y * .2); c.drawImage(shadowPic(), b.x - q, FL - 12, q * 2, 26); }
    const men = m.men.length > 2 ? [m.men[2], m.men[0], m.men[1]] : m.men; for (const b of men) drawBoks(c, b);
    for (const b of m.men) { if (b.fly) drawHead(c, b, b.hx, b.hy, b.dir * TAU * (b.fly.t / b.fly.n)); if (m.t > INTRO) for (const g of b.g) drawGlove(c, b, g); if (b.held && b.ch > 5) aimDots(c, b); if (b.off && !b.off.glass) drawHead(c, b, b.off.x, b.off.y, b.off.a); if (b.stun > 5 && !b.off) for (let i = 0; i < 3; i++) { const a = Loop.tick * .16 + i * TAU / 3, d = Math.sin(a) < 0 ? 1 : -1; c.save(); c.translate(b.hx + Math.cos(a) * b.r * .95, b.hy - b.hh * .52 + Math.sin(a) * 11); c.scale(d, 1); c.drawImage(duck(), -15, -14, 30, 28.6); c.restore(); } if (m.round === 1 && m.humans > b.team && b.good < 2 && m.t > INTRO + 20 && !m.wait) keyHint(c, b); }
  }
  for (const b of m.men) if (b.off && b.off.glass) { const o = b.off; drawHead(c, b, o.x, o.y, o.a, 1 + o.z * 1.5); if (o.t > 33) c.drawImage(crack(), o.gx - 230, 60, 420, 340); }
  drawFx(c); if (!m.idle) Bar.draw(c, m.teams, m.sc);
}
