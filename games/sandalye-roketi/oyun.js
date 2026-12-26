/* Sandalye Roketi. Two kids on spinning office chairs, each with a fire extinguisher, on a roof.
   One button: hold to stop the spin and shoot off the other way. Knock the rival off the roof. */
const GOAL = 5, CX = 480, CY = 322, K = .76, FULL = { A: 388, B: 200 }, sx = (x) => CX + x, sy = (y) => CY + y * K;
const FR = .984, KICK = 5.9, PUSH = .15, POW = 6;
/* every sound goes through this table, so the shared pack can take over */
const SES = {
  fis: (v) => { Snd.noise(.3, .3 * v, 5200, 1500, 'bandpass', .6); Snd.tone(150, 60, .2, 'sine', .25 * v); }, puskur: () => Snd.noise(.13, .07, 4200, 3000, 'bandpass', .5), bitti: () => { Snd.tone(130, 85, .16, 'sawtooth', .07); Snd.tone(110, 60, .2, 'sawtooth', .06, .13); },
  tak: () => Snd.bonk(), guum: () => Snd.punch(1), dev: () => { Snd.slam(); Snd.tone(300, 60, .5, 'triangle', .25); }, zip: () => Snd.boing(), ziplat: () => Snd.boing(), inis: () => Snd.land(1), tokat: () => Snd.punch(.5),
  sendele: () => { Snd.tone(420, 560, .12, 'triangle', .12); Snd.tone(560, 420, .14, 'triangle', .12, .13); }, ohbe: () => { Snd.tone(420, 880, .16, 'triangle', .16); Snd.throw(); },
  ciglik: () => { Snd.tone(980, 210, 1.15, 'sawtooth', .075); Snd.tone(1010, 230, 1.15, 'square', .03); Snd.tone(1500, 330, 1.1, 'sine', .06); }, dusus: () => Snd.tone(1200, 160, .9, 'sine', .1), yere: () => { Snd.boom(); }, sevinc: (v) => Snd.cheer(v), aww: () => Snd.aww(),
  kopuk: () => Snd.splat(), sap: () => Snd.splat(), su: () => { Snd.noise(.7, .5, 2600, 300, 'lowpass', .7); Snd.tone(300, 60, .3, 'sine', .3); }, tavuk: () => { for (const [a, f] of [[0, 620], [.12, 660], [.24, 700], [.4, 1150]]) Snd.tone(f, f * (a > .3 ? .6 : .75), a > .3 ? .4 : .09, 'sawtooth', .09, a); },
  kedi: () => { Snd.tone(520, 980, .22, 'sawtooth', .08); Snd.tone(980, 380, .55, 'sawtooth', .08, .22); }, alarm: () => { for (let i = 0; i < 6; i++) Snd.tone(i % 2 ? 620 : 930, i % 2 ? 640 : 900, .15, 'square', .055, i * .16); }, cangir: () => { Snd.rim(); Snd.noise(.3, .25, 3000, 900, 'bandpass', 1); Snd.tone(700, 640, .5, 'square', .03, .15); },
  catla: () => { Snd.noise(.5, .35, 700, 120); Snd.tone(80, 36, .5, 'sine', .4); }, cokus: () => { Snd.boom(); }, tik: () => Snd.tick(), patlama: () => Snd.boom(), robot: () => Snd.tone(140, 620, .55, 'sawtooth', .09), marti: () => { for (const a of [0, .2, .4]) Snd.tone(1250, 820, .16, 'sawtooth', .05, a); }, ruzgar: () => Snd.noise(.5, .07, 500, 900, 'bandpass', .5, 0, .2), gerildi: () => Snd.tone(210, 330, .1, 'triangle', .07), gicirti: () => Snd.tone(150, 95, .7, 'sawtooth', .035), sifon: () => { Snd.noise(.9, .3, 1400, 260, 'bandpass', .8); Snd.tone(220, 90, .7, 'sine', .12, .1); }, dudut: () => Snd.whistle(), son: () => Snd.buzzer(), davul: (n) => Snd.drum(n)
};
let M = null; const ED = { d: 0, nx: 0, ny: 0, hole: 0 }, CAM = { x: CX, y: CY, z: 1, to: 1, t: 0 }, JET = [], POOL = [], ROCKS = [], GAG = [];
const diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const LEAN = .085;
function zoom(p, z, t) { CAM.x = clamp(sx(p.x), 200, 760); CAM.y = clamp(sy(p.y) - 60, 130, 420); CAM.to = z; CAM.t = t; }

/* ---------- roof: a soft-cornered box (or circle). edge() says how far a point is past the edge and which way is out ---------- */
function rim(F, a, grow = 0) { const u = Math.cos(a), v = Math.sin(a), p = F.round ? 2 : POW, r = 1 / Math.pow(Math.abs(u) ** p + Math.abs(v) ** p, 1 / p); return [u * r * (F.A + grow), v * r * (F.B + grow)]; }
function edge(x, y) {
  const F = M.roof, p = F.round ? 2 : POW, u = Math.abs(x / F.A) + 1e-6, v = Math.abs(y / F.B) + 1e-6, k = Math.pow(u ** p + v ** p, 1 / p), gx = (u / k) ** (p - 1) / F.A, gy = (v / k) ** (p - 1) / F.B, g = hyp(gx, gy); ED.d = (k - 1) / g; ED.nx = gx / g * sgn(x); ED.ny = gy / g * sgn(y); ED.hole = 0;
  if (F.hole) { const r = hyp(x, y) || 1, d = F.hole - r; if (d > ED.d) { ED.d = d; ED.nx = -x / r; ED.ny = -y / r; ED.hole = 1; } } return ED.d;
}

/* ---------- one kid on a chair. (x, y) is the spot on the roof, z the height, a where the nozzle points ---------- */
class Rider {
  constructor(o) { Object.assign(this, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, sd: 1, tank: 1, on: 0, pump: 0, stun: 0, sw: 0, hurt: 0, tee: 0, tees: 0, fall: 0, gs: 1, rot: 0, tilt: 0, vt: 0, ha: 0, vha: 0, sq: 0, vsq: 0, kx: 1, foam: 0, foamN: 0, joy: 0, s: 1, soot: 0, dmg: 0, cd: 0, lock: 0, chair: 'ofis', headS: 1 }, o); this.st = KISI[this.kim]; this.feet = [0, 1].map(() => ({ x: 0, y: -8, vx: 0, vy: 0 })); this.pic = parts(this.kim, this.kit); this.size(1); }
  size(k) { this.s = k * 1.32; this.r = 42 * k * (M && M.rule.head ? 1.22 : 1); this.m = (.86 + this.st.guc * .05) * Math.pow(k, 1.5) * (this.wc ? 1.12 : 1); }
  get f() { return this.a + PI; }
  hopNow() { return this.z > 1; }
  step(b) {
    const r = M.rule, px = this.vx, py = this.vy; if (this.cd) this.cd--; this.hurt = Math.max(0, Math.floor(this.hurt) - 1); this.stun = Math.max(0, Math.floor(this.stun)); if (this.foam) this.foam--; if (this.lock) this.lock--;
    if (this.fall) return this.falling();
    if (this.z > 0 || this.vz > 0) { this.vz -= this.lock ? .75 : .46; this.z += this.vz; if (this.z <= 0) { this.z = 0; this.land(); } }
    const spin = (.047 + this.st.zip * .0022) * (r.spin || 1) * (this.tee ? 1.35 : 1) * (this.s > 1.4 ? .85 : this.s < 1.1 ? 1.15 : 1);
    if (this.stun > 0) { this.stun--; this.a += this.sw * this.sd; this.sw *= .985; this.on = 0; }
    else if (b.d && !this.lock) {
      if (!this.on) this.kick(); const T = r.endless ? 1 : this.tank; this.pump++;
      if (T > 0 && !this.tee) { const f = PUSH * this.pow * (r.endless ? 1.25 : 1) * (r.kick ? 1.12 : 1) / this.m; this.vx -= Math.cos(this.a) * f; this.vy -= Math.sin(this.a) * f; this.jet(); if (!r.endless) this.tank = Math.max(0, this.tank - .0145); if (this.pump % 6 === 0) SES.puskur(); if (this.tank <= 0 && !r.endless) { SES.bitti(); word('PIRT!', sx(this.x), sy(this.y) - 140 * this.s, 22, '#dfe8f2'); } }
    } else { if (this.on) { this.on = 0; if (!this.tee) this.sd *= -1; } this.a += this.sd * spin; this.tank = Math.min(1, this.tank + .0125 * (r.fill || 1)); this.pump = 0; }
    if (this.tee) this.teeter(); else this.move();
    // face, body and legs swing behind the movement
    const ax = this.vx - px, dir = this.stun ? Math.cos(this.a) : Math.cos(this.f) > 0 ? 1 : -1; this.kx += (dir - this.kx) * (this.stun ? .8 : .3); this.vt += (-this.tilt * .16) - ax * .035; this.vt *= .84; this.tilt = clamp(this.tilt + this.vt, -.5, .5); this.vha += -this.ha * .12 - ax * .06; this.vha *= .86; this.ha = clamp(this.ha + this.vha, -.8, .8); this.vsq += -this.sq * .2; this.vsq *= .82; this.sq = clamp(this.sq + this.vsq, -.42, .5); this.legs();
  }
  legs() { const w = this.tee || this.stun ? 1 : 0; this.feet.forEach((f, i) => { const tx = (i ? 13 : -9) + this.kx * 9 - this.vx * 3 + (w ? Math.sin(Loop.tick * .5 + i * 2.6) * 16 : 0), ty = -9 - this.vy * 1.8 - (this.on ? 7 : 0) + (w ? Math.cos(Loop.tick * .55 + i * 2) * 9 - 10 : 0) - (this.z > 5 ? -4 : 0); f.vx += (tx - f.x) * .2; f.vy += (ty - f.y) * .2; f.vx *= .74; f.vy *= .74; f.x += f.vx; f.y += f.vy; const dx = f.x, dy = f.y + 34, q = hyp(dx, dy); if (q > 40) { f.x = dx / q * 40; f.y = dy / q * 40 - 34; } }); }
  kick() {
    this.on = 1; const r = M.rule, k = r.endless ? .55 : this.tank, c = Math.cos(this.a), n = Math.sin(this.a), X = sx(this.x), Y = sy(this.y);
    if (this.tee) return this.rescue(c, n);
    if (k < .12) { SES.bitti(); return; } const J = KICK * (.15 + .85 * k) * k ** .35 * this.pow * (r.kick || 1) / this.m; this.vx = this.vx * .72 - c * J; this.vy = this.vy * .72 - n * J; if (!r.endless) this.tank = Math.max(0, this.tank - .3); this.vsq += .09 * k; this.vha += c * .12 * k; SES.fis(.4 + .6 * k); if (k > .8) quake(3); for (let i = 0; i < 7 * k; i++) this.spray(1.5); puff(X + c * 30, Y + n * 20, 3, 'rgba(255,255,255,.5)', 3);
    if (this.wc) SES.sifon(); if (r.hop && k > .45 && this.z <= 0) { this.vz = 7.2; this.z = 1; SES.zip(); }
  }
  get pow() { return (.93 + this.st.hiz * .023) * (this.wc ? 1.08 : 1); }
  spray(k = 1) { if (JET.length > 88) JET.shift(); const a = this.a + rnd(-.2, .2), v = rnd(6, 10.5) * k ** .4, c = Math.cos(this.a), n = Math.sin(this.a); JET.push({ x: this.x + c * 56 * this.s, y: this.y + n * 56 * this.s, z: 50 * this.s + this.z, vx: Math.cos(a) * v + this.vx * .5, vy: Math.sin(a) * v + this.vy * .5, t: 0, m: rnd(13, 22), s: rnd(.45, .85) * this.s ** .5, a: rnd(0, 3) }); }
  /* foam pushes the rival back and sticks to the face */
  jet() {
    this.spray(); if (this.pump % 2 && M.rule.tubes) this.spray(); const c = Math.cos(this.a), n = Math.sin(this.a), q = M.men[1 - this.team], dx = q.x - this.x, dy = q.y - this.y, d = hyp(dx, dy) || 1;
    if (!q.fall && d < 215 && (dx * c + dy * n) / d > .93) { const f = .24 * (1.15 - d / 215) * this.pow / q.m; if (q.tee) q.tee -= 2; else { q.vx += c * f; q.vy += n * f; } q.foamN += 2; if (q.foamN > 16 && !q.foam) { q.foam = 110; q.foamN = 0; q.sd *= -1; SES.kopuk(); word('KÖPÜK!', sx(q.x), sy(q.y) - 140 * q.s, 30, '#e8f6ff'); q.vha += c * .3; if (this.team === 0) count('kopuk'); } }
    if (this.pump % 9 === 4 && POOL.length < 26) { const k = rnd(80, 190), x = this.x + Math.cos(this.a + rnd(-.2, .2)) * k, y = this.y + Math.sin(this.a + rnd(-.2, .2)) * k; if (edge(x, y) < -14) POOL.push({ x, y, t: 0, s: rnd(.7, 1.15), f: pick([-1, 1]) }); }
  }
  move() {
    const r = M.rule; if (this.foamN) this.foamN--; let fr = r.fr || FR; if (this.z > 2) fr = .998; else for (const f of POOL) if (Math.abs(f.x - this.x) < 34 && Math.abs(f.y - this.y) < 24) { fr = .997; break; }
    this.vx *= fr; this.vy *= fr; const v = hyp(this.vx, this.vy), top = 15; if (v > top) { this.vx *= top / v; this.vy *= top / v; } this.x += this.vx; this.y += this.vy; if (v > 6 && Loop.tick % 3 === 0 && this.z < 2) puff(sx(this.x) - this.vx * 3, sy(this.y), 1, 'rgba(255,230,200,.4)', 1);
    edge(this.x, this.y); const F = M.roof, out = this.vx * ED.nx + this.vy * ED.ny;
    if (r.rails && !ED.hole && Math.abs(ED.nx) > .8 && ED.d > -26 && out > 0 && Math.abs(this.y) < F.B * .9) { const k = Math.max(5, Math.abs(this.vx) * 1.12); this.vx = -sgn(this.x) * k; this.x -= sgn(this.x) * 3; SES.zip(); this.sq = -.25; this.vha += sgn(this.x) * .3; (M.rail ||= [0, 0])[this.x > 0 ? 1 : 0] = 9; word('BOİNG!', sx(this.x), sy(this.y) - 130, 28, '#ff9cc4'); return; }
    if (this.z > 3 || ED.d <= 0) return;
    if (ED.d > (M.broke > M.t - 3 ? 58 : 26) || (this.hurt && out > 4.2)) { this.out = ED.d; return; }
    /* slow chairs only bump into the kerb */ if (out < 2.7 && ED.d < 12 && !ED.hole) { this.x -= ED.nx * (ED.d + 1); this.y -= ED.ny * (ED.d + 1); this.vx -= out * 1.45 * ED.nx; this.vy -= out * 1.45 * ED.ny; if (out > .8) { SES.tak(); this.vsq -= .05; this.vt += ED.nx * out * .03; } return; }
    // two wheels over the edge
    this.x -= ED.nx * ED.d; this.y -= ED.ny * ED.d; this.nx = ED.nx; this.ny = ED.ny; this.inHole = ED.hole; this.fastIn = out; this.vx = this.vy = 0; this.on = 0; this.stun = 0; this.lock2 = 1; this.tee = this.tee0 = [104, 84, 66, 54][Math.min(3, this.tees++)]; this.tank = Math.max(this.tank, .5); SES.sendele(); word(pick(['EYVAH!', 'AMANIN!', 'DUUUR!']), sx(this.x), sy(this.y) - 145 * this.s, 30, '#ffd23e', 50); slow(12, .5);
  }
  teeter() {
    const k = 1 - this.tee / this.tee0; this.tee--; this.tilt = (Math.abs(this.nx) > .4 ? sgn(this.nx) : .4) * (.1 + k * .3 + Math.sin(Loop.tick * .35) * .1); this.vt = 0; if (this.tee % 26 === 0) SES.sendele(); if (Loop.tick % 7 === 0) sweat(this);
    if (edge(this.x, this.y) > 14) return this.drop(0); if (this.tee <= 0) this.drop(0);
  }
  rescue(c, n) {
    const inw = c * this.nx + n * this.ny; SES.fis(1); for (let i = 0; i < 10; i++) this.spray(1.4);
    if (inw > .3) { this.tee = 0; const J = KICK * .82 * this.pow / this.m; this.vx = -c * J; this.vy = -n * J; this.x -= this.nx * 5; this.y -= this.ny * 5; this.tank = Math.min(this.tank, .45); SES.ohbe(); word(pick(['OH BE!', 'KURTULDU!', 'SON ANDA!']), sx(this.x), sy(this.y) - 145 * this.s, 32, '#7be495'); ring(sx(this.x), sy(this.y) - 20, 70, '#7be495'); this.vsq += .12; if (this.team === 0) count('kurtul'); }
    else if (inw < -.3) { this.tee -= 9; if (Loop.tick - (this.wrong || 0) > 40 && (this.wrong = Loop.tick)) word('YANLIŞ TARAF!', sx(this.x), sy(this.y) - 150 * this.s, 30, '#ff8a6a', 40); }
  }
  tip() { this.vx += this.nx * 3; this.vy += this.ny * 3; this.drop(1); }
  land() {
    this.vz = 0; this.vsq -= .16; SES.inis(); puff(sx(this.x), sy(this.y), 6); if (this.lock) quake(4);
    if (M.rule.hop && !this.lock) { const q = M.men[1 - this.team], d = hyp(q.x - this.x, q.y - this.y); if (!q.fall && q.z < 20 && d < 74 * (q.s + this.s) / 2.64) { const a = Math.atan2(q.y - this.y, q.x - this.x); this.vz = 5; this.z = 1; q.vx = Math.cos(a) * 7; q.vy = Math.sin(a) * 7; q.stun = 45; q.sw = .4; q.hurt = 80; q.sq = -.42; if (q.tee) q.tip(); SES.dev(); freeze(6); quake(14); zoom(q, 1.18, 14); sparks(sx(q.x), sy(q.y) - 110, 14); word('EZDİ!', sx(q.x), sy(q.y) - 150, 46, '#ffd23e', 60); if (this.team === 0) count('vurus'); } }
  }
  drop(hit) {
    if (this.fall) return; edge(this.x, this.y); this.fall = 1; this.tee = 0; this.on = 0; this.stun = 0; this.hang = hit ? 5 : 17; this.nx = ED.nx; this.ny = ED.ny; this.inHole = ED.hole; this.behind = !ED.hole && ED.ny < -.55; this.vf = 0; if (!hit) { this.vx = this.nx * 4.4; this.vy = this.ny * 3.4; } this.rv = (this.vx < 0 ? -1 : 1) * rnd(.05, .09) * (hit ? 1.6 : 1); fell(this, hit);
  }
  /* hangs in the air for a moment like in a cartoon, screams, gets small */
  falling() {
    const n = this.fall++; this.legs(); this.kx += ((this.rv > 0 ? 1 : -1) - this.kx) * .3; this.sq *= .9; this.ha = Math.sin(n * .5) * .25;
    if (n < this.hang) { this.x += this.vx; this.y += this.vy; this.sq = .12 + n * .012; if (n > 6) { this.vx *= .7; this.vy *= .7; } if (n === 8) word('!', sx(this.x), sy(this.y) - 175 * this.s, 54, '#ff5a3c', 26); return; }
    if (n === this.hang) SES.ciglik(); this.vf = Math.min(17, this.vf + .5); this.z -= this.vf; this.x += this.vx * .7; this.y += this.vy * .4; this.rot += this.rv; this.gs *= this.inHole ? .962 : .984; this.sq = .16; if (n % 5 === 0 && FX.length < 150) FX.push({ k: 0, x: sx(this.x), y: sy(this.y) - this.z - 70, vx: rnd(-1, 1), vy: -2, g: 0, s: 5, t: 0, m: 22, c: '#8fdcf5' });
    if (!this.landed && (this.z < (this.inHole ? -210 : this.behind ? -260 : sy(this.y) - H - 130) || n > 90)) { this.landed = 1; this.gone = 1; below(this); }
  }
}
function sweat(p) { FX.push({ k: 0, x: sx(p.x) + rnd(-20, 20), y: sy(p.y) - 130 * p.s, vx: rnd(-2.5, 2.5), vy: -2.6, g: .16, s: 4, t: 0, m: 24, c: '#8fdcf5' }); }
const PARTS = {};
function parts(kim, kit) { return (PARTS[kim + kit] ||= cache(() => { const o = IMG['o-' + kim], f = IMG['f-' + kit], st = KISI[kim], hw = Math.round(st.w * 2), hh = st.h * 2, q = 1.3; /* painted 1.3 times larger than used, because the riders are drawn that big */ return { hw: st.w * 1.12, hh: st.h * 1.12, head: cut(o, 0, 0, hw, hh, st.w * 1.12 * q, st.h * 1.12 * q), body: stamp(50 * q, 63 * q, (b) => { if (!f || !f.width) return; b.scale(q, q); b.drawImage(f, 0, 132, 124, 68, 0, 39, 50, 24); b.drawImage(f, 0, 0, 124, 132, 0, 0, 50, 53); if (o && o.width) b.drawImage(o, hw + 4, 0, 124, 66, 0, 0, 50, 26.5); }), shoe: cut(f, 128, 0, 80, 48, 38 * q, 23 * q), fore: cut(o, 0, hh + 4, 150, 64, 60 * q, 26 * q), up: cut(o, 154, hh + 4, 92, 42, 37 * q, 17 * q) }; })); }

/* ---------- match and rounds ---------- */
let bag = null;
function newMatch(o, idle) {
  M = { ...o, idle, worn: [0, 0], sc: [0, 0], coins: 0, men: [], t: 0, wait: 0, over: 0, round: 0, big: Math.random() < .5 ? 1 : 0, rule: RULES[0], chairs: idle ? [pick(Object.keys(CHAIRS)), pick(Object.keys(CHAIRS))] : [Mine.ball, o.chair || pick(Object.keys(CHAIRS).filter((k) => k !== Mine.ball && k !== 'tuvalet'))] };
  bag = Bag(RULES); FX.length = WORDS.length = 0; newRound(true); if (!idle) { SES.dudut(); }
}
function newRound(first) {
  const r = M.rule = first && !M.idle ? bag(M.rule0 || 'normal') : bag(M.force); M.round++; M.t = 0; M.wait = 0; M.tl = 0; M.side = 0; M.wind = 0; M.rail = null; M.robot = M.melon = M.bomb = null; M.gulls = []; JET.length = POOL.length = ROCKS.length = GAG.length = 0; CAM.z = CAM.to = 1;
  M.roof = { A: r.A || FULL.A, B: r.B || FULL.B, hole: r.hole || 0, n: 0 }; M.fallAt = r.id === "minik" ? 840 : 700; M.crack = 0; M.broke = -99;
  const X = Math.min(225, M.roof.A * .58), turn = rnd(.7, 1.5) * pick([-1, 1]), wc = [0, 1].map((k) => M.sc[1 - k] - M.sc[k] >= 3 && !M.idle);
  M.men = [0, 1].map((k) => { const d = k ? -1 : 1, p = new Rider({ team: k, kim: M.teams[k].kim[0], kit: M.teams[k].kit, x: -d * X, y: 0, z: 330 + k * 0, a: k ? turn : PI - turn, sd: d * sgn(turn), kx: d, lock: 26, dmg: M.sc[1 - k], worn: M.worn[k], wc: wc[k], chair: wc[k] ? 'tuvalet' : M.chairs[k], headS: r.head || 1 }); p.size(1); return p; });
  if (r.on) r.on(M); paintBack(); Banner.show(r.ad, r.alt); if (!M.idle && Math.max(...M.sc) === GOAL - 1) setTimeout(() => M && !M.over && screenNow === 'oyun' && word('MAÇ SAYISI!', W / 2, 505, 30, '#ff9d3c', 110), 350); if (!first) Snd.click(); wc.forEach((v, k) => v && setTimeout(() => M && M.men[k] && !M.men[k].fall && screenNow === 'oyun' && word('TUVALET CEZASI!', sx(M.men[k].x), sy(0) - 175, 26, '#fff', 90), 500));
}
function paintBack() {
  const F = { ...M.roof }, r = M.rule; M.slab = null; if (r.tilt || r.dark) { const A = 470; M.slab = cache(() => stamp(W, H, (c) => paintRoof(c, F, false))); }
  background((c) => { paintCity(c); if (r.dark) { c.fillStyle = 'rgba(4,2,4,.82)'; c.fillRect(0, 0, W, H); paintRoof(c, F, true); } else if (!r.tilt) paintRoof(c, F, false); });
}
/* somebody went over the edge */
function fell(p, hit) {
  const w = M.men[1 - p.team]; if (M.wait || M.over) { word('O DA DÜŞTÜ!', sx(p.x), clamp(sy(p.y) - 120, 90, 420), 32, '#ffd23e', 60); return; }
  WORDS.length = 0; Banner.t = 999; p.bye = 1; M.sc[w.team]++; M.wait = 128; w.joy = 1; const last = M.sc[w.team] >= GOAL; zoom(p, last ? 1.3 : 1.16, last ? 62 : 30); if (hit) { slow(last ? 46 : 20, .35); } else slow(last ? 36 : 14, .45); SES.dusus();
  word(hit ? pick(['UÇTU!', 'GÜLE GÜLE!', 'HAVALANDI!']) : M.t - M.broke < 9 ? 'ÇATI GİTTİ!' : p.inHole ? 'DELİĞE GİRDİ!' : pick(['KENDİ DÜŞTÜ!', 'HOPPALA!', 'FREN YOKTU!']), W / 2, 150, 48, '#ffd23e', 80);
  setTimeout(() => M && !w.fall && screenNow === 'oyun' && word(pick(['HA HA HA!', 'HI HI HI!', 'KOLAYDI!']), sx(w.x), sy(w.y) - 190, 26, '#fff', 50), 700); if (last) { M.over = 1; M.wait = 205; for (const at of [500, 1100, 1700]) setTimeout(() => M && M.over && !w.fall && bits(sx(w.x), sy(w.y) - 130, 40, [KITCOL[w.kit], '#ffd23e', '#fff', '#ff5d8f', '#4cd964'], 11, .16, 9, 95), at); if (!M.idle) SES.son(); } if (w.team === 0 && M.humans === 1) { M.coins += hit ? 3 : 2; } if (w.team === 0) { count('dusur'); if (hit) count('ucur'); }
}
function below(p) {
  WORDS.length = 0; const x = p.inHole ? CX : clamp(sx(p.x), 100, W - 100), y = p.inHole ? CY + 30 : p.behind ? sy(-M.roof.B) + 20 : H + 14; let g = pick(GAGS.filter((q) => q !== M.gag)); M.gag = g; if (g.k === 'geri' && (p.back || p.behind || p.inHole)) g = GAGS[1]; const Y = Math.min(y, H - 20); if (!M.idle && p.team !== undefined) M.worn[p.team] = g.k; SES.yere(); quake(p.behind ? 5 : 10); SES[g.ses](); word(g.say, x, clamp(Y - 150, 90, 420), 36, g.col, 64); if (g.on) g.on(x, Y);
  SES.sevinc(M.over ? 1.4 : .8);
  if (g.k === 'geri') { p.gone = 0; p.landed = 0; p.back = 1; p.z = -(H + 40 - sy(p.y)); p.vf = -19.5; p.vx = (CX - sx(p.x)) * .003; p.vy = 0; p.rv *= 2.4; p.gs = 1; p.fall = 40; p.behind = false; M.wait = Math.max(M.wait, 96); return; }
  GAG.push({ g, x, y, t: 0, clip: p.behind || p.inHole ? y : 0, k: p.behind ? .55 : 1 });
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; const r = M.rule; M.t++; const beat = Math.max(...M.sc) === GOAL - 1 ? 7 : 9; if (!M.idle && !M.over && M.t % beat === 0) SES.davul((M.t / beat) | 0);
  if (r.step) r.step(M); for (const p of M.men) p.step(M.over && !p.joy ? { d: 0, hit: 0, up: 0 } : BTN[p.team]); /* both over the edge in the same moment: the one who is further out loses */ const gone = M.men.filter((p) => p.out && !p.fall).sort((p, q) => q.out - p.out || Math.random() - .5); for (const p of gone) { p.out = 0; p.drop(p.hurt ? 1 : 0); } clash(); crumble();
  for (let i = JET.length; i--;) { const f = JET[i]; f.x += f.vx; f.y += f.vy; f.vx *= .93; f.vy *= .93; f.z -= .9; if (++f.t > f.m) { JET[i] = JET[JET.length - 1]; JET.pop(); } }
  for (let i = POOL.length; i--;) if (++POOL[i].t > 260 || edge(POOL[i].x, POOL[i].y) > 0) POOL.splice(i, 1);
  for (let i = ROCKS.length; i--;) { const q = ROCKS[i]; q.vy += .5; q.x += q.vx; q.y += q.vy; q.a += q.va; if (q.y > H + 60) ROCKS.splice(i, 1); }
  for (let i = GAG.length; i--;) if (++GAG[i].t > 84) GAG.splice(i, 1); if (CAM.t && !--CAM.t) CAM.to = 1;
  if (M.wait && --M.wait === 0) { if (M.over) { if (M.idle) return Def.idle(); return matchOver(M.sc, M.coins); } newRound(); }
}
/* chairs crash: speed times weight decides who flies */
function clash() {
  const [a, b] = M.men; if (a.fall || b.fall || a.lock || b.lock || Math.abs(a.z - b.z) > 46) return; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, R = a.r + b.r; if (d > R) return;
  const nx = dx / d, ny = dy / d, va = a.vx * nx + a.vy * ny, vb = -(b.vx * nx + b.vy * ny), rel = va + vb, o = (R - d) / 2; if (!a.tee) { a.x -= nx * o; a.y -= ny * o; } if (!b.tee) { b.x += nx * o; b.y += ny * o; } if (rel <= .2) return;
  const bounce = M.rule.bounce || 1, pa = Math.max(0, va) * a.m, pb = Math.max(0, vb) * b.m, win = pa === pb ? pick([a, b]) : pa > pb ? a : b, lose = win === a ? b : a, k = win === a ? 1 : -1, q = Math.abs(pa - pb) / (pa + pb + .01), X = sx((a.x + b.x) / 2), Y = sy((a.y + b.y) / 2) - 55;
  // take the crash speed out of both, then give it back mostly to the loser
  a.vx -= nx * va; a.vy -= ny * va; b.vx += nx * vb; b.vy += ny * vb; const L = Math.min(10.5, (rel * (.42 + .42 * q) + 1.1) * bounce * clamp((win.m / lose.m) ** .7, .6, 1.7)), G = Math.min(9, (rel * (.42 * (1 - q) + .06) + 1.1 * (1 - q)) * bounce * clamp((lose.m / win.m) ** .7, .5, 1.6)); lose.vx = lose.vx * .6 + nx * k * L; lose.vy = lose.vy * .6 + ny * k * L; win.vx = win.vx * .6 - nx * k * G; win.vy = win.vy * .6 - ny * k * G;
  if (M.bomb && !M.bomb.cd && M.men[M.bomb.own] && rel > .6) { M.bomb.own ^= 1; M.bomb.cd = 35; word('AL SENİN!', X, Y - 110, 30, '#ffd23e'); SES.zip(); }
  if (rel < 1.6) return; lose.hurt = 40 + rel * 6; if (rel > 3) win.hurt = q < .35 ? 30 + rel * 5 : 8; lose.stun = Math.max(lose.stun, Math.min(34, 7 + rel * 2.2)); win.stun = Math.max(win.stun, Math.min(34, (7 + rel * 2.2) * (1 - q))); lose.sw = .1 + rel * .035; win.sw = .08 + rel * .02; lose.sq = -.12 - rel * .025; lose.vha += k * nx * rel * .05; win.vsq += .05; if (lose.tee) lose.tip(); if (win.tee) win.tip();
  if (rel > 7.2) { SES.dev(); freeze(7); quake(17); slow(16, .4); zoom(lose, 1.2, 16); lose.wow = 34; ring(X, Y, 170, '#ffd23e'); ring(X, Y, 90, '#fff'); sparks(X, Y, 20, '#ffe08a', 13); bits(X, Y, 14, ['#ffd23e', '#fff', '#ff7a1a'], 10, .2, 8, 50); Banner.t = Math.max(Banner.t, 84); word(pick(['GÜÜÜM!', 'KATLADI!', 'ŞAAAK!']), X, Y - 90, 58, '#ffd23e', 60); if (win.team === 0) { count('vurus'); if (M.humans === 1) M.coins++; } }
  else if (rel > 3.6) { Banner.t = Math.max(Banner.t, 84); SES.guum(); freeze(4); quake(8); ring(X, Y, 90, '#fff'); sparks(X, Y, 12); word(pick(['GÜM!', 'ÇAT!', 'BAM!']), X, Y - 80, 38, '#ff9d3c'); if (win.team === 0) count('vurus'); }
  else { SES.tak(); quake(3); sparks(X, Y, 5); word('TAK!', X, Y - 70, 22, '#fff', 30); }
}
/* nobody can wait for ever: the roof breaks off from the outside */
function crumble() {
  const F = M.roof; if (M.wait || M.t < M.fallAt - 70) return; if (M.t === M.fallAt - 70) { SES.catla(); quake(6); word(F.n ? 'DAHA DA ÇÖKÜYOR!' : 'ÇATI ÇÖKÜYOR!', W / 2, 175, F.n ? 30 : 42, '#ff8a6a', 70); M.crack = 1; }
  if (M.t % 6 === 0) shake = Math.max(shake, 2.2); if (M.t < M.fallAt) return;
  const o = { ...F }; F.n++; F.A = Math.max(60, F.A - (F.A > 240 ? 78 : 46)); F.B = Math.max(46, F.B - (F.A > 240 ? 34 : 26)); if (F.hole) F.hole = Math.max(40, F.hole - 12); M.crack = 0; M.broke = M.t; SES.cokus(); quake(15); paintBack(); for (let i = 0; i < 26; i++) { const a = i * TAU / 26 + rnd(-.1, .1), [x, y] = rim(o, a, -28); ROCKS.push({ x: sx(x), y: sy(y), vx: Math.cos(a) * rnd(.3, 2), vy: rnd(-3, 0), a: rnd(0, 6), va: rnd(-.12, .12), s: rnd(.8, 1.7), back: Math.sin(a) < -.5 }); if (i % 3 === 0) puff(sx(x), sy(y), 3); } M.fallAt = M.t + (F.n > 3 ? 100 : 150);
}

/* ---------- computer player ---------- */
const AI = [{}, {}];
robot = (team, was) => {
  if (!M || !M.men[team]) return 0; const p = M.men[team], q = M.men[1 - team], s = AI[team], L = M.idle ? .75 : M.lv ? M.lv[team] : M.level, r = M.rule; if (p.fall || p.stun || p.lock) { s.hold = 0; return 0; } if (s.r !== M.round) { s.r = M.round; s.err = rnd(-1, 1) * (.05 + (1 - L) * .9); s.see = 0; s.hold = 0; s.pause = rnd(0, 12) + (1 - L) * rnd(10, 80); }
  if (s.pause > 0 && !p.tee) { s.pause--; return 0; } const f = p.f, c = Math.cos(f), n = Math.sin(f);
  if (p.tee) { const inw = -(c * p.nx + n * p.ny); if (was) return 1; s.see++; return s.see > 6 + (1 - L) * 26 && inw > (L > .5 ? .62 : .45) && Math.random() < .03 + L * .6 ? 1 : 0; }
  const v = hyp(p.vx, p.vy), hz = r.fr ? 42 : 27, wind = (M.wind || 0) * 14 + (M.tl || 0) * 22, ex = p.x + p.vx * hz + wind, ey = p.y + p.vy * hz; edge(ex, ey); const risk = ED.d > -18 - L * 14, nx = ED.nx, ny = ED.ny; edge(p.x, p.y); const near = ED.d; s.see = risk ? s.see + 1 : 0; const danger = s.see > (1 - L) * 30;
  if (was) { s.hold++; const out = c * nx + n * ny, dx = q.x - p.x, dy = q.y - p.y; if (danger && out > .15) { s.fix = 1; return 0; } if (!r.endless && p.tank < .03) return 0; if (s.mode === 'kac') return s.hold < s.max ? 1 : 0; if ((c * dx + n * dy) < 0) return 0; return s.hold < s.max ? 1 : 0; }
  if (s.hold) { s.hold = 0; s.err = rnd(-1, 1) * (.05 + (1 - L) * .9); s.pause = (1 - L) ** 1.6 * rnd(10, 120); }
  if (danger && (v > 1 || near > -30)) { const vx = v > .5 ? p.vx / v : 0, vy = v > .5 ? p.vy / v : 0, wx = -nx - vx, wy = -ny - vy, w = hyp(wx, wy) || 1; if ((c * wx + n * wy) / w > .72 - near * 0 && p.tank > .15) { s.mode = 'kac'; s.max = clamp(v * 2.6, 5, 24); return 1; } if (near > -90) return 0; }
  let D = hyp(q.x - p.x, q.y - p.y), T = clamp(D / 8, 6, 40), tx = q.fall ? 0 : q.x + (q.vx - p.vx * .5) * T * L, ty = q.fall ? 0 : q.y + (q.vy - p.vy * .5) * T * L, round = 0;
  // a hole on the way: go round it
  if (M.roof.hole && L > .2) { const R = M.roof.hole + 34, dx = tx - p.x, dy = ty - p.y, k = clamp(-(p.x * dx + p.y * dy) / (dx * dx + dy * dy || 1), 0, 1), hx = p.x + dx * k, hy = p.y + dy * k; if (hyp(hx, hy) < R) { round = 1; tx = p.x * .15; ty = (hy || s.err || 1) < 0 ? -R - 26 : R + 26; D = hyp(tx - p.x, ty - p.y); if (D < 70) { tx = q.x; ty = ty * 1.1; } } } const want = Math.atan2(ty - p.y, tx - p.x) + s.err, off = Math.abs(diff(f, want)), wide = (.07 + clamp(26 / D, 0, .3)) * (1 - .6 * L);
  if (M.bomb && M.bomb.own !== team && L > .4 && D < 230) { if (off > 2 && p.tank > .5 && near < -110) { s.mode = 'kac'; s.max = 14; return 1; } }
  // somebody comes flying: slip out of the way
  const close = D < 230 ? ((p.x - q.x) * q.vx + (p.y - q.y) * q.vy) / D : 0; if (L > .45 && close > 4.2 && Math.abs(Math.sin(diff(f, Math.atan2(q.vy, q.vx)))) > .8 && p.tank > .35 && Math.random() < L * .22) { edge(p.x + c * 130, p.y + n * 130); if (ED.d < -10) { s.mode = 'kac'; s.max = 10; return 1; } }
  if (off > 1) s.skip = Math.random() < (1 - L) * .62 ? 1 : 0; if (L < .3 && p.tank > .5 && Math.random() < (.3 - L) * .075) { s.mode = 'kac'; s.max = rnd(16, 46); return 1; } if (s.skip) return 0;
  if (q.fall && near < -60) return 0; if (off < wide && p.tank > (D < 170 ? .4 : .62)) { s.mode = 'vur'; if (round) { s.max = 5; return 1; } edge(q.x, q.y); const roomy = ED.d < -120 ? 1 : .7; s.max = L < .3 ? rnd(8, 60) : (12 + D * .085) * roomy * rnd(.85, 1.15); return 1; }
  return 0;
};

/* ---------- drawing ---------- */
function limb(c, p, x, y, hx, hy, bend) { const A = 20, B = 26, dx = hx - x, dy = hy - y, q = clamp(hyp(dx, dy), 7, A + B - .5), t = Math.atan2(dy, dx), e = Math.acos(clamp((A * A + q * q - B * B) / (2 * A * q), -1, 1)) * bend, a1 = t + e, ex = x + Math.cos(a1) * A, ey = y + Math.sin(a1) * A, a2 = Math.atan2(y + Math.sin(t) * q - ey, x + Math.cos(t) * q - ex); c.save(); c.translate(x, y); c.rotate(a1); c.drawImage(p.up, -7, -8.5, 37, 17); c.restore(); c.save(); c.translate(ex, ey); c.rotate(a2); if (bend > 0) c.scale(1, -1); c.drawImage(p.fore, -6, -12, 60, 26); c.restore(); }
function drawTup(c, p, P, panic) {
  const co = Math.cos(p.a), si = Math.sin(p.a), t = Math.atan2(si * K, co), q = Math.max(.6, hyp(co, si * .7)), shk = p.on && p.tank > 0 ? rnd(-1.6, 1.6) : 0, two = M.rule.tubes === 2;
  if (panic) { const w = Loop.tick * .55; limb(c, P, -14, -68, -34 + Math.sin(w) * 10, -98 + Math.cos(w) * 12, -1); limb(c, P, 14, -68, 34 + Math.sin(w + 2) * 10, -98 + Math.cos(w + 2) * 12, 1); }
  for (let i = two ? 0 : 1; i < 2; i++) { const o = two ? (i ? 7 : -7) : 0, x = co * 25 + shk - Math.sin(t) * o, y = -50 + si * 17 + Math.cos(t) * o; c.save(); c.translate(x, y); c.rotate(t); c.scale(q, co < 0 ? -1 : 1); c.drawImage(tupPic(), -36, -23, 78, 40); c.restore(); }
  if (!panic) { const x = co * 25, y = -50 + si * 17; limb(c, P, -14, -68, x - co * 12, y - si * 6 + 4, co > 0 ? 1 : -1); limb(c, P, 14, -68, x + co * 12, y + si * 6 - 2, co > 0 ? 1 : -1); }
}
function drawRider(c, p) {
  const P = p.pic(), kx = Math.abs(p.kx) < .22 ? .22 * sgn(p.kx) : p.kx, d = kx < 0 ? -1 : 1, back = Math.sin(p.a) < -.12, panic = p.tee || p.fall || (p.joy && !p.on), s = p.s * p.gs; c.save(); c.translate(sx(p.x), sy(p.y) - p.z); c.scale(s, s); if (p.rot) { c.translate(0, -60); c.rotate(p.rot); c.translate(0, 60); } if (p.tilt || p.stun) c.rotate(p.tilt * .8);
  if (p.tee) c.translate(Math.sin(Loop.tick * .7) * 2, 0); else if (p.joy && !p.fall) c.translate(0, -Math.abs(Math.sin(Loop.tick * .17)) * 12);
  c.save(); c.scale(kx, 1); c.drawImage(chairPic[p.chair](), -46, -98, CW, CH); c.restore(); if (back) drawTup(c, p, P, 0);
  p.feet.forEach((f, i) => { const hx = i ? 9 : -9, hy = -36, L = hyp(f.x - hx, f.y - 8 - hy), t = Math.atan2(f.y - 8 - hy, f.x - hx); c.save(); c.translate(hx, hy); c.rotate(t); c.drawImage(P.up, -4, -8.5, L + 9, 17); c.restore(); c.save(); c.translate(f.x, f.y); c.scale(d, 1); c.drawImage(P.shoe, -15, -18, 38, 23); c.restore(); });
  c.save(); c.scale(kx, 1); c.drawImage(P.body, -25, -82, 50, 63); c.restore();
  // the head is the star: it stretches, wobbles and collects lumps
  const hs = p.headS * (M.rule.head ? 1 + Math.sin(Loop.tick * .09 + p.team) * .03 : 1), w = P.hw * hs, h = P.hh * hs, wow = p.wow ? p.wow-- : 0, sq = p.sq + (p.on && p.tank > 0 ? Math.sin(Loop.tick * 1.3) * .035 + .04 : 0) + (wow ? Math.sin(wow * .9) * .22 * wow / 34 : 0); if (!back || panic) { if (!back) { /* tube in front of the chest, under the chin */ drawTup(c, p, P, panic); } else limbs(c, P); }
  c.save(); c.translate(0, -73); c.rotate(p.ha); c.scale((kx / Math.max(.6, Math.abs(kx))) * Math.min(1, Math.abs(kx) + .25) * (1 - sq), 1 + sq); if (wow) c.transform(1, 0, Math.sin(wow) * .25, 1, 0, 0); const n = p.dmg; if (n > 0 && !p.worn) c.drawImage(lumpPic(), -4, -h * 1.06, 25, 26); if (n > 2) c.drawImage(lumpPic(), -w * .44, -h * .98, 27, 28); c.drawImage(P.head, -w / 2, -h * .93, w, h); face(c, p, w, h); if (p.worn) wear(c, p, w, h); c.restore();
  if (p.stun > 8 && !p.fall) for (let i = 0; i < 4; i++) { const a = Loop.tick * .2 + i * TAU / 4; c.drawImage(starPic(), Math.cos(a) * 36 - 10, -h * .93 - 82 + Math.sin(a) * 9, 20, 20); }
  if (M.rule.top) M.rule.top(M, c, p); c.restore();
}
function limbs(c, P) { const w = Loop.tick * .55; limb(c, P, -14, -68, -36 + Math.sin(w) * 10, -98 + Math.cos(w) * 12, -1); limb(c, P, 14, -68, 36 + Math.sin(w + 2) * 10, -98 + Math.cos(w + 2) * 12, 1); }
function face(c, p, w, h) {
  const n = p.dmg; if (n > 1) { c.save(); c.translate(w * .1, -h * .72); c.rotate(-.35); c.drawImage(plasterPic(), -15, -7, 30, 14); c.restore(); } if (n > 3) c.drawImage(wrapPic(), -w * .5, -h * .92, w, w * .33);
  if (p.soot) { c.fillStyle = 'rgba(25,14,10,.62)'; for (const [x, y, r] of [[.1, -.3, .2], [-.2, -.55, .17], [.25, -.62, .14], [-.05, -.12, .13]]) { c.beginPath(); c.ellipse(w * x, h * y, w * r, h * r * .8, .3, 0, TAU); c.fill(); } }
  if (p.foam) { const k = Math.min(1, p.foam / 14); c.drawImage(beardPic(), w * .06 - 38 * k, -h * .2 - 31 * k, 76 * k, 62 * k); }
  if (p.tee || p.fall) for (const s of [-1, 1]) { const t = (Loop.tick * .07 + (s > 0 ? .5 : 0)) % 1; c.globalAlpha = 1 - t; c.drawImage(tearPic(), w * .1 + s * w * .34 - 6, -h * .6 - t * 34, 12, 18); c.globalAlpha = 1; }
}
/* a souvenir from below: pants, a hen, a cat, a simit, a lid or a siren on the head, or water running down */
function wear(c, p, w, h) {
  const t = Loop.tick, k = p.worn, top = -h * .9; if (k === 'su' || k === 'geri') { for (let i = 0; i < 4; i++) { const q = (t * .03 + i * .27) % 1; c.globalAlpha = 1 - q; c.drawImage(tearPic(), (i - 1.5) * w * .26 - 5, top + 6 + q * h * .8, 10, 15); } c.globalAlpha = 1; return; }
  if (k === 'don') { c.save(); c.translate(0, top + 20); c.rotate(PI + .08); c.drawImage(gagPics.don(), -w * .47, -14, w * .94, w * .66); c.restore(); }
  else if (k === 'tavuk') { const f = p.on || p.stun ? Math.sin(t * 1.1) * .16 : Math.sin(t * .08) * .05; c.save(); c.translate(-2, top + 9); c.rotate(f); c.scale(p.kx < 0 ? -1 : 1, 1 + Math.abs(f)); c.drawImage(gagPics.tavuk(), -27, -54, 54, 56); c.restore(); }
  else if (k === 'kedi') { const f = Math.sin(t * .07) * .04; c.save(); c.translate(0, top + 13); c.rotate(f - p.ha * .4); c.scale(p.kx < 0 ? -1 : 1, 1); c.drawImage(gagPics.kedi(), -29, -52, 58, 56); c.restore(); }
  else if (k === 'simit') for (let i = 0; i < 3; i++) c.drawImage(gagPics.simit(), -19 + Math.sin(t * .06 + i) * 2 * i - p.ha * 12 * i, top - 15 - i * 11, 38, 24);
  else if (k === 'kapak') c.drawImage(gagPics.kapak(), -w * .5, top - 17 - Math.abs(p.sq) * 40, w, w * .58);
  else if (k === 'araba') { const on = (t >> 3) % 2; c.fillStyle = '#2a2c36'; c.beginPath(); c.roundRect(-20, top - 1, 40, 9, 4); c.fill(); for (const s of [-1, 1]) { c.fillStyle = (s > 0) === !!on ? (s > 0 ? '#ff4a3a' : '#5ab4ff') : s > 0 ? '#7a1a14' : '#1c4a78'; c.beginPath(); c.roundRect(s > 0 ? 1 : -17, top - 16, 16, 16, 5); c.fill(); } }
}
/* under the players: shadow, gauge and the arrow that says where you will fly */
const ringOf = (paint) => cache(() => stamp(108 * 1.3, 108 * K * 1.3, (c) => { c.scale(1.3, 1.3); paint(c); })), ringLine = (c, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(54, 54 * K, 47, 47 * K, 0, 0, TAU); c.stroke(); };
const ringPic = ringOf((c) => ringLine(c, 'rgba(25,12,6,.5)', 7)), ringShadow = ringOf((c) => { oval(c, 'rgba(0,0,0,.36)', 54, 54 * K, 40, 21); ringLine(c, 'rgba(25,12,6,.5)', 7); }), ringFull = ringOf((c) => ringLine(c, '#fff', 4.6));
function drawFloor(c, p) {
  if (p.fall) return; const X = sx(p.x), Y = sy(p.y), s = p.s, h = clamp(1 - p.z / 260, .3, 1), col = KITCOL[p.kit]; if (p.lock || p.z > 4) { c.globalAlpha = .34 * h; c.fillStyle = '#000'; c.beginPath(); c.ellipse(X, Y + 1, 40 * s * h, 20 * s * h, 0, 0, TAU); c.fill(); c.globalAlpha = 1; } if (p.lock) return;
  const R = 47 * s; c.drawImage((p.z > 4 ? ringPic : ringShadow)(), X - 54 * s, Y - 54 * s * K, 108 * s, 108 * s * K); const t = M.rule.endless ? 1 : p.tank; if (t > .97) c.drawImage(ringFull(), X - 54 * s, Y - 54 * s * K, 108 * s, 108 * s * K); else if (t > .02) { c.lineWidth = 6; c.strokeStyle = col; c.beginPath(); c.ellipse(X, Y, R, R * K, 0, -PI / 2, -PI / 2 + TAU * t); c.stroke(); }
  if (p.stun > 4 || p.foam > 20) return; const f = p.f, k = (.72 + t * .5) * s, o = R + 6 + (p.on ? 10 : Math.sin(Loop.tick * .15) * 3); c.save(); c.translate(X, Y); c.scale(1, K); c.rotate(f); c.drawImage(arrowPic[p.kit](), o, -23 * k, 70 * k, 46 * k); c.restore();
}
function drawGag(c, q) {
  const { g } = q, t = q.t, k = Math.sin(Math.min(1, t / (g.slow ? 84 : 66)) * PI), y = q.y + 20 - g.up * k * q.k; c.save(); if (q.clip) { c.beginPath(); c.rect(-60, -200, W + 120, q.clip + 200); c.clip(); }
  if (g.many) for (let i = 0; i < g.many; i++) { const a = i - (g.many - 1) / 2, kk = Math.sin(clamp((t - i * 3) / 60, 0, 1) * PI); put(c, gagPics[g.k](), q.x + a * 34 * (.4 + t / 60), q.y + 30 - (g.up + (i % 2) * 40) * kk * q.k, t * .08 * (a || 1)); }
  else if (g.k === 'su') { const z = t < 12 ? t / 12 : Math.max(0, 1 - (t - 24) / 34); c.drawImage(gagPics.su(), q.x - 85, q.y - 118 * z, 170, 130 * z + 6); }
  else { put(c, gagPics[g.k](), q.x + (g.blink ? rnd(-3, 3) : g.slow ? Math.sin(t * .12) * 26 : 0), y, g.spin ? Math.sin(t * .16) * .7 : g.slow ? Math.sin(t * .1) * .4 : g.flap ? Math.sin(t * .7) * .2 : 0, 1.2, 1.2 * (g.flap ? 1 + Math.sin(t * .9) * .1 : 1)); if (g.blink && (t >> 3) % 2) for (const s of [-1, 1]) { c.fillStyle = '#ff8a2b'; c.beginPath(); c.arc(q.x + s * 92, y + 8, 17, 0, TAU); c.fill(); c.fillStyle = '#ffe28a'; c.beginPath(); c.arc(q.x + s * 92, y + 8, 9, 0, TAU); c.fill(); } }
  c.restore();
}
function draw(c) {
  if (!M || !M.men.length) return; const r = M.rule; CAM.z += (CAM.to - CAM.z) * (CAM.to > CAM.z ? .3 : .14); const zed = CAM.z > 1.012; c.save();
  if (zed) { c.translate(CAM.x, CAM.y); c.scale(CAM.z, CAM.z); c.translate(-CAM.x, -CAM.y); c.imageSmoothingEnabled = false; c.drawImage(bgCv, 0, 0, W, H); c.imageSmoothingEnabled = true; }
  if (r.tilt) { c.transform(1, Math.tan(M.tl * LEAN), 0, 1, 0, -CX * Math.tan(M.tl * LEAN)); leanRoof(c); }
  // those who fell off the far side are hidden by the roof
  const behind = M.men.filter((p) => p.fall && p.behind && !p.gone), yb = sy(-M.roof.B) + 2; if (behind.length) { c.save(); c.beginPath(); c.rect(-80, -200, W + 160, yb + 200); c.clip(); for (const p of behind) if (p.fall >= p.hang) drawRider(c, p); c.restore(); }
  for (const q of ROCKS) if (q.back && q.y < yb + 20) rock(c, q); if (r.dark) torches(c);
  if (r.wet) { c.fillStyle = 'rgba(150,215,255,.5)'; for (let i = 0; i < 9; i++) { const a = i * 2.4, x = Math.cos(a) * (60 + i * 27), y = Math.sin(a) * (40 + i * 13); if (edge(x, y) > -40) continue; c.beginPath(); c.ellipse(sx(x), sy(y), 42 + (i % 3) * 12, 15 + (i % 3) * 4, 0, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 9; i++) { const a = i * 2.4, x = Math.cos(a) * (60 + i * 27), y = Math.sin(a) * (40 + i * 13); if (edge(x, y) < -40) c.fillRect(sx(x) - 20 + Math.sin(Loop.tick * .05 + i) * 6, sy(y) - 5, 26, 3); } }
  for (const f of POOL) { c.globalAlpha = Math.min(1, (260 - f.t) / 60); const k = Math.min(1, .4 + f.t / 12) * f.s; c.drawImage(poolPic(), sx(f.x) - 43 * k, sy(f.y) - 30 * k, 86 * k, 60 * k); } c.globalAlpha = 1;
  if (M.crack && !M.wait && M.t % 14 < 9) { const F = M.roof, g = -(F.A > 240 ? 78 : 46); roofPath(c, { ...F, A: F.A + g, B: F.B - (F.A > 240 ? 34 : 26), n: 0 }); c.strokeStyle = '#ff3b22'; c.lineWidth = 6; c.stroke(); }
  for (const p of M.men) drawFloor(c, p); if (r.floor) r.floor(M, c);
  const list = M.men.filter((p) => !(p.gone || (p.fall && (p.fall >= p.hang || p.inHole)))).map((p) => [p.y, 0, p]); if (r.items) for (const b of r.items(M)) list.push([b.y, 1, b]); list.sort((a, b) => a[0] - b[0]); foam(c, 0); for (const [, k, p] of list) k ? r.one(c, p) : drawRider(c, p); foam(c, 1);
  for (const p of M.men) if (p.fall && !p.gone && (p.inHole || (p.fall >= p.hang && !p.behind))) { if (p.inHole) { c.save(); c.beginPath(); c.rect(-50, -100, W + 100, CY + 100); c.ellipse(CX, CY, M.roof.hole, M.roof.hole * K, 0, 0, TAU); c.clip(); drawRider(c, p); c.restore(); } else drawRider(c, p); }
  if (r.draw) r.draw(M, c); for (const q of ROCKS) if (!q.back) rock(c, q); for (const q of GAG) drawGag(c, q); drawFx(c); c.restore();
  if (!M.idle) { if (M.humans === 2 && M.round === 1 && M.t < 230) for (const p of M.men) if (!p.fall && !p.lock) key(c, p); else; else if (M.humans === 1 && M.round === 1 && M.t < 230 && !M.men[0].fall && !M.men[0].lock) key(c, M.men[0]); Bar.draw(c, M.teams, M.sc); Banner.draw(c, 128); }
}
const keyPic = ['W', '↑'].map((k) => cache(() => stamp(46, 46, (c) => { gBox(c, 2, 2, 42, 42, 10, '#fff4e2'); text(c, k, 23, 25, 25, '#4a2413', 'center', null); })));
function key(c, p) { const y = sy(p.y) - 238 - Math.abs(Math.sin(Loop.tick * .1)) * 8; c.drawImage(keyPic[p.team](), sx(p.x) - 23, y, 46, 46); }
function rock(c, q) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.scale(q.s, q.s); c.drawImage(rockPic(), -23, -20, 46, 40); c.restore(); }
function foam(c, top) { const P = foamPic(); for (const f of JET) { if ((f.vy > 0 ? 1 : 0) !== top) continue; const k = f.t / f.m, s = f.s * (.35 + k * 1.05) * 60; c.globalAlpha = k > .55 ? (1 - k) / .45 : 1; c.drawImage(P, sx(f.x) - s / 2, sy(f.y) - f.z - s / 2, s, s); } c.globalAlpha = 1; }
/* lights out: only a soft round patch of roof under each player can be seen. Cut out on a small side canvas, which is quicker than a clip */
const LAMP = cache(() => { const mask = stamp(300, 220, (c) => { c.translate(150, 110); c.scale(1, .73); const g = c.createRadialGradient(0, 0, 70, 0, 0, 148); g.addColorStop(0, '#000'); g.addColorStop(.55, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-150, -151, 300, 302); }); return { mask, side: [0, 1].map(() => stamp(300, 220, () => {})) }; });
function torches(c) { const s = M.slab(), L = LAMP(); for (const p of M.men) { if (p.fall) continue; const f = p.f, o = L.side[p.team], b = o.getContext('2d'), x = Math.round((sx(p.x + Math.cos(f) * 42) - 150) * scale), y = Math.round((sy(p.y + Math.sin(f) * 42) - 110) * scale); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.drawImage(s, -x, -y); b.globalCompositeOperation = 'destination-in'; b.drawImage(L.mask, 0, 0); c.drawImage(o, x / scale, y / scale, o.width / scale, o.height / scale); } }
/* the leaning roof */
function leanRoof(c) { c.imageSmoothingEnabled = false; c.drawImage(M.slab(), 0, 0, W, H); c.imageSmoothingEnabled = true; }
Loop.step = step; Loop.draw = draw;

/* ---------- menu ---------- */
const R = (kim, kit, chair, level, note, rule) => ({ kim: [kim], kit, chair, level, note, rule }), icons = {};
function boot() {
  fit(); const names = Object.fromEntries(Object.entries(CHAIRS).map(([k, v]) => [k, [v.ad, v.para]]));
  const kadro = V.kadro; V.kadro = () => kadro().replace(/Zıplama/, 'Dönüş').replace('Takımları seç', 'Oyuncuları seç').replace('Takımını seç', 'Oyuncunu seç');
  Menu({
    id: 'sandalye', title: 'Sandalye Roketi', logo: 'Sandalye<em>Roketi</em>', team: 1, balls: names, ballsName: 'Sandalyeler', icon: (k) => icons[k] ||= iconOf(chairPic[k]()), act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Basılı tut: ok yönüne fırla. Bırak: dön. Rakibini çatıdan düşür!',
    daily: [['ucur', 6, '6 rakibi uçur'], ['vurus', 12, '12 sert vuruş yap'], ['kurtul', 5, 'Kenardan 5 kez kurtul'], ['kopuk', 3, '3 kez yüzüne köpük sık'], ['dusur', 12, '12 raunt kazan']],
    stats: [['dusur', 'Düşürme'], ['ucur', 'Uçurma'], ['vurus', 'Sert vuruş'], ['kurtul', 'Kurtuluş'], ['kopuk', 'Köpükleme']],
    rivals: [R('tosun', 'kirmizi', 'ofis', .05, 'Yavaş ama ağır'), R('panik', 'mavi', 'market', .15, 'Hep panik yapar'), R('bilgin', 'yesil', 'kutu', .25, 'Hesaplı oynar', 'minik'), R('limon', 'mor', 'bebek', .34, 'Minicik ama deli'), R('koca', 'siyah', 'ofis', .43, 'Çarparsa uçarsın'), R('elif', 'pembe', 'oyuncu', .52, 'Gaza basar'), R('portakal', 'yesil', 'market', .6, 'İçi suyla dolu', 'islak'), R('kirpi', 'mor', 'kutu', .68, 'Dikkat, batar'), R('tarik', 'mavi', 'oyuncu', .76, 'Çok hızlı'), R('kaleci', 'yesil', 'bebek', .84, 'Zor düşer', 'delik'), R('yilan', 'turkuaz', 'tuvalet', .92, 'Tuvaletten geldi'), R('tahta', 'altin', 'taht', 1, 'Son patron')],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load([...k.slice(0, 2).map((n) => 'o-' + n), 'f-turuncu', 'f-turkuaz']).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .75, teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); humans = 0; } }); },
    start(o) { humans = DEMO ? 0 : o.humans; o.rule0 = o.rule; if (o.mode === 'turnuva') o.chair = Def.rivals[next.i].chair; newMatch(o, false); }
  });
}
load(RESIM).then(boot);
