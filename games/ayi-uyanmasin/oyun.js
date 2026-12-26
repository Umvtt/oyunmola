'use strict';
/* Ayı Uyanmasın. Two thieves, one giant sleeping bear, one button: hold to sneak (the longer, the faster and louder), let go to freeze.
   Order of files: resimler.js pictures, sesim.js sounds, hirsiz.js the thief, kural.js the acts, then this one. */
const ACT = 780, LASTACT = 900, FIRST = 660, NACT = 6;
let M = null, ZORLA = null; // ZORLA = 'ordek' forces every act (for tests)
const bag = Bag(RULES.filter((r) => !r.last)), rule = () => M.rule;

function newMatch(o, idle) {
  const B = { st: 'uyku', t: 0, m: 60, rate: .26, fake: 999, x: 0, hop: 0, a: 0, sq: 0, vq: 0, flip: 0, br: 0, per: 150, bub: 0, lx: 480, tgt: null, stay: 0, hops: 0, z: [], big: 0, eye: 0, pose: 0 };
  M = { ...o, idle, B, sc: [0, 0], coins: 0, t: 0, act: 0, actT: 0, rule: RULES[0], over: 0, left: 0, extra: 0, paw: null, fly: [], nuts: [], pats: [], stains: [], stealCd: 0, dark: null, hits: [0, 0], wait: 0 };
  M.men = o.teams.map((t, k) => new Hirsiz({ team: k, lane: 1 - k, kim: t.kim[0], kit: t.kit, s: SIZES[1 - k], hat: hatOf(k, o, idle) }));
  if (!idle) warm(); M.men.forEach((p, k) => { p.pic(); p.ai = newBrain(o.habit && k ? o.habit : null); p.nutCd = 0; p.wood = o.boss && k; p.luck = o.humans === 1 && !k ? 5 + Math.max(0, .36 - o.level) * 52 : 5; });
  M.world = { slip: 0, speed: 1, wait: 0, idle, take, drop: dropJar, stepped, thud, states: STATES };
  M.left = FIRST + ACT * (NACT - 2) + LASTACT; M.total = M.left; FX.length = WORDS.length = VOICE.length = 0; background(cavePaint); nextAct(true); Cal.music(idle ? 'menu' : null); if (!idle) Cal.start();
}
/* paint the big pictures before the start, not in the middle of the match */
const warm = () => { for (const f of [...BREATH, ...SIZE.slice(0, 4).flat(), pawPic, gasPic, crackPic]) f(); };
/* two friends without a disguise get a random one, so everybody sees what the locker holds */
const hatOf = (k, o, idle) => { const all = Object.keys(HATS), any = () => pick(all.filter((h) => !M.men || h !== M.men[0]?.hat)), h = idle || o.humans === 0 ? pick(all) : o.humans === 2 ? (k || Mine.ball === 'yok' ? any() : Mine.ball) : k ? o.hat || pick(all) : Mine.ball; return h === 'yok' ? null : h; };
function cavePaint(c) { paintCave(c); softShadow(c, BX + 4, BY - 8, 205, 22, .5); if (M && M.dark) { c.fillStyle = 'rgba(6,4,14,.88)'; c.fillRect(0, 0, W, H); } }
function nextAct(first) {
  const old = M.rule; if (!first && old.off) old.off(M); M.act++; const last = M.act >= NACT;
  const r = M.rule = first ? RULES.find((q) => q.id === (ZORLA || M.rule0)) || RULES[0] : ZORLA ? RULES.find((q) => q.id === ZORLA) : last ? RULES[RULES.length - 1] : bag();
  M.actT = first ? FIRST : last ? LASTACT : ACT; M.wind = 0; M.world.slip = r.slip || 0; M.world.speed = r.speed || 1; M.world.box = r.box || 0; if (!!M.dark !== !!r.dark) { M.dark = r.dark || 0; bgOld = true; if (r.dark) Cal.lightsOut(); }
  const B = M.B; if (B.st !== 'kizgin') { B.st = 'uyku'; B.t = 0; B.all = 0; } if (!first) B.m = Math.min(B.m, 25); if (!r.nolook || r.id !== 'gezer') { B.hop = 0; } if (B.x) B.back = 1;
  M.men.forEach((p) => { p.size(r.tiny || 1); p.lit = p.seen = 0; }); if (r.on) r.on(M); if (!first || r.id !== 'normal' || !M.idle) Banner.show(r.ad, r.alt); if (!first && !M.idle) Cal.act();
}

/* ---------- words: one at a time for each thief (0, 1) and one for the bear (2), never over a face ---------- */
const VOICE = [], SAID = new Map(); // painted words are kept, the same ones come again
function shout(who, s, size, col, life = 44, pri = 1) {
  const p = typeof who === 'number' ? null : who, k = p ? p.team : who, o = VOICE[k]; if (o && o.t < o.m - 8 && o.pri > pri) return; VOICE[k] = null;
  const key = s + size + col + sizeNo, img = SAID.get(key) || textStamp(s, size, col), w = img.w * .88, h = size * 1.15, B = M.B, F = M.men.map((q) => { const e = q.head(); return [e.x, e.y, e.r + 4]; }); F.push([NOSE[0] + B.x + 28, 292, 66]); if (B.st === 'kizgin' || p) F.push([BX + B.x - 62, 195, 84]);
  const wall = VOICE.filter((v, i) => v && i !== k && v.t < v.m).map((v) => [v.x, v.y, v.w, v.h]); for (const q of M.men) if (q.jars.length) { const [a, b] = q.jarAt(q.jars.length - 1), z = q.crown(); wall.push([(a + z[0]) / 2, (b + z[1]) / 2, 36 + Math.abs(a - z[0]), z[1] - b + 40]); } if (M.act < 2) for (const q of M.men) wall.push([q.x - 66 * q.s, q.FL - 34 * q.s, 52, 58]); if (Banner.t < 95) wall.push([W / 2, 130, 480, 90]);
  const free = ([x, y]) => x - w / 2 > 4 && x + w / 2 < W - 4 && y - h / 2 > 78 && y + h / 2 < H - 4 && F.every(([a, b, r]) => hyp(Math.max(0, Math.abs(a - x) - w / 2), Math.max(0, Math.abs(b - y) - h / 2)) > r) && wall.every(([a, b, u, v]) => Math.abs(a - x) > (u + w) / 2 || Math.abs(b - y) > (v + h) / 2);
  let at; if (p) { const n = p.jars.length, e = p.head(), top = (n ? p.jarAt(n - 1)[1] - 22 : p.crown()[1] - 4) - h / 2, d = w / 2 + e.r + 14, u = clamp(p.x, w / 2 + 6, W - w / 2 - 6); at = [[u, top], [p.x - p.dir * d, e.y - 20], [p.x + p.dir * d, e.y - 20], [u, top - 50], [clamp(p.x + 60, w / 2 + 6, 600), 215], [u, 100], [330, 190], [330, 105]]; } else at = B.st === 'kizgin' ? [[866, 112], [470, 130]] : [[BX + B.x + 30, 128], [820, 128], [866, 112], [520, 150], [400, 215]];
  SAID.set(key, img); if (SAID.size > 60) SAID.delete(SAID.keys().next().value); const [x, y] = at.find(free) || at[at.length - 1]; VOICE[k] = { img, x, y, w, h, t: 0, m: life, pri };
}
function drawVoice(c) { for (const v of VOICE) { if (!v || v.t >= v.m) continue; const t = v.t, k = t < 7 ? .5 + t / 10 + (t < 5 ? .15 : 0) : 1; c.globalAlpha = t > v.m - 10 ? (v.m - t) / 10 : 1; put(c, v.img, v.x, v.y - t * .2, 0, k); } c.globalAlpha = 1; }

/* ---------- jars ---------- */
function take(p) { const gold = M.gold; if (gold) { M.gold = 0; Cal.gold(); } p.jars.push({ gold: gold ? 1 : 0, pop: 9 }); p.tilt += rnd(-.02, .02); p.bend = 7; const n = p.jars.length; Cal.take(n); if (gold) shout(p, 'ALTIN!', 36, '#ffd23e', 44, 2); else if (n >= p.cap) shout(p, 'DOLDU!', 30, '#ffd23e', 34); M.pile = 6; M.pileL = p.lane; }
function smash(x, y, gold, fl) { Cal.smash(x); bits(x, y, 9, gold ? ['#ffe14d', '#fff6b0'] : ['#ffae1a', '#ffd257', '#c9743a', '#fff0d2'], 7, .3, 9, 46); if (fl) { M.stains.push({ x, y: fl, t: 0 }); if (M.stains.length > 9) M.stains.shift(); } }
function dropJar(p, i) { const [x, y] = p.jarAt(i), g = p.jars.splice(i, 1)[0]; M.fly.push({ k: 'fall', x, y, vx: p.vx * .4 + sgn(p.tilt || -p.dir) * 1.5, vy: -2, a: 0, gold: g.gold, fl: p.FL, p }); }
const worth = (g) => (g.gold ? 3 : 1) * (M.rule.worth || 1);
function deliver(p) { const n = p.jars.length; if (n) { p.jars.forEach((g, i) => { const [x, y] = p.jarAt(i); M.fly.push({ k: 'in', x, y, x0: x, y0: y, t: -(n - 1 - i) * 5, v: worth(g), gold: g.gold, team: p.team, last: i === 0, n }); }); p.jars = []; if (p.team === 0) { count('kup', n); if (n >= 4) count('kule'); } } p.dir = 1; p.g = Math.min(p.g, .35); p.ai.goal = 0; }
function flying() {
  for (let i = M.fly.length; i--;) { const f = M.fly[i];
    if (f.k === 'fall') { f.vy += .5; f.x += f.vx; f.y += f.vy; f.a += .15; if (f.y > f.fl - 10) { smash(f.x, f.fl - 12, f.gold, f.fl); if (f.mute === undefined) shout(f.p, 'ŞANGIR!', 30, '#ffd257', 40); M.B.m += M.rule.nolook || f.mute !== undefined ? 0 : 26; f.p.loud = 8; quake(4); M.fly.splice(i, 1); } }
    else { f.t++; if (f.t < 0) continue; const k = f.t / 18, bx = STASH[1 - f.team][0], by = FLOORS[1 - f.team] - 84; f.x = mix(f.x0, bx, k); f.y = mix(f.y0, by, k) - Math.sin(k * PI) * 60; if (k >= 1) { M.fly.splice(i, 1); addScore(f.team, f.v); M.bk = [f.team, 8]; Cal.home(M.sc[f.team]); bits(bx, by, 4, ['#ffd23e', '#ffae1a'], 5, .25, 7, 30); if (f.last) { const c = KITCOL[M.teams[f.team].kit]; shout(M.men[f.team], '+' + M.gain[f.team], Math.min(66, 38 + M.gain[f.team] * 4), '#ffd23e', 52, 2); M.gain[f.team] = 0; if (f.n >= 3) { Cal.bigHome(); bits(bx + 20, by - 20, 18, [c, '#ffd23e', '#fff'], 9, .2, 8, 70); } } } } }
}
function addScore(k, v) { (M.gain ||= [0, 0])[k] += v; if (M.over) return; M.sc[k] += v; if (k === 0 && M.humans === 1) M.coins = Math.min(24, M.coins + .5 * v); if (M.extra) finish(k); }

/* ---------- noise ---------- */
function stepped(p, v) {
  const soft = v < 2.9; Cal.step(p, v, M.rule.tiny ? 2 : 1); if (v > 4.3) puff(p.x - p.dir * 14, p.FL, 2);
  /* only now and then a word at the feet: tıp for tiptoe, GÜM for a run */
  p.pat = (p.pat || 0) + 1; if (!M.idle && !M.rule.quiet && p.pat % 5 === 0 && M.pats.length < 3 && (soft || v > 4.2)) M.pats.push({ x: p.x - p.dir * 30, y: p.FL + 8, k: soft ? 0 : 1, t: 0 });
}
const patPics = [['tıp', 17, '#ffe3bd'], ['GÜM', 27, '#ff8a4a']].map(([s, z, col]) => cache(() => textStamp(s, z, col)));
function thud(p) { Cal.land(p.x); smashAll(p); puff(p.x, p.FL, 6); }
function smashAll(p) { p.jars.forEach((g, i) => { const [x, y] = p.jarAt(i); M.fly.push({ k: 'fall', x, y, vx: rnd(-7, 2), vy: rnd(-9, -3), a: 0, gold: g.gold, fl: p.FL, p, mute: i }); }); p.jars = []; }
/* a slipper against the bear's nose */
function throwNut(p) { if (p.nutCd || !p.free || M.rule.nolook || M.over) return; p.nutCd = 420; M.nuts.push({ x0: p.hands[0].x, y0: p.hands[0].y - 20, t: 0, p, x: 0, y: 0 }); p.hands[0].y -= 40 * p.s; p.hands[0].x += 30 * p.s; Cal.throwIt(); }
function nuts() { for (let i = M.nuts.length; i--;) { const n = M.nuts[i], k = ++n.t / 30; n.x = mix(n.x0, NOSE[0] + M.B.x, k); n.y = mix(n.y0, NOSE[1], k) - Math.sin(k * PI) * 130; if (k >= 1) { M.nuts.splice(i, 1); const B = M.B; B.vq = -.05; shout(2, 'TAK!', 40, '#ffd257', 40, 2); Cal.onNose(); sparks(n.x, n.y, 8); if (B.st === 'uyku' || B.st === 'sahte') { B.m += 58; B.nut = 240; M.sab = n.p; const o = M.men[1 - n.p.team]; o.loud = Math.max(o.loud, 6); n.p.loud = 0; } } } if (M.B.nut) M.B.nut--; }

/* ---------- the bear ---------- */
const other = (p) => M.men[1 - p.team];
function sleepAgain(m = 0) { const B = M.B; B.st = 'uyku'; B.t = 0; B.m = m; B.rate = rnd(.2, .34); B.fake = Math.random() < .55 ? rnd(30, 80) : 999; B.br = .5; B.sq = -.04; B.vq = -.03; B.all = 0; for (const p of M.men) { if (p.lit > 14 && p.free) fooled(p); p.lit = p.seen = 0; } }
function fooled(p, s) { shout(p, s || pick(['YUTTU!', 'KANDI!', 'YEDİ!']), 28, '#7be495', 36, 0); Cal.fooled(); if (p.team === 0) { count('yuttu'); if (M.humans === 1 && M.coins < 30) M.coins++; } }
const EDGE = 100;
function bear() {
  const B = M.B, r = M.rule, loud = M.men.reduce((s, p) => { const v = Math.abs(p.vx); p.loud = Math.max(p.loud * .975, p.free ? v : 0); return s + (r.quiet || !p.free || M.over ? 0 : Math.pow(clamp((v - 2.5) / 2.8, 0, 1.3), 1.2) * .56 * p.quiet * (1 + p.jars.length * .1)); }, 0); B.t++;
  B.vq += -B.sq * .12; B.vq *= .86; B.sq = clamp(B.sq + B.vq, -.3, .3); if (B.back) { B.x += (0 - B.x) * .12; B.hop = -Math.abs(Math.sin(M.t * .25)) * 22; if (Math.abs(B.x) < 4) { B.x = 0; B.hop = 0; B.back = 0; B.flip = 0; quake(8); } }
  { const q = poseOf(); if (q !== B.pose) { if (!(q > 1 && B.pose > 1)) { B.sq = q === 2 ? -.13 : -.08; B.vq = q === 2 ? .05 : .02; } B.pose = q; } } // a quick squash hides the change of picture
  if (!r.nolook || r.id === 'gaz') B.a *= r.id === 'gaz' ? 1 : .85;
  if (B.st === 'uyku') {
    // snoring: deep and slow, or shallow and nervous. The bubble at the nose shows it
    const d = clamp(1 - B.m / 100, 0, 1), was = B.br; B.br = (B.br + 1 / mix(92, 165, d)) % 1; B.bub += ((.35 + .65 * (.5 - .5 * Math.cos(B.br * TAU))) * mix(.45, 1, d) - B.bub) * .2;
    if (was > B.br) { if (!M.idle) Cal.breathIn(d); }
    if (was < .5 && B.br >= .5) { if (!M.idle) Cal.breathOut(); B.z.push({ t: 0, x: rnd(-8, 8), k: B.m > 72 ? 2 : B.m > 40 ? 1 : 0, s: mix(.5, 1.15, d) }); if (B.z.length > 3) B.z.shift(); }
    if (M.over) return; if (!r.nolook) { B.m += B.rate * (r.wake || 1) + loud; if (B.m > B.fake && B.m < 88) { B.fake = 999; B.st = 'sahte'; B.t = 0; B.kind = pick(['kasi', 'gul', 'konus', 'goz', 'don']); B.dur = rnd(44, 70); alarm(); } else if (B.m >= 100) { B.st = 'uyari'; B.t = 0; B.dur = rnd(38, 64); alarm(); } }
  } else if (B.st === 'uyari') { if (B.t % 9 === 0) B.vq = .014; if (B.t > B.dur) openEye(); }
  else if (B.st === 'sahte') { fakes(B); if (B.t > B.dur) { B.st = 'uyku'; B.t = 0; B.br = .5; B.eye = 0; B.a = 0; } }
  else if (B.st === 'bak') look(B, r);
  else if (B.st === 'kizgin') { if (!M.paw && B.t > 26) sleepAgain(); }
  for (let i = B.z.length; i--;) if (++B.z[i].t > 110) B.z.splice(i, 1);
}
/* the bubble bursts, a question mark jumps up, two notes: danger. From here on it takes at least 38 ticks until the eye opens */
function alarm() { const B = M.B, [x, y] = NOSE; Cal.alarm(); ring(x - 20 + B.x, y + 10, 56, '#cfefff'); sparks(x - 20 + B.x, y + 10, 7, '#cfefff', 6); B.bub = 0; B.sq = .05; }
function fakes(B) {
  const t = B.t; if (B.kind === 'kasi') { if (t > 14) { B.a = Math.sin(t * .8) * .02; if (t % 7 === 0) Cal.scratch(); } }
  else if (B.kind === 'gul') { if (t > 12 && t % 9 === 0) { B.vq = .025; Cal.giggle(t); } if (t === 14) shout(2, 'hi hi hi...', 26, '#fff', 50); }
  else if (B.kind === 'konus') { if (t === 14) { shout(2, pick(['anne...', 'beş dakika daha...', 'o benim balım...', 'bugün okul yok...']), 26, '#fff', 60); Cal.mumble(); } }
  else if (B.kind === 'goz') { B.eye = t > 16 && t < 30 ? 1 : 0; if (t === 30) Cal.eyeShut(); }
  else if (t === 14) { B.vq = -.06; B.a = .05; Cal.nod(); } if (B.kind === 'don') B.a *= .95;
}
function openEye() { const B = M.B; B.st = 'bak'; B.t = 0; B.vq = .035; const f = M.men.filter((p) => p.free).sort((a, b) => b.loud - a.loud || Math.random() - .5); B.tgt = f[0] || M.men[0]; B.stay = rnd(30, 50); B.hops = Math.random() < .75 ? 1 : 2; B.lx = 480; B.twice = Math.random() < .28 ? 1 : 0; B.gone = 0; Cal.eye(); quake(3); M.men.forEach((p) => { p.lit = p.seen = 0; if (p.free && p.still && p.still < 16 && p.x > p.home + 25) { shout(p, 'SON ANDA!', 28, '#7fe3ff', 36); if (p.team === 0) count('sonanda'); } }); }
function look(B, r) {
  if (!B.all) {
    if (B.gone) { if (--B.gone === 31) Cal.again(); if (B.gone === 0) { B.t = 0; Cal.eye(); B.vq = .03; shout(2, 'HA!', 44, '#ffd23e', 30, 2); B.stay = rnd(18, 30); B.hops = 0; } return; }
    const g = B.tgt; B.lx += clamp((g.px - B.lx) * .16, -24, 24);
    if (Math.abs(g.px - B.lx) < 60 && --B.stay <= 0) { if (B.hops-- > 0 && other(g).free) { B.tgt = other(g); B.stay = rnd(24, 44); } else if (B.twice) { B.twice = 0; B.gone = 34 + (Math.random() * 14 | 0); Cal.eyeShut(); return; } else return sleepAgain(); }
    for (const q of M.men) { if (q !== g && q.free && (Math.abs(q.vx) > 1.2 || q.load) && Math.abs(q.px - B.lx) > EDGE && !sly(q)) { if ((q.att = (q.att || 0) + 1) > 9) { B.tgt = q; B.stay = Math.max(B.stay, 24); q.att = 0; } } else q.att = 0; }
    if (B.t > 260) return sleepAgain();
  }
  if (B.t < 5) return;
  for (const p of Math.random() < .5 ? M.men : [M.men[1], M.men[0]]) { if (!p.free || (!B.all && Math.abs(p.px - B.lx) > EDGE)) { p.lit = 0; continue; } p.lit++; if (p.lit % 22 === 8 && !M.dark) FX.push({ k: 0, x: p.x + p.dir * -14, y: p.FL - 150 * p.s, vx: -p.dir, vy: -1, g: .12, s: 3.4, t: 0, m: 20, c: '#a9e4ff' }); if (p.moving && !sly(p)) { if (++p.seen >= p.luck) return caught(p); } else p.seen = Math.max(0, p.seen - .4); }
}
/* under a box, or made of wood: slow steps are not noticed */
const sly = (p) => (M.rule.box || p.wood) && Math.abs(p.vx) < 2.9 && !p.load;

function caught(p, how, say0) {
  const B = M.B; if (!p.free || M.over) return; M.hits[p.team]++; B.st = 'kizgin'; B.t = 0; B.eye = 0; B.vq = .05; B.a = B.sway = 0; B.hop = Math.min(0, B.hop); B.flip = 0; p.m = 'kork'; p.t = 0; p.cub && (p.cub = 0); p.load = 0; p.pose = null; p.still = 0; p.lit = 0; M.men.forEach((q) => (q.seen = 0));
  shout(p, say0 || 'GÖRDÜ!', 46, '#ff6a4a', 26, 3); Cal.roar(); freeze(5); quake(7);
  if (B.nut && M.sab && M.sab !== p) { shout(other(p), 'SABOTAJ!', 36, '#ffd257', 60, 2); if (M.sab.team === 0) { count('findik'); M.coins++; } B.nut = 0; }
  const k = how || (p.px > 400 && Math.random() < .6 ? 'kap' : pick(['vur', 'vur', 'vur', 'ez', 'cam'])); M.paw = { k, p, t: 0, x: RAISED[0] + B.x, y: RAISED[1] };
}
const hugAt = () => [662 + M.B.x, 412], ROAR = 7; // the first ticks: only the roar, the paw is still up
const poseOf = () => { const B = M.B, q = M.paw; if (q && q.p.m === 'kucak' && q.p.t > 14) return 0; return B.st === 'kizgin' ? (q && q.t > ROAR ? 3 : 2) : (B.st === 'bak' && !B.gone) || B.eye ? 1 : 0; };
function paw() {
  const q = M.paw; if (!q) return; if (++q.t <= ROAR) return; const p = q.p, t = q.t - ROAR, cx0 = p.x, cy0 = p.y - 20 * p.s, go = (x, y, k) => { q.x += (x - q.x) * k; q.y += (y - q.y) * k; }, home = (k) => go(RAISED[0] + M.B.x, RAISED[1], k);
  if (q.k === 'ez') { if (t < 13) go(p.x + 14, 100, .3); else if (t === 13) slow(16, .4); else if (t < 18) { q.x = p.x + 6; q.y = mix(100, p.FL - 40, (t - 13) / 4); } else if (t === 18) { q.y = p.FL - 34; smashAll(p); p.m = 'ezik'; p.t = 0; Cal.flat(p.x); freeze(6); quake(18); ring(p.x, p.FL, 130, '#ffd23e'); puff(p.x, p.FL, 14, 'rgba(255,225,190,.6)', 6); shout(p, 'PESTİL!', 50, '#ffd23e', 54, 3); } else if (t > 30) home(.16); if (t > 50) M.paw = null; return; }
  if (q.k === 'kap') { if (t < 6) go(620 + M.B.x, 210, .25); else if (t < 13) go(p.x + 20, p.y - 10, .5); else if (t === 13) { smashAll(p); p.m = 'kucak'; p.t = 0; Cal.grab(); freeze(4); quake(6); if (!p.end) shout(2, pick(['OYUNCAĞIM!', 'AYICIĞIM!', 'GEL BURAYA!']), 36, '#ff9ec4', 56, 3); } else { const h = hugAt(); go(h[0] + 4, h[1] + 24, .16); if (p.m !== 'kucak') M.paw = null; } if (t > 260) M.paw = null; return; }
  // vur and cam: wind up over the head, then a full swing
  if (t < 11) go(p.x + 180, 130, .3); else if (t === 11) slow(14, .35); else if (t < 16) { const k = (t - 11) / 4; q.x = mix(p.x + 180, p.x + 34, k); q.y = mix(130, cy0, k * k); }
  else if (t === 16) { smashAll(p); freeze(7); quake(20); sparks(p.x, cy0, 18, '#ffe08a', 13); ring(p.x, cy0, 150, '#fff'); for (let i = 0; i < 3; i++) M.stains.push({ x: p.x + rnd(-70, 50), y: p.FL + rnd(-3, 8), t: 0 }); while (M.stains.length > 9) M.stains.shift();
    if (q.k === 'cam') { p.m = 'cam'; p.t = 0; p.cx = clamp(p.x + rnd(-60, 160), 230, 560); p.x0 = p.x; p.y0 = p.y; Cal.toGlass(); } else { const T = 50; shout(p, pick(['UÇTU!', 'ŞAPLAK!', 'GÜLE GÜLE!', 'HOOOP!', 'BAY BAY!']), 50, '#ffd23e', 54, 3); p.fling((40 - p.x) / T - 3, -14.5, -.42, 70); slow(26, .5); Cal.swat(p.x); } }
  else if (t < 24) { q.x -= 13; q.y += 2; } else home(.14); if (t > 46) M.paw = null;
}
/* what a thief does while the bear has it */
const limp = (p, up) => { p.raise = up; p.ground = false; p.arms({ g: .4, floor: p.FL }); p.legs(p.FL); };
const STATES = {
  kork(p) { const t = p.t; p.vx *= .7; p.x += p.vx; p.y = p.FL - LEG * p.s - Math.max(0, Math.sin(Math.min(1, t / 14) * PI)) * 26; p.a *= .8; p.ha = Math.sin(t * 1.6) * .12; p.sq = t < 6 ? .22 : .06; limp(p, 1); if (t > 90) p.m = 'yuru'; },
  ezik(p) { const t = p.t; p.vx = 0; p.a = 0; p.ha = 0; p.y = p.FL - LEG * p.s; if (t < 26) { p.flat = 0; p.rx = p.x; } else if (t < 74) { const k = (t - 26) / 48; p.x = mix(p.rx, p.home, k * k * (3 - 2 * k)) + Math.sin(k * 15) * 22 * (1 - k); p.flat = Math.sin(k * PI) * 170; p.a = 0; if (t % 12 === 0) Cal.paper(); } else { Cal.popUp(); p.reset(p.home); p.sq = .3; p.bend = -20; shout(p, 'POP!', 30, '#fff', 30); return; } limp(p, .2); },
  cam(p, w) { const t = p.t; if (t === 13) { Cal.glass(); freeze(8); quake(22); VOICE[p.team] = null; } if (t > 38 && t % 9 === 0 && t < 76) Cal.slide(t); if (t > 82) { p.fling(0, 0, .05, 22); p.x = p.home; p.y = -40; p.a = .4; return; } p.x = p.x0; p.y = p.y0; p.a = 0; limp(p, 1); },
  kucak(p) { const t = p.t, h = hugAt(); if (t > 14 && p.end) { const s = Math.sin(t * .2); p.x = h[0]; p.y = h[1]; p.a = s * .1; p.sq = s * .1; M.B.a = s * .012; if (t % 16 === 0) heart(h[0] + rnd(-40, 40), h[1] - 110); limp(p, 1); p.dir = -1; return; } if (t < 20) { p.x += (h[0] - p.x) * .2; p.y += (h[1] - p.y) * .2; p.a = -.3; } else { p.x = h[0]; p.y = h[1]; p.a = Math.sin(t * .25) * .14; if (t % 18 === 2) { p.sq = -.25; p.vsq = .03; M.B.vq = .02; Cal.squeeze(); heart(p.x + rnd(-50, 40), p.y - 110); } p.sq += -p.sq * .1; } p.dir = -1; limp(p, 1); if (t > 46) { const T = 56; p.fling((60 - p.x) / T, -14, -.35, 66); M.paw = null; sleepAgain(); Cal.toss(); shout(2, pick(['SIKILDI!', 'YETER BU KADAR!', 'HADİ EVE!']), 34, '#fff', 46, 3); } },
  sevinc(p) { const t = p.t, q = Math.abs(Math.sin(t * .17)); p.x += (Math.max(130, Math.min(p.x, 430)) - p.x) * .03; p.y = p.FL - LEG * p.s - q * 46 * p.s; p.a = Math.sin(t * .17) * .2; p.ha = -Math.sin(t * .17) * .25; p.dir = Math.sin(t * .085) > 0 ? 1 : -1; p.raise = 1; p.ground = false; p.vy = 0; p.arms({ g: .4, floor: p.FL }); p.legs(p.FL); if (t % 18 === 0) Cal.dance(t / 18 | 0); }
};
function heart(x, y) { M.hearts ||= []; M.hearts.push({ x, y, t: 0 }); if (M.hearts.length > 8) M.hearts.shift(); }

/* ---------- end ---------- */
function finish(win) {
  if (M.over) return; M.over = 1; M.win = win; M.wait = 170; M.world.wait = 1; const l = M.men[1 - win], a = M.men[win]; slow(40, .4); M.B.st = 'kizgin'; M.B.t = 0; M.B.hop = 0; if (M.rule.off) M.rule.off(M); M.rule = RULES[0]; if (M.dark) { M.dark = 0; bgOld = true; } M.men.forEach((p) => p.size(1));
  a.m = 'sevinc'; a.t = 0; a.y = a.FL - LEG * a.s; a.ko = 0; a.x = clamp(a.x, 130, 430); l.m = 'kork'; l.t = 0; l.ko = 0; l.y = l.FL - LEG * l.s; l.a = 0; l.end = 1; M.B.x = 0; M.B.flip = 0; M.B.flip = 0; M.paw = { k: 'kap', p: l, t: 0, x: RAISED[0], y: RAISED[1] }; if (M.hits[0] === 0 && !M.idle) count('temiz'); if (!M.idle) Cal.finish(); if (!M.idle) Banner.show(M.humans === 1 ? (win ? 'BALLAR ONUN!' : 'BALLAR SENİN!') : M.teams[win].ad.toUpperCase() + ' KAZANDI!', M.why || M.humans === 1 && win ? 'Ayı da seni sevdi' : 'Ayı yeni oyuncağını buldu'); bits(a.x, a.FL - 120, 40, [KITCOL[M.teams[win].kit], '#ffd23e', '#fff', '#ff5d8f'], 12, .16, 9, 110);
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; M.t++; const r = M.rule, w = M.world;
  if (!M.over) {
    if (!M.extra) { M.left--; if (--M.actT <= 0) { if (M.left > 0) nextAct(); else if (M.sc[0] !== M.sc[1]) finish(M.sc[0] > M.sc[1] ? 0 : 1); else { M.extra = 1; Banner.show('UZATMA!', 'İlk küp kazanır'); Cal.bell(); } } else if (M.left < 300 && M.left % 60 === 0) { Cal.last5(M.left / 60); word(String(M.left / 60), W / 2, 112, 44, '#ff6a4a', 40); } }
    else if (++M.extra > 1300) { const k = M.hits[0] < M.hits[1] ? 0 : M.hits[1] < M.hits[0] ? 1 : pick([0, 1]); M.why = 'Az yakalanana +1'; M.sc[k]++; finish(k); }
    if (M.rule.step && !M.over) M.rule.step(M);
  }
  for (const p of M.men) { const b = BTN[p.team]; if (p.nutCd) p.nutCd--; if (b.hit) { if (M.t - (p.lastHit || 0) < 17 && p.lastLen < 9 && p.still !== 0) throwNut(p); p.lastHit = M.t; } if (b.up) p.lastLen = M.t - p.lastHit; p.step(b, w); if (p.free && p.dir < 0 && p.x <= p.home) deliver(p); }
  bear(); paw(); flying(); nuts(); steal(); if (M.pile) M.pile--; if (M.bk && --M.bk[1] < 0) M.bk = null;
  for (let i = M.pats.length; i--;) if (++M.pats[i].t > 26) M.pats.splice(i, 1); for (let i = M.stains.length; i--;) if (++M.stains[i].t > 420) M.stains.splice(i, 1); for (const v of VOICE) if (v) v.t++; if (M.hearts) for (let i = M.hearts.length; i--;) if (++M.hearts[i].t > 50) M.hearts.splice(i, 1);
  if (M.over && --M.wait === 0) { if (M.idle) return Def.idle(); return matchOver(M.sc, Math.round(M.coins)); }
}
/* walk past somebody who stands still and take the top jar */
function steal() {
  if (M.stealCd) { M.stealCd--; return; } if (M.over) return; for (const a of M.men) { const b = other(a); if (a.free && b.free && Math.abs(a.vx) > .9 && !b.moving && !b.load && b.jars.length && a.jars.length < a.cap && Math.abs(a.px - b.px) < 24 && b.x > b.home + 40 && b.x < b.pile - 40) { const j = b.jars.pop(); j.pop = 14; a.jars.push(j); a.bend = -10; b.vt += a.dir * .02; b.vha += .2; a.hands[0].y -= 60; M.stealCd = 50; shout(a, 'YÜRÜTTÜ!', 38, '#7fe3ff', 50, 2); Cal.steal(); sparks(a.x, a.y - 110, 7); if (a.team === 0) count('calma'); return; } }
}

/* ---------- computer thief: sees the bear late, sometimes not at all ---------- */
const HABIT = { v: .8, goal: [2, 3], miss: 0, nut: 0, brave: 0, slow: 0, fear: 0 };
const newBrain = (h) => ({ ...HABIT, ...(h || {}), hist: [], goal: 0, on: 0, seq: [] });
robot = (k, was) => {
  if (!M || M.over) return 0; const p = M.men[k], q = p.ai, B = M.B, r = M.rule, L = M.idle ? .55 : M.level; if (!p.free) { q.on = 0; return 0; }
  let now = B.st === 'bak' && !B.gone ? 2 : B.st === 'uyari' || B.st === 'sahte' ? 1 : 0; if (r.id === 'gezer') now = Math.abs(p.px - walkAt()) < WALKR + 40 + L * 20 && M.walk.t > 0 ? 2 : 0; if (r.id === 'disko') { const t = M.beat % 170; now = B.st === 'bak' ? 2 : M.beat > 0 && t > 122 - L * 6 ? 1 : 0; } if (r.id === 'gaz') now = M.gas.some((g) => g.x > p.px && g.x - p.px < 120) ? 1 : 0; if (B.st === 'kizgin') now = 0;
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
/* breathing is painted once in 10 sizes and then copied pixel for pixel: the big bear costs almost nothing while it sleeps */
const VB = .03, breath = (o) => Array.from({ length: 10 }, (_, i) => { const v = (i / 9 * 2 - 1) * VB; return bearPic(0, 1 - v * .5, 1 + v, o); });
const BREATH = breath(), BREATHD = breath({ dark: 1 }), HUGE = Array.from({ length: 8 }, (_, i) => { const v = (i / 7 * 2 - 1) * .07; return bearPic(0, 1 + v * .7, 1 + v); });
/* squashed and stretched sizes are painted ahead too: [asleep, one eye, roar, roar with the long arm, asleep in the dark, turned round] */
const SQ = [-.13, -.09, -.055, -.028, 0, .028, .055], SIZE = [[0], [1], [2], [2, { arm: 1 }], [0, { dark: 1 }], [0, { flip: 1 }]].map(([k, o]) => SQ.map((v) => bearPic(k, 1 - v * .6, 1 + v, o)));
const near = (v) => { let b = 0; for (let i = 1; i < SQ.length; i++) if (Math.abs(SQ[i] - v) < Math.abs(SQ[b] - v)) b = i; return b; };
/* copy without any stretching, the shake of the stage included */
function blit(c, img, x, y) { const t = shake > .4 ? c.getTransform() : null; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(img, Math.round(x * scale + (t ? t.e : 0)), Math.round(y * scale + (t ? t.f : 0))); c.restore(); }
function drawBear(c) {
  const B = M.B, pose = poseOf(), br = !pose && B.st === 'uyku' ? Math.sin(B.br * TAU) * VB : 0, big = pose ? 0 : B.big || 0, x = BX + B.x + (B.sway || 0) + (B.st === 'uyari' ? Math.sin(B.t * .7) * 1.6 : 0), y = BY + B.hop;
  const calm = !pose && !B.flip && Math.abs(B.sq) < .014, f = (calm && big ? HUGE[clamp(Math.round((big / .07 + 1) * 3.5), 0, 7)] : calm ? (M.dark ? BREATHD : BREATH)[clamp(Math.round(((br + B.sq) / VB + 1) * 4.5), 0, 9)] : SIZE[pose || (B.flip ? 5 : M.dark ? 4 : 0)][near(B.sq + br)])();
  if (Math.abs(B.a) < .003) return blit(c, f, x + f.ox, y + f.oy); c.save(); c.translate(x, y); c.rotate(B.a); c.drawImage(f, f.ox, f.oy, f.w, f.h); c.restore();
}
function noseAt() { const B = M.B, n = NOSES[Math.min(2, B.pose)]; return [B.flip ? BX * 2 - n[0] + B.x : n[0] + B.x + (B.sway || 0), n[1] + B.hop]; }
function drawNose(c) {
  const B = M.B, f = B.flip ? -1 : 1, [x, y] = noseAt(); if (B.st === 'uyku' && !B.pose && !M.over) { const s = B.bub * 1.05 * (B.m > 75 ? 1 + Math.sin(M.t * .9) * .05 : 1); put(c, bubblePic(), x - f * 30 * s - f * 2, y + 14, 0, s); }
  for (const z of B.z) { const k = z.t / 110; c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; put(c, zPics[z.k](), x + f * (24 - k * 50) + z.x + Math.sin(z.t * .08) * 12, NOSE[1] + B.hop - 130 - k * 80, Math.sin(z.t * .06) * .25, z.s * (.45 + k * .75)); } c.globalAlpha = 1;
  if (B.st === 'uyari' || B.st === 'sahte' || (B.st === 'bak' && B.gone)) { const t = B.st === 'bak' ? 20 : B.t, k = Math.min(1, t / 6), hop = Math.abs(Math.sin(B.t * .2)) * 10; put(c, qPic(), x - f * 34, y - 128 - hop, Math.sin(B.t * .3) * .15, k * (1.12 + Math.sin(B.t * .4) * .08)); }
}
const qPic = cache(() => textStamp('?', 72, '#ffd23e'));
/* the light from the open eye */
function beam(c) {
  const B = M.B; if (B.st !== 'bak' || B.gone) return; const ex = EYE[0] + B.x, ey = EYE[1], k = Math.min(1, B.t / 5); if (B.all) { c.globalAlpha = .24; c.fillStyle = '#ffe9a0'; c.beginPath(); c.moveTo(ex, ey); c.lineTo(10, 190); c.lineTo(10, 536); c.lineTo(560, 536); c.fill(); c.globalAlpha = 1; return; }
  /* a cone that touches the round spot on both sides: worked out on a circle, then squeezed */
  const y = 398, rx = 100 * k, ry = 140 * k, dx = (ex - B.lx) / (rx || 1), dy = (ey - y) / (ry || 1), d = hyp(dx, dy), t = Math.atan2(dy, dx), g = d > 1.02 ? Math.acos(1 / d) : 0, hit = M.men.some((p) => p.seen > 1); c.globalAlpha = M.dark ? .46 : .27; c.fillStyle = hit ? '#ff7a4a' : '#ffe9a0'; c.beginPath(); if (g) c.moveTo(ex, ey); c.ellipse(B.lx, y, rx, ry, 0, t + g, t - g + TAU); c.closePath(); c.fill(); c.globalAlpha = 1;
}
/* the rubber arm: paw at q, the rest stretched up to the shoulder */
function drawPaw(c) {
  const q = M.paw; if (!q || q.t <= ROAR) return; const hug = q.p.m === 'kucak', sx = (hug ? 806 : SHOULDER[0]) + M.B.x, sy = hug ? 392 : SHOULDER[1], a = Math.atan2(sy - q.y, sx - q.x), Z = hug ? 1 : 1.2, L = hyp(sx - q.x, sy - q.y) / Z, P = pawPic(), z = scale; c.save(); c.translate(q.x, q.y); c.rotate(a); c.scale(Z, Z); if (q.t < 44) c.imageSmoothingEnabled = false;
  if (L > 34) c.drawImage(P, 98 * z, 0, 162 * z, P.height, 50, -58, L + 2, 116); c.drawImage(P, 0, 0, 112 * z, P.height, -48, -58, 112, 116); c.restore();
}
function drawMan(c, p) {
  const s = p.s; if (p.m === 'cam') return; if (M.dark && !p.lit && p.m === 'yuru') return eyesOnly(c, p); if (!M.dark && p.free) blit(c, glowPic(), p.x - 65, p.y - 100 * s);
  if (p.m === 'ezik') { const f = p.flat || 0, k = p.t < 26 ? 1 : 0; softShadow(c, p.x, p.FL + 3, 60 * s, 8, .3); c.save(); c.translate(p.x, p.FL - f); if (!k) c.rotate(Math.sin(p.t * .2) * .45); c.scale(k ? 1.75 + Math.sin(p.t * .8) * .05 * (1 - p.t / 26) : 1.35, k ? .13 : .16 + Math.abs(Math.sin(p.t * .16)) * .5); c.translate(-p.x, -p.FL); p.all(c); c.restore(); return; }
  if (p.m !== 'kucak') p.shadow(c, p.FL); p.all(c); if (M.rule.box && p.free) drawBale(c, p);
}
/* inside a bale of hay: legs out while sneaking, only the eyes out while hiding */
function drawBale(c, p) { const s = p.s, k = p.boxK = mix(p.boxK || 0, p.still ? 1 : 0, .3), y = mix(p.y + 4 * s, p.FL - 56 * s, k), a = p.still ? Math.sin(p.still * .2) * .02 : p.a * .6 + Math.sin(p.foot * 2) * .06; c.save(); c.translate(p.x + p.dir * 3, y); c.rotate(a); c.scale(p.dir * s * (1 + k * .06), s * (.88 + k * .2)); c.drawImage(balePic(), -59, -55, 118, 110); c.restore(); }
function eyesOnly(c, p) { p.drawJars(c); const h = p.head(), bl = (M.t + p.team * 60) % 150 < 6, r = h.r * .3; for (const e of [-.05, .55]) { const x = h.x + p.dir * h.r * e, y = h.y; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, r, bl ? 1.5 : r * 1.25, 0, 0, TAU); c.fill(); if (bl) continue; c.fillStyle = KITCOL[p.kit]; c.beginPath(); c.arc(x + p.dir * r * .3, y, r * .62, 0, TAU); c.fill(); c.fillStyle = '#120804'; c.beginPath(); c.arc(x + p.dir * r * .35, y, r * .36, 0, TAU); c.fill(); } }
/* stuck on the inside of the screen */
function drawGlass(c, p) { const t = p.t, k = Math.min(1, t / 13), z = mix(1, 3.1, k * k), sl = t > 38 ? Math.pow((t - 38) / 44, 2) * 520 : 0, x = mix(p.x0, p.cx, k), y = mix(p.y0, 462, k) + sl; if (t >= 13) { c.globalAlpha = clamp((82 - t) / 18, 0, 1); blit(c, crackPic(), p.cx - 210, 40); c.globalAlpha = 1; } const q = t >= 13 ? Math.max(0, 1 - (t - 13) / 8) : 0; c.save(); c.translate(x, y); c.rotate(t < 13 ? (1 - k) * 6 : Math.sin(t * .1) * .05); c.scale(z * (1 + q * .4), z * (t >= 13 ? .92 - q * .3 : 1)); c.translate(-p.x, -p.y); p.all(c); c.restore(); }
function drawPile(c, l) { const q = PILE[l]; if (M.pile && M.pileL === l) { const b = 1 + Math.sin(M.pile) * .05; c.drawImage(q.p(), q.x + q.w / 2 * (1 - b), q.y + q.h * (1 - b), q.w * b, q.h * b); } else blit(c, q.p(), q.x, q.y); if (l && M.gold) { const x = 522, y = 258 + Math.sin(M.t * .1) * 5; c.save(); c.translate(x, y); c.rotate(M.t * .02); c.fillStyle = 'rgba(255,226,110,.3)'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * PI / 8, r = i % 2 ? 22 : 54; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); put(c, goldPic(), x, y, Math.sin(M.t * .07) * .12, 1.35); } }
/* the stash at home: a bale of hay in the thief's colour with the pots brought home on it, painted again only when the score changes */
const STASH = [[20, 96, 66], [52, 112, 76]], full = [{}, {}], bales = {};
function drawStash(c, k) {
  const p = M.men[k], kit = M.teams[k].kit, F = p.FL, [x, w, h] = STASH[p.lane], n = Math.min(9, M.sc[k]), b = M.bk && M.bk[0] === k ? Math.sin(M.bk[1]) * 3 : 0, key = kit + n + '.' + sizeNo + k, q = full[k];
  if (q.key !== key) { q.key = key; const B = (bales[kit + p.lane] ||= tinted('saman', w, h, KITCOL[kit])); q.p = stamp(130, 160, (c) => { for (let i = 9; i--;) { if (i >= n) continue; const row = i < 4 ? 0 : i < 7 ? 1 : 2, u = 65 + ((i - [0, 4, 7][row]) - (3 - row) / 2) * 24, y = 162 - h - row * 22, z = .74; c.drawImage(jarPic(), u - JW * z / 2, y - JH * z, JW * z, JH * z); } c.drawImage(B(), 65 - w / 2, 158 - h, w, h); }); }
  if (b) c.drawImage(q.p, x - 65, F - 150 - b, 130, 160 + b); else blit(c, q.p, x - 65, F - 150);
}
/* first round only: a key beside each player that is held down while it is safe and jumps up when the bear stirs */
const CAPS = ['W', '↑'].map((s) => [capPic(s, 0), capPic(s, 1)]);
function hint(c, k) { if (M.act > 1 || M.idle || M.over) return; const B = M.B, on = B.st === 'uyku' && M.t % 90 > 12; { const p = M.men[k]; if (k >= M.humans || !p.free) return; const n = CAPS[p.team][on ? 1 : 0](); put(c, n, p.x - 66 * p.s, p.FL - 34 * p.s, 0, on ? 1 : 1.12 + Math.sin(M.t * .5) * .06); } }
function draw(c) {
  if (!M) return; const r = M.rule, B = M.B, roam = r.id === 'gezer' || B.back; for (const s of M.stains) { c.globalAlpha = s.t > 360 ? (420 - s.t) / 60 : .95; c.drawImage(stainPic(), s.x - 44, s.y - 12, 88, 27); } c.globalAlpha = 1;
  if (r.floor) r.floor(M, c); if (!roam) drawBear(c); drawPile(c, 0); if (roam) { drawPile(c, 1); drawBear(c); } if (r.under) r.under(M, c); beam(c); for (const p of M.pats) { c.globalAlpha = 1 - p.t / 30; put(c, patPics[p.k](), p.x, p.y - p.t * .4, 0, 1 + p.t * .01); } c.globalAlpha = 1;
  for (const k of [1, 0]) { const p = M.men[k], w = M.paw && M.paw.p === p; drawStash(c, k); if (!k && !roam) drawPile(c, 1); if (w && p.m === 'kucak') { drawMan(c, p); drawPaw(c); } else { const back = w && M.paw.k === 'vur' && M.paw.t >= 16 + ROAR; if (back) drawPaw(c); hint(c, k); drawMan(c, p); if (w && !back) drawPaw(c); } }
  drawNose(c); if (r.draw) r.draw(M, c);
  for (const f of M.fly) if (f.k === 'fall' || f.t >= 0) put(c, f.gold ? goldPic() : jarPic(), f.x, f.y, f.a || 0, .95); for (const n of M.nuts) put(c, slipperPic(), n.x, n.y, n.t * .45, 1.25); if (M.hearts) for (const h of M.hearts) { c.globalAlpha = Math.min(1, (50 - h.t) / 15); put(c, heartPic(), h.x + Math.sin(h.t * .15) * 10, h.y - h.t * 1.6, 0, .6 + h.t * .015); } c.globalAlpha = 1;
  for (const p of M.men) if (p.m === 'cam') drawGlass(c, p); drawFx(c); drawVoice(c);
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
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Basılı tut: yürü. Bırak: don kal! Ayı bakarken kımıldama. Dururken iki kez hızlı bas: ayıya terlik at.',
    daily: [['kup', 15, '15 küp bal kaçır'], ['yuttu', 10, 'Ayıyı 10 kez kandır'], ['calma', 3, 'Rakipten 3 küp yürüt'], ['kule', 3, '3 kez en az 4 küpü birden taşı'], ['findik', 2, 'Terlikle rakibi 2 kez yakalat'], ['temiz', 1, 'Hiç yakalanmadan bir maç bitir'], ['sonanda', 5, '5 kez son anda don']],
    stats: [['kup', 'Bal küpü'], ['yuttu', 'Kandırma'], ['calma', 'Yürütme'], ['kule', 'Büyük kule'], ['findik', 'Sabotaj'], ['sonanda', 'Son anda']],
    rivals: [R('tosun', 'kirmizi', .05, 'Yavaş ve dalgın', { v: .5, goal0: [1, 1], miss: .55, lazy: .009 }, 'ordek'), R('panik', 'mavi', .15, 'Her sese donar', { v: .58, goal0: [1, 1], fear: 3.2, lazy: .006, miss: .2 }, 'koyun'), R('koca', 'mor', .24, 'Bir küp daha ister', { v: .6, goal0: [4, 6], miss: .55, lazy: .011 }, 'yavru'), R('bilgin', 'yesil', .33, 'Hiç ses çıkarmaz', { v: .5, goal0: [2, 3] }, 'terlik'), R('tarik', 'mavi', .42, 'Hep koşar', { v: 1.2, goal0: [2, 2] }, 'peruk'), R('limon', 'yesil', .5, 'Terlik atmaya bayılır', { v: .78, goal0: [2, 4], nut: 1, miss: -.08 }, 'ari'), R('kaleci', 'siyah', .58, 'Sabırlı, kolay yakalanmaz', { v: .72, goal0: [3, 4], miss: -.12, fear: .3 }, 'saman'), R('pilot', 'kirmizi', .66, 'Frene basmaz', { v: .95, goal0: [2, 4], miss: .06 }, 'ordek'), R('portakal', 'yesil', .74, 'Ayı sana bakarken yürür', { v: .72, goal0: [2, 4], brave: .8, miss: -.08 }, 'yavru'), R('kirpi', 'pembe', .82, 'Donarsan küpünü yürütür', { v: .72, goal0: [3, 4], brave: .4, miss: -.06 }, 'peruk'), R('yilan', 'turkuaz', .91, 'Sinsi sinsi terlik atar', { v: .7, goal0: [2, 4], brave: .4, nut: 1.2 }, 'koyun'), R('tahta', 'altin', 1, 'Ayı onu odun sanıyor', { v: .48, goal0: [2, 3], nut: .4, lazy: .005, miss: .05 }, 'saman')],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load(k.slice(0, 2).map((n) => 'o-' + n).concat('f-turuncu', 'f-turkuaz')).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .6, teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); humans = 0; } }); },
    start(o) { humans = DEMO ? 0 : o.humans; const r = o.mode === 'turnuva' && Def.rivals[next.i]; if (r) { o.habit = r.habit; o.hat = r.hat; o.boss = r.kim[0] === 'tahta'; } else if (o.mode === 'seri') o.habit = pick(Def.rivals).habit; o.rule0 = o.rule; newMatch(o, false); }
  });
}
load(['a-magara', 'ayi-uyku', 'ayi-tek-goz', 'ayi-kizgin', 'ayi-pati', 'bal-kupu', 'ordek', 'ari', 'peruk', 'terlik', 'koyun', 'saman']).then(boot);
