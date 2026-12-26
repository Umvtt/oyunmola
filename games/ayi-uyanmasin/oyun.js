'use strict';
/* Ayı Uyanmasın. Two thieves, one giant sleeping bear, one button: hold to sneak (the longer, the faster and louder), let go to freeze.
   Order of files: resimler.js pictures, hirsiz.js the thief, kural.js the acts, then this one. */
const BX = 572, BY = 524, EYE = [BX + 74, BY - BH + 122], NOSE = [BX + 40, BY - BH + 186], ACT = 780, LASTACT = 900, FIRST = 660, NACT = 6;
let M = null, ZORLA = null; // ZORLA = 'ordek' forces every act (for tests)
const bag = Bag(RULES.filter((r) => !r.last)), rule = () => M.rule;

function newMatch(o, idle) {
  const B = { st: 'uyku', t: 0, m: 38, rate: .26, fake: 70, x: 0, hop: 0, a: 0, sq: 0, vq: 0, flip: 0, br: 0, per: 150, bub: 0, lx: 560, tgt: null, stay: 0, hops: 0, z: [], ear: 0, big: 0, eye: 0 };
  M = { ...o, idle, B, sc: [0, 0], coins: 0, t: 0, act: 0, actT: 0, rule: RULES[0], over: 0, left: 0, extra: 0, paw: null, fly: [], nuts: [], pats: [], stains: [], says: [], stealCd: 0, dark: null, hits: [0, 0], wait: 0 };
  M.men = o.teams.map((t, k) => new Hirsiz({ team: k, lane: 1 - k, kim: t.kim[0], kit: t.kit, s: SIZES[1 - k], hat: hatOf(k, o, idle) }));
  M.men.forEach((p, k) => { p.pic(); p.ai = newBrain(o.habit && k ? o.habit : null); p.nutCd = 0; p.wood = o.boss && k; p.luck = o.humans === 1 && !k ? 5 + Math.max(0, .36 - o.level) * 52 : 5; });
  M.world = { slip: 0, speed: 1, wait: 0, idle, take, drop: dropJar, stepped, thud, states: STATES };
  M.left = FIRST + ACT * (NACT - 2) + LASTACT; M.total = M.left; FX.length = WORDS.length = 0; background(cavePaint); nextAct(true); if (!idle) Snd.whistle();
}
const hatOf = (k, o, idle) => { const all = Object.keys(HATS); const h = idle || o.humans === 0 ? pick(all) : k === 0 && o.humans === 1 ? Mine.ball : k === 0 ? Mine.ball : o.humans === 2 ? 'yok' : o.hat || pick(all); return h === 'yok' ? null : h; };
function cavePaint(c) { const i = IMG['a-magara']; if (has('a-magara')) { const k = Math.max(W / i.width, H / i.height); c.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); } else paintCave(c); softShadow(c, BX + 205, BY - 6, 190, 20, .34); if (M && M.dark) { c.fillStyle = 'rgba(8,4,12,.9)'; c.fillRect(0, 0, W, H); } }
function nextAct(first) {
  const old = M.rule; if (!first && old.off) old.off(M); M.act++; const last = M.act >= NACT;
  const r = M.rule = first ? RULES.find((q) => q.id === (ZORLA || M.rule0)) || RULES[0] : ZORLA ? RULES.find((q) => q.id === ZORLA) : last ? RULES[RULES.length - 1] : bag();
  M.actT = first ? FIRST : last ? LASTACT : ACT; M.wind = 0; M.world.slip = r.slip || 0; M.world.speed = r.speed || 1; M.world.box = r.box || 0; if (!!M.dark !== !!r.dark) { M.dark = r.dark || 0; bgOld = true; if (r.dark) Snd.tone(300, 60, .4, 'square', .08); }
  const B = M.B; if (B.st !== 'kizgin') { B.st = 'uyku'; B.t = 0; B.all = 0; } B.m = Math.min(B.m, 25); if (!r.nolook || r.id !== 'gezer') { B.hop = 0; } if (B.x) B.back = 1;
  M.men.forEach((p) => { p.size(r.tiny || 1); p.lit = p.seen = 0; }); if (r.on) r.on(M); if (!first || r.id !== 'normal' || !M.idle) Banner.show(r.ad, r.alt); if (!first && !M.idle) { Snd.fanfareS(); }
}
Snd.fanfareS = function () { [[392, 0], [523, .08], [659, .16]].forEach(([f, at]) => { this.tone(f, f, .14, 'triangle', .12, at); }); };

/* ---------- jars ---------- */
function take(p) { const gold = M.gold; if (gold) { M.gold = 0; word('ALTIN!', p.x, p.FL - 210, 32, '#ffd23e'); Snd.coin(); } p.jars.push({ gold: gold ? 1 : 0, pop: 9 }); p.tilt += rnd(-.02, .02); p.bend = 7; const n = p.jars.length; Snd.tone(300 + n * 90, 340 + n * 100, .1, 'triangle', .2); Snd.noise(.03, .12, 3000); if (n >= 3) word(n >= p.cap ? 'DOLDU!' : n + '!', p.x - 30, p.FL - 170 * p.s - n * 26, 18 + n * 4, '#ffd23e', 34); M.pile = 6; }
function smash(x, y, gold, fl) { Snd.splat(); Snd.noise(.12, .22, 6000, 3500, 'highpass'); bits(x, y, 9, gold ? ['#ffe14d', '#fff6b0'] : ['#ffae1a', '#ffd257', '#c9743a', '#fff0d2'], 7, .3, 9, 46); if (fl) { M.stains.push({ x, y: fl, t: 0 }); if (M.stains.length > 9) M.stains.shift(); } }
function dropJar(p, i) { const [x, y] = p.jarAt(i), g = p.jars.splice(i, 1)[0]; M.fly.push({ k: 'fall', x, y, vx: p.vx * .4 + sgn(p.tilt || -p.dir) * 1.5, vy: -2, a: 0, gold: g.gold, fl: p.FL, p }); word('HOP!', x, y - 20, 22); }
const worth = (g) => (g.gold ? 3 : 1) * (M.rule.worth || 1);
function deliver(p) { const n = p.jars.length; if (n) { p.jars.forEach((g, i) => { const [x, y] = p.jarAt(i); M.fly.push({ k: 'in', x, y, x0: x, y0: y, t: -(n - 1 - i) * 5, v: worth(g), gold: g.gold, team: p.team, last: i === 0, n }); }); p.jars = []; if (p.team === 0) { count('kup', n); if (n >= 4) count('kule'); } } p.dir = 1; p.g = Math.min(p.g, .35); p.ai.goal = 0; }
function flying() {
  for (let i = M.fly.length; i--;) { const f = M.fly[i];
    if (f.k === 'fall') { f.vy += .5; f.x += f.vx; f.y += f.vy; f.a += .15; if (f.y > f.fl - 10) { smash(f.x, f.fl - 12, f.gold, f.fl); if (!f.mute) word('ŞANGIR!', f.x, f.fl - 60, 28, '#ffd257'); M.B.m += M.rule.nolook || f.mute !== undefined ? 0 : 26; f.p.loud = 8; quake(4); M.fly.splice(i, 1); } }
    else { f.t++; if (f.t < 0) continue; const k = f.t / 18, bx = 48, by = FLOORS[1 - f.team] - 44; f.x = mix(f.x0, bx, k); f.y = mix(f.y0, by, k) - Math.sin(k * PI) * 60; if (k >= 1) { M.fly.splice(i, 1); addScore(f.team, f.v); M.bk = [f.team, 8]; Snd.tone(780 + (M.sc[f.team] % 6) * 110, 1000 + (M.sc[f.team] % 6) * 130, .12, 'square', .06); bits(bx, by, 4, ['#ffd23e', '#ffae1a'], 5, .25, 7, 30); if (f.last) { const c = KITCOL[M.teams[f.team].kit]; word('+' + M.gain[f.team], 118, by - 90, Math.min(64, 34 + M.gain[f.team] * 4), '#ffd23e', 60); M.gain[f.team] = 0; if (f.n >= 3) { Snd.cheer(.5); bits(bx + 20, by - 20, 18, [c, '#ffd23e', '#fff'], 9, .2, 8, 70); } } } } }
}
function addScore(k, v) { (M.gain ||= [0, 0])[k] += v; if (M.over) return; M.sc[k] += v; if (k === 0 && M.humans === 1) M.coins = Math.min(24, M.coins + .5 * v); if (M.extra) finish(k); }

/* ---------- noise ---------- */
function stepped(p, v) {
  const tiny = M.rule.tiny ? 2 : 1; p.note = ((p.note || 0) + 1) % 12; const f = TUNE[p.note] * (p.team ? .75 : 1.5) * tiny, soft = v < 2.9;
  Snd.tone(f, f * .99, .13, 'triangle', soft ? .075 : .05); if (!soft) { Snd.tone(120, 60, .07, 'sine', .1 + v * .03); Snd.noise(.04, .05 + v * .012, 700); if (v > 4.3) puff(p.x - p.dir * 14, p.FL, 2); if (p.jars.length) Snd.noise(.03, .03 * p.jars.length, 5200, 4000, 'bandpass', 4); }
  if (!M.idle && M.pats.length < 9) M.pats.push({ x: p.x + rnd(-10, 10), y: p.FL + 14, k: soft ? 0 : v < 4.4 ? 1 : 2, t: 0 });
}
const patPics = [['tıp', 15, '#d8b48c'], ['pat', 19, '#ffd9a0'], ['GÜM', 25, '#ff8a4a']].map(([s, z, col]) => cache(() => textStamp(s, z, col)));
function say(s, x, y) { M.says.push({ img: textStamp(s, 17, '#fff', '#7a2c06'), x: clamp(x, 60, W - 60), y, t: 0 }); if (M.says.length > 4) M.says.shift(); }
function thud(p) { smashAll(p); puff(p.x, p.FL, 6); }
function smashAll(p) { p.jars.forEach((g, i) => { const [x, y] = p.jarAt(i); M.fly.push({ k: 'fall', x, y, vx: rnd(-7, 2), vy: rnd(-9, -3), a: 0, gold: g.gold, fl: p.FL, p, mute: i }); }); p.jars = []; }
/* a mean little nut against the bear's nose */
function throwNut(p) { if (p.nutCd || !p.free || M.rule.nolook || M.over) return; p.nutCd = 420; M.nuts.push({ x0: p.hands[0].x, y0: p.hands[0].y - 20, t: 0, p, x: 0, y: 0 }); p.hands[0].y -= 40 * p.s; p.hands[0].x += 30 * p.s; Snd.throw(); }
function nuts() { for (let i = M.nuts.length; i--;) { const n = M.nuts[i], k = ++n.t / 30; n.x = mix(n.x0, NOSE[0] + M.B.x, k); n.y = mix(n.y0, NOSE[1], k) - Math.sin(k * PI) * 130; if (k >= 1) { M.nuts.splice(i, 1); const B = M.B; B.vq = -.05; word('TAK!', n.x - 20, n.y - 40, 36, '#ffd257'); Snd.bonk(); sparks(n.x, n.y, 8); if (B.st === 'uyku' || B.st === 'sahte') { B.m += 58; B.nut = 240; M.sab = n.p; const o = M.men[1 - n.p.team]; o.loud = Math.max(o.loud, 6); n.p.loud = 0; } } } if (M.B.nut) M.B.nut--; }

/* ---------- the bear ---------- */
const other = (p) => M.men[1 - p.team];
function sleepAgain(m = 0) { const B = M.B; B.st = 'uyku'; B.t = 0; B.m = m; B.rate = rnd(.2, .34); B.fake = Math.random() < .55 ? rnd(30, 80) : 999; B.br = .5; B.sq = -.04; B.vq = -.03; B.all = 0; for (const p of M.men) { if (p.lit > 14 && p.free) fooled(p); p.lit = p.seen = 0; } }
function fooled(p, s) { word(s || pick(['YUTTU!', 'KANDI!', 'YEDİ!']), p.x, p.FL - 205 * p.s, 28, '#7be495'); Snd.tone(660, 990, .12, 'triangle', .1); if (p.team === 0) { count('yuttu'); if (M.humans === 1 && M.coins < 30) M.coins++; } }
const EDGE = 100;
function bear() {
  const B = M.B, r = M.rule, loud = M.men.reduce((s, p) => { const v = Math.abs(p.vx); p.loud = Math.max(p.loud * .975, p.free ? v : 0); return s + (r.quiet || !p.free || M.over ? 0 : Math.pow(clamp((v - 2.5) / 2.8, 0, 1.3), 1.2) * .56 * p.quiet * (1 + p.jars.length * .1)); }, 0); B.t++;
  B.vq += -B.sq * .12; B.vq *= .86; B.sq = clamp(B.sq + B.vq, -.3, .3); if (B.back) { B.x += (0 - B.x) * .12; B.hop = -Math.abs(Math.sin(M.t * .25)) * 22; if (Math.abs(B.x) < 4) { B.x = 0; B.hop = 0; B.back = 0; B.flip = 0; quake(8); } }
  if (!r.nolook || r.id === 'gaz') B.a *= r.id === 'gaz' ? 1 : .85;
  if (B.st === 'uyku') {
    // snoring: deep and slow, or shallow and nervous. The bubble at the nose shows it
    const d = clamp(1 - B.m / 100, 0, 1), was = B.br; B.br = (B.br + 1 / mix(92, 165, d)) % 1; B.bub += ((.35 + .65 * (.5 - .5 * Math.cos(B.br * TAU))) * mix(.45, 1, d) - B.bub) * .2;
    if (was > B.br) { if (!M.idle) { Snd.noise(.95 * mix(.7, 1, d), .24 * mix(.5, 1, d), 150, 420, 'bandpass', 2.2, 0, .5); for (let i = 0; i < 6; i++) Snd.tone(62 + i, 56 + i, .1, 'sawtooth', .05 * mix(.5, 1, d), i * .13); } }
    if (was < .5 && B.br >= .5) { if (!M.idle) { Snd.noise(.8, .13, 900, 300, 'bandpass', 1.5, 0, .25); Snd.tone(180, 90, .6, 'sine', .035); } B.z.push({ t: 0, x: rnd(-8, 8), k: B.m > 72 ? 2 : B.m > 40 ? 1 : 0, s: mix(.5, 1.15, d) }); if (B.z.length > 4) B.z.shift(); }
    if (M.over) return; if (!r.nolook) { B.m += B.rate * (r.wake || 1) + loud; if (B.m > B.fake && B.m < 88) { B.fake = 999; B.st = 'sahte'; B.t = 0; B.kind = pick(['kasi', 'gul', 'konus', 'goz', 'don']); B.dur = rnd(44, 70); alarm(); } else if (B.m >= 100) { B.st = 'uyari'; B.t = 0; B.dur = rnd(34, 62); alarm(); } }
  } else if (B.st === 'uyari') { B.ear = Math.sin(B.t * .9) * .5; if (B.t % 9 === 0) B.vq = .012; if (B.t > B.dur) openEye(); }
  else if (B.st === 'sahte') { fakes(B); if (B.t > B.dur) { B.st = 'uyku'; B.t = 0; B.br = .5; B.eye = 0; B.a = 0; } }
  else if (B.st === 'bak') look(B, r);
  else if (B.st === 'kizgin') { if (!M.paw && B.t > 26) sleepAgain(); }
  for (let i = B.z.length; i--;) if (++B.z[i].t > 110) B.z.splice(i, 1);
}
function alarm() { const B = M.B; Snd.noise(.22, .34, 300, 1300, 'bandpass', 2.5); Snd.tone(140, 260, .16, 'sawtooth', .09); Snd.tone(1500, 2600, .05, 'sine', .1, .05); ring(NOSE[0] + B.x, NOSE[1], 50, '#cfefff'); B.bub = 0; B.sq = .04; word(pick(['Hmpf?', 'Hınk?', 'Mırr?', 'Ha?']), 640, 150, 30, '#fff', 40); }
function fakes(B) {
  const t = B.t; if (B.kind === 'kasi') { if (t > 14) { B.a = Math.sin(t * .8) * .02; if (t % 7 === 0) Snd.noise(.05, .1, 2600, 1800); } }
  else if (B.kind === 'gul') { if (t > 12 && t % 9 === 0) { B.vq = .025; Snd.tone(210 - t, 170 - t, .08, 'sawtooth', .1); } if (t === 14) say('hi hi hi...', 650, 200); }
  else if (B.kind === 'konus') { if (t === 14) { say(pick(['bal...', 'anne...', 'beş dakika daha...', 'o benim balım...', 'bugün okul yok...']), 650, 200); for (let i = 0; i < 4; i++) Snd.tone(rnd(110, 160), rnd(90, 140), .11, 'sawtooth', .08, i * .13); } }
  else if (B.kind === 'goz') { B.eye = t > 16 && t < 30 ? 1 : 0; if (t === 16) Snd.tone(300, 900, .06, 'sine', .12); if (t === 30) Snd.tone(500, 160, .14, 'sine', .1); }
  else if (t === 14) { B.vq = -.06; B.a = .05; Snd.tone(80, 40, .2, 'sine', .3); } if (B.kind === 'don') B.a *= .95;
}
function openEye() { const B = M.B; B.st = 'bak'; B.t = 0; B.vq = .035; const f = M.men.filter((p) => p.free).sort((a, b) => b.loud - a.loud || Math.random() - .5); B.tgt = f[0] || M.men[0]; B.stay = rnd(30, 50); B.hops = Math.random() < .75 ? 1 : 2; B.lx = 520; B.twice = Math.random() < .28 ? 1 : 0; B.gone = 0; Snd.tone(220, 880, .1, 'square', .1); Snd.tone(880, 860, .25, 'triangle', .12, .09); quake(3); M.men.forEach((p) => { p.lit = p.seen = 0; if (p.free && p.still && p.still < 16 && p.x > p.home + 25) { word('SON ANDA!', p.x, p.FL - 200 * p.s, 24, '#7fe3ff'); if (p.team === 0) count('sonanda'); } }); }
function look(B, r) {
  if (!B.all) {
    if (B.gone) { if (--B.gone === 0) { B.t = 0; Snd.tone(300, 1100, .07, 'square', .1); B.vq = .03; word('HA!', 640, 170, 40, '#ffd23e', 30); B.stay = rnd(18, 30); B.hops = 0; } return; }
    const g = B.tgt; B.lx += clamp((g.px - B.lx) * .16, -24, 24);
    if (Math.abs(g.px - B.lx) < 60 && --B.stay <= 0) { if (B.hops-- > 0 && other(g).free) { B.tgt = other(g); B.stay = rnd(24, 44); } else if (B.twice) { B.twice = 0; B.gone = 15 + (Math.random() * 12 | 0); Snd.tone(500, 160, .14, 'sine', .1); return; } else return sleepAgain(); }
    for (const q of M.men) { if (q !== g && q.free && (Math.abs(q.vx) > 1.2 || q.load) && Math.abs(q.px - B.lx) > EDGE && !sly(q)) { if ((q.att = (q.att || 0) + 1) > 9) { B.tgt = q; B.stay = Math.max(B.stay, 24); q.att = 0; } } else q.att = 0; }
    if (B.t > 260) return sleepAgain();
  }
  if (B.t < 5) return;
  for (const p of Math.random() < .5 ? M.men : [M.men[1], M.men[0]]) { if (!p.free || (!B.all && Math.abs(p.px - B.lx) > EDGE)) { p.lit = 0; continue; } p.lit++; if (p.lit % 22 === 8 && !M.dark) FX.push({ k: 0, x: p.x + p.dir * -14, y: p.FL - 150 * p.s, vx: -p.dir, vy: -1, g: .12, s: 3.4, t: 0, m: 20, c: '#a9e4ff' }); if (p.moving && !sly(p)) { if (++p.seen >= p.luck) return caught(p); } else p.seen = Math.max(0, p.seen - .4); }
}
/* under a box, or made of wood: slow steps are not noticed */
const sly = (p) => (M.rule.box || p.wood) && Math.abs(p.vx) < 2.9 && !p.load;

function caught(p, how, say0) {
  const B = M.B; if (!p.free || M.over) return; M.hits[p.team]++; B.st = 'kizgin'; B.t = 0; B.eye = 0; B.vq = .05; B.a = B.sway = 0; B.hop = Math.min(0, B.hop); p.m = 'kork'; p.t = 0; p.cub && (p.cub = 0); p.load = 0; p.pose = null; p.still = 0; p.lit = 0; M.men.forEach((q) => (q.seen = 0));
  word(say0 || 'GÖRDÜ!', p.x, p.FL - 215 * p.s, 46, '#ff6a4a', 24); Snd.tone(180, 90, .5, 'sawtooth', .22); Snd.noise(.5, .4, 500, 200, 'bandpass', 1.2); Snd.tone(1200, 1900, .1, 'square', .08); freeze(5); quake(7);
  if (B.nut && M.sab && M.sab !== p) { word('SABOTAJ!', other(p).x, other(p).FL - 215, 34, '#ffd257', 70); if (M.sab.team === 0) { count('findik'); M.coins++; } B.nut = 0; }
  const k = how || (p.x > 470 && Math.random() < .6 ? 'kap' : pick(['vur', 'vur', 'vur', 'ez', 'cam'])); M.paw = { k, p, t: 0, x: 700, y: 330, sx: B.x };
}
const hugAt = () => [BX + 130 + M.B.x, BY - 112];
function paw() {
  const q = M.paw; if (!q) return; const p = q.p, t = ++q.t, cx0 = p.x, cy0 = p.y - 20 * p.s, go = (x, y, k) => { q.x += (x - q.x) * k; q.y += (y - q.y) * k; };
  if (q.k === 'ez') { if (t < 15) go(p.x + 10, 70, .25); else if (t === 15) { slow(16, .4); } else if (t < 20) { q.x = p.x; q.y = mix(70, p.FL - 30, (t - 15) / 4); } else if (t === 20) { q.y = p.FL - 22; smashAll(p); p.m = 'ezik'; p.t = 0; Snd.slam(); Snd.splat(); freeze(6); quake(18); ring(p.x, p.FL, 130, '#ffd23e'); puff(p.x, p.FL, 14, 'rgba(255,225,190,.6)', 6); word('PESTİL!', p.x, 170, 48, '#ffd23e', 60); } else if (t > 34) go(720, 320, .16); if (t > 58) M.paw = null; return; }
  if (q.k === 'kap') { if (t < 10) go(660, 200, .25); else if (t < 17) go(p.x + 10, p.y - 10, .5); else if (t === 17) { smashAll(p); p.m = 'kucak'; p.t = 0; Snd.grab(); Snd.boing(); freeze(4); quake(6); if (!p.end) word(pick(['OYUNCAĞIM!', 'AYICIĞIM!', 'GEL BURAYA!']), 660, 150, 34, '#ff9ec4', 60); } else { const h = hugAt(); go(h[0] - 14, h[1] + 44, .16); if (p.m !== 'kucak') { M.paw = null; } } if (t > 260) M.paw = null; return; }
  // vur and cam: wind up over the head, then a full swing
  if (t < 13) { go(p.x + 170, 110, .3); q.a = .5; } else if (t === 13) { slow(14, .35); } else if (t < 18) { const k = (t - 13) / 4; q.x = mix(p.x + 170, p.x + 24, k); q.y = mix(110, cy0, k * k); }
  else if (t === 18) { smashAll(p); Snd.slam(); Snd.punch(1); freeze(7); quake(20); sparks(p.x, cy0, 18, '#ffe08a', 13); ring(p.x, cy0, 150, '#fff'); for (let i = 0; i < 3; i++) M.stains.push({ x: p.x + rnd(-70, 50), y: p.FL + rnd(-3, 8), t: 0 }); while (M.stains.length > 9) M.stains.shift();
    if (q.k === 'cam') { p.m = 'cam'; p.t = 0; p.cx = clamp(p.x + rnd(-60, 160), 230, 560); p.x0 = p.x; p.y0 = p.y; Snd.throw(); } else { const T = 50; word(pick(['UÇTU!', 'ŞAPLAK!', 'GÜLE GÜLE!', 'HOOOP!', 'BAY BAY!']), p.x, p.y - 100, 48, '#ffd23e', 60); p.fling((40 - p.x) / T - 3, -14.5, -.42, 88); slow(26, .5); Snd.tone(1500, 300, .8, 'sine', .08); } }
  else if (t < 26) { q.x -= 13; q.y += 2; } else go(720, 320, .14); if (t > 50) M.paw = null;
}
/* what a thief does while the bear has it */
const limp = (p, up) => { p.raise = up; p.ground = false; p.arms({ g: .4, floor: p.FL }); p.legs(p.FL); };
const STATES = {
  kork(p) { const t = p.t; p.vx *= .7; p.x += p.vx; p.y = p.FL - LEG * p.s - Math.max(0, Math.sin(Math.min(1, t / 14) * PI)) * 26; p.a *= .8; p.ha = Math.sin(t * 1.6) * .12; p.sq = t < 6 ? .22 : .06; limp(p, 1); if (t > 90) p.m = 'yuru'; },
  ezik(p) { const t = p.t; p.vx = 0; p.a = 0; p.ha = 0; p.y = p.FL - LEG * p.s; if (t < 26) { p.flat = 0; p.rx = p.x; } else if (t < 84) { const k = (t - 26) / 58; p.x = mix(p.rx, p.home, k * k * (3 - 2 * k)) + Math.sin(k * 15) * 22 * (1 - k); p.flat = Math.sin(k * PI) * 170; p.a = 0; if (t % 12 === 0) Snd.noise(.08, .06, 1800, 900); } else { Snd.boing(); p.reset(p.home); p.sq = .3; p.bend = -20; word('POP!', p.x, p.FL - 170, 30); return; } limp(p, .2); },
  cam(p, w) { const t = p.t; if (t === 13) { Snd.punch(1); Snd.noise(.2, .4, 5000, 2500, 'highpass'); Snd.splat(); freeze(8); quake(22); word('ŞLAAAK!', p.cx, 430, 58, '#ffd23e', 60); } if (t > 42 && t % 9 === 0 && t < 92) Snd.tone(500 - t * 2, 700 - t * 2, .12, 'sine', .07); if (t > 98) { p.fling(0, 0, .05, 34); p.x = p.home; p.y = -40; p.a = .4; return; } p.x = p.x0; p.y = p.y0; p.a = 0; limp(p, 1); },
  kucak(p) { const t = p.t, h = hugAt(); if (t > 14 && p.end) { const s = Math.sin(t * .2); p.x = h[0]; p.y = h[1]; p.a = s * .1; p.sq = s * .1; M.B.a = s * .012; if (t % 16 === 0) heart(h[0] + rnd(-40, 40), h[1] - 110); limp(p, 1); p.dir = -1; return; } if (t < 20) { p.x += (h[0] - p.x) * .2; p.y += (h[1] - p.y) * .2; p.a = -.3; } else { p.x = h[0]; p.y = h[1]; p.a = Math.sin(t * .25) * .14; if (t % 18 === 2) { p.sq = -.25; p.vsq = .03; M.B.vq = .02; Snd.tone(300, 500, .1, 'sine', .12); heart(p.x + rnd(-50, 40), p.y - 110); } p.sq += -p.sq * .1; } p.dir = -1; limp(p, 1); if (t > 74) { const T = 56; p.fling((60 - p.x) / T, -14, -.35, 84); Snd.throw(); Snd.boing(); word(pick(['SIKILDI!', 'YETER BU KADAR!', 'HADİ EVE!']), 620, 170, 32, '#fff', 50); } },
  sevinc(p) { const t = p.t, q = Math.abs(Math.sin(t * .17)); p.x += (Math.max(130, Math.min(p.x, 430)) - p.x) * .03; p.y = p.FL - LEG * p.s - q * 46 * p.s; p.a = Math.sin(t * .17) * .2; p.ha = -Math.sin(t * .17) * .25; p.dir = Math.sin(t * .085) > 0 ? 1 : -1; p.raise = 1; p.ground = false; p.vy = 0; p.arms({ g: .4, floor: p.FL }); p.legs(p.FL); if (t % 18 === 0) { Snd.tone(TUNE[(t / 18 | 0) % 12] * 1.5, TUNE[(t / 18 | 0) % 12] * 1.5, .15, 'square', .05); } }
};
function heart(x, y) { M.hearts ||= []; M.hearts.push({ x, y, t: 0 }); if (M.hearts.length > 8) M.hearts.shift(); }
const heartPic = cache(() => stamp(34, 32, (c) => { c.fillStyle = '#ff4f86'; c.beginPath(); c.moveTo(17, 29); c.bezierCurveTo(-6, 12, 6, -4, 17, 8); c.bezierCurveTo(28, -4, 40, 12, 17, 29); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(10, 10, 4, 3, -.6, 0, TAU); c.fill(); }));

/* ---------- end ---------- */
function finish(win) {
  if (M.over) return; M.over = 1; M.win = win; M.wait = 170; M.world.wait = 1; const l = M.men[1 - win], a = M.men[win]; Snd.buzzer(); slow(40, .4); M.B.st = 'kizgin'; M.B.t = 0; M.B.hop = 0; if (M.rule.off) M.rule.off(M); M.rule = RULES[0]; if (M.dark) { M.dark = 0; bgOld = true; } M.men.forEach((p) => p.size(1));
  a.m = 'sevinc'; a.t = 0; a.y = a.FL - LEG * a.s; a.ko = 0; a.x = clamp(a.x, 130, 430); l.m = 'kork'; l.t = 0; l.ko = 0; l.y = l.FL - LEG * l.s; l.a = 0; l.end = 1; M.B.x = 0; M.B.flip = 0; M.paw = { k: 'kap', p: l, t: 0, x: 700, y: 330 }; if (M.hits[0] === 0 && !M.idle) count('temiz'); Snd.cheer(1.2); if (!M.idle) Banner.show(M.humans === 1 ? (win ? 'BALLAR ONUN!' : 'BALLAR SENİN!') : M.teams[win].ad.toUpperCase() + ' KAZANDI!', M.humans === 1 && win ? 'Ayı da seni sevdi' : 'Ayı yeni oyuncağını buldu'); bits(a.x, a.FL - 120, 40, [KITCOL[M.teams[win].kit], '#ffd23e', '#fff', '#ff5d8f'], 12, .16, 9, 110);
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; M.t++; const r = M.rule, w = M.world;
  if (!M.over) {
    if (!M.extra) { M.left--; if (--M.actT <= 0) { if (M.left > 0) nextAct(); else if (M.sc[0] !== M.sc[1]) finish(M.sc[0] > M.sc[1] ? 0 : 1); else { M.extra = 1; Banner.show('UZATMA!', 'İlk küp kazanır'); Snd.buzzer(); } } else if (M.left < 300 && M.left % 60 === 0) { Snd.tick(); word(String(M.left / 60), W / 2, 110, 40, '#ff6a4a', 40); } }
    else if (++M.extra > 1500) finish(M.hits[0] < M.hits[1] ? 0 : M.hits[1] < M.hits[0] ? 1 : pick([0, 1]));
    if (M.rule.step && !M.over) M.rule.step(M);
  }
  for (const p of M.men) { const b = BTN[p.team]; if (p.nutCd) p.nutCd--; if (b.hit) { if (M.t - (p.lastHit || 0) < 17 && p.lastLen < 9 && p.still !== 0) throwNut(p); p.lastHit = M.t; } if (b.up) p.lastLen = M.t - p.lastHit; p.step(b, w); if (p.free && p.dir < 0 && p.x <= p.home) deliver(p); }
  bear(); paw(); flying(); nuts(); steal(); if (M.pile) M.pile--; if (M.bk && --M.bk[1] < 0) M.bk = null;
  for (let i = M.pats.length; i--;) if (++M.pats[i].t > 26) M.pats.splice(i, 1); for (let i = M.stains.length; i--;) if (++M.stains[i].t > 420) M.stains.splice(i, 1); for (let i = M.says.length; i--;) if (++M.says[i].t > 70) M.says.splice(i, 1); if (M.hearts) for (let i = M.hearts.length; i--;) if (++M.hearts[i].t > 50) M.hearts.splice(i, 1);
  if (M.over && --M.wait === 0) { if (M.idle) return Def.idle(); return matchOver(M.sc, Math.round(M.coins)); }
}
/* walk past somebody who stands still and take the top jar */
function steal() {
  if (M.stealCd) { M.stealCd--; return; } if (M.over) return; for (const a of M.men) { const b = other(a); if (a.free && b.free && Math.abs(a.vx) > .9 && !b.moving && !b.load && b.jars.length && a.jars.length < a.cap && Math.abs(a.x - a.home - b.x + b.home) < 24 && b.x > b.home + 40 && b.x < b.pile - 40) { const j = b.jars.pop(); j.pop = 14; a.jars.push(j); a.bend = -10; b.vt += a.dir * .02; b.vha += .2; a.hands[0].y -= 60; M.stealCd = 50; word('YÜRÜTTÜ!', a.x, Math.min(a.FL, b.FL) - 200, 38, '#7fe3ff'); Snd.grab(); Snd.tone(500, 1200, .14, 'triangle', .14); sparks(a.x, a.y - 110, 7); if (a.team === 0) count('calma'); return; } }
}

/* ---------- computer thief: sees the bear late, sometimes not at all ---------- */
const HABIT = { v: .8, goal: [2, 3], miss: 0, nut: 0, brave: 0, slow: 0, fear: 0 };
const newBrain = (h) => ({ ...HABIT, ...(h || {}), hist: [], goal: 0, on: 0, seq: [] });
robot = (k, was) => {
  if (!M || M.over) return 0; const p = M.men[k], q = p.ai, B = M.B, r = M.rule, L = M.idle ? .55 : M.level; if (!p.free) { q.on = 0; return 0; }
  let now = B.st === 'bak' && !B.gone ? 2 : B.st === 'uyari' || B.st === 'sahte' ? 1 : 0; if (r.id === 'gezer') now = Math.abs(p.px - (B.x + 760)) < 175 + L * 20 && M.walk.t > 0 ? 2 : 0; if (r.id === 'disko') { const t = M.beat % 170; now = B.st === 'bak' ? 2 : M.beat > 0 && t > 122 - L * 6 ? 1 : 0; } if (r.id === 'gaz') now = M.gas.some((g) => g.x > p.x && g.x - p.x < 120) ? 1 : 0; if (B.st === 'kizgin') now = 0;
  q.hist.push(now); const lag = Math.round(mix(27, 10, L)); if (q.hist.length > lag + 1) q.hist.shift(); const d = q.hist[0];
  if (q.seq.length) return q.seq.shift();
  if (d && !q.on) { q.on = 1; q.skip = Math.random() < (1 - L) * .27 + .07 + q.miss ? rnd(20, 45 + (1 - L) * 60) : 0; q.wait = 0; } if (!d && q.on) { q.on = 0; q.wait = rnd(4, 14 + (1 - L) * 60) + q.fear * 30; }
  if (q.on && q.skip > 0) q.skip--; else if (q.on) { const far = B.st === 'bak' && !B.all && B.tgt !== p && Math.abs(p.px - B.lx) > 210; if ((r.box || p.wood) && !(p.dir > 0 && p.x >= p.pile)) return Math.abs(p.vx) < 2.4 ? 1 : 0; if (!(far && q.brave && Math.abs(p.vx) < 1.9)) return 0; return Math.random() < q.brave ? 1 : was; }
  if (q.wait-- > 0) return 0; if (q.lazy && Math.random() < q.lazy) { q.wait = rnd(50, 130); return 0; }
  const rival = other(p); if (q.nut && !p.nutCd && !r.nolook && rival.free && B.st === 'uyku' && B.m > 30 && (rival.jars.length > 1 || Math.abs(rival.vx) > 3.2) && Math.random() < q.nut * .04) { q.seq = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0]; return 0; }
  if (p.dir > 0 && p.x >= p.pile) { if (!q.goal) q.goal = Math.round(rnd(q.goal0 ? q.goal0[0] : 2, q.goal0 ? q.goal0[1] : 3)) - (B.m > 70 && Math.random() < L ? 1 : 0); return p.jars.length >= Math.min(p.cap, Math.max(1, q.goal)) ? 0 : 1; }
  let v = q.v * p.top; if (B.m > 55 && !r.quiet) v *= mix(1, .72, L); if (r.quiet) v = 9; if (p.jars.length > 3) v *= mix(1, .7, L); if (r.id === 'ordek' && L > .3 && M.ducks.some((u) => u.l === p.lane && (u.x - p.x) * p.dir > -14 && (u.x - p.x) * p.dir < 56)) v = 2.4; if (r.slip) v *= .75; if (L < .3) v *= .9;
  if (Math.abs(p.vx) > v) q.rest = 2; if (q.rest > 0) { q.rest--; return 0; } return 1;
};

/* ---------- drawing ---------- */
/* breathing is painted once in 12 sizes and then copied pixel for pixel: the big bear costs almost nothing while it sleeps */
const ready = (img, v) => cache(() => { const w = BW * (1 - v * .5), h = BH * (1 + v); return stamp(w, h, (c) => c.drawImage(img(), 0, 0, w, h)); }), breath = (img) => Array.from({ length: 12 }, (_, i) => ready(img, (i / 11 * 2 - 1) * .028));
const BREATH = breath(BEAR[0]), BREATHD = breath(bearDark), STILL = [ready(BEAR[0], 0), ready(BEAR[1], .03), ready(BEAR[2], .03)], STILLD = ready(bearDark, 0), STILLF = cache(() => stamp(BW, BH, (c) => { c.translate(BW, 0); c.scale(-1, 1); c.drawImage(BEAR[0](), 0, 0, BW, BH); })), HUGE = Array.from({ length: 10 }, (_, i) => cache(() => { const v = (i / 9 * 2 - 1) * .07, w = BW * (1 + v * .7), h = BH * (1 + v); return stamp(w, h, (c) => c.drawImage(BEAR[0](), 0, 0, w, h)); }));
/* copy without any stretching, the shake of the stage included */
function blit(c, img, x, y) { const t = shake > .4 ? c.getTransform() : null; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(img, Math.round(x * scale + (t ? t.e : 0)), Math.round(y * scale + (t ? t.f : 0))); c.restore(); }
function drawBear(c) {
  const B = M.B, look = (B.st === 'bak' && !B.gone) || B.eye, hug = M.paw && M.paw.p.m === 'kucak' && M.paw.p.t > 14, pose = hug ? 0 : B.st === 'kizgin' ? 2 : look ? 1 : 0, br = B.st === 'uyku' ? Math.sin(B.br * TAU) * .028 : 0, sy = 1 + br + B.sq + (B.big || 0) + (pose ? .03 : 0), sx = 1 - br * .5 - B.sq * .6 + (B.big || 0) * .7;
  if (!pose && Math.abs(B.sq) < .006 && Math.abs(B.a) < .003 && (B.flip || B.big)) { if (B.flip) return blit(c, STILLF(), BX + BW * .1 + B.x, BY + B.hop - BH); const f = HUGE[clamp(Math.round((B.big / .07 + 1) * 4.5), 0, 9)](); return blit(c, f, BX + BW * .55 - f.w * .55, BY - f.h); }
  if (!B.flip && !B.big && Math.abs(B.sq) < .006 && Math.abs(B.a) < .003) { const f = pose ? STILL[pose]() : B.st === 'uyku' ? (M.dark ? BREATHD : BREATH)[Math.round((br / .028 + 1) * 5.5)]() : M.dark ? STILLD() : STILL[0](); return blit(c, f, BX + BW * .55 + B.x + (B.sway || 0) - f.w * .55 + (B.st === 'uyari' ? Math.sin(B.t * .7) * 1.5 : 0), BY + B.hop - f.h); }
  c.save(); c.translate(BX + BW * .55 + B.x, BY + B.hop); if (B.a) c.rotate(B.a); c.transform(B.flip ? -sx : sx, 0, B.st === 'uyari' ? Math.sin(B.t * .5) * .01 : 0, sy, 0, 0); const img = M.dark && !pose ? bearDark() : BEAR[pose](); c.drawImage(img, -BW * .55, -BH, BW, BH); c.restore();
}
function drawNose(c) {
  const B = M.B, f = B.flip ? -1 : 1, x = BX + BW * .55 + B.x + f * (NOSE[0] - BX - BW * .55), y = NOSE[1] + B.hop; if (B.st === 'uyku' && !M.over) { const s = B.bub * 1.05 * (B.m > 75 ? 1 + Math.sin(M.t * .9) * .05 : 1); put(c, bubblePic(), x - f * 30 * s - f * 6, y + 14, 0, s); }
  for (const z of B.z) { const k = z.t / 110; c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; put(c, zPics[z.k](), x - f * (20 + k * 60) + z.x + Math.sin(z.t * .08) * 12, y - 70 - k * 150, Math.sin(z.t * .06) * .25, z.s * (.45 + k * .75)); } c.globalAlpha = 1;
  if (B.st === 'uyari' || B.st === 'sahte') { const k = Math.min(1, B.t / 6), q = qPic(); put(c, q, x - f * 10, y - 130, Math.sin(B.t * .3) * .15, k * (1 + Math.sin(B.t * .4) * .08)); }
}
const qPic = cache(() => textStamp('?', 64, '#ffd23e')), bangPic = cache(() => textStamp('!', 60, '#ff6a4a'));
function beam(c) {
  const B = M.B; if (B.st !== 'bak' || B.gone) return; const ex = EYE[0] + B.x, ey = EYE[1], k = Math.min(1, B.t / 5); if (B.all) { c.globalAlpha = .26; c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(ex, ey); c.lineTo(20, 250); c.lineTo(20, 520); c.lineTo(600, 520); c.fill(); c.globalAlpha = 1; return; }
  const y = 398, rx = 98 * k, ry = 122 * k, a = Math.atan2(y - ey, B.lx - ex), hit = M.men.some((p) => p.seen > 1); c.globalAlpha = M.dark ? .5 : .33; c.fillStyle = hit ? '#ff7a4a' : '#ffe27a'; c.beginPath(); c.moveTo(ex, ey); c.ellipse(B.lx, y, rx, ry, 0, a - PI / 2 - .15, a + PI / 2 + .15); c.closePath(); c.fill(); c.globalAlpha = .3; c.beginPath(); c.ellipse(B.lx, 470, 104 * k, 44 * k, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
}
function drawPaw(c) { const q = M.paw; if (!q) return; const sx = 712 + M.B.x, sy = 372, a = Math.atan2(sy - q.y, sx - q.x), L = hyp(sx - q.x, sy - q.y), P = pawPic(), z = scale; c.save(); c.translate(q.x, q.y); c.rotate(a); if (q.p.m === 'kucak') c.scale(.8, .8); if (L > 40) c.drawImage(P, 130 * z, 0, 120 * z, 130 * z, 40, -52, L - 20, 104); c.drawImage(P, 0, 0, 150 * z, 130 * z, -78, -68, 150, 136); c.restore(); }
function drawMan(c, p) {
  const s = p.s; if (p.m === 'cam') return; if (M.dark && !p.lit && p.m === 'yuru') return eyesOnly(c, p);
  if (p.m === 'ezik') { const f = p.flat || 0, k = p.t < 26 ? 1 : 0; softShadow(c, p.x, p.FL + 3, 60 * s, 8, .3); c.save(); c.translate(p.x, p.FL - f); if (!k) c.rotate(Math.sin(p.t * .2) * .45); c.scale(k ? 1.75 + Math.sin(p.t * .8) * .05 * (1 - p.t / 26) : 1.35, k ? .13 : .16 + Math.abs(Math.sin(p.t * .16)) * .5); c.translate(-p.x, -p.FL); p.all(c); c.restore(); return; }
  if (p.m !== 'kucak') p.shadow(c, p.FL); p.all(c); if (M.rule.box && p.free) drawBox(c, p); if (p.m === 'kork' && !p.end) put(c, bangPic(), p.x, p.y - 170 * s, Math.sin(p.t) * .1, 1);
}
function drawBox(c, p) { const s = p.s * 1.02, k = p.boxK = mix(p.boxK || 0, p.still ? 1 : 0, .3), h = p.head(), y = mix(h.y + 26 * s, p.FL - 82 * s, k), a = p.still ? Math.sin(p.still * .2) * .02 : p.a + Math.sin(p.foot * 2) * .05; c.save(); c.translate(p.x + p.dir * 6, y); c.rotate(a); c.scale(p.dir * s * (1.12 + k * .06), s * (1.12 + k * .42)); c.drawImage(boxPic(), -50, -56, 100, 112); c.restore(); }
function eyesOnly(c, p) { p.drawJars(c); const h = p.head(), bl = (M.t + p.team * 60) % 150 < 6, r = h.r * .3; for (const e of [-.05, .55]) { const x = h.x + p.dir * h.r * e, y = h.y; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, r, bl ? 1.5 : r * 1.25, 0, 0, TAU); c.fill(); if (bl) continue; c.fillStyle = KITCOL[p.kit]; c.beginPath(); c.arc(x + p.dir * r * .3, y, r * .62, 0, TAU); c.fill(); c.fillStyle = '#120804'; c.beginPath(); c.arc(x + p.dir * r * .35, y, r * .36, 0, TAU); c.fill(); } }
/* stuck on the inside of the screen */
function drawGlass(c, p) { const t = p.t, k = Math.min(1, t / 13), z = mix(1, 3.1, k * k), sl = t > 42 ? Math.pow((t - 42) / 56, 2) * 520 : 0, x = mix(p.x0, p.cx, k), y = mix(p.y0, 462, k) + sl; if (t >= 13) { c.globalAlpha = clamp((98 - t) / 20, 0, 1); c.drawImage(crackPic(), p.cx - 210, 40, 420, 340); c.globalAlpha = 1; } const q = t >= 13 ? Math.max(0, 1 - (t - 13) / 8) : 0; c.save(); c.translate(x, y); c.rotate(t < 13 ? (1 - k) * 6 : Math.sin(t * .1) * .05); c.scale(z * (1 + q * .4), z * (t >= 13 ? .92 - q * .3 : 1)); c.translate(-p.x, -p.y); p.all(c); c.restore(); }
const pilePic = cache(() => stamp(110, 130, (c) => { for (const [x, y, k] of [[636, 432, 1.05], [664, 438, 1.05], [650, 404, 1], [628, 470, 1.1], [656, 474, 1.15], [684, 474, 1.1], [642, 444, 1.1], [670, 448, 1.1], [656, 420, 1.05]]) c.drawImage(jarPic(), x - 601 - JW * k / 2, y - 372 - JH * k / 2, JW * k, JH * k); }));
function drawPile(c) { const p = pilePic(); if (M.pile) { const b = 1 + Math.sin(M.pile) * .05; c.drawImage(p, 656 - 55 * b, 502 - 130 * b, 110 * b, 130 * b); } else blit(c, p, 601, 372); if (M.gold) put(c, goldPic(), 654, 384 + Math.sin(M.t * .1) * 4, Math.sin(M.t * .07) * .12, 1.35); }
const baskets = {}, full = [{}, {}];
/* basket with the jars brought home so far, painted again only when the score changes */
function drawBasket(c, k) {
  const p = M.men[k], kit = M.teams[k].kit, F = p.FL, z = p.s0 / .95, n = Math.min(9, M.sc[k]), b = M.bk && M.bk[0] === k ? Math.sin(M.bk[1]) * 3 : 0, key = kit + n + '.' + sizeNo + k, q = full[k];
  if (q.key !== key) { q.key = key; const B = (baskets[kit] ||= basketPic(kit, KITCOL[kit])); q.p = stamp(116, 140, (c) => { for (let i = 0; i < n; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, x = 18 + (i - [0, 4, 7][row]) * 23 + row * 11, y = 86 - row * 21; c.drawImage(jarPic(), x - 17 * z, y - 17 * z, 34 * z, 33 * z); } c.drawImage(B(), 52 - 54 * z, 130 - 50 * z, 108 * z, 58 * z); }); }
  c.drawImage(q.p, -4, F - 130 - b, 116, 140 + b); if (!p.nutCd && !M.idle && !M.over) c.drawImage(nutPic(), 48 - 11, F - 26, 22, 22);
}
function draw(c) {
  if (!M) return; const r = M.rule, [a, b] = [M.men[1], M.men[0]]; for (const s of M.stains) { c.globalAlpha = s.t > 360 ? (420 - s.t) / 60 : .95; c.drawImage(stainPic(), s.x - 44, s.y - 12, 88, 27); } c.globalAlpha = 1;
  if (r.id !== 'gezer' && !M.B.back) { drawBear(c); drawPile(c); } else { drawPile(c); drawBear(c); } if (r.under) r.under(M, c); beam(c); for (const p of M.pats) { c.globalAlpha = 1 - p.t / 26; put(c, patPics[p.k](), p.x, p.y - p.t * .5, 0, 1 + p.t * .01); } c.globalAlpha = 1;
  for (const k of [1, 0]) { const p = M.men[k]; drawBasket(c, k); if (M.paw && M.paw.p === p && p.m === 'kucak') { drawMan(c, p); drawPaw(c); } else { const w = M.paw && M.paw.p === p, back = w && M.paw.k === 'vur' && M.paw.t >= 18; if (back) drawPaw(c); drawMan(c, p); if (w && !back) drawPaw(c); } }
  drawNose(c); if (r.draw) r.draw(M, c);
  for (const f of M.fly) if (f.k === 'fall' || f.t >= 0) put(c, f.gold ? goldPic() : jarPic(), f.x, f.y, f.a || 0, .95); for (const n of M.nuts) put(c, nutPic(), n.x, n.y, n.t * .4, 1.2); if (M.hearts) for (const h of M.hearts) { c.globalAlpha = Math.min(1, (50 - h.t) / 15); put(c, heartPic(), h.x + Math.sin(h.t * .15) * 10, h.y - h.t * 1.6, 0, .6 + h.t * .015); } c.globalAlpha = 1;
  for (const s of M.says) { const k = Math.min(1, s.t / 5); c.globalAlpha = Math.min(1, (70 - s.t) / 15); put(c, s.img, s.x, s.y - s.t * .3, 0, k); } c.globalAlpha = 1;
  for (const p of M.men) if (p.m === 'cam') drawGlass(c, p); drawFx(c);
  if (!M.idle) { Bar.draw(c, M.teams, M.sc); const k = clamp(M.left / M.total, 0, 1); c.fillStyle = 'rgba(18,9,5,.78)'; c.fillRect(W / 2 - 92, 64, 184, 9); c.fillStyle = M.left < LASTACT ? '#ff5a3c' : '#ffb02e'; c.fillRect(W / 2 - 90, 66, 180 * k, 5); Banner.draw(c, 114); }
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
/* scores are high here, so the stars need a bigger gap: 1 star for a win, 2 from 4 jars, 3 from 9 jars */
const over0 = matchOver, result0 = V.sonuc; matchOver = (sc, coins) => { const g = sc[0] - sc[1]; over0(g > 0 ? [g > 8 ? 4 : g > 3 ? 2 : 1, 0] : [0, 1], coins); }; V.sonuc = (r) => result0({ ...r, sc: M.sc });
{ const k0 = V.kadro; V.kadro = () => k0().replace('Zıplama', 'Sessizlik').replace('Güç', 'Taşıma').replace('Takımını seç', 'Hırsızını seç').replace('Takımları seç', 'Hırsızları seç'); }
const R = (kim, kit, level, note, habit, hat) => ({ kim: [kim], kit, level, note, habit, hat });
function boot() {
  fit(); Menu({
    id: 'ayi-uyanmasin', title: 'Ayı Uyanmasın', logo: 'Ayı<em>Uyanmasın</em>', team: 1, balls: KILIK, ballsName: 'Kılıklar', icon: (k) => (k === 'yok' ? '<b style="font-size:30px;line-height:46px">–</b>' : iconOf(HATS[k].p())), act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Basılı tut: yürü. Bırak: don kal! Ayı bakarken kımıldama. Dururken iki kez hızlı bas: ayıya fındık at.',
    daily: [['kup', 15, '15 küp bal kaçır'], ['yuttu', 10, 'Ayıyı 10 kez kandır'], ['calma', 3, 'Rakipten 3 küp yürüt'], ['kule', 3, '3 kez en az 4 küpü birden taşı'], ['findik', 2, 'Fındıkla rakibi 2 kez yakalat'], ['temiz', 1, 'Hiç yakalanmadan bir maç bitir'], ['sonanda', 5, '5 kez son anda don']],
    stats: [['kup', 'Bal küpü'], ['yuttu', 'Kandırma'], ['calma', 'Yürütme'], ['kule', 'Büyük kule'], ['findik', 'Sabotaj'], ['sonanda', 'Son anda']],
    rivals: [R('tosun', 'kirmizi', .05, 'Yavaş ve dalgın', { v: .5, goal0: [1, 1], miss: .55, lazy: .009 }, 'tencere'), R('panik', 'mavi', .15, 'Her sese donar', { v: .62, goal0: [1, 2], fear: 2.6, lazy: .002 }, 'abajur'), R('koca', 'mor', .24, 'Bir küp daha ister', { v: .72, goal0: [3, 6], miss: .1, lazy: .001 }, 'kutu'), R('bilgin', 'yesil', .33, 'Hiç ses çıkarmaz', { v: .5, goal0: [2, 3] }, 'saksi'), R('tarik', 'mavi', .42, 'Hep koşar', { v: 1.2, goal0: [2, 2] }, 'ayi'), R('limon', 'yesil', .5, 'Fındık atmaya bayılır', { v: .78, goal0: [2, 4], nut: 1, miss: -.08 }, 'koyun'), R('kaleci', 'siyah', .58, 'Sabırlı, kolay yakalanmaz', { v: .72, goal0: [3, 4], miss: -.12, fear: .3 }, 'sovalye'), R('pilot', 'kirmizi', .66, 'Frene basmaz', { v: .95, goal0: [2, 4], miss: .06 }, 'kovan'), R('portakal', 'yesil', .74, 'Ayı sana bakarken yürür', { v: .72, goal0: [2, 4], brave: .8, miss: -.08 }, 'saksi'), R('kirpi', 'pembe', .82, 'Donarsan küpünü yürütür', { v: .72, goal0: [3, 4], brave: .4, miss: -.06 }, 'ayi'), R('yilan', 'turkuaz', .91, 'Sinsi sinsi fındık atar', { v: .7, goal0: [2, 4], brave: .4, nut: 1.2 }, 'koyun'), R('tahta', 'altin', 1, 'Ayı onu odun sanıyor', { v: .48, goal0: [1, 3], nut: .4, lazy: .004, miss: .05 }, 'saksi')],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load(k.slice(0, 2).map((n) => 'o-' + n).concat('f-turuncu', 'f-turkuaz')).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .6, teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); humans = 0; } }); },
    start(o) { humans = DEMO ? 0 : o.humans; const r = o.mode === 'turnuva' && Def.rivals[next.i]; if (r) { o.habit = r.habit; o.hat = r.hat; o.boss = r.kim[0] === 'tahta'; } else if (o.mode === 'seri') o.habit = pick(Def.rivals).habit; o.rule0 = o.rule; newMatch(o, false); }
  });
}
/* real pictures asked for. More stand-ins can get real art later: add the name here too (bal-altin, ayi-yavru, kutu, findik, k-saksi and the other k- hats) */
load(['a-magara', 'ayi-uyku', 'ayi-tek-goz', 'ayi-kizgin', 'ayi-pati', 'bal-kupu', 'ordek', 'ari']).then(boot);
