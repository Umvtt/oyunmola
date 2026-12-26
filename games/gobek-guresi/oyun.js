/* Göbek Güreşi. Two kids with giant bellies on a copper tray that tips on one leg, over a pool of syrup.
   One button. They walk at each other by themselves. Hold: the belly blows up (a wall that throws attackers back). Let go: fly at the rival.
   Tap: hop, on the rival's head if you can. Hold too long: it goes off like a let-go balloon. */
const GOAL = 5, MAXA = .29, G0 = .5;
let M = null;

/* the same words come again and again: paint each one once */
{ const paintText = textStamp, made = new Map(); let no = -1; textStamp = (s, size, col, edge) => { if (no !== sizeNo || made.size > 90) { made.clear(); no = sizeNo; } const k = s + size + col + edge; if (!made.has(k)) made.set(k, paintText(s, size, col, edge)); return made.get(k); }; }

/* two words never sit on top of each other: the new one moves up, or down near the top */
{ const say = word; word = (s, x, y, size, col, life) => { say(s, x, y, size, col, life); const n = WORDS[WORDS.length - 1]; for (let k = 0; k < 4; k++) { const o = WORDS.find((w) => w !== n && w.t < w.m - 8 && Math.abs(w.x - n.x) < (w.img.w + n.img.w) * .42 && Math.abs(w.y - w.t * .35 - n.y) < (w.img.h + n.img.h) * .33); if (!o) break; n.y += (n.y < 150 ? 1 : -1) * (o.img.h + n.img.h) * .36; } }; }

/* ---------- all sounds of the game in one place. Ses = the shared sound pack, the rest is made here ---------- */
const Efe = {
  zipla() { Ses.jump(.8, .85); }, in(v) { Snd.land(Math.min(1, v)); }, firla(q) { Snd.throw(); if (q > .8) Ses.jump(.7, .6); Snd.tone(150 + q * 120, 60, .22, 'triangle', .16); },
  boing(v = 1) { v = Math.min(1.2, v); Ses.bounce(.35 + v * .8, 1.25 - v * .45); Snd.tone(420, 150, .2, 'sine', .12 * v, .17); Snd.tone(260, 130, .2, 'sine', .08 * v, .36); },
  gum() { Ses.slam(1); Snd.tone(95, 28, .55, 'sine', .4); }, vur(v) { Ses.hit(v); },
  kontra() { Ses.bounce(1, 1.5); Snd.tone(300, 900, .12, 'square', .06); },
  gicir(q) { Snd.tone(330 + q * 620 + rnd(-20, 20), 300 + q * 760, .05, 'sawtooth', .02 + q * .025); },
  zort(d = 1) { for (let i = 0; i < d * 13; i++) Snd.tone(rnd(95, 150) * (1 + i * .025), rnd(60, 90) * (1 + i * .02), .085, 'sawtooth', .13 * (1 - i / (d * 15)), i * .068); Snd.noise(d * .9, .14, 700, 1500, 'bandpass', 2); },
  pat() { Ses.pop(1.4, .7); Snd.noise(.09, .3, 3500, 500); }, pif() { Snd.noise(.45, .16, 2600, 600, 'bandpass', 1.5); Snd.tone(300, 90, .4, 'sawtooth', .06); },
  ezme() { Ses.hit(1.2, .7); Snd.bonk(); }, tok() { Snd.bonk(); Ses.pop(.7); }, splat() { Snd.splat(); },
  tahta() { Ses.bounce(1, .8); Snd.tone(90, 420, .25, 'triangle', .2); }, tepsi(v) { Snd.tone(rnd(210, 240), 175, .16, 'sawtooth', .025 * v); Snd.tone(rnd(330, 360), 300, .12, 'triangle', .03 * v); }, tin(v) { for (const [f, k] of [[410, .1], [1033, .05], [1720, .03]]) Snd.tone(f, f * .98, .5, 'sine', k * v); },
  cumb() { Ses.splash(1.3); Snd.tone(140, 40, .3, 'sine', .3); for (let i = 0; i < 5; i++) Snd.tone(rnd(260, 420), rnd(500, 760), .07, 'sine', .07, .5 + i * .11); },
  aa() { Ses.fall(1); }, gobek() { Snd.tone(150, 62, .16, 'sine', .3); Snd.noise(.03, .08, 1200); }, mee() { for (let i = 0; i < 7; i++) Snd.tone(rnd(470, 500) - i * 12, 420 - i * 10, .07, 'sawtooth', .07, i * .055); }, yut() { Snd.tone(240, 120, .08, 'sine', .3); Snd.tone(150, 300, .08, 'sine', .25, .09); }, hik() { Snd.tone(420, 1100, .07, 'triangle', .2); }, uf() { Ses.ooh(.7); },
  kurtul() { Snd.tone(500, 900, .09, 'triangle', .15); Snd.tone(700, 1200, .1, 'triangle', .13, .08); }, seyirci(v) { Ses.cheer(v); }, basla() { Ses.whistle(); }, son() { Ses.goal(1); },
  /* wrestling drum: low on the beat, thin stick between, faster when it gets tight */
  davul(b) { const p = [1, 0, 2, 2, 1, 0, 2, 0, 1, 2, 2, 0, 1, 1, 2, 0][b % 16]; if (p === 1) { Snd.tone(105, 46, .2, 'sine', .17); Snd.noise(.03, .04, 900); } if (p === 2) Snd.noise(.035, .05, 3200, 2400, 'bandpass', 1.4); },
  zurna() { [587, 698, 784, 698, 880, 784, 698, 587].forEach((f, i) => { Snd.tone(f, f * 1.01, .11, 'sawtooth', .045, i * .1); Snd.tone(f * 2, f * 2, .1, 'square', .012, i * .1); }); }
};

/* ---------- one wrestler. x, y is the middle of the belly ----------
   mode: yer = on the tray, hava = in the air, balon = flying like a let-go balloon, dus = fell off, serbet = floats in the syrup */
class Pehlivan {
  constructor(o) {
    Object.assign(this, { team: 0, kim: 'samet', kit: 'turuncu', kemer: 'beyaz', s: 1, x: 0, y: 0, vx: 0, vy: 0, u: 0, vu: 0, a: 0, va: 0, dir: 1, mode: 'hava', ch: 0, q: 0, lim: 95, at: 0, ko: 0, rise: 0, edge: 0, onEdge: 0, saves: 0, need: 1, fat: 1, ph: rnd(0, 6), sq: 0, vsq: 0, w1: 0, vw1: 0, w2: 0, vw2: 0, ha: 0, vha: 0, hy: 0, vhy: 0, pop: 0, dizzy: 0, stun: 0, flat: 0, joy: 0, hik: rnd(80, 160), burst: 0, grip: 1, t: 0, headS: 1, arms: [2.6, -2.6].map((a) => ({ a, v: 0 })), ai: {}, by: null, lumps: 0, syrup: 0, wind: 0, lost: 0 }, o);
    this.st = KISI[this.kim]; this.r = R0 * this.s; this.vr = 0; this.pic = cache(() => this.make());
  }
  make() { const s = this.s, o = IMG['o-' + this.kim], f = IMG['f-' + this.kit], st = this.st, k = 1.42 * s * this.headS * (st.w > 80 ? 1.12 : 1), w = st.w * k, h = st.h * k, head = cut(o, 0, 0, Math.round(st.w * 2), st.h * 2, w, h), belly = bellyPic(this.kim, this.kit, this.kemer), H2 = st.h, B = [belly], D = redOf(head, .5); for (let i = 1; i <= REDS; i++) { let q; Object.defineProperty(B, i, { get: () => q || (q = bellyPic(this.kim, this.kit, this.kemer, i / REDS)) }); } belly.ox = belly.oy = BEL / 2; D[0].ox = w / 2; D[0].oy = h * .9; const shoe = cut(f, 128, 0, 80, 48, 54 * s, 32 * s), shorts = cut(f, 0, 194, 124, 62, 98 * s, 42 * s); shoe.ox = 25 * s; shoe.oy = 30 * s; shorts.ox = 49 * s; shorts.oy = 0; const rest = stamp(R0 * 2 * s, R0 * 2 * s, (c) => c.drawImage(belly, 0, 0, R0 * 2 * s, R0 * 2 * s)); rest.ox = rest.oy = R0 * s; return { rest, head: D, shorts, shoe, belly: B, arm: [armPic(o, H2, s, .15), armPic(o, H2, s, .6)] }; }
  get leg() { return LEGH * this.s * (1 - this.sq * .5); }
  get base() { return R0 * this.s * this.fat * (this.flat ? .8 : 1); }
  get mass() { return (.97 + this.st.guc * .012) * Math.pow(this.s, .8) * this.fat * (1 + .5 * this.q) * (this.flat ? .75 : 1) * (this.heavy || 1); }
  get free() { return !this.ko && !this.rise && !this.stun; }
  headAt() { const h = this.r * .86 + this.st.h * .52 * this.s * this.headS - this.hy, a = this.a; return { x: this.x + Math.sin(a) * h, y: this.y - Math.cos(a) * h, r: this.st.h * .58 * this.s * this.headS }; }
  /* a push that shakes the belly like jelly */
  bump(v, side = 0) { this.vw1 += v; this.vw2 += side; }
  /* thrown through the air */
  fly(vx, vy, t) { this.mode = 'hava'; this.vx = vx; this.vy = vy; this.ko = Math.max(this.ko, t); this.rise = this.stun = 0; this.at = 0; this.va = clamp(vx * .017, -.2, .2) || .05; this.ch = 0; this.q = 0; this.need = 1; this.onEdge = 0; this.pop = 34; this.y -= 2; this.hat = 0; }
}

/* ---------- match and rounds ---------- */
function newMatch(o, idle) {
  M = { ...o, idle, sc: [0, 0], coins: 0, men: [], items: [], waves: [], t: 0, wait: 0, over: 0, round: 0, lost: [0, 0], place: PLACES.includes(o.place) ? o.place : pick(PLACES), th: 0, w: 0, L: L0, zoom: 1, vz: 0, hype: 0, last: -1 };
  M.lv = o.lv || [o.level, o.level]; M.next = Bag(RULES); M.tray = !idle && Mine.x0 && TEPSI[Mine.x0.now] ? Mine.x0.now : 'tepsi';
  // six people who jump, ten more painted into the backdrop, all in shirts nobody on the tray wears
  const used = o.teams.map((t) => t.kim[0]), kits = Object.keys(KITS).filter((k) => !o.teams.some((t) => HUE[t.kit] === HUE[k])), all = Object.keys(KISI).filter((k) => !used.includes(k)).sort(() => Math.random() - .5), who = all.map((k, i) => [k, kits[i % kits.length]]), front = who.slice(0, 6);
  M.fans = []; place(M.place, [...who.slice(6), front[4], front[1]]); load(front.flatMap(([k, f]) => ['o-' + k, 'f-' + f])).then(() => { if (!M) return; M.fans = front.map(([k, f], i) => { const x = [42, 122, 206, 754, 838, 918][i], y = poolY(x) - [92, 100, 90, 90, 100, 92][i]; return { x, y, end: poolY(x) + 1, p: cache(() => fanPic(k, f, 62, 116, .28, i !== 1 && i !== 3, i > 2)), ph: rnd(0, 6), j: 0, vj: 0 }; }); });
  FX.length = WORDS.length = 0; newRound(true); if (!idle) { Efe.basla(); Snd.hall(true); } Ses.music(idle ? 'menu' : 'action');
}
function newRound(first) {
  const r = M.rule = first && !M.rule0 ? RULES[0] : M.force ? RULES.find((q) => q.id === M.force) : M.next(first && M.rule0); M.round++; M.t = 0; M.wait = 0; M.items = []; M.th = M.w = 0; M.L = r.L || L0; M.L1 = M.L; M.mad = 0; M.near = 0; M.press = M.springs = 0; M.big = 0; M.first = null; WORDS.length = 0;
  const old = M.men; M.men = []; if (r.on) r.on(M);
  M.teams.forEach((t, k) => { const s = (r.size ? r.size[k === M.big ? 0 : 1] : 1) * (M.boss && k ? 1.14 : 1), p = new Pehlivan({ team: k, kim: t.kim[0], kit: t.kit, kemer: t.kemer || 'beyaz', s, headS: r.head || 1, dir: k ? -1 : 1, x: PV.x + (k ? 1 : -1) * Math.min(r.rope ? 100 : 178, M.L * .62), y: -90, lumps: Math.min(3, M.lost[k]), syrup: M.last === 1 - k ? 260 : 0, hat: M.last === 1 - k ? 1 : 0, heavy: k && M.humans === 1 ? mix(.76, 1.12, M.lv[1]) : 1 /* the first rival is a light one, the last a rock */ }), q = old.find((z) => z.team === k); if (q && q.kim === p.kim && q.s === s && q.headS === p.headS && q.kit === p.kit) p.pic = q.pic; M.men.push(p); });
  if (!first || r.alt) Banner.show(r.ad, r.alt); else Banner.show('Başla!'); if (!first && !M.idle) Ses.pop(.9, .8);
}
const rival = (p) => { let b = null, d = 1e9; for (const q of M.men) if (q !== p && q.mode !== 'serbet' && q.mode !== 'dus') { const e = Math.abs(q.x - p.x) + (q.team === 2 || p.team === 2 ? 0 : -20); if (e < d) { d = e; b = q; } } return b; };

/* somebody touched the syrup */
function splash(x, k = 1) { M.waves.push({ x, t: 0, k }); if (M.waves.length > 6) M.waves.shift(); for (let i = 0; i < 16 * k; i++) if (FX.length < 165) FX.push({ k: 0, x: x + rnd(-40, 40) * k, y: SY, vx: rnd(-5, 5) * k, vy: rnd(-12, -3) * k, g: .34, s: rnd(3, 7), t: 0, m: rnd(34, 58), c: pick(['#ffc64a', '#ffdf8a', '#e8950f']) }); if (k < 1) Ses.splash(.5, 1.4); }
function sank(p) {
  p.mode = 'serbet'; p.up = Math.random() < .55; p.vx *= .2; p.vy *= .45; p.t = 0; p.ch = p.q = 0; p.pop = 60; splash(p.x); Efe.cumb(); quake(13); freeze(4);
  if (p.team === 2) { word('AMCA GİTTİ!', p.x, 400, 30, '#ffd23e', 60); return; }
  if (M.wait || M.over) { if (M.first !== null && M.first !== p.team) { word('İKİSİ DE GİTTİ!', W / 2, 250, 38, '#ffd23e', 70); if (!M.over) M.wait = Math.min(M.wait, 75); } return; }
  const t = 1 - p.team, n = Math.min(M.rule.worth || 1, GOAL - M.sc[t]), w = M.men.find((q) => q.team === t); M.first = p.team; M.sc[t] += n; M.last = t; M.lost[p.team]++; M.wait = 92; if (t === 0) { count('serbet'); if (M.humans === 1) M.coins++; }
  word(pick(['CUMBURLOP!', 'ŞLAP!', 'ŞERBET OLDU!', 'BANDI GİTTİ!', 'TATLI OLDU!']), p.x, 348, 46, '#ffd23e', 80); if (n > 1) word('+2', W / 2, 270, 60, '#fff', 80); Efe.seyirci(M.sc[t] >= GOAL ? 1.4 : .9); for (const f of M.fans) f.vj = -rnd(4, 8);
  bits(w.x, w.y - 80, 28, [KITCOL[M.teams[t].kit], '#ffd23e', '#fff', '#ff5d8f', '#4cd964'], 10, .17, 9, 95); w.joy = 1;
  if (M.sc[t] >= GOAL) { M.over = 1; M.wait = 165; slow(50, .35); if (!M.idle) { Efe.son(); Efe.zurna(); } } else if (M.sc[0] === GOAL - 1 && M.sc[1] === GOAL - 1) setTimeout(() => M && !M.idle && word('SON SAYI!', W / 2, 220, 44, '#ff9d3c', 70), 900);
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; const r = M.rule; M.t++; if (r.step) r.step(M);
  if (!M.idle && !M.over && !Ses.state.music) { const n = M.near > 0 || M.t > 540 ? 6 : 9; if (M.t % n === 0) Efe.davul((M.t / n) | 0); } if (M.near) M.near--;
  // (who moves first changes every tick, so that neither side has an edge)
  if (M.t % 2) for (const p of M.men) one(p); else for (let i = M.men.length; i--;) one(M.men[i]);
  M.press = Math.max(0, M.press - .3); for (let i = 0; i < M.men.length; i++) for (let j = i + 1; j < M.men.length; j++) meet(M.men[i], M.men[j]);
  if (r.rope && !M.wait) rope(r.rope); items(); tip();
  // nobody fell for a while: the tray goes mad and gets smaller
  if (M.t === 540 && !M.wait) { M.mad = pick([-1, 1]); word('TEPSİ KÜÇÜLÜYOR!', W / 2, 180, 38, '#ff9d3c', 90); Efe.tin(1.5); quake(8); } if (M.mad && !M.wait) M.L = Math.max(80, M.L - .65);
  for (const f of M.fans) { f.vj += .55; f.j += f.vj; if (f.j > 0) { f.j = 0; f.vj = Math.random() < (M.wait ? .12 : .012) ? -rnd(2, 5) : 0; } }
  for (let i = M.waves.length; i--;) if (++M.waves[i].t > 40) M.waves.splice(i, 1);
  M.vz += (1 - M.zoom) * .05; M.vz *= .8; M.zoom += M.vz;
  if (M.wait && --M.wait === 0) { if (M.over) { if (M.idle) return Def.idle(); Snd.hall(false); return matchOver(M.sc, M.coins); } newRound(); }
}
/* the tray: slow and heavy, tips to the heavier side */
function tip() {
  const r = M.rule; let load = 0; for (const p of M.men) if (p.mode === 'yer') load += p.mass * p.u / L0;
  let to = load * .36 * (r.tip || 1); if (M.mad) to += Math.sin((M.t - 540) * .045) * .2 * M.mad; to = clamp(to, -MAXA, MAXA); M.w += (to - M.th) * .0036; M.w *= .965; M.th += M.w; if (Math.abs(M.th) > MAXA) { M.th = MAXA * sgn(M.th); if (Math.abs(M.w) > .004) { Efe.tin(.6); quake(4); } M.w *= -.3; }
  if (Math.abs(M.w) > .0035 && M.t % 13 === 0) Efe.tepsi(Math.min(1, Math.abs(M.w) * 120));
}
/* where a round body touches the tray: u along it, h over it */
const spot = (x, y) => { const c = Math.cos(M.th), s = Math.sin(M.th), dx = x - PV.x, dy = y - PV.y; return [dx * c + dy * s, dx * s - dy * c]; };
const setOn = (p) => { const c = Math.cos(M.th), s = Math.sin(M.th), h = p.leg + p.r * .96; p.x = PV.x + p.u * c + s * h; p.y = PV.y + p.u * s - c * h; };

function hop(p, k = 1) { const r = M.rule; k *= 1 - .5 * p.wind; if (p.wind > .5) { const h = p.headAt(); word('UFF!', h.x, h.y - 60, 24, '#a6e4ff', 30); } p.wind = Math.min(1, p.wind + .55); /* hopping all the time gets lower and lower */ leave(p, p.want * 4.4 * (r.stick ? .9 : 1), -(11.2 + p.st.zip * .03 + .27) * k * (r.stick ? .94 : 1) * (r.g ? .62 : 1) * (r.float ? .8 : 1) * (p.s < .8 ? 1.1 : 1)); p.hopT = 1; p.vsq = -.13; Efe.zipla(); }
function launch(p) {
  const q = p.q, r = M.rule, on = p.mode === 'yer', v = (3.9 + 8.9 * q) * (p.s < .8 ? 1.12 : 1) * (.88 + p.st.zip * .04) * (r.stick ? 1.2 : 1) * (r.g ? .85 : 1); p.ch = 0; p.q = 0; p.at = Math.max(.12, q); p.atT = 40;
  if (on) leave(p, p.want * v, -(3 + 2.5 * q) * (r.g ? .6 : 1)); else { p.vx = p.want * Math.max(Math.abs(p.vx), v * .8); p.vy = Math.min(p.vy, -1); }
  p.vsq = .1; p.bump(-.12); Efe.firla(q); puff(p.x - p.want * p.r, p.y + p.r, 6); if (q > .8) { ring(p.x, p.y, 90, '#ff7a3c'); if (p.team === 0) count('tam'); }
}
const leave = (p, vx, vy) => { p.mode = 'hava'; p.vx = vx; p.vy = vy; p.onEdge = 0; p.t = 0; p.y -= 2; puff(p.x, p.y + p.r + p.leg, 4); };
/* held too long */
function burst(p, sat) { // sat: somebody jumped on it
  p.mode = 'balon'; p.t = 0; p.ch = 0; p.q = 0; p.need = 1; p.flat = 200; p.phi = -PI / 2 - p.want * rnd(.2, .7); p.turn = rnd(.05, .11) * pick([-1, 1]); p.life = M.rule.homing ? 72 : rnd(50, 64) | 0; p.pop = 90; p.onEdge = 0; p.hat = 0; Efe.pat(); Efe.zort(p.life / 60); quake(9); freeze(3); ring(p.x, p.y, 120, '#fff'); word(pick(['PIRRRT!', 'ZORRRT!', 'PÖFFFT!']), p.x, p.y - 120, 42, '#c8f29a', 60); if (p.team === 0 && !sat) count('pat');
}

function one(p) {
  const r = M.rule, b = p.team === 2 ? palaBtn(p) : BTN[p.team], foe = rival(p), g = r.g || G0; p.t++; p.want = foe ? (Math.abs(foe.x - p.x) < 6 ? p.dir : sgn(foe.x - p.x)) : p.dir; for (const k of ['pop', 'dizzy', 'flat', 'atT', 'syrup', 'joyT', 'safe', 'cool']) if (p[k] > 0) p[k]--; if (!p.atT && p.mode === 'yer') p.at = 0;
  // nobody lies about without a button for more than about a second
  if (!M.wait && (p.ko || p.stun || p.rise)) { if (++p.lost > 62) { if (p.ko || p.stun) { p.ko = p.stun = 0; if (p.mode === 'yer') { p.a = Math.atan2(Math.sin(p.a), Math.cos(p.a)); p.rise = 10; } } if (p.lost > 74) p.rise = 0; } } else p.lost = 0;
  if (!b.d) p.need = 0; if (p.mode === 'yer') p.wind = Math.max(0, p.wind - .0085);
  // the button: fill the belly, let go, or wait too long
  if ((p.mode === 'yer' || p.mode === 'hava') && p.free && !M.wait) {
    if (b.d && !p.need && !p.ch) { p.ch = 1; p.used = 1; p.lim = r.fuse ? rnd(...r.fuse) : rnd(84, 114); }
    if (p.ch) {
      if (b.d) { p.ch++; p.q = clamp((p.ch - 11) / 64, 0, 1); const end = p.lim - p.ch < 15; if (p.ch > 10 && p.ch % (end ? 2 : 5) === 0) Efe.gicir(p.q + (end ? .7 : 0)); if (p.q > .7) { p.vw1 += rnd(-.012, .012); p.vw2 += rnd(-.012, .012); if (p.ch % 9 === 0) { const h = p.headAt(); for (const s of [-1, 1]) puff(h.x + s * h.r, h.y, 1, 'rgba(255,255,255,.7)', 1.5); } } if (p.ch > p.lim) burst(p); }
      else if (p.ch <= 12) { p.ch = 0; p.q = 0; if (p.mode === 'yer') { if (p.onEdge && p.wind > .75) { p.wind = Math.min(1, p.wind + .2); p.u += p.want * 2; } else if (p.onEdge) { p.saves++; word('SON ANDA!', p.x, p.y - 150, 30, '#7be495'); Efe.kurtul(); if (p.team === 0) count('kurtul'); hop(p); p.safe = 26; } else hop(p); } }
      else launch(p);
    }
  } else if (p.ch) { p.ch = 0; p.q = 0; p.need = 1; }
  if (p.mode === 'yer') ground(p, r); else if (p.mode === 'hava') air(p, r, g, b); else if (p.mode === 'balon') balloon(p, foe, b); else if (p.mode === 'dus') { p.vy += .42; p.x += p.vx; p.y += p.vy; p.a += p.va; if (p.y > SY + p.r * .1) sank(p); } else floating(p);
  const wall = p.mode === 'dus' || p.mode === 'serbet' ? 74 : 34; if (p.x < wall) { p.x = wall; p.vx = Math.abs(p.vx) * .6; p.va *= -1; } if (p.x > W - wall) { p.x = W - wall; p.vx = -Math.abs(p.vx) * .6; p.va *= -1; }
  if ((p.mode === 'hava' || p.mode === 'balon') && p.y > SY + p.r * .1) sank(p);
  wobble(p);
}
function ground(p, r) {
  const sl = Math.sin(M.th), held = p.ch > 9; if (r.float && p.ch > 16) { p.u += p.vu; setOn(p); return leave(p, p.want * 1.2, -2.6); }
  if (p.stun) p.stun--; if (p.rise) { p.rise--; p.a *= .8; if (!p.rise) p.a = 0; }
  if (p.ko) { // rolls on the belly
    p.ko--; p.vu += G0 * sl * 1.15; p.vu *= r.stick ? .9 : r.slip ? .985 : .93; p.a += p.vu / p.r; if (p.ko <= 0) { if (Math.abs(p.vu) > 2.6) p.ko = 1; else { p.a = Math.atan2(Math.sin(p.a), Math.cos(p.a)); p.rise = 14; p.ko = 0; } }
  } else {
    const go = M.wait || p.stun || p.rise ? 0 : 1, acc = go * p.want * .36 * (.8 + p.st.hiz * .06) * (held ? .42 : 1) * (r.stick ? .8 : 1) * (r.slip ? .42 : 1) * (p.s < .8 ? 1.15 : 1);
    p.vu += acc + G0 * sl * (M.wait ? .7 : 1.95) * (r.stick ? .7 : r.slip ? .62 : 1); p.vu *= r.stick ? .83 : r.slip ? .965 : p.at || Math.abs(p.vu) > 3.4 ? .94 : .872;
    if (go && p.want !== p.dir && !held) p.dir = p.want; const lean = clamp(M.th * .5 + p.vu * .02 - (held ? p.want * p.q * .16 : 0) + (p.onEdge ? Math.sin(p.t * .5) * .2 + p.edgeS * .16 : 0), -.5, .5); if (!p.rise) p.a += (lean - p.a) * .16;
    if (Math.abs(p.vu) > .25 || (go && !held)) { const o = p.ph; p.ph += .2 + Math.abs(p.vu) * .08; if (((o / PI) | 0) !== ((p.ph / PI) | 0) && !M.idle && Math.abs(p.vu) > .5) Snd.noise(.025, .03, 700, 400); }
  }
  p.u += p.vu; const s = sgn(p.u), over = Math.abs(p.u) - (M.L - 3);
  if (over > 0) {
    if (!M.wait) M.near = 40; const out = p.vu * s;
    const hold = p.grip && !M.mad && !M.wait; if ((!hold && out > (p.ko ? 3.6 : 3.8)) || p.edge > 46) return slip(p, s); if (p.ko || out > 2) p.grip = 0; if (p.ko) { p.ko = 0; p.a = Math.atan2(Math.sin(p.a), Math.cos(p.a)); p.rise = 8; }
    p.u = s * (M.L - 3); if (!p.onEdge) { p.onEdge = 1; p.edgeS = s; if (p.edge < 6 && !M.wait) { word(pick(['AYY!', 'OYY!', 'DÜŞÜYOR!']), p.x, p.y - 150, 28, '#ff9d3c'); Efe.uf(); } } p.edge++; if (p.vu * s > 0) p.vu = 0;
  } else { if (p.onEdge && over < -10) p.onEdge = 0; if (p.edge > 0 && !p.onEdge) p.edge -= .12; }
  setOn(p);
}
/* over the rim */
function slip(p, s) {
  p.mode = 'dus'; p.t = 0; p.vx = s * clamp(Math.abs(p.vu) * .7 + 1.5, 1.5, 3.6); p.vy = -2.6 + Math.sin(M.th) * p.vu; p.va = s * .075; p.pop = 90; p.onEdge = 0; p.ko = 0; p.ch = p.q = 0; Efe.aa();
  if (p.team < 2 && !M.wait) { const last = M.sc[1 - p.team] + (M.rule.worth || 1) >= GOAL; slow(last ? 46 : 20, last ? .25 : .4); M.vz = last ? .05 : .025; M.at = p.x; }
}
function air(p, r, g, b) {
  if (r.float) { if (p.ch > 6 && p.free) { p.vy -= .62; p.vy = Math.max(p.vy, p.y < 250 ? -.4 : -4.2); p.vx += p.want * .06; } p.vx *= .99; } else if (p.ch > 9) g *= 1.45; // a full belly comes down like a bomb
  if (p.y < 120 && p.vy < 0) p.vy += .3; p.vy = Math.min(13, p.vy + g); p.x += p.vx; p.y += p.vy; if (p.ko) { p.ko = Math.max(2, p.ko - 1); p.a += p.va; } else { const lean = clamp(p.at ? -p.want * .3 : p.vx * .03, -.4, .4); p.a += (lean - p.a) * .2; if (p.at && p.t % 2) flameOf(p); }
  const [u, h] = spot(p.x, p.y), hh = p.leg * (p.ko ? .3 : 1) + p.r * .96, vn = p.vy * Math.cos(M.th) - p.vx * Math.sin(M.th);
  if (p.ko && p.grip && !M.mad && !M.wait && Math.abs(u) > M.L - 34 && p.vx * u > 0) p.vx *= .72; // the first big blow of a round ends on the rim, not over it
  if (h < hh && h > -4 && vn > 0) { if (Math.abs(u) < M.L + 4) touch(p, u, vn, r); else if (Math.abs(u) < M.L + p.r * .55 && h > p.r * .3) { p.u = u; p.vu = sgn(u) * 1.2; slip(p, sgn(u)); } }
}
const flameOf = (p) => { if (p.at > .6) puff(p.x - p.want * p.r * .8, p.y + rnd(-20, 30), 1, p.at > .8 ? 'rgba(255,120,40,.75)' : 'rgba(255,220,160,.6)', 1); };
function touch(p, u, vn, r) {
  const c = Math.cos(M.th), s = Math.sin(M.th), was = p.vx * c + p.vy * s, hard = vn * p.mass * (p.ch > 9 ? 1 + p.q * .8 : 1); p.bump(-clamp(vn * .013, 0, .16)); p.vhy += vn * .5; M.w += hard * (u / L0) * .0011 * (r.tip || 1); puff(p.x, p.y + p.r + p.leg, vn > 7 ? 7 : 3); if (vn > 6) { quake(hard * .55); Efe.in(vn / 11); Efe.tin(Math.min(1, vn / 12) * .7); }
  // the seesaw: a hard landing far from the middle throws up whoever stands on the other end
  if (!M.wait && M.t > 75) for (const q of M.men) if (q !== p && q.mode === 'yer' && q.u * u < 0) { const k = hard * Math.min(1, Math.abs(u) / 210) * Math.min(1, Math.abs(q.u) / 150) * (r.throw || 1) / q.mass; if (k > 6.2) { const v = clamp(3.6 + k * .5, 6, 13); q.fly(-sgn(q.u) * rnd(-.4, 1) + sgn(q.u) * (r.throw ? 1.7 : .6), -v, r.throw ? 26 : 16); q.va = rnd(.1, .2) * pick([-1, 1]); word(pick(['FIRLADI!', 'HOPPALA!', 'TAHTEREVALLİ!']), q.x, q.y - 120, 32, '#8fe3ff'); Efe.tahta(); if (p.team === 0) count('tahta'); } }
  if (p.ko && vn > (r.bounce ? 2 : 4.4)) { p.vy = -vn * (r.bounce ? .8 : .42); p.vx *= r.stick ? .6 : .8; p.y -= 3; p.va = p.vx * .02; Efe.boing(vn / 13); return; }
  if (r.bounce && !p.ko && vn > 7 && !p.ch) { p.vy = -vn * .62; p.y -= 3; Efe.boing(.5); return; }
  p.mode = 'yer'; p.u = u; p.vu = was * (r.stick ? .5 : p.ko ? .85 : p.at ? .8 : .5); p.vsq = clamp(vn * .02, 0, .2); p.t = 0; p.hopT = 0; if (!p.ko && !p.at && vn > 8) p.stun = 8; setOn(p);
}
function balloon(p, foe, b) {
  if (b.d && !p.bd && !M.wait && p.t > 6) { p.phi = Math.atan2(-1.1, p.x > PV.x ? -1 : 1); p.turn *= -1; Efe.zort(.2); puff(p.x, p.y, 6, 'rgba(190,230,130,.8)', 4); } p.bd = b.d;
  p.phi = Math.atan2(Math.sin(p.phi), Math.cos(p.phi)); const k = p.t / p.life, home = M.rule.homing && foe && p.t > 14; if (home) { const a = Math.atan2(foe.y - p.y, foe.x - p.x); p.phi += clamp(Math.atan2(Math.sin(a - p.phi), Math.cos(a - p.phi)), -.13, .13); } else { p.phi += p.turn + Math.sin(p.t * .31) * .16 * sgn(p.turn); if (p.t % 23 === 0) p.turn *= -1.25; }
  const v = home ? 11 : 9.5 - k * 3; p.vx = mix(p.vx, Math.cos(p.phi) * v, .3); p.vy = mix(p.vy, Math.sin(p.phi) * v + .8, .3); p.x += p.vx; p.y += p.vy; p.a += .34 * sgn(p.turn); if (p.y < 80) { p.y = 80; p.phi = -p.phi; } if (p.x < 50 || p.x > W - 50) p.phi = PI - p.phi;
  if (p.t % 2) puff(p.x - p.vx * 3, p.y - p.vy * 3, 2, pick(['rgba(190,230,130,.75)', 'rgba(240,240,220,.7)']), 1.6); const [u, h] = spot(p.x, p.y); if (Math.abs(u) < M.L + 10 && h < p.r && h > -10 && p.vy > 0) { p.y -= 4; p.phi = -Math.abs(p.phi); p.vy = -6; M.w += u / L0 * .006; Efe.boing(.6); }
  if (p.t > p.life) { p.mode = 'hava'; p.ko = 12; p.va = .1 * sgn(p.vx); }
}
function floating(p) {
  const to = SY + (p.up ? p.r * .42 : p.r * .02) + Math.sin(p.t * .08) * 4, a = p.up ? PI : -p.dir * 1.4; p.vy += (to - p.y) * .035; p.vy *= .88; p.y += p.vy; p.vx *= .95; p.x += p.vx; p.a += Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a)) * .12;
  if (p.t % 34 === 12 && FX.length < 150) { if (p.up) puff(p.x + rnd(-30, 30), SY, 3, 'rgba(255,220,120,.7)', 1); else { const h = p.headAt(); for (let i = 0; i < 9; i++) FX.push({ k: 0, x: h.x, y: h.y - 14, vx: rnd(-1, 1) - p.dir * .6, vy: rnd(-7, -5), g: .3, s: rnd(3, 5), t: 0, m: 44, c: '#ffce58' }); } }
}
/* jelly: two springs for the belly, two for the head, one for the knees */
function wobble(p) {
  const to = p.base * (1 + .7 * Math.max(p.q, p.at * .55)) * (p.mode === 'balon' ? 1.5 - .75 * Math.min(1, p.t / p.life) : 1); p.vr += (to - p.r) * .16; p.vr *= .72; p.r += p.vr;
  p.vw1 -= p.w1 * .075; p.vw1 *= .945; p.w1 = clamp(p.w1 + p.vw1, -.27, .25); p.vw2 -= p.w2 * .06; p.vw2 *= .945; p.w2 = clamp(p.w2 + p.vw2, -.34, .34); p.vsq -= p.sq * .2; p.vsq *= .78; p.sq = clamp(p.sq + p.vsq, -.3, .5);
  const ax = p.mode === 'yer' ? p.vu : p.vx; p.vha += -p.ha * .12 - (ax - (p.lx || 0)) * .03 * p.dir; p.lx = ax; p.vha *= .86; p.ha = clamp(p.ha + p.vha, -.6, .6); p.vhy += -(p.hy - (p.stun > 8 ? 26 : 0)) * .16; p.vhy *= .82; p.hy = clamp(p.hy + p.vhy, -34, 34);
  if (p.joy && p.mode === 'yer' && p.free) { if (p.t % 26 === 0) { if (!M.idle) Efe.gobek(); p.bump(.1, rnd(-.05, .05)); p.vhy -= 4; } }
  for (const i of [0, 1]) { const z = p.arms[i], s = i ? 1 : -1, t = Loop.tick; let a; // angle from "straight out": plus is up
    if (p.mode === 'balon' || p.ko || p.mode === 'dus') a = Math.sin(t * .55 + i * 2) * 1.3; else if (p.mode === 'serbet') a = Math.sin(t * .3 + i * 2.5) * .9; else if (p.onEdge) a = Math.sin(t * .75 + i * 2.2) * 1.5; else if (p.joy) a = 1.1 + Math.sin(t * .3 + i) * .4; else if (p.ch > 9) a = .1 + p.q * .7 + Math.sin(t * 1.3 + i) * p.q * .16; else if (p.mode === 'hava') a = p.at ? .9 : 1.25; else a = Math.sin(p.ph * 1 + i * PI) * .75 + .1;
    z.v += (a - z.a) * .22; z.v *= .66; z.a += z.v; }
}

/* ---------- belly meets belly ---------- */
const alive = (p) => p.mode === 'yer' || p.mode === 'hava' || p.mode === 'balon';
function squashed(p, t) { p.stun = t; p.vsq = .16; p.vw1 -= .17; p.vhy = 9; p.dizzy = t + 30; p.pop = 0; p.hat = 0; if (p.ch) { p.ch = 0; p.q = 0; p.flat = 110; Efe.pif(); Efe.zort(.35); puff(p.x - p.dir * p.r, p.y + 20, 12, 'rgba(190,230,130,.8)', 5); } p.need = 1; }
function meet(a, b) {
  if (!alive(a) || !alive(b)) return; const r = M.rule, dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, d = hyp(dx, dy) || 1;
  // a hop that ends on the rival's head
  for (const [t, u] of [[a, b], [b, a]]) if (t.mode === 'hava' && !t.ko && t.vy > .6 && !t.at && u.mode === 'yer' && !u.ko && !u.stun && !M.wait) { const h = u.headAt(), w = 36 * u.s * (r.head ? 1.6 : 1) + u.r * .3; if (Math.abs(t.x - h.x) < w && t.y + t.r * .8 > h.y - h.r * .6 && t.y < u.y - (u.r + t.r) * .34) {
    const full = u.q > .4, big = t.ch > 9 || t.s > u.s * 1.3; if (full) { const s = -sgn(t.vx || 1); burst(u, 1); u.phi = -PI / 2 + s * .95; u.turn = s * .035; u.life = 48; u.vx = s * 5; u.vy = -4; } else squashed(u, big ? 74 : 64); t.vy = -6.6 * (r.g ? .6 : 1); t.vx = t.want * 0 + sgn(t.vx) * 3.6; t.bump(.2); t.ch = 0; t.q = 0; t.need = 1; M.w += t.mass * 9 * (u.u / L0) * .0011; Efe.ezme(); freeze(6); quake(9); sparks(h.x, h.y - h.r, 12); M.vz = .02; M.at = u.x; if (!full) word(pick(['OTURDU!', 'EZDİ!', 'PRES!']), h.x, h.y - 70, 36, '#ffd23e'); if (t.team === 0) { count('ezme'); if (M.humans === 1) M.coins++; } return; } }
  if (d >= R || a.safe > 0 || b.safe > 0) return; const nx = dx / d, ny = dy / d, ma = a.mass, mb = b.mass, ov = R - d;
  const vel = (p) => (p.mode === 'yer' ? [p.vu * Math.cos(M.th), p.vu * Math.sin(M.th)] : [p.vx, p.vy]), [ax, ay] = vel(a), [bx, by] = vel(b), va = ax * nx + ay * ny, vb = -(bx * nx + by * ny), rel = va + vb, rising = (p) => p.hopT && p.vy < 0;
  // two round things cannot be in the same place
  const push = (p, k, s) => { const m = ov * k * .5; if (p.mode === 'yer') { p.u += s * m * sgn(nx) * Math.max(.5, Math.abs(nx)); } else { p.x += s * nx * m; p.y += s * ny * m * .6; } }; push(a, mb / (ma + mb), -1); push(b, ma / (ma + mb), 1);
  if (rel < 2.7 || a.cool > 0 || b.cool > 0 || (rising(a) && Math.abs(vb) < 4) || (rising(b) && Math.abs(va) < 4) || M.wait) { // leaning on each other. Two bellies pressed together for a while go off like springs, now this one stronger, now that one
    if (a.team + b.team === 1 && !M.wait && a.free && b.free && a.mode !== 'balon' && b.mode !== 'balon') { M.press += 1; if (a.q > .12 || b.q > .12) M.press = Math.min(M.press, 30); if (M.press > 38) { const k = rnd(-2.6, 2.6), v = 7.4 + Math.min(4, M.springs++); M.press = 0; a.hopT = b.hopT = 0; a.cool = b.cool = 9; return hit(a, b, nx, ny, (v + k) * mb / ma, (v - k) * ma / mb); } }
    if (a.mode === 'yer' && b.mode === 'yer') { const v = (a.vu * ma + b.vu * mb) / (ma + mb); a.vu = mix(a.vu, v, .5); b.vu = mix(b.vu, v, .5); if (M.t % 9 === 0) { a.bump(-.02, .02); b.bump(-.02, -.02); } } if (a.mode !== b.mode) { const t = a.mode === 'hava' ? a : b, o = t === a ? b : a; if (!t.at && !t.ko && t.mode === 'hava' && t.y < o.y - o.r * .5) t.vx += sgn(t.x - o.x) * .7; } return; }
  a.cool = b.cool = 9; hit(a, b, nx, ny, Math.max(0, va), Math.max(0, vb));
}
function hit(a, b, nx, ny, va, vb) {
  const r = M.rule, B = r.bounce || (r.stick ? 1.2 : 1), wall = (p) => (p.ch > 9 && p.mode === 'yer' ? p.q : 0), pow = (p, v) => p.mass * v * (p.mode === 'balon' ? (r.homing ? 1.5 : 1.1) : p.ko ? .55 : p.at ? 1 + p.at * .28 : p.hopT ? .4 : .8), Ja = pow(a, va), Jb = pow(b, vb), wa = wall(a), wb = wall(b);
  // what each side feels: the rival's blow, less with a full belly; and your own blow thrown back, more against a full belly
  const da = ((Jb * (1 - .66 * wa) + Ja * (.22 + .86 * wb)) / a.mass) * .8 * B, db = ((Ja * (1 - .66 * wb) + Jb * (.22 + .86 * wa)) / b.mass) * .8 * B, top = Math.max(da, db), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
  const wasA = a.at, wasB = b.at, balA = a.mode === 'balon', balB = b.mode === 'balon'; const back = (at, w) => (at > 0 && w > .3 ? .8 : 1); /* thrown back by a wall is a little softer than a real blow */ thrown(a, da, -nx, -ny, back(wasA, wb)); thrown(b, db, nx, ny, back(wasB, wa)); const lose = da > db ? a : b, win = lose === a ? b : a, wq = lose === a ? wb : wa, counter = wq > .3 && (lose === a ? wasA : wasB) > 0 && Math.min(da, db) < top * .8; if (wa) { a.ch = 0; a.q = 0; a.need = 1; } if (wb) { b.ch = 0; b.q = 0; b.need = 1; } lose.by = win.team;
  const side = sgn(nx); a.bump(.04 + da * .011, side * (.05 + da * .012)); b.bump(.04 + db * .011, -side * (.05 + db * .012)); a.vhy -= da * .5; b.vhy -= db * .5; sparks(x, y, 6 + top, '#ffe9b0', 5 + top * .6); ring(x, y, 40 + top * 9, '#fff'); if (win.mode !== 'balon' && top > 4) win.pop = 0;
  if (top > 8.4) { Efe.gum(); Efe.boing(1.1); freeze(9); quake(9 + top); slow(12, .4); M.vz = .035; M.at = x; word(counter ? pick(['DUVAR!', 'YEMEZLER!', 'GERİ DÖN!']) : balA || balB ? 'ROKET!' : pick(['GÜÜÜM!', 'BOOOİNG!', 'UÇTU UÇTU!', 'ŞLAAAP!']), x, y - 90, 50, counter ? '#7be495' : '#ffd23e', 55); for (const f of M.fans) f.vj = -rnd(3, 8); if (!M.idle) Ses.ooh(.6); }
  else if (top > 4.6) { Efe.boing(top / 8); Efe.vur(.9); freeze(5); quake(top); M.vz = .012; M.at = x; word(counter ? pick(['SEKTİ!', 'YEMEZLER!']) : pick(['BOİNG!', 'ŞLAP!', 'GÜM!', 'TOS!']), x, y - 80, 34, counter ? '#7be495' : '#ffb35c', 45); }
  else { Efe.boing(.35); freeze(1); }
  if (counter) { Efe.kontra(); win.joyT = 30; if (win.team === 0) { count('kontra'); if (M.humans === 1) M.coins++; } }
}
/* d = speed the blow gives, s = side it comes from */
function thrown(p, d, nx, ny, soft = 1) {
  d *= 1 + .3 * p.wind; // tired: flies further
  const s = Math.abs(nx) < .2 ? pick([-1, 1]) : sgn(nx), r = M.rule; if (d > 4.4) { const up = -(2.6 + Math.min(d, 13) * .27) * (r.g ? .55 : 1); if (p.mode === 'balon') p.life = 0; p.fly(s * soft * Math.min(1.4 + d * .31, 5.1 * (r.bounce ? 1.35 : 1)), up + clamp(ny, -.6, .3) * d * .3, 14 + d * 2.1); if (d > 6) p.dizzy = 60; if (p.grip && !M.mad) { const T = 2 * -p.vy / (r.g || G0) + 8, room = Math.max(1.6, (M.L - 26 - s * spot(p.x, p.y)[0]) / T); p.vx = s * Math.min(Math.abs(p.vx), room); } }
  else { p.at = 0; if (p.mode === 'yer') p.vu = s * d; else p.vx = p.vx * .3 + s * d * .45; }
}
/* tied together: the rope pulls the lost one back like a catapult */
function rope(L) { const [a, b] = ['0', '1'].map((k) => M.men.find((p) => p.team === +k)); if (!a || !b) return; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy); if (d < L) return; const f = Math.min(1.1, (d - L) * .0065); for (const [p, s, m] of [[a, 1, b.mass / (a.mass + b.mass)], [b, -1, a.mass / (a.mass + b.mass)]]) { const k = f * m * 2; if (p.mode === 'yer') p.vu += s * k * dx / d; else if (p.mode !== 'serbet') { p.vx += s * k * dx / d; p.vy += s * k * dy / d * .7; } } if (d > L + 90 && M.t % 12 === 0) Snd.tone(160 + (d - L), 220, .09, 'triangle', .06); }

/* ---------- computer ---------- */
robot = (team, was) => { const p = M && M.men.find((q) => q.team === team); return p ? brain(p, rival(p), M.idle ? .7 : M.lv[team], was) : 0; };
const palaBtn = (p) => { const b = p.btn || (p.btn = { d: 0 }), v = brain(p, rival(p), .45, b.d); b.hit = v && !b.d; b.d = v; return b; };
/* L = 0 slow and careless, 1 quick. It sees the same as the player, only later: what the rival does counts after `late` ticks */
function brain(p, f, L) {
  const ai = p.ai; if (!f || M.wait || !alive(p) || p.mode === 'balon' || !p.free || p.need) { ai.tap = ai.edge = 0; ai.goal = 0; return 0; } if (ai.tap > 0) return --ai.tap > 0 ? 1 : 0;
  const now = f.mode === 'hava' ? (f.ko ? 'uc' : f.at ? 'gel' : 'zip') : f.ko || f.stun || f.rise ? 'yat' : f.ch > 9 ? 'sis' : 'yur'; if (now !== ai.was) { ai.was = now; ai.age = 0; ai.luck = Math.random(); } ai.age++;
  const late = mix(30, 4, L), saw = ai.age > late * (.5 + ai.luck), sure = ai.luck < .12 + L * .84, d = Math.abs(f.x - p.x), gap = d - p.r - f.r, tap = () => ((ai.tap = 4), 1), go = () => (ai.goal = 0), slope = p.want * p.u; // slope > 0: running towards my own rim
  if (p.onEdge) { ai.edge = (ai.edge || 0) + 1; if (ai.edge > late * (.6 + ai.luck)) { ai.edge = 0; return p.ch > 9 ? go() : tap(); } if (!p.ch) return 0; }
  if (M.rule.id === 'koyun' && !p.ch && p.mode === 'yer' && p.wind < .4) { const k = M.items[0], g = k && (p.x - k.x) * k.d; if (k && k.on && g > 0 && g < 150 && Math.random() < .03 + L * .2) return tap(); }
  const coming = now === 'gel' && f.vx * (p.x - f.x) > 0;
  if (p.ch) {
    if (!ai.goal) { ai.goal = L < .2 ? rnd(12, 105) : mix(rnd(12, 92), rnd(40, 72), L); ai.hold = p.lim - mix(rnd(-12, 30), rnd(5, 12), L); }
    if (p.ch < 10 || M.rule.homing) return 1; if (p.ch > ai.hold) return go();
    if (saw && sure) {
      if (coming) return 1; // the full belly throws him back
      if (now === 'zip') { const over = Math.abs(f.x + f.vx * 8 - p.x) < 95; if (over && f.vy > -5 && p.mode === 'yer') return go(); if (f.vy > 3 && f.y > PV.y - 190 && gap < 150) return go(); return 1; } // run out under a hop, or hit him as he lands
      if (now === 'yat') return gap < 210 && p.ch > 24 ? go() : 1; if (now === 'uc') return 1;
      if (now === 'yur' && p.q > .5 && gap < 140 && Math.random() < L * .3) return go(); if (now === 'sis' && p.q - f.q > .35 && gap < 110 && Math.random() < L * .25) return go(); // he is soft now
      if (now === 'sis') return f.q > p.q + .12 && gap < 60 && L < .6 ? go() : 1; // who can wait longer
    }
    if (p.ch > ai.goal && gap < 190) return go(); return 1;
  }
  if (!ai.plan || (now === 'yat' && ai.age === 1)) ai.plan = Math.random() < .3 ? 'otur' : 'dal';
  ai.goal = 0; if (p.mode !== 'yer') return M.rule.float && p.y > 240 && Math.random() < .04 + L * .1 ? 1 : 0;
  if (M.rule.throw && gap > 60 && p.u * f.u < 0 && Math.abs(p.u) > 90 && p.wind < .2 && Math.random() < .02 + L * .05) return tap();
  if (M.rule.homing) return gap < 330 && Math.random() < .015 + L * .06 ? 1 : 0;
  if (saw && sure) {
    if (coming) return gap > 60 && p.wind < .3 ? tap() : 1; if (now === 'zip') return 1; if (now === 'yat') return gap < 260 ? 1 : 0;
    if (now === 'sis') { if (f.q > .3 && gap > 5 && gap < 95 && p.wind < .25 && Math.random() < .03 + L * .12) return tap(); if (f.q < .45 || gap > 120) return Math.random() < .05 + L * .1 ? 1 : 0; return 0; }
  }
  if (ai.plan === 'otur' && L > .15) return gap > 0 && gap < 85 && p.wind < .1 && Math.random() < .02 + L * .1 ? ((ai.plan = ''), tap()) : 0; if (gap < 240 && Math.random() < .003 + L * .058) return 1; return gap < 90 && p.wind < .1 && Math.random() < .004 ? tap() : 0;
}

/* ---------- drawing ---------- */
const KEYCAP = ['W', '↑'].map((k, i) => cache(() => stamp(50, 54, (c) => { gBox(c, 2, 6, 46, 46, 11, i ? '#1f8f96' : '#c65310'); gBox(c, 5, 3, 40, 40, 9, i ? '#48cbd2' : '#ff9a52'); text(c, k, 25, 24, 26, '#fff', 'center', '#0007'); })));
let warmT = 0, shX = 0, shY = 0; // where the shaking has moved the stage
const redness = (p) => (p.q > .18 ? Math.min(REDS, Math.round(p.q * REDS)) : 0);
function drawMan(c, p) {
  const k = p.pic(), s = p.s, d = p.dir, r = p.r, leg = p.leg, air = p.mode !== 'yer', t = Loop.tick, sh = p.q > .72 ? (p.q - .6) * 5 + (p.lim - p.ch < 15 ? 3 : 0) : 0, ox = p.x + (sh ? rnd(-sh, sh) : 0), oy = p.y + (sh ? rnd(-sh, sh) : 0), ca = Math.cos(p.a), sa = Math.sin(p.a); arm(c, p, k, 1, d, r);
  const sx = (r * 2 / BEL) * (1 - p.w1), sy = (r * 2 / BEL) * (1 + p.w1), low = r * .96 * (1 + p.w1 * .6) + leg;
  // legs, shorts (the far arm is already there)
  const kick = p.mode === 'serbet' || p.ko || p.mode === 'dus' || p.mode === 'balon' || p.onEdge; for (const i of [1, 0]) { const f = kick ? Math.sin(t * .55 + i * PI) : air ? (i ? .7 : -.7) : Math.sin(p.ph + i * PI), lift = kick ? 6 + f * 7 : air ? 2 : Math.max(0, f) * 9 * (Math.abs(p.vu) > .3 || !p.ch ? 1 : 0), fx = (i ? 20 : -20) * s * (p.ch > 9 ? 1.2 : 1) + (air || kick ? f * 7 : Math.cos(p.ph + i * PI) * 7) * s * d; { const an = (kick ? f * .5 : air ? .35 * d : Math.max(0, f) * -.3 * d), y = low - lift * s + (air ? 6 * s : 0), q = turned(k.shoe, p.a + an, d < 0); flat(c, q, fx * ca - y * sa + ox + q.x0, fx * sa + y * ca + oy + q.y0); } if (!i) { const y = low - 48 * s, q = turned(k.shorts, p.a, d < 0); flat(c, q, -y * sa + ox + q.x0, y * ca + oy + q.y0); } }
  c.save(); c.translate(ox, oy); c.rotate(p.a);
  // belly
  // (small leans are left out: an upright picture is much quicker to paint than a turned one)
  const spin = p.ko || p.mode === 'dus' || p.mode === 'balon' || p.mode === 'serbet'; {
  const red = redness(p), w2 = Math.abs(p.w2) < .045 ? 0 : p.w2 - sgn(p.w2) * .045, R2 = R0 * s; if (!spin && !red && !w2 && Math.abs(p.a) < .1 && Math.abs(p.w1) < .03 && Math.abs(r - R2) < 1.6) { const q = turned(k.rest, 0, d < 0); c.restore(); flat(c, q, ox - R2, oy - R2); c.save(); c.translate(ox, oy); c.rotate(p.a); } else { // (at rest: a straight copy)
  c.save(); if (!spin) c.rotate(-clamp(p.a, -.1, .1)); if (w2) c.transform(1, 0, w2, 1, 0, 0); c.scale(sx * d, sy); c.drawImage(k.belly[red], -BEL / 2, -BEL / 2, BEL, BEL); c.restore(); } }
  // head
  const hw = k.head[0].w, hh = k.head[0].h, puf = p.q * .2, z = YUZ[p.kim]; c.save(); c.translate(d * 5 * s - p.w2 * r * .8, -r * .86 * (1 + p.w1 * .8) + p.hy); let turn; { const v = p.ha * d + (p.joy ? Math.sin(t * .24) * .16 : 0) + (p.stun > 8 ? Math.sin(t * .4) * .1 : 0), all = Math.atan2(Math.sin(p.a + v), Math.cos(p.a + v)); c.rotate((turn = v - (spin ? 0 : clamp(all, -.07, .07)))); } const hs = clamp(p.sq * .8 + p.hy * .008, -.3, .34); const kx = 1 + puf + hs, ky = 1 - hs + puf * .4 + (p.mode === 'dus' ? .14 : 0), hx = -hw / 2, hy = -hh * .9; const still = !spin && (scale <= 1 || Math.abs(M.zoom - 1) < .003) && !p.q && Math.abs(hs) < .02 && Math.abs(p.a + turn) < .02; if (still) { const q = turned(k.head[0], 0, d < 0), dx = d * 5 * s - p.w2 * r * .8, dy = -r * .86 * (1 + p.w1 * .8) + p.hy; c.save(); c.setTransform(scale, 0, 0, scale, shX, shY); flat(c, q, ox + dx * ca - dy * sa + q.x0, oy + dx * sa + dy * ca + q.y0); c.restore(); } c.scale(d * kx, ky); if (!still) c.drawImage(k.head[redness(p)], hx, hy, hw, hh);
  for (let i = 0; i < p.lumps; i++) { const q = 30 * s; c.drawImage(P.sis(), hx + hw * [.42, .7, .16][i] - q / 2, hy + hh * [.04, .12, .2][i] - q * .6, q, q); }
  if (p.syrup) { c.globalAlpha = Math.min(1, p.syrup / 40); c.drawImage(P.serbet(), hx + hw * .1, hy - 3, hw * .84, hw * .42); c.globalAlpha = 1; } if (p.hat) c.drawImage(P.baklava(), hx + hw * .5 - 29, hy - 30, 58, 46); if (p.fes) c.drawImage(P.fes(), hx + hw * .5 - 50, hy - 48, 92, 71);
  const wide = p.q > .55 ? .9 + p.q * .5 : p.pop && !p.stun ? 1.15 + Math.min(1, p.pop / 24) * .55 : 0, diz = p.stun > 8 || (p.dizzy && !p.pop); if (wide || diz) for (const i of [3, 0]) { const e = z[i + 2] * hw * (wide || 1.25) * 1.1, ex = hx + hw * z[i], ey = hy + hh * z[i + 1]; if (wide) c.drawImage(P.goz(), ex - e, ey - e, e * 2, e * 2); else { c.save(); c.translate(ex, ey); c.rotate(t * .2 * (i ? 1 : -1)); c.drawImage(P.donuk(), -e, -e, e * 2, e * 2); c.restore(); } }
  if (diz || p.ko > 4) c.drawImage(P.dil(), hx + hw * z[6] - 7, hy + hh * z[7] - 4, 17 * s, (26 + Math.sin(t * .5) * 5) * s); if (p.q > .35 || p.onEdge) for (let i = 0; i < 3; i++) { const v = (t * .05 + i * .33) % 1; c.globalAlpha = 1 - v; c.drawImage(P.ter(), hx + hw * [.05, .5, .92][i] - 6 + (i - 1) * v * 26, hy - 6 - Math.sin(v * PI) * 22, 12, 18); } c.globalAlpha = 1; c.restore(); c.restore(); arm(c, p, k, 0, d, r);
  if ((p.dizzy || p.ko > 8) && p.mode !== 'dus') { const h = p.headAt(); for (let i = 0; i < 3; i++) { const a = t * .15 + i * TAU / 3; star(c, h.x + Math.cos(a) * 34 * s, h.y - h.r * .9 + Math.sin(a) * 9, 7); } }
}
/* i 0 = near arm at the back, 1 = far arm in front of the face */
function arm(c, p, k, i, d, r) { const side = (i ? 1 : -1) * d, z = p.arms[i].a, g = k.arm[z > .5 || z < -.7 ? 1 : 0], q = turned(g, p.a - z * side, side < 0), lx = side * r * .72 - p.w2 * r * .4, ly = -r * .42 * (1 + p.w1), cs = Math.cos(p.a), sn = Math.sin(p.a); c.drawImage(q, snap(p.x + lx * cs - ly * sn + q.x0), snap(p.y + lx * sn + ly * cs + q.y0), q.width / scale, q.height / scale); }
function shadowOf(c, p) { if (!alive(p)) return; const [u, h] = spot(p.x, p.y); if (Math.abs(u) > M.L || h < 0) return; const k = clamp(1 - (h - p.r) / 320, .3, 1); c.globalAlpha = .4 * k; c.fillStyle = '#2a0d02'; c.beginPath(); c.ellipse(u, 4, p.r * .85 * k + 8, 9 * k, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
/* same as in the engine, but words that stand still are copied straight */
function drawWords(c) { for (const w of WORDS) { const k = w.t < 7 ? .5 + w.t / 10 + (w.t < 5 ? .15 : 0) : 1, i = w.img, y = w.y - w.t * .35; c.globalAlpha = w.t > w.m - 10 ? (w.m - w.t) / 10 : 1; if (k !== 1) c.drawImage(i, w.x - (i.w * k) / 2, y - (i.h * k) / 2, i.w * k, i.h * k); else c.drawImage(i, snap(w.x - i.w / 2), snap(y - i.h / 2), i.width / scale, i.height / scale); } c.globalAlpha = 1; }
/* a place on a whole screen point: straight pictures are then copied, not smoothed, which is much quicker */
const snap = (v) => Math.round(v * scale) / scale;
function draw(c) {
  if (!M || !M.men.length) return; const r = M.rule, t = Loop.tick;
  shX = shY = 0; if (shake > .4) { const m = c.getTransform(); c.setTransform(scale, 0, 0, scale, (shX = m.e | 0), (shY = m.f | 0)); } // whole points, or every straight copy turns into a smoothed one
  if (!M.idle) scoreOnWall();
  for (const f of M.fans) { const p = f.p(), y = Math.round((f.y + f.j * 1.6) * scale), h = Math.min(p.height, Math.round(f.end * scale) - y); c.drawImage(p, 0, 0, p.width, h, snap(f.x - p.w / 2), y / scale, p.width / scale, h / scale); }
  c.save(); if (scale > 1 && Math.abs(M.zoom - 1) > .002) { // (no zoom at low sharpness: it would smooth every picture again)
    const x = M.at || W / 2; c.translate(x, 330); c.scale(M.zoom, M.zoom); c.translate(-x, -330); }
  trayAt(c, M.L / L0, (r.worth ? 'altin' : M.tray) + (r.stick ? 'bal' : r.slip ? 'yag' : '')); c.save(); c.translate(PV.x, PV.y); c.rotate(M.th); for (const p of M.men) shadowOf(c, p); c.restore();
  for (const f of M.items) if (!f.off) item(c, f); const men = M.men.slice().sort((a, b) => (a.mode === 'yer' ? 0 : 1) - (b.mode === 'yer' ? 0 : 1)); if (r.rope) ropeDraw(c);
  for (const p of men) drawMan(c, p); for (const f of M.items) if (f.off) item(c, f);
  for (const w of M.waves) { const q = w.t / 40, h = Math.sin(Math.min(1, q * 1.5) * PI) * 150 * w.k; if (h > 2) c.drawImage(P.sicrama(), w.x - 130 * w.k * (1 + q * .3), SY + 10 - h, 260 * w.k * (1 + q * .3), 162 * w.k * (1 + q * .3)); }
  { const p = wave(); c.drawImage(p, snap(-145 + ((t * .8) % 140)), snap(SY - 7), p.width / scale, p.height / scale); } for (const w of M.waves) { c.strokeStyle = 'rgba(255,245,200,.8)'; c.globalAlpha = 1 - w.t / 40; c.lineWidth = 3; c.beginPath(); c.ellipse(w.x, SY + 9, 40 + w.t * 5 * w.k, 5 + w.t * .22, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } c.restore();
  if (M.round === 1 && !M.idle && !M.wait) for (const p of M.men) if (p.team < humans && !p.used && p.mode === 'yer') { const h = p.headAt(), k = KEYCAP[p.team](), y = h.y - h.r - 40 + Math.sin(t * .14) * 5; c.drawImage(k, h.x - k.w / 2, y - k.h / 2, k.w, k.h); }
  { const w = WORDS.splice(0); drawFx(c); WORDS.push(...w); drawWords(c); } if (!M.idle) { { const a = Banner.a; if (a) { const x = W / 2 - a.w / 2, y = 130 - a.h / 2; c.translate(snap(x) - x, snap(y) - y); } Banner.draw(c); } }
  // quiet moment: turn one more picture for the next tumble
  if (scale <= 1 && t !== warmT && (M.t < 70 || (t % 2 === 0 && FX.length < 12 && !WORDS.length && M.men.every((p) => !p.ko)))) { warmT = t; warmTray(); }
}
/* the score bar is painted into the backdrop and only again when it changes: one big see-through picture less in every frame */
let wall = null, wallKey = '';
function scoreOnWall() {
  const key = sizeNo + M.sc.join() + M.teams.map((q) => q.kim[0] + q.kit + q.ad).join(), b = bgCv.getContext('2d'), x = Math.floor(288 * scale), w = Math.ceil(384 * scale), h = Math.ceil(70 * scale); if (wall && wallKey === key) return;
  b.setTransform(1, 0, 0, 1, 0, 0); if (!wall) { wall = document.createElement('canvas'); wall.width = w; wall.height = h; wall.getContext('2d').drawImage(bgCv, x, 0, w, h, 0, 0, w, h); } else b.drawImage(wall, x, 0); b.setTransform(scale, 0, 0, scale, 0, 0); Bar.draw(b, M.teams, M.sc); b.setTransform(scale, 0, 0, scale, 0, 0); wallKey = key;
}
const item = (c, f) => (f.k === 'koyun' ? put(c, P.koyun(), f.x, f.y, f.a, f.d) : put(c, P[f.k](), f.x, f.y, f.a));
function ropeDraw(c) { const a = M.men.find((p) => p.team === 0), b = M.men.find((p) => p.team === 1), dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy), n = 8, sag = Math.max(0, 1 - d / M.rule.rope) * 70, pt = (t) => [a.x + dx * t, a.y + 24 + dy * t + Math.sin(t * PI) * sag], p = P.ip(); for (let i = 0; i < n; i++) { const [x, y] = pt(i / n), [x2, y2] = pt((i + 1) / n), l = hyp(x2 - x, y2 - y); c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x)); c.drawImage(p, 0, -6, l + 2, 13); c.restore(); } }
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const small = (p, w, h) => { const k = document.createElement('canvas'); k.width = w * 1.5; k.height = h * 1.5; k.getContext('2d').drawImage(p, 0, 0, w * 1.5, h * 1.5); return `<img src="${k.toDataURL()}" alt="" style="height:46px;width:${w > 90 ? 92 : 74}px;object-fit:contain">`; };
const RV = (kim, kit, place, level, note, kemer = 'beyaz') => ({ kim: [kim], kit, place, level, note, kemer });
function boot() {
  fit(); const kad = V.kadro; V.kadro = () => kad().replace('Takımları seç', 'Güreşçileri seç').replace('Takımını seç', 'Güreşçini seç');
  Menu({
    id: 'gobek-guresi', title: 'Göbek Güreşi', logo: 'Göbek<em>Güreşi</em>', team: 1, act: {}, balls: KEMER, ballsName: 'Kemerler', icon: (k) => small(belt[k](), 74, 28), extra: [{ name: 'Tepsiler', list: TEPSI, icon: (k) => small(tray[k](), 100, 11) }],
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Basılı tut: şiş. Bırak: fırla. Kısa bas: zıpla. Çok şişersen patlarsın!',
    daily: [['serbet', 10, 'Rakibi 10 kez şerbete düşür'], ['kontra', 5, '5 saldırıyı göbeğinle sektir'], ['ezme', 6, '6 kez kafasına otur'], ['tam', 6, '6 kez kıpkırmızıyken fırla'], ['kurtul', 3, 'Kenardan 3 kez kurtul'], ['tahta', 3, 'Rakibi 3 kez tepsiyle fırlat']],
    stats: [['serbet', 'Şerbete düşen'], ['kontra', 'Sektirme'], ['ezme', 'Kafaya oturma'], ['tahta', 'Tahterevalli'], ['kurtul', 'Son anda'], ['pat', 'Patlama']],
    rivals: [RV('tosun', 'kirmizi', 'pazar', .05, 'Uykusu var'), RV('panik', 'mavi', 'pazar', .14, 'Hep erken bırakır'), RV('limon', 'yesil', 'pazar', .23, 'Ekşi ama hızlı'), RV('kaleci', 'mor', 'sahil', .32, 'Çok yükseğe zıplar', 'siyah'), RV('bilgin', 'mavi', 'sahil', .41, 'Açını hesaplar', 'kirmizi'), RV('kirpi', 'pembe', 'sahil', .5, 'Kafana oturur', 'siyah'), RV('portakal', 'siyah', 'pazar', .58, 'Yuvarlanıp gelir', 'kirmizi'), RV('tarik', 'mavi', 'vapur', .66, 'Göz açtırmaz', 'mavi'), RV('pilot', 'kirmizi', 'vapur', .74, 'Kalkışa hazır', 'mor'), RV('yilan', 'turkuaz', 'sahil', .83, 'Sinsi sinsi bekler', 'mavi'), RV('koca', 'mor', 'vapur', .92, 'Göbeği duvar gibi', 'mor'), RV('tahta', 'altin', 'pazar', 1, 'Son patron', 'altin')],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load(['o-' + k[0], 'o-' + k[1], 'f-turuncu', 'f-turkuaz']).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .7, rule0: pick(RULES).id, place: 'pazar', teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '', kemer: 'altin' }] }, true); humans = 0; } }); },
    start(o) { humans = DEMO ? 0 : o.humans; o.rule0 = o.rule; o.teams[0].kemer = Mine.ball; o.teams[1].ad = o.teams[1].ad.replace(' Kafa', ''); if (o.mode === 'turnuva') { const v = Def.rivals.find((q) => q.kim[0] === o.teams[1].kim[0]); o.teams[1].kemer = v ? v.kemer : 'beyaz'; } else o.teams[1].kemer = pick(Object.keys(KEMER)); o.boss = o.mode === 'turnuva' && o.teams[1].kim[0] === 'tahta'; newMatch(o, false); }
  });
}
load(['o-koca', 'f-siyah', 'a-pazar', 'gobek', 'tepsi', 'tepsi-ayak', 'baklava', 'kemer', 'karpuz', 'koyun', 'fes', 'serbet-sicrama']).then(boot);
