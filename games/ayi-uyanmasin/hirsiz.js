'use strict';
/* The honey thief: a Kukla that sneaks on tiptoe, runs, freezes in silly poses and balances jars on the head. */
/* lane 0 = back path, 1 = front path. Both ways are 384 long, the front one lies 70 further to the right so that nobody hides behind the other */
const FLOORS = [396, 516], SIZES = [.82, .95], HOMES = [80, 150], PILES = [464, 534];
/* frozen poses. h: hands [front, back], f: feet [back, front] as [x, lift, turn], a lean, ha head tilt */
const POSES = [
  { ad: 'ağaç', a: 0, ha: .1, h: [[-34, 92], [36, 96]], f: [[-2, 0, 0], [6, 30, .3]] },
  { ad: 'balerin', a: .1, ha: -.2, h: [[-12, 104], [16, 104]], f: [[4, 0, 1], [-40, 34, -.9]], up: 8 },
  { ad: 'zombi', a: .12, ha: .3, h: [[62, 46], [66, 36]], f: [[-16, 0, 0], [16, 0, 0]] },
  { ad: 'çaydanlık', a: -.12, ha: -.15, h: [[-26, 6], [52, 74]], f: [[-10, 0, 0], [10, 0, 0]] },
  { ad: 'flamingo', a: .22, ha: -.35, h: [[-52, 50], [50, 52]], f: [[2, 0, 0], [-14, 36, 1]] },
  { ad: 'turna', a: -.05, ha: 0, h: [[-50, 84], [50, 88]], f: [[-6, 0, 0], [26, 40, -.3]] },
  { ad: 'süper', a: .3, ha: -.2, h: [[-24, 2], [58, 92]], f: [[-4, 0, .3], [-46, 22, 1.1]] },
  { ad: 'mısırlı', a: 0, ha: 0, h: [[-50, 30], [50, 66]], f: [[-22, 0, 0], [22, 0, 0]] },
  { ad: 'dab', a: .25, ha: .55, h: [[-48, 76], [24, 58]], f: [[-22, 0, 0], [20, 0, 0]] },
  { ad: 'kas', a: 0, ha: 0, h: [[-34, 66], [36, 66]], f: [[-20, 0, 0], [20, 0, 0]] }
];
const BOXED = { a: 0, ha: 0, h: [[-14, 40], [16, 40]], f: [[-10, 0, 0], [10, 0, 0]] };
class Hirsiz extends Kukla {
  constructor(o) {
    super({ headS: 1.22, s: SIZES[1], ...o }); this.FL = FLOORS[this.lane]; this.s0 = this.s; const g = this.st;
    this.quiet = 1.42 - g.zip * .14; this.top = 4.6 + g.hiz * .28; this.cap = g.guc > 2 ? 5 : 4; this.lag = .08 - g.guc * .005;
    this.jars = []; this.home = HOMES[this.lane]; this.pile = PILES[this.lane]; this.reset(this.home);
  }
  reset(x) { Object.assign(this, { m: 'yuru', x, y: this.FL - LEG * this.s, vx: 0, vy: 0, a: 0, va: 0, ko: 0, rise: 0, dir: 1, g: 0, tilt: 0, vt: 0, load: 0, took: 0, pose: null, still: 0, foot: 0, lit: 0, seen: 0, loud: 0, push: 0, bend: 0, t: 0, ground: true, joy: 0 }); }
  /* the act may make everybody tiny */
  size(k) { const s = this.s0 * k; if (s === this.s) return; this.s = s; this.pic = cache(() => this.make()); this.y = this.FL - LEG * s; }
  get moving() { return Math.abs(this.vx) > .75 || this.load > 0; }
  /* place along the path, the same for both lanes, so that the light treats them alike */
  get px() { return this.x - this.home + 115; }
  get free() { return this.m === 'yuru'; }
  /* place of the lowest jar */
  crown() { const n = this.neck(), a = this.a + this.ha, k = this.s * this.headS * this.st.h * .87 + (this.hat ? HATS[this.hat].u : 0) * this.s * .95; return [n[0] + Math.sin(a) * k, n[1] - Math.cos(a) * k, a]; }
  jarAt(i) { const [x, y, a] = this.crown(), h = i * STACK * this.s / .95 + JH * .5 * this.s; return [x + Math.sin(a) * h + this.tilt * (i + 1) * (i + 2) * 5, y - Math.cos(a) * h, a + this.tilt * (i + 1) * .5]; }
  freezePose(box) { this.pose = box ? BOXED : pick(POSES); this.still = 1; this.vsq = .06; }
  step(b, w) {
    this.t++; if (this.m === 'uc') { this.fly(w); return; } if (this.m !== 'yuru') { this.held(b, w); return; }
    const s = this.s, pv = this.vx, n = this.jars.length, hold = b.d && !w.wait, at = this.dir > 0 && this.x >= this.pile;
    if (this.stun) { this.stun--; }
    if (at) { // at the honey: hold = one more jar, let go = turn round
      this.vx *= .6; this.x = Math.min(this.x, this.pile + 4);
      if (hold && this.x >= this.pile) { this.g = 0; if (n < this.cap) { this.load++; if (this.load >= 21) { this.load = 1; w.take(this); if (this.jars.length >= this.cap) { this.dir = -1; this.load = 0; } } } } else { this.load = 0; if (n) { this.dir = -1; this.g = 0; } }
    } else {
      this.load = 0; const top = this.top * (w.speed || 1) * (1 - n * this.lag) * (this.cub ? .55 : 1);
      if (hold && !this.stun) { this.g = Math.min(1, this.g + 1 / 80); const e = this.g < .25 ? this.g * .5 : (this.g - .25) * 1.167 + .125; this.vx += (mix(1.9, top, clamp(e, 0, 1)) * this.dir - this.vx) * (w.slip ? .045 : .22); } else { this.g = Math.max(0, this.g - 1 / 12); this.vx *= w.slip ? .972 : .865; if (Math.abs(this.vx) < .12) this.vx = 0; }
      this.x += this.vx;
    }
    this.x += this.push; this.push *= .9; if (Math.abs(this.push) < .1) this.push = 0; if (this.x < 58) { this.x = 58; }
    // frozen or not
    if (!hold && Math.abs(this.vx) < 1.2 && !this.load) { if (!this.still) { this.freezePose(w.box); if (!w.idle) Cal.stop(this.team); } this.still++; } else { this.still = 0; this.pose = null; }
    this.walk(w); this.tower(pv, w);
    this.vha += -this.ha * .13 - (this.vx - pv) * .05; this.vha *= .84; this.ha = clamp(this.ha + this.vha, -.7, .7); this.vsq += -this.sq * .22; this.vsq *= .8; this.sq = clamp(this.sq + this.vsq, -.3, .3);
  }
  walk(w) {
    const s = this.s, v = Math.abs(this.vx), d = this.dir, run = clamp((v - 2.3) / 2.4, 0, 1), FL = this.FL, P = this.pose; let bob, tx, ty, k = .4;
    if (P) {
      const q = this.still, wob = Math.sin(q * .13 + this.ph) * Math.min(.2, q * .0011) + (this.lit ? Math.sin(q * 1.3) * .018 : 0); this.a += ((P.a * d + wob) - this.a) * .3; this.ha += ((P.ha * d * .8 - wob * 1.4) - this.ha) * .12; bob = -(P.up || 0) * s;
      P.f.forEach((p, i) => { const f = this.feet[i], u = p[0] * d * s + (p[1] ? wob * 50 * s : 0); f.x += (this.x + u - f.x) * k; f.y += (FL - p[1] * s + (p[1] ? wob * 40 : 0) - f.y) * k; f.a += (p[2] - f.a) * k; });
      this.hands.forEach((h, i) => { const p = P.h[i], [x, y] = this.at(p[0], p[1]); h.x += (x + wob * 60 * (i ? 1 : -1) - h.x) * k; h.y += (y + wob * 60 - h.y) * k; });
    } else {
      const old = Math.sin(this.foot), S = (13 + v * 5.2) * s; this.foot += (v * .052 + (v > .3 ? .03 : 0)) / s * .9; const q = this.foot; bob = (-Math.abs(Math.cos(q)) * mix(9, 6, run) + mix(8, 3, run)) * s;
      if (this.load) { bob = Math.sin(this.t * .5) * 3; this.a += (.18 * d - this.a) * .3; } else this.a += (mix(.2, .36, run) * d + Math.sin(q * 2) * .05 - this.a) * .2;
      for (let i = 0; i < 2; i++) { const f = this.feet[i], z = q + i * PI, up = Math.max(0, Math.sin(z)), lift = up * mix(34, 26, run); tx = this.x + (-Math.cos(z) * S + (i ? 3 : -3)) * (v > .3 ? d : 1) + this.vx; f.x += (tx - f.x) * .7; f.y += (FL - lift * s - f.y) * .75; f.a = up * mix(.75, .5, run) + (up ? 0 : mix(.12, 0, run)); if (v > .5 && Math.sin(z - (v * .052 + .03) / s * .9) > 0 && Math.sin(z) <= 0) w.stepped(this, v); }
      const c = Math.sin(q), nn = this.jars.length; this.hands.forEach((h, i) => { let u, y; const e = i ? 1 : -1; if (this.load) { u = i ? 44 : 34; y = 40 + Math.sin(this.t * .7 + i * 3) * 26; } else if (nn) { u = e * 32; y = 80 + c * e * 4; } else if (run > .5) { u = -34 + c * e * 20; y = 34 + c * e * 24; } else { u = 34 + c * e * 11; y = 46 - Math.max(0, c * e) * 22; } const [x, yy] = this.at(u, y); h.x += (x - h.x) * .45 + this.vx * .5; h.y += (yy - h.y) * .45; });
    }
    this.y = FL - LEG * s + bob + this.bend; this.bend *= .8;
  }
  tower(pv, w) {
    const n = this.jars.length; if (!n) { this.tilt *= .8; this.vt = 0; return; } const ax = this.vx - pv, v = Math.abs(this.vx);
    this.vt += -ax * .0046 * (1 + n * .22) + this.tilt * (.0012 * n - .016) + (v > 2.2 ? rnd(-1, 1) * v * n * .00042 : 0) + (this.still && n > 3 ? Math.sin(this.still * .11) * Math.min(.0012, this.still * .00001) * n : 0); this.vt *= .94; this.tilt += this.vt;
    if (Math.abs(this.tilt) * (n + 2) > 1.02 && n > 1) { w.drop(this, this.jars.length - 1); this.tilt *= .3; this.vt *= -.2; } this.tilt = clamp(this.tilt, -.3, .3);
  }
  /* thrown by the bear */
  fling(vx, vy, va, ko = 78) { this.m = 'uc'; this.ko = ko; this.rise = 0; this.vx = vx; this.vy = vy; this.va = va; this.ground = false; this.vsq = -.12; this.t = 0; this.pose = null; this.still = 0; this.load = 0; }
  fly(w) { const vy = this.vy, va = this.va; super.step({ d: 0, hit: 0, up: 0 }, { g: .5, floor: this.FL }); if (this.ko > 0 && this.y < this.FL - 60 * this.s) this.va = va; if (this.ko && vy > 6 && this.vy < 0) { quake(5); Cal.land(this.x); w.thud(this); } if (!this.ko && !this.rise) { const x = this.x; this.reset(Math.max(this.home - 20, x)); if (this.x > this.home) { this.dir = 1; } } }
  held(b, w) { w.states[this.m](this, w); }
  /* legs with knees: a tiptoe walk needs them */
  leg(c, i) {
    const s = this.s, p = this.pic(), f = this.feet[i], [hx, hy] = this.at(i ? 11 : -11, -24), ca = Math.cos(f.a), sa = Math.sin(f.a) * this.dir, ax = f.x - 6 * s * this.dir - sa * 6 * s, ay = f.y - 15 * s * ca - Math.abs(sa) * 7 * s, A = 21 * s, dx = ax - hx, dy = ay - hy, q = clamp(hyp(dx, dy), 4, A * 2 - .5), t = Math.atan2(dy, dx), e = Math.acos(q / (2 * A)) * -this.dir, kx = hx + Math.cos(t + e) * A, ky = hy + Math.sin(t + e) * A;
    c.save(); c.translate(hx, hy); c.rotate(t + e); c.drawImage(p.up, -6 * s, -10.5 * s, A + 14 * s, 21 * s); c.restore(); c.save(); c.translate(kx, ky); c.rotate(Math.atan2(ay - ky, ax - kx)); c.drawImage(p.up, -7 * s, -9 * s, hyp(ax - kx, ay - ky) + 11 * s, 18 * s); c.restore();
    c.save(); c.translate(f.x, f.y); c.scale(this.dir, 1); c.rotate(f.a); c.drawImage(p.shoe, -17 * s, -23 * s, 40 * s, 24 * s); c.restore();
  }
  drawHat(c) { if (!this.hat) return; const h = HATS[this.hat], n = this.neck(), a = this.a + this.ha, k = this.s * this.headS, q = k * this.st.h * .87, z = k * clamp(this.st.w / 62, .9, 1.15); c.save(); c.translate(n[0] + Math.sin(a) * q, n[1] - Math.cos(a) * q); c.rotate(a); c.scale(this.dir * z * h.f * (1 - this.sq), z * (1 + this.sq)); c.drawImage(h.p(), -h.w / 2 + h.x, -h.h + h.dy, h.w, h.h); c.restore(); }
  drawJars(c) { this.jars.forEach((g, i) => { const [x, y, a] = this.jarAt(i), k = g.pop > 0 ? 1 + g.pop-- * .04 : 1; put(c, g.gold ? goldPic() : jarPic(), x, y, a, k * this.s / .95 * this.dir, k * this.s / .95); }); }
  all(c) { this.back(c); this.drawHat(c); this.drawJars(c); this.front(c); }
}
