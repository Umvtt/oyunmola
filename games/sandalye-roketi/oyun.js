/* Sandalye Roketi. Two kids on spinning office chairs, each with a fire extinguisher, on a roof.
   One button: hold to stop the spin and shoot off the other way. Knock the rival over the stone rim and off the roof. */
const GOAL = 5, FR = .984, KICK = 5.9, PUSH = .15, BASE = 1.2, LIFT = -36;
/* every sound goes through this table: the shared pack where it has one, and a few made here */
const SES = {
  fis: (v) => { Snd.noise(.3, .3 * v, 5200, 1500, 'bandpass', .6); Snd.tone(150, 60, .2, 'sine', .25 * v); }, puskur: () => Snd.noise(.13, .07, 4200, 3000, 'bandpass', .5), bitti: () => { Snd.tone(130, 85, .16, 'sawtooth', .07); Snd.tone(110, 60, .2, 'sawtooth', .06, .13); },
  tak: () => Ses.hit(.45, 1.5), guum: () => Ses.hit(1.1, .8), dev: () => { Ses.slam(1.1, .9); Ses.ooh(.5); }, zip: () => Ses.bounce(.9), ziplat: () => Ses.bounce(1.1, .8), inis: () => Ses.hit(.6, .65), tokat: () => Ses.hit(.8, 1.4), kay: () => Ses.skid(.3, 1.2),
  sendele: () => { Snd.tone(420, 560, .12, 'triangle', .12); Snd.tone(560, 420, .14, 'triangle', .12, .13); }, ohbe: () => { Ses.jump(.8, 1.2); Ses.pop(.6, 1.3); }, ciglik: () => Ses.fall(1.1), dusus: () => Ses.ooh(.9), yere: () => Ses.boom(.8, 1.3), sevinc: (v) => Ses.cheer(v), aww: () => Ses.ooh(.8, 1.2),
  kopuk: () => Ses.splash(.6, 1.6), sap: () => Ses.splash(1), vak: () => { for (const a of [0, .19]) { Snd.tone(620, 380, .13, 'sawtooth', .1, a); Snd.tone(310, 200, .13, 'square', .05, a); } }, kaz: () => { for (const a of [0, .2, .4]) Snd.tone(560, 330, .17, 'sawtooth', .07, a); }, inek: () => { Snd.tone(150, 185, .35, 'sawtooth', .12); Snd.tone(185, 120, .7, 'sawtooth', .12, .33); },
  kedi: () => { Snd.tone(520, 980, .22, 'sawtooth', .08); Snd.tone(980, 380, .55, 'sawtooth', .08, .22); }, penguen: () => { for (const a of [0, .12, .24]) Snd.tone(420, 700, .1, 'square', .06, a); }, catla: () => { Snd.noise(.5, .35, 700, 120); Snd.tone(80, 36, .5, 'sine', .4); }, cokus: () => Ses.boom(1), tik: () => Snd.tick(),
  pirt: () => { Ses.boom(.6, 1.2); for (let i = 0; i < 7; i++) Snd.tone(150 - i * 11, 96 - i * 7, .13, 'sawtooth', .2 - i * .018, i * .1); }, robot: () => Snd.tone(140, 620, .55, 'sawtooth', .09), ruzgar: () => { Snd.tone(74, 42, .2, 'sine', .3); Snd.noise(.05, .1, 1500); }, gerildi: () => Snd.tone(210, 330, .1, 'triangle', .07), gicirti: () => Snd.tone(150, 95, .7, 'sawtooth', .035), mee: () => { for (let i = 0; i < 6; i++) Snd.tone(i % 2 ? 470 : 400, i % 2 ? 400 : 470, .08, 'sawtooth', .08, i * .075); }, dudut: () => Ses.whistle(), son: () => Snd.buzzer(), davul: (n) => Snd.drum(n)
};
let M = null; const ED = { d: 0, nx: 0, ny: 0, hole: 0 }, CAM = { x: CX, y: 270, z: 1, to: 1, t: 0 }, JET = [], POOL = [], ROCKS = [], GAG = [];
const diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), LEAN = .085;
/* the camera moves in on a hard blow. On a slow PC (lowest sharpness) it stays still, because a scaled background costs too much there */
function zoom(p, z, t) { CAM.x = clamp(sx(p.x, p.y), 200, 760); CAM.y = clamp(sy(p.y) - 60, 130, 420); CAM.to = z; CAM.t = t; }
/* a picture in its own size on whole screen dots: the quickest way to draw */
const dot = (v) => Math.round(v * scale) / scale, blit = (c, p, x, y) => c.drawImage(p, dot(x), dot(y), p.width / scale, p.height / scale);

/* ---------- words: one at a time, never over a face ---------- */
const SPELL = new Map(); let spellNo = -1;
/* who: a player (or a spot with X, Y, S) the word belongs to, or null for the whole stage. rank: a word only pushes away words that matter less */
function say(s, who, size = 28, col = '#fff', life = 46, rank = 1) {
  if (spellNo !== sizeNo) { SPELL.clear(); spellNo = sizeNo; } for (const w of WORDS) if ((w.rank || 0) > rank && w.t < w.m - 12) return; if (rank < 2 && Banner.t < 60) return;
  const key = s + size + col; let img = SPELL.get(key); if (!img) SPELL.set(key, img = textStamp(s, size, col)); const w = img.w, h = size * 1.2, spots = [];
  if (who) { const k = 175 * who.S; for (const q of [[0, -k - h * .6], [-w / 2 - 62 * who.S, -k * .72], [w / 2 + 62 * who.S, -k * .72], [-w / 2 - 66 * who.S, -30], [w / 2 + 66 * who.S, -30], [0, 34 + h / 2]]) spots.push([who.X + q[0], who.Y + q[1]]); } spots.push([W / 2, 104], [W / 2, 466], [200, 100], [760, 100]);
  let best = null, low = 1e9; for (const [a, b] of spots) { const x = clamp(a, w / 2 + 6, W - w / 2 - 6), y = clamp(b, 40, H - 44); let cost = hyp(x - a, y - b) * 2 + (who ? hyp(x - who.X, y - who.Y + 80) * .25 : 0); const hit = (X, Y, rx, ry) => { const u = Math.min(x + w / 2, X + rx) - Math.max(x - w / 2, X - rx), v = Math.min(y + h / 2, Y + ry) - Math.max(y - h / 2, Y - ry); if (u > 0 && v > 0) cost += 40 + u * v * .12; }; for (const p of M.men) if (!p.gone) hit(p.X, p.Y - 135 * p.S, 50 * p.S, 52 * p.S); hit(W / 2, 34, 190, 30); if (cost < low) { low = cost; best = [x, y]; } }
  WORDS.length = 0; WORDS.push({ img, x: dot(best[0]), y: best[1], t: 0, m: life, rank });
}

/* ---------- the edge: how far a point is past it, and which way is out ---------- */
function edge(x, y) {
  const F = M.roof, p = F.n ? 4 : 14, u = Math.abs(x / F.A) + 1e-6, v = Math.abs(y / F.B) + 1e-6, k = Math.pow(u ** p + v ** p, 1 / p), gx = (u / k) ** (p - 1) / F.A, gy = (v / k) ** (p - 1) / F.B, g = hyp(gx, gy); ED.d = (k - 1) / g; ED.nx = gx / g * sgn(x); ED.ny = gy / g * sgn(y); ED.hole = 0;
  if (F.hole) { const r = hyp(x, y) || 1, d = F.hole - r; if (d > ED.d) { ED.d = d; ED.nx = -x / r; ED.ny = -y / r; ED.hole = 1; } } return ED.d;
}
/* the stone rim: slow chairs bump against its inside, fast ones jump on it. Returns the speed towards it, or -1 when inside */
const WALL = { nx: 0, ny: 0, d: 0 };
function overWall(x, y) { const g = GEO.g, a = Math.abs(x) - 334 * g, b = y > 0 ? y - 168 * g : -y - 142 * g; WALL.d = Math.max(a, b); if (WALL.d <= 0) return 0; if (a > b) { WALL.nx = sgn(x); WALL.ny = 0; } else { WALL.nx = 0; WALL.ny = sgn(y); } return 1; }

/* ---------- one kid on a chair. (x, y) is the spot on the roof, z the height, a where the nozzle points ---------- */
/* somebody who does nothing for four seconds gets no help and a rival that takes aim */
const asleep = () => !!(M.men && M.men[0] && M.men[0].quiet > 240);
/* the first rivals are light and weak, and the stones hold a beginner back better: 1 for the very first rival, 0 from the eighth on */
const easy = () => (M && !M.idle && M.humans === 1 && !asleep() ? clamp((.66 - M.level) / .6, 0, 1) : 0);
class Rider {
  constructor(o) { Object.assign(this, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, sd: 1, tank: 1, on: 0, pump: 0, stun: 0, sw: 0, hurt: 0, tee: 0, tees: 0, fall: 0, gs: 1, rot: 0, tilt: 0, vt: 0, ha: 0, vha: 0, sq: 0, vsq: 0, kx: 1, foam: 0, foamN: 0, joy: 0, s: 1, soot: 0, dmg: 0, lock: 0, rimOn: 0, hopT: 0, chair: 'ofis', headS: 1, X: 0, Y: 0, S: 1 }, o); this.st = KISI[this.kim]; this.feet = [0, 1].map(() => ({ x: 0, y: -20, vx: 0, vy: 0 })); this.pic = parts(this.kim, this.kit); this.size(1); this.spot(); }
  size(k) { this.k = k; this.s = k * BASE; this.r = 42 * k * (M && M.rule.head ? 1.2 : 1); this.m = (.95 + this.st.guc * .02) * Math.pow(k, 1.5) * (this.wc ? 1.12 : 1) * (this.team ? 1 - .3 * easy() : 1); }
  /* where that is on the screen */
  spot() { this.X = sx(this.x, this.y); this.Y = sy(this.y); this.S = this.s * near(this.y); }
  get f() { return this.a + PI; }
  step(b) {
    const r = M.rule, px = this.vx, py = this.vy; this.hurt = Math.max(0, Math.floor(this.hurt) - 1); this.stun = Math.max(0, Math.floor(this.stun)); if (this.foam) this.foam--; if (this.lock) this.lock--; if (this.hopT) this.hopT--;
    if (this.fall) return this.falling(); this.quiet = b.d ? 0 : (this.quiet || 0) + 1;
    if (this.z > 0 || this.vz > 0) { this.vz -= this.lock ? .75 : .46; this.z += this.vz; if (this.z <= 0) { this.z = 0; this.land(); } }
    const spin = (.047 + this.st.zip * .0022) * (r.spin || 1) * (this.tee ? 1.35 : 1) * (this.k > 1.1 ? .85 : this.k < .9 ? 1.15 : 1);
    if (this.stun > 0) { this.stun--; this.a += this.sw * this.sd; this.sw *= .985; this.on = 0; }
    else if (b.d && !this.lock) {
      if (!this.on) this.kick(); const T = r.endless ? 1 : this.tank; this.pump++;
      if (T > 0 && !this.tee) { const f = PUSH * this.pow * (r.endless ? 1.25 : 1) * (r.kick ? 1.12 : 1) / this.m; this.vx -= Math.cos(this.a) * f; this.vy -= Math.sin(this.a) * f; this.jet(); if (!r.endless) this.tank = Math.max(0, this.tank - .0145); if (this.pump % 6 === 0) SES.puskur(); if (this.tank <= 0 && !r.endless) { SES.bitti(); puff(this.X + Math.cos(this.a) * 60, this.Y - 80, 3, 'rgba(255,255,255,.6)', 1); } }
    } else { if (this.on) { this.on = 0; if (!this.tee) this.sd *= -1; } this.a += this.sd * spin; this.tank = Math.min(1, this.tank + .0125 * (r.fill || 1)); this.pump = 0; }
    if (this.tee) this.teeter(); else this.move();
    // face, body and legs swing behind the movement
    const ax = this.vx - px, dir = this.stun ? Math.cos(this.a) : Math.cos(this.f) > 0 ? 1 : -1; this.kx += (dir - this.kx) * (this.stun ? .8 : .3); this.vt += (-this.tilt * .16) - ax * .035; this.vt *= .84; this.tilt = clamp(this.tilt + this.vt, -.5, .5); this.vha += -this.ha * .12 - ax * .06; this.vha *= .86; this.ha = clamp(this.ha + this.vha, -.8, .8); this.vsq += -this.sq * .2; this.vsq *= .82; this.sq = clamp(this.sq + this.vsq, -.42, .5); this.legs(); this.spot();
  }
  legs() { const w = this.tee || this.stun ? 1 : 0; this.feet.forEach((f, i) => { const tx = (i ? 13 : -11) + this.kx * 5 - this.vx * 3 + (w ? Math.sin(Loop.tick * .5 + i * 2.6) * 18 : 0), ty = -26 - this.vy * 1.8 - (this.on ? 8 : 0) + (w ? Math.cos(Loop.tick * .55 + i * 2) * 10 - 10 : 0); f.vx += (tx - f.x) * .2; f.vy += (ty - f.y) * .2; f.vx *= .74; f.vy *= .74; f.x += f.vx; f.y += f.vy; }); }
  kick() {
    this.on = 1; const r = M.rule, k = r.endless ? .55 : this.tank, c = Math.cos(this.a), n = Math.sin(this.a);
    if (this.tee) return this.rescue(c, n);
    if (k < .12) { SES.bitti(); return; } const J = KICK * (.15 + .85 * k) * k ** .35 * this.pow * (r.kick || 1) / this.m; this.vx = this.vx * .72 - c * J; this.vy = this.vy * .72 - n * J; if (!r.endless) this.tank = Math.max(0, this.tank - .3); this.vsq += .09 * k; this.vha += c * .12 * k; SES.fis(.4 + .6 * k); if (k > .8) quake(3); for (let i = 0; i < 4 * k; i++) this.spray(1.5);
    if (this.wc) SES.mee(); if (r.hop && k > .45 && this.z <= 0) { this.vz = 7.2; this.z = 1; SES.zip(); }
  }
  get pow() { return (.93 + this.st.hiz * .023) * (this.wc ? 1.08 : 1) * (this.team ? 1 - .28 * easy() : 1); }
  spray(k = 1) { if (JET.length > 30) JET.shift(); const a = this.a + rnd(-.2, .2), v = rnd(6, 10.5) * k ** .4, c = Math.cos(this.a), n = Math.sin(this.a); JET.push({ x: this.x + c * 62 * this.s, y: this.y + n * 56 * this.s, z: 82 * this.s + this.z, vx: Math.cos(a) * v + this.vx * .5, vy: Math.sin(a) * v + this.vy * .5, t: 0, m: rnd(11, 17), s: rnd(.75, 1.15) * this.s }); }
  /* foam pushes the rival back and sticks to the face */
  jet() {
    if (this.pump % 3 !== 2 || M.rule.tubes) this.spray(); const c = Math.cos(this.a), n = Math.sin(this.a), q = M.men[1 - this.team], dx = q.x - this.x, dy = q.y - this.y, d = hyp(dx, dy) || 1;
    if (!q.fall && d < 215 && (dx * c + dy * n) / d > .93) { const f = .24 * (1.15 - d / 215) * this.pow / q.m; if (q.tee) q.tee -= 2; else { q.vx += c * f; q.vy += n * f; } q.foamN += 2; if (q.foamN > 16 && !q.foam) { q.foam = 110; q.foamN = 0; q.sd *= -1; SES.kopuk(); say('KÖPÜK!', q, 30, '#e8f6ff'); q.vha += c * .3; if (this.team === 0) count('kopuk'); } }
    if (this.pump % 13 === 6 && POOL.length < 6) { const k = rnd(90, 190), x = this.x + Math.cos(this.a + rnd(-.2, .2)) * k, y = this.y + Math.sin(this.a + rnd(-.2, .2)) * k; if (!overWall(x, y) && edge(x, y) < -14) POOL.push({ x, y, t: 0, k: (Math.random() * 3) | 0 }); }
  }
  move() {
    const r = M.rule, F = M.roof; if (this.foamN) this.foamN--; let fr = r.fr || FR; if (this.z > 2) fr = .998; else for (const f of POOL) if (Math.abs(f.x - this.x) < 34 && Math.abs(f.y - this.y) < 24) { fr = .997; break; }
    this.vx *= fr; this.vy *= fr; const v = hyp(this.vx, this.vy), top = 15; if (v > top) { this.vx *= top / v; this.vy *= top / v; } this.x += this.vx; this.y += this.vy; if (v > 6 && Loop.tick % 4 === 0 && this.z < 2) puff(this.X - this.vx * 3, this.Y, 1, 'rgba(255,230,200,.4)', 1);
    edge(this.x, this.y); const out = this.vx * ED.nx + this.vy * ED.ny;
    if (r.rails && !F.n && Math.abs(this.x) > 338 && this.x * this.vx > 0 && Math.abs(this.y) < 185) { const k = Math.max(5, Math.abs(this.vx) * 1.1), s = sgn(this.x); this.vx = -s * k; this.x -= s * 3; SES.zip(); this.sq = -.25; this.vha += s * .3; (M.rail ||= [0, 0])[s > 0 ? 1 : 0] = 9; say('BOİNG!', this, 28, '#ff9cc4'); return; }
    if (this.z > 3) return;
    if (!F.n) {
      if (!overWall(this.x, this.y)) this.rimOn = 0;
      else if (!this.rimOn) { const { nx, ny, d } = WALL, o = this.vx * nx + this.vy * ny; /* your own ride only goes over the stones when it is really fast, a push goes over easily */ if (o < (this.hurt ? 2.6 : 6) + (this.team ? 0 : 3 * easy()) && d < 40) { if (o > 0) { this.vx -= o * 1.5 * nx; this.vy -= o * 1.5 * ny; } this.x -= nx * d; this.y -= ny * d; if (o > .8) { SES.tak(); this.vsq -= .05; this.vt += nx * o * .03; puff(this.X + nx * 40, this.Y - 6, 2, 'rgba(220,200,175,.6)', 1); } } else { this.rimOn = 1; this.hopT = 12; this.vx *= .94; this.vy *= .94; this.vsq -= .07; SES.tak(); SES.kay(); quake(3); puff(this.X + nx * 30, this.Y, 3, 'rgba(220,200,175,.6)', 2); } }
      else if (v < 1.1 && ED.d < -4) { this.vx -= WALL.nx * .1; this.vy -= WALL.ny * .1; }
    }
    if (ED.d <= 0) return;
    if (ED.d > (M.broke > M.t - 3 ? 58 : 26) || (this.hurt && out > 4.2)) { this.out = ED.d; return; }
    /* a broken edge has no rim, only a very slow chair stops there */ if (F.n && !ED.hole && out < 1.2 && ED.d < 12) { this.x -= ED.nx * (ED.d + 1); this.y -= ED.ny * (ED.d + 1); this.vx -= out * 1.45 * ED.nx; this.vy -= out * 1.45 * ED.ny; return; }
    // two wheels over the edge
    this.x -= ED.nx * ED.d; this.y -= ED.ny * ED.d; this.nx = ED.nx; this.ny = ED.ny; this.inHole = ED.hole; this.vx = this.vy = 0; this.on = 0; this.stun = 0; this.tee = this.tee0 = [104, 84, 66, 54][Math.min(3, this.tees++)]; this.tank = Math.max(this.tank, .5); SES.sendele(); this.spot(); say(pick(['EYVAH!', 'AMANIN!', 'DUUUR!']), this, 30, '#ffd23e', 50); slow(12, .5);
  }
  teeter() {
    const k = 1 - this.tee / this.tee0; this.tee--; this.tilt = (Math.abs(this.nx) > .4 ? sgn(this.nx) : .4) * (.1 + k * .3 + Math.sin(Loop.tick * .35) * .1); this.vt = 0; if (this.tee % 26 === 0) SES.sendele(); if (Loop.tick % 8 === 0) sweat(this);
    /* the first wobble of a round that is your own fault ends well by itself */ if (this.tee <= 0 && (this.tees === 1 || (!this.team && easy() > .4)) && !this.hurt && !this.luck) { this.luck = this.team || !easy() ? 1 : 0; return this.rescue(this.nx, this.ny); } if (edge(this.x, this.y) > 14 || this.tee <= 0) this.drop(0);
  }
  rescue(c, n) {
    const inw = c * this.nx + n * this.ny; SES.fis(1); for (let i = 0; i < 6; i++) this.spray(1.4);
    if (inw > .3) { this.tee = 0; const J = KICK * .82 * this.pow / this.m; this.vx = -c * J; this.vy = -n * J; this.x -= this.nx * 5; this.y -= this.ny * 5; this.tank = Math.min(this.tank, .45); this.rimOn = 1; SES.ohbe(); say(pick(['OH BE!', 'KURTULDU!', 'SON ANDA!']), this, 32, '#7be495'); ring(this.X, this.Y - 20, 70, '#7be495'); this.vsq += .12; if (this.team === 0) count('kurtul'); }
    else if (inw < -.3) { this.tee -= 9; if (Loop.tick - (this.wrong || 0) > 40 && (this.wrong = Loop.tick)) say('YANLIŞ TARAF!', this, 30, '#ff8a6a', 40); }
  }
  tip() { this.vx += this.nx * 3; this.vy += this.ny * 3; this.drop(1); }
  land() {
    this.vz = 0; this.vsq -= .16; SES.inis(); puff(this.X, this.Y, 5); if (this.lock) quake(4); if (!M.roof.n && overWall(this.x, this.y)) this.rimOn = 1;
    if (M.rule.hop && !this.lock) { const q = M.men[1 - this.team], d = hyp(q.x - this.x, q.y - this.y); if (!q.fall && q.z < 20 && d < 74 * (q.k + this.k) / 2) { const a = Math.atan2(q.y - this.y, q.x - this.x); this.vz = 5; this.z = 1; q.vx = Math.cos(a) * 7; q.vy = Math.sin(a) * 7; q.stun = 45; q.sw = .4; q.hurt = 80; q.sq = -.42; if (q.tee) q.tip(); SES.dev(); freeze(6); quake(14); zoom(q, 1.18, 14); sparks(q.X, q.Y - 110, 14); say('EZDİ!', q, 46, '#ffd23e', 60, 2); if (this.team === 0) count('vurus'); } }
  }
  drop(hit) {
    if (this.fall) return; edge(this.x, this.y); this.fall = 1; this.tee = 0; this.on = 0; this.stun = 0; this.hang = hit ? 5 : 17; this.nx = ED.nx; this.ny = ED.ny; this.inHole = ED.hole; this.behind = !ED.hole && ED.ny < -.55; this.vf = 0; if (!hit) { this.vx = this.nx * 4.4; this.vy = this.ny * 3.4; } this.rv = (this.vx < 0 ? -1 : 1) * rnd(.05, .09) * (hit ? 1.6 : 1); fell(this, hit);
  }
  /* hangs in the air for a moment like in a cartoon, screams, gets small */
  falling() {
    const n = this.fall++; this.legs(); this.kx += ((this.rv > 0 ? 1 : -1) - this.kx) * .3; this.sq *= .9; this.ha = Math.sin(n * .5) * .25;
    if (n < this.hang) { this.x += this.vx; this.y += this.vy; this.sq = .12 + n * .012; if (n > 6) { this.vx *= .7; this.vy *= .7; } this.spot(); return; }
    if (n === this.hang) { SES.ciglik(); /* past the slanted side of the house, but not out of the picture */ this.gx = this.inHole ? (CX - this.X) * .02 : Math.abs(this.nx) > .5 ? ((this.nx < 0 ? 42 : W - 42) - this.X) / 30 : clamp(this.vx, -3, 3); }
    this.vf = Math.min(17, this.vf + .5); this.z -= this.vf; this.X = clamp(this.X + this.gx, 40, W - 40); if (this.inHole) this.Y += (sy(0) - this.Y) * .06; this.rot += this.rv; this.gs *= this.inHole ? .962 : .986; this.sq = .16; if (n % 5 === 0 && FX.length < 90) FX.push({ k: 0, x: this.X, y: this.Y - this.z - 70, vx: rnd(-1, 1), vy: -2, g: 0, s: 5, t: 0, m: 22, c: '#8fdcf5' });
    if (!this.landed && (this.z < (this.inHole ? -210 : this.behind ? -260 : this.Y - H - 120) || n > 90)) { this.landed = 1; this.gone = 1; below(this); }
  }
}
function sweat(p) { FX.push({ k: 0, x: p.X + rnd(-20, 20), y: p.Y - 150 * p.S, vx: rnd(-2.5, 2.5), vy: -2.6, g: .16, s: 5, t: 0, m: 24, c: '#8fdcf5' }); }
/* arm with a bent elbow from (x, y) to the hand at (hx, hy) */
function limb(c, up, fore, x, y, hx, hy, bend) { const A = 20, B = 26, dx = hx - x, dy = hy - y, q = clamp(hyp(dx, dy), 7, A + B - .5), t = Math.atan2(dy, dx), e = Math.acos(clamp((A * A + q * q - B * B) / (2 * A * q), -1, 1)) * bend, a1 = t + e, ex = x + Math.cos(a1) * A, ey = y + Math.sin(a1) * A, a2 = Math.atan2(y + Math.sin(t) * q - ey, x + Math.cos(t) * q - ex); c.save(); c.translate(x, y); c.rotate(a1); up(); c.restore(); c.save(); c.translate(ex, ey); c.rotate(a2); if (bend > 0) c.scale(1, -1); fore(); c.restore(); }
const PARTS = {}, HEAD = 1.36, ARM = 36, DIRS = 40;
function parts(kim, kit) {
  return (PARTS[kim + kit] ||= cache(() => {
    const o = IMG['o-' + kim], f = IMG['f-' + kit], st = KISI[kim], hw = Math.round(st.w * 2), hh = st.h * 2, ok = o && o.width && f && f.width, S = (w, h, paint) => sized(w, h, (b) => ok && paint(b)), arm = (bend) => S(70, 56, (b) => limb(b, () => b.drawImage(o, 154, hh + 4, 92, 42, -7, -8.5, 37, 17), () => b.drawImage(o, 0, hh + 4, 150, 64, -6, -12, 60, 26), 9, 28, 9 + ARM, 28, bend)), holds = [];
    const P = { hw: st.w * HEAD, hh: st.h * HEAD, head: S(st.w * HEAD, st.h * HEAD, (b) => b.drawImage(o, 0, 0, hw, hh, 0, 0, st.w * HEAD, st.h * HEAD)), body: S(54, 68, (b) => { b.scale(1.08, 1.08); b.drawImage(f, 0, 132, 124, 68, 0, 39, 50, 24); b.drawImage(f, 0, 0, 124, 132, 0, 0, 50, 53); b.drawImage(o, hw + 4, 0, 124, 66, 0, 0, 50, 26.5); }),
      leg: S(54, 58, (b) => { b.save(); b.translate(16, 9); b.rotate(PI / 2); b.drawImage(o, 154, hh + 4, 92, 42, -8, -9.5, 42, 19); b.restore(); b.drawImage(f, 128, 0, 80, 48, 3, 32, 41, 25); }), arms: [arm(1)(BIG), arm(-1)(BIG)],
      /* extinguisher and both arms in one picture, for each of 40 directions and a few sizes */
      hold(a, q) { const two = M.rule.tubes === 2 ? 1 : 0, n = ((Math.round(a / TAU * DIRS) % DIRS) + DIRS) % DIRS, z = Math.max(4, Math.round(q * 6)), k = z / 6; return (holds[(z * DIRS + n) * 2 + two] ||= stamp(HOLD * k, HOLD * k, (b) => { b.scale(k, k); b.translate(HOLD / 2, HOLD / 2); paintHold(b, P, n / DIRS * TAU, two); })); } };
    return P;
  }));
}

/* ---------- match and rounds ---------- */
let bag = null;
function newMatch(o, idle) {
  const any = (no) => pick(Object.keys(CHAIRS).filter((k) => k !== no && k !== 'taht' && k !== 'koyun')), mine = CHAIRS[Mine.ball] ? Mine.ball : 'ofis';
  M = { ...o, idle, worn: [0, 0], sc: [0, 0], coins: 0, men: [], t: 0, wait: 0, over: 0, round: 0, run: [0, 0], big: Math.random() < .5 ? 1 : 0, rule: RULES[0], chairs: idle ? [any(), any()] : [mine, o.chair || any(mine)] };
  bag = Bag(RULES); FX.length = WORDS.length = 0; newRound(true); if (!idle) { warm(); SES.dudut(); } Ses.music(idle ? 'menu' : 'action');
}
/* paint every size of both players before the whistle, so that nothing has to be made in the middle of a crash */
function warm() { const lo = step32(BASE * near(-FULL.B)), hi = step32(BASE * near(FULL.B)); for (const p of M.men) { const P = p.pic(); for (let q = lo; q <= hi; q += 1 / 32) { for (const f of [0, 1]) { chairPic[p.chair](q, f); P.body(q, f); P.head(q, f); P.leg(q, f); } ringShadow(q); ringFull(q); } for (let z = Math.round(lo * 6); z <= Math.round(hi * 6); z++) for (let n = 0; n < DIRS; n++) P.hold(n / DIRS * TAU, z / 6); } }
function newRound(first) {
  const r = M.rule = first && !M.idle ? bag(M.rule0 || 'normal') : bag(M.force); M.round++; M.t = 0; M.wait = 0; M.tl = 0; M.side = 0; M.wind = 0; M.rail = null; M.robot = M.peng = M.bomb = null; M.gulls = []; JET.length = POOL.length = ROCKS.length = GAG.length = 0; CAM.z = CAM.to = 1;
  const g = r.g || 1; setRoof(g); M.roof = { A: FULL.A * g, B: FULL.B * g, hole: r.hole || 0, n: 0, g }; M.fallAt = r.rails ? 720 : 900; M.crack = 0; M.broke = -99;
  const X = Math.min(220, M.roof.A * .55), turn = rnd(.7, 1.5) * pick([-1, 1]), wc = [0, 1].map((k) => M.sc[1 - k] - M.sc[k] >= 3 && !M.idle);
  M.men = []; for (const k of [0, 1]) { const d = k ? -1 : 1; M.men.push(new Rider({ team: k, kim: M.teams[k].kim[0], kit: M.teams[k].kit, x: -d * X, y: 8, z: 330, a: k ? turn : PI - turn, sd: d * sgn(turn), kx: d, lock: 26, dmg: M.sc[1 - k], worn: M.worn[k], wc: wc[k], chair: wc[k] ? 'koyun' : M.chairs[k], headS: r.head || 1 })); }
  if (r.on) r.on(M); bgCv = HOME; freeLeans(); M.lean = null; paintBack(); Banner.show(r.ad, r.alt); if (!first) Snd.click();
  const later = (f, ms) => setTimeout(() => M && !M.over && screenNow === 'oyun' && f(), ms); if (!M.idle && Math.max(...M.sc) === GOAL - 1) later(() => say('MAÇ SAYISI!', null, 34, '#ff9d3c', 80, 2), 1300); else wc.forEach((v, k) => v && later(() => !M.men[k].fall && say('KOYUN CEZASI!', M.men[k], 28, '#fff', 80, 2), 700));
}
/* the picture behind everything: city, roof and what the round paints on it. Made once per round, and again when the roof breaks */
function paintBack() {
  const F = { ...M.roof }, r = M.rule, whole = F.g === 1 && !F.n && !F.hole, roof = (c) => { if (whole) c.drawImage(wholeRoof(), 0, 0, W, H); else paintRoof(c, F); if (r.back && !F.n) r.back(c); };
  M.slab = r.tilt ? cache(() => { const y = GEO.top - 8, p = stamp(W - 112, H + 30 - y, (c) => { c.translate(-56, -y); roof(c); }); p.top = y; return p; }) : null;
  background((c) => { c.drawImage(cityPic(), 0, 0, W, H); if (r.dark) { c.fillStyle = 'rgba(5,3,8,.86)'; c.fillRect(0, 0, W, H); roof(c); c.fillStyle = 'rgba(4,3,8,.8)'; c.fillRect(0, 0, W, H); } else if (!r.tilt) roof(c); else { const s = M.slab(), q = skew(M.lean || 0); c.save(); c.transform(1, q, 0, 1, 0, -CX * q); c.drawImage(s, 56, s.top, s.width / scale, s.height / scale); c.restore(); } if (F.crack) cracks(c, F); /* the score is part of the background, so faces are never hidden behind it */ if (!M.idle) Bar.draw(c, M.teams, M.sc); });
}
/* where the next pieces will break off */
const less = (F) => ({ ...F, A: Math.max(60, F.A - (F.A > 240 ? 78 : 46)), B: Math.max(46, F.B - (F.A > 240 ? 40 : 26)), n: F.n + 1 });
function cracks(c, F) { const q = less(F); c.save(); c.lineJoin = 'round'; roofPath(c, q); c.strokeStyle = 'rgba(30,12,8,.9)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,214,170,.5)'; c.lineWidth = 2; c.translate(0, 4); c.stroke(); c.restore(); }
/* somebody went over the edge */
function fell(p, hit) {
  const w = M.men[1 - p.team]; if (M.wait || M.over) { say('O DA DÜŞTÜ!', p, 34, '#ffd23e', 60, 3); return; }
  WORDS.length = 0; Banner.t = 999; M.sc[w.team]++; bgOld = true; M.run[w.team]++; M.run[p.team] = 0; M.wait = 118; w.joy = 1; const last = M.sc[w.team] >= GOAL; zoom(p, last ? 1.3 : 1.16, last ? 62 : 30); slow(hit ? (last ? 46 : 20) : last ? 36 : 14, hit ? .35 : .45); SES.dusus(); if (!M.idle) Ses.combo(M.run[w.team]);
  say(hit ? pick(['UÇTU!', 'GÜLE GÜLE!', 'HAVALANDI!']) : M.t - M.broke < 9 ? 'ÇATI GİTTİ!' : p.inHole ? 'DELİĞE GİRDİ!' : pick(['KENDİ DÜŞTÜ!', 'HOPPALA!', 'FREN YOKTU!']), null, 46, '#ffd23e', 60, 2);
  setTimeout(() => M && !w.fall && screenNow === 'oyun' && say(pick(['HA HA HA!', 'Hİ Hİ Hİ!', 'KOLAYDI!']), w, 26, '#fff', 40, 2), 1500); if (last) { M.over = 1; M.wait = 205; for (const at of [500, 1100, 1700]) setTimeout(() => M && M.over && !w.fall && bits(w.X, w.Y - 130, 30, [KITCOL[w.kit], '#ffd23e', '#fff', '#ff5d8f', '#4cd964'], 11, .16, 9, 95), at); if (!M.idle) SES.son(); } if (w.team === 0 && M.humans === 1) M.coins += hit ? 3 : 2; if (w.team === 0) { count('dusur'); if (hit) count('ucur'); }
}
function below(p) {
  const x = p.inHole ? CX : clamp(p.X, 105, W - 105), y = p.inHole ? sy(0) + 30 : p.behind ? sy(-M.roof.B) + 14 : H + 14, list = GAGS.filter((q) => q !== M.gag && !(q.back && (p.back || p.behind || p.inHole))), g = M.gag = pick(list); if (!M.idle && g.wear) M.worn[p.team] = g.k; SES.yere(); quake(p.behind ? 5 : 10); SES[g.ses](); const Y = Math.min(y, H - 20); if (g.k === 'kulah') bits(x, Y - 60, 16, ['#ffc4dd', '#fff6e8', '#ff9cc4'], 9, .3, 11, 60); else if (g.k === 'inek' || g.k === 'ordek') bits(x, Y - 40, 12, ['#fff', '#ffe9b0'], 8, .1, 9, 60);
  say(g.say, { X: x, Y: Y - 20, S: .95 }, 38, g.col, 60, 3); SES.sevinc(M.over ? 1.4 : .8);
  GAG.push({ g, x, y: g.back ? H - 14 : y, t: 0, clip: p.behind || p.inHole ? y : 0, k: p.behind ? .6 : 1 });
  // a trampoline: here comes the loser again, much too fast
  if (g.back) { p.gone = 0; p.landed = 0; p.back = 1; p.z = -(H - 30 - p.Y); p.vf = -20; p.gx = (CX - p.X) * .006; p.rv *= 2.4; p.gs = 1; p.fall = 40; p.behind = false; M.wait = Math.max(M.wait, 96); }
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; const r = M.rule; M.t++; const beat = Math.max(...M.sc) === GOAL - 1 ? 7 : 9; if (!M.idle && !M.over && M.t % beat === 0 && !Ses.state.music) SES.davul((M.t / beat) | 0);
  if (r.step) r.step(M); for (const p of M.men) p.step(M.over && !p.joy ? { d: 0, hit: 0, up: 0 } : BTN[p.team]); /* both over the edge in the same moment: the one who is further out loses */ const gone = M.men.filter((p) => p.out && !p.fall).sort((p, q) => q.out - p.out || Math.random() - .5); for (const p of gone) { p.out = 0; p.drop(p.hurt ? 1 : 0); } clash(); crumble();
  for (let i = JET.length; i--;) { const f = JET[i]; f.x += f.vx; f.y += f.vy; f.vx *= .93; f.vy *= .93; f.z = Math.max(4, f.z - .6 - f.t * .24); if (++f.t > f.m) { JET[i] = JET[JET.length - 1]; JET.pop(); } }
  for (let i = POOL.length; i--;) if (++POOL[i].t > 220 || edge(POOL[i].x, POOL[i].y) > 0) POOL.splice(i, 1);
  for (let i = ROCKS.length; i--;) { const q = ROCKS[i]; q.vy += .5; q.x += q.vx; q.y += q.vy; q.a += q.va; if (q.y > H + 60) ROCKS.splice(i, 1); }
  for (let i = GAG.length; i--;) if (++GAG[i].t > 84) GAG.splice(i, 1); if (CAM.t && !--CAM.t) CAM.to = 1;
  if (M.wait && --M.wait === 0) { if (M.over) { if (M.idle) return Def.idle(); Ses.music('menu'); return matchOver(M.sc, M.coins); } newRound(); }
}
/* chairs crash: speed times weight decides who flies */
function clash() {
  const [a, b] = M.men; if (a.fall || b.fall || a.lock || b.lock || Math.abs(a.z - b.z) > 46) return; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, R = a.r + b.r; if (d > R) return;
  const nx = dx / d, ny = dy / d, va = a.vx * nx + a.vy * ny, vb = -(b.vx * nx + b.vy * ny), rel = va + vb, o = (R - d) / 2; if (!a.tee) { a.x -= nx * o; a.y -= ny * o; } if (!b.tee) { b.x += nx * o; b.y += ny * o; } if (rel <= .2) return;
  const bounce = M.rule.bounce || 1, pa = Math.max(0, va) * a.m, pb = Math.max(0, vb) * b.m, win = pa === pb ? pick([a, b]) : pa > pb ? a : b, lose = win === a ? b : a, k = win === a ? 1 : -1, q = Math.abs(pa - pb) / (pa + pb + .01), X = (a.X + b.X) / 2, Y = (a.Y + b.Y) / 2 - 55, at = { X, Y: Y + 55, S: 1.1 };
  // take the crash speed out of both, then give it back mostly to the loser
  a.vx -= nx * va; a.vy -= ny * va; b.vx += nx * vb; b.vy += ny * vb; const L = Math.min(10.5, (rel * (.42 + .42 * q) + 1.1) * bounce * clamp((win.m / lose.m) ** .7, .6, 1.7)), G = Math.min(9, (rel * (.42 * (1 - q) + .06) + 1.1 * (1 - q)) * bounce * clamp((lose.m / win.m) ** .7, .5, 1.6)); lose.vx = lose.vx * .6 + nx * k * L; lose.vy = lose.vy * .6 + ny * k * L; win.vx = win.vx * .6 - nx * k * G; win.vy = win.vy * .6 - ny * k * G;
  let passed = 0; if (M.bomb && !M.bomb.cd && M.men[M.bomb.own] && rel > .6) { M.bomb.own ^= 1; M.bomb.cd = 35; passed = 1; say('AL SENİN!', M.men[M.bomb.own], 32, '#ffd23e', 44, 2); SES.zip(); }
  if (rel < 1.6) return; lose.hurt = 40 + rel * 6; if (rel > 3) win.hurt = q < .35 ? 30 + rel * 5 : 8; lose.stun = Math.max(lose.stun, Math.min(34, 7 + rel * 2.2)); win.stun = Math.max(win.stun, Math.min(34, (7 + rel * 2.2) * (1 - q))); lose.sw = .1 + rel * .035; win.sw = .08 + rel * .02; lose.sq = -.12 - rel * .025; lose.vha += k * nx * rel * .05; win.vsq += .05; if (lose.tee) lose.tip(); if (win.tee) win.tip();
  if (rel > 7.2) { SES.dev(); freeze(7); quake(17); slow(16, .4); zoom(lose, 1.2, 16); lose.wow = 34; ring(X, Y, 170, '#ffd23e'); ring(X, Y, 90, '#fff'); sparks(X, Y, 14, '#ffe08a', 13); Banner.t = Math.max(Banner.t, 84); say(pick(['GÜÜÜM!', 'KATLADI!', 'ŞAAAK!']), at, 58, '#ffd23e', 50, 2); if (win.team === 0) { count('vurus'); if (M.humans === 1) M.coins++; } }
  else if (rel > 3.6) { Banner.t = Math.max(Banner.t, 84); SES.guum(); freeze(4); quake(8); ring(X, Y, 90, '#fff'); sparks(X, Y, 9); if (!passed) say(pick(['GÜM!', 'ÇAT!', 'BAM!']), at, 40, '#ff9d3c', 36); if (win.team === 0) count('vurus'); }
  else { SES.tak(); quake(3); sparks(X, Y, 5); }
}
/* nobody can wait for ever: the roof breaks off from the outside */
function crumble() {
  const F = M.roof; if (M.wait || M.t < M.fallAt - 80) return; if (M.t === M.fallAt - 80) { SES.catla(); quake(6); say(F.n ? 'DAHA DA ÇÖKÜYOR!' : 'ÇATI ÇÖKÜYOR!', null, F.n ? 32 : 42, '#ff8a6a', 66, 2); F.crack = 1; paintBack(); }
  if (M.t % 6 === 0) shake = Math.max(shake, 2.2); if (M.t < M.fallAt) return;
  const o = { ...F }, q = less(F); Object.assign(F, q, { crack: 0, hole: F.hole ? Math.max(40, F.hole - 12) : 0 }); M.broke = M.t; SES.cokus(); quake(15); paintBack(); for (let i = 0; i < 22; i++) { const a = i * TAU / 22 + rnd(-.1, .1), [x, y] = rim(o, a, -34); ROCKS.push({ x: sx(x, y), y: sy(y), vx: Math.cos(a) * rnd(.3, 2), vy: rnd(-3, 0), a: rnd(0, 6), va: rnd(-.12, .12), s: rnd(.7, 1.35), p: i % chunk.length, back: Math.sin(a) < -.5 }); if (i % 3 === 0) puff(sx(x, y), sy(y), 3); } M.fallAt = M.t + (F.n > 3 ? 100 : 150);
}

/* ---------- computer player ---------- */
const AI = [{}, {}];
robot = (team, was) => {
  if (!M || !M.men[team]) return 0; const p = M.men[team], q = M.men[1 - team], s = AI[team], L = M.idle ? .75 : team && M.humans === 1 && asleep() ? Math.max(.7, M.level) : .03 + .97 * (M.lv ? M.lv[team] : M.level), r = M.rule; if (p.fall || p.stun || p.lock) { s.hold = 0; return 0; } if (s.r !== M.round) { s.r = M.round; s.err = rnd(-1, 1) * (.05 + (1 - L) * .9); s.see = 0; s.hold = 0; s.pause = rnd(0, 12) + (1 - L) * rnd(10, 80); }
  if (s.pause > 0 && !p.tee) { s.pause--; return 0; } const f = p.f, c = Math.cos(f), n = Math.sin(f);
  if (p.tee) { const inw = -(c * p.nx + n * p.ny); if (was) return 1; s.see++; return s.see > 6 + (1 - L) * 16 && inw > (L > .5 ? .62 : .45) && Math.random() < .03 + L * .6 ? 1 : 0; }
  const v = hyp(p.vx, p.vy), hz = r.fr ? 42 : 27, wind = (M.wind || 0) * 14 + (M.tl || 0) * 22, ex = p.x + p.vx * hz + wind, ey = p.y + p.vy * hz; edge(ex, ey); const risk = ED.d > -18 - L * 14, nx = ED.nx, ny = ED.ny; edge(p.x, p.y); const near = ED.d; s.see = risk ? s.see + 1 : 0; const danger = s.see > (1 - L) * 12;
  if (was) { s.hold++; const out = c * nx + n * ny, dx = q.x - p.x, dy = q.y - p.y; if (danger && out > .15) { s.fix = 1; return 0; } if (!r.endless && p.tank < .03) return 0; if (s.mode === 'kac') return s.hold < s.max ? 1 : 0; if ((c * dx + n * dy) < 0) return 0; return s.hold < s.max ? 1 : 0; }
  if (s.hold) { s.hold = 0; s.err = rnd(-1, 1) * (.05 + (1 - L) * .9); s.pause = (1 - L) ** 1.6 * rnd(10, 120); }
  if (danger && (v > 1 || near > -30)) { const vx = v > .5 ? p.vx / v : 0, vy = v > .5 ? p.vy / v : 0, wx = -nx - vx, wy = -ny - vy, w = hyp(wx, wy) || 1; if ((c * wx + n * wy) / w > .72 - near * 0 && p.tank > .15) { s.mode = 'kac'; s.max = clamp(v * 2.6, 5, 24); return 1; } if (near > -90) return 0; }
  let D = hyp(q.x - p.x, q.y - p.y), T = clamp(D / 8, 6, 40), tx = q.fall ? 0 : q.x + (q.vx - p.vx * .5) * T * L, ty = q.fall ? 0 : q.y + (q.vy - p.vy * .5) * T * L, round = 0;
  // a hole on the way: go round it
  if (M.roof.hole && L > .2) { const R = M.roof.hole + 34, dx = tx - p.x, dy = ty - p.y, k = clamp(-(p.x * dx + p.y * dy) / (dx * dx + dy * dy || 1), 0, 1), hx = p.x + dx * k, hy = p.y + dy * k; if (hyp(hx, hy) < R) { round = 1; tx = p.x * .15; ty = (hy || s.err || 1) < 0 ? -R - 26 : R + 26; D = hyp(tx - p.x, ty - p.y); if (D < 70) { tx = q.x; ty = ty * 1.1; } } } const want = Math.atan2(ty - p.y, tx - p.x) + s.err, off = Math.abs(diff(f, want)), wide = (.07 + clamp(26 / D, 0, .3)) * (1 - .6 * L);
  if (M.bomb && M.bomb.own !== team && L > .4 && D < 230) { if (off > 2 && p.tank > .5 && near < -110) { s.mode = 'kac'; s.max = 14; return 1; } }
  // somebody comes flying: slip out of the way
  const close = D < 230 ? ((p.x - q.x) * q.vx + (p.y - q.y) * q.vy) / D : 0; if (L > .45 && close > 4.2 && Math.abs(Math.sin(diff(f, Math.atan2(q.vy, q.vx)))) > .8 && p.tank > .35 && Math.random() < L * .22) { edge(p.x + c * 130, p.y + n * 130); if (ED.d < -10) { s.mode = 'kac'; s.max = 10; return 1; } }
  if (off > 1) s.skip = Math.random() < (1 - L) * .45 ? 1 : 0; if (L < .3 && p.tank > .5 && Math.random() < (.3 - L) * .075) { s.mode = 'kac'; s.max = rnd(10, 26); return 1; } if (s.skip) return 0;
  if (q.fall && near < -60) return 0; if (off < wide && p.tank > (D < 170 ? .4 : .62)) { s.mode = 'vur'; if (round) { s.max = 5; return 1; } edge(q.x, q.y); const roomy = ED.d < -120 ? 1 : .7; s.max = L < .3 ? rnd(6, 30) : (12 + D * .085) * roomy * rnd(.85, 1.15); return 1; }
  return 0;
};


/* ---------- drawing ---------- */
/* the extinguisher in both arms. It turns with the chair, seen from the side, from the front and from behind. (0, 0) is the chest */
const HOLD = 124;
function paintHold(c, P, a, two) {
  const co = Math.cos(a), si = Math.sin(a), t = Math.atan2(si * K, co), q = Math.max(.72, hyp(co, si * .8)), fl = sgn(co) * clamp(Math.abs(co) * 1.7, .55, 1), T = tupPic();
  for (let i = two ? 0 : 1; i < 2; i++) { const o = two ? (i ? 9 : -9) : 0; c.save(); c.translate(co * 12 - o * .8, si * 8 + o); c.rotate(t); c.scale(q, fl); c.drawImage(T, -TUP.x, -TUP.y, T.w, T.h); c.restore(); }
  const x = co * 12, y = si * 8, d = sgn(co); arm(c, P, -15, -16, x - co * 6, y + 26 - Math.abs(si) * 12, d > 0 ? 0 : 1); arm(c, P, 15, -16, x + co * 16, y + si * 12 + 2, d > 0 ? 0 : 1);
}
function arm(c, P, x, y, hx, hy, bend) { const L = hyp(hx - x, hy - y), k = clamp(L / ARM, .62, 1.3); c.save(); c.translate(x, y); c.rotate(Math.atan2(hy - y, hx - x)); c.scale(k, k); c.drawImage(P.arms[bend], -9, -28, 70, 56); c.restore(); }
const waving = (c, P) => { const w = Loop.tick * .55; arm(c, P, -15, -68 + LIFT, -40 + Math.sin(w) * 10, -100 + LIFT + Math.cos(w) * 12, 0); arm(c, P, 15, -68 + LIFT, 40 + Math.sin(w + 2) * 10, -100 + LIFT + Math.cos(w + 2) * 12, 1); };
/* a picture made for size q, at (x, y) in the rider's own units, on whole screen dots */
const im = (c, p, x, y, q) => c.drawImage(p, dot(x * q) / q, dot(y * q) / q, p.width / scale / q, p.height / scale / q);
function drawRider(c, p) {
  const P = p.pic(), kx = Math.abs(p.kx) < .55 ? .55 * sgn(p.kx) : p.kx, d = kx < 0 ? -1 : 1, flat = Math.abs(kx) > .93, back = Math.sin(p.a) < -.3, panic = p.tee || p.fall || (p.joy && !p.on), q = step32(p.S), s = q * p.gs, C = CHAIRS[p.chair], jump = p.z * near(p.y) + (p.hopT ? Math.sin(p.hopT / 12 * PI) * 9 : 0) + (p.joy && !p.fall ? Math.abs(Math.sin(Loop.tick * .17)) * 14 * s : 0); c.save(); c.translate(dot(p.X + (p.tee ? Math.sin(Loop.tick * .7) * 2 : 0)), dot(p.Y - jump)); c.scale(s, s); if (p.rot) { c.translate(0, -80); c.rotate(p.rot); c.translate(0, 80); }
  const lean = p.tilt * .8, bend = !p.tee && !p.fall && Math.abs(lean) > .13; if ((p.tee || p.fall) && lean) c.rotate(lean); if (M.rule.hop && !p.fall) { const h = 26 + Math.min(p.z / p.s, 90); c.drawImage(springPic(), -20, -h - 6, 40, h + 10); c.translate(0, -24); }
  const hold = () => { const T = P.hold(p.a, q), k = p.on && p.tank > 0 ? rnd(-1.8, 1.8) : 0; im(c, T, -T.w / 2 / q + k, -52 + LIFT - T.h / 2 / q, q); };
  /* wide pictures: exact ones when the chair faces left or right, squeezed ones while it turns */
  const part = (f, x, y) => { if (flat) { const g = f(q, d < 0); im(c, g, d < 0 ? -x - g.w : x, y, q); } else { const g = f(q); c.save(); c.scale(kx, 1); c.drawImage(g, x, y, g.w, g.h); c.restore(); } };
  if (back) hold(); const f = chairPic[p.chair]; { const g = f(q, flat && d < 0); part(f, -g.w / 2 + (C.dx || 0), 5 + (C.low || 0) - g.h); } /* a small lean only moves the head, a big one the whole kid */ if (bend) { c.translate(0, -58); c.rotate(lean); c.translate(0, 58); }
  const leg = P.leg(q, d < 0); for (let i = 0; i < 2; i++) { const f = p.feet[i], hx = i ? 10 : -10, a = clamp(Math.atan2(hx - f.x, f.y + 66), -1.5, 1.5), y = clamp((f.y + 26) * .35, -6, 4) - 9; if (Math.abs(a) < .05) im(c, leg, hx + (d < 0 ? 16 - 54 : -16), y - 62, q); else { c.save(); c.translate(hx, -62); c.rotate(a); c.drawImage(leg, d < 0 ? 16 - 54 : -16, y, 54, 58); c.restore(); } }
  part(P.body, -27, -120);
  // the head is the star: it stretches, wobbles and collects lumps
  const hs = p.headS * (M.rule.head ? 1 + Math.sin(Loop.tick * .09 + p.team) * .03 : 1), w = P.hw * hs, h = P.hh * hs, wow = p.wow ? p.wow-- : 0, sq = p.sq + (p.on && p.tank > 0 ? Math.sin(Loop.tick * 1.3) * .035 + .04 : 0) + (wow ? Math.sin(wow * .9) * .22 * wow / 34 : 0); if (panic) { if (!back) { c.save(); c.translate(0, 14); const T = tupPic(); c.rotate(.5); c.drawImage(T, -TUP.x, -52 + LIFT, T.w, T.h); c.restore(); } waving(c, P); } else if (!back) hold();
  const ha = p.ha + (bend || p.tee || p.fall ? 0 : lean), still = flat && Math.abs(ha) < .05 && Math.abs(sq) < .025 && !wow && hs === 1; c.save(); c.translate(bend || p.tee || p.fall ? 0 : dot(lean * 50 * q) / q, dot((-73 + LIFT) * q) / q); if (!still) { c.rotate(ha); c.scale((kx / Math.max(.6, Math.abs(kx))) * Math.min(1, Math.abs(kx) + .25) * (1 - sq), 1 + sq); if (wow) c.transform(1, 0, Math.sin(wow) * .25, 1, 0, 0); }
  const m = still && d < 0 ? -1 : 1, n = p.dmg, extra = (n > 0 || p.worn || p.foam || p.tee || p.fall), over = (f) => { if (m < 0) { c.save(); c.scale(-1, 1); f(); c.restore(); } else f(); }; if (n > 0 && (!p.worn || n > 2)) over(() => { if (!p.worn) c.drawImage(lumpPic(), -4, -h * 1.05, 30, 28); if (n > 2) c.drawImage(lumpPic(), -w * .44, -h * .98, 30, 28); });
  if (still) im(c, P.head(q, d < 0), -w / 2, -h * .93, q); else c.drawImage(P.head(q), -w / 2, -h * .93, w, h); if (extra) over(() => { face(c, p, w, h); if (p.worn) wear(c, p, w, h); }); c.restore();
  const top = -h * .93 - 73 + LIFT; if (p.stun > 8 && !p.fall) for (let i = 0; i < 4; i++) { const a = Loop.tick * .2 + i * TAU / 4; c.drawImage(starPic(), Math.cos(a) * 42 - 11, top - 12 + Math.sin(a) * 9, 22, 22); }
  if (M.rule.top) M.rule.top(M, c, p, top - (p.worn ? 26 : 4)); c.restore();
}
function face(c, p, w, h) {
  const n = p.dmg; if (n > 1) { c.save(); c.translate(w * .1, -h * .74); c.rotate(-.35); c.drawImage(plasterPic(), -17, -8, 34, 16); c.restore(); } if (n > 3) { c.save(); c.translate(-w * .16, -h * .2); c.rotate(.5); c.drawImage(plasterPic(), -17, -8, 34, 16); c.restore(); }
  if (p.foam) { const k = Math.min(1, p.foam / 14); c.drawImage(beardPic(), w * .06 - 42 * k, -h * .2 - 35 * k, 84 * k, 70 * k); }
  if (p.tee || p.fall) for (const s of [-1, 1]) { const t = (Loop.tick * .07 + (s > 0 ? .5 : 0)) % 1; c.globalAlpha = 1 - t; c.drawImage(tearPic(), w * .1 + s * w * .34 - 7, -h * .6 - t * 34, 14, 20); c.globalAlpha = 1; }
}
/* a souvenir from below on the head */
function wear(c, p, w, h) {
  const t = Loop.tick, k = p.worn, q = wearPics[k](), top = -h * .93; if (k === 'simit') { for (let i = 0; i < 3; i++) c.drawImage(q, -q.w / 2 + Math.sin(t * .06 + i) * 2 * i - p.ha * 12 * i, top - 12 - i * 11, q.w, q.w * .62); return; }
  c.save(); c.translate(0, top + { kedi: 14, ordek: 12, peruk: 30, fes: 12, terlik: 10, kulah: 14 }[k]); c.rotate((k === 'kedi' || k === 'ordek' ? Math.sin(t * .08) * .06 : 0) - p.ha * .4 + (k === 'kulah' ? .16 : k === 'fes' ? -.12 : 0)); if (p.stun || p.on) c.translate(0, -Math.abs(Math.sin(t * .8)) * 5); c.drawImage(q, -q.w / 2, -q.h, q.w, q.h); c.restore();
}
/* under the players: shadow, gauge and the arrow that says where you will fly */
const ringOf = (paint) => sized(112, 112 * K, paint), ringLine = (c, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(56, 56 * K, 49, 49 * K, 0, 0, TAU); c.stroke(); };
const ringShadow = ringOf((c) => { oval(c, 'rgba(0,0,0,.34)', 56, 56 * K, 44, 26); ringLine(c, 'rgba(25,12,6,.42)', 7); }), ringFull = ringOf((c) => { oval(c, 'rgba(0,0,0,.34)', 56, 56 * K, 44, 26); ringLine(c, 'rgba(25,12,6,.42)', 7); ringLine(c, '#fff', 4.6); });
function drawFloor(c, p) {
  if (p.fall) return; const X = p.X, Y = p.Y, s = step32(p.S); if (p.lock || p.z > 4) shadowAt(c, X, Y, 46 * s * clamp(1 - p.z / 260, .3, 1), .32); if (p.lock) return;
  const t = M.rule.endless ? 1 : p.tank, R = 49 * s, a = 112 * s; blit(c, (t > .97 ? ringFull : ringShadow)(s), X - a / 2, Y - a * K / 2); if (t <= .97 && t > .02) { c.lineWidth = 6; c.lineCap = 'butt'; c.strokeStyle = KITCOL[p.kit]; c.beginPath(); c.ellipse(X, Y, R, R * K, 0, -PI / 2, -PI / 2 + TAU * t); c.stroke(); }
  if (p.stun > 4 || p.foam > 20) return; const k = (.8 + t * .4) * s, o = R + 4 + (p.on ? 10 : Math.sin(Loop.tick * .15) * 3); c.save(); c.translate(X, Y); c.scale(1, K); c.rotate(p.f); c.drawImage(arrowPic[p.kit](), o, -25 * k, 76 * k, 50 * k); c.restore();
}
function drawGag(c, q) {
  const { g } = q, t = q.t, p = gagPics[g.k](), k = Math.sin(Math.min(1, t / (g.slow ? 84 : 66)) * PI); if (g.back) { const z = t < 8 ? t / 8 : t > 60 ? Math.max(0, (76 - t) / 16) : 1, w = Math.exp(-t * .09) * Math.sin(t * .9) * .25; c.drawImage(p, q.x - p.w / 2, q.y - p.h * z * (1 - w), p.w, p.h * (1 - w)); return; } c.save(); if (q.clip) { c.beginPath(); c.rect(-60, -200, W + 120, q.clip + 200); c.clip(); }
  if (g.many) for (let i = 0; i < g.many; i++) { const a = i - (g.many - 1) / 2, kk = Math.sin(clamp((t - i * 3) / 60, 0, 1) * PI); put(c, p, q.x + a * 38 * (.4 + t / 60), q.y + 30 - (g.up + (i % 2) * 40) * kk * q.k, t * .08 * (a || 1), q.k); }
  else put(c, p, q.x + (g.slow ? Math.sin(t * .1) * 20 : 0), q.y + 40 - g.up * k * q.k, g.spin ? Math.sin(t * .13) * .8 : Math.sin(t * .09) * .35, q.k); c.restore();
}
function draw(c) {
  if (!M || !M.men.length) return; const r = M.rule; CAM.z += (CAM.to - CAM.z) * (CAM.to > CAM.z ? .3 : .14); const zed = CAM.z > 1.012 && cap > .75; c.save(); /* shake by whole dots, that is quicker */ if (shake > .4) { const t = c.getTransform(); c.setTransform(scale, 0, 0, scale, Math.round(t.e), Math.round(t.f)); }
  if (zed) { c.translate(CAM.x, CAM.y); c.scale(CAM.z, CAM.z); c.translate(-CAM.x, -CAM.y); c.imageSmoothingEnabled = false; c.drawImage(bgCv, 0, 0, W, H); c.imageSmoothingEnabled = true; }
  if (r.tilt) { const q = skew(M.lean || 0); c.transform(1, q, 0, 1, 0, -CX * q); }
  // those who fell off the far side are hidden by the roof
  const yb = sy(-M.roof.B) + 2, far = M.men.filter((p) => p.fall && p.behind && !p.gone && p.fall >= p.hang); if (far.length) { c.save(); c.beginPath(); c.rect(-80, -200, W + 160, yb + 200); c.clip(); for (const p of far) drawRider(c, p); c.restore(); }
  for (const q of ROCKS) if (q.back && q.y < yb + 20) rock(c, q); if (r.dark) torches(c);
  for (const f of POOL) { const p = poolPic[f.k](); c.globalAlpha = Math.min(1, (220 - f.t) / 50, .3 + f.t / 10); blit(c, p, sx(f.x, f.y) - p.w / 2, sy(f.y) - p.h / 2); } c.globalAlpha = 1;
  if (M.roof.crack && !M.wait && M.t % 14 < 9) { roofPath(c, less(M.roof), 0, 1, 64); c.strokeStyle = '#ff3b22'; c.lineWidth = 5; c.stroke(); }
  if (r.floor) r.floor(M, c); for (const p of M.men) drawFloor(c, p);
  const list = M.men.filter((p) => !(p.gone || (p.fall && (p.fall >= p.hang || p.inHole)))).map((p) => [p.y, 0, p]); if (r.items) for (const b of r.items(M)) list.push([b.y, 1, b]); list.sort((a, b) => a[0] - b[0]); foam(c, 0); for (const [, k, p] of list) k ? r.one(c, p) : drawRider(c, p); foam(c, 1);
  for (const p of M.men) if (p.fall && !p.gone && (p.inHole || (p.fall >= p.hang && !p.behind))) { if (p.inHole) { const R = M.roof.hole, y = sy(0); c.save(); c.beginPath(); c.rect(-50, -100, W + 100, y + 100); c.ellipse(CX, y, R * .8, (sy(R) - sy(-R)) / 2, 0, 0, PI); c.clip(); drawRider(c, p); c.restore(); } else drawRider(c, p); }
  if (r.draw) r.draw(M, c); for (const q of ROCKS) if (!q.back) rock(c, q); for (const q of GAG) drawGag(c, q); drawFx(c); c.restore();
  if (!M.idle) { const end = M.round === 1 ? 260 : 150; if (M.t < end && !M.wait) { c.globalAlpha = Math.min(1, (end - M.t) / 30); for (const p of M.men) if (!p.fall && !p.lock && p.team < M.humans) blit(c, keyPic[p.team](), p.X + (p.team ? 44 : -90) * p.S, p.Y + 14 * p.S); c.globalAlpha = 1; } Banner.draw(c, 462); }
}
const keyPic = ['W', '↑'].map((k) => cache(() => stamp(46, 46, (c) => { gBox(c, 2, 2, 42, 42, 10, '#fff4e2'); text(c, k, 23, 25, 25, '#4a2413', 'center', null); })));
function rock(c, q) { put(c, chunk[q.p](), q.x, q.y, q.a, q.s); }
/* foam: ready-made sizes on whole dots, nothing is scaled */
function foam(c, top) { for (const f of JET) { if ((f.vy > 0 ? 1 : 0) !== top) continue; const k = f.t / f.m, q = near(f.y), s = (14 + k * 42) * f.s * q; let i = 0; while (i < PUFF.length - 1 && PUFF[i + 1] < s + 4) i++; c.globalAlpha = k > .6 ? (1 - k) / .4 : 1; const z = PUFF[i] / 2; blit(c, puffPic[i](), sx(f.x, f.y) - z, sy(f.y) - f.z * q - z); } c.globalAlpha = 1; }
/* lights out: the roof lies there almost black, and a lamp under each player makes it bright again. One picture with a blend mode, quicker than cutting out a hole */
const lampPic = cache(() => stamp(330, 220, (c) => { c.translate(165, 110); c.scale(1, .66); const g = c.createRadialGradient(0, 0, 40, 0, 0, 164); g.addColorStop(0, 'rgb(212,205,196)'); g.addColorStop(.6, 'rgb(196,186,176)'); g.addColorStop(.82, 'rgb(110,102,96)'); g.addColorStop(1, 'rgb(0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 164, 0, TAU); c.fill(); }));
function torches(c) { c.globalCompositeOperation = 'color-dodge'; for (const p of M.men) if (!p.fall) { const k = p.lock ? 0 : 42; blit(c, lampPic(), p.X + Math.cos(p.f) * k - 165, p.Y + Math.sin(p.f) * k * .66 - 110); } c.globalCompositeOperation = 'source-over'; }
/* the leaning roof belongs to the background, one ready picture for each of 41 positions, so it costs nothing while playing.
   Where the picture is sharp the PC is quick and the memory is better saved: there one canvas is painted again and again */
const LEANS = new Map(), SPARE = [], HOME = bgCv, skew = (v) => Math.tan(v / 20 * LEAN);
const freeLeans = () => { SPARE.push(...LEANS.values()); LEANS.clear(); };
function leanRoof() {
  const n = Math.round(M.tl * 20); if (bgOld || bgPaint.no !== sizeNo) { freeLeans(); bgPaint.no = sizeNo; } else if (n === M.lean) return; M.lean = n; const keep = cap <= .75; let k = keep && LEANS.get(n);
  if (!k) { k = keep ? SPARE.pop() || document.createElement('canvas') : HOME; if (k.width !== cv.width || k.height !== cv.height) { k.width = cv.width; k.height = cv.height; } const b = k.getContext('2d', { alpha: false }); b.setTransform(scale, 0, 0, scale, 0, 0); bgPaint(b); if (keep) LEANS.set(n, k); } bgCv = k; bgOld = false;
}
/* ---------- soft particles: snow, splinters and dust are small round dots, painted once per colour and used again ---------- */
{ const DOT = new Map();
  const dot = (col, soft) => { const key = soft + col; let p = DOT.get(key); if (p) return p; if (DOT.size > 90) DOT.clear(); const z = soft ? 28 : 16; p = document.createElement('canvas'); p.width = p.height = z; const c = p.getContext('2d'), r = z / 2; c.fillStyle = col; c.beginPath(); c.arc(r, r, r, 0, TAU); c.fill(); c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, '#000'); g.addColorStop(soft ? .35 : .62, soft ? 'rgba(0,0,0,.8)' : '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, z, z); DOT.set(key, p); return p; };
  drawFx = function (c) {
    for (const p of FX) { const k = p.t / p.m;
      if (p.k === 0) { const r = p.s * (.6 + k) * 1.15; c.globalAlpha = 1 - k; c.drawImage(dot(p.c, 1), p.x - r, p.y - r, r * 2, r * 2); }
      else if (p.k === 1) { c.globalAlpha = 1 - k; c.strokeStyle = p.c; c.lineWidth = p.s; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2); c.stroke(); }
      else if (p.k === 2) { const w = p.s * (.55 + .45 * Math.abs(Math.cos(p.a))) + 1, h = p.s + 1; c.globalAlpha = k > .75 ? (1 - k) * 4 : 1; c.drawImage(dot(p.c, 0), p.x - w / 2, p.y - h / 2, w, h); }
      else if (p.k === 3) { const r = p.s * (1 - k * .8) * 1.2; c.globalAlpha = .9 * (1 - k); c.drawImage(dot(k < .3 ? '#fff0a0' : k < .6 ? '#ffb02e' : '#ff5a1f', 1), p.x - r, p.y - r, r * 2, r * 2); }
      else { c.globalAlpha = 1 - k; c.strokeStyle = p.c; c.lineWidth = 7 * (1 - k) + 1; c.beginPath(); c.arc(p.x, p.y, p.s * (.25 + .75 * Math.sqrt(k)), 0, TAU); c.stroke(); } }
    for (const w of WORDS) { const k = w.t < 7 ? .5 + w.t / 10 + (w.t < 5 ? .15 : 0) : 1, o = w.t > w.m - 10 ? (w.m - w.t) / 10 : 1; c.globalAlpha = o; if (k === 1) blit(c, w.img, w.x - w.img.w / 2, w.y - w.t * .35 - w.img.h / 2); else c.drawImage(w.img, w.x - w.img.w * k / 2, w.y - w.t * .35 - w.img.h * k / 2, w.img.w * k, w.img.h * k); }
    c.globalAlpha = 1;
  };
}

/* ---------- a finished match counts once: the old match keeps moving behind the menu until the next one is there ---------- */
{ const m = matchOver, s = soloOver; matchOver = (...a) => { if (screenNow === 'oyun') m(...a); }; soloOver = (...a) => { if (screenNow === 'oyun') s(...a); }; }

{ const p = paint; paint = () => { if (M && M.rule.tilt && M.slab) leanRoof(); p(); }; }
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
    rivals: [R('tosun', 'kirmizi', 'ofis', .05, 'Yavaş ama ağır'), R('panik', 'mavi', 'kirmizi', .15, 'Hep panik yapar'), R('bilgin', 'yesil', 'tahta', .25, 'Hesaplı oynar', 'minik'), R('limon', 'mor', 'pembe', .34, 'Minicik ama deli'), R('koca', 'siyah', 'siyah', .43, 'Çarparsa uçarsın'), R('elif', 'pembe', 'pembe', .52, 'Gaza basar'), R('portakal', 'yesil', 'ordek', .6, 'İçi suyla dolu', 'islak'), R('kirpi', 'mor', 'kirmizi', .68, 'Dikkat, batar'), R('tarik', 'mavi', 'siyah', .76, 'Çok hızlı'), R('kaleci', 'yesil', 'tahta', .84, 'Zor düşer', 'delik'), R('yilan', 'turkuaz', 'koyun', .92, 'Koyunla geldi'), R('tahta', 'altin', 'taht', 1, 'Son patron')],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load([...k.slice(0, 2).map((n) => 'o-' + n), 'f-turuncu', 'f-turkuaz']).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .75, teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); humans = 0; } }); },
    start(o) { humans = DEMO ? 0 : o.humans; o.rule0 = o.rule; if (o.mode === 'turnuva') o.chair = Def.rivals[next.i].chair; newMatch(o, false); }
  });
}
load(RESIM).then(boot);

