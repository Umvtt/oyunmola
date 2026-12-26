/* Tavuk Kapmaca. Two kids chase chickens round a farmyard and stack them on their heads, one button each.
   Tap: jump on. Hold: turn round in the air. A tower that comes home counts 1, 3, 6, 10, 15 ..., so a tall one is worth it, but it wobbles.
   Jump into the other one to scatter their chickens, and mind the fox. */
const FL = 478, GOAL = 3, ROUND = 60 * 20, TEAM = ['#ff7a1f', '#19c4d8'], KIT = ['turuncu', 'turkuaz'], HOME = 104, LIMIT = 50, BREATH = 12, HOLD = 13;
let M = null;
const PICS = ['a-ciftlik', 'tavuk', 'tavuk-panik', 'tavuk-altin', 'horoz', 'civciv', 'tilki', 'kumes', 'inek', 'saman', 'traktor', 'kaz', 'trambolin'];

/* ---------- birds: w, h size, n = how many it counts, up = height in the tower, pic = its picture, scared = the one it has on a head or in the air ---------- */
const KIND = { tavuk: { w: 78, h: 78, n: 1, up: 38, pic: 'tavuk', scared: 'tavuk-panik' }, altin: { w: 86, h: 86, n: 3, up: 42, pic: 'tavuk-altin' }, dev: { w: 124, h: 124, n: 2, up: 62, pic: 'tavuk', scared: 'tavuk-panik' }, civciv: { w: 46, h: 46, n: 1, up: 25, pic: 'civciv', left: 1 }, horoz: { w: 96, h: 96, n: 3, up: 48, pic: 'horoz' }, inek: { w: 168, h: 78, n: 5, up: 56, pic: 'inek' } };
const PAINT = { yok: ['Beyaz', 0], pembe: ['Pembe', 30, '#ff9ac4'], mavi: ['Mavi', 50, '#8fc8ff'], limon: ['Limon', 70, '#ffe95a'], nane: ['Nane', 90, '#8df0b4'], mor: ['Mor', 110, '#c39bff'], turuncu: ['Çilli', 130, '#ffb070'], gece: ['Kara tavuk', 160, '#5c5468'], altin: ['Altın tavuk', 250, ''] };
const beasts = {};
/* a bird painted once. mood 1 = scared. The chickens in a team's tower and coop wear the colour that player bought */
function beast(k, dye = 'yok', mood = 0, flip = 0) {
  if (dye === 'altin' && (k === 'tavuk' || k === 'dev')) mood = 2; if (k !== 'tavuk' && k !== 'dev') dye = 'yok'; const q = KIND[k], name = mood === 2 ? 'tavuk-altin' : mood && q.scared || q.pic, id = k + dye + name + flip;
  return (beasts[id] ||= cache(() => stamp(q.w, q.h, (c) => { const i = IMG[name]; if (!has(name)) return; const z = Math.min(q.w / i.width, q.h / i.height), w = i.width * z, h = i.height * z, X = (q.w - w) / 2, Y = q.h - h; if (flip) { c.translate(q.w, 0); c.scale(-1, 1); } c.drawImage(i, X, Y, w, h); const col = PAINT[dye][2]; if (col) { c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.fillRect(0, 0, q.w, q.h); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, X, Y, w, h); } })))();
}
function kind(s, k) { s.k = k; s.q = KIND[k]; }
function drop(k = 'tavuk', x = rnd(230, W - 230), y = -70) { const s = { x, y, vx: 0, vy: 1, a: rnd(-.5, .5), va: rnd(-.04, .04), st: 'fly', dir: pick([-1, 1]), t: 0, cd: 0, sq: 0, ph: rnd(0, TAU), shy: rnd(.6, 1.2) }; kind(s, k); if (k === 'tavuk' && M.rule.make) M.rule.make(s, M); M.herd.push(s); return s; }
const baa = (h = 1) => { if (Loop.tick - (M.baaT || -9) < 5) return; M.baaT = Loop.tick; const f = rnd(560, 720) * h; for (const [q, a] of [[1, 0], [1.05, .08], [1.6, .17]]) Snd.tone(f * q, f * q * .78, .08, 'square', .04, a); };
const feathers = (x, y, n) => bits(x, y, n, ['#ffffff', '#fff6ea', '#ffe3c4'], 5, .045, 8, 90);
const crow = () => { for (const [f, g, a, d] of [[620, 640, 0, .12], [700, 720, .16, .12], [880, 1020, .32, .2], [1000, 620, .54, .42]]) Snd.tone(f, g, d, 'sawtooth', .055, a); };
const honk = () => { for (const a of [0, .16]) { Snd.tone(520, 330, .09, 'sawtooth', .07, a); Snd.tone(480, 260, .12, 'sawtooth', .06, a + .05); } };

/* big words get a free place: below the score strip, not on the round's name, not on each other. All words rise at the same speed, so a free place stays free */
const wordAt = word; word = (s, x, y, size = 26, col = '#fff', life = 48) => {
  if (WORDS.some((w) => w.s === s && w.t < 30 && Math.abs(w.x - x) < 160)) return; // the same word is still there
  wordAt(s, x, y, size, col, life); const n = WORDS.pop(), tall = (w) => w.img.h * .66, top = 136 + life * .35 + tall(n) / 2, now = (w) => w.y - w.t * .35; n.size = size; n.s = s;
  const free = (y) => y >= top && y < H - 40 && !(Banner.t < 88 && Banner.a && Math.abs(y - 200) < 58 + tall(n) / 2 && Math.abs(n.x - W / 2) < (Math.max(Banner.a.w, Banner.b ? Banner.b.w : 0) + n.img.w) / 2) && !WORDS.some((w) => Math.abs(now(w) - y) < (tall(w) + tall(n)) / 2 && Math.abs(w.x - n.x) < (w.img.w + n.img.w) / 2 - 8);
  // the big ones (countdown, winner) keep their place and wipe what is under them
  if (size >= 44) { n.y = Math.max(n.y, top); for (let i = WORDS.length; i--;) { const w = WORDS[i]; if (w.size < size && Math.abs(now(w) - n.y) < (tall(w) + tall(n)) / 2 && Math.abs(w.x - n.x) < (w.img.w + n.img.w) / 2 - 8) WORDS.splice(i, 1); } }
  const y0 = Math.max(n.y, top); for (let d = 0; d <= 130; d += 10) for (const y of [y0 - d, y0 + d]) if (free(y)) { n.y = y; WORDS.push(n); if (WORDS.length > 6) WORDS.shift(); return; }
  if (size >= 44) WORDS.push(n);
};

/* ---------- match and rounds ---------- */
function newMatch(o, idle) {
  M = { ...o, idle, sc: [0, 0], coins: 0, round: 0, bag: Bag(RULES), men: [], herd: [], obj: [], rule: RULES[0] }; const dyes = Object.keys(PAINT);
  M.dye = [idle ? pick(dyes) : Mine.ball || 'yok', idle || o.humans !== 2 ? pick(dyes) : pick(Mine.balls)]; FX.length = WORDS.length = 0; background(scene); newRound(o.rule || 'normal');
}
function newRound(first) {
  const r = M.rule = M.bag(first); M.round++; M.t = 0; M.left = ROUND; M.ph = 'play'; M.pt = 0; M.pts = [0, 0]; M.pop = [0, 0]; M.pens = [[], []]; M.herd = []; M.obj = []; M.gold = 0; M.late = 0; M.fox = r.id === 'normal' ? 0 : (Math.random() * 500 + 420) | 0; M.wind = M.gust = 0; M.world = { g: r.g || .42, floor: FL, ice: r.ice, jump: 9.6, wait: 0 }; M.homes = r.swap ? [1, 0] : [0, 1];
  const old = M.men; M.men = M.teams.map((t, i) => { const s = .82 * (M.boss && i ? 1.12 : 1), p = new Kukla({ team: i, kim: t.kim[0], kit: KIT[i], s, headS: r.head || 1, x: i ? W - 150 : 150, y: FL - LEG * s, dir: i ? -1 : 1, ground: true }); if (old[i] && old[i].headS === p.headS) p.pic = old[i].pic; return Object.assign(p, { run: i ? -1 : 1, tower: [], sway: 0, vsw: 0, held: 0, safe: 0, bank: 0, turnT: 0 }); });
  for (let i = 0; i < Math.min(6, r.herd || 6); i++) { const s = drop('tavuk', 250 + i * 92 + rnd(-20, 20), FL); s.st = 'run'; s.y = FL; s.a = s.va = 0; }
  if (r.on) r.on(M); Banner.show(r.ad, r.alt); if (!M.idle) Snd.whistle();
}
/* home side of a player: 0 left, 1 right */
const homeX = (p) => (M.homes[p.team] ? W - HOME : HOME), worth = (t) => { const n = t.reduce((a, s) => a + s.q.n, 0); return n * (n + 1) / 2; };

/* ---------- one tick ---------- */
function step() {
  if (!M) return; const r = M.rule; M.t++; M.pt++;
  if (M.ph === 'play') {
    if (!M.late) M.left--; if (r.step) r.step(M); if (M.fox && M.t === M.fox) fox(M); if (!M.idle && M.t % (M.left < 300 ? 7 : 9) === 0) Snd.drum((M.t / (M.left < 300 ? 7 : 9)) | 0);
    if (M.left < 300 && M.left > 0 && M.left % 60 === 0) { word(String(M.left / 60), W / 2, 190, 66, '#ffd23e', 34); Snd.tone(700, 700, .12, 'square', .07); }
    if (M.t % (r.fast ? 16 : 34) === 0 && M.herd.length < (r.herd || 6)) drop(); if (M.left <= 0) timeUp();
  }
  for (const p of M.men) kidStep(p); clash(); for (const s of M.herd) birdStep(s); M.herd = M.herd.filter((s) => !s.gone); things();
  for (const i of [0, 1]) if (M.pop[i]) M.pop[i]--;
  if (M.ph === 'win' && M.pt > (M.over ? 200 : 125)) { if (M.over) { if (M.idle) return Def.idle(); const s = M.sc.slice(); if (s[0] === 3 && !s[1]) s[0] = { valueOf: () => 4, toString: () => '3' }; return matchOver(s, Math.min(30, 6 + M.coins)); } newRound(); }
}
function timeUp() {
  const [a, b] = M.pts; if (a !== b) return win(a > b ? 0 : 1); if (!M.late) { M.late = 1; Banner.show('Berabere!', 'İlk eve varan kazanır'); Snd.whistle(); }
  if (++M.late > 60 * 14) { const n = M.men.map((p) => worth(p.tower)); win(n[0] === n[1] ? pick([0, 1]) : n[0] > n[1] ? 0 : 1); }
}
function win(i) {
  M.ph = 'win'; M.pt = 0; M.sc[i]++; const p = M.men[i], q = M.men[1 - i]; M.over = M.sc[i] >= GOAL; Snd.whistle(); Snd.cheer(M.over ? 1.4 : 1); if (M.over) { slow(60, .4); if (!M.idle) Snd.buzzer(); } p.joy = 1; word(M.over ? 'ŞAMPİYON!' : pick(['TUR SENİN!', 'KAZANDI!']), clamp(p.x, 200, W - 200), 210, 44, '#ffd23e', 90); bits(p.x, p.y - 90, 46, [TEAM[i], '#ffd23e', '#fff', '#ff5d8f'], 11, .17, 9, 95); quake(8); if (i === 0) { count('tur'); if (M.humans === 1) M.coins += 5; }
  // the winner's chickens run over the loser
  const side = M.homes[i] ? -1 : 1, n = Math.min(12, 4 + M.pens[i].length); M.pens[i].length = 0; for (let k = 0; k < n; k++) M.obj.push({ k: 'suru', x: (side > 0 ? 60 : W - 60) - side * k * 44, y: FL, v: side * 8, t: k * 7, dye: M.dye[i], foe: q });
}

/* ---------- kids ---------- */
function kidStep(p) {
  const b = BTN[p.team], w = M.world, r = M.rule; let n = p.tower.length; const live = M.ph === 'play', vx = p.vx, was = p.ground, vy = p.vy; if (p.safe) p.safe--; if (p.turnT) p.turnT--;
  if (p.ko && b.hit && p.ko > 9) { p.ko -= 9; p.vsq = .1; }
  if (p.bank) { banking(p); n = p.tower.length; } const hold = p.bank || !live || p.ko || p.rise; p.want = hold ? 0 : p.run; if (!hold) p.dir = p.run;
  const heavy = p.tower.reduce((a, s) => a + s.q.up, 0) / 37; w.jump = (r.jump || 9.7) - Math.min(3, heavy * .28);
  // a hop straight after landing is a weak one, and with two chickens up it catches no more: whoever only hammers stays small
  p.gt = p.ground ? (p.gt || 0) + 1 : 0; if (b.hit && p.ground && live && !p.bank && !p.ko) { p.weak = p.gt < BREATH ? (p.weak || 0) + 1 : 0; if (p.weak) w.jump *= .68; if (p.weak === 4 && !M.idle) word('NEFES AL!', p.x, p.y - 150, 24, '#fff', 36); }
  p.step({ d: n ? 1 : 0, hit: b.hit && live && !p.bank ? 1 : 0, up: 0 }, w); if (!hold && p.ground) p.vx += p.run * (w.ice ? .09 : .36) * (1 + p.st.hiz * .035) * (p.team && M.humans === 1 && !M.idle ? M.level < .1 ? .42 : Math.min(1.12, .54 + M.level * .6) : 1);
  // the button is still down high in the air: turn round
  p.held = b.d && !p.ground && !p.ko ? p.held + 1 : 0; if (p.held === HOLD && live) turnBack(p);
  if (!p.ko && ((p.x < 46 && p.run < 0) || (p.x > W - 46 && p.run > 0))) { p.run *= -1; p.vx = p.run * 2; }
  if (r.tramp && p.ground && !p.ko && Math.abs(p.x - W / 2) < 50 && M.ph === 'play' && !p.bank) { p.vy = -13; p.ground = false; p.y -= 8; M.tr = 1; Snd.boing(); p.vsw += rnd(-.3, .3); }
  // the tower swings: every start, stop, turn and landing pushes it
  if (n) {
    const ax = p.vx - vx, firm = r.firm || 1; p.vsw += -p.sway * .03 - ax * .07 * firm + (M.wind && M.gust ? M.wind * M.gust * .05 : 0) + Math.sin(Loop.tick * .05 + p.ph) * .008; if (p.tower[n - 1].k === 'horoz' && Loop.tick % 50 < 2) p.vsw += rnd(-.22, .22); if (!was && p.ground) p.vsw += (p.sway > 0 ? 1 : -1) * rnd(.05, .3) * firm; p.vsw *= .976; p.sway += p.vsw;
    if (!p.bank) { const top = spot(p, n - 1), off = p.sway * lever(p, n - 1); if (Math.abs(off) > LIMIT) { const s = p.tower.pop(); fling(s, top.x, top.y, sgn(off) * 3, -3); p.sway *= .55; p.vsw *= .3; baa(); if (!M.idle) word('HOOP!', top.x, top.y - 30, 24, '#fff', 34); } }
    if (n > 4 && Loop.tick % 24 === 0 && Math.random() < .4) baa(1.2);
  } else p.sway = p.vsw = 0;
  if (live && !p.ko && !p.bank) { if (n && p.ground && Math.abs(p.x - homeX(p)) < 34) startBank(p); else scoop(p); }
}
function turnBack(p) { p.team ? M.told2 = 1 : M.told1 = 1; p.run *= -1; p.dir = p.run; p.vx = p.run * Math.max(3.4, Math.abs(p.vx)); p.turnT = 12; Snd.throw(); puff(p.x, p.y + 30, 3); }
/* place of number j in the tower */
const lever = (p, j) => { let h = 0; for (let i = 0; i <= j; i++) h += p.tower[i].q.up; return Math.pow(h / 42, 1.35); };
function spot(p, j) { const h = p.head(); let y = h.y - h.r * .95; for (let i = 0; i < j; i++) y -= p.tower[i].q.up; return { x: h.x + p.sway * lever(p, j) * .9, y: y - p.tower[j].q.up * .5 + (p.sq || 0) * 20, a: p.sway * .045 * (j + 1) * .5 }; }
/* only a jump catches them, up to a moment after the landing. Whoever just runs into one scares it up */
function scoop(p) {
  if (p.tower.length > 9) return; p.air = p.ground ? Math.max(0, (p.air || 0) - 1) : p.weak && p.tower.length > 1 ? 0 : 11; const h = p.head(), feet = p.y + LEG * p.s; for (const s of M.herd) {
    if (s.cd > 0 || s.gone) continue; const low = s.st === 'run' && Math.abs(s.x - p.x) < 24 + s.q.w * .3 && feet > FL - 62, air = s.st === 'fly' && s.vy > -1 && Math.abs(s.x - h.x) < 34 + s.q.w * .25 && s.y - s.q.h * .5 > h.y - h.r - 90 && s.y - s.q.h * .5 < h.y + 60; if (!low && !air) continue;
    if (!p.air) { if (low && s.k !== 'inek') { s.st = 'fly'; s.vy = -rnd(6, 8.5); s.vx = p.run * rnd(4.5, 6.5); s.va = rnd(-.08, .08); s.cd = 16; feathers(s.x, FL - 30, 3); baa(1.2); } continue; }
    s.gone = 1; s.fx = s.x; s.fy = s.y - s.q.h * .5; s.in = 9; s.gone = 0; M.herd.splice(M.herd.indexOf(s), 1); p.tower.push(s); const n = p.tower.length; p.vsw += rnd(-.12, .12); p.vsq = -.07; Ses.combo(Math.min(n, 12)); if (s.k === 'horoz') crow(); else baa(); feathers(s.x, s.y - 20, 4); if (p.team === 0) count('tavuk');
    const say = s.k === 'inek' ? 'MÖÖÖ!' : s.k === 'altin' ? 'ALTIN!' : s.k === 'horoz' ? 'Ü ÜRÜ ÜÜÜ!' : air && s.y < FL - 150 && Loop.tick - (p.said || -999) > 240 ? (p.said = Loop.tick, 'HAVADA KAPTI!') : n === 5 ? 'KULE!' : n === 7 ? 'DEV KULE!' : ''; if (say) { word(say, p.x, h.y - 60 - n * 30, 32, '#ffd23e', 50); if (n >= 5) Snd.cheer(.5); if (p.team === 0 && air) count('hava'); } return;
  }
}
function startBank(p) { p.bank = 1; p.gain = worth(p.tower); p.size = p.tower.length; p.vx *= .3; }
function banking(p) {
  p.vx *= .8; if (++p.bank % 5) return; const s = p.tower.pop(), i = p.team, x = homeX(p);
  if (s) { const at = spot({ ...p, head: () => p.head(), tower: p.tower.concat(s) }, p.tower.length); M.pens[i].push({ k: s.k, x0: at.x, y0: at.y, x: x + (M.homes[i] ? 1 : -1) * rnd(-26, 62), y: rnd(-16, 4), t: 0, d: pick([-1, 1]) }); if (M.pens[i].length > 10) M.pens[i].shift(); Ses.combo(p.size - p.tower.length); }
  if (!p.tower.length) {
    p.bank = 0; p.run = M.homes[i] ? -1 : 1; p.dir = p.run; M.pts[i] += p.gain; M.pop[i] = 12; Snd.coin(); const big = p.gain >= 10; word('+' + p.gain, clamp(x, 90, W - 90), FL - 210, big ? 62 : 40, TEAM[i], 60); if (big) { Snd.cheer(p.gain >= 21 ? 1.2 : .7); quake(6); bits(x, FL - 120, 26, [TEAM[i], '#fff', '#ffd23e'], 9, .2, 8, 60); }
    if (i === 0) { count('puan', p.gain); if (p.size >= 5) count('kule'); if (M.humans === 1) M.coins += Math.min(3, p.size >> 1); if ((Mine.stat.enkule || 0) < p.size && !M.idle) Mine.stat.enkule = p.size; } if (M.late) win(i);
  }
}
/* chickens fly off in all directions */
function fling(s, x, y, vx, vy) { Object.assign(s, { x, y: y + s.q.h * .5, vx: vx + rnd(-1.5, 1.5), vy: vy + rnd(-2, 0), va: rnd(-.25, .25), st: 'fly', cd: 34, in: 0, a: 0 }); M.herd.push(s); }
function scatter(p, from, dx) { const out = []; while (p.tower.length > from) { const j = p.tower.length - 1, q = spot(p, j); out.push([p.tower.pop(), q]); } for (const [s, q] of out) fling(s, q.x, q.y, dx * rnd(1.5, 5) + rnd(-3, 3), -4); if (out.length) { baa(); feathers(p.x, p.y - 90, 5 + out.length * 3); p.sway *= .3; } return out.length; }
function floor(p, dx, by, say) { // p is knocked down
  const n = scatter(p, 0, dx); p.bank = 0; p.knock(dx * 6.5, -5.5, 62); p.safe = p.team && M.humans === 1 ? 105 + M.level * 50 : 105; Snd.slam(); Ses.fall(.7); freeze(n > 3 ? 7 : 5); quake(9 + n); sparks(p.x, p.y - 20, 12); word(n > 3 ? 'TAVUKLAR KAÇTI!' : say || pick(['GÜM!', 'ÇAT!', 'UÇTU!']), p.x, p.y - 130, n > 3 ? 44 : 34, '#ff9d3c', 55); if (n > 3) { slow(24, .4); Snd.cheer(.8); } if (by && by.team === 0) { count('devir'); if (M.humans === 1) M.coins++; }
}

/* ---------- kid against kid ---------- */
function clash() {
  const [a, b] = M.men; if (M.ph !== 'play' || a.ko || b.ko || a.rise || b.rise || a.safe > 60 || b.safe > 60) return; const dx = b.x - a.x, dy = b.y - a.y, d = dx < 0 ? -1 : 1;
  // in the air: straight into the other one's tower
  for (const [p, q] of [[a, b], [b, a]]) if (!p.ground && !p.weak && q.tower.length && !q.safe) for (let j = 0; j < q.tower.length; j++) { const s = spot(q, j); if (Math.abs(s.x - p.x) < 40 && Math.abs(s.y - (p.y - 12)) < 40) { const n = scatter(q, j, sgn(q.x - p.x)); q.safe = 45; q.vsw += sgn(p.vx || 1) * .3; Snd.punch(); freeze(4); quake(7); sparks(s.x, s.y, 10); word(n > 2 ? 'KULEYİ BİÇTİ!' : 'KAPTIRDI!', s.x, s.y - 40, 34, '#ff9d3c'); if (p.team === 0) count('devir'); return; } }
  if (Math.abs(dx) > 42 || Math.abs(dy) > 88) return;
  // a weak hop (straight after landing) knocks nobody over, it only bumps
  if (a.ground !== b.ground && !(a.ground ? b : a).weak) { const p = a.ground ? b : a, q = p === a ? b : a; if (q.safe || p.vy < -5) return; p.vy = -7.4; p.y -= 4; p.vsw += rnd(-.3, .3); floor(q, sgn(q.x - p.x), p); return; }
  // head on: both bounce back, the higher tower loses its top
  a.vx = -d * 5; b.vx = d * 5; a.run = -d; b.run = d; a.safe = b.safe = 40; Snd.bonk(); Snd.punch(.6); freeze(3); quake(5); sparks((a.x + b.x) / 2, a.y - 40, 9); word('TOS!', (a.x + b.x) / 2, a.y - 150, 32, '#fff'); const hi = a.tower.length > b.tower.length ? a : b.tower.length > a.tower.length ? b : null; if (hi) scatter(hi, Math.max(0, hi.tower.length - 1 - (hi.tower.length > 4 ? 1 : 0)), sgn(hi.vx));
}

/* ---------- chickens on the ground ---------- */
function birdStep(s) {
  s.t++; if (s.cd > 0) s.cd--; const lo = 176, hi = W - 176, r = M.rule; if (s.sq) s.sq *= .84;
  if (s.st === 'fly') { s.vy += M.world.g * (s.vy > 0 ? .45 : .8); s.x += s.vx; s.y += s.vy; s.a += s.va; if (s.x < 60) { s.x = 60; s.vx = Math.abs(s.vx) * .7; } if (s.x > W - 60) { s.x = W - 60; s.vx = -Math.abs(s.vx) * .7; }
    if (s.y >= FL) { s.y = FL; const v = s.vy; s.sq = clamp(v * .035, .1, .4); if (v > 4) { Snd.boing(); puff(s.x, FL, 3); if (s.k === 'inek') { quake(12); Snd.slam(); word('MÖÖÖ!', s.x, FL - 110, 34); } } if (v > 3.5) { s.vy = -v * .45; s.vx *= .7; s.va *= .5; } else { s.st = 'run'; s.a = 0; s.va = 0; s.vx = 0; s.cd = Math.min(s.cd, 6); } } return; }
  let near = null, nd = 999; for (const p of M.men) { const d = Math.abs(p.x - s.x); if (d < nd && !p.ko) { nd = d; near = p; } }
  const fear = nd < 150 && M.ph === 'play'; if (fear) s.dir = s.x > near.x ? 1 : -1; else if (s.t % 130 === (s.ph * 20 | 0)) s.dir *= -1; if (s.x < lo) s.dir = 1; if (s.x > hi) s.dir = -1; const v = (fear ? 2.5 : .8) * s.shy * (s.k === 'horoz' ? 1.25 : 1) * (s.k === 'inek' ? .5 : 1); s.vx += (s.dir * v - s.vx) * .12; s.x += s.vx; s.hop = Math.abs(Math.sin(s.t * (fear ? .3 : .14) + s.ph)) * (fear ? 11 : 5);
  // a cornered one flutters up
  if (fear && nd < 90 && s.k !== 'inek' && !s.cd && Math.random() < .018) { s.st = 'fly'; s.vy = -rnd(6.5, 9.5); s.vx = s.dir * rnd(2, 4); s.va = rnd(-.05, .05); s.flap = 1; feathers(s.x, FL - 30, 3); baa(1.2); }
  if (r.bouncy && s.t % 50 === (s.ph * 7 | 0)) { s.st = 'fly'; s.vy = -rnd(8, 12); s.vx = s.dir * 2; s.va = rnd(-.1, .1); Snd.boing(); }
}

/* ---------- things that cross the field ---------- */
function things() {
  for (const o of M.obj) {
    o.t++; o.x += o.v; if (o.x < -700 || o.x > W + 700 || (o.v > 0 ? o.x > W + 160 : o.x < -160)) o.gone = 1;
    if (o.k === 'suru') { if (Math.abs(o.foe.x - o.x) < 40 && !o.foe.ko) { scatter(o.foe, 0, sgn(o.v)); o.foe.knock(sgn(o.v) * 7, -8, 110); Snd.punch(); baa(); freeze(3); quake(8); word('EZİLDİ!', o.foe.x, o.foe.y - 110, 38, '#ff9d3c'); } else if (Math.abs(o.foe.x - o.x) < 30 && o.foe.ko && o.foe.y > FL - 60 && o.t % 3 === 0) { o.foe.vy = -4; o.foe.vx += sgn(o.v) * .8; o.foe.y -= 3; } continue; }
    if (o.k === 'tilki') { foxStep(o); continue; }
    if (o.k === 'saman') o.a += o.v / 32; if (M.ph !== 'play') continue;
    for (const p of M.men) { if (p.ko || p.safe || p.rise) continue; const feet = p.y + LEG * p.s;
      if (o.k === 'kaz') { if (Math.abs(o.x - p.x) < 34 && Math.abs(o.y - p.y + 20) < 60) { floor(p, sgn(o.v), null, 'GAK!'); honk(); } else for (let j = 0; j < p.tower.length; j++) { const s = spot(p, j); if (Math.abs(s.x - o.x) < 46 && Math.abs(s.y - o.y) < 28) { scatter(p, j, sgn(o.v)); p.safe = 40; honk(); Snd.punch(); freeze(3); quake(6); bits(o.x, o.y, 10, ['#fff', '#f4f1ec'], 6, .08, 7, 60); word('GAK!', o.x, o.y - 34, 32); break; } } }
      else { const wide = o.k === 'traktor' ? 74 : 38, high = o.k === 'traktor' ? 58 : 46; if (Math.abs(o.x - p.x) < wide && feet > FL - high) floor(p, sgn(o.v), null, o.k === 'traktor' ? 'DÜÜÜT!' : 'PATA KÜT!'); } }
    if (o.k !== 'kaz') for (const s of M.herd) if (s.st === 'run' && Math.abs(s.x - o.x) < 50 && !s.cd) { s.st = 'fly'; s.vx = o.v * .9; s.vy = -9; s.va = .2 * sgn(o.v); s.cd = 20; baa(); Snd.punch(.5); }
  }
  M.obj = M.obj.filter((o) => !o.gone);
}

/* ---------- the fox: runs through, snatches chickens and trips whoever stands in the way. Land on it to send it flying ---------- */
function fox(M) { const d = pick([-1, 1]); M.obj.push({ k: 'tilki', x: d > 0 ? -90 : W + 90, y: FL, v: d * 5.4, t: 0, bag: [] }); if (!M.idle) { Banner.show('Tilki geldi!', 'Üstüne bas!'); } Snd.tone(300, 620, .25, 'sawtooth', .07); Snd.tone(620, 380, .3, 'sawtooth', .07, .22); }
function foxStep(o) {
  if (o.out) { o.vy += .4; o.y += o.vy; o.a += .22 * sgn(o.v); if (o.y > H + 120) o.gone = 1; return; } if (M.ph !== 'play') return;
  for (const p of M.men) { if (p.ko || p.rise) continue; const feet = p.y + LEG * p.s, dx = Math.abs(o.x - p.x);
    if (dx < 62 && !p.ground && p.vy > 0 && feet > FL - 76) { o.out = 1; o.vy = -11; o.a = 0; o.v *= .5; p.vy = -10; p.y -= 6; p.safe = Math.max(p.safe, 25); Snd.boing(); Snd.slam(); freeze(5); quake(9); sparks(o.x, FL - 40, 12); word('TİLKİYE BASTI!', o.x, FL - 170, 38, '#ffd23e', 60); Snd.cheer(.7); for (const s of o.bag) fling(s, o.x, FL - 60, rnd(-4, 4), -7); const g = drop('altin', o.x, FL - 60); g.vy = -9; g.cd = 20; if (p.team === 0) { count('tilki'); if (M.humans === 1) M.coins++; } return; }
    if (dx < 46 && !p.safe && feet > FL - 44) { floor(p, sgn(o.v), null, 'ÇELME!'); return; } }
  if (o.bag.length < 3) for (const s of M.herd) if (s.st === 'run' && s.k !== 'inek' && Math.abs(s.x - o.x) < 44 && !s.cd) { M.herd.splice(M.herd.indexOf(s), 1); o.bag.push(s); baa(1.3); feathers(s.x, FL - 30, 6); Snd.punch(.4); word('HAM!', s.x, FL - 90, 26, '#ff9d3c'); break; }
}

/* ---------- computer player: thinks a few times a second; a weak one thinks late and is content with little ---------- */
const mind = [{}, {}];
robot = (i, was) => {
  if (!M || M.ph !== 'play' || !M.men[i]) return 0; const p = M.men[i], q = M.men[1 - i], L = M.idle ? .7 : M.level, B = mind[i]; if (p.ko) return !was && Math.random() < .04 + L * .1 ? 1 : 0; if (p.bank || p.rise) return 0; const w0 = M.world;
  if (!p.ground) { if (B.turn && p.held < HOLD + 2) return 1; B.turn = 0; return 0; } if (was || p.gt < BREATH + (1 - L) * 8) return 0; B.turn = 0;
  for (const o of M.obj) if (o.k !== 'suru' && o.k !== 'kaz' && !o.out) { const T = (p.x - o.x) / (o.v - p.vx); if (T > 0 && T < 19 && T > 9 && Math.random() < .08 + L * .5) return 1; }
  const ahead = (q.x - p.x) * p.run, close = (p.vx - q.vx) * p.run, n = p.tower.length; if (ahead > 40 && !q.ko && !q.safe && q.ground && close > 1) { const T = ahead / close; if (T > 24 && T < 40 && (q.tower.length > n || n < 3) && Math.random() < L * .16) return 1; if (T < 20 && T > 10 && n > 1 && Math.random() < L * .2) return 1; }
  // a jump that comes down on a chicken
  const T = 2 * w0.jump / w0.g; if (n < (B.want || 2) && Math.random() < .05 + L * .6) for (const s of M.herd) { const rel = (s.x - p.x) * p.run; if (s.st !== 'run' || rel < 20 || rel > 330) continue; const wall = (p.run > 0 ? W - 176 - s.x : s.x - 176), run = Math.min(Math.max(0, wall), rel < 150 ? 2.4 * s.shy * T : 1.8 * T * .6); if (Math.abs(rel + run - Math.abs(p.vx) * T) < 22 + (1 - L) * 46) return 1; }
  if (Loop.tick % Math.round(20 - L * 15) || Math.random() > .16 + Math.min(L * 1.3, .5) + L * .3) return 0; B.want ||= 2; const hx = homeX(p), time = Math.abs(hx - p.x) / 4 + 50, go = n && (n >= B.want || (M.left < time + 60 && !M.late) || M.late); let dir = p.run;
  if (go) dir = hx > p.x ? 1 : -1; else { let best = 1e9; for (const s of M.herd) { const d = Math.abs(s.x - p.x) + ((s.x - p.x) * p.run < 0 ? 230 : 0) - s.q.n * 40; if (d < best && s.cd < 20) { best = d; dir = s.x > p.x ? 1 : -1; } } }
  if (n === 0 && !go) B.want = 1 + ((Math.random() * (1.4 + L * 4.2)) | 0); if (dir !== p.run && Math.abs((go ? hx : p.x + 99) - p.x) > 30) { B.turn = 1; return 1; } return 0;
};

/* ---------- drawing ---------- */
const hay = pic('saman', 70, 65), tractor = pic('traktor', 158, 112, null, 1), goose = pic('kaz', 92, 72), tramp = pic('trambolin', 130, 57, null, 1), foxPic = pic('tilki', 160, 104, null, 1);
/* the two coops, with a glow in the team colour */
const coop = [0, 1].map((t) => cache(() => stamp(214, 206, (c) => { const i = IMG.kumes; if (!has('kumes')) return; const k = Math.min(196 / i.width, 190 / i.height), w = i.width * k, h = i.height * k; c.shadowColor = TEAM[t]; c.shadowBlur = 8 * scale; for (let q = 2; q--;) c.drawImage(i, 107 - w / 2, 198 - h, w, h); c.shadowBlur = 0; c.shadowColor = 'transparent'; })));
function scene(c) { const i = IMG['a-ciftlik']; if (!has('a-ciftlik')) return; const k = 1.04 * Math.max(W / i.width, H / i.height); c.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) * .5, i.width * k, i.height * k); const g = c.createRadialGradient(W / 2, FL, 30, W / 2, FL, 560); g.addColorStop(0, 'rgba(255,176,92,.34)'); g.addColorStop(1, 'rgba(255,150,70,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
// slightly tilted chickens are painted once per angle and then only copied
const TILTS = new WeakMap(), tilted = (p, n) => { let m = TILTS.get(p); if (!m) TILTS.set(p, m = {}); if (!m[n]) { const a = n * .07, co = Math.abs(Math.cos(a)), si = Math.abs(Math.sin(a)), k = document.createElement('canvas'); k.width = Math.ceil(p.width * co + p.height * si); k.height = Math.ceil(p.width * si + p.height * co); const b = k.getContext('2d'); b.translate(k.width / 2, k.height / 2); b.rotate(a); b.drawImage(p, -p.width / 2, -p.height / 2); m[n] = k; } return m[n]; };
const birdAt = (c, s, x, y, a, d, dye, sq = 0, mood = 0) => {
  const q = s.q || KIND[s.k], p = beast(s.k, dye, mood, (q.left ? -d : d) < 0 ? 1 : 0);
  // unsquashed: copied as it is, on whole screen dots, which is much quicker
  if (Math.abs(a) < .6 && Math.abs(sq) < .05) { const z = 1 / scale, n = Math.round(a / .07), t = n ? tilted(p, n) : p; c.drawImage(t, Math.round(x * scale - t.width / 2) * z, Math.round(y * scale - t.height / 2) * z, t.width * z, t.height * z); return; }
  c.save(); c.translate(x, y); c.rotate(a); c.scale(1 + sq, 1 - sq); c.drawImage(p, -q.w / 2, -q.h / 2, q.w, q.h); c.restore();
};
function drawTower(c, p) { p.tower.forEach((s, j) => { const t = spot(p, j); let { x, y } = t; if (s.in > 0) { s.in -= Loop.freeze ? 0 : 1; const k = s.in / 9; x = mix(x, s.fx, k); y = mix(y, s.fy, k) - Math.sin(k * PI) * 40; } birdAt(c, s, x, y, t.a + Math.sin(Loop.tick * .2 + j * 2) * .04, (j % 2 ? -1 : 1) * p.dir, M.dye[p.team], Math.sin(Loop.tick * .25 + j) * .02 - (p.vsq || 0) * .8, Math.abs(p.sway) > .35 || !p.ground || p.ko || s.in > 0 ? 1 : 0); }); }
const digits = {}; function label(s, size, col) { const k = s + '|' + size + col; let d = digits[k]; if (!d || d.no !== sizeNo) { d = digits[k] = textStamp(s, size, col); d.no = sizeNo; } return d; }
const at = (c, p, x, y, k = 1) => c.drawImage(p, x - p.w * k / 2, y - p.h * k / 2, p.w * k, p.h * k), pill = [0, 1].map((t) => cache(() => stamp(98, 58, (c) => gBox(c, 2, 2, 94, 54, 18, TEAM[t]))));
function draw(c) {
  if (!M) return; const r = M.rule;
  for (const i of [0, 1]) { const x = M.homes[i] ? W - HOME + 34 : HOME - 34; const f = coop[i](); c.save(); c.translate(x, FL + 6); c.scale((M.homes[i] ? -1 : 1) * (1 + M.pop[i] * .006), 1 + M.pop[i] * .008); c.drawImage(f, -107, -198, 214, 206); c.restore(); for (const s of M.pens[i]) { if (s.t < 12) s.t++; const k = s.t / 12, X = mix(s.x0, clamp(s.x, 34, W - 34), k), Y = mix(s.y0, FL - 24 + s.y, k) - Math.sin(k * PI) * 50; birdAt(c, { k: s.k, q: KIND[s.k] }, X, Y - Math.abs(Math.sin(Loop.tick * .1 + s.x)) * 3, 0, s.d, M.dye[i]); } }
  if (r.tramp) { M.tr = Math.max(0, (M.tr || 0) - .06); const k = Math.sin(M.tr * 12) * .2 * M.tr; c.save(); c.translate(W / 2, FL + 8); c.scale(1 + k, 1 - k); c.drawImage(tramp(), -65, -52, 130, 57); c.restore(); }
  for (const p of M.men) p.shadow(c, FL); for (const s of M.herd) { const k = clamp(1 - (FL - s.y) / 420, .2, 1); softShadow(c, s.x, FL + 3, s.q.w * .4 * k, 6 * k, .32); }
  for (const s of M.herd) birdAt(c, s, s.x, s.y - s.q.h * .5 * (1 - s.sq) - (s.st === 'run' ? s.hop || 0 : 0), s.a + (s.st === 'run' ? Math.sin(s.t * .3) * .06 : 0), s.dir, 'yok', s.sq + (s.flap && s.st === 'fly' ? Math.sin(s.t * .9) * .08 : 0), s.st === 'fly' ? 1 : 0);
  for (const p of M.men) { if (p.safe && !p.ko && p.safe % 8 < 3) c.globalAlpha = .55; p.back(c); c.globalAlpha = 1; drawTower(c, p); p.front(c); }
  for (const o of M.obj) if (o.k === 'saman') { softShadow(c, o.x, FL + 3, 34, 7); put(c, hay(), o.x, o.y, o.a); } else if (o.k === 'traktor') { softShadow(c, o.x, FL + 4, 76, 9); put(c, tractor(), o.x, FL - 52 + Math.sin(o.t * .9) * 1.6, 0, o.v > 0 ? -1 : 1, 1); if (o.t % 6 === 0) puff(o.x + sgn(-o.v) * -40, FL - 112, 1, 'rgba(60,45,40,.5)'); } else if (o.k === 'tilki') { if (!o.out) softShadow(c, o.x, FL + 3, 60, 8); const y = o.y - 50 - (o.out ? 0 : Math.abs(Math.sin(o.t * .28)) * 14); put(c, foxPic(), o.x, y, o.out ? o.a : Math.sin(o.t * .28) * .1, o.v > 0 ? -1 : 1, 1); o.bag.forEach((b, j) => birdAt(c, b, o.x + sgn(o.v) * (58 - j * 34), y - 16 - j * 20, Math.sin(o.t * .5 + j) * .3, sgn(o.v), 'yok', 0, 1)); } else if (o.k === 'kaz') put(c, goose(), o.x, o.y + Math.sin(o.t * .3) * 5, 0, o.v > 0 ? 1 : -1, 1 + Math.sin(o.t * .6) * .12); else birdAt(c, { k: 'tavuk' }, o.x, FL - 36 - Math.abs(Math.sin(o.t * .3)) * 18, Math.sin(o.t * .3) * .15, sgn(o.v), o.dye, 0, 1);
  drawFx(c); if (!M.idle) hud(c); Banner.draw(c, 190);
}
function hud(c) {
  Bar.draw(c, M.teams, M.sc); const s = Math.ceil(Math.max(0, M.left) / 60), hot = s <= 5; for (const t of [0, 1]) { const x = t ? 566 : 394; c.drawImage(pill[t](), x - 49, 72, 98, 58); at(c, label(String(M.pts[t]), 40, '#fff'), x, 102, 1 + M.pop[t] * .05); } at(c, label(M.late ? '!' : String(s), 36, hot ? '#ff5a3c' : '#fff'), 480, 102, hot ? 1 + (M.left % 60) / 200 : 1);
  // first round: how to turn round, until that kid has done it once
  if (M.round === 1 && M.ph === 'play' && M.t > 150) for (const t of [0, 1]) if (t < M.humans && !(t ? M.told2 : M.told1)) at(c, label('Basılı tut: geri dön', 22, '#fff'), t ? W - 190 : 190, H - 24);
  // what the tower would bring now
  for (const p of M.men) if (p.tower.length > 1 && !p.bank) { const q = spot(p, p.tower.length - 1), x = clamp(q.x, 40, W - 40), y = Math.max(152, q.y - p.tower.at(-1).q.h * .5 - 14); if (!WORDS.some((w) => Math.abs(w.x - x) < w.img.w / 2 + 16 && Math.abs(w.y - w.t * .35 - y) < w.img.h / 3 + 12)) at(c, label('+' + worth(p.tower), 24, TEAM[p.team]), x, y); }
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const R = (a, level, note, rule) => ({ kim: [a], kit: 'turkuaz', level, note, rule });
function boot() {
  fit(); Menu({
    id: 'tavuk', title: 'Tavuk Kapmaca', logo: 'Tavuk<em>Kapmaca</em>', team: 1, noKits: true, balls: Object.fromEntries(Object.keys(PAINT).map((k) => [k, PAINT[k].slice(0, 2)])), ballsName: 'Tavuklar', icon: (k) => iconOf(beast('tavuk', k)), act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Bas: zıpla. Basılı tut: havada geri dön. Tavukların üstüne zıpla, kafana diz, kümesine götür. Rakibin üstüne zıpla: devir!',
    daily: [['tavuk', 40, '40 tavuk yakala'], ['kule', 4, '5 tavukluk 4 kule getir'], ['devir', 8, 'Rakibini 8 kez devir'], ['puan', 90, '90 puan topla'], ['hava', 4, 'Havada 4 tavuk kap'], ['tilki', 3, 'Tilkiye 3 kez bas']],
    stats: [['enkule', 'En uzun kule'], ['tavuk', 'Tavuk'], ['puan', 'Puan'], ['devir', 'Devirme'], ['tilki', 'Tilki'], ['tur', 'Kazanılan tur']],
    rivals: [R('kaan', .04, 'Tavuktan korkar'), R('panik', .13, 'Hep panikler', 'civciv'), R('bilgin', .23, 'Tavuk sayarken uyur', 'altin'), R('tosun', .32, 'Çarpınca devirir', 'saman'), R('elif', .41, 'Çok hızlı koşar', 'camur'), R('limon', .5, 'Tavuklar onu sevmez', 'kaz'), R('koca', .59, 'Kafası sağlam', 'kafa'), R('portakal', .68, 'Yuvarlanarak gelir', 'trambolin'), R('tarik', .76, 'Traktörüyle geldi', 'traktor'), R('kirpi', .84, 'Tavuklara batar', 'ay'), R('yilan', .92, 'Sinsice yaklaşır', 'tilki'), R('tahta', 1, 'Kümesin ağası', 'horoz')],
    idle() { Ses.music('menu'); const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load(['o-' + k[0], 'o-' + k[1], 'f-turuncu', 'f-turkuaz']).then(() => { if (screenNow !== 'oyun') { humans = 0; newMatch({ humans: 0, level: .8, rule: pick(['altin', 'horoz', 'inek']), teams: [{ kim: [k[0]], kit: KIT[0], ad: '' }, { kim: [k[1]], kit: KIT[1], ad: '' }] }, true); } }); },
    // the two sides are always orange and turquoise, like their barns
    start(o) { Ses.music('sport'); o.teams[0].kit = KIT[0]; o.teams[1].kit = KIT[1]; o.boss = o.mode === 'turnuva' && o.teams[1].kim[0] === 'tahta'; load(['f-turuncu', 'f-turkuaz']).then(() => { humans = DEMO ? 0 : o.humans; newMatch(o, false); }); }
  });
}
load(PICS).then(boot);
