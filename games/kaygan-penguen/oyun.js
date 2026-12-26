/* Kaygan Penguen. Two kids shove penguins over the ice at the same time. Hold to aim and choose the strength, let go to launch,
   tap while it slides for a wing dash. When the whistle blows, whoever has more penguins on the fish wins the round. */
const CY = 308, K = .8, GOAL = 3, TEAM = ['#ff7a1f', '#19c4d8'], SWING = .6, START = 306, SLOW = .075, DRAG = .994, FLOOR = 402, KX = [60, W - 60];
let M = null;

/* how hard to push so that a penguin stops after d */
const reach = (v, slip) => { let d = 0; while (v > 0 && d < 3000) { d += v; v = v * DRAG - SLOW * slip; } return d; };
const push = (d, slip = 1) => { let a = 0, b = 26; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (reach(m, slip) < d) a = m; else b = m; } return a; };
const far = (q) => 70 + q * 690;

/* ---------- match and rounds ---------- */
function newMatch(o, idle) {
  M = { ...o, idle, sc: [0, 0], coins: 0, pen: [], obj: [], kids: [], over: 0, round: 0, bag: Bag(RULES) };
  const hats = Object.keys(HATS), own = idle ? hats : Mine.balls; M.hat = [idle ? pick(hats) : Mine.ball || 'yok', o.mode === 'iki' ? pick(own) : o.boss ? (HATS.tac ? 'tac' : 'peruk') : o.mode === 'turnuva' ? hats[((next.i || 0) * 3) % hats.length] : pick(hats)];
  M.kids = o.teams.map((t, k) => new Kukla({ team: k, kim: t.kim[0], kit: t.kit, s: .98, x: KX[k], y: FLOOR - LEG * .98, dir: k ? -1 : 1, ground: true })); FX.length = WORDS.length = 0; newRound(true);
}
function newRound(first) {
  const r = M.rule = M.bag(first ? M.rule0 || 'normal' : 0); M.round++; M.t = 0; M.left = 960; M.ph = 'play'; M.pt = 0; M.pen = []; M.obj = []; M.holes = []; M.wind = 0; M.shiver = 0; M.gold = 0; M.lead = -1; M.n = [0, 0]; M.pop = [0, 0]; M.win = -1; M.slip = r.slip || 1;
  M.plates = [{ x: 0, y: 0, a: 0, r: PLATE }]; M.load = [0, 1].map((t) => ({ t, x: t ? START : -START, y: 0, ph: rnd(0, TAU), lock: null, q: 0, qd: 1, cool: 45, n: 0, last: null, next: null, bend: 0 })); M.load.forEach(arm);
  floe(346, 206); if (r.on) r.on(M); Banner.show(r.ad, r.alt); if (!M.idle) Snd.whistle(); for (const k of M.kids) { k.joy = 0; if (k.ko > 1) k.ko = 1; }
}
function born(t, x, y) { const p = { t, x, y, z: 0, vz: 0, vx: 0, vy: 0, r0: 22, r: 22, fat: 0, a: t ? PI : 0, va: 0, st: 'go', it: 0, val: 1, last: t, sq: 0, vsq: 0, hop: 0, dash: 0, look: 0, seed: rnd(0, 99), on: 0 }; size(p); return p; }
function arm(L) { const p = born(L.t, L.x, L.y); if (M.rule.make) M.rule.make(p, L); L.next = p; size(p); }
const size = (p) => { p.r = p.r0 * (1 + .28 * p.fat); p.m = p.r0 * p.r0 * (1 + 1.3 * p.fat); };
const sx = (p) => 480 + p.x, sy = (p) => CY + p.y * K;
const honk = (v = 1, h = 1) => { Snd.tone(560 * h, 400 * h, .08, 'sawtooth', .05 * v); Snd.tone(430 * h, 290 * h, .13, 'sawtooth', .05 * v, .07); };
function splash(x, y, k = 1) { ring(x, y, 46 * k, '#d9f4ff'); bits(x, y, (11 * k) | 0, ['#d9f4ff', '#8fd3ee', '#ffffff'], 6 * k, .3, 7, 34); Ses.splash(clamp(.5 * k, .3, 1.2)); Snd.tone(300, 90, .16, 'sine', .14); }

function launch(L) {
  const r = M.rule, n = r.shots || 1, ang = (L.lock || 0), v = push(far(L.q), M.slip); L.last = null;
  for (let i = 0; i < n; i++) { const p = i ? born(L.t, L.x, L.y) : L.next; if (i && r.make) r.make(p, L); size(p); const b = ang + (i - (n - 1) / 2) * (r.spread || 0), d = L.t ? -1 : 1; p.a = L.t ? PI - b : b; p.vx = Math.cos(b) * d * v; p.vy = Math.sin(b) * v; p.x += Math.cos(p.a) * 14 + rnd(-.2, .2); p.y += Math.sin(p.a) * 14; p.st = 'go'; p.sq = -.25; p.dry = 1; M.pen.push(p); if (!i) L.last = p; }
  puff(480 + L.x, CY + 6, 6, 'rgba(255,255,255,.8)', 2.4); Snd.throw(); honk(.8, rnd(.9, 1.25)); L.n++; L.lock = null; L.q = 0; L.cool = r.cool || 38; L.used = 0; L.bend = 1; M.kids[L.t].vsq = -.09; M.kids[L.t].crv = 3; arm(L);
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; const r = M.rule; M.t++; M.pt++;
  if (M.ph === 'play') { M.left--; if (r.step) r.step(M); if (!M.idle && M.t % (M.left < 300 ? 7 : 9) === 0) Snd.drum((M.t / (M.left < 300 ? 7 : 9)) | 0); if (M.left < 300 && M.left > 0 && M.left % 60 === 0 && !M.gold) { word(String(M.left / 60), W / 2, 176, 66, '#ffd23e', 34); Snd.tone(700, 700, .12, 'square', .07); } }
  M.load.forEach(loader); if (M.ph === 'play' && M.left <= 0) whistle();
  M.obj = M.obj.filter((o) => !o.gone); for (const p of M.pen) penStep(p); hits(); M.pen = M.pen.filter((p) => !p.gone);
  for (const p of M.plates) p.a += p.spin || 0;
  tally(); phase(); M.kids.forEach(kidStep);
}
function loader(L) {
  const b = BTN[L.t], kid = M.kids[L.t], play = M.ph === 'play'; L.bend *= .86; if (L.lock === null) L.ph += .052; if (L.cool > 0) L.cool--;
  if (b.hit && L.cool > 0 && play && !L.used) { const p = L.last; if (p && p.st === 'go' && hyp(p.vx, p.vy) > .8) { dash(p); L.used = 1; } }
  if (b.hit) L.want = !(L.cool > 0 && L.used); if (!b.d) L.want = L.want && b.up;
  if (!play || kid.ko || kid.rise) { L.lock = null; L.q = 0; return; }
  if (L.lock === null) { if (L.cool <= 0 && L.want && b.d) { L.lock = Math.sin(L.ph) * SWING; L.q = 0; L.qd = 1; L.want = 0; Snd.click(); } return; }
  L.q += L.qd / 62; if (L.q >= 1) { L.q = 1; L.qd = -1; } if (L.q <= 0) { L.q = 0; L.qd = 1; } if (Loop.tick % 5 === 0) Snd.tone(190 + L.q * 420, 210 + L.q * 440, .05, 'triangle', .05);
  if (!b.d || M.left <= 1) launch(L);
}
function dash(p) { const v = hyp(p.vx, p.vy) || 1; p.vx *= (v + 4.6) / v; p.vy *= (v + 4.6) / v; p.dash = 26; p.vz = 2.4; Snd.noise(.16, .2, 700, 2600, 'bandpass', 1.4); honk(1, 1.4); bits(sx(p), sy(p) - 12, 7, ['#fff', TEAM[p.t]], 5, .05, 6, 34); word('VAK!', sx(p), sy(p) - 46, 22, '#fff', 30); }

const inIce = (x, y, m = 0) => Math.pow(Math.abs(x) / (M.A - m), 2.6) + Math.pow(Math.abs(y) / (M.B - m), 2.6) < 1;
const plateOf = (p) => M.plates.find((q) => hyp(p.x - q.x, p.y - q.y) < q.r + 5);
function penStep(p) {
  p.vsq += -p.sq * .25; p.vsq *= .78; p.sq = clamp(p.sq + p.vsq, -.35, .35); if (p.dash) p.dash--;
  if (p.st === 'sink') { p.it++; p.x += p.vx; p.y += p.vy; turn(p, -PI / 2 + clamp(Math.cos(p.out) * 1.3, -.9, .9), .16); if (p.it < 13) { p.z -= p.it * .28; p.x += Math.cos(p.out) * 2.2; p.y += Math.sin(p.out) * 2.2; } else { if (p.it === 13) { splash(sx(p), sy(p), p.r / 22); honk(.6, .8); } p.vx *= .9; p.vy *= .9; p.x += Math.cos(p.out) * .7; p.y += Math.sin(p.out) * .7; } if (p.it > 90) p.gone = 1; return; }
  if (p.st === 'run') return runStep(p); if (p.st === 'leap') return leapStep(p);
  p.vz -= .34; p.z += p.vz; if (p.z <= 0) { p.z = 0; p.vz = p.vz < -2.2 ? -p.vz * .35 : 0; }
  let v = hyp(p.vx, p.vy); const q = plateOf(p);
  if (M.ph === 'play' && M.wind) { const w = v > .4 ? M.wind : 0; p.vy += w; }
  if (v > 0) { const n = Math.max(0, v * DRAG - SLOW * M.slip * (q ? 1.25 : 1)); p.vx *= n / v; p.vy *= n / v; v = n; }
  if (q) { if (q.vx) { p.x += q.vx; p.y += q.vy; } if (q.spin) { const dx = p.x - q.x, dy = p.y - q.y; p.x += -dy * q.spin + dx * .0011; p.y += dx * q.spin + dy * .0011; p.a += q.spin; } }
  p.x += p.vx; p.y += p.vy; p.a += p.va; p.va *= .965; if (v < 7 && p.st === 'go' && Math.abs(p.va) < .03 && v > .5) turn(p, Math.atan2(p.vy, p.vx), .12);
  if (v < .12) { p.vx = p.vy = 0; if (p.st === 'go') { p.st = 'idle'; p.it = 0; p.sq = .14; } } else if (p.st !== 'go' && v > .5) p.st = 'go';
  if (p.st === 'go' && v > 5 && Loop.tick % 4 === 0) puff(sx(p) - p.vx, sy(p) + 5, 1, 'rgba(255,255,255,.75)', .6);
  if (p.st === 'idle' || p.st === 'leave') {
    p.it++; const live = M.ph === 'play' || M.ph === 'settle'; let scare = null; for (const o of M.pen) if (o !== p && o.st === 'go') { const dx = p.x - o.x, dy = p.y - o.y, d = hyp(dx, dy), s = hyp(o.vx, o.vy); if (d < 150 && s > 2.2 && (o.vx * dx + o.vy * dy) / (d * s) > .86) scare = o; }
    p.scared = scare ? Math.min(12, (p.scared || 0) + 2) : Math.max(0, (p.scared || 0) - 1);
    if (scare) { turn(p, Math.atan2(scare.y - p.y, scare.x - p.x), .3); if (p.scared === 2) honk(.4, 1.5); }
    else if (q && live) { if (p.fat < 1 && !p.big) { p.fat = Math.min(1, p.fat + .0021); size(p); if (p.fat >= 1 && !p.burp) { p.burp = 1; p.sq = .3; Snd.tone(150, 55, .4, 'sawtooth', .13); word('GEĞĞK!', sx(p), sy(p) - 56, 20, '#d8ffb0', 40); } } turn(p, PI / 2 + Math.sin(p.seed) * .5, .08); if ((p.it + (p.seed | 0)) % 46 === 0) { p.sq = .16; if (FX.length < 90) bits(sx(p), sy(p) - 4, 2, ['#8fb9d8', '#e9f6ff'], 2.5, .2, 5, 22); } }
    else if (p.st === 'idle') { turn(p, PI / 2 + Math.sin(p.it * .035 + p.seed) * .7, .1); if (p.it > 150 && M.ph === 'play' && !M.gold) { p.st = 'leave'; p.goal = Math.atan2(p.y || .1, p.x) } }
    else { p.x += Math.cos(p.goal) * .95; p.y += Math.sin(p.goal) * .95; turn(p, p.goal, .1); }
  }
  // one that flies past the fish is drawn a little towards the kid behind it
  if (p.x * p.vx > 0 && Math.abs(p.vx) > 2.4 && Math.abs(p.x) > 95 && !p.dry && (p.x > 0) === !p.t) { const n = (START - 26 - Math.abs(p.x)) / Math.abs(p.vx), y = p.y + p.vy * n; if (n > 0 && Math.abs(y) > 118 && Math.abs(y) < 215) p.vy -= sgn(y) * .16; }
  // the ends of the floe: one that comes over the edge at speed jumps at the kid behind it
  const side = p.x > 0 ? 1 : 0; if (Math.abs(p.x) > START - 26 && Math.abs(p.y) < 150 && (side ? p.vx : -p.vx) > 1.5 && p.it !== -9 && !(p.dry && p.t === side)) return leap(p, side);
  for (const h of M.holes) if (hyp(p.x - h.x, p.y - h.y) < h.r - 2 && v < 9) { p.vx *= .2; p.vy *= .2; return drop(p); }
  if (p.dry) { if (inIce(p.x, p.y, 12) || (p.dry++ > 70)) p.dry = 0; else return; }
  if (!inIce(p.x, p.y, M.rule.rubber ? p.r * .8 : 0)) { if (M.rule.rubber) { const nx = Math.sign(p.x) * Math.pow(Math.abs(p.x) / M.A, 1.6) / M.A, ny = Math.sign(p.y) * Math.pow(Math.abs(p.y) / M.B, 1.6) / M.B, n = hyp(nx, ny), d = (p.vx * nx + p.vy * ny) / n; if (d > 0) { p.vx -= 1.9 * d * nx / n; p.vy -= 1.9 * d * ny / n; if (d > 1) { Snd.boing(); p.sq = .25; p.va = rnd(-.2, .2); } } p.x -= nx / n * 1.5; p.y -= ny / n * 1.5; } else drop(p); }
}
const turn = (p, to, k) => { p.a += Math.atan2(Math.sin(to - p.a), Math.cos(to - p.a)) * k; };
function drop(p) { p.st = 'sink'; p.it = 0; p.out = Math.atan2(p.y, p.x); p.va = 0; const by = p.last; if (by !== p.t && M.ph !== 'win') { word(pick(['CUP!', 'ŞLOP!', 'YÜZ BAKALIM!']), sx(p), sy(p) - 40, 28, TEAM[by]); if (by === 0) { count('suya'); if (M.humans === 1) M.coins++; } } }
/* a flying jump at the kid, then down into the water */
function leap(p, side) { p.st = 'leap'; p.it = 0; p.goal = side; p.x0 = p.x; p.y0 = p.y; p.far = Math.round(clamp(170 / hyp(p.vx, p.vy), 13, 22)); p.a = side ? 0 : PI; p.va = 0; p.sq = -.2; honk(1, 1.5); Snd.jump(); }
function leapStep(p) {
  const d = p.goal ? 1 : -1; p.it++; if (p.it <= p.far) { const k = p.it / p.far; p.x = mix(p.x0, d * 408, k); p.y = mix(p.y0, 104, k); p.z = 62 * k + 190 * k * (1 - k); if (p.it === p.far) strike(p, p.goal); return; }
  p.vz -= .5; p.z += p.vz; p.x += p.vx; p.y += p.vy; p.a += p.va; if (p.z < 0) { p.z = 0; drop(p); }
}
function strike(p, side) {
  const kid = M.kids[side], L = M.load[side], d = side ? 1 : -1; p.vx = -d * rnd(1, 3.4); p.vy = rnd(-1.4, .6); p.vz = 6; p.va = rnd(.2, .35) * pick([-1, 1]); p.sq = .3; if (M.ph === 'win') return;
  if (!kid.ko && !kid.rise) { kid.knock(d * 2.4, -9, 62); Snd.slam(); freeze(6); quake(15); slow(14, .5); sparks(480 + d * 400, 330, 16); bits(480 + d * 400, 320, 12, ['#fff', '#dff3ff', TEAM[p.last]], 8, .2, 7, 44); word(p.last === side ? 'KENDİNİ VURDU!' : pick(['STRAYK!', 'DEVRİLDİ!', 'GÜÜÜM!', 'LABUT GİBİ!']), side ? W - 190 : 190, 190, 40, TEAM[p.last], 60); if (L.next && L.cool < 20) { const q = L.next; q.st = 'sink'; q.it = 0; q.out = pick([-1, 1]) * 1.6; q.vx = d * .5; q.vy = Math.sin(q.out) * 3; q.last = q.t; M.pen.push(q); } L.cool = 100; L.used = 1; arm(L); if (p.last === 0 && side) { count('devir'); if (M.humans === 1) M.coins += 2; } } else { Snd.punch(.6); kid.vy = Math.min(kid.vy, -4); }
}
/* heavy round bodies that bounce off each other */
function hits() {
  const A = M.pen; for (let i = 0; i < A.length; i++) { const p = A[i]; if (p.st === 'sink' || p.st === 'run' || p.st === 'leap') continue;
    for (let j = i + 1; j < A.length; j++) { const q = A[j]; if (q.st === 'sink' || q.st === 'run' || q.st === 'leap') continue; const dx = q.x - p.x, dy = q.y - p.y, R = p.r + q.r, d2 = dx * dx + dy * dy; if (d2 >= R * R || !d2) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, mp = p.m * (p.dash ? 1.8 : 1), mq = q.m * (q.dash ? 1.8 : 1), s = mp + mq, o = R - d, rel = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; p.x -= nx * o * mq / s; p.y -= ny * o * mq / s; q.x += nx * o * mp / s; q.y += ny * o * mp / s; if (rel <= 0) continue;
      const J = 1.88 * rel / s; p.vx -= J * mq * nx; p.vy -= J * mq * ny; q.vx += J * mp * nx; q.vy += J * mp * ny; if (rel < .5) continue; const fast = hyp(p.vx + J * mq * nx, p.vy + J * mq * ny) > hyp(q.vx - J * mp * nx, q.vy - J * mp * ny), by = fast ? p : q, to = fast ? q : p; to.last = by.last; if (plateOf(to) && !to.wasOn) to.wasOn = 1;
      const t = (p.vx * -ny + p.vy * nx) - (q.vx * -ny + q.vy * nx); p.va += clamp(t * .02 + rnd(-.04, .04) * rel, -.4, .4); q.va += clamp(t * .02 + rnd(-.05, .05) * rel, -.45, .45); p.st = q.st = 'go'; p.sq = q.sq = Math.min(.32, rel * .05);
      const x = (sx(p) + sx(q)) / 2, y = (sy(p) + sy(q)) / 2 - 10; if (rel > 2) { Snd.punch(Math.min(1, rel / 9)); Snd.bonk(); honk(Math.min(1, rel / 6), rnd(.8, 1.4)); sparks(x, y, 5 + rel | 0, '#fff', 5 + rel * .4); to.vz = Math.min(4.5, rel * .5); }
      if (rel > 4.6) { freeze(rel > 7 ? 4 : 2); quake(Math.min(12, rel * 1.1)); if (rel > 6 && by.t !== to.t) word(pick(['GÜM!', 'ÇAT!', 'PAT!', 'TOK!']), x, y - 34, 30, TEAM[by.t], 36); } }
    for (const o of M.obj) { if (!o.r) continue; const dx = p.x - o.x, dy = p.y - o.y, d = hyp(dx, dy) || 1, R = p.r + o.r; if (d >= R) continue; const nx = dx / d, ny = dy / d; p.x = o.x + nx * R; p.y = o.y + ny * R; const v = p.vx * nx + p.vy * ny; if (o.k === 'snow') { if (v < 0) { p.vx -= 2.1 * v * nx; p.vy -= 2.1 * v * ny; if (v < -.6) { p.vx += nx * 1.6; p.vy += ny * 1.6; o.hit = 14; Snd.boing(); p.sq = .3; p.va = rnd(-.25, .25); puff(480 + o.x, CY + o.y * K - 30, 4, '#fff', 3); } } } else { const s = 6; p.vx = nx * s + rnd(-1, 1); p.vy = ny * s * .6 + o.vy; p.vz = 5; p.st = 'go'; p.va = rnd(-.35, .35); p.sq = .32; Snd.punch(); honk(1, 1.3); freeze(2); quake(6); if (Math.random() < .5) word(pick(['ÇEKİL!', 'PARDON!', 'HOP!']), sx(p), sy(p) - 40, 24, '#fff'); } }
  }
}
function blast(M, x, y, R, F) { const X = 480 + x, Y = CY + y * K; Snd.boom(); freeze(6); quake(20); ring(X, Y, R, '#ffd23e'); ring(X, Y, R * .6, '#fff'); for (let i = 0; i < 14; i++) flame(X + rnd(-36, 36), Y + rnd(-26, 26), 24); bits(X, Y, 26, ['#ff7a1a', '#ffd23e', '#8fb9d8', '#fff'], 12, .2, 9, 60); word('BOM!', X, Y - 50, 54, '#ffb02e'); for (const p of M.pen) if (p.st !== 'sink') { const dx = p.x - x || rnd(-1, 1), dy = p.y - y, d = hyp(dx, dy) || 1; if (d < R) { const f = F * (1 - d / R * .6) * Math.sqrt(484 / p.m); p.vx += dx / d * f; p.vy += dy / d * f; p.vz = 7; p.va = rnd(-.4, .4); p.st = 'go'; honk(.5, rnd(1, 1.6)); } } }

/* ---------- who is ahead ---------- */
function tally() {
  if (M.ph === 'win' || M.ph === 'count') return; const n = [0, 0]; for (const p of M.pen) { const on = p.st !== 'sink' && p.st !== 'run' && p.st !== 'leap' && plateOf(p); if (on) n[p.t] += p.val; if (p.on && !on && p.last !== p.t && p.st === 'go' && p.last === 0) count('itti'); p.on = !!on; }
  for (const t of [0, 1]) { if (n[t] > M.n[t]) { M.pop[t] = 12; if (M.ph === 'play') Snd.tone(500 + n[t] * 90, 620 + n[t] * 90, .09, 'triangle', .08); } if (M.pop[t]) M.pop[t]--; } M.n = n;
  const l = n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; if (l !== M.lead) { if (l >= 0) { M.held = 0; if (M.led !== undefined && M.led === 1 - l) { M.flips = (M.flips || 0) + 1; if (M.ph === 'play' && M.left < 720 && Loop.tick - (M.said || 0) > 80) { M.said = Loop.tick; word('ÖNE GEÇTİ!', l ? 700 : 260, 130, 26, TEAM[l], 40); } } M.led = l; } M.lead = l; } if (l >= 0) M.held++; for (const k of [0, 1]) if (M.ph === 'play' && !M.kids[k].ko) M.kids[k].joy = l === k && M.held < 40 && M.t > 60 ? 1 : 0;
}
const still = () => M.pen.every((p) => p.st !== 'go' || hyp(p.vx, p.vy) < .5);
function whistle() { M.ph = 'settle'; M.pt = 0; if (!M.idle) Snd.whistle(); word('DÜDÜK!', W / 2, 215, 46, '#fff', 40); slow(40, .55); }
function phase() {
  if (M.gold && M.ph === 'play') { if (M.lead >= 0 && M.held > 45) return award(M.lead); if (M.left <= 1) { const c = [0, 1].map((t) => Math.min(999, ...M.pen.filter((p) => p.t === t && p.st !== 'sink').map((p) => Math.min(...M.plates.map((q) => hyp(p.x - q.x, p.y - q.y)))))); word('EN YAKIN KAZANIR!', W / 2, 200, 30, '#ffd23e', 60); return award(c[0] === c[1] ? pick([0, 1]) : c[0] < c[1] ? 0 : 1); } }
  if (M.ph === 'settle' && M.pt > 24 && (still() || M.pt > 190)) { tally(); M.ph = 'count'; M.pt = 0; const on = M.pen.filter((p) => p.on), a = [0, 1].map((t) => on.filter((p) => p.t === t)); M.list = []; for (let i = 0; i < Math.max(a[0].length, a[1].length); i++) { if (a[0][i]) M.list.push(a[0][i]); if (a[1][i]) M.list.push(a[1][i]); } M.fin = M.n; M.n = [0, 0]; }
  else if (M.ph === 'count' && M.pt % 11 === 0) { const p = M.list.shift(); if (p) { M.n[p.t] += p.val; M.pop[p.t] = 12; p.hop = 8; p.vz = 5; p.sq = -.2; ring(sx(p), sy(p) - 10, 38, TEAM[p.t]); word('+' + p.val, sx(p), sy(p) - 60, 26, TEAM[p.t], 30); Snd.tone(440 + (M.n[0] + M.n[1]) * 60, 520 + (M.n[0] + M.n[1]) * 60, .1, 'square', .06); }
    else if (M.n[0] !== M.n[1]) award(M.n[0] > M.n[1] ? 0 : 1); else { M.ph = 'play'; M.gold = 1; M.left = 480; M.t = 5000; M.lead = -1; M.held = 0; M.load.forEach((L) => { L.cool = 10; L.lock = null; }); Banner.show('Altın atış!', 'Öne geçen kazanır'); Snd.fanfare(); } }
  else if (M.ph === 'win') winStep();
}
function award(t) {
  M.ph = 'win'; M.pt = 0; M.win = t; M.sc[t]++; M.over = M.sc[t] >= GOAL; if (t === 0 && M.humans === 1) M.coins += 4; if (t === 0) count('tur'); Snd.cheer(M.over ? 1.4 : .9); quake(8); slow(M.over ? 60 : 20, .4); if (M.over && !M.idle) Snd.buzzer();
  word(M.mode === 'iki' || M.idle || t ? `${M.teams[t].ad || ['Turuncu', 'Turkuaz'][t]} aldı!`.toLocaleUpperCase('tr') : 'TUR SENİN!', W / 2, 200, 50, TEAM[t], 90); M.kids[t].joy = 1; M.kids[1 - t].joy = 0; bits(KX[t], 200, 34, [TEAM[t], '#ffd23e', '#fff', '#ff5d8f'], 10, .16, 9, 90);
  // the winners' penguins stampede over the loser
  const herd = M.pen.filter((p) => p.t === t && p.st !== 'sink' && p.st !== 'leap').sort((a, b) => Math.abs(a.x - KX[1 - t] + 480) - Math.abs(b.x - KX[1 - t] + 480)); while (herd.length < 3) { const p = born(t, t ? 200 : -200, rnd(-90, 90)); p.z = 200 + herd.length * 60; M.pen.push(p); herd.push(p); } herd.forEach((p, i) => { p.st = 'run'; p.it = -24 - i * 6; p.goal = 1 - t; p.hits = 0; });
}
function runStep(p) {
  const d = p.goal ? 1 : -1, tx = d * 420, ty = 40; p.vz -= .42; p.z += p.vz; if (p.z < 0) { p.z = 0; p.vz = 0; } if (++p.it < 0) { turn(p, p.goal ? 0 : PI, .15); if (p.z === 0 && p.it % 12 === 0) p.vz = 3; p.vx *= .8; p.vy *= .8; p.x += p.vx; p.y += p.vy; return; }
  const v = Math.min(10.5, 2 + p.it * .4); if (!p.hits) { const a = Math.atan2(ty - p.y, tx - p.x); p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; turn(p, a, .3); if (Math.abs(p.x) > 285 && !p.jump) { p.jump = 1; p.vz = 5.2; } } p.x += p.vx; p.y += p.vy; if (p.it % 4 === 0 && !p.hits) puff(sx(p), sy(p), 1, 'rgba(255,255,255,.7)', .8);
  if (!p.hits && Math.abs(p.x - tx) < 34) { p.hits = 1; const k = M.kids[p.goal]; if (!k.ko) k.knock(d * .5, -8, 110); else { k.vy = Math.min(k.vy, -4.5 - Math.random() * 2); k.va += d * .12; k.ground = false; } Snd.punch(.8); honk(1, rnd(.8, 1.4)); sparks(480 + p.x, 330, 8); quake(7); p.vx = d * rnd(-3, 2.5); p.vy = rnd(-1, 3); p.vz = rnd(6, 10); p.va = rnd(-.3, .3); } if (p.hits) { p.a += p.va; if (p.z === 0) { p.st = 'sink'; p.it = 0; p.out = d > 0 ? .6 : 2.5; p.vx *= .4; } }
}
function winStep() { if (M.pt < (M.over ? 210 : 128)) return; if (M.over) { if (M.idle) return Def.idle(); 
  // the menu gives three stars for a lead of 4; here 3 - 0 is a clean win, so the 3 counts as 4 but still reads as 3
  const s = M.sc.slice(); if (s[0] === 3 && !s[1]) s[0] = { valueOf: () => 4, toString: () => '3' }; return matchOver(s, M.coins + (M.mode === 'iki' ? 0 : 6)); } newRound(); }
function kidStep(k, i) {
  const L = M.load[i]; k.want = k.ko ? 0 : clamp((KX[i] - k.x) / 40, -1, 1); if (Math.abs(KX[i] - k.x) < 4) k.want = 0; if (!k.ko) k.dir = i ? -1 : 1;
  k.step({ d: L.lock !== null && L.q > 0 ? 1 : 0, hit: 0, up: 0 }, { g: .42, floor: FLOOR, jump: 8 }); if (k.joy && k.ground && Math.random() < .03) k.jump(5, 0);
}

/* ---------- computer player ---------- */
const mind = [{}, {}];
robot = (t, was) => {
  if (!M || M.ph !== 'play') return 0; const L = M.load[t], B = mind[t], S = M.idle ? .6 : M.level, bad = 1 - S + Math.max(0, .25 - S) * 1.6; // the first rivals are extra clumsy
  if (L.cool > 0) { B.plan = null; const p = L.last; if (was) return 0; if (B.lw === undefined) B.lw = 0; if (p && !L.used && p.st === 'go' && S > .3 && M.pen.some((q) => q.t !== t && q.on && hyp(q.x - p.x, q.y - p.y) < 90 && (p.vx * (q.x - p.x) + p.vy * (q.y - p.y)) > 0)) return Math.random() < .02 + S * .07 ? 1 : 0; return 0; }
  if (L.lock !== null) return (L.qd > 0 && L.q >= B.q) || (L.qd < 0 && L.q <= B.q) ? 0 : 1;
  if (!B.plan) { B.plan = 1; B.wait = rnd(8, 26) + bad * bad * rnd(20, 70) + bad * rnd(0, 26); let q = pick(M.plates), tx, ty, more = 0; const foes = M.pen.filter((p) => p.t !== t && p.on), swap = M.rule.id === 'takas' && M.left > 150;
    if (foes.length && !swap && Math.random() < .18 + S * .34) { const f = foes.sort((a, b) => b.val - a.val)[Math.random() < .5 ? 0 : (Math.random() * foes.length) | 0]; tx = f.x; ty = f.y; more = rnd(50, 170); }
    else { let best = -1e9; for (let i = 0; i < 1 + S * 6; i++) { const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * q.r * .62, x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r; let c = 0; for (const p of M.pen) if (p.st !== 'sink') { const l = hyp(x - L.x, y - L.y), u = clamp(((p.x - L.x) * (x - L.x) + (p.y - L.y) * (y - L.y)) / (l * l), 0, 1), d = hyp(L.x + (x - L.x) * u - p.x, L.y + (y - L.y) * u - p.y); if (d < 44) c -= p.t === t && p.on ? 40 : 12; } if (c > best) { best = c; tx = x; ty = y; } } if (q.vx) { ty = Math.sin((M.t + 110) * .017) * 88; tx = Math.sin((M.t + 110) * .009) * 60; } }
    // now and then it goes for the other kid, when the way is free
    if (!M.kids[1 - t].ko && Math.random() < .17 + S * .17) { for (const y of [0, 70, -70].sort(() => Math.random() - .5)) if (!M.pen.some((p) => p.st !== 'sink' && Math.abs(p.y - y * (p.x / -L.x + 1) / 2) < 44)) { tx = -L.x; ty = y; more = 170; break; } }
    if (M.rule.id === 'delik') { ty *= .3; } if (M.wind) ty -= M.wind * 1500;
    const e = () => (Math.random() + Math.random() - 1), d = hyp(tx - L.x, ty - L.y) + more; B.ang = clamp(Math.atan2(ty - L.y, Math.abs(tx - L.x)) + e() * (.055 + bad * .39), -SWING * .96, SWING * .96); B.q = clamp((d - 70) / 690 + e() * (.045 + bad * .28), .05, .98); }
  if (B.wait-- > 0) return 0; const now = Math.sin(L.ph) * SWING, nx = Math.sin(L.ph + .052) * SWING; return (now - B.ang) * (nx - B.ang) <= 0 || Math.abs(now - B.ang) < .012 ? 1 : 0;
};

/* ---------- drawing ---------- */
function floe(A, B) { M.A = A; M.B = B; repaint(); }
function repaint() { background(scene); }
function icePath(c, A, B, y = 0) { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, C = Math.cos(a), S = Math.sin(a), q = Math.pow(Math.pow(Math.abs(C), 2.6) + Math.pow(Math.abs(S), 2.6), -1 / 2.6), w = 1 + Math.sin(i * 1.9) * .006 + Math.sin(i * .7) * .008; c.lineTo(480 + C * q * A * w, CY + y + S * q * B * K * w); } c.closePath(); }
function slab(c, x, y, rx, ry) { for (const [d, col] of [[24, '#1d5876'], [13, '#4fa3c4']]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y + d, rx, ry, 0, 0, TAU); c.fill(); } const g = c.createRadialGradient(x - 14, y - 10, 6, x, y, rx); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#bfe0f0'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
function scene(c) {
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a2a14'); g.addColorStop(.16, '#3a2030'); g.addColorStop(.4, '#16314a'); g.addColorStop(1, '#081a2b'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createRadialGradient(480, -40, 20, 480, -40, 560); g.addColorStop(0, 'rgba(255,160,60,.75)'); g.addColorStop(.5, 'rgba(255,110,30,.22)'); g.addColorStop(1, 'rgba(255,110,30,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const x = r() * W, y = 20 + r() * 520, w = 14 + r() * 46; c.fillStyle = y < 190 ? 'rgba(255,170,90,.2)' : 'rgba(140,210,240,.13)'; c.beginPath(); c.ellipse(x, y, w, 1.6 + y / 260, 0, 0, TAU); c.fill(); }
  for (let i = 0; i < 9; i++) { const a = r() * TAU, x = 480 + Math.cos(a) * (430 + r() * 60), y = CY + Math.sin(a) * (205 + r() * 30); if (Math.abs(y - 330) > 110) slab(c, x, y, 10 + r() * 16, 6 + r() * 7); }
  for (const x of KX) { slab(c, x, FLOOR + 2, 66, 27); }
  if (M && M.A < 330) for (const d of [-1, 1]) slab(c, 480 + d * START, CY + 4, 40, 26);
  const A = M ? M.A : 346, B = M ? M.B : 206; c.fillStyle = 'rgba(3,12,22,.5)'; icePath(c, A + 10, B + 10, 34); c.fill(); for (const [d, col] of [[26, '#174c69'], [18, '#2f7fa3'], [9, '#6fbdd8']]) { c.fillStyle = col; icePath(c, A, B, d); c.fill(); }
  c.save(); icePath(c, A, B); c.clip(); const i = IMG['a-buz'], k = has('a-buz') ? Math.max(A * 2 / i.width, B * 2 * K / i.height) : 0; if (k) c.drawImage(i, 480 - i.width * k / 2, CY - i.height * k / 2, i.width * k, i.height * k); g = c.createRadialGradient(480, CY - 30, 30, 480, CY, 380); g.addColorStop(0, 'rgba(190,232,250,.42)'); g.addColorStop(.6, 'rgba(130,195,225,.3)'); g.addColorStop(1, 'rgba(90,160,200,.22)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 5; icePath(c, A - 2, B - 2); c.stroke(); if (M && M.rule && M.rule.rubber) { c.strokeStyle = '#d6402a'; c.lineWidth = 15; icePath(c, A - 3, B - 3); c.stroke(); c.strokeStyle = '#ff8f6a'; c.lineWidth = 5; icePath(c, A - 5, B - 5, -3); c.stroke(); }
  if (M) for (const h of M.holes) { c.fillStyle = '#7fbdd6'; c.beginPath(); c.ellipse(480 + h.x, CY + h.y * K, h.r + 5, (h.r + 5) * K, 0, 0, TAU); c.fill(); c.fillStyle = '#0a2234'; c.beginPath(); c.ellipse(480 + h.x, CY + h.y * K + 3, h.r, h.r * K - 2, 0, 0, TAU); c.fill(); }
}
const digits = {}; function label(s, size, col) { const k = s + '|' + size + col; let d = digits[k]; if (!d || d.no !== sizeNo) { d = digits[k] = textStamp(s, size, col); d.no = sizeNo; } return d; }
const at = (c, p, x, y, k = 1) => c.drawImage(p, x - p.w * k / 2, y - p.h * k / 2, p.w * k, p.h * k);
function drawPen(c, p, x, y, wob = 0) {
  const flap = p.dash || p.scared > 3 || p.st === 'leap' || (p.st === 'run' && p.it < 0) || (M.ph === 'count' && p.hop) ? Math.sin(Loop.tick * .9) * .09 : 0, s = (p.gold ? GOLD : PENG)[p.t](p.a, M.hat[p.t]), z = p.r0 / 22, fat = 1 + p.fat * .4, u = z * fat * (1 + p.sq + flap), v = z * (1 + p.fat * .3) * (1 - p.sq - flap), [bx, by, bw, bh] = PBOX, X = x + (p.scared > 3 ? rnd(-1.5, 1.5) : 0) + wob, Y = y - p.z + 5;
  if (p.st === 'sink' && p.it >= 13) { const f = p.it > 60 ? .6 - (p.it - 60) * .016 : .6, b = Math.sin(p.it * .2) * 2; if (f > .16) c.drawImage(s, 0, 0, s.width, s.height * f, X + (bx - PG[0]) * u, y - bh * v * f + b, bw * u, bh * v * f); const w = ripple(), k = z * (1 + (p.it % 30) * .006); c.drawImage(w, X - 48 * k, y - 15 * k + b, 96 * k, 30 * k); return; }
  // close to its own size it is copied as it is, on whole screen dots: quicker, and the squash is too small to see
  if (Math.abs(u - 1) < .05 && Math.abs(v - 1) < .05) { const q = 1 / scale; c.drawImage(s, Math.round((X + bx - PG[0]) * scale) * q, Math.round((Y + by - PG[1]) * scale) * q, s.width * q, s.height * q); } else c.drawImage(s, X + (bx - PG[0]) * u, Y + (by - PG[1]) * v, bw * u, bh * v);
}
/* on a slow PC a kid that just stands there is painted only now and then and copied in between */
const still2 = [0, 1].map(() => cache(() => stamp(150, 260, () => {})));
function kidDraw(c, k, i) {
  k.shadow(c, FLOOR); if (cap > .75 || k.ko || k.rise || k.joy || !k.ground || Math.abs(k.x - KX[i]) > 12) { k.back(c); k.front(c); return; }
  const s = still2[i](), x = KX[i] - 75, y = FLOOR - 252; if (s.kid !== k || (Loop.tick >> 1) % 4 === i * 2) { const b = s.getContext('2d'); s.kid = k; b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, s.width, s.height); b.setTransform(scale, 0, 0, scale, -x * scale, -y * scale); k.back(b); k.front(b); } c.drawImage(s, x, y, s.w, s.h);
}
function draw(c) {
  if (!M) return; const r = M.rule; if (M.round === 1 && M.t < 70) { const t = M.t & 1; PENG[t]((M.t >> 1) / FRAMES * TAU, M.hat[t]); } // all the turned penguins are painted before the first shot
  for (const q of M.plates) {
    const x = 480 + q.x, y = CY + q.y * K, k = q.r / PLATE; if (M.lead >= 0) { const g = leadRing[M.lead](), z = k * (1 + Math.sin(Loop.tick * .2) * .02); c.drawImage(g, x - g.w * z / 2, y - g.h * z / 2, g.w * z, g.h * z); }
    if (!q.spin) { const f = flatPlate(); c.drawImage(f, x - f.w * k / 2, y - PLATE * K * k, f.w * k, f.h * k); } else { c.save(); c.translate(x, y); c.scale(k, K * k); c.rotate(q.a); c.drawImage(platePic(), -PLATE, -PLATE, PLATE * 2, PLATE * 2); c.restore(); }
  }
  if (r.under) r.under(M, c); if (M.shiver) { c.strokeStyle = M.shiver % 8 < 4 ? '#ff5a3c' : '#2f7fa3'; c.lineWidth = 5; icePath(c, M.A - 38, M.B - 22); c.stroke(); }
  // coloured discs under the penguins tell the teams apart
  for (const p of M.pen) if (p.st !== 'sink') { const k = clamp(1 - p.z / 160, .3, 1) * p.r / 22, d = disc[p.t][p.on ? 1 : 0](); if (k > .97 && k < 1.04) c.drawImage(d, Math.round((sx(p) - 26) * scale) / scale, Math.round((sy(p) - 18) * scale) / scale, d.width / scale, d.height / scale); else c.drawImage(d, sx(p) - 26 * k, sy(p) + 3 - 21 * k, 56 * k, 46 * k); }
  M.kids.forEach((k, i) => kidDraw(c, k, i));
  const all = M.pen.concat(M.obj); for (const L of M.load) if (L.next && L.cool < 26 && M.ph === 'play' && !M.kids[L.t].ko) { const p = L.next, b = L.lock !== null ? L.lock : Math.sin(L.ph) * SWING, d = L.t ? -1 : 1, a = L.t ? PI - b : b, back = L.lock !== null ? L.q * 13 : 0; p.a = a; p.st = 'go'; p.x = L.x - Math.cos(a) * back - d * L.cool * 1.6; p.y = -Math.sin(a) * back * .8; p.z = L.cool > 8 ? 8 : 0; p.sq = L.lock !== null ? .12 * L.q + Math.sin(Loop.tick) * .03 * L.q : 0; arrow(c, L, a, b); all.push(p); }
  all.sort((a, b) => a.y - b.y); for (const o of all) { const x = sx(o), y = sy(o); if (!o.k) drawPen(c, o, x, y); else if (o.k === 'snow') { if (o.hit) o.hit--; put(c, snowPic(), x + Math.sin(o.hit) * o.hit * .4, y - 26, Math.sin(o.hit * .9) * o.hit * .02); } else if (o.k === 'seal') { const wet = Math.abs(o.y) > M.B + 8; softShadow(c, x, y + 6, wet ? 0 : 40, 24, .25); const s = sealPic[o.vy < 0 ? 1 : 0](), w = 1 + Math.sin((o.hop || 0) * .26) * .06; if (wet) c.drawImage(s, 0, 0, s.width, s.height * .6, x - 85, y - 85, 170, 114); else c.drawImage(s, x - 85 * w, y - 104 - (o.hop || 0), 170 * w, 190 / w); } else if (o.k === 'bomb') { softShadow(c, x, y + 4, 20, 9, .3); const k = 1 + (o.fuse < 60 && o.fuse % 8 < 4 ? .18 : 0); put(c, bombPic(), x, y - 18 - o.z, 0, k, k); } }
  if (r.over) r.over(M, c); drawFx(c); if (!M.idle) hud(c); Banner.draw(c, 186);
}
/* the arrow swings; while the button is held a ring shows where the penguin would stop */
function arrow(c, L, a, b) {
  const x = 480 + L.x, y = CY, on = L.lock !== null, d = on ? Math.min(far(L.q), 760) : 92, C = Math.cos(a), S = Math.sin(a) * K, n = hyp(C, S), col = TEAM[L.t]; c.save(); c.translate(x, y); const len = d * n; c.rotate(Math.atan2(S, C)); c.globalAlpha = 1; const bar = Math.max(4, len - 50); c.fillStyle = '#fff'; c.fillRect(32, -7.5, bar, 15); c.fillStyle = col; c.fillRect(35, -4.5, bar, 9); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(len + 8, 0); c.lineTo(len - 22, -19); c.lineTo(len - 14, 0); c.lineTo(len - 22, 19); c.closePath(); c.stroke(); c.fill(); c.restore();
  if (on) { const X = x + C * d, Y = y + S * d; c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.ellipse(X, Y, 24, 19, 0, 0, TAU); c.stroke(); c.strokeStyle = col; c.lineWidth = 4; c.stroke(); } c.globalAlpha = 1;
}
const pill = [0, 1].map((t) => cache(() => stamp(92, 58, (c) => { gBox(c, 2, 2, 88, 54, 18, TEAM[t]); })));
function hud(c) {
  Bar.draw(c, M.teams, M.sc); const s = Math.ceil(Math.max(0, M.left) / 60), hot = s <= 5 && M.ph === 'play'; for (const t of [0, 1]) { const x = t ? 562 : 398, k = 1 + M.pop[t] * .03; c.drawImage(pill[t](), x - 46, 74, 92, 58); at(c, label(String(M.n[t]), 40, '#fff'), x, 104, k); }
  at(c, label(M.gold ? '!' : String(s), 38, hot ? '#ff5a3c' : '#fff'), 480, 104, hot ? 1 + (M.left % 60) / 200 : 1);
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const R = (a, level, note) => ({ kim: [a, a], kit: 'turkuaz', level, note });
function boot() {
  fit(); Menu({
    id: 'penguen', title: 'Kaygan Penguen', logo: 'Kaygan<em>Penguen</em>', team: 1, noKits: true, balls: HATS, ballsName: 'Penguen şapkaları', icon: hatIcon, act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Basılı tut: güç. Bırak: kaydır. Kayarken bas: kanat çırp.',
    daily: [['devir', 2, 'Rakibini 2 kez devir'], ['suya', 10, '10 pengueni suya at'], ['itti', 12, '12 pengueni balıktan it'], ['tur', 6, '6 tur kazan']],
    stats: [['tur', 'Kazanılan tur'], ['suya', 'Suya atılan'], ['itti', 'Balıktan itilen'], ['devir', 'Devirme']],
    rivals: [R('panik', .05, 'Eli titrer'), R('samet', .15, 'Yeni başladı'), R('tosun', .25, 'Hep sert atar'), R('kirpi', .34, 'Acelesi var'), R('elif', .43, 'İyi nişancı'), R('koca', .52, 'Buz kırar'), R('limon', .6, 'Ekşi atışlar'), R('pilot', .68, 'Hızlı atar'), R('bilgin', .76, 'Hesap yapar'), R('portakal', .84, 'Kayar gider'), R('yilan', .92, 'Sinsi vurur'), R('tahta', 1, 'Buzların kralı')],
    idle() { Ses.music('menu'); const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load([k[0], k[1]].map((n) => 'o-' + n).concat('f-turuncu', 'f-turkuaz')).then(() => { if (screenNow !== 'oyun') { humans = 0; newMatch({ humans: 0, level: .6, teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); } }); },
    // the two sides are always orange and turquoise, like their penguins
    start(o) { Ses.music('sport'); o.teams[0].kit = 'turuncu'; o.teams[1].kit = 'turkuaz'; o.boss = o.mode === 'turnuva' && o.teams[1].kim[0] === 'tahta'; load(['f-turuncu', 'f-turkuaz']).then(() => { humans = DEMO ? 0 : o.humans; newMatch(o, false); }); }
  });
}
M = { A: 346, B: 206, holes: [], pen: [], obj: [], idle: 1, ph: '', plates: [], load: [], kids: [], hat: ['yok', 'yok'], rule: RULES[0] };
Loop.step = null; Loop.draw = null; load(READY).then(() => { M = null; Loop.step = step; Loop.draw = draw; for (const k in HATS) if (k !== 'yok' && !has('sapka-' + k)) delete HATS[k]; boot(); if (!HATS[Mine.ball]) Mine.ball = 'yok'; });
