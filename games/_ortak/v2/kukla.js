/* The wobbly player, put together from cut-out pictures: head, shirt, shorts, two arms and two shoes.
   (x, y) is the waist. a is the lean, 0 = upright. dir is where the player looks. */
const KISI = {
  samet: { ad: 'Samet', w: 57.5, h: 68, zip: 3, hiz: 3, guc: 3 }, kaan: { ad: 'Kaan', w: 55, h: 62, zip: 4, hiz: 3, guc: 2 }, tosun: { ad: 'Tosun', w: 55, h: 66, zip: 2, hiz: 2, guc: 5 }, panik: { ad: 'Panik', w: 53.5, h: 70, zip: 3, hiz: 4, guc: 2 },
  koca: { ad: 'Koca', w: 65, h: 72, zip: 2, hiz: 3, guc: 4 }, kaleci: { ad: 'Kaleci', w: 57, h: 72, zip: 5, hiz: 2, guc: 2 }, tarik: { ad: 'Tarık', w: 77.5, h: 66, zip: 3, hiz: 5, guc: 1 }, kirpi: { ad: 'Kirpi', w: 62, h: 68, zip: 5, hiz: 3, guc: 1 },
  cem: { ad: 'Cem', w: 67, h: 70, zip: 4, hiz: 4, guc: 1 }, elif: { ad: 'Elif', w: 88.5, h: 60, zip: 3, hiz: 5, guc: 2 }, pilot: { ad: 'Pilot', w: 71.5, h: 68, zip: 3, hiz: 4, guc: 3 }, bilgin: { ad: 'Bilgin', w: 67, h: 70, zip: 4, hiz: 3, guc: 2 },
  portakal: { ad: 'Portakal', w: 64, h: 68, zip: 5, hiz: 4, guc: 1 }, limon: { ad: 'Limon', w: 62.5, h: 66, zip: 4, hiz: 5, guc: 1 }, yilan: { ad: 'Yılan', w: 72.5, h: 70, zip: 4, hiz: 4, guc: 3 }, tahta: { ad: 'Tahta Kafa', w: 67.5, h: 74, zip: 3, hiz: 3, guc: 5 }
};
const LEG = 74, UP = 27, FORE = 36;
class Kukla {
  constructor(o) {
    Object.assign(this, { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, s: .85, team: 0, dir: 1, kim: 'samet', kit: 'turuncu', headS: 1, armS: 1, want: 0, ph: rnd(0, TAU), ground: false, ko: 0, rise: 0, cr: 0, crv: 0, raise: 0, ha: 0, vha: 0, sq: 0, vsq: 0, hold: null, dunk: 0, air: 0, joy: 0, jumps: 0 }, o);
    this.st = KISI[this.kim]; this.feet = [0, 1].map((i) => ({ x: this.x + (i ? 12 : -14), y: this.y + LEG * this.s, t: 0, x0: 0, a: 0 })); this.hands = [0, 1].map(() => ({ x: this.x, y: this.y, vx: 0, vy: 0 })); this.pic = cache(() => this.make());
  }
  get mass() { return (.7 + this.st.guc * .15) * this.s / .85; }
  make() {
    const s = this.s, o = IMG['o-' + this.kim], f = IMG['f-' + this.kit], st = this.st, hw = Math.round(st.w * 2), hh = st.h * 2, q = s * this.headS;
    return { head: cut(o, 0, 0, hw, hh, st.w * q, st.h * q), shirt: stamp(62 * s, 66 * s, (b) => { if (!f || !f.width) return; b.drawImage(f, 0, 0, 124, 132, 0, 0, 62 * s, 66 * s); if (o && o.width) b.drawImage(o, hw + 4, 0, 124, 66, 0, 0, 62 * s, 33 * s); }), shorts: cut(f, 0, 132, 124, 124, 62 * s, 62 * s), shoe: cut(f, 128, 0, 80, 48, 40 * s, 24 * s), fore: cut(o, 0, hh + 4, 150, 64, 75 * s, 32 * s), up: cut(o, 154, hh + 4, 92, 42, 46 * s, 21 * s) };
  }
  at(u, v, a = this.a) { const s = this.s, c = Math.cos(a), k = Math.sin(a); u *= this.dir * s; v *= s; return [this.x + u * c + v * k, this.y + u * k - v * c]; }
  neck() { return this.at(0, 47); }
  head() { const [x, y] = this.neck(), a = this.a + this.ha, r = this.st.h * .4 * this.s * this.headS; return { x: x + Math.sin(a) * r, y: y - Math.cos(a) * r, r: this.st.h * .43 * this.s * this.headS }; }
  chest() { const [x, y] = this.at(0, 22); return { x, y, r: 25 * this.s }; }
  /* where a held ball sits: chest when the arms are low, over the head when they are up */
  grip(r) { const k = this.raise; return this.at(mix(27 + r * .5, 12, k), mix(16, 78 + r * .7 + (this.headS - 1) * 40, k) * mix(1, this.armS, k * .6)); }
  jump(J, push = 1) { this.vx += Math.sin(this.a) * J * .75 * push + this.want * 1.5 * push; this.vy = -J; this.ground = false; this.y -= 3; this.crv = -3; this.air = 0; puff(this.x, this.y + LEG * this.s, 4); Snd.jump(); }
  knock(ix, iy, t = 75) { if (this.ko > 20) return false; this.ko = t; this.rise = 0; this.dunk = 0; this.vx += ix; this.vy += iy; this.va = clamp(ix * .035, -.3, .3) || .1; this.ground = false; this.y -= 2; this.vsq = -.12; return true; }
  step(b, w) {
    const s = this.s, L = LEG * s, FL = w.floor, px = this.vx, py = this.vy, up = b.d && !this.ko;
    this.raise = clamp(this.raise + (up || this.dunk ? .13 : -.1), 0, 1); if (this.joy) this.raise = 1;
    if (this.ko) {
      this.ko--; this.vy += w.g; this.x += this.vx; this.y += this.vy; this.a += this.va; const low = FL - (17 + 24 * Math.abs(Math.cos(this.a))) * s;
      if (this.y > low) { this.y = low; if (this.vy > 3) { Snd.land(.8); puff(this.x, FL, 4); } this.vy *= -.32; if (this.vy > -1) this.vy = 0; this.vx *= w.ice ? .985 : .9; this.a = Math.atan2(Math.sin(this.a), Math.cos(this.a)); this.va += Math.sin(this.a) * .02; this.va *= .86; if (Math.abs(this.a) > 1.45) { this.a = 1.45 * sgn(this.a); this.va *= -.3; } } else this.va *= .995;
      if (!this.ko) { this.a = Math.atan2(Math.sin(this.a), Math.cos(this.a)); this.rise = 22; }
    } else if (this.rise) { this.rise--; this.a *= .84; this.va = 0; this.vx *= .8; this.vy = 0; this.x += this.vx; this.y = mix(this.y, FL - L, .2); if (!this.rise) { this.ground = true; this.cr = 0; } }
    else if (this.ground) {
      const lean = Math.sin(Loop.tick * .06 + this.ph) * .17 + this.want * .15 + this.vx * .012; this.va += (lean - this.a) * .05; this.va *= .84; this.a += this.va;
      this.vx += this.want * (w.ice ? .05 : .2) * (.7 + this.st.hiz * .11); this.vx *= w.ice ? .985 : .87; this.x += this.vx; this.crv += -this.cr * .2; this.crv *= .72; this.cr += this.crv; this.y = FL - L + this.cr; this.jumps = 0;
      if (b.hit && !w.wait) this.jump((w.jump || 9.3) * (.92 + this.st.zip * .028)); else if (this.joy && Math.random() < .06) this.jump(6, 0);
    } else if (!this.dunk) {
      this.air++; if (w.jet && b.d) { this.vy -= .72; this.vx += this.want * .12; flame(this.feet[0].x, this.feet[0].y + 4, 8); flame(this.feet[1].x, this.feet[1].y + 4, 8); }
      this.vy = clamp(this.vy + w.g, -14, 15); this.x += this.vx; this.y += this.vy; this.va += -this.a * .006; this.va *= .97; this.a += this.va;
      if (this.y >= FL - L) { this.y = FL - L; this.ground = true; this.crv = Math.min(13, this.vy * .85); if (this.vy > 5) { puff(this.x, FL, 5); Snd.land(.6); } this.vy = 0; this.feet.forEach((f, i) => { f.t = 0; f.x = this.x + (i ? 12 : -14) * s * this.dir; }); }
    }
    this.a = this.ko ? this.a : clamp(this.a, -.9, .9);
    const lo = 26, hi = W - 26; if (this.x < lo) { this.x = lo; this.vx = Math.abs(this.vx) * .5; } if (this.x > hi) { this.x = hi; this.vx = -Math.abs(this.vx) * .5; }
    this.vha += -this.ha * .13 - (this.vx - px) * .045 - this.va * .25; this.vha *= .84; this.ha = clamp(this.ha + this.vha, -.7, .7); this.vsq += -this.sq * .22 - (this.vy - py) * .003; this.vsq *= .8; this.sq = clamp(this.sq + this.vsq, -.28, .28);
    this.legs(FL); this.arms(w);
  }
  legs(FL) {
    const s = this.s, d = this.dir;
    this.feet.forEach((f, i) => {
      const off = (i ? 13 : -15) * s * d, sole = 0;
      if (this.ground && !this.ko) {
        const to = this.x + off + this.vx * 7; if (f.t > 0) { f.t = Math.max(0, f.t - .13); f.x = mix(to, f.x0, f.t); f.y = FL - Math.sin(f.t * PI) * 13 * s; f.a = Math.sin(f.t * PI) * .35; } else { f.y = FL - sole; f.a = 0; if (Math.abs(f.x - to) > 19 * s && !this.feet[1 - i].t) { f.t = 1; f.x0 = f.x; } if (Math.abs(f.x - to) > 60 * s) f.x = to; }
      } else {
        const [hx, hy] = this.at(i ? 13 : -15, -34), sw = this.a * .7 - this.vx * .035 + (this.ko ? Math.sin(Loop.tick * .4 + i * 2) * .35 : (i ? .35 : -.45) * d * (this.vy < 0 ? 1 : .4)), len = (this.ko ? 36 : 34) * s, tx = hx + Math.sin(-sw) * -len, ty = Math.min(FL, hy + Math.cos(sw) * len); f.x += (tx - f.x) * .45 + this.vx * .55; f.y += (ty - f.y) * .45 + this.vy * .55; f.y = Math.min(f.y, FL); f.a = this.a * .8 + (this.vy < 0 ? .5 : .15) * (i ? -.4 : 1); f.t = 0;
        const dx = f.x - hx, dy = f.y - hy, q = hyp(dx, dy); if (q > 42 * s) { f.x = hx + dx / q * 42 * s; f.y = hy + dy / q * 42 * s; }
      }
    });
  }
  arms(w) {
    const s = this.s, d = this.dir, R = (UP + FORE) * s * this.armS;
    this.hands.forEach((h, i) => {
      const [sx, sy] = this.at(i ? 15 : -14, 38); let tx, ty, k = .3;
      if (this.ko) { k = 0; h.vy += w.g * 1.3; } else if (this.hold) { const b = this.hold; tx = b.x + (i ? .7 : -.7) * b.r * d; ty = b.y + b.r * .45; k = .55; }
      else { const q = this.raise, g = Math.sin(Loop.tick * .12 + this.ph + i * 2.4) * (this.joy ? 12 : 5); [tx, ty] = this.at(mix(i ? 30 : -25, i ? 28 : -8, q) + g, mix(-21, 38 + (UP + FORE) * .97 * this.armS, q)); }
      if (k) { h.vx += (tx - h.x) * k; h.vy += (ty - h.y) * k; } h.vx *= .62; h.vy *= .62; h.x += h.vx + this.vx * .9; h.y += h.vy + this.vy * .9; const dx = h.x - sx, dy = h.y - sy, q = hyp(dx, dy) || 1; if (q > R * .985) { h.x = sx + dx / q * R * .985; h.y = sy + dy / q * R * .985; } if (h.y > w.floor - 4) h.y = w.floor - 4;
    });
  }
  arm(c, i) {
    const s = this.s, p = this.pic(), k = this.armS, h = this.hands[i], [sx, sy] = this.at(i ? 15 : -14, 38), A = UP * s * k, B = FORE * s * k, dx = h.x - sx, dy = h.y - sy, q = clamp(hyp(dx, dy), Math.abs(A - B) + 1, A + B - .5), t = Math.atan2(dy, dx), e0 = Math.acos(clamp((A * A + q * q - B * B) / (2 * A * q), -1, 1)), side = (z) => Math.sin(t + z) - this.dir * Math.cos(t + z) * (i && this.raise > .5 ? -1 : 1.3), e = side(e0) > side(-e0) ? e0 : -e0, a1 = t + e, ex = sx + Math.cos(a1) * A, ey = sy + Math.sin(a1) * A, a2 = Math.atan2(h.y - ey, h.x - ex), f = this.dir * (i ? 1 : -1);
    c.save(); c.translate(sx, sy); c.rotate(a1); c.scale(k, f); c.drawImage(p.up, -9 * s, -10.5 * s, 46 * s, 21 * s); c.restore(); c.save(); c.translate(ex, ey); c.rotate(a2); c.scale(k, f); c.drawImage(p.fore, -8 * s, -15 * s, 75 * s, 32 * s); c.restore();
  }
  leg(c, i) {
    const s = this.s, p = this.pic(), f = this.feet[i], [hx, hy] = this.at(i ? 13 : -15, -26), ax = f.x - 6 * s * this.dir, ay = f.y - 15 * s, L = hyp(ax - hx, ay - hy), t = Math.atan2(ay - hy, ax - hx);
    c.save(); c.translate(hx, hy); c.rotate(t); c.drawImage(p.up, -4 * s, -9.5 * s, L + 8 * s, 19 * s); c.restore(); c.save(); c.translate(f.x, f.y); c.rotate(f.a * this.dir); c.scale(this.dir, 1); c.drawImage(p.shoe, -17 * s, -23 * s, 40 * s, 24 * s); c.restore();
  }
  shadow(c, FL) { const h = clamp(1 - (FL - this.y - LEG * this.s) / 260, .3, 1); c.globalAlpha = .38 * h; c.fillStyle = '#000'; c.beginPath(); c.ellipse(this.x, FL + 3, 34 * this.s * h + 6, 6 * h, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
  back(c) {
    const s = this.s, p = this.pic(); this.arm(c, 1); this.leg(c, 1); this.leg(c, 0); c.save(); c.translate(this.x, this.y); c.save(); c.rotate(this.a * .45); c.scale(this.dir, 1); c.drawImage(p.shorts, -31 * s, -10 * s, 62 * s, 62 * s); c.restore(); c.rotate(this.a); c.scale(this.dir, 1); c.drawImage(p.shirt, -31 * s, -57 * s, 62 * s, 66 * s); c.restore();
    const [nx, ny] = this.neck(), q = s * this.headS, hw = this.st.w * q, hh = this.st.h * q; c.save(); c.translate(nx, ny); c.rotate(this.a + this.ha); c.scale(this.dir * (1 - this.sq), 1 + this.sq); c.drawImage(p.head, -hw / 2, -hh * .93, hw, hh); c.restore();
  }
  front(c) { this.arm(c, 0); if (this.ko > 10 && this.ground !== true) { const h = this.head(), t = Loop.tick * .16; for (let i = 0; i < 3; i++) { const a = t + i * TAU / 3; star(c, h.x + Math.cos(a) * 26, h.y - h.r - 4 + Math.sin(a) * 7, 6); } } }
}
function star(c, x, y, r) { c.fillStyle = '#ffd23e'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
