/* Yaylı Yumruk. Two jack-in-the-box boxers. Hold: the head hides in the box and the punch charges. Let go: BOING.
   The head sways all the time and the sway aims the punch: forward = flat and long (also finds a hidden head), back = a loop from above.
   A hit loosens the spring. The loosest spring loses its head. */
const FL = 474, BH = 100, GOAL = 5, ROPE = 92, FULL = 48, LATE = 92;
let M = null;

/* ---------- one boxer: box, head on a spring, glove on a spring ----------
   x: box centre, y: height over the floor, t: tilt. L: spring length, a: lean (+ is forward). All angles grow clockwise on the screen after * dir. */
class Boks {
  constructor(o) {
    Object.assign(this, { x: 0, y: 0, vx: 0, vy: 0, t: 0, vt: 0, dir: 1, team: 0, kim: 'samet', kit: 'kirmizi', L: -52, vL: 0, a: 0, va: 0, ha: 0, vha: 0, sq: 0, vsq: 0, sa: 0, dmg: 0, ch: 0, held: false, stun: 0, lock: 0, lid: 1, joy: 0, off: null, fly: null, up: 0, cream: 0, seen: 0, big: 1, luck: rnd(0, TAU), hx: 0, hy: 0, pvx: 0, pvy: 0, flat: 0, combo: 0 }, o);
    const s = this.st = KISI[this.kim], k = 162 / Math.sqrt(s.w * s.h) * this.big * (M.rule.head || 1); this.hw = s.w * k; this.hh = s.h * k; this.hr = this.hh * .42; this.r = Math.sqrt(this.hw * this.hh) * .43;
    this.L0 = (M.rule.len || 84); this.pic = headPic(this.kim, this.hh); this.g = this.team === 2 ? [] : Array.from({ length: M.rule.two ? 2 : 1 }, (_, i) => ({ i, st: 0, x: this.x, y: FL - 50, vx: 0, vy: 0, a: 0, t: 0, dur: 12, pow: 0, n: 0, m: 0, cx: 0, cy: 0, ex: 0, ey: 0, sl: 0 })); this.place();
  }
  /* points on the box: u forward, v up */
  at(u, v) { const c = Math.cos(this.t), s = Math.sin(this.t); u *= this.dir; return [this.x + u * c + v * s, FL - this.y + u * s - v * c]; }
  muzzle(i = 0) { return this.at(46, 50 + i * 26); }
  neck() { const [x, y] = this.at(0, BH - 4), w = this.a * this.dir + this.t; return [x + Math.sin(w) * this.L, y - Math.cos(w) * this.L]; }
  tip() { return this.a * this.dir * 1.3 + this.t + this.ha; }
  get hid() { return this.L < this.L0 * .32; }
  get rad() { return this.hid ? this.r * .8 : this.r; }
  /* where the head is now, and how fast it goes */
  place() { let x, y; const f = this.fly; if (f) { const k = f.t / f.n; x = mix(f.x, this.at(0, BH + this.L0 + this.hr)[0], k); y = mix(f.y, FL - BH - this.L0 - this.hr, k) - Math.sin(k * PI) * f.h; } else { const [nx, ny] = this.neck(), w = this.tip(); x = nx + Math.sin(w) * this.hr; y = ny - Math.cos(w) * this.hr; } this.pvx = x - this.hx; this.pvy = y - this.hy; this.hx = x; this.hy = y; }
  /* push the head with a speed in stage units */
  push(ix, iy) { const w = this.a * this.dir + this.t, R = Math.max(70, this.L + this.hr); this.va += this.dir * (ix * Math.cos(w) + iy * Math.sin(w)) / R; this.vL += ix * Math.sin(w) - iy * Math.cos(w); this.vha -= ix * .006; }
  squash(k, ang) { this.sq = k; this.vsq = 0; this.sa = ang; }
  get home() { return this.g.every((g) => !g.st); }
  get aim() { return clamp(this.a / .3, -1, 1); }

  step(b) {
    const w = M.rule, d = this.dmg, moon = w.moon ? .45 : 1;
    if (this.boss && d > .45 && !this.rage && !this.off) { this.rage = 1; word('TAHTA ÇILDIRDI!', W / 2, 160, 36, '#ff8a3c', 80); Snd.tone(90, 300, .6, 'sawtooth', .12); quake(10); } if (this.rage && !this.off && Loop.tick % 3 === 0) flame(this.hx + rnd(-40, 40), this.hy - this.hh * .4, 14);
    if (this.stun) this.stun--; if (this.lock) this.lock--; if (this.fly && ++this.fly.t > this.fly.n) { this.fly = null; this.vL = -9; this.squash(-.3, 0); Snd.boing(); puff(this.x, FL - BH, 5); }
    const can = !this.off && !this.fly && !this.stun && !this.lock && this.up > 24 && !M.wait && this.team < 2; this.up++;
    // button: down = hide and charge, up = punch
    const want = can && b.d; if (want && !this.held && (b.hit || this.stale)) { this.held = true; this.ch = 0; this.vL -= 9; Snd.tone(420, 210, .09, 'triangle', .09); }
    this.stale = !can && b.d; // a button that was already down counts again as soon as the boxer can move
    if (this.held) { if (!can) { this.held = false; this.ch = 0; } else { if (this.home) { this.ch++; if (this.rage && this.ch < FULL - 2 && this.ch % 3 === 0) this.ch++; if (this.ch % 7 === 0 && this.ch < FULL) Snd.tone(240 + this.ch * 7, 250 + this.ch * 8, .04, 'square', .025); if (this.ch === FULL) { Snd.tone(900, 1300, .1, 'triangle', .1); ring(this.hx, this.hy, 70, '#ffd23e'); } } if (!b.d || this.ch > LATE) { const late = b.d; this.held = false; if (late) this.stale = false; if (this.home) this.fire(late); else this.vL += 7; } } }
    // spring length
    const goal = this.lid > 0 ? -52 * (this.hh / 175) : this.flat ? -30 : this.held ? -44 * (this.hh / 175) : this.L0 * (1 + d * .75) + (this.joy ? Math.sin(M.t * .3) * 34 : 0), kL = (this.held ? .3 : .13) * (this.held ? 1 : moon); if (this.flat) this.flat--;
    this.vL += (goal - this.L) * kL; this.vL *= this.held || this.lid ? .66 : this.off ? .93 : .85; this.L += this.vL; const top = this.L0 * 2.1 + 40; if (this.L > top) { this.L = top; this.vL *= -.4; } if (this.L < -60) { this.L = -60; this.vL = Math.abs(this.vL) * .3; }
    // lean: a pendulum that keeps swinging by itself; looser springs swing wider and slower
    const ka = (.0074 - d * .0036) * (this.off ? 2.5 : 1) * (this.team === 2 ? .6 : 1) * (w.moon ? .6 : 1) * (w.len ? .65 : 1), A = this.off ? .5 : (this.team === 2 ? .12 : .31) + d * .42, e = this.a * this.a + this.va * this.va / ka;
    this.va -= this.a * ka; this.va += this.va * .034 * clamp((A * A - e) / (A * A), -1.2, 1); if (Math.abs(this.va) < .001 && Math.abs(this.a) < .03) this.va = .004 * sgn(Math.sin(this.luck)); if (M.wind) this.va += M.wind * this.dir;
    this.a += this.va; if (Math.abs(this.a) > 1.5) { this.a = 1.5 * sgn(this.a); this.va *= -.5; }
    // the head itself turns late and squashes
    this.vha += -this.ha * .09 - this.va * .16 * this.dir; this.vha *= .87; this.ha = clamp(this.ha + this.vha, -1.1, 1.1); this.vsq += -this.sq * .2; this.vsq *= .8; this.sq = clamp(this.sq + this.vsq, -.48, .4);
    // box: slides, hops, tilts
    if (this.team < 2) {
      const ov = this.vx; this.x += this.vx; if (this.y > 0 || this.vy > 0) { this.vy -= w.moon ? .2 : .55; this.y += this.vy; if (this.y <= 0) { this.y = 0; const v = -this.vy; if (w.rubber && !this.lid) { this.vy = clamp(v * .97, 7.5, 13); Snd.boing(); this.vL -= 6; this.vt += rnd(-.02, .02); puff(this.x, FL, 4); } else { this.vy = v > 3 ? v * .35 : 0; if (v > 2.4) { Snd.land(Math.min(1, v / 7)); puff(this.x, FL, 3); this.vL -= v * .7; } } } } else this.vx *= w.ice ? .988 : .9;
      if (w.rubber && !this.lid && !this.y) this.vy = 8;
      const lo = this.dir > 0 ? ROPE : ROPE, hi = W - ROPE; if (this.x < lo || this.x > hi) { const s = this.x < lo ? 0 : 1, v = Math.abs(this.vx); this.x = s ? hi : lo; M.rope[s] = Math.min(46, v * 4.5); this.vx = (s ? -1 : 1) * Math.min(15, v * (v > 3 ? 1.05 : .4)); if (v > 4) { Snd.tone(90, 240, .16, 'triangle', .3); Snd.tone(240, 120, .2, 'sine', .15, .1); this.vy = Math.max(this.vy, 3); this.va += .05; quake(5); if (v > 6) quip('HALAT!', this.x, FL - 170, 24, '#ffd9a8', 34); } }
      this.va -= clamp((this.vx - ov) * this.dir * .006, -.04, .04); this.vt += -this.t * .12; this.vt *= .84; this.t += this.vt;
      if (!M.wait && this.up > 30 && !this.off) { const f = foeOf(this), gap = Math.abs(f.x - this.x); if (gap > (w.close || 300) && !this.y && M.t % 26 === 0) { this.vx += this.dir * (w.ice ? 1.2 : 2.7); if (!w.rubber) this.vy = 2.3; } }
    }
    this.place(); if (!this.off && !this.fly && !this.lid) { const e = this.hx < 58 ? 0 : this.hx > W - 58 ? 1 : -1, v = this.pvx * (e ? 1 : -1); if (e >= 0) { this.push((e ? -1 : 1) * (v > 0 ? v * 1.7 + 1 : .6), 0); if (v > 4) { M.rope[e] = 40; this.squash(-.3, 0); Snd.bonk(); Snd.tone(90, 240, .16, 'triangle', .25); sparks(this.hx, this.hy, 6); } } }
    for (const g of this.g) this.gloveStep(g); if (this.off) headOff(this);
  }

  /* the way of a punch: from the box, bent over a control point, to its end. All relative to the glove hole. */
  path(pow, n, i = 0) {
    const w = M.rule, k = this.hh / 175, up = BH - 50 + this.L0 + this.hr, low = up - (this.L0 + this.hr - 28 * k) * .62, reach = (mix(150, 330, pow) * (n > 0 ? 1 + n * .12 : 1) + (w.long || 0)); if (w.over) n = -1; if (i) n = clamp(n + (n > 0 ? -1 : 1), -1, 1);
    const loop = Math.max(0, -n), flat = Math.max(0, n), ey = n > 0 ? mix(up - 6, low, flat) : mix(up - 6, up - 34, loop) - (w.over ? 40 : 0), cy = mix(ey, ey + 210, loop), cx = reach * mix(.34, .52, loop); return [cx * this.dir, -cy, reach * this.dir, -ey];
  }
  fire(late) {
    const pow = late ? .2 : clamp(this.ch / FULL, 0, 1), n = this.aim, w = M.rule; this.ch = 0; this.vL += 9 + 9 * pow; this.vx += this.dir * (2 + 3.6 * pow) * (w.ice ? .7 : 1); if (!w.rubber) this.vy = Math.max(this.vy, 2 + 2.4 * pow); this.va += .02 + .022 * pow; this.vt += this.dir * -.03 * pow; this.seen = 0; this.outT = M.t;
    this.g.forEach((g, i) => { const p = this.path(i ? pow * .85 : pow, n, i); g.st = 1; g.t = i ? -.7 : 0; g.pow = pow; g.n = w.over ? -1 : i ? clamp(n + (n > 0 ? -1 : 1), -1, 1) : n; [g.cx, g.cy, g.ex, g.ey] = p; g.dur = (11 + pow * 4 + Math.max(0, -g.n) * 6) * (w.slowG || 1) * (1.09 - this.st.hiz * .03); g.sl = 0; });
    Snd.boing(); Snd.throw(); puff(this.x - this.dir * 40, FL, 3); if (late) quip('KAÇTI!', this.hx, this.hy - 80, 24, '#ffd9a8', 34); else if (pow >= 1) { sparks(...this.muzzle(), 9, '#ffd23e', 7); quake(4); }
  }
  gloveStep(g) {
    if (g.st === 5) return M.rule.slap ? M.rule.slap(this, g) : (g.st = 3); if (g.st === 6) return M.rule.back ? M.rule.back(this, g) : (g.st = 3);
    const [mx, my] = this.muzzle(g.i), w = M.rule, ox = g.x, oy = g.y; g.R = 37 * (w.gr || 1);
    if (g.st === 1) {
      g.t += 1 / g.dur; const t = clamp(g.t, 0, 1), s = 1 - Math.pow(1 - t, 1.5), q = 1 - s; g.s = s; g.x = mx + 2 * s * q * g.cx + s * s * g.ex; g.y = my + 2 * s * q * g.cy + s * s * g.ey; g.vx = g.x - ox; g.vy = g.y - oy; if (hyp(g.vx, g.vy) > 1.5) g.a = Math.atan2(g.vy, g.vx); if (g.pow > .85 && Loop.tick % 2) flame(g.x - g.vx * .4, g.y - g.vy * .4, 10);
      if (!M.wait) for (const f of M.men) if (f !== this && !f.off && !f.fly && f.up > 20 && hyp(f.hx - g.x, f.hy - g.y) < f.rad + g.R) { strike(this, f, g); break; }
      if (g.st === 1 && g.t >= 1) { g.st = 2; g.m = 5 + g.pow * 17; if (g.pow > .45 && !M.wait) { this.lock = Math.round(g.m + 4); this.va += .035 + .03 * g.pow; Snd.tone(300, 120, .25, 'triangle', .12); if (w.boom !== 1) quip('ISKA!', this.hx, this.hy - 92, 24, '#fff', 30); } if (w.miss) w.miss(this, g); }
    } else if (g.st === 2) { g.m--; const j = Math.sin(g.m * 1.5) * 5; g.x += (mx + g.ex * 1.05 - g.x) * .3; g.y += (my + g.ey + j - g.y) * .4; if (g.m <= 0) { g.st = 3; g.m = 0; g.vx = -this.dir * 6; g.vy = 0; } }
    else {
      const tx = mx + this.dir * (20 + (this.held ? -8 + Math.sin(M.t * 1.7) * Math.min(3, this.ch * .06) : 0)), ty = my + Math.sin(M.t * .11 + this.luck + g.i) * 4, k = g.st ? .05 + g.m * .004 : .2; g.vx += (tx - g.x) * k; g.vy += (ty - g.y) * k; g.vx *= .74; g.vy *= .74; g.x += g.vx; g.y += g.vy; if (g.y > FL - 18) g.y = FL - 18;
      const to = this.held ? Math.atan2(...this.point()) : this.dir > 0 ? 0 : PI; g.a = turn(g.a, to, g.st ? .1 : .3); if (g.st && ++g.m > 9 && hyp(tx - g.x, ty - g.y) < 26) { g.st = 0; Snd.tone(180, 130, .05, 'triangle', .08); }
    }
  }
  point() { const p = this.path(.6, this.aim); return [p[1], p[0]]; }
}
/* the same words come again and again, so their pictures are kept */
{ const make = textStamp, kept = new Map(); let no = -1; textStamp = (s, size, col, edge) => { if (no !== sizeNo || kept.size > 60) { kept.clear(); no = sizeNo; } size = Math.round(size / 3) * 3; const k = s + size + col + edge; if (!kept.has(k)) kept.set(k, make(s, size, col, edge)); return kept.get(k); }; }
/* a big word that looks for a free place, so words don't cover each other */
const say = (s, x, y, size, col, life) => { y = Math.max(y, 98); for (const w of WORDS) if (w.t < 40 && Math.abs(w.x - x) < 230 && Math.abs(w.y - w.t * .35 - y) < 36) y = w.y - w.t * .35 + (w.y > 150 ? -40 : 40); word(s, x, y, size, col, life); };
/* a word that only comes when no other one is fresh */
const quip = (s, x, y, size, col, life) => { if (!WORDS.some((w) => w.t < 26 && Math.abs(w.x - x) < 260)) word(s, x, y, size, col, life); };
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, foeOf = (b) => M.men[1 - b.team];

/* ---------- a glove meets a head ---------- */
function strike(b, f, g) {
  const w = M.rule, p = g.pow, d = b.dir, me = b.team === 0 && M.humans === 1, counter = f.team < 2 && !f.hid && f.g.some((q) => q.st === 2 || q.st === 6) || (f.g.some((q) => q.st === 1) && M.t - f.outT > 7), box = f.hid || f.held, hx = (g.x + f.hx) / 2, hy = (g.y + f.hy) / 2, loop = g.n < -.45;
  let dmg = mix(.07, .27, p) * (loop ? 1.3 : 1) * (.88 + b.st.guc * .04) * (1.09 - f.st.zip * .03) * (w.dmg || 1) * (counter ? 1.5 : 1) * (box ? 1.15 : 1) * (f.boss ? .92 : 1) * (b.kick || 1);
  const v = (9 + 13 * p) * (loop ? .8 : 1); f.push(d * v, box ? -20 : loop ? 9 : -3); f.vha += d * (.12 + .16 * p); f.squash(-.26 - .2 * p, g.a); if (f.team < 2) { f.vx = f.vx * .3 + d * (3.5 + 9 * p) * (w.kb ?? 1); if (!w.rubber) f.vy = Math.max(f.vy, 2 + 3 * p); f.vt += d * (.04 + .05 * p); f.stun = Math.round(12 + 14 * p); f.held = false; f.ch = 0; }
  g.st = 3; g.m = 0; g.vx = -d * 13; g.vy = -5; b.vx *= .4; b.combo++; f.combo = 0;
  freeze(Math.round(3 + 4 * p)); quake(5 + 9 * p); hitSound(b, p); sparks(hx, hy, 6 + p * 7, '#ffe08a', 9); if (p > .35) bits(hx, hy, 3 + p * 5, ['#fff', '#fffbe8'], 9, .3, 8, 60); bits(f.hx, f.hy - 40, 5, ['#8fdcff', '#c8f0ff'], 7, .28, 6, 40); if (p > .6 || counter) ring(hx, hy, 80 + p * 40, '#fff');
  if (f.team === 2) { word(pick(['PAT!', 'GİT!', 'AL!']), hx, hy - 60, 28, '#ffd9a8', 34); f.last = b; return; }
  dmg = Math.min(dmg, .6); if (w.hit) dmg = w.hit(b, f, g, dmg) ?? dmg; f.dmg += dmg;
  if (me) { count('hit'); if (counter) { count('counter'); M.coins++; } if (box) count('mantar'); }
  if (f.dmg >= 1) return knockout(f, b, d, p);
  const txt = counter ? 'TAM KARŞILIK!' : box ? pick(['MANTAR!', 'TAK TAK!', 'ÇIK DIŞARI!']) : w.say ? pick(w.say) : loop ? pick(['TEPEDEN!', 'KÜT!']) : p > .75 ? pick(['GÜÜM!', 'BOOM!', 'KÜTT!']) : p > .3 ? pick(['ÇAT!', 'PAT!', 'GÜM!']) : pick(['TIK!', 'PIT!', 'ŞAP!']); say(txt, f.hx, f.hy - f.hh * .5 - 22, 24 + p * 14 + (counter || box ? 4 : 0), counter ? '#7fe3ff' : box ? '#ff8fd0' : p > .75 ? '#ffd23e' : '#fff', 46);
  if (counter) { slow(20, .4); Snd.bonk(); } if (f.dmg > .72 && !f.warn) { f.warn = 1; Snd.tone(200, 700, .3, 'sawtooth', .05); }
}
/* the sound of a spring that keeps on shaking */
const twang = (p) => { for (let i = 0; i < 5; i++) Snd.tone(i % 2 ? 210 : 330, i % 2 ? 330 : 210, .06, 'triangle', (.05 + p * .07) * (1 - i * .17), .05 + i * .058); };
function hitSound(b, p) { const w = M.rule, k = w.glove || b.glove; twang(p); if (w.snd) return w.snd(p); Snd.punch(.55 + p * .45); if (k === 'tava') { Snd.tone(610, 600, .5, 'triangle', .22); Snd.tone(1370, 1360, .35, 'sine', .1); } else if (k === 'ordek') { Snd.tone(700, 1250, .07, 'sawtooth', .09); Snd.tone(1200, 620, .12, 'sawtooth', .08, .07); } else if (k === 'pompa') { Snd.tone(150, 620, .09, 'sine', .3); Snd.noise(.05, .2, 1500, 500, 'bandpass', 2, .08); } else if (k === 'karpuz') Snd.splat(); else if (k === 'altin') Snd.tone(1560, 1540, .4, 'sine', .1); else if (k === 'kaktus') Snd.tone(1900, 900, .07, 'square', .05); else if (k === 'pelus') Snd.tone(500, 900, .1, 'sine', .15); if (p > .7) Snd.tone(75, 34, .35, 'sine', .5); }

/* the head leaves the spring */
function knockout(f, b, d, p) {
  if (M.wait || f.off) return; const glass = Math.random() < .4; f.held = false; f.off = { x: f.hx, y: f.hy, vx: d * rnd(7, 13), vy: -rnd(9, 13), a: f.tip(), va: d * rnd(.2, .4), z: 0, glass, n: 0, t: 0, gx: clamp(f.hx + d * rnd(20, 120), 230, W - 230) }; f.g.forEach((g) => { if (g.st === 1) { g.st = 3; g.m = 0; } });
  f.L = f.L0 * 2; f.vL = 14; f.va += d * f.dir * .22; f.squash(-.4, 0); freeze(9); slow(62, .3); quake(20); Snd.slam(); Snd.tone(300, 1500, .5, 'triangle', .16); Snd.tone(90, 700, .16, 'sine', .4); ring(f.hx, f.hy, 170, '#ffd23e'); ring(f.hx, f.hy, 90, '#fff'); sparks(f.hx, f.hy, 18, '#ffe08a', 14); bits(f.hx, f.hy, 20, ['#fff', '#ffd23e', KITCOL[f.kit]], 12, .2, 9, 90);
  word(pick(['KAFA UÇTU!', 'KAFA GİTTİ!', 'FIRLADI!', 'TIPA GİBİ!']), W / 2, 150, 50, '#ffd23e', 95); point(b.team);
}
function point(team) {
  const m = M, b = m.men[team]; m.sc[team]++; m.wait = 165; b.joy = 1; b.held = false; b.lock = b.stun = 0; m.last = team; Snd.cheer(m.sc[team] >= GOAL ? 1.5 : 1); if (team === 0 && m.humans === 1) { m.coins++; count('ko'); if (b.dmg < .01) { count('perfect'); m.coins += 2; } } if (b.dmg < .01) word('TERTEMİZ!', b.x, FL - 60, 28, '#7be495', 80);
  if (m.sc[team] >= GOAL) { m.over = 1; m.wait = 230; }
}
/* a loose head: bounces on ropes, floor and heads, or flies into the camera */
function headOff(f) {
  const o = f.off, w = M.rule; o.t++;
  if (o.glass) {
    if (o.t < 34) { const k = o.t / 34; o.z = k * k; o.x += (o.gx - o.x) * .07; o.y += (225 - o.y) * .09 - 3 * (1 - k); o.a += o.va * .8; if (o.t === 33) { quake(24); freeze(8); Snd.boom(); Snd.noise(.35, .4, 6000, 2500, 'highpass', .7); word('ÇATLADI!', o.x, 470, 44, '#fff', 70); o.a = rnd(-.5, .5); f.squash(-.3, PI / 2); } return; }
    o.z = 1; if (o.t > 60) { o.y += Math.min(4.2, (o.t - 60) * .07); o.a += .004; if (o.t % 9 === 0) Snd.tone(900 + rnd(-80, 80), 700, .08, 'sine', .035); } return;
  }
  o.vy += w.moon ? .1 : .42; o.x += o.vx; o.y += o.vy; o.a += o.va; const r = f.r * .92;
  if (o.y > FL + 12 - r) { o.y = FL + 12 - r; if (o.vy > 2.5) { Snd.bonk(); puff(o.x, FL + 8, 6); f.squash(-Math.min(.4, o.vy * .035), PI / 2); if (o.vy > 7) { quake(7); quip(pick(['BOINK!', 'TOK!', 'AH!']), o.x, o.y - 70, 26, '#fff', 30); } } o.vy *= -.66; if (Math.abs(o.vy) < 1.2) o.vy = 0; o.vx *= .985; o.va = o.va * .5 + o.vx / r * .5; }
  if (o.x < 60 || o.x > W - 60) { const s = o.x < 60 ? 0 : 1; o.x = s ? W - 60 : 60; o.vx *= -.95; o.va *= -1; M.rope[s] = 34; Snd.tone(90, 240, .16, 'triangle', .3); }
  for (const q of M.men) if (q !== f && !q.off && !q.fly) { const dx = o.x - q.hx, dy = o.y - q.hy, z = hyp(dx, dy) || 1, R = f.r + q.r; if (z < R) { o.x = q.hx + dx / z * R; o.y = q.hy + dy / z * R; const n = (o.vx * dx + o.vy * dy) / z; if (n < 0) { o.vx -= 1.8 * n * dx / z; o.vy -= 1.8 * n * dy / z; q.push(n * dx / z * .9, n * dy / z * .5); q.squash(-.25, Math.atan2(dy, dx)); if (n < -3) { Snd.bonk(); quip('TOK!', o.x, o.y - 60, 28, '#fff', 30); sparks((o.x + q.hx) / 2, (o.y + q.hy) / 2, 8); } } } }
}

/* ---------- match and rounds ---------- */
function newMatch(o, idle) {
  const guest = pick(Object.keys(KISI).filter((q) => q !== o.teams[0].kim[0] && q !== o.teams[1].kim[0])); load(['o-' + guest]); M = { ...o, guest, idle, sc: [0, 0], coins: 0, men: [], round: 0, rope: [0, 0], next: Bag(RULES), over: 0, wait: 0, t: 0, rule: RULES[0], len: 0 }; FX.length = WORDS.length = 0; newRound(true); if (!idle) { Snd.whistle(); Snd.hall(true); }
}
function newRound(first) {
  const m = M, r = m.rule = m.force ? RULES.find((q) => q.id === m.force) : first ? RULES[0] : m.next(), gap = r.near || 190; m.round++; m.t = 0; m.wait = 0; m.soft = 0; m.wind = 0; m.lit = 0; m.swapT = 0; WORDS.length = 0;
  m.men = m.teams.map((t, k) => new Boks({ team: k, kim: t.kim[0], kit: t.kit, dir: k ? -1 : 1, x: W / 2 + (k ? gap : -gap), a: k ? .2 : .2, va: 0, boss: t.boss, big: t.boss ? 1.16 : 1, glove: t.glove || 'klasik', kick: t.boss ? .93 : k && m.humans === 1 && !m.idle ? clamp(.7 + m.level * .6, 0, 1) : 1 }));
  if (r.on) r.on(m); if (!m.idle || !first) Banner.show(r.ad, r.alt);
}
function step() {
  const m = M; if (!m) return; m.t++; const r = m.rule, a = m.men[0], b = m.men[1]; if (!m.idle && !m.over && m.t % 9 === 0) Snd.drum((m.t / 9) | 0);
  // the boxes rattle, then the heads jump out
  if (m.t < 40) for (const q of m.men) { q.t = Math.sin(m.t * 1.3 + q.team) * .05 * Math.min(1, m.t / 20); q.vt = 0; if (m.t % 8 === 0) Snd.tone(120, 90, .04, 'triangle', .1); q.up = 0; }
  if (m.t === 40) { for (const q of m.men) { q.lid = 0; q.vL = 26; q.vy = 5; q.y = 1; q.up = 1; bits(q.x, FL - BH, 12, [KITCOL[q.kit] || '#ffd23e', '#ffd23e', '#fff'], 8, .2, 8, 60); } Snd.boing(); Snd.tone(200, 900, .2, 'triangle', .2); quake(6); }
  if (r.step && m.t > 40) r.step(m);
  for (let i = 0; i < m.men.length; i++) { const q = m.men[i < 2 && m.t % 2 ? 1 - i : i]; q.step(q.team < 2 && !m.over ? BTN[q.team] : NONE); } // who goes first changes every tick, to be fair
  for (let i = 0; i < 2; i++) m.rope[i] *= .8;
  meet(a, b);
  // nobody falls: all springs go soft, so somebody will
  if (m.t > 940 && !m.wait) { if (!m.soft) { m.soft = 1; word('YAYLAR GEVŞEDİ!', W / 2, 170, 36, '#ff8a6b', 90); Snd.sad(); } for (const q of [a, b]) q.dmg = Math.min(.985, q.dmg + .002); if (m.t > 1500) { const f = a.dmg === b.dmg ? pick([a, b]) : a.dmg > b.dmg ? a : b; knockout(f, foeOf(f), foeOf(f).dir, 1); } }
  if (m.wait && --m.wait === 0) { m.len += m.t; if (m.over) { if (m.idle) return Def.idle(); Snd.hall(false); return matchOver(m.sc, m.coins); } newRound(); }
}
const NONE = { d: 0, hit: 0, up: 0 };
/* gloves against gloves, heads against heads, box against box */
function meet(a, b) {
  const m = M, w = m.rule;
  for (const g of a.g) for (const q of b.g) if (g.st === 1 && q.st === 1 && hyp(g.x - q.x, g.y - q.y) < (g.R + q.R) * .52) { for (const [z, s] of [[g, a], [q, b]]) { z.st = 3; z.m = 0; z.vx = -s.dir * 16; z.vy = rnd(-14, -6); s.vx = -s.dir * (3 + 4 * z.pow); s.vt -= s.dir * .06; s.va -= .06; } const x = (g.x + q.x) / 2, y = (g.y + q.y) / 2; Snd.rim(); Snd.punch(.8); Snd.tone(1500, 1480, .5, 'triangle', .1); freeze(6); quake(9); sparks(x, y, 22, '#fff', 12); ring(x, y, 100, '#ffd23e'); word('ÇIN!', x, y - 46, 40, '#ffd23e'); if (m.humans === 1) count('clang'); }
  for (let i = 0; i < m.men.length; i++) for (let j = i + 1; j < m.men.length; j++) {
    const p = m.men[i], q = m.men[j]; if (p.off || q.off || p.fly || q.fly || p.lid || q.lid) continue; const dx = q.hx - p.hx, dy = q.hy - p.hy, z = hyp(dx, dy) || 1, R = p.rad + q.rad; if (z >= R) continue;
    const nx = dx / z, ny = dy / z, rel = (p.pvx - q.pvx) * nx + (p.pvy - q.pvy) * ny, k = (R - z) * .1; p.push(-nx * k, -ny * k * .3); q.push(nx * k, ny * k * .3); if (rel > 1) { const e = Math.min(16, rel) * .85; p.push(-nx * e * (p.team === 2 ? .5 : 1), -ny * e * .3); q.push(nx * e * (q.team === 2 ? .5 : 1), ny * e * .3); }
    if (rel > 7 && !m.wait && (m.bonkT || 0) < Loop.tick) { m.bonkT = Loop.tick + 16; const v = Math.min(1, (rel - 6) / 12), mid = p.team === 2 || q.team === 2; Snd.bonk(); Snd.punch(.4 + v * .5); freeze(3 + v * 3); quake(5 + v * 8); sparks(p.hx + nx * p.r, p.hy + ny * p.r, 12); p.squash(-.25 - v * .15, Math.atan2(ny, nx)); q.squash(-.25 - v * .15, Math.atan2(ny, nx)); quip(mid ? pick(['TOS!', 'KÜT!']) : 'KAFA KAFAYA!', p.hx + nx * p.r, p.hy - 90, mid ? 32 : 26, '#ffd23e'); if (m.humans === 1 && !mid) count('bonk');
      for (const s of [p, q]) if (s.team < 2) { s.dmg += mid ? .1 + v * .2 : .05; s.stun = 10; s.held = false; if (mid) s.vx -= s.dir * (3 + v * 6); if (s.dmg >= 1) { if (mid) knockout(s, foeOf(s), -s.dir, 1); else s.dmg = .98; } } }
  }
  const c = m.men[2]; if (c) for (const q of [a, b]) { const s = q.x < c.x ? -1 : 1; if (Math.abs(q.x - c.x) < 142) { q.x = c.x + s * 142; q.vx *= -.5; } }
  const lim = 142, dx = b.x - a.x, gap = Math.abs(dx); if (gap < lim) { const n = dx < 0 ? -1 : 1, p = (lim - gap) / 2, rel = (a.vx - b.vx) * n; a.x -= n * p; b.x += n * p; if (rel > 0) { a.vx -= n * rel * .8; b.vx += n * rel * .8; if (rel > 4) { Snd.board(); puff((a.x + b.x) / 2, FL - 50, 4); } } }
}

/* ---------- computer player ----------
   It sees the game some ticks late, then picks: hide and hit back, a quick punch, or a charged one. Habits (hb) come from the rival list. */
const HAB = { duck: .5, wait: 1, big: .5, spam: 0 };
robot = (team) => {
  const m = M; if (!m || !m.men[team]) return 0; const b = m.men[team], f = foeOf(b), L = Math.pow(m.idle ? .5 : m.level, .56), h = { ...HAB, ...(m.idle ? {} : m.hb) }, q = (b.eye ||= []); q.push([f.held, f.ch, Math.max(...f.g.map((g) => g.st)), f.hid, f.aim]); const see = q.length > 34 - 20 * L ? q[q.length - 1 - Math.round(33 - 21 * L)] || q[0] : q[0]; if (q.length > 40) q.shift();
  if (m.wait || b.stun || b.lock || b.up < 30 || b.off || b.fly) { b.mode = 0; b.rest = b.rest || rnd(2, 40 - 30 * L); return 0; } const gap = Math.abs(f.x - b.x);
  const [held, ch, out, hid] = see, need = clamp((gap - 46 - b.r - 26 - 150) / 190, 0, 1);
  if (!b.mode) { // head up
    if (b.rest > 0) b.rest--;
    if (((held && ch > 14) || out === 1) && !b.dared) { b.dared = 1; if (Math.random() < h.duck * (.15 + L * .85)) { b.mode = 2; b.hold = 0; return 1; } } if (!held && !out) b.dared = 0;
    if (b.home && (b.rest <= 0 || (out === 2 && Math.random() < .02 + L * .22))) { b.mode = 1; b.hold = 0; b.goal = Math.round(FULL * clamp(Math.random() < h.spam ? rnd(0, .15) : (Math.random() < h.big ? rnd(.7, 1.05) : need + rnd(-.05, .25)) + rnd(-.5, .3) * (1 - L), .05, 1.1)); b.smart = Math.random() < Math.pow(L, 2.4) * .52; return 1; } return 0;
  }
  b.hold++;
  if (b.mode === 2) { // hidden: wait until the punch has gone over, then hit back
    const over = out >= 2 || (out === 1 && Math.random() < .12) || b.hold > 60 + rnd(0, 20); if (over && Math.random() < .12 + L * .5) { b.mode = 0; b.rest = mix(50, 16, L) * h.wait * rnd(.6, 1.4); return 0; } return 1;
  }
  // charging. A clever one waits until the other is open and aims low at a hidden head; the others let go when it is strong enough
  const n = b.aim; if (b.smart) { const open = out >= 2 || (!held && !out), fit = hid || held ? n > .4 : n > -.3; if ((b.ch >= (need + .1) * FULL && fit && b.ch > (open ? 14 : 30)) || b.ch > 84) { b.mode = 0; b.rest = rnd(4, 14) * h.wait; return 0; } return 1; }
  const fit = gap < 250 ? n > -.35 : hid ? n > .4 : n > -.8, ok = b.ch >= b.goal && (Math.random() > .25 + L * .6 || fit); if (ok || b.ch > b.goal + 34) { b.mode = 0; b.rest = mix(85, 15, L) * h.wait * rnd(.5, 1.5); return 0; } return 1;
};
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const R = (kim, level, note, glove, hb) => ({ kim: [kim], kit: 'mavi', level, note, glove, hb });
{ const f = V.kadro; V.kadro = () => f().replace('Zıplama', 'Yay').replace('Takımları seç', 'Boksörleri seç').replace('Takımını seç', 'Boksörünü seç'); for (const k in KITS) IMG['f-' + k] = { width: 0 }; }
const GLOVES = { klasik: ['Klasik', 0], tava: ['Tava', 30], pelus: ['Peluş', 50], pompa: ['Pompa', 70], ordek: ['Ördek', 100], kaktus: ['Kaktüs', 130], karpuz: ['Karpuz', 170], altin: ['Altın', 250] };
function boot() {
  fit(); Menu({
    id: 'yayli-yumruk', title: 'Yaylı Yumruk', logo: 'Yaylı<em>Yumruk</em>', team: 1, noKits: true, balls: GLOVES, ballsName: 'Eldivenler', icon: (k) => iconOf(glovePic(k, 'kirmizi')()), act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Basılı tut: kutuya saklan. Bırak: yumruk!',
    daily: [['ko', 8, '8 kafa uçur'], ['counter', 5, '5 tam karşılık ver'], ['mantar', 10, '10 kez kutudaki kafaya vur'], ['hit', 40, '40 yumruk tuttur'], ['perfect', 2, '2 raundu hasarsız al'], ['clang', 3, '3 kez eldivenleri çarpıştır'], ['bonk', 12, '12 kez kafa kafaya gir']],
    stats: [['ko', 'Uçan kafa'], ['hit', 'Yumruk'], ['counter', 'Karşılık'], ['mantar', 'Mantar'], ['perfect', 'Hasarsız raunt']],
    rivals: [R('tosun', .05, 'Hiç saklanmaz', 'klasik', { duck: 0, big: .3 }), R('panik', .15, 'Durmadan saklanır', 'pelus', { duck: 1, wait: 1.3 }), R('kaan', .25, 'Hızlı hızlı vurur', 'klasik', { spam: .8, wait: .6 }), R('koca', .34, 'Hep en sertini dener', 'karpuz', { big: 1, duck: .3 }), R('elif', .43, 'Yerinde duramaz', 'pompa', { spam: .5, wait: .5, duck: .4 }), R('bilgin', .52, 'Bekler, karşılık verir', 'klasik', { duck: 1, big: .2 }), R('tarik', .6, 'Bağırır ve saldırır', 'tava', { wait: .4, duck: .25 }), R('kirpi', .68, 'Dikenli eldiveni var', 'kaktus', { big: .7, duck: .6 }), R('limon', .76, 'Ekşi ama hızlı', 'ordek', { spam: .4, wait: .5, duck: .7 }), R('pilot', .84, 'Tam gaz yumruk', 'tava', { big: .8, wait: .5, duck: .6 }), R('yilan', .92, 'Saklanır ve ısırır', 'kaktus', { duck: 1, wait: .6 }), R('tahta', 1, 'Son patron: dev kafa', 'altin', { duck: .8, big: .6, wait: .7 })],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load(k.slice(0, 2).map((n) => 'o-' + n)).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .6, teams: [{ kim: [k[0]], kit: 'kirmizi', ad: '' }, { kim: [k[1]], kit: 'mavi', ad: '' }] }, true); humans = 0; } }); },
    start(o) {
      humans = DEMO ? 0 : o.humans; const solo = o.mode !== 'iki', r = o.mode === 'turnuva' && Def.rivals[next.i], own = Mine.balls.filter((k) => k !== Mine.ball); o.teams[0].glove = Mine.ball; o.teams[1].glove = r ? r.glove : solo ? pick(Object.keys(GLOVES)) : own.length ? pick(own) : 'klasik';
      if (solo) { o.teams[0].kit = 'kirmizi'; o.teams[1].kit = 'mavi'; } o.hb = r ? r.hb : solo ? pick(Def.rivals).hb : {}; o.teams[1].boss = !!r && r.kim[0] === 'tahta'; newMatch(o, false);
    }
  });
}
load(['a-ring', 'a-salon', 'kutu-kirmizi', 'kutu-mavi', 'kutu-kapak', 'yay', 'eldiven-kirmizi', 'eldiven-mavi', 'balik', 'cekic', 'pasta', ...Object.keys(GLOVES).slice(1).map((k) => 'eldiven-' + k)]).then(() => { background(arena); boot(); });
