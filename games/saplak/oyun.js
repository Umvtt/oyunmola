/* Şaplak. The hand slapping game at a class table. One slaps, the other one pulls away, roles swap all the time.
   Slapper: hold = the hand goes up, let go = slap. A very short tap, or pressing again right after letting go, is only a twitch.
   Victim: press = pull the hand away. Pulling for nothing (KORKTU!) makes the hand freeze on the table for a moment.
   Every slap swells the hand. A full hand takes off like a balloon and takes its owner along. */
const GOAL = 5, MX = W / 2, TY = 404, HY = 466, SEAT = 398, X0 = [256, 704], FULL = 44, TAP = 7, SLEEP = 165, OUT = 25, LOCK = 46;
let M = null;

/* all sound calls of the game in one place */
const tone = (...a) => Snd.tone(...a), hiss = (...a) => Snd.noise(...a), pan = (p) => (p ? (p.team ? .3 : -.3) : 0);
const SES = {
  slap(p, pow, n) { hiss(.06, .5 + pow * .4, 3400, 1100, 'bandpass', .9); hiss(.03, .4, 7000, 3000, 'highpass', .6); tone(360, 120, .08, 'square', .05 + pow * .04); Ses.hit(.6 + pow * .5, 1.25 - pow * .3, pan(p)); if (n > 1) Ses.combo(n * 2); if (pow > .75) Ses.slam(.5, 1.2, pan(p)); },
  table(pow) { Ses.slam(.45 + pow * .5, 1.1); tone(130, 60, .18, 'triangle', .3); hiss(.05, .3, 1200, 500); },
  ouch(p, pow) { const f = 420 + p.st.hiz * 40; tone(f, f * (1.5 + pow), .12, 'sawtooth', .05); tone(f * (1.5 + pow), f * .7, .22, 'sawtooth', .05, .12); },
  raise(k) { tone(170 + k * 300, 190 + k * 330, .05, 'triangle', .04); }, full() { tone(720, 980, .09, 'triangle', .08); }, twitch() { hiss(.05, .14, 1500, 2600, 'bandpass', 1.5); }, fall(k) { hiss(.14 + k * .1, .1 + k * .14, 700, 3200, 'bandpass', 1.4); },
  heart() { tone(78, 46, .12, 'sine', .4); tone(70, 42, .12, 'sine', .3, .15); },
  pull() { Snd.throw(); tone(300, 620, .07, 'triangle', .07); }, scared(p) { Ses.ooh(.45); tone(700, 1250, .09, 'sine', .1); tone(1250, 480, .22, 'sine', .09, .09); }, close() { Ses.pop(.9, 1.4); tone(1200, 1800, .12, 'sine', .08); }, sleep() { Snd.sad(); }, swap() { Ses.click(.7, 1.2); },
  full2() { tone(120, 900, .6, 'triangle', .14); }, lift() { tone(200, 760, .5, 'sine', .14); tone(400, 1500, .5, 'sine', .05); }, squeak() { tone(900, 1300, .06, 'sawtooth', .06); tone(1300, 700, .11, 'sawtooth', .06, .06); }, quack() { tone(520, 420, .09, 'sawtooth', .12); tone(560, 380, .13, 'sawtooth', .12, .12); },
  fart(t) { const f = 95 + Math.sin(t * .22) * 45 + rnd(-14, 14); tone(f, f * rnd(.8, 1.2), .075, 'sawtooth', .13); tone(f * 2.02, f * 1.8, .06, 'square', .035); hiss(.05, .08, 500, 300); },
  bang() { Ses.boom(1); Ses.pop(1.2, .8); }, land() { Snd.slam(); Snd.bonk(); }, bounce() { Ses.bounce(.9); }, sting() { tone(2200, 900, .08, 'square', .09); hiss(.05, .3, 5000, 2500, 'highpass'); }, buzz() { tone(210, 200, .06, 'sawtooth', .025); }, splat() { Snd.splat(); }, meow() { tone(620, 940, .14, 'sawtooth', .07); tone(940, 420, .3, 'sawtooth', .07, .14); }, clash() { hiss(.05, .8, 3800, 1200, 'bandpass', .8); Ses.hit(1.1, 1.3); Ses.cheer(.4); },
  cheer(k) { Ses.cheer(k); }, start() { for (let i = 0; i < 12; i++) { tone(1870, 1860, .06, 'triangle', .07, i * .055); tone(2810, 2800, .05, 'sine', .04, i * .055 + .02); } }, beat(n) { Snd.drum(n); }, sneeze() { hiss(.2, .4, 2500, 700, 'bandpass', .7); }
};

/* ---------- one kid at the table ----------
   st: hover, raise, fake, fall, land (the slapping hand) or lie, out, lock, hurt (the hand on the table) */
class Oyuncu extends Kukla {
  constructor(o) {
    super({ s: 2, st2: 0, ...o }); const s = this.st; this.headS = 168 / Math.sqrt(s.w * s.h) / 2; this.x = X0[this.team]; this.y = SEAT; this.dir = this.team ? -1 : 1;
    Object.assign(this, { mode: 'lie', mt: 0, ch: 0, fd: 9, sis: M.rule.sis || 0, gs: 0, vgs: 0, flat: 0, vflat: 0, oy: 40, voy: -9, hx: this.x, hy: 520, vhx: 0, vhy: 0, stale: 0, fly: null, joyT: 0, cream: 0, cry: 0, hitN: 0, clean: 1, shield: M.rule.shield ? 1 : 0, face: 0 }); this.gs = this.sis;
  }
  go(m) { this.mode = m; this.mt = 0; }
  get down() { return this.mode === 'lie' || this.mode === 'lock' || this.mode === 'hurt'; }
  /* where the hand wants to be */
  aim() {
    if (this.face > 0) { this.face--; const [x, y] = headXY(this), k = this.face > 9; if (this.face === 9) { this.sq = -.26; this.vha -= this.dir * .25; Ses.hit(1, .8); sparks(x + this.dir * 40, y, 10, '#ffd23e', 8); } return [x + this.dir * (k ? 46 : 80), y + (k ? 6 : 50), .5]; }
    const d = this.dir, w = M.rule, r = this.ch, rise = halfHand(this) * .62, reach = (this.slapper && toolOf(this) ? toolOf(this).reach : 0), hov = [MX - d * (26 + reach * .8), HY - 104 - rise], top = [MX - d * (112 + reach * .25), 166 + reach * .45];
    switch (this.mode) {
      case 'hover': return [hov[0], hov[1] + Math.sin(Loop.tick * .13 + this.ph) * 5, .3];
      case 'raise': { const e = Math.sqrt(r), j = r >= 1 ? 3.2 : r * 1.6; return [mix(hov[0], top[0], e) + rnd(-j, j), mix(hov[1] - 6, top[1], e) + rnd(-j, j), .5]; }
      case 'fake': { const k = Math.sin(clamp(this.mt / this.fd, 0, 1) * PI); return [mix(this.fx, MX - d * (12 + reach), k * .5), mix(this.fy, HY - rise, k * .5), .8]; }
      case 'fall': { const z = this.mt / this.fd, k = clamp(z, 0, 1), q = k < .3 ? -Math.sin(k / .3 * PI) * .07 * this.ch : Math.pow((k - .3) / .7, 1.7); return [mix(this.fx, MX - d * (8 + reach), q), mix(this.fy, HY - rise - 10, q), 1]; }
      case 'land': return [MX - d * (8 + reach), HY - rise * .9 - 4, .7];
      case 'out': { const k = this.mt < M.outAt ? 0 : 1; return [mix(MX - d * 14, this.x + d * 92, k), k ? HY - 84 - rise * .6 : HY - rise, k ? .5 : .3]; }
      case 'again': return [MX - d * (60 + reach), mix(HY - 90, 190, clamp(this.mt / 12, 0, 1)), .6];
      case 'hurt': { const k = Math.sin(clamp(this.mt / this.hurtD, 0, 1) * PI); return this.mt < 3 ? [MX - d * 8, HY - rise * .6, .8] : [MX - d * (20 + 60 * k) + Math.sin(this.mt * 1.9) * 26 * k, HY - rise - 90 * k, .6]; }
      default: { const j = this.mode === 'lock' ? 3 : 0; return [MX - d * 14 + rnd(-j, j), HY - rise + rnd(-j, j) * .4, .34]; }
    }
  }
  /* body and hand follow with springs */
  move() {
    const d = this.dir, f = foe(this), w = M.rule; this.mt++; this.gs += this.vgs += (this.sis - this.gs) * .16 - this.vgs * .3; this.flat += this.vflat += -this.flat * .22 - this.vflat * .28; if (this.cry) this.cry--;
    if (this.fly) return flyStep(this);
    const [tx, ty, k] = this.aim(); if (k >= 1) { this.hx = tx; this.hy = ty; this.vhx = this.vhy = 0; } else { this.vhx = (this.vhx + (tx - this.hx) * k) * (1 - k * .75); this.vhy = (this.vhy + (ty - this.hy) * k) * (1 - k * .75); this.hx += this.vhx; this.hy += this.vhy; }
    // sitting: a spring on the chair
    this.voy += .75; this.oy += this.voy; if (this.oy > 0) { const v = this.voy; this.oy = 0; this.voy = v > 3 ? -v * .32 : 0; if (v > 4) { this.vsq += .05; Snd.land(.4); } } if (this.joyT && this.oy === 0) { this.joyT--; if (this.joyT % 3 === 0) this.voy = -7; } this.y = SEAT + this.oy;
    const fear = !this.slapper && f.mode === 'raise' && this.mode === 'lie' ? f.ch : 0, lean = this.mode === 'raise' ? .1 - .26 * this.ch : this.mode === 'fall' || this.mode === 'land' ? .4 : this.mode === 'out' ? -.22 : this.mode === 'hurt' ? -.08 : this.mode === 'lock' ? .1 : .16 - fear * .16, bob = Math.sin(Loop.tick * .05 + this.ph) * .025;
    this.va += (d * (lean + bob) - this.a) * .12; this.va *= .72; this.a += this.va; if (fear > .3) { this.a += rnd(-.012, .012) * fear; this.ha += rnd(-.03, .03) * fear; }
    this.vha += -this.ha * .13 - this.va * .5; this.vha *= .86; this.ha = clamp(this.ha + this.vha, -.8, .8); this.vsq += -this.sq * .22; this.vsq *= .82; this.sq = clamp(this.sq + this.vsq, -.4, .34);
    const h = this.hands[1], up = this.joyT > 0 || this.mode === 'hurt', [bx, by] = up ? this.at(46 + Math.sin(Loop.tick * .7) * 9, 78) : this.mode === 'lock' ? this.at(30, 40) : this.at(24, -34); h.x += (bx - h.x) * .3; h.y += (by - h.y) * .3;
    if (fear > .25 && Loop.tick % 9 === 0) drop(this, 1, 2.5); if (this.mode === 'lock' && this.mt % 6 === 0) drop(this, 1, 3); if (this.cry && this.cry % 3 === 0) drop(this, 2, 5);
    if (this.mode === 'raise' && r1(this)) { if (Loop.tick % 3 === 0) flame(this.hx + rnd(-18, 18), this.hy - 26, 12); if (Loop.tick % 26 === 0) SES.heart(); }
    if (this.sis > .5 && Loop.tick % (this.sis > .8 ? 7 : 14) === 0) puff(this.hx + rnd(-20, 20), this.hy - halfHand(this) * .7, 1, 'rgba(255,240,230,.42)', .7);
  }
}
const r1 = (p) => p.ch >= 1, foe = (p) => M.men[1 - p.team], BIG0 = 1.5, handS = (g) => BIG0 * (M.rule.size || 1) + Math.max(0, g) * 1.5, halfHand = (p) => 25 * 1.35 * handS(p.gs) * (M.rule.hand === 'pati' ? 1.1 : 1);
const headXY = (p) => { const h = p.head(); return [h.x, h.y]; };
/* tears and sweat */
function drop(p, n, v) { const [x, y] = headXY(p); for (let i = 0; i < n && FX.length < 160; i++) FX.push({ k: 0, c: '#a5e4ff', x: x + p.dir * rnd(-34, 46), y: y - rnd(-6, 40), vx: rnd(-1, 1) * v * .7, vy: -rnd(.4, 1) * v, g: .28, s: rnd(3.5, 6), t: 0, m: 34 }); }

/* one word for each player, on the player's half of the blackboard, never over a face. The same words come again, so their pictures are kept */
{ const make = textStamp, kept = new Map(); let no = -1; textStamp = (s, size, col, edge) => { if (no !== sizeNo || kept.size > 60) { kept.clear(); no = sizeNo; } const k = s + size + col + edge; if (!kept.has(k)) kept.set(k, make(s, size, col, edge)); return kept.get(k); }; }
const SAY = [null, null]; function say(p, s, size = 38, col = '#fff', life = 48, x = MX + (p.team ? 62 : -62)) { const o = SAY[1 - p.team]; if (Banner.t < 88) Banner.t = 88; SAY[p.team] = { x, img: textStamp(s, Math.round(size / 3) * 3, col), t: 0, m: life, y: o && o.t < o.m - 8 && o.y < 140 ? 168 : 118 }; }

/* ---------- roles ---------- */
const swap = (to, wait = 16) => { const m = M; m.gap = wait; m.nextS = to; };
function setRoles(s) { const m = M; m.sl = s; m.combo = 0; m.sleep = 0; m.men.forEach((p, i) => { p.slapper = i === s; p.ch = 0; p.stale = 1; if (p.slapper) p.go('hover'); else if (p.mode !== 'hurt' && p.mode !== 'lock') p.go('lie'); }); SES.swap(); if (m.rule.turn) m.rule.turn(m, m.men[s], m.men[1 - s]); }
const fallTime = (p, ch) => Math.round((10 + 16 * Math.pow(ch, 1.8)) * (1.09 - p.st.hiz * .03) * (M.rule.fall || 1)), power = (p, ch) => (.09 + .42 * Math.pow(ch, 1.4)) * (.88 + p.st.guc * .04) * (M.rule.dmg || 1) * (p.kick || 1) * (1 + .4 * (p.sis - (M.rule.sis || 0))) * (M.hot ? 1.7 : 1); // a swollen hand hits harder: the loser gets a chance;
/* the slapping hand listens to its button */
function slapper(p, b) {
  const m = M, w = m.rule, v = foe(p);
  if (p.mode === 'hover' || p.mode === 'raise') { if (++m.sleep > SLEEP) return asleep(p); }
  if (p.mode === 'hover') { if (b.d && (b.hit || p.stale) && p.mt > 3) { p.go('raise'); p.ch = 0; p.keep = 0; if (w.bee) w.moved(m, p); } if (!b.d) p.stale = 0; }
  if (p.mode === 'raise') {
    if (w.fish && w.fish(m, p)) return; const was = p.ch; p.ch = clamp((p.mt - TAP) / FULL * (w.charge || 1) * (p.boss ? 1.12 : 1), p.keep || 0, 1); if (p.mt % 6 === 0 && p.ch < 1 && p.ch > 0) SES.raise(p.ch); if (p.ch >= 1 && was < 1) { SES.full(); sparks(p.hx, p.hy, 7, '#ffd23e', 5); }
    if (!b.d) { p.fx = p.hx; p.fy = p.hy; if (p.mt < TAP && !p.keep) twitch(p); else release(p); }
  } else if (p.mode === 'fake') { if (p.mt >= p.fd) { p.stale = b.d; p.go('hover'); } else if (b.hit) p.stale = 1; }
  else if (p.mode === 'fall') {
    // pressing again at once catches the hand in the air: a twitch from the top
    if (b.hit && !p.again && p.mt <= 7 && p.mt < p.fd - 3 && !w.fish) { p.keep = p.ch * .8; p.go('raise'); p.mt = TAP + 1; m.fakes++; SES.twitch(); return; }
    if (p.mt >= p.fd) landed(p, v);
  } else if (p.mode === 'again') { if (p.mt >= 16) { p.fx = p.hx; p.fy = p.hy; p.fd = 14; p.go('fall'); p.mt = 0; p.late = 1; SES.fall(p.ch); } }
  else if (p.mode === 'land' && p.mt >= (p.landD || 13) && !m.gap) { p.go('hover'); p.stale = 1; }
}
function twitch(p) { p.fd = Math.round(15 * (M.rule.fall > 1 ? M.rule.fall : 1)); p.go('fake'); p.fx = p.hx; p.fy = p.hy; M.fakes++; M.sleep = Math.max(0, M.sleep - 12); SES.twitch(); if (M.rule.moved) M.rule.moved(M, p); }
function release(p) { p.keep = 0; p.fd = fallTime(p, p.ch); p.go('fall'); SES.fall(p.ch); if (M.rule.moved && !M.rule.cat) M.rule.moved(M, p); }
/* the hand on the table listens to its button */
function victim(p, b) {
  const m = M, s = foe(p), w = m.rule;
  if (p.mode === 'lie') { if (b.hit) { p.go('out'); p.safe = 0; SES.pull(); if (w.moved) w.moved(m, p); } }
  else if (p.mode === 'out') { if (p.mt >= OUT + m.outAt) { if (p.safe) p.go('lie'); else { p.go('lock'); if (s.mode !== 'fall') { say(p, pick(['KORKTU!', 'KORKAK!', 'TIRSTI!']), 38, '#7fe3ff', 42); SES.scared(p); p.voy = -5; p.sq = .2; if (!s.robo) count('kork'); s.sq = -.1; } } } }
  else if (p.mode === 'lock') { if (p.mt >= LOCK - p.st.zip * 2) p.go('lie'); }
  else if (p.mode === 'hurt') { if (p.mt >= p.hurtD) p.go('lie'); }
}
const isSafe = (v) => v.mode === 'out' && v.mt >= M.outAt + 1 && v.mt < OUT + M.outAt - 1;
/* the hand comes down */
function landed(p, v) { const w = M.rule; p.go('land'); p.landD = 13; p.vflat = -.2; if (w.land && w.land(M, p, v)) return; if (isSafe(v)) missed(p, v); else hit(p, v, power(p, p.ch)); }
function hit(p, v, dmg, soft) {
  const m = M, w = m.rule, pow = p.ch; m.combo++; const n = m.combo; dmg *= 1 + (n - 1) * .15; if (w.hit) dmg = w.hit(m, p, v, dmg) ?? dmg; if (v.boss) { dmg *= .88; Snd.bonk(); } dmg = Math.min(dmg, .7);
  v.sis += dmg; v.vgs += .05 + pow * .06; v.vflat = -.16 - pow * .16; v.flat = -.25 - pow * .25; v.clean = 0; v.hurtD = Math.max(16, 25 - n * 2); v.go('hurt'); v.voy = -4 - pow * 6; v.va -= v.dir * (.05 + pow * .1); v.vha += v.dir * rnd(.1, .2) * (n % 2 ? 1 : -1); v.sq = .14 + pow * .16; v.cry = 14 + pow * 26 + v.sis * 20; p.vsq -= .04;
  const x = MX, y = HY - 16; freeze(Math.round(3 + pow * 5)); quake(4 + pow * 12); jolt(.4 + pow); SES.slap(v, pow, n); SES.ouch(v, pow); if (w.snd) w.snd(); { const T = toolOf(p); if (T && T.snd) T.snd(); } if (pow > .3) ring(x, y + 8, 110 + pow * 120, '#fff'); sparks(x, y, 8 + pow * 12, '#ffe08a', 8 + pow * 6);
  say(v, v.boss && n < 3 ? pick(['TOK!', 'TAK!', 'KÜTÜK!']) : w.say ? pick(w.say) : n === 3 ? 'ÜÇLÜ!' : pow > .8 ? pick(['ŞLAAAP!', 'KÜTTT!', 'YANDI!']) : pow > .35 ? pick(['ŞAAP!', 'ŞLAP!', 'PATT!']) : pick(['ŞAP!', 'PIT!', 'ÇIT!']), 30 + pow * 18 + n * 3, pow > .8 ? '#ffd23e' : n > 1 ? '#ff9d3c' : '#fff');
  if (!p.robo) { count('sap'); if (pow >= 1) { count('full'); m.coins++; } if (n === 3) { count('uclu'); m.coins++; } }
  if (v.sis >= 1) return burst(v, p); if (pow >= 1) slow(16, .4);
  if (n >= 3 || soft) swap(v.team, 24);
}
function missed(p, v) {
  const m = M, w = m.rule, pow = p.ch, near = v.mt - m.outAt < 8; v.safe = 1; p.sis += (.03 + .1 * pow) * (w.self || 1); p.vgs += .05; p.flat = -.3 - pow * .2; p.clean = 0; p.landD = 30; p.voy = -3 - pow * 5; p.sq = .16; p.vha += p.dir * .15; p.cry = 10 + pow * 14; freeze(2 + pow * 3); quake(5 + pow * 9); jolt(.8 + pow * 1.4); SES.table(pow); puff(MX, HY + 6, 8, 'rgba(255,220,170,.5)', 5); sparks(MX, HY, 6, '#fff', 7);
  if (near && pow > .2) { say(v, 'SON ANDA!', 40, '#7be495'); SES.close(); slow(18, .35); v.joyT = 14; if (!v.robo) { count('son'); m.coins++; } } else say(p, pick(['ISKA!', 'MASAYA!', 'BOŞA!']), 36, '#ffd9a8'); if (w.miss) w.miss(m, p, v);
  if (p.sis >= 1) return burst(p, v); swap(v.team, 22);
}
function asleep(p) { const v = foe(p), m = M; say(p, 'UYUDU!', 40, '#b9c6ff'); SES.sleep(); p.sis += .07; p.ha = -p.dir * .6; if (p.sis >= 1) return burst(p, v); p.go('lie'); swap(v.team, 14); }
/* cups and things on the table jump */
function jolt(v) { for (const q of M.things) { q.vy = -rnd(2.2, 4.6) * v - 1; q.va = rnd(-.09, .09) * v; } }

/* ---------- a full hand: up it goes ---------- */
function burst(p, w) {
  const m = M; if (m.wait) return; m.wait = 999; m.win = w.team; m.gap = 0; m.sc[w.team]++; p.fly = { t: 0, th: rnd(-2, -1), bx: p.x, by: p.y, vx: 0, vy: 0, z: 1, end: m.end = pick(['masa', 'masa', 'cam', 'pencere'].filter((e) => e !== m.end || e === 'masa')) }; p.sis = 1.12; p.go('hurt'); say(p, pick(['ŞİŞTİ!', 'DOLDU!', 'PATLIYOR!']), 46, '#ff8a6b', 70); freeze(8); slow(46, .4); quake(16); SES.full2(); w.joyT = 60; w.go('land'); w.landD = 9999;
  if (m.humans === 1 && w.team === 0) { count('balon'); m.coins++; if (w.clean) { count('temiz'); m.coins += 2; } } if (m.sc[w.team] >= GOAL) m.over = 1;
}
function flyStep(p) {
  const f = p.fly, m = M, w = foe(p); f.t++; const t = f.t, L = 186;
  if (t < 34) { p.sis = 1.12 + t * .006 + Math.sin(t * 1.3) * .03; p.hx += (MX - p.dir * 40 - p.hx) * .1; p.hy += (330 - p.hy) * .06; p.y = SEAT; p.ha = rnd(-.1, .1); p.oy = 0; f.bx = p.x; f.by = p.y; if (t === 33) { f.up = 1; SES.lift(); say(p, 'UÇUYOR!', 40, '#fff', 60); } return; }
  if (t < 78) { p.hy += (118 - p.hy) * .05; p.hx += (p.dir > 0 ? 400 - p.hx : 560 - p.hx) * .03 + Math.sin(t * .3) * 2; f.vh = 0; }
  else if (t < 160) { if (t === 78) { Ses.cheer(.5); w.joyT = 50; } SES.fart(t); f.th += Math.sin(t * .13 + p.ph) * .19 + rnd(-.13, .13); const v = 15; p.hx += Math.cos(f.th) * v; p.hy += Math.sin(f.th) * v; if (p.hx < 90 || p.hx > W - 90) { f.th = PI - f.th; p.hx = clamp(p.hx, 90, W - 90); SES.bounce(); quake(6); } if (p.hy < 100 || p.hy > 330) { f.th = -f.th; p.hy = clamp(p.hy, 100, 330); } if (t % 2) puff(p.hx - Math.cos(f.th) * 60, p.hy - Math.sin(f.th) * 60, 2, 'rgba(255,214,150,.5)', 3); p.sis = 1.2 + Math.sin(t * .9) * .05; }
  if (t === 160) {
    f.free = 1; f.a0 = p.a;
    if (f.end === 'pencere') { f.wx = p.hx > MX ? 790 : 170; f.sx = f.bx; f.sy = f.by; tone(300, 2200, .5, 'sine', .14); say(p, 'GÜLE GÜLE!', 42, '#9fe0ff', 60); w.joyT = 40; }
    else { p.sis = 0; p.gs = -.3; p.vgs = 0; SES.bang(); freeze(7); quake(24); ring(p.hx, p.hy, 230, '#ffd23e'); ring(p.hx, p.hy, 130, '#fff'); bits(p.hx, p.hy, 34, ['#ff5a4a', '#ff9d6b', '#fff', '#ffd23e'], 15, .2, 11, 80); say(p, 'PAAAT!', 54, '#ffd23e', 60); slow(24, .4); f.vx = p.hx > MX ? -4 : 4; f.vy = -7; f.spin = rnd(.12, .2) * sgn(f.vx); }
  }
  if (f.free && f.end === 'pencere') { const k = clamp((t - 160) / 34, 0, 1); p.x = f.bx = mix(f.sx, f.wx, k); p.y = f.by = mix(f.sy, 158, k) - Math.sin(k * PI) * 60; p.a += .3; f.z = Math.max(.02, 1 - Math.pow(k, .7)); const [ax, ay] = p.at(20, 120); p.hx = ax; p.hy = ay; if (t === 194) { f.gone = 1; tone(2400, 2380, .5, 'sine', .12); tone(3600, 3580, .4, 'sine', .06); sparks(f.wx, 158, 9, '#fff', 6); ring(f.wx, 158, 46, '#fff'); } }
  else if (f.free && f.end === 'cam') { // into the glass of the screen, then down it slides
    const k = clamp((t - 160) / 20, 0, 1); if (t <= 180) { f.bx += (MX - f.bx) * .2; f.by += (505 - f.by) * .2; p.a = turnTo(p.a, 0, .3); f.z = 1 + k * k * .95; } if (t === 180) { f.crack = [MX, 250]; quake(22); freeze(8); Ses.boom(.7); hiss(.35, .4, 6000, 2500, 'highpass', .7); p.sq = -.3; say(p, 'ÇAT!', 50, '#fff', 40, 210); } if (t > 192) { f.by += Math.min(5, (t - 192) * .2); if (t % 8 === 0) tone(900 + rnd(-80, 80), 700, .08, 'sine', .035); } p.x = f.bx; p.y = f.by; const [ax, ay] = p.at(56, 84); p.hx = ax; p.hy = ay; }
  else if (f.free) { f.vy += .55; f.bx += f.vx; f.by += f.vy; p.a += f.spin; if (f.by > TY + 6 && f.vy > 0) { f.by = TY + 6; if (f.vy > 3) { SES.land(); jolt(1.6); quake(10); puff(f.bx, TY + 40, 9, 'rgba(255,220,170,.5)', 5); p.sq = -.3; } f.vy *= -.4; if (f.vy > -1.5) f.vy = 0; f.vx *= .7; f.spin = 0; p.a = turnTo(p.a, p.dir * -1.45, .5); } if (!f.vy) p.a = turnTo(p.a, p.dir * -1.45, .3); f.bx = clamp(f.bx, 130, W - 130); p.x = f.bx; p.y = f.by; const [ax, ay] = p.at(30, 60); p.hx += (ax + Math.sin(t * .5) * 16 - p.hx) * .3; p.hy += (Math.min(HY - 10, ay - 10) - p.hy) * .3; }
  else { // the body hangs from the hand like a rag
    f.vy += .7; f.vx *= .97; f.vy *= .97; f.bx += f.vx; f.by += f.vy; const dx = f.bx - p.hx, dy = f.by - p.hy, z = hyp(dx, dy) || 1; if (z > L) { const nx = p.hx + dx / z * L, ny = p.hy + dy / z * L; f.vx += (nx - f.bx) * .8; f.vy += (ny - f.by) * .8; f.bx = nx; f.by = ny; } p.x = f.bx; p.y = f.by; const to = Math.atan2(p.hx - f.bx, f.by - p.hy) - p.dir * .25; p.a = turnTo(p.a, to, .35); }
  p.vha += -p.ha * .1 + rnd(-.05, .05); p.vha *= .85; p.ha += p.vha; p.vsq += -p.sq * .22; p.vsq *= .8; p.sq += p.vsq; const q = Loop.tick * .55; p.feet.forEach((s, i) => { const [x, y] = p.at((i ? 15 : -17) + Math.sin(q + i * 2.6) * 16 * (f.vy || !f.free ? 1 : .1), -66); s.x = x; s.y = y; s.a = p.a * p.dir + (i ? .3 : -.2); }); const h = p.hands[1], [bx, by] = p.at(40 + Math.sin(q) * 14, 66 + Math.cos(q) * 18); h.x += (bx - h.x) * .4; h.y += (by - h.y) * .4; if (t % 4 === 0 && t < 160) drop(p, 1, 4);
  if (t === 226) m.wait = m.over ? 40 : 1;
}
const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/* ---------- both at once: no roles, a raised hand is safe, a lying one is not ---------- */
function freeHand(p, b) {
  const f = foe(p), m = M;
  if (p.mode === 'lie') { if (b.hit) { p.go('raise'); p.ch = 0; SES.pull(); } } else if (p.mode === 'raise') { p.ch = clamp(p.mt / 40, 0, 1); if (!b.d || p.mt > 78) { p.fx = p.hx; p.fy = p.hy; release(p); } }
  else if (p.mode === 'fall') { if (f.mode === 'fall' && Math.abs(p.hx - f.hx) < 90 && p.mt > 3 && f.mt > 3) { for (const q of [p, f]) { q.go('land'); q.landD = 24; q.voy = -6; q.vhy = -16; } const y = (p.hy + f.hy) / 2; SES.clash(); freeze(7); quake(10); ring(MX, y, 130, '#ffd23e'); sparks(MX, y, 20, '#fff', 12); SAY[f.team] = null; say(p, 'ÇAK!', 50, '#ffd23e', 44, MX); if (m.humans) count('cak'); return; }
    if (p.mt >= p.fd) { p.go('land'); p.landD = 20; m.combo = 0; p.vflat = -.2; if (f.mode === 'raise' || (f.mode === 'fall' && f.mt < f.fd - 4)) { const pow = p.ch; p.sis += .02 + .07 * pow; p.landD = 30; quake(5 + pow * 6); jolt(.6 + pow); SES.table(pow); say(p, 'BOŞA!', 34, '#ffd9a8', 34); puff(MX, HY, 6); if (p.sis >= 1) burst(p, f); } else hit(p, f, power(p, p.ch) * .85); } }
  else if (p.mode === 'land') { if (p.mt >= p.landD) p.go('lie'); } else if (p.mt >= (p.hurtD || 20)) p.go('lie');
}

/* ---------- match ---------- */
function newMatch(o, idle) { M = { ...o, idle, sc: [0, 0], coins: 0, men: [], round: 0, next: Bag(RULES), over: 0, first: pick([0, 1]), len: 0, rule: RULES[0], things: THINGS.map((q) => ({ ...q, y: 0, vy: 0, a: 0, va: 0 })) }; FX.length = WORDS.length = 0; newRound(true); if (!idle) { SES.start(); Snd.hall(true); } }
function newRound(first) {
  const m = M, r = m.rule = m.force ? RULES.find((q) => q.id === m.force) : first ? RULES[0] : m.next(); m.round++; m.t = 0; m.wait = 0; m.gap = 0; m.hot = 0; m.sleep = 0; m.fakes = 0; m.combo = 0; m.outAt = r.out || 3; m.lit = 0; SAY[0] = SAY[1] = null; WORDS.length = 0; m.first = 1 - m.first;
  m.men = m.teams.map((t, k) => { const p = new Oyuncu({ team: k, kim: t.kim[0], kit: t.kit, boss: t.boss, tool: t.tool || 'el', robo: k >= humans, kick: k && m.humans === 1 && !m.idle ? .68 + m.level * .36 : 1 }); if (t.boss) p.headS *= 1.1; return p; });
  if (r.on) r.on(m); setRoles(m.first); m.gap = 0; m.start = 34; if (!m.idle || !first) Banner.show(r.ad, r.alt);
}
const NONE = { d: 0, hit: 0, up: 0 };
function step() {
  const m = M; if (!m) return; m.t++; const r = m.rule, [a, b] = m.men;
  if (!m.idle && !m.wait && m.t % 11 === 0) SES.beat((m.t / 11) | 0);
  for (const q of m.things) { if (q.y || q.vy) { q.vy += .5; q.y += q.vy; q.a += q.va; if (q.y >= 0) { q.y = 0; q.vy = q.vy > 2.5 ? -q.vy * .35 : 0; q.va = 0; } } if (!q.y) q.a *= .8; }
  for (const q of SAY) if (q) q.t++;
  if (m.start) m.start--; else if (!m.wait) {
    if (r.step) r.step(m);
    if (m.gap) { if (--m.gap === 0 && !r.free) setRoles(m.nextS); } 
    if (r.free) { const o = m.t % 2 ? [a, b] : [b, a]; for (const p of o) if (!m.wait) freeHand(p, BTN[p.team]); }
    else { const s = m.men[m.sl], v = foe(s); victim(v, m.gap && v.mode === 'lie' ? NONE : BTN[v.team]); if (!m.wait) slapper(s, m.gap ? NONE : BTN[s.team]); }
    if (m.t > 1080 && !m.hot) { m.hot = 1; Banner.show('Eller kızdı!', 'Her şaplak daha sert'); SES.full2(); } if (m.t > 1700 && !m.wait) { for (const p of m.men) p.sis += .0025; const p = a.sis > b.sis ? a : b; if (p.sis >= 1) burst(p, foe(p)); }
  }
  for (const p of m.men) p.move();
  if (m.wait && m.wait < 900 && --m.wait === 0) { m.len += m.t; if (m.over) { if (m.idle) return Def.idle(); Snd.hall(false); return matchOver(m.sc, m.coins); } newRound(); }
}

/* ---------- computer player: sees the other hand some ticks late ----------
   h: fake = how often it twitches, twice = always two, panic = pulls while the hand is only going up, trust = falls for twitches, wait = patience, big = likes full slaps, high = twitches from the top, copy = does what you did last */
const HAB = { fake: .35, panic: .3, trust: .5, wait: 1, big: .5, high: .1 };
robot = (team) => {
  const m = M; if (!m || !m.men[team] || m.wait || m.start) return 0; const p = m.men[team], f = foe(p), L = m.idle ? .5 : .69 + (m.level - .5) * (m.level < .5 ? 1.6 : .3), h = { ...HAB, ...(m.idle ? {} : m.hb) }, q = (p.eye ||= []); q.push([f.mode, f.mt, f.ch, f.fd]); if (q.length > 40) q.shift(); const lag = Math.round(25 - 13 * L), [mode, mt, ch] = q[Math.max(0, q.length - 1 - lag)];
  if (p.press > 0) { p.press--; return 1; } if (m.gap) { p.plan = null; return 0; }
  if (m.rule.free) { p.rest = (p.rest ?? 20) - 1; if (p.mode === 'raise') { const open = mode === 'lie' || mode === 'land' || mode === 'hurt'; return p.mt < 12 + rnd(0, 10) || (!(open && Math.random() < .1 + L * .3) && p.mt < 70); } if (p.mode === 'lie' && (p.rest < 0 || (mode === 'raise' && Math.random() < .03 + L * .14))) { p.rest = rnd(6, 60 - 40 * L); return 1; } return 0; }
  if (p.slapper) {
    if (p.mode === 'fake' || p.mode === 'land') return 0; if (p.mode === 'fall') { if (p.trick && p.mt === 4) { p.trick = 0; return 1; } return 0; }
    const pl = p.plan ||= { n: Math.random() < h.fake * (.4 + L * .9) ? (h.twice ? 2 : 1 + (Math.random() < .3)) : 0, wait: rnd(8, 46 - 18 * L) * h.wait, goal: Math.random() < h.big ? rnd(.75, 1) : rnd(.05, .8), over: Math.random() < .5 ? rnd(0, 40) * h.wait : 0 }; if (h.sleepy && !pl.z) { pl.z = 1; if (Math.random() < h.sleepy) pl.wait = 200; }
    const open = mode === 'lock' && mt < 34 - lag * .5; // he fell for it: quick, slap!
    if (p.mode === 'hover') { if (m.rule.calm && m.rule.calm(m, p) && Math.random() < .7 + L * .3) return 0; if (open && Math.random() < .2 + L * .5) { pl.quick = 1; return 1; } if (pl.wait-- > 0 && (h.sleepy || m.sleep < 95)) return 0; if (pl.n > 0 && m.sleep < 90) { pl.n--; pl.wait = rnd(lag + 8, lag + 24) * h.wait; p.press = 2; return 1; } if (Math.random() < h.high * L) p.trick = 1; pl.quick = 0; return 1; }
    const out = mode === 'out' && f.mode === 'out'; let go = pl.quick ? p.ch >= rnd(.15, .5) : p.ch >= pl.goal && (pl.over -= 1) < 0; if (open && p.ch > .1 && Math.random() < .3 + L * .5) go = 1; if (out && Math.random() < L) go = 0; if (m.sleep > SLEEP - 14) go = 1; else if (m.rule.hold && m.rule.hold(m) && Math.random() < .6 + L * .4) go = 0; if (go) { if (!p.trick) p.plan = null; else p.plan.quick = 0; return 0; } return 1;
  }
  // hand on the table
  if (p.mode !== 'lie') { p.seen = 0; return 0; } if (m.rule.calm && m.rule.calm(m, p) && Math.random() < .5 + L * .5) return 0;
  const dip = (mode === 'fall' || mode === 'fake') && mt < 9; if (!dip) p.seen = 0;
  if (dip && !p.seen) { p.seen = 1; const sure = mode === 'fall' && ch > .2, k = sure ? .4 + L * .52 : h.trust * (1.05 - L * .7); if (Math.random() < k) return 1; }
  if (mode === 'raise' && Math.random() < h.panic * (.045 - L * .033) * (.4 + ch)) return 1; return 0;
};
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const R = (kim, kit, level, note, hb, tool) => ({ kim: [kim], kit, level, note, hb, tool });
{ const f = V.kadro; V.kadro = () => f().replace(/Zıplama/g, 'Refleks').replace('Takımları seç', 'Elini uzat').replace('Takımını seç', 'Elini uzat'); }
const TOOLLIST = { el: ['Çıplak El', 0], simit: ['Simit', 30], kulah: ['Dondurma', 50], ordek: ['Lastik Ördek', 70], eldiven: ['Boks Eldiveni', 100], kaz: ['Kaz', 130], koyun: ['Koyun', 170], altin: ['Altın Eldiven', 250] };
function boot() {
  fit(); Menu({
    id: 'saplak', title: 'Şaplak', logo: 'Şap<em>lak</em>', team: 1, balls: TOOLLIST, ballsName: 'Vuruşlar', icon: (k) => iconOf(k === 'el' ? handIcon() : TOOLS[k].pic()), act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Vuran: basılı tut, bırak. Kaçan: bas, elini çek!',
    daily: [['balon', 8, '8 rakibi balon gibi uçur'], ['kork', 8, 'Rakibi 8 kez korkut'], ['son', 5, '5 kez son anda kaç'], ['full', 6, '6 tam güç şaplak at'], ['uclu', 3, '3 kez üçlü yap'], ['sap', 40, '40 şaplak at'], ['temiz', 1, '1 raundu şişmeden al']],
    stats: [['sap', 'Şaplak'], ['balon', 'Uçan rakip'], ['kork', 'Korkutma'], ['son', 'Son anda'], ['temiz', 'Şişmeden']],
    rivals: [R('kaan', 'turkuaz', .05, 'Hiç kandırmaz', { fake: 0, trust: .9, wait: 1.5 }), R('panik', 'yesil', .14, 'Gölgesinden korkar', { panic: 1.6, trust: 1, wait: 1.1 }), R('tosun', 'kirmizi', .23, 'Hep en sertini vurur', { fake: 0, big: 1, panic: .1 }), R('cem', 'mor', .32, 'Ara sıra uyuyakalır', { sleepy: .3, wait: 1.4 }), R('elif', 'mavi', .41, 'Hep iki kez kandırır', { fake: 2, twice: 1, trust: .3 }), R('koca', 'siyah', .5, 'Korkmaz, kaçmaz', { panic: 0, trust: .15, big: .9 }), R('tarik', 'turkuaz', .58, 'Beklemeyi sevmez', { wait: .5, big: .3, fake: .15, trust: .7 }), R('kirpi', 'yesil', .66, 'Bekletir de bekletir', { wait: 1.9, big: .8, panic: .1 }), R('limon', 'altin', .75, 'Hızlı ve ekşi', { wait: .5, fake: .6, big: .3 }), R('bilgin', 'mavi', .83, 'Tepeden kandırır', { high: .9, fake: .3, trust: .2 }), R('yilan', 'mor', .92, 'Ne yapacağı belli olmaz', { high: .5, fake: .7, big: .5, trust: .25 }), R('tahta', 'kirmizi', 1, 'Son patron: tahta el', { high: .4, fake: .5, trust: .2, panic: 0 })],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5), kits = ['turuncu', 'turkuaz']; humans = 0; if (typeof Ses !== 'undefined') Ses.music('menu'); load([...k.slice(0, 2).map((n) => 'o-' + n), ...kits.map((n) => 'f-' + n)]).then(() => { if (screenNow !== 'oyun') { humans = 0; newMatch({ humans: 0, level: .6, teams: [{ kim: [k[0]], kit: kits[0], ad: '' }, { kim: [k[1]], kit: kits[1], ad: '' }] }, true); } }); },
    start(o) { humans = DEMO ? 0 : o.humans; const solo = o.mode !== 'iki', r = o.mode === 'turnuva' && Def.rivals[next.i], ks = Object.keys(TOOLLIST), own = Mine.balls.filter((k) => k !== Mine.ball); o.teams[0].tool = Mine.ball; o.teams[1].tool = r ? r.tool || 'el' : solo ? (Math.random() < .4 ? pick(ks) : 'el') : own.length ? pick(own) : 'el'; o.hb = r ? r.hb : solo ? pick(Def.rivals).hb : {}; o.teams[1].boss = !!r && r.kim[0] === 'tahta'; o.hint = 1; Ses.music('action'); newMatch(o, false); }
  });
}
load(PICS).then(() => { background(room); boot(); });
