'use strict';
/* Müzik Durdu. Musical chairs with elbows. Everybody runs round the chairs while the music plays.
   One button: a press crouches, letting go dives. Dive when the music stops to get a chair, dive at the kid in front to knock them over, dive at nothing and you fall on your face.
   The floor is a plane: gx is the stage x, gz goes away from the viewer and is squeezed by K. h is the height above the floor. */
const CX = 480, CY = 421, RX = 376, RZ = 190, K = .45, GOAL = 5, KIDS = 5, LOCK = 36, WIND = 78, BIG = 1.45, S1 = .97, S2 = .8;
let M = null; const PICS = {};
/* a new word takes the place of an old one that is in the way. Its picture is kept, because the same few words come all the time */
const SAID = new Map();
function say(t, x, y, size = 26, col = '#fff', life = 48, who = null) {
  for (let i = WORDS.length; i--;) if ((who && WORDS[i].who === who) || Math.abs(WORDS[i].x - x) < 170 && Math.abs(WORDS[i].y - WORDS[i].t * .35 - y) < 52) WORDS.splice(i, 1); const key = t + size + col + sizeNo; let img = SAID.get(key); if (!img) { if (SAID.size > 60) SAID.clear(); SAID.set(key, (img = textStamp(t, size, col))); }
  WORDS.push({ img, x: clamp(x, img.w / 2 + 6, W - img.w / 2 - 6), y: clamp(y, 40, H - 40), t: 0, m: life, who }); if (WORDS.length > 5) WORDS.shift();
}
/* a word over the head of a kid, one at a time. The helpers say nothing, so the words are about the two who play */
function sayK(k, t, size, col, life) { if (k.no < 0) return; const [x, y, q] = headAt(k); say(t, x, clamp(y - q - 26, 92, 330), size, col, life, k); const w = WORDS[WORDS.length - 1]; if (w && w.who === k) w.git = 1; }
/* the word in the middle when one of the two is out */
const sayO = (k, t, size, col, life) => { if (k.no >= 0) say(t, CX, 98, size, col, life, 'orta'); };
/* where the head really is on the screen: near kids are drawn bigger. [x, y, radius] */
const headAt = (k) => { const h = k.head(), q = depth(k.gz) * k.zoom; return [k.gx + (h.x - k.gx) * q, k.F - (k.F - h.y) * q, h.r * q]; };
/* the thing to sit on and its seat */
const lookOf = (h) => (h.kral ? KRAL : CHAIRS[skinOf()]), seatOf = (h) => lookOf(h).seat, sxOf = (h) => lookOf(h).sx * h.m;
const hasWord = (k) => WORDS.some((w) => w.who === k);
const depth = (z) => .98 + z / RZ * .13;

class Kid extends Kukla {
  constructor(o) { super(o); Object.assign(this, { hal: 'kos', t: 0, th: 0, gx: CX, gz: 0, h: 0, vh: 0, F: CY, lane: rnd(.96, 1.05), boost: 1, wind: 0, zoom: 1, dans: (Math.random() * 4) | 0, btn: { d: 0, hit: 0, up: 0 }, px: CX, py: 0, sf: rnd(0, TAU) }); this.s0 = this.s; this.skin(this.s, BIG); }
  /* pictures are shared by size, so a new round makes nothing new */
  skin(s, headS) { this.s = s; this.headS = headS; const key = this.kim + this.kit + s.toFixed(3) + headS; if (!PICS[key]) { const o = { kim: this.kim, kit: this.kit, st: this.st, s, headS }; PICS[key] = cache(() => bake(Kukla.prototype.make.call(o), s)); } this.pic = PICS[key]; }
  go(hal) { this.hal = hal; this.t = 0; this.panik = 0; this.trail = 0; }
  get speed() { return (4.7 + this.st.hiz * .16) * this.boost * M.tempo; }
  get reach() { return (172 + this.st.zip * 8) * (M.rule.reach || 1) * (this.ai ? this.ai.reach : 1); }
  get power() { return .91 + this.st.guc * .03; }
  free() { this.h = 0; this.wind = 0; this.ko = 0; if (M.ph === 'dur') { this.go('dik'); this.rt = this.ai.again(); } else { this.go('kos'); this.th = Math.atan2(this.gz / RZ, (this.gx - CX) / RX); } }
  tick(b) {
    this.t++; if (this.kedi) this.kedi--; const play = M.ph === 'cal', stopd = M.ph === 'dur', R = M.rule, s = this.s;
    switch (this.hal) {
      case 'kos': case 'kur': {
        const w = this.hal === 'kur', a = this.th, D = M.yon; if (this.yavas) this.yavas--; let v = play ? this.speed * (w ? .3 : this.yavas ? .45 : 1) : (this.brake = (this.brake || 0) * (R.ice ? .96 : .84)); if (play) this.brake = v; if (M.ph === 'son' || M.ph === 'puan') v *= .5;
        this.th += D * v / hyp(RX * Math.sin(a), RZ * Math.cos(a)); this.ph += v * .062 / Math.sqrt(s / .76); const tx = CX + Math.cos(this.th) * RX * this.lane, tz = Math.sin(this.th) * RZ * this.lane, q = v + 4; this.gx += clamp(tx - this.gx, -q, q); this.gz += clamp(tz - this.gz, -q, q); const d = -Math.sin(this.th) * D; if (Math.abs(d) > .22) this.dir = d < 0 ? -1 : 1; if (stopd) { const g = near(this); if (g) this.dir = g.x > this.gx ? 1 : -1; }
        if (w) { this.wind = Math.min(1, this.wind + 1 / WIND); if (b.up || this.wind >= 1) this.dive(); } else if (b.hit && (play || stopd)) { if (stopd) this.dive(); else { this.go('kur'); this.wind = 0; Au.crouch(this.no >= 0); } }
        break; }
      case 'dik': { const g = near(this); if (g) this.dir = g.x > this.gx ? 1 : -1; if (b.hit && stopd) this.dive(); break; }
      case 'dal': this.flight(); break;
      case 'kay': { const v = this.v *= R.ice ? .985 : .9; this.gx = clamp(this.gx + this.dx * v, 46, W - 46); this.gz = clamp(this.gz + this.dz * v, -RZ - 20, RZ + 25); if (v > 2 && Loop.tick % 3 === 0) puff(this.gx, this.F, 1); if (R.ice && stopd && v > 1) for (const h of M.chairs) if (!h.who && hyp(h.x - this.gx, h.z - this.gz) < 40) { this.land(h); return; } if (this.t > this.ko0) this.go('kalk'); break; }
      case 'kalk': this.a *= .75; if (this.t > 11) this.free(); break;
      case 'uc': { // knocked over, flying and bouncing
        this.gx += this.vx; this.gz = clamp(this.gz + this.vz, -RZ - 10, RZ + 25); this.h += this.vh; this.vh -= .55; this.a += this.va; if (this.gx < 46 || this.gx > W - 46) { this.gx = clamp(this.gx, 46, W - 46); this.vx *= -.6; Au.land(1); quake(4); }
        if (this.h <= 0) { this.h = 0; if (this.vh < -3) { Au.land(1); puff(this.gx, this.F, 5); this.vsq = .15; } this.vh = this.vh < -3 ? -this.vh * .42 : 0; this.vx *= R.ice ? .97 : .82; this.vz *= .8; if (!this.vh) { this.a = Math.atan2(Math.sin(this.a), Math.cos(this.a)); this.a += (1.45 * sgn(this.a) - this.a) * .3; this.va = 0; } }
        if (--this.ko <= 0 && !this.h) this.go('kalk'); break; }
      case 'otur': { const h = this.ch; this.gx += (h.x + sxOf(h) - this.gx) * .4; this.gz += (h.z + 1 - this.gz) * .4; this.h = h.h; break; }
      case 'gel': { const k = Math.min(1, this.t / 24), a = this.th; this.gx = mix(this.x0, CX + Math.cos(a) * RX * this.lane, k); this.gz = mix(this.z0, Math.sin(a) * RZ * this.lane, k); this.h = this.h0 * (1 - k) * (1 - k) + Math.sin(k * PI) * 62; this.dir = -Math.sin(a) * M.yon < 0 ? -1 : 1; if (k === 1) { this.h = 0; puff(this.gx, this.F, 3); this.free(); } break; }
      case 'zafer': this.h = (this.ch ? seatOf(this.ch) - 2 : 0) + Math.abs(Math.sin(this.t * .13)) * 34; if (this.t % 24 === 0) { this.dir *= -1; Au.dance(); if (this.ch) this.ch.sq = -.2; } break;
    }
    this.pose();
  }
  /* ---------- the dive ---------- */
  dive() {
    const w = this.wind; this.go('dal'); this.c = w; this.left = this.reach + w * 95; this.len = this.left; this.v = (10.4 + this.st.zip * .22) * (1 + w * .45) * (M.rule.size ? .85 : 1); this.aim = this.chair = null; this.wind = 0; Au.dive(this.no >= 0); this.vsq = -.12;
    if (M.ph === 'dur') { const h = near(this) || M.chairs[0]; this.chair = h; const d = hyp(h.x - this.gx, h.z - this.gz) || 1; this.dx = (h.x - this.gx) / d; this.dz = (h.z - this.gz) / d; this.len = Math.min(this.left, d); }
    else { const q = this.aim = ahead(this, this.left * .82), D = M.yon, a = this.th; let dx = -Math.sin(a) * RX * D, dz = Math.cos(a) * RZ * D; let d = hyp(dx, dz) || 1; dx = dx / d - (this.gx - CX) / RX * .45; dz = dz / d - this.gz / RZ * .45; d = hyp(dx, dz) || 1; this.dx = dx / d; this.dz = dz / d; if (q) this.dir = q.gx > this.gx ? 1 : -1; }
    if (Math.abs(this.dx) > .1) this.dir = this.dx < 0 ? -1 : 1; if (w > .5) { puff(this.gx, this.F, 5); this.trail = 1; }
  }
  flight() {
    const t = this.chair || this.aim, tx = this.chair ? t.x : t ? t.gx : 0, tz = this.chair ? t.z : t ? t.gz : 0;
    if (t) { const d = hyp(tx - this.gx, tz - this.gz) || 1, k = this.chair ? 1 : .25; if (this.chair && d <= this.v + 4) return this.land(t); this.dx = mix(this.dx, (tx - this.gx) / d, k); this.dz = mix(this.dz, (tz - this.gz) / d, k); }
    this.gx = clamp(this.gx + this.dx * this.v, 46, W - 46); this.gz = clamp(this.gz + this.dz * this.v, -RZ - 20, RZ + 26); this.left -= this.v; this.h = 14 + Math.sin(clamp(1 - this.left / this.len, 0, 1) * PI) * 30;
    const R = 46 * (M.rule.head ? 1.6 : 1) * (M.rule.size ? .8 : 1);
    for (const q of M.kids) { if (q === this || q.ko || q.safe > Loop.tick) continue; if (q.hal === 'dal' ? q.chair === this.chair || M.ph === 'cal' : !(q.hal === 'kos' || q.hal === 'kur' || q.hal === 'dik')) continue; if (hyp(q.gx - this.gx, q.gz - this.gz) > R) continue; if (q.hal === 'dal' && q.v * q.power > this.v * this.power) continue; return this.elbow(q); }
    if (this.left <= 0) this.flop();
  }
  elbow(q) {
    const f = this.power * (1 + this.c * .5) / (.7 + q.power * .3), play = M.ph === 'cal', x = (this.x + q.x) / 2, y = q.F - 60 * q.s - q.h; knock(q, this.dx * (play ? 11.5 : 12) * f, this.dz * 6 * f - q.gz * (play ? .022 : -.006), 10 + f * 2, play ? 74 : 52); const me = q.no >= 0 || this.no >= 0; Au.elbow(me); freeze(me ? 6 : 2); quake(me ? 12 : 4); sparks(x, y, me ? 16 : 7); if (me) { ring(x, y, 70); gas(x, y, 5, 5, toz, .6); }
    const WD = M.rule.head ? ['TOS!', 'KAFA!', 'DANK!'] : ['DİRSEK!', 'GÜM!', 'ÇAT!', 'UÇTU!']; if (this.no >= 0) sayK(this, pick(WD), 40, col(this)); else sayK(q, pick(WD), 34, '#ffd9b0'); if (this.no === 0) { count('dirsek'); M.coins++; } if (q.no >= 0 && this.no >= 0) slow(16, .4);
    if (play) { this.free(); this.hop = 1; this.yavas = 26; } else if (this.left < 20) this.flop();
  }
  flop() {
    const early = M.ph === 'cal'; this.go('kay'); this.ko0 = (early ? 33 : 10) * (1.18 - this.st.hiz * .06); this.h = 0; this.v *= .62; this.ha = 0; this.vsq = .2; Au.flop(this.no >= 0 && early); puff(this.gx, this.F, 6); const kan = early && M.t < M.kandi; if (this.no >= 0) { quake(6); if (early) { sayK(this, kan ? 'KANDIN!' : 'ERKEN!', 38, '#ff6b5e'); if (this.no === 0) count('erken'); } }
  }
  /* reaching a chair */
  land(h) {
    this.h = 0; if (h.f || (h.who && h.who.t > LOCK) || h.who === this) { bounce(this, h); return; }
    if (h.who) { fight(h, this); return; } h.sq = .35; if (M.rule.sit) { h.who = this; const no = M.rule.sit(this, h); if (no) { h.who = null; return; } } h.who = this; this.ch = h; this.go('otur'); this.wind = 0; this.ko = 0; this.sq = .2; h.sq = .35; Au.sit(this.no >= 0); puff(h.x, h.fy, 5); M.seat++;
    if (this.no >= 0) { if (M.seat === 1) say('İLK KAPAN!', h.x, h.fy + 34, 32, col(this), 48, this); ring(h.x, h.fy - 40, 60, col(this)); quake(4); if (this.no === 0) { count('otur'); if (M.seat === 1) { count('ilk'); M.coins++; } } }
  }
  /* ---------- body ---------- */
  hand(i, u, v, k = .42) { const h = this.hands[i], [tx, ty] = this.at(u, v); h.x += this.x - this.px; h.y += this.y - this.py; h.x += (tx - h.x) * k; h.y += (ty - h.y) * k; }
  foot(i, u, y, a = 0, k = .6) { const f = this.feet[i]; f.x += this.x - this.px; f.y += this.y - this.py; f.x += (this.x + u * this.s * this.dir - f.x) * k; f.y += (y - f.y) * k; f.a = a; }
  pose() {
    const s = this.s, L = LEG * s, F = this.F = CY + this.gz * K, bt = M.beat, hal = this.hal, d = this.dir, T = Loop.tick, P = Math.sin(this.ph), st = this.dans; this.px = this.x; this.py = this.y; this.x = this.gx;
    const flat = hal === 'kay' || hal === 'uc' || (hal === 'kalk' && this.t < 5), up = Math.abs(Math.sin(bt * PI)); let y = F - L - this.h, ta = 0, k = .3;
    if (hal === 'kos') { const dn = M.ph === 'cal'; y -= dn ? up * 11 * s : 0; ta = dn ? .16 * d + Math.sin(bt * PI) * .13 : M.ph === 'dur' ? -.16 * d : 0; if (!dn && M.ph === 'dur') { y -= Math.max(0, 10 - M.t) * 1.6; } if (this.hop) { this.h += (this.hop > 0 ? 7 : 0); this.hop = 0; } if (this.h > 0) this.h = Math.max(0, this.h - 1.2); }
    else if (hal === 'kur') { const w = this.wind; y += (13 + w * 9) * s; ta = (-.12 - w * .3) * d; this.x += w > .35 ? rnd(-1, 1) * w * 2.6 : 0; }
    else if (hal === 'dal') { ta = 1.3 * d; k = .42; y = F - this.h - 34 * s; }
    else if (flat) { y = F - this.h - (17 + 24 * Math.abs(Math.cos(this.a))) * s; if (hal === 'kay') { ta = 1.5 * d; k = .5; } else k = 0; }
    else if (hal === 'kalk') { y = F - L * mix(.4, 1, this.t / 11); }
    else if (hal === 'dik') { y -= Math.abs(Math.sin(T * .3)) * 9; ta = Math.sin(T * .3) * .14; }
    else if (hal === 'otur') { const q = this.ch, n = this.t; y = q.fy - this.h - (seatOf(q) * depth(q.z) / depth(this.gz) + 5 * s) - Math.abs(Math.sin(n * .2)) * (n < 60 ? 9 : 3) + q.sq * 24; ta = n < 14 ? .3 * d : Math.sin(n * .17) * .12; }
    else if (hal === 'kap') { const q = this.ch, o = q.f, r = this.side; y = q.fy - seatOf(q) - 9 * s; this.x = q.x + r * (32 - this.itme * 15) + o.pos * 18; ta = r * (.34 - this.itme * .7); k = .5; }
    else if (hal === 'gel') { ta = Math.sin(this.t * .3) * .3; } else if (hal === 'zafer') ta = Math.sin(this.t * .13) * .2; else if (hal === 'out') { ta = this.a; k = 0; if (this.panik) { ta = Math.sin(T * .5) * .16; k = .4; } }
    if (k) this.a += (ta - this.a) * k; const oy = this.y; this.y = y;
    // head follows late, body squashes on hits
    this.vha += -this.ha * .14 - (this.x - this.px) * .006 * (hal === 'dal' ? 0 : 1) - (hal === 'kos' && M.ph === 'cal' ? Math.sin(bt * PI) * .012 : 0); if (hal === 'dal' || hal === 'kay') this.vha += (-.75 * d - this.ha) * .2; this.vha *= .82; this.ha = clamp(this.ha + this.vha, -.9, .9); this.vsq += -this.sq * .22 - (this.y - oy) * .0016; this.vsq *= .78; this.sq = clamp(this.sq + this.vsq, -.3, .3);
    this.legsArms(hal, s, d, P, bt, up, T, F, flat);
  }
  legsArms(hal, s, d, P, bt, up, T, F, flat) {
    const C = Math.cos(this.ph), hi = (UP + FORE) * .95, dance = hal === 'kos' && M.ph === 'cal';
    if (hal === 'kos' || hal === 'kur') { const q = hal === 'kur' ? .35 : dance ? 1 : 0; this.foot(0, -12 + C * 24 * q, F - this.h - Math.max(0, -P) * 17 * s * q, -P * .4 * q, .8); this.foot(1, 12 - C * 24 * q, F - this.h - Math.max(0, P) * 17 * s * q, P * .4 * q, .8); }
    else if (hal === 'dal') { for (const i of [0, 1]) { const [fx, fy] = this.at(i ? 6 : -10, -72 - (i ? 0 : 6)); const f = this.feet[i]; f.x += (fx - f.x) * .7; f.y += (fy - f.y) * .7; f.a = 1.2; } }
    else if (flat || (hal === 'out' && !this.panik)) { for (const i of [0, 1]) { const [fx, fy] = this.at(i ? 22 : -22, -66 + Math.sin(T * .5 + i * 2.5) * 9), f = this.feet[i]; f.x += (fx - f.x) * .5; f.y = Math.min(F - this.h * 0, f.y + (fy - f.y) * .5); if (hal === 'out') f.y = fy; f.a = this.a * d * .7; } }
    else if (hal === 'otur' || hal === 'kap') { const w = hal === 'kap' ? Math.sin(T * .8) * 8 : Math.sin(this.t * .25) * 5; const L = Math.min(F - 6 - this.h, this.y + 50 * s); this.foot(0, 20, L + w * s, -.3, .5); this.foot(1, 37, L - w * s, -.3, .5); }
    else { const w = hal === 'dik' || this.panik ? Math.sin(T * .7) * 8 : 0; this.foot(0, -13, F - this.h - Math.max(0, w) * s, 0, .6); this.foot(1, 13, F - this.h - Math.max(0, -w) * s, 0, .6); }
    if (dance) { const w = Math.sin(bt * PI), z = this.dans;
      if (z === 0) { this.hand(0, -20 - C * 18, 6 + C * 16); this.hand(1, 22 + C * 18, 6 - C * 16); } else if (z === 1) { this.hand(0, -22 + w * 16, hi + 26); this.hand(1, 24 + w * 16, hi + 26); }
      else if (z === 2) { this.hand(0, w > 0 ? -30 : -14, w > 0 ? 84 : -6); this.hand(1, w > 0 ? 20 : 34, w > 0 ? -6 : 84); } else { this.hand(0, -44, 34 + w * 18); this.hand(1, 44, 34 - w * 18); } }
    else if (hal === 'kur') { this.hand(0, -44, 6 + this.wind * 26); this.hand(1, -30, 0 + this.wind * 22); }
    else if (hal === 'dal' || hal === 'kay') { this.hand(0, 6, hi + 44, .7); this.hand(1, 22, hi + 48, .7); }
    else if (hal === 'uc' || (hal === 'out' && !this.panik)) { this.hand(0, -40 + Math.sin(T * .6) * 16, 62, .5); this.hand(1, 40 + Math.cos(T * .6) * 16, 62, .5); }
    else if (hal === 'kap') { this.hand(0, 40, 26 + Math.sin(T * .9) * 12, .5); this.hand(1, 44, 34 - Math.sin(T * .9) * 12, .5); }
    else if (hal === 'otur' && this.t > 60) { this.hand(0, -14, 2); this.hand(1, 26, 4); }
    else if (hal === 'kos') { const j = M.ph === 'dur'; this.hand(0, j ? -40 : -22, j ? 70 : -6, .5); this.hand(1, j ? 42 : 24, j ? 74 : -6, .5); }
    else { const w = Math.sin(T * .45) * 18; this.hand(0, -24 + w, hi + 26, .5); this.hand(1, 26 + w, hi + 26, .5); }
  }
  /* fewer pictures than the basketball version: shirt and shorts are one, arms and legs are one piece each. Up to five kids share the stage here */
  arm(c, i) {
    const s = this.s, p = this.pic(), h = this.hands[i], [sx, sy] = this.at(i ? 15 : -14, 38), dx = h.x - sx, dy = h.y - sy, q = clamp(hyp(dx, dy), 26 * s, 74 * s);
    c.save(); c.translate(sx, sy); c.rotate(Math.atan2(dy, dx)); c.scale((q + 24 * s) / p.kol.w, this.dir * (i ? 1 : -1)); c.drawImage(p.kol, -9 * s, -16 * s, p.kol.w, p.kol.h); c.restore();
  }
  leg(c, i) {
    const s = this.s, p = this.pic(), f = this.feet[i], [hx, hy] = this.at(i ? 13 : -15, -26), dx = f.x - 5 * s * this.dir - hx, dy = f.y - hy, L = clamp(hyp(dx, dy), 14 * s, 60 * s);
    c.save(); c.translate(hx, hy); c.rotate(Math.atan2(dy, dx) - PI / 2); c.scale(this.dir, (L + 5 * s) / p.bacak.h); c.drawImage(p.bacak, -12 * s, -4 * s, p.bacak.w, p.bacak.h); c.restore();
  }
  back(c) {
    const s = this.s, p = this.pic(); this.arm(c, 1); this.leg(c, 1); this.leg(c, 0); c.save(); c.translate(this.x, this.y); c.rotate(this.a * .85); c.scale(this.dir, 1); c.drawImage(p.govde, -31 * s, -57 * s, p.govde.w, p.govde.h); c.restore();
    const [nx, ny] = this.neck(), q = s * this.headS, hw = this.st.w * q, hh = this.st.h * q; c.save(); c.translate(nx, ny); c.rotate(this.a + this.ha); c.scale(this.dir * (1 - this.sq), 1 + this.sq); c.drawImage(p.head, -hw / 2, -hh * .93, hw, hh); c.restore();
  }
  /* near arm, and small stars round the head after a hit */
  front(c) { this.arm(c, 0); if (this.ko > 10) { const h = this.head(), t = Loop.tick * .16; for (let i = 0; i < 3; i++) { const a = t + i * TAU / 3; c.drawImage(yildizP(), h.x + Math.cos(a) * 32 - 9, h.y - h.r - 6 + Math.sin(a) * 8 - 9, 18, 18); } } }
  paint(c) {
    if (this.hide) return; const dz = depth(this.gz) * this.zoom, F = this.F; c.save(); if (this.clip) { c.beginPath(); c.rect(this.gx - 260, -400, 520, 400 + F + 6); c.clip(); } if (dz !== 1) { c.translate(this.gx, F); c.scale(dz, dz); c.translate(-this.gx, -F); }
    this.back(c); this.front(c); if (this.kedi) { const h = this.head(); put(c, kediYuz(), h.x + rnd(-3, 3), h.y - 6 + rnd(-3, 3), rnd(-.25, .25) - .3 * this.dir, this.dir * this.headS / BIG, this.headS / BIG); } c.restore();
  }
}

/* one picture for shirt and shorts, one for a whole arm */
function bake(p, s) {
  p.govde = stamp(62 * s, 100 * s, (b) => { b.drawImage(p.shorts, 0, 47 * s, 62 * s, 62 * s); b.drawImage(p.shirt, 0, 0, 62 * s, 66 * s); }); p.kol = stamp(98 * s, 32 * s, (b) => { b.drawImage(p.up, 0, 5.5 * s, 46 * s, 21 * s); b.drawImage(p.fore, 26 * s, 0, 75 * s, 32 * s); });
  p.bacak = stamp(40 * s, 62 * s, (b) => { b.save(); b.translate(12 * s, 0); b.rotate(PI / 2); b.drawImage(p.up, 0, -9.5 * s, 50 * s, 19 * s); b.restore(); b.drawImage(p.shoe, 0, 38 * s, 40 * s, 24 * s); }); return p;
}

/* ---------- who is near ---------- */
const col = (k) => KITCOL[k.kit];
/* the chair a dive goes to: the nearest free one, or the nearest one that can still be stolen */
function near(k) { let b = null, d = 1e9; for (const h of M.chairs) { const q = hyp(h.x - k.gx, h.z - k.gz) + (h.who ? (h.f || h.who.t > LOCK - 12 ? 900 : 240) : 0); if (q < d && h.who !== k) { d = q; b = h; } } return b; }
/* the kid in front, on the ring, not further than r */
function ahead(k, r) { let b = null, d = r; for (const q of M.kids) { if (q === k || !(q.hal === 'kos' || q.hal === 'kur')) continue; let a = (q.th - k.th) * M.yon % TAU; if (a < 0) a += TAU; if (a > 1.3 || a < .02) continue; const e = hyp(q.gx - k.gx, q.gz - k.gz); if (e < d) { d = e; b = q; } } return b; }

/* ---------- hits ---------- */
function knock(k, vx, vz, vh, t) { if (k.hal === 'otur' || k.hal === 'kap') { const h = k.ch; if (h.f) { const o = h.f.a === k ? h.f.b : h.f.a; h.f = null; h.who = null; seat(o, h); } else h.who = null; } k.go('uc'); k.vx = vx; k.vz = vz; k.vh = vh; k.ko = t; k.va = clamp(vx * .045, -.42, .42) || .2; k.h = Math.max(k.h, 4); k.wind = 0; k.vsq = -.15; }
function throwUp(k, v) { k.go('uc'); k.ch = null; k.vx = rnd(2, 4) * pick([-1, 1]); k.vz = rnd(-1, 1); k.vh = v; k.ko = 40; k.va = .3; k.h = 40; k.vsq = -.2; }
function bounce(k, h) { const a = k.gx < h.x ? -1 : 1; knock(k, a * 7, rnd(-2, 2), 8, 26); h.sq = -.2; if (k.no >= 0) { Au.full(); sayK(k, 'DOLU!', 34, '#ff6b5e'); } }
function seat(k, h) { h.who = k; k.ch = h; k.go('otur'); k.t = 20; k.side = 0; h.sq = .3; }
/* two on one chair: whoever presses more pushes the other off */
function fight(h, b) {
  const a = h.who, hum = a.no >= 0 || b.no >= 0; h.f = { a, b, t: 0, pos: 0 }; a.go('kap'); b.go('kap'); b.ch = h; b.side = b.gx < h.x ? -1 : 1; a.side = -b.side; a.itme = b.itme = 0; a.dir = b.side; b.dir = -b.side; a.pts = .6; b.pts = b.c * 1.6; h.sq = .4; if (hum) Au.fight(); freeze(hum ? 4 : 1); quake(hum ? 7 : 2); sparks(h.x, h.fy - 70, 10); if (hum) say('BAS BAS!', h.x, h.fy + 36, 40, '#ffd23e', 54);
}
function fightStep(h) {
  const f = h.f; f.t++; for (const k of [f.a, f.b]) { k.itme *= .8; const b = btnOf(k); if (b.hit) { k.pts += k.power; k.itme = 1; h.sq = .15; if (k.no >= 0) Au.push(k.pts); puff(k.x, h.fy - 40, 1); } } f.pos += (clamp((f.a.pts * f.a.side + f.b.pts * f.b.side) * -.28, -1.2, 1.2) - f.pos) * .2;
  if (f.t < 54 && Math.abs(f.a.pts - f.b.pts) < 4) return; const w = f.a.pts >= f.b.pts ? f.a : f.b, l = w === f.a ? f.b : f.a, s = l.side, me = w.no >= 0 || l.no >= 0; h.f = null; h.who = null; l.ch = null; l.hal = 'dik'; knock(l, s * 14, rnd(-1, 2), 13, 34); seat(w, h); if (me) Au.shove(); freeze(me ? 6 : 1); quake(me ? 12 : 3); sparks(h.x + s * 20, h.fy - 70, 12); if (me) { gas(h.x + s * 20, h.fy - 50, 5, 5, toz, .7); say(pick(['POPO GÜCÜ!', 'İTTİ!', 'YALLAH!']), h.x, h.fy + 36, 38, w.no >= 0 ? col(w) : '#fff', 48, w); } if (w.no === 0) { count('kap'); M.coins += 2; }
}

/* ---------- match, games, rounds ---------- */
/* n places for chairs, spread along the middle */
function place(n, wide) { const m = pick([-1, 1]), o = []; for (let i = 0; i < n; i++) o.push(n === 1 ? [CX + rnd(-160, 160), rnd(-40, 40)] : [CX + (i - (n - 1) / 2) * (n < 4 ? 168 : 136) * m + rnd(-10, 10), (i % 2 ? 1 : -1) * 50 * m + rnd(-6, 6)]); return o; }
function newMatch(o, idle) {
  M = { ...o, idle, sc: [0, 0], coins: 0, all: [], kids: [], chairs: [], old: [], outs: [], world: {}, t: 0, ph: 'bekle', game: 0, round: 0, bag: Bag(RULES), rule: RULES[0], tempo: 1, yon: 1, beat: 0, pump: 0, mus: { vn: 0, n: 0, left: 1, every: 10, tune: 0, key: 0 }, flash: 0, seat: 0, gulp: 0 }; const me = M;
  FX.length = WORDS.length = 0; Banner.t = 999; const used = o.teams.map((t) => HUE[t.kit]), kims = Object.keys(KISI).filter((k) => !o.teams.some((t) => t.kim[0] === k)).sort(() => Math.random() - .5), kits = ['yesil', 'siyah', 'mor', 'altin', 'mavi'].filter((k) => !used.includes(HUE[k])).slice(0, KIDS - 2);
  load([...kits.map((k) => 'f-' + k), ...kims.slice(0, KIDS - 2).map((k) => 'o-' + k)]).then(() => {
    if (M !== me) return; for (const k in PICS) delete PICS[k];
    o.teams.forEach((t, i) => M.all.push(new Kid({ kim: t.kim[0], kit: t.kit, s: o.boss && i ? S1 * 1.12 : S1, no: i, team: i })));
    kits.forEach((kit, i) => M.all.push(new Kid({ kim: kims[i], kit, s: S2, no: -1, team: -1 })));
    const L = idle ? .6 : o.humans === 2 ? .35 : o.level; for (const k of M.all) k.ai = brainOf(k, k.no >= 0 ? L : L * .55, k.no === 1 && o.habit); for (const k of M.all) if (k.no >= 0 && k.no < o.humans) { k.ai.reach = 1; k.ai.kos = 1.04; }
    M.hot = 1; newGame();
  });
}
const skinOf = () => (M && M.idle ? 'tahta' : (Mine && Mine.ball) || 'tahta');
function newGame() {
  M.game++; M.n = KIDS - 1; M.kids = M.all.slice(); M.outs.length = 0; const o = M.kids.slice(2).sort(() => Math.random() - .5), p = Math.random() < .5 ? [0, 1] : [1, 0]; o.splice(1, 0, M.all[p[0]], M.all[p[1]]); const a0 = rnd(0, TAU); M.yon = pick([-1, 1]);
  o.forEach((k, i) => { Object.assign(k, { th: a0 + i * TAU / KIDS, hide: 0, clip: 0, zoom: 1, h0: 330 + i * 40, a: 0, kedi: 0, ch: null, ko: 0 }); k.x0 = CX + Math.cos(k.th) * RX; k.z0 = Math.sin(k.th) * RZ; k.gx = k.x0; k.gz = k.z0; k.h = 400; k.keep = 1; });
  M.chairs.length = 0; for (const [x, z] of place(M.n)) M.chairs.push(newChair(x, z, 260 + rnd(0, 90))); newRound();
}
const newChair = (x, z, h = 0) => ({ x, z, tx: x, tz: z, h, vh: 0, sq: 0, vs: 0, who: null, f: null, w: rnd(0, TAU), m: pick([-1, 1]), fy: CY + z * K });
function newRound() {
  M.round++; const first = M.round === 1, r = M.rule = first ? RULES.find((q) => q.id === M.rule0) || RULES[0] : M.force ? RULES.find((q) => q.id === M.force) : M.bag(); M.t = 0; M.ph = 'gel'; M.tempo = r.tempo || 1; M.seat = 0; M.cat = M.duck = null; M.yut = 0; M.dark = 0; M.fakeT = M.kandi = 0; light(1);
  if (M.game > 1 || M.kids.length < KIDS) M.yon = Math.random() < .5 ? -M.yon : M.yon; M.len = (first ? rnd(110, 170) : rnd(70, 190)) * (r.tempo ? .85 : 1);
  M.mus = { tune: (Math.random() * 3) | 0, key: pick([-3, 0, 2, 4]), every: r.every || pick([9, 10, 10, 11]), vn: 0, n: 0, at: 0, left: 1, back: !!r.back, mute: !!r.mute };
  const p = place(M.n); M.chairs.forEach((h, i) => { h.who = h.f = null; h.kral = h.yay = h.yastik = h.ordek = h.run = h.jump = h.vx = h.vz = 0; [h.tx, h.tz] = p[i]; });
  // from where they are now back to the ring, evenly spread, order kept
  const list = M.kids.slice(); if (!list[0].keep) list.sort((a, b) => Math.atan2(a.gz / RZ, (a.gx - CX) / RX) - Math.atan2(b.gz / RZ, (b.gx - CX) / RX)); const a0 = list[0].keep ? 0 : Math.atan2(list[0].gz / RZ, (list[0].gx - CX) / RX);
  list.forEach((k, i) => { if (!k.keep) { k.th = a0 + i * TAU / list.length; k.x0 = k.gx; k.z0 = k.gz; k.h0 = k.h; } k.keep = 0; k.skin(k.s0 * (r.size || 1), (r.head || 1) * BIG); k.ch = null; k.ko = 0; k.wind = 0; k.boost = k.no >= 0 ? k.ai.kos : rnd(.86, 1); k.go('gel'); });
  if (r.on) r.on(M); if (first) { Banner.show('Başla!', 'Müzik durunca dal!'); if (!M.idle) Au.go(); } else if (r.ad) Banner.show(r.ad, r.alt); if (M.n === 1 && !M.idle) say('FİNAL! 2 SAYI', CX, 214, 30, '#ffd23e', 80);
}
/* the big moment */
function halt() {
  const r = M.rule; Tune.cut(); Banner.t = 999; M.ph = 'dur'; M.t = 0; M.shock = M.shock0 = 60; const first = M.round === 1 ? 12 : 0; for (const k of M.kids) k.rt = k.ai.react(r) + first; if (r.dark) { M.dark = 1; Au.dark(); } else if (!r.mute) { Au.stop(); light(0); M.flash = 5; quake(9); freeze(4); say('DUR!', CX, 98, 60, '#ff5a4a', 34, 'orta'); }
  for (const h of M.chairs) if (!r.dark) h.sq = -.25; if (r.stop) r.stop(M);
}
function fake() { M.fakeT = 34; M.kandi = M.t + 75; M.shock = M.shock0 = 26; Tune.cut(); Au.fake(); quake(4); for (const k of M.kids) { k.fall = Math.random() < k.ai.fake; k.rt = k.ai.react(M.rule); } }
function endRound() {
  Banner.t = 999; const l = M.kids.find((k) => k.hal !== 'otur'); if (!l) return; M.ph = 'son'; M.t = 0; light(1); throwOut(l);
  for (const h of M.chairs) if (h.kral && h.who && h.who.no >= 0) { M.sc[h.who.no]++; say('+1 TAHT!', h.x, h.fy + 36, 38, '#ffd23e', 70, h.who); Au.coin(); if (h.who.no === 0) count('taht'); }
  if (l.no >= 0) { WORDS.length = 0; const w = 1 - l.no, n = M.n === 1 ? 2 : 1, k = M.all[w]; M.sc[w] += n; M.ph = 'puan'; slow(40, .5); say(M.teams[l.no].ad === 'Sen' ? 'ELENDİN!' : `${M.teams[l.no].ad.toLocaleUpperCase('tr')} ELENDİ!`, CX, 98, 46, col(l), 90, 'orta'); Au.point(); k.win = 1; if (w === 0) { M.coins += n; if (n === 2) count('final'); } bits(k.gx, k.F - 120, 34, [col(k), '#ffd23e', '#fff', '#ff5d8f'], 10, .17, 9, 90); say('+' + n, clamp(k.gx + (k.gx > CX ? 104 : -104), 60, W - 60), k.F - 130, 60, '#fff', 90, k); k.go('zafer'); }
  if (Math.max(...M.sc) >= GOAL && M.sc[0] !== M.sc[1]) { M.ph = 'puan'; M.over = 1; if (!M.idle) Au.end(); }
  M.kids = M.kids.filter((k) => k !== l);
}
function throwOut(k) { let q; if (!M.old.length) M.old = Object.keys(OUTS).sort(() => Math.random() - .5); q = M.forceOut || M.old.pop(); const o = { q, d: OUTS[q], t: 0, k, x: k.gx, z: k.gz }; k.go('out'); k.ko = 0; k.h = 0; k.vx = k.vh = k.va = 0; k.F0 = CY + k.gz * K; k.clip = o.d.clip || 0; k.F = k.F0; k.hide = 0; k.panik = 1; const w = l2(k); o.pre = 11; o.x0 = k.gx; o.z0 = k.gz; const far = w ? -sgn(w.gx - CX) : sgn(k.gx - CX); o.x = o.d.kenar ? CX + far * 265 : o.d.orta ? CX + far * 130 : clamp(w && Math.abs(w.gx - k.gx) < 200 ? w.gx + far * 230 : k.gx, 150, W - 150); o.s = o.d.kenar || o.d.orta ? far : sgn(o.x - CX); o.z = 172; M.outs.push(o); }
/* the player who wins the point, so that the loser does not leave behind their back */
const l2 = (k) => (k.no >= 0 ? M.all[1 - k.no] : null);
function outStep(o) {
  const k = o.k; if (o.pre) { const q = 1 - --o.pre / 11; k.gx = mix(o.x0, o.x, q); k.gz = mix(o.z0, o.z, q); k.h = Math.sin(q * PI) * 110; k.a = q * TAU * o.s; k.F0 = CY + k.gz * K; if (!o.pre) { k.h = k.a = 0; Au.land(1); gas(k.gx, k.F0, 5, 4, toz, .6); if (o.d.on) o.d.on(o, k); } return true; }
  o.t++; k.panik = 0; o.d.step(o, k); return o.t <= o.d.len;
}

/* ---------- one tick ---------- */
const NONE = { d: 0, hit: 0, up: 0 }, btnOf = (k) => (M.over ? NONE : k.no >= 0 ? BTN[k.no] : k.btn);
function step() {
  if (!M || M.ph === 'bekle' || M.ph === 'bitti') return; M.t++; const r = M.rule, q = M.mus; if (M.shock) M.shock--; if (M.fakeT) M.fakeT--; if (M.gulp) M.gulp--; M.pump *= .8;
  if (M.ph === 'gel' && M.t > 26) { M.ph = 'cal'; M.t = 0; }
  if ((M.ph === 'cal' || M.ph === 'gel') && !M.fakeT) { if (M.idle) q.mute = 1; if (Tune.step(q)) { M.pump = 1; if (Math.random() < .5 && !q.mute) M.notes = (M.notes || 0) + 1; for (const h of M.chairs) h.vs = -.07; } }
  if (M.ph === 'cal' && M.t > M.len && !M.fakeT) halt();
  if (r.tick) r.tick(M);
  for (const h of M.chairs) { if (h.jump) { const k = Math.min(1, M.t / 20); h.x = mix(h.x0, h.tx, k); h.z = mix(h.z0, h.tz, k); h.h = Math.sin(k * PI) * 90; if (k === 1) { h.jump = 0; h.h = 0; h.sq = .4; Au.land(.6); puff(h.x, h.fy, 4); } } else { h.x += (h.tx - h.x) * .16; h.z += (h.tz - h.z) * .16; if (h.h > 0 || h.vh) { h.vh -= 1; h.h += h.vh; if (h.h <= 0) { h.h = 0; h.vh = h.vh < -6 ? -h.vh * .3 : 0; h.sq = .3; } } } h.fy = CY + h.z * K; h.vs += -h.sq * .25; h.vs *= .78; h.sq = clamp(h.sq + h.vs, -.4, .45); if (h.f) fightStep(h); }
  // the order changes every tick, so nobody is always first
  const n = M.kids.length; for (let i = 0; i < n; i++) { const k = M.kids[Loop.tick % 2 ? i : n - 1 - i]; if (k.no < 0) { const v = brain(k, k.btn.d) ? 1 : 0, b = k.btn; b.hit = v && !b.d; b.up = !v && b.d; b.d = v; } k.tick(btnOf(k)); }
  if (r.head && M.ph === 'cal') bump(); gasStep(); for (const w of WORDS) if (w.git) { const [x, y, q] = headAt(w.who); w.x += (clamp(x, w.img.w / 2 + 6, W - w.img.w / 2 - 6) - w.x) * .25; w.y += (clamp(y - q - 26 + w.t * .35, 92, 400) - w.y) * .25; } { const d = M.duck; if (d) { d.x += d.vx; d.y += d.vy; d.vy += .8; d.a += d.vx * .035; if (d.y > d.F) { d.y = d.F; d.a = Math.sin(d.x * .05) * .3; if (d.vy > 3) Au.duck(); d.vy *= -.5; } if (d.x < -60 || d.x > W + 60) M.duck = null; } }
  for (let i = M.outs.length; i--;) { const o = M.outs[i]; o.k.t++; const on = outStep(o); o.k.pose(); if (!on) { o.k.hide = 1; M.outs.splice(i, 1); } }
  if (M.ph === 'dur') {
    if (M.dark && M.t > 62) M.dark = 0; if (M.t === 24 && r.mute) say('DURDU!', CX, 98, 50, '#ff5a4a', 34, 'orta');
    let full = true; for (const h of M.chairs) if (!h.who || h.f || h.who.t < LOCK || h.yay) full = false; if (full && M.kids.some((k) => k.hal === 'dal' || (k.hal === 'uc' && k.h > 60))) full = false;
    if (M.t > 290 && !full) { for (const h of M.chairs) if (h.f) h.f.t = 99; for (const h of M.chairs) if (!h.who) { let b = null, d = 1e9; for (const k of M.kids) if (k.hal !== 'otur' && k.hal !== 'kap') { const e = hyp(k.gx - h.x, k.gz - h.z) - (k.no < 0 ? 400 : 0); if (e < d) { d = e; b = k; } } if (b) seat(b, h); } M.chairs.forEach((h) => { h.yay = 0; }); }
    if (full) endRound();
  } else if (M.ph === 'son') { if (M.t === 34) { dropChair(); } if (M.t > 38) newRound(); }
  else if (M.ph === 'puan' && M.t > (M.over ? 150 : 92)) { if (M.over) { M.ph = 'bitti'; if (M.idle) return Def.idle(); return matchOver(M.sc, M.coins); } newGame(); }
}
/* one chair less: the one that nobody needs most leaves with a jump */
function dropChair() { const h = M.chairs.splice((Math.random() * M.chairs.length) | 0, 1)[0]; M.n--; M.gone = h; h.t = 0; h.look = lookOf(h); h.kral = 0; Au.gone(); gas(h.x, h.fy - 40, 6, 5, toz, .8); }
/* giant heads bump into each other while running */
function bump() { for (const a of M.kids) { if (a.hal !== 'kos') continue; const b = ahead(a, 54); if (b && (a.bt || 0) < M.beat) { a.bt = M.beat + 3; a.brake = 0; Au.bump(); sparks((a.x + b.x) / 2, a.F - 150, 6); b.vha = .3; a.vha = -.3; if (Math.random() < .5) knock(b, -Math.sin(b.th) * M.yon * 6, 0, 6, 34); } } }

/* ---------- the computer ---------- */
/* L 0 to 1. habit changes single numbers */
function brainOf(k, L, habit) {
  const g = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1, a = { mean: mix(58, 13, Math.pow(L, .27)), sd: mix(20, 5, L), elbow: mix(.12, .8, L), kur: mix(.8, .45, L), fake: mix(.85, .3, L), mash: mix(1.6, 7.2, Math.pow(L, .6)), back: mix(42, 5, Math.pow(L, .36)), reach: 1, kos: 1.04, ...habit };
  a.react = (r) => Math.max(6, a.mean + g() * a.sd + (r.dark || r.mute ? 7 : 0)); a.again = () => Math.max(5, a.back + g() * 8); return a;
}
function brain(k, was) {
  const a = k.ai; if (M.ph === 'cal') {
    if (k.fall && M.fakeT) { if (--k.rt <= 0 || k.rt < 34 - M.fakeT + 2) { k.fall = 0; k.hold = 3; return 1; } }
    if (k.hal === 'kur') return --k.hold > 0; if (k.hal !== 'kos' || was) return 0;
    if (Loop.tick % 6 === 0) { const q = ahead(k, k.reach * .7); if (q && Math.random() < .16 * (k.no < 0 && q.no < 0 ? 1 : a.elbow)) { k.hold = 4; return 1; } } if (Math.random() < a.kur * .0032) { k.hold = rnd(14, 62); return 1; } return 0;
  }
  if (M.ph !== 'dur') return 0; if (k.hal === 'kap') { k.mt = (k.mt || 0) - 1; if (k.mt <= 0) { k.mt = 30 / a.mash * rnd(.75, 1.25); return !was; } return was; }
  if (k.hal === 'kur') return --k.rt > 0; if (k.hal === 'kos' || k.hal === 'dik') { if (was) return 0; return --k.rt <= 0; } return 0;
}
robot = (p, was) => { const k = M && M.all[p]; return k && M.kids.includes(k) ? brain(k, was) : 0; };

/* ---------- drawing ---------- */
/* the room exists twice, bright and dim, and only the pointer changes at the stop */
const Room = { lit: null, dim: null, no: -1, key: '' };
const dimmed = (b, w, h) => { b.drawImage(Room.lit, 0, 0); b.fillStyle = 'rgba(16,4,14,.45)'; b.fillRect(0, 0, w, h); };
function light(on) {
  if (bgOld) return; if (Room.no !== sizeNo) {
    Room.no = sizeNo; Room.key = ''; Room.yer = ''; const copy = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.x = k.getContext('2d', { alpha: false })); return k; }, w = bgCv.width, h = bgCv.height; Room.lit = copy(w, h, (b) => b.drawImage(bgCv, 0, 0));
    Room.bos = copy(w, h, (b) => b.drawImage(bgCv, 0, 0)); Room.dim = copy(w, h, (b) => dimmed(b, w, h)); Room.clean = [Room.lit, Room.dim].map((k) => copy(w, Math.ceil(70 * scale), (b) => b.drawImage(k, 0, 0)));
  }
  bgCv = on ? Room.lit : Room.dim;
}
/* ice or the record: also painted into the rooms, once at the start of the round */
function floorRoom() {
  const f = M.rule.ice ? 'buz' : M.rule.disc ? 'plak' : ''; if (Room.no !== sizeNo || f === Room.yer) return; Room.yer = f; Room.key = ''; const b = Room.lit.x, w = Room.lit.width, h = Room.lit.height; b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(Room.bos, 0, 0); b.setTransform(scale, 0, 0, scale, 0, 0);
  if (f === 'buz') b.drawImage(buzP(), CX - 450, CY - 100, 900, 218); if (f === 'plak') { b.translate(CX, CY); b.scale(1.4, 1.4 * K); b.drawImage(plakP(), -230, -230, 460, 460); } b.setTransform(1, 0, 0, 1, 0, 0); Room.dim.x.setTransform(1, 0, 0, 1, 0, 0); dimmed(Room.dim.x, w, h);
}
/* the score is painted into both rooms when it changes, so it costs nothing per frame */
function scoreRoom() {
  if (Room.no !== sizeNo) return; const key = M.idle ? '-' : M.sc.join() + M.teams.map((t) => t.kim[0] + t.kit + t.ad).join(); if (key === Room.key) return; Room.key = key;
  [Room.lit, Room.dim].forEach((k, i) => { const b = k.x; b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(Room.clean[i], 0, 0); if (M.idle) return; b.setTransform(scale, 0, 0, scale, 0, 0); Bar.draw(b, M.teams, M.sc); });
}
const drawList = [];
function draw(c) {
  if (!M) return; if (Room.no !== sizeNo && !bgOld) light(M.ph !== 'dur' || M.rule.mute); floorRoom(); scoreRoom(); const r = M.rule; if (M.dark) { c.fillStyle = '#060308'; c.fillRect(-30, -30, W + 60, H + 60); }
  if (!M.dark) { speaker(c); if (r.disc) { c.save(); c.translate(CX, CY); c.scale(1.4, 1.4 * K); c.rotate(M.da || 0); c.drawImage(etiketP(), -82, -82, 164, 164); c.restore(); } }
  for (const o of M.outs) if (!o.pre && o.d.draw) o.d.draw(c, o, o.k);
  const sh = shadowP(); if (!M.dark) for (const h of M.chairs) c.drawImage(sh, h.x - 52, h.fy - 2, 104, 24);
  for (const k of M.kids) {
    const q = depth(k.gz) * k.s / .8, f = clamp(1 - k.h / 300, .3, 1) * q; if (!M.dark && k.hal !== 'otur' && k.hal !== 'kap') c.drawImage(sh, k.gx - 38 * f, k.F - 9 * f, 76 * f, 19 * f); if (k.no < 0) continue;
    const sit = k.hal === 'otur' || k.hal === 'kap'; if (sit) c.drawImage(footRing(k.kit)(), k.ch.x - 66, k.ch.fy - 14, 132, 50); else c.drawImage(footRing(k.kit)(), k.gx - 46 * q, k.F - 17 * q, 92 * q, 34 * q);
    if (M.ph === 'cal' && !M.dark && k.hal !== 'uc') { const h = near(k); if (h && hyp(h.x - k.gx, h.z - k.gz) < k.reach) c.drawImage(footRing(k.kit)(), h.x - 55, h.fy - 8, 110, 38); }
    if (k.hal === 'kur') { c.strokeStyle = k.wind > .72 ? '#ff4b3c' : '#fff'; c.lineWidth = 7; c.beginPath(); c.ellipse(k.gx, k.F, 50 * q, 18 * q, 0, -PI / 2, -PI / 2 + TAU * k.wind); c.stroke(); }
  }
  if (M.gone) { const h = M.gone, t = h.t++, q = Math.max(0, 1 - t / 16), l = h.look; if (q) put(c, l.pic(), h.x, h.fy - l.h * .5 - t * 10, t * .12, q); else M.gone = null; }
  // far to near
  const L = drawList; L.length = 0; if (!M.dark) for (const h of M.chairs) L.push(h); for (const k of M.kids) L.push(k); for (const o of M.outs) L.push(o.k); for (let i = 1; i < L.length; i++) { const v = L[i], z = zOf(v); let j = i - 1; while (j >= 0 && zOf(L[j]) > z) { L[j + 1] = L[j]; j--; } L[j + 1] = v; }
  if (M.dark) for (const k of M.kids) eyes(c, k); else for (const v of L) if (v.fy !== undefined) drawChair(c, v); else v.paint(c); if (M.duck) put(c, duck(), M.duck.x, M.duck.y - 28, M.duck.a, -M.duck.s, 1);
  if (M.cat) drawCat(c); for (const o of M.outs) if (!o.pre && o.d.over) o.d.over(c, o, o.k);
  for (const k of M.kids) if (k.no >= 0) {
    const [hx, hy, hr] = headAt(k); if (k.no && M.humans === 1 && !M.dark) { const a = k.a + k.ha, q = depth(k.gz) * k.s * k.headS / 1.36; put(c, fes(), hx + Math.sin(a) * hr * 1.02, hy - Math.cos(a) * hr * 1.02, a, k.dir * q, q); }
    if (!hasWord(k)) c.drawImage(mark(k.kit, M.humans === 2 ? k.no + 1 : '')(), hx - 20, Math.max(70, hy - hr - (k.no && M.humans === 1 ? 58 : 46)) - Math.abs(Math.sin(Loop.tick * .1)) * 6, 40, 40);
    if (!M.idle && k.no < M.humans && !M.over) hint(c, k);
  }
  for (const h of M.chairs) if (h.f) fightBar(c, h);
  if (M.flash) { c.globalAlpha = M.flash-- * .07; c.fillStyle = '#fff'; c.fillRect(-20, -20, W + 40, H + 40); c.globalAlpha = 1; }
  drawGas(c); drawFx(c); if (!M.idle) { if (M.dark) Bar.draw(c, M.teams, M.sc); Banner.draw(c, 104); }
}
const zOf = (v) => (v.fy !== undefined ? v.z - .5 : v.hal === 'out' ? 999 : v.hal === 'otur' || v.hal === 'kap' ? v.ch.z + (v.side === 1 ? .2 : 0) : v.hal === 'uc' && M.ph === 'dur' ? v.gz - 110 : v.gz);
/* seats hardly turn, so they are kept ready in every size they need (in a few steps) and copied dot for dot, which is several times quicker */
const Hazir = new Map(); let hazirNo = -1;
function readySeat(l, w, h, m) { if (hazirNo !== sizeNo || Hazir.size > 40) { Hazir.clear(); hazirNo = sizeNo; } let a = Hazir.get(l); if (!a) Hazir.set(l, (a = new Map())); const k = (w * 4096 + h) * m; let p = a.get(k); if (!p) { if (a.size > 60) a.clear(); p = document.createElement('canvas'); p.width = w; p.height = h; const b = p.getContext('2d'); if (m < 0) { b.translate(w, 0); b.scale(-1, 1); } b.imageSmoothingQuality = 'high'; b.drawImage(l.pic(), 0, 0, w, h); a.set(k, p); } return p; }
const dot = (v) => Math.round(v * scale) / scale;
function drawChair(c, h) {
  const l = lookOf(h), q = h.sq, d = depth(h.z), y = h.fy + 14 - h.h, T = Loop.tick, up = h.run ? 20 : 0; if (h.run) for (const i of [0, 1]) { const w = Math.sin(T * .6 + i * PI), p = ayak[i](); put(c, p, h.x + (i ? 20 : -20) + w * 7, y - 13 - Math.max(0, w) * 10, w * .3, 1); }
  if (!h.run && !h.yastik && !h.ordek && Math.abs(q) < .11) { const q2 = Math.round(q * 20) / 20, d2 = Math.round(d * 28) / 28, w = Math.round(l.w * d2 * (1 + q2 * .5) * scale), g = Math.round(l.h * d2 * (1 - q2) * scale); c.drawImage(readySeat(l, w, g, h.m), dot(h.x - w / scale / 2), dot(y - g / scale), w / scale, g / scale); return; }
  c.save(); c.translate(h.x, y - up); if (h.run) c.rotate(Math.sin(T * .3) * .1); c.scale(d * (1 + q * .5) * h.m, d * (1 - q)); c.drawImage(l.pic(), -l.w / 2, -l.h, l.w, l.h); if (h.yastik) c.drawImage(yastik(), l.sx - 37, -l.seat - 34 - 14, 74, 41); if (h.ordek) c.drawImage(duck(), l.sx - 33, -l.seat - 66 + Math.sin(T * .2) * 2, 66, 63); c.restore();
}
/* the cat never sits still: it jumps up and down on its chair and from chair to chair */
function drawCat(c) { const q = M.cat, h = q.h; if (!h || M.dark) return; const k = q.from && q.t < 14 ? q.t / 14 : 1, a = q.from || h, bx = mix(a.x, h.x, k), u = k < 1 ? 0 : Math.abs(Math.sin(Loop.tick * .11)), by = mix(a.fy, h.fy, k) - seatOf(h) - 14 - Math.sin(k * PI) * 70 - u * 16, s = k < 1 ? sgn(h.x - a.x) : (Math.floor(Loop.tick * .11 / PI) % 2 ? 1 : -1); put(c, kedi(), bx, by, (k < 1 ? mix(-.5, .5, k) : -.35 + u * .2) * s, s * 1.05, 1.05); }
/* what the button does, only as a picture: the key goes down when it is time. In the first round and in the first fights */
function hint(c, k) {
  const T = Loop.tick, f = k.hal === 'kap', stopd = M.ph === 'dur' && (k.hal === 'kos' || k.hal === 'dik'); if (f ? M.game > 2 : M.round > 1 || !(stopd || M.ph === 'cal' && k.hal === 'kos')) return;
  const dn = f ? T % 8 < 4 : stopd && T % 16 < 9, p = keyCap(k.no ? '↑' : 'W', k.kit, dn)(), s = f ? k.side : k.gx > CX ? 1 : -1, z = stopd || f ? 1.15 : .8; if (!stopd && !f) c.globalAlpha = .6; put(c, p, clamp(k.gx + s * 92, 40, W - 40), k.F - 96, 0, z); c.globalAlpha = 1;
}
function eyes(c, k) { const h = k.head(); for (const e of [2, 15]) { const x = h.x + k.dir * e; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, h.y, 6, k.ko ? 1.5 : 8, 0, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(x + k.dir * 2, h.y, 2.6, 0, TAU); c.fill(); } }
function fightBar(c, h) { const f = h.f, y = h.fy + 18, l = f.a.side < 0 ? f.a : f.b, r = l === f.a ? f.b : f.a, k = clamp(.5 + (l.pts - r.pts) / 8, .04, .96); c.fillStyle = '#1b0d06'; c.fillRect(h.x - 64, y - 4, 128, 22); c.fillStyle = col(l); c.fillRect(h.x - 60, y, 120 * k, 14); c.fillStyle = col(r); c.fillRect(h.x - 60 + 120 * k, y, 120 * (1 - k), 14); c.fillStyle = '#fff'; c.fillRect(h.x - 62 + 120 * k, y - 4, 4, 22); }
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const R = (kim, kit, level, note, habit) => ({ kim: [kim], kit, level, note, habit });
const RIVALS = [
  R('panik', 'mavi', .05, 'Hep erken atlar', { kur: 5, fake: 1, mean: 58, back: 44 }), R('tosun', 'kirmizi', .14, 'Oturdu mu kalkmaz', { mash: 3.6, mean: 40, back: 34 }), R('bilgin', 'yesil', .23, 'Sahte duruşa kanmaz', { fake: 0, kur: .2, elbow: .1, mean: 35 }), R('kirpi', 'pembe', .32, 'Dirseği sivri', { elbow: 1.4 }),
  R('tarik', 'mavi', .41, 'Çok hızlı koşar', { kos: 1.3, elbow: 1 }), R('koca', 'mor', .56, 'Seni sandalyeden iter', { mash: 7.6, back: 9, mean: 18 }), R('limon', 'yesil', .66, 'Pusuya yatar', { kur: .9, back: 7, mean: 16.5 }), R('kaleci', 'siyah', .73, 'Çok uzağa uçar', { reach: 1.35, mean: 16 }),
  R('pilot', 'kirmizi', .8, 'Dirsek, dirsek, dirsek', { elbow: 1.5, mean: 15, back: 6 }), R('portakal', 'altin', .85, 'Refleksi şimşek', { mean: 13, sd: 3 }), R('yilan', 'turkuaz', .9, 'Yer çalar', { back: 4, mash: 7.6 }), R('tahta', 'altin', 1, 'Son patron', { elbow: 1.2, mash: 7.6, reach: 1.15, fake: .1, mean: 12 })
];
V.kadro = ((old) => () => old().replace('Zıplama', 'Atlayış').replace('Güç', 'Dirsek').replace('Takımları seç', 'Oyuncuları seç').replace('Takımını seç', 'Oyuncunu seç'))(V.kadro);
/* back in the menu after a finished match: show a new demo */
Act.ana = ((old) => () => { if (M && M.ph === 'bitti' && screenNow !== 'sonuc') Def.idle(); old(); })(Act.ana);
function boot() {
  background((c) => { const i = IMG['a-sinif']; if (has('a-sinif')) { const k = Math.max(W / i.width, H / i.height); c.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); } chalk(c); });
  fit(); Menu({
    id: 'muzik', title: 'Müzik Durdu', logo: 'Müzik<em>Durdu</em>', team: 1, balls: Object.fromEntries(Object.keys(CHAIRS).map((k) => [k, [CHAIRS[k].ad, CHAIRS[k].fiyat]])), ballsName: 'Koltuklar', icon: (k) => iconOf(CHAIRS[k].pic()), act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> 1. oyuncu &nbsp; <b>↑</b> veya <b>Enter</b> 2. oyuncu<br>Müzik durunca bas, sandalyeye dal. Çalarken bas, öndekine dirsek at. Basılı tut, daha uzağa dal.',
    daily: [['dirsek', 8, '8 kişiye dirsek at'], ['ilk', 5, '5 kez ilk sen otur'], ['kap', 4, '4 sandalye kapışması kazan'], ['final', 2, '2 final kazan'], ['otur', 15, '15 kez sandalye kap'], ['taht', 1, 'Altın tahtı kap'], ['osuruk', 2, '2 kez osuruk yastığına otur']],
    stats: [['otur', 'Oturma'], ['ilk', 'İlk oturan'], ['dirsek', 'Dirsek'], ['kap', 'Kapışma'], ['final', 'Final'], ['erken', 'Erken dalış']], rivals: RIVALS,
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; Tune.cut(); load(['o-' + k[0], 'o-' + k[1], 'f-turuncu', 'f-turkuaz']).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .6, teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); humans = 0; } }); },
    start(o) { Tune.cut(); GAS.length = NOTES.length = 0; humans = DEMO ? 0 : o.humans; o.rule0 = o.rule; const r = o.mode === 'turnuva' && RIVALS.find((q) => q.kim[0] === o.teams[1].kim[0]); o.habit = r ? r.habit : null; o.boss = o.mode === 'turnuva' && o.teams[1].kim[0] === 'tahta'; newMatch(o, false); }
  });
}
load(PICT).then(boot);
