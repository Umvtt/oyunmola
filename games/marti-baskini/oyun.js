/* Martı Baskını. Two greedy seagulls over a ferry, one button each: hold to dive, let go to swoop up, tap to drop a poop.
   Stolen things pile up in the beak and only count at your own nest: 5, 15, 30, 50... A hit makes the whole tower fall.
   RY is the floor for everything that falls. People stand close to the camera, the screen cuts them at the waist. */
const RY = 520, CY = 148, BANY = 236, PT = 5, MESS = 1, CALM = 600, TIME = 75 * 60, PARTS = [0, 15 * 60, 35 * 60, 55 * 60], LAST = 65 * 60, SLOT = [158, 290, 418, 542, 670, 802];
const MAD = ['kaan', 'tosun', 'koca', 'kaleci', 'tahta', 'yilan', 'tarik'], SHY = ['samet', 'panik', 'kirpi'], KITNAMES = Object.keys(KITS), manPics = {};
let M = null;

/* ---------- sounds: the only place that knows how anything sounds. Ses is the shared pack, Snd the small engine for what the pack has not ---------- */
const SES = {
  dal() { Snd.noise(.42, .13, 500, 2300, 'bandpass', 1.1, 0, .12); }, gak(k = 1) { for (const at of [0, .13]) { Snd.tone(900 * k, 1250 * k, .05, 'sawtooth', .05, at); Snd.tone(1250 * k, 620 * k, .11, 'sawtooth', .06, at + .04); } },
  kap(n) { Ses.pop(.8, .85 + Math.min(n, 9) * .12); }, ode(i) { Ses.combo(i); }, buyukOde() { Ses.unlock(.9); Ses.cheer(.8); },
  ciglik(k = 1) { Snd.tone(520 * k, 1250 * k, .1, 'sawtooth', .04); Snd.tone(1250 * k, 700 * k, .3, 'sawtooth', .045, .09); Snd.tone(1300 * k, 730 * k, .3, 'triangle', .07, .09); }, sap() { Ses.splash(.55, 1.5); }, kaka() { Snd.tone(520, 190, .16, 'sine', .16); }, pirt() { Snd.tone(150, 72, .2, 'sawtooth', .1); Snd.tone(95, 60, .15, 'square', .06, .06); }, osur() { Snd.tone(190, 58, .5, 'sawtooth', .16); Snd.tone(120, 44, .42, 'square', .08, .04); Snd.noise(.4, .12, 420, 160); },
  vur() { Ses.slam(.8); }, tokat() { Ses.hit(1.1, 1.35); Snd.noise(.06, .3, 3200, 900); }, kafa() { Snd.bonk(); }, cat() { Ses.hit(1, .8); Ses.fall(.5, 1.4); }, at() { Snd.throw(); }, kit() { Ses.hit(1, 1.1); }, tut() { Snd.grab(); }, sip() { Ses.splash(.5, 1.3); }, cup() { Ses.splash(1.3, .7); Ses.boom(.5); },
  korna() { for (const [f, v] of [[92, .2], [138, .14], [185, .1]]) { Snd.tone(f, f * .985, 1.15, 'sawtooth', v); } }, kornaKisa() { for (const at of [0, .2]) for (const f of [110, 165]) Snd.tone(f, f, .13, 'sawtooth', .1, at); }, hav() { for (const at of [0, .17]) { Snd.tone(420, 170, .11, 'sawtooth', .13, at); Snd.noise(.07, .16, 1100, 600, 'bandpass', 1, at); } }, karga() { for (const at of [0, .16, .32]) Snd.tone(520, 300, .13, 'sawtooth', .07, at); },
  altin() { Ses.unlock(.9, 1.2); }, sihir() { Ses.unlock(.8, .8); }, dev() { Snd.tone(90, 380, .5, 'sawtooth', .12); Ses.bounce(1, .7); }, yan() { Snd.noise(.5, .25, 5200, 2200, 'highpass', .7); SES.gak(1.4); }, gicir() { Snd.tone(210, 320, .3, 'sawtooth', .03); Snd.tone(330, 230, .3, 'sawtooth', .025, .28); }, tik() { Snd.tick(); }, cikis() { Ses.bounce(.45, 1.2); }, sevinc(v) { Ses.cheer(v); }, dudukSon() { Ses.whistle(1); }
};

/* painted words are kept, the same shouts come back all the time. Words never sit on top of each other: a new one looks for free room above, small talk is dropped when it is crowded */
{ const make = textStamp, kept = new Map(); textStamp = function (s, size, col, edge) { const k = s + size + col + edge + sizeNo; let v = kept.get(k); if (!v) { if (kept.size > 120) kept.clear(); kept.set(k, v = make(s, size, col, edge)); } return v; }; }
const SAY = [];
/* At most two words at once (one while the big banner shows), the bigger one wins. A word looks for a free place: not on a gull now or in a moment, not on another word, the score or the banner. No room: a small word stays unsaid */
word = function (s, x, y, size = 26, col = '#fff', life = 48) {
  if (!M) return; const ban = Banner.t < 90, most = ban ? 1 : 2; if (ban && size < 30) return;
  if (SAY.length >= most) { let o = SAY[0]; for (const q of SAY) if (q.size < o.size) o = q; if (o.size + 4 >= size) return; SAY.splice(SAY.indexOf(o), 1); }
  const img = textStamp(s, size, col), hw = img.w / 2, hh = img.h * .42, boxes = SAY.map((q) => [q.x, q.y - q.t * .35, q.img.w / 2, q.img.h / 2]); boxes.push([W / 2, 50, 195, 52]); if (ban) boxes.push([W / 2, BANY + 12, 290, 58]); for (const g of M.gulls) for (const t of [0, 12]) boxes.push([g.x + (g.ko ? g.vx : g.face * Math.cos(g.a) * g.sp) * t, g.y + (g.ko ? 0 : Math.sin(g.a) * g.sp) * t, 62, 44 + g.stack.length * 8]);
  for (const [dx, dy] of [[0, 0], [0, -44], [-100, -10], [100, -10], [0, 50], [-120, -60], [120, -60], [-170, 20], [170, 20], [0, -96], [-220, -40], [220, -40]]) { const u = clamp(x + dx, hw + 6, W - hw - 6), v = clamp(y + dy, hh + 8, H - 50); if (boxes.some(([a, b, p, q]) => Math.abs(a - u) < p + hw && Math.abs(b - v) < q + hh)) continue; SAY.push({ img, x: u, y: v, t: 0, m: life, size }); return; }
  if (size > 45) SAY.push({ img, x: clamp(x, hw + 6, W - hw - 6), y, t: 0, m: life, size });
};
/* a word gives way as soon as a gull flies into it */
const sayStep = () => { for (let i = SAY.length; i--;) { const w = SAY[i]; if (++w.t > w.m) { SAY.splice(i, 1); continue; } if (!M.over && w.t > 12 && w.t < w.m - 10 && M.gulls.some((g) => Math.abs(g.x - w.x) < 48 + w.img.w / 2 && Math.abs(g.y - w.y) < 30 + w.img.h * .3)) w.t = w.m - 10; } };
function drawSay(c) { for (const w of SAY) { const p = w.img, k = w.t < 7 ? .5 + w.t / 10 + (w.t < 5 ? .15 : 0) : 1, o = w.t > w.m - 10 ? (w.m - w.t) / 10 : 1, y = w.y - w.t * .35; if (o < 1) c.globalAlpha = o; if (k === 1) blit(c, p, w.x - p.w / 2, y - p.h / 2); else c.drawImage(p, w.x - p.w * k / 2, y - p.h * k / 2, p.w * k, p.h * k); c.globalAlpha = 1; } }

/* ---------- match ---------- */
const newItem = (k, x, y, o = {}) => ({ k, x, y, vx: 0, vy: 0, a: 0, va: 0, age: 0, not: -1, ox: 0, ov: 0, ...o });
const deck = (x) => (M.tilt ? M.tilt * (x - W / 2) : 0), nestAt = (p) => { const x = p ? W - NESTX : NESTX; return { x, y: NESTY + deck(x) }; };
function newGull(p, t, look) {
  const L = LOOK[look], st = KISI[t.kim[0]];
  return { p, kit: t.kit, kim: t.kim[0], look, L, s: L.s || 1, base: L.s || 1, cr: 5.5 + (L.cr || 0) + (st.hiz - 3) * .1, tr: .078 + (L.tr || 0) + (st.zip - 3) * .002, pow: (L.pow || 0) + (st.guc - 3) * .22, x: p ? W - 90 : 90, y: CY + 10, sp: 5, a: 0, dir: p ? -1 : 1, face: p ? -1 : 1, ex: 0, ey: 0, stack: [], ko: 0, safe: 0, blind: 0, big: 0, heat: 0, flap: p * 2, wing: 0, sq: 0, vsq: 0, spin: 0, held: 0, belly: 60, gak: 0, pay: null, bot: null, tail: [0, 0, 0, 0], joy: 0 };
}
function newMatch(o, idle) {
  M = { ...o, idle, sc: [0, 0], show: [0, 0], coins: 0, t: 0, part: -1, over: 0, rule: RULES[0], mir: Math.random() < .5, men: [], items: [], shoes: [], poops: [], fly: [], loot: [[], []], owner: [{ j: 0, a: 0, goo: 0 }, { j: 0, a: 0, goo: 0 }], wind: 0, tilt: 0, slide: 0, waveT: -1, clash: 0, dbl: 1, draw2: 0, bag: null };
  const mine = LOOK[Mine.ball] ? Mine.ball : 'klasik', all = Object.keys(LOOK).filter((k) => k !== 'karga'); M.gulls = [newGull(0, o.teams[0], idle ? pick(all) : mine), newGull(1, o.teams[1], idle ? pick(all) : o.look || (o.humans === 2 ? pick(all.filter((k) => k !== mine)) : pick(all)))];
  for (const p of [0, 1]) M['own' + p] = headPic(M.teams[p].kim[0], 86); scenery(M.teams.map((t) => KITCOL[t.kit])); M.bagOf = Bag(RULES); if (o.rule0 && !idle) { const b = M.bagOf; let n = 0; M.bagOf = () => (n++ ? b() : b(o.rule0)); } FX.length = SAY.length = 0; const granny = 2 + (Math.random() * 2 | 0); SLOT.forEach((x, i) => { const p = { i, x0: x, x, hot: 0, k: null }; M.men.push(p); reborn(p, i === granny); p.dk = 1; p.t = 14 + (M.mir ? 5 - i : i) * 9; });
  startPart(0); if (!idle) { SES.kornaKisa(); SES.gak(); Ses.music('action'); }
}
function startPart(n) {
  M.mir = !M.mir;
  const old = M.rule; M.part = n; if (old.off) old.off(M); const r = n === 0 ? (M.idle && RULES.find((q) => q.id === M.rule0)) || RULES[0] : M.bagOf(); M.rule = r; if (n && old.dark) M.items.length = Math.min(M.items.length, 6);
  if (r.on) r.on(M); if (n || r !== RULES[0] || !M.idle) Banner.show(r.ad, r.alt); if (n && !M.idle) { SES.korna(); slow(26, .45); quake(6); }
  // everybody ducks and comes back with what the surprise needs
  if (n || r !== RULES[0]) { const want = r.nine === undefined ? 1 : r.nine, seats = want > 2 ? (M.mir ? [0, 3, 5] : [0, 2, 5]) : want ? [2 + (Math.random() * 2 | 0)] : []; M.men.forEach((p, i) => { const nine = seats.includes(i); if (nine !== !!p.nine || r.all || r.head || old.head || old.all) { p.next = nine; setMan(p, 'git', 26 + (M.mir ? 5 - i : i) * 4); } }); }
}
/* everybody always wears the same shirt, so each picture is made only once */
const kitOf = (kim) => KITNAMES[(Object.keys(KISI).indexOf(kim) * 5 + 2) % KITNAMES.length];
const kitPic = (kim, kit, s, headS) => { const key = kim + kit + s + headS; if (!manPics[key]) { const k = new Kukla({ kim, kit, s, headS }); manPics[key] = k.pic; } return manPics[key]; };
/* someone new comes up from behind the rail */
function reborn(p, nine) {
  const r = M.rule, used = M.men.map((q) => q.kim).concat(M.teams.map((t) => t.kim[0])), item = nine ? 'terlik' : !M.t && !r.all ? ['simit', 'sapka', 'cay', 'cay', 'peruk', 'telefon'][p.i] : pick(r.all || ['simit', 'simit', 'cay', 'sapka', 'sapka', 'telefon', 'balik', 'peruk', 'peruk2', 'peruk3']), pool = Object.keys(KISI).filter((k) => !used.includes(k)), skin = pool.filter((k) => SKIN.includes(k)), headS = r.head || 1.25;
  p.nine = nine; p.kim = nine ? 'bilgin' : isWig(item) && skin.length && Math.random() < .85 ? pick(skin) : pick(pool.length ? pool : Object.keys(KISI)); p.kit = nine ? 'mor' : kitOf(p.kim); const s = 1.38; p.k = new Kukla({ kim: p.kim, kit: p.kit, s, headS, x: p.x, y: RY + 230, dir: pick([-1, 1]) }); p.k.pic = kitPic(p.kim, p.kit, s, headS); p.temper = MAD.includes(p.kim) ? 'mad' : SHY.includes(p.kim) ? 'shy' : 'ok';
  p.bald = isWig(item) && !!BALD[p.kim]; p.item = item ? newItem(item, p.x, RY) : null; p.goo = p.wet = 0; p.st = 'bak'; p.t = 0; p.dk = 1; p.vsq = 0; p.sq = 0; p.jolt = 0; p.seen = 0; p.robbed = 0; p.throwT = Math.max(CALM + 60 - M.t, rnd(90, 200)); p.next = undefined; p.aim = null; p.phase = rnd(0, TAU); p.shk = 0; p.lump = 0;
}
const setMan = (p, st, t) => { if (p.st === 'git' && st !== 'git') return; p.st = st; p.t = t; };
const feathers = (x, y, n, cols = ['#fff', '#e8e4da', '#cfd4de']) => bits(x, y, n, cols, 8, .05, 10, 80);
const attacking = (g) => g.big > 0 || Math.abs(g.a) > .42 || g.sp > g.cr * (M.rule.turbo || 1) + 1.3;
function points(p, n) { if (M.over) return; M.sc[p] += n; }

/* ---------- flying. Also used to look into the future for the computer player ---------- */
function fly(g, d) {
  const r = M.rule, n = Math.min(g.stack.length, 9), up = r.balon ? n : 0, k = r.turbo || 1, cr = (g.cr - (up ? 0 : n * .2)) * k, cy = CY - up * 8, y = g.y;
  const want = d ? Math.max(.3, 1.08 - up * .17) : y > cy + 6 ? -clamp((y - cy) / 115, .1, .95 - n * .035) : y < cy - 6 ? .2 : 0;
  const low = !d && y > 370 && g.a > 0 ? 1.5 : 1, tr = g.tr * Math.sqrt(k); g.a += clamp(want - g.a, -tr * low, tr); const s = Math.sin(g.a); g.sp += s * (s > 0 ? .17 + n * .006 : .115); g.sp += (cr - g.sp) * (g.sp < cr ? .035 : .013); g.sp = clamp(g.sp, 3.4, 12.5 * k);
  if (g.x < 58 && g.dir < 0) g.dir = 1; else if (g.x > W - 58 && g.dir > 0) g.dir = -1; g.face += clamp(g.dir - g.face, -.088 * k, .088 * k); g.ex *= .92; g.ey *= .92; g.x = clamp(g.x + g.face * Math.cos(g.a) * g.sp + g.ex + M.wind, 20, W - 20); g.y = Math.max(44, g.y + s * g.sp + g.ey);
}
/* the point on the beak that grabs */
const beak = (g) => { const f = g.face * g.s, c = Math.cos(g.a), s = Math.sin(g.a); return [g.x + (c * 56 + s * 6) * f, g.y + (s * 56 - c * 6) * g.s]; };
/* the wobbling tower on the beak */
function tower(g, x, y, vx) { let ox = 0; const pull = (vx - (g.pvx || 0)) * 1.1; g.pvx = vx; g.stack.forEach((i, n) => { const q = 1 + n * .16; i.ov += -i.ox * .11 - pull * q * .55 + Math.sin(M.t * .09 + n) * .05; i.ov *= .86; i.ox = clamp(i.ox + i.ov, -11, 11); ox += i.ox; const K = KIND[i.k]; y -= (n ? K.up : K.up * .5) * (g.stack.length > 4 ? .82 : 1); i.x += (x + ox - i.x) * .8; i.y += (y - i.y) * .8; i.a = i.ox * .03; }); }

function gullStep(g, b) {
  g.flap += g.ko ? .8 : g.a < -.12 || g.sp < g.cr - .3 ? .42 : .17; g.vsq += -g.sq * .2; g.vsq *= .78; g.sq = clamp(g.sq + g.vsq, -.45, .45); if (g.safe) g.safe--; if (g.belly) g.belly--; if (g.gak) g.gak--; if (g.joy) g.joy--;
  if (g.big) { g.big--; if (!g.big) { SES.kaka(); word('KÜÇÜLDÜ!', g.x, g.y - 60, 26); } } g.s += ((g.big ? 1.75 : g.base) - g.s) * .12;
  if (g.ko) { g.ko--; g.vy = Math.min(g.vy + .32, 11); g.x = clamp(g.x + g.vx, 30, W - 30); g.y += g.vy; g.spin += g.va; g.vx *= .985; const fl = RY - 12 + deck(g.x); if (g.y > fl) { g.y = fl; if (M.over > 60 && !g.wet) { g.wet = 1; SES.vur(); quake(14); word('KÜÜÜT!', g.x, H - 150, 56, '#ffd23e', 60); feathers(g.x, g.y - 20, 16); } if (g.vy > 3) { SES.kafa(); g.sq = -.4; feathers(g.x, g.y - 10, 5); quake(4); } g.vy *= -.42; g.vx *= .7; g.va *= .5; } if (!g.ko && !M.over) { g.spin = 0; g.a = -.9; g.sp = 6.5; g.safe = 55; g.face = g.dir; g.gak = 14; SES.gak(1.2); } g.stack.length && spill(g, 2); return; }
  let d = b.d; if (g.blind) { g.blind--; if (g.blind % 38 < 12) d = !d; }
  if (b.hit) { g.held = 0; } if (b.d && ++g.held === 9) { SES.dal(); g.gak = 24; } if (b.up && g.held < 10) poop(g); fly(g, d); while (g.spin > .05) g.spin *= .8;
  const [bx, by] = beak(g), floor = RY - 20 + deck(g.x); tower(g, bx + g.face * 8, by - 12, g.face * Math.cos(g.a) * g.sp);
  if (g.sp > 8.8 && M.t % 4 === 0 && FX.length < 40) FX.push({ k: 1, x: g.x - g.face * 40 + rnd(-10, 10), y: g.y - 10 + rnd(-16, 16), vx: g.face * Math.cos(g.a) * 5, vy: Math.sin(g.a) * 5, g: 0, s: 2, t: 0, m: 12, c: 'rgba(255,255,255,.55)' });
  if (g.y > floor) { g.y = floor; if (g.a > .12) { crash(g); return; } g.a = Math.min(g.a, -.2); }
  if (M.over) return;
  // hot tea burns the beak
  if (M.rule.hot && g.stack.length) { if (++g.heat % 9 === 0) puff(bx, by - 30, 1, 'rgba(255,255,255,.6)', 1); if (g.heat > M.rule.hot - 70 && g.heat % 10 === 0) SES.tik(); if (g.heat > M.rule.hot) { SES.yan(); word('YANDIM!', g.x, g.y - 60, 40, '#ff7a3c'); for (let i = 0; i < 5; i++) flame(bx, by, 15); spill(g, 3); g.a = -1.2; g.sp = 10; g.heat = 0; g.vsq = .2; quake(6); } } else g.heat = Math.max(0, g.heat - 4);
  if (!g.blind) grab(g, bx, by); const n = nestAt(g.p); if (g.stack.length && !g.pay && hyp(g.x - n.x, g.y - n.y + 30) < 84) { g.pay = { items: g.stack, i: 0, t: 0, sum: 0, mult: M.dbl }; g.stack = []; g.heat = 0; }
}
function crash(g) { SES.cat(); quake(9); freeze(3); word(pick(['ÇAT!', 'PAT!', 'KÜT!']), g.x, g.y - 60, 30, '#ffd23e'); feathers(g.x, g.y, 6); spill(g, 1); g.ko = 40; g.vx = g.face * 1.6; g.vy = -3.4; g.va = g.face * .1; g.sq = -.45; g.pvx = 0; }
/* touch it and it is yours */
function grab(g, bx, by) {
  const R = 17 * (g.big ? 2.1 : 1);
  for (const p of M.men) { const i = p.item; if (!i || p.dk > .7 || (p.nine && p.st !== 'kur')) continue; const K = KIND[i.k]; if (Math.abs(bx - i.x) < R + K.w * .36 && Math.abs(by - i.y) < R + K.h * .34) { p.item = null; p.just = 30; p.robbed++; const wigy = isWig(i.k); take(g, i); p.vsq = .16; SES.ciglik(p.nine ? .7 : .8 + p.i * .09); if (p.nine || wigy || g.stack.length > 2) word(K.say, p.x, i.y - 60, 34, '#ff9ad0', 50); setMan(p, 'bagir', p.nine ? 150 : 84); if (wigy) { sparks(p.x, i.y + 14, 5, '#fff'); if (g.p === 0) count('peruk'); } return; } }
  for (let n = M.items.length; n--;) { const i = M.items[n], K = KIND[i.k]; if (i.age < 9 || (i.not === g.p && i.age < 40)) continue; if (Math.abs(bx - i.x) < R + 6 + K.w * .4 && Math.abs(by - i.y) < R + 6 + K.h * .4) { M.items.splice(n, 1); if (i.k === 'dev') { g.big = 480; g.vsq = .3; SES.dev(); quake(10); freeze(6); ring(g.x, g.y, 130, '#ff8cf0'); word('DEV MARTI!', g.x, g.y - 70, 44, '#ff9af4', 70); continue; } if (i.not === 1 - g.p && i.not >= 0) { word('KAPTI!', i.x, i.y - 40, 34, '#7fe3ff'); if (g.p === 0) count('kap'); } else if (i.k === 'altin') word('ALTIN SİMİT!', i.x, i.y - 44, 34, '#ffd23e'); take(g, i); return; } }
}
function take(g, i) { if (g.stack.length > 6) return M.items.push(Object.assign(i, { vx: g.face * -2, vy: -5, age: 0, not: g.p })); i.ox = i.ov = 0; i.loose = 0; g.stack.push(i); const n = g.stack.length; SES.kap(n); freeze(2); g.vsq = -.07; g.belly = 0; if (n >= 4) word(['AÇGÖZLÜ!', 'YOK ARTIK!', 'OHAA!', 'DÜŞECEK!'][Math.min(n - 4, 3)], g.x, g.y - 90, 24 + n * 2, '#ffd23e'); if (g.p === 0) count('cal'); }
function spill(g, v) { for (const [n, i] of g.stack.entries()) { if (i.k === 'yastik') { SES.osur(); puff(i.x, i.y, 4, 'rgba(190,200,120,.7)', 2.4); continue; } Object.assign(i, { vx: rnd(-1, 1) * v + (g.vx || 0) * .4, vy: rnd(-4, -6.4) - n * .5, va: rnd(-.12, .12), age: 0, loose: 1, not: g.p === undefined ? -1 : g.p, sea: 0, roll: i.k === 'altin' ? sgn(rnd(-1, 1)) * 2.7 : 0 }); M.items.push(i); } g.stack = []; g.heat = 0; }
function hitGull(g, vx, vy, say, col = '#ff9d3c') { if (g.ko || g.safe || M.over > 60) return false; const n = g.stack.length; g.vx = vx; g.vy = vy; g.va = (sgn(vx) || 1) * .24; g.ko = 58; g.gak = 60; spill(g, 2.4); feathers(g.x, g.y, 8); sparks(g.x, g.y, 6); freeze(n > 2 ? 8 : 5); quake(n > 2 ? 15 : 9); if (n > 3) slow(34, .4); g.vsq = -.2; word(say, g.x, g.y - 70, 44, col, 50); SES.gak(1.5); return true; }

/* two gulls meet: the one who dives or swoops into the other wins */
function meet() {
  const [a, b] = M.gulls; if (M.clash) M.clash--; const d = hyp(a.x - b.x, a.y - b.y); if (a.ko || b.ko || M.over || M.clash || d > 50 * (a.s + b.s) / 2) return; const A = attacking(a), B = attacking(b);
  if (!A && !B) { const u = (a.y - b.y || rnd(-1, 1)) > 0 ? 1 : -1; a.ey += u * .5; b.ey -= u * .5; return; } if (a.safe || b.safe) return;
  const f = (g, o, on) => (on ? 2.2 : 0) + g.sp * .5 + clamp((o.y - g.y) * .06, -2.4, 2.4) + g.pow + (g.big ? 20 : 0), q = f(a, b, A) - f(b, a, B), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; M.clash = 26; ring(mx, my, 60, '#fff');
  if (Math.abs(q) < .55) { SES.vur(); SES.kafa(); freeze(5); quake(9); sparks(mx, my, 14); word('TOS!', mx, my - 40, 44, '#ffd23e'); for (const [g, o] of [[a, b], [b, a]]) { const s = sgn(g.x - o.x); g.ex = s * 9; g.ey = (g.y > o.y ? 1 : -1) * 3; g.dir = s; g.a = -.3; g.vsq = -.2; const top = g.stack.pop(); if (top) { const keep = g.stack; g.stack = [top]; g.vx = s * 3; spill(g, 1.5); g.stack = keep; } } return; }
  const w = q > 0 ? a : b, l = q > 0 ? b : a, s = sgn(l.x - w.x || w.face), had = l.stack.length; let loot = null; if (had && w.stack.length < 9 && !['yastik'].includes(l.stack[had - 1].k)) { loot = l.stack.pop(); } SES.vur(); if (!hitGull(l, s * (3.5 + w.sp * .45), w.y < l.y ? 1.5 : -5, loot ? 'ÇALDI!' : pick(['GÜM!', 'TOK!', 'ÇAKTI!']), loot ? '#7fe3ff' : '#ff9d3c')) return;
  w.sp *= .8; w.a = -.35; w.vsq = -.12; if (loot) { take(w, loot); } if (w.p === 0) { count('carp'); }
}

/* ---------- poop ---------- */
function poop(g, sick) {
  if (g.ko || M.over) return; if (g.belly && !sick) { if (g.belly < 80) { SES.pirt(); puff(g.x - g.face * 44, g.y + 10, 3, 'rgba(190,200,120,.6)', 1); } return; } if (!sick) g.belly = 100; g.vsq = .09; if (sick && M.t % 36 < 18) SES.pirt(); else SES.kaka(); M.poops.push({ p: g.p, x: g.x - g.face * 24, y: g.y + 18, vx: g.face * Math.cos(g.a) * g.sp * .55 + M.wind * .4, vy: 1.5, s: g.big ? 1.8 : 1 });
}
function poopStep() {
  for (let n = M.poops.length; n--;) {
    const o = M.poops[n]; o.vy += .3; o.x += o.vx; o.y += o.vy; let hit = false;
    for (const p of M.men) { if (p.dk > .5 || hit) continue; const h = headOf(p); if (hyp(h.x - o.x, h.y - 8 - o.y) < h.r + 7 * o.s) { hit = true; if (!p.wet) { p.wet = 210; p.goo = 110; points(o.p, MESS * M.dbl); word(pick(['IYYY', 'ŞLAP', 'BÖĞK']) + ' +' + MESS * M.dbl, p.x, h.y - 70, 26, '#d6e07a', 40); setMan(p, 'igren', 90); p.vsq = -.16; freeze(3); quake(5); SES.ciglik(.7); if (o.p === 0) { count('kaka'); } } } }
    const u = M.gulls[1 - o.p]; if (!hit && !u.ko && !u.safe && hyp(u.x - o.x, u.y - o.y) < 32 * u.s) { hit = true; u.blind = 85; u.vsq = -.2; word('GÖZÜME!', u.x, u.y - 70, 32, '#d6e07a'); points(o.p, MESS * M.dbl); freeze(4); if (o.p === 0) count('kaka'); }
    const q = nestAt(1 - o.p), w = M.owner[1 - o.p]; if (!hit && hyp(q.x - o.x, q.y - 40 - o.y) < 42) { hit = true; if (!w.goo) { w.goo = 170; w.j = 20; points(o.p, MESS * M.dbl); word('ŞLAP +' + MESS * M.dbl, q.x, q.y - 100, 26, '#d6e07a'); freeze(3); if (o.p === 0) count('kaka'); } }
    if (hit) { SES.sap(); bits(o.x, o.y, 6, ['#fffdf4', '#e8e0c4', '#a9b85a'], 6, .3, 7, 26); } else if (o.y > RY + 4 + deck(o.x)) { hit = true; bits(o.x, RY, 4, ['#fffdf4', '#e8e0c4'], 3, .3, 6, 18); Snd.noise(.05, .08, 900); } if (hit) M.poops.splice(n, 1);
  }
}

/* ---------- the people ---------- */
function launch(p, vx, vy) { const i = p.item; if (!i) return; p.item = null; Object.assign(i, { vx, vy, va: rnd(-.14, .14), age: 0, not: -1, loose: 1 }); M.items.push(i); }
function near(p, up) { let best = null, bd = 1e9; for (const g of M.t & 1 ? M.gulls : [M.gulls[1], M.gulls[0]]) { const d = hyp(g.x - p.x, (g.y - 392) * .7); if (d < bd && (!up || !g.ko)) { bd = d; best = g; } } return [best, bd]; }
function manStep(p) {
  const k = p.k, r = M.rule; p.x = clamp(p.x0 + M.slide, 60, W - 60); const [g, gd] = near(p); if (p.t > 0) p.t--; if (p.goo) p.goo--; if (p.wet) p.wet--; if (p.just) p.just--; if (p.jolt) p.jolt--; if (p.lump) p.lump--; p.vsq += -p.sq * .2; p.vsq *= .8; p.sq = clamp(p.sq + p.vsq, -.35, .35);
  let low = 0, h0 = [-22, 8], h1 = [51, 78], lean = Math.sin(M.t * .04 + p.phase) * .022 + (M.waveT >= 0 ? M.tilt * 2 : 0) + M.wind * .05, tilt = 0, shakeX = 0; const T = M.t + p.i * 17;
  if (g && Math.abs(g.x - p.x) > 34 && p.st !== 'vur' && p.st !== 'kur') k.dir = g.x > p.x ? 1 : -1; if (g && gd < 420) tilt = -clamp((340 - g.y) / 420, -.1, .42) * k.dir;
  if (p.item && KIND[p.item.k].top) h1 = [26, 6]; if (p.item && p.item.k === 'telefon') h1 = [52, 64]; if (p.item?.k === 'yastik') h1 = [48, 66]; if (p.nine) h1 = p.item ? [46, 66] : [30, -2];
  if (p.st === 'bak') {
    if (!p.nine && g && !g.ko && !M.over) { // angry ones wind up a slap, shy ones duck. Speed beats both
      const ahead = (p.x - g.x) * g.face, close = ahead > -20 && ahead < 165 && g.y > 250 && g.a > -.5; p.seen = close || (hyp(g.x - p.x, g.y - 412) < 95) ? p.seen + 1 : 0;
      if (p.temper === 'mad' && p.seen > 5 && !p.goo && M.t > CALM) { p.seen = 0; setMan(p, 'vur', 36); } else if (p.temper === 'shy' && p.seen > 15 && p.item) { p.seen = 0; setMan(p, 'egil', 58); } else if (g.big && gd < 200 && p.temper !== 'mad') setMan(p, 'egil', 40);
    }
    if (p.nine && !M.over) { if (--p.throwT <= 0) { const t = M.gulls.filter((q) => !q.ko && !q.safe && q.x > 40 && q.x < W - 40).sort((a, b) => b.stack.length * 90 - a.stack.length * 90 + Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (t) { p.aim = t; setMan(p, 'kur', 46); SES.cikis(); } } }
    if (!p.item && !p.t) { if (p.robbed > 1 || p.bald || Math.random() < .45) setMan(p, 'git', 34); else { p.item = newItem(p.nine ? 'terlik' : pick(r.all || ['simit', 'cay', 'telefon', 'balik', 'sapka']), p.x, RY); p.vsq = .1; } }
  } else if (p.st === 'vur') { // 40..18 wind up, 18..8 the slap
    if (p.t > 18) { h0 = [-34, 92]; lean = -.16 * k.dir; } else { h0 = [48, p.t > 8 ? 74 : 40]; lean = .22 * k.dir; if (p.t === 17) SES.at(); if (p.t > 8) for (const q of M.gulls) { const h = headOf(p); if (!q.ko && !q.safe && !q.big && (q.x - p.x) * k.dir > -30 && hyp(q.x - h.x - k.dir * 26, q.y - h.y) < 64) { SES.tokat(); hitGull(q, k.dir * 7, -5.5, 'ŞLAK!'); p.t = 8; } } } if (!p.t) setMan(p, 'bak', 0);
  } else if (p.st === 'egil') { low = .92; h0 = [-20, 90]; h1 = [20, 90]; if (!p.t) setMan(p, 'bak', 0); }
  else if (p.st === 'kur') { // granny takes aim, clearly
    const t = p.aim; k.dir = t.x > p.x ? 1 : -1; h1 = [6, 98]; lean = -.13 * k.dir; if (p.t < 12) shakeX = rnd(-2, 2); if (!p.t) { setMan(p, 'bak', 24); p.throwT = rnd(120, 210) * (r.nine > 2 ? 1.25 : 1); if (p.item) { const i = p.item, F = hyp(t.x - i.x, t.y - i.y) / 10.5, tx = t.x + (t.ko ? 0 : t.face * Math.cos(t.a) * t.sp * F * .92), ty = t.y + Math.sin(t.a) * t.sp * F * .5; M.shoes.push({ x: i.x, y: i.y, vx: clamp((tx - i.x) / F, -11, 11), vy: (ty - i.y) / F - .05 * F, a: 0, va: k.dir * .38, by: p, t: 0 }); p.item = null; p.t = 60; SES.at(); word(pick(['AL SANA!', 'EDEPSİZ!', 'KIŞŞT!']), p.x, 300, 26, '#ff9ccb', 36); p.vsq = .12; } } }
  else if (p.st === 'igren') { const w = 0; h0 = [-42 + w, 90]; h1 = [50 - w, 92]; shakeX = Math.sin(T * .9) * 3; if (p.item && KIND[p.item.k].top) h1 = [50 - w, 88]; if (!p.t) setMan(p, 'bak', 0); }
  else if (p.st === 'sersem') { h0 = [-24, -4]; h1 = [28, -4]; lean = Math.sin(T * .14) * .22; if (!p.t) setMan(p, 'bak', p.item ? 0 : 50); }
  else if (p.st === 'bagir') { const w = (T >> 4 & 1) * 14 - 7; if (p.bald) { h0 = [-37 + w * .4, 104]; h1 = [40 + w * .4, 104]; } else { h0 = [-44, 82 + w]; h1 = [52, 82 - w]; } shakeX = Math.sin(T * 1.7) * 2.6; if (!p.t) setMan(p, 'bak', p.bald ? 90 : rnd(40, 110)); }
  else if (p.st === 'git') { low = 1; if (!p.t && p.dk > .96) { reborn(p, p.next === undefined ? !!p.nine : p.next); SES.cikis(); return; } }
  if (M.over) { h0 = [-30, 88 + Math.sin(T * .4) * 9]; h1 = [36, 88 - Math.sin(T * .4) * 9]; low = 0; }
  if (p.jolt) low = -.14; if (p.t && p.st === 'bak' && p.dk > .9) low = 1; p.dk += (low - p.dk) * (low > p.dk ? .3 : .16);
  const ox = k.x, oy = k.y; k.x = p.x; p.shk = shakeX; k.y = RY + 8 + p.dk * 230 + deck(p.x) + Math.sin(M.t * .06 + p.phase) * 1.6; k.a += (lean - k.a) * .25; k.ha += (tilt - k.ha) * .16; k.sq = p.sq; k.raise = 1; [h0, h1].forEach(([u, v], i) => { const H = k.hands[i], [tx, ty] = k.at(u, v); const f = p.st === 'bagir' ? .7 : .42; H.x += k.x - ox; H.y += k.y - oy; H.x += (tx - H.x) * f; H.y += (ty - H.y) * f; });
  const i = p.item; if (i) { const K = KIND[i.k]; i.left = K.top && k.dir < 0 ? 1 : 0; if (p.nine) { const co = Math.cos(k.a), si = Math.sin(k.a), u = -58 * k.dir, v = -166; i.x = k.x + u * co - v * si; i.y = k.y + 24 + u * si + v * co; i.a = 0; } else if (K.top) { const h = k.head(), a = k.a + k.ha, up = k.st.h * k.s * k.headS * (isWig(i.k) ? (BALD[p.kim] ? .3 : .36) : .42); i.x = h.x + Math.sin(a) * up; i.y = h.y - Math.cos(a) * up * (1 + p.sq); i.a = a; } else { const H = k.hands[1]; i.x = H.x + k.dir * 5; i.y = H.y - (i.k === 'yastik' ? 20 : i.k === 'cay' ? 22 : i.k === 'telefon' ? 22 : 16); i.a = 0; } }
  // a gull that dives onto a head knocks the thing loose
  if (p.dk < .4 && !p.just) for (const q of M.gulls) if (!q.ko && !M.over && q.a > .3 && q.sp > 5) { const h = headOf(p); if (hyp(q.x + q.face * 18 - h.x, q.y - h.y) < h.r + 15) { p.just = 50; p.lump = 220; SES.kafa(); freeze(4); quake(6); sparks(h.x, h.y - h.r, 5); word(pick(['BONK!', 'KAFAMA!', 'TONK!']), h.x, h.y - 76, 28, '#ffd23e', 36); p.sq = -.3; if (p.item) launch(p, q.face * rnd(.4, 1.6), -7.6); setMan(p, 'sersem', 80); q.a = -.85; q.sp = Math.max(5, q.sp * .8); q.vsq = -.2; q.y -= 6; } }
}

/* ---------- things in the air, slippers, paying ---------- */
function itemStep() {
  for (let n = M.items.length; n--;) {
    const i = M.items[n], K = KIND[i.k], fl = RY - K.h * .34 + deck(i.x); i.age++; if (i.hang) { i.y = i.hang + Math.sin(i.age * .05) * 26; i.x += Math.sin(i.age * .023) * 1.1; continue; }
    if (i.blow) { i.x += i.vx; i.y += Math.sin(i.age * .07) * 2.2; i.a += .07 * sgn(i.vx); if (i.x < -80 || i.x > W + 80) M.items.splice(n, 1); continue; }
    i.vy += .24; if (i.vy > 6) i.vy = 6; i.vx = i.roll ? i.roll : i.vx * .99 + M.wind * .02; i.x += i.vx; i.y += i.vy; i.a += i.va;
    if (i.sea && i.vy > 0 && i.y > H + 20) { M.items.splice(n, 1); continue; } if (i.x < 26 || i.x > W - 26) { i.x = clamp(i.x, 26, W - 26); i.vx *= -.7; i.roll = -(i.roll || 0); }
    if (i.y > fl && !i.sea) { i.y = fl; i.vy = i.roll ? (i.vy > 3 ? -i.vy * .7 : -4.4) : Math.abs(i.vy) > 1.5 ? -i.vy * .4 : 0; i.vx = i.vx * .8 - deck(1) * 0 + (M.tilt ? M.tilt * 3 : 0); i.va = i.roll ? i.roll * .045 : i.va * .5; if (!i.roll && !i.va) i.a *= .8; if (i.roll) Snd.ball(.25); }
    if (i.age > 420 && !i.roll) { M.items.splice(n, 1); puff(i.x, i.y, 4); continue; }
    if (i.age > 24 && i.vy > 0 && !i.sea && !i.roll && i.k !== 'dev' && !M.over) for (const p of M.men) if (!p.item && !p.nine && p.dk < .3 && (p.st === 'bagir' || p.st === 'bak') && Math.abs(i.x - p.x) < 44 && i.y > 380 && i.y < RY - 20) { M.items.splice(n, 1); p.item = i; i.va = 0; setMan(p, 'bak', 0); p.vsq = -.12; SES.tut(); if (isWig(i.k)) p.bald = !!BALD[p.kim]; break; }
  }
}
function shoeStep() {
  for (let n = M.shoes.length; n--;) {
    const s = M.shoes[n]; s.t++; s.vy += .1; s.x += s.vx + M.wind * .3; s.y += s.vy; s.a += s.va; let hit = s.x < -40 || s.x > W + 40 || s.y > H;
    if (s.fin) { const g = s.fin; if (s.t > 10) { s.vx += clamp((g.x - s.x) * .03, -1.6, 1.6); s.vy += clamp((g.y - s.y) * .03, -1.6, 1.6); s.vx *= .94; s.vy *= .94; } if (s.t > 60) hit = true; if (hyp(g.x - s.x, g.y - s.y) < 40) { hit = true; SES.tokat(); g.ko = 40; g.vx = sgn(W / 2 - g.x) * rnd(0, 2.4) + rnd(-1, 1); g.vy = g.y < 170 ? 1 : -4; g.va = rnd(-.3, .3); g.vsq = -.25; feathers(g.x, g.y, 6); quake(8); if (M.over < 70) word(pick(['TOK!', 'ŞLAK!', 'PAT!', 'AH!']), g.x + rnd(-70, 70), g.y - 40, 34, '#ff9ccb', 30); } }
    else { for (const g of M.gulls) if (!hit && !g.ko && !g.safe && hyp(g.x - s.x, g.y - s.y) < 34 * g.s) { hit = true; SES.tokat(); if (g.big) { word('TIK.', g.x, g.y - 60, 24); } else hitGull(g, s.vx * .5, -3, 'TERLİK!', '#ff9ccb'); }
      if (!hit && s.t > 14 && s.vy > 0) for (const p of M.men) { if (p === s.by || p.dk > .4) continue; const h = headOf(p); if (hyp(h.x - s.x, h.y - s.y) < h.r + 10) { hit = true; SES.tokat(); p.lump = 220; p.sq = -.28; word('BANA MI?!', h.x, h.y - 76, 26, '#ff9ccb'); if (p.item) launch(p, s.vx * .15, -7); setMan(p, 'sersem', 80); break; } } }
    if (hit) M.shoes.splice(n, 1);
  }
}
/* what the tower would bring right now, shown over the gull */
const worth = (g) => g.stack.reduce((v, i, n) => v + (PT * (n + 1) + (KIND[i.k].extra || 0) + (M.rule.hot ? PT : 0)) * M.dbl, 0);
function payStep(g) {
  const q = g.pay; if (!q || q.t++ % 6) return; const o = M.owner[g.p], n = nestAt(g.p); if (q.i < q.items.length) { const i = q.items[q.i++], v = (PT * q.i + (KIND[i.k].extra || 0) + (M.rule.hot ? PT : 0)) * q.mult; points(g.p, v); q.sum += v; SES.ode(q.i + (q.mult > 1 ? 3 : 0)); o.j = 26; M.fly.push({ i, x: i.x, y: i.y, t: 0, p: g.p }); return; }
  const c = q.items.length; g.pay = null; o.joy = 70; g.joy = 40; word('+' + q.sum, n.x, n.y - 118, 22 + Math.min(c, 6) * 5, '#ffd23e', 60); bits(n.x, n.y - 20, 3 + c * 3, ['#ffd23e', '#fff', KITCOL[g.kit]], 7 + c, .2, 8, 60); if (c >= 4) { SES.buyukOde(); quake(8 + c); slow(20, .5); word(c >= 6 ? 'EFSANE SOYGUN!' : 'BÜYÜK SOYGUN!', W / 2, BANY, 46, '#ffd23e', 80); if (g.p === 0) count('kule'); } if (g.p === 0 && M.humans === 1) M.coins += Math.min(4, c);
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; M.t++; sayStep();
  if (!M.over) {
    if (M.part < 3 && M.t >= PARTS[M.part + 1]) startPart(M.part + 1); if (M.rule.step) M.rule.step(M); if (M.waveT < 0 && M.tilt) { M.tilt *= .93; M.slide *= .93; if (Math.abs(M.tilt) < .001 && Math.abs(M.slide) < .5) M.tilt = M.slide = 0; }
    if (M.t === LAST) { M.dbl = 2; Banner.show('SON 10 SANİYE!', 'Çift puan'); SES.kornaKisa(); } if (M.t > LAST && M.t < TIME && M.t % 60 === 0) SES.tik();
    if (M.t >= TIME && !M.gulls.some((g) => g.pay)) { if (M.sc[0] !== M.sc[1]) finish(); else if (!M.draw2) { M.draw2 = 1; Banner.show('BERABERE!', 'İlk puan kazanır'); } else if (M.t > TIME + 1500) points(M.gulls[0].stack.length > M.gulls[1].stack.length ? 0 : M.gulls[1].stack.length > M.gulls[0].stack.length ? 1 : Math.random() * 2 | 0, MESS); }
  } else ending();
  for (const g of M.t & 1 ? M.gulls : [M.gulls[1], M.gulls[0]]) { gullStep(g, M.over ? { d: 0, hit: 0, up: 0 } : BTN[g.p]); payStep(g); } meet(); for (const p of M.men) manStep(p); itemStep(); shoeStep(); poopStep();
  for (const o of M.owner) { if (o.j) o.j--; if (o.goo) o.goo--; if (o.joy) o.joy--; } if (M.t % 3 === 0) for (const p of [0, 1]) if (M.show[p] < M.sc[p]) M.show[p] += Math.ceil((M.sc[p] - M.show[p]) / 6);
  for (let n = M.fly.length; n--;) { const f = M.fly[n], q = nestAt(f.p); if (++f.t > 13) { M.loot[f.p].push(f.i.k); if (M.loot[f.p].length > 4) M.loot[f.p].shift(); M.fly.splice(n, 1); } else { const k = f.t / 13; f.i.x = mix(f.x, q.x + (n % 3 - 1) * 16, k); f.i.y = mix(f.y, q.y - 8, k) - Math.sin(k * PI) * 46; f.i.a += .2; } }
}
function finish() {
  M.over = 1; const w = M.sc[0] > M.sc[1] ? 0 : 1, l = M.gulls[1 - w]; M.win = w; if (M.rule.off) M.rule.off(M); SES.dudukSon(); freeze(8); quake(10); if (!M.idle) Banner.show('BİTTİ!', ''); else Banner.t = 999; M.items = M.items.filter((i) => !i.hang); if (l.stack.length) spill(l, 3); l.ko = 0; l.safe = 0; l.a = 0; l.big = M.gulls[w].big = 0; M.poops.length = 0;
}
/* everybody throws a slipper at the loser, the winner sits on the loot */
function ending() {
  const g = M.gulls[M.win], l = M.gulls[1 - M.win], n = nestAt(M.win); M.over++; g.ko = 0; g.safe = 9; g.x += (n.x + (M.win ? -8 : 8) - g.x) * .09; g.y += (n.y - 96 - g.y) * .09; g.a *= .8; g.face = M.win ? -1 : 1; g.dir = g.face; M.owner[M.win].joy = 9;
  if (M.over < 40) { l.ko = 2; l.vx = (W / 2 - l.x) * .06; l.vy = (250 - l.y) * .07; l.spin *= .9; l.va = 0; } if (M.over > 26 && M.over < 100 && M.over % 9 === 0) { const p = M.men[(M.over / 9 | 0) % 6], h = p.k.hands[1], F = 24; M.shoes.push({ x: h.x, y: h.y, vx: (l.x - h.x) / F, vy: (l.y - h.y) / F - .05 * F, a: 0, va: .4, by: p, t: 0, fin: l }); SES.at(); if (!p.nine) p.vsq = .1; }
  if (M.over === 44) slow(50, .4); if (M.over === 60) { SES.sevinc(1.3); Banner.t = 999; SAY.length = 0; word(M.idle ? 'KAZANDI!' : KISI[M.teams[M.win].kim[0]].ad.toLocaleUpperCase('tr') + ' KAZANDI!', W / 2, 112, 50, '#ffd23e', 110); } if (M.over % 14 === 0) bits(n.x, n.y - 60, 6, ['#ffd23e', '#fff', KITCOL[g.kit], '#4cd964'], 9, .16, 9, 80);
  l.ko = Math.max(l.ko, 3); if (M.over > 40 && M.over < 118 && l.y > 250) l.vy = Math.min(l.vy, -2); if (M.over > 190) { if (M.idle) return Def.idle(); const [a, b] = M.sc, k = a / Math.max(1, b); if (M.humans === 1) M.coins = Math.min(24, M.coins + (a / 30 | 0)); pointsOver(M.sc, M.coins, k > 1.8 ? 3 : k > 1.3 ? 2 : 1); }
}

/* ---------- computer player: tries dives in its head and takes the best one ---------- */
const FUT = [], ghost = (g) => ({ x: g.x, y: g.y, sp: g.sp, a: g.a, face: g.face, dir: g.dir, cr: g.cr, tr: g.tr, ex: g.ex, ey: g.ey, stack: g.stack, s: g.s });
function plan(g, L) {
  FUT.length = 0; const n = g.stack.length, u = M.gulls[1 - g.p]; for (const p of M.men) if (p.item && !p.nine && p.dk < .35 && p.st !== 'git' && p.st !== 'egil') FUT.push({ x: p.item.x, y: p.item.y, vx: 0, vy: 0, r: 21, v: PT * (n + 1) * (p.temper === 'mad' && !p.goo ? 1 - L * .25 : 1) * (p.goo ? 1.2 : 1), o: p });
  for (const i of M.items) if (i.not !== g.p) FUT.push({ x: i.x, y: i.y, vx: i.vx, vy: Math.abs(i.vy) > 1 ? i.vy : 0, r: 24, v: i.k === 'altin' ? 50 : i.k === 'dev' ? 22 : 4.5 * (n + 1), g: Math.abs(i.vy) > 1 ? .24 : 0 }); if (!u.ko && !u.safe && L > .25 && !M.rule.id.startsWith('ip')) FUT.push({ x: u.x, y: u.y, vx: u.face * u.sp * Math.cos(u.a), vy: Math.sin(u.a) * u.sp, r: 40, v: L * (2 + 7 * u.stack.length), u: 1 });
  let best = null, bv = 0; const s = ghost(g);
  for (let t = 1; t <= 62; t++) { fly(s, 1); if (s.y > RY - 24) break; if (t < 9 || t % 4) continue; const q = ghost(s); let v = 0, seen = 0; for (let k = 1; k < 30; k += 1) { fly(q, 0); if (q.y > RY - 28) { v = -1; break; } if (k % 2) continue; const [bx, by] = beak(q), T = t + k; for (let i = 0; i < FUT.length; i++) { if (seen & (1 << i)) continue; const f = FUT[i], fx = f.x + f.vx * T, fy = Math.min(RY - 14, f.y + f.vy * T + (f.g ? f.g * T * T / 2 : 0)); if (f.u ? hyp(q.x - fx, q.y - fy) < f.r : hyp(bx - fx, by - fy) < f.r) { seen |= 1 << i; v += f.v * (1 - T * .005); } } } if (v > bv) { bv = v; best = t; } }
  return best;
}
function think(g, L, was) {
  const q = (g.bot ||= { h: 0, w: 20 }); if (g.ko || M.over) { q.h = 0; q.w = 12 * (1 - L) + 4; return 0; } if (q.h > 0) { q.h--; return 1; } if (was) return 0; if (q.w > 0) { q.w--; return 0; }
  const n = nestAt(g.p), home = (n.x - g.x) * g.face, k = g.stack.length; if (k && home > 0 && home < 150 + k * 34 && L > .15) return 0; if (g.y > 280 && g.a < -.2 && L < .8) return 0;
  // a poop when somebody is right below
  if (!g.belly && Math.random() < (L < .1 ? .02 : .1) + L * .25) { const T = Math.sqrt(2 * (392 - g.y) / .3), px = g.x - g.face * 24 + g.face * Math.cos(g.a) * g.sp * .55 * T; if (M.men.some((p) => p.dk < .3 && !p.wet && Math.abs(p.x - px) < 20 + (1 - L) * 26)) { q.h = 3; q.w = 12; return 1; } }
  const t = plan(g, L); if (!t) { q.w = 3 + (1 - L) * 12; return 0; } if (Math.random() > (L < .1 ? .055 : .17 + L * .83)) { q.w = rnd(10, 46); return 0; } const z = 1 - L, e = z * z * 16 + 1; q.h = Math.max(4, Math.round(t + rnd(-e, e * .8))); q.w = 5 + z * z * rnd(30, 170) * (L < .1 ? 5.4 : 1); return 1;
}
robot = (p, was) => (M ? think(M.gulls[p], M.idle ? .75 : M.level, was) : 0);

/* ---------- drawing ---------- */
/* On whole pixels a picture is copied as it is, between pixels it has to be mixed, which takes four times as long. blit puts a ready picture on whole pixels. */
let TX = 0, TY = 0; const at0 = (c, p, x, y) => c.drawImage(p, x, y, p.w, p.h);
const blit = (c, p, x, y) => { c.setTransform(1, 0, 0, 1, Math.round(TX + x * scale), Math.round(TY + y * scale)); c.drawImage(p, 0, 0); c.setTransform(scale, 0, 0, scale, TX, TY); };
/* The engine's own copy of the backdrop is switched off meanwhile (bgCv is one pixel), calm() brings it back. When the sea is rough the deck tilts against the sea and the city: everything below SEA is cut into narrow upright tiles that sit a bit higher or lower. Each tile has some more water above and planks below */
const SEA = 298, TILE = 20, MORE = 40; let tiles = null, bigBg = null, topBg = null;
function sway(c, tilt) {
  const w = cv.width, y = Math.round(SEA * scale), m = Math.round(MORE * scale), hh = cv.height - y, make = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
  if (bgCv.width > 1) { bigBg = bgCv; bgCv = make(1, 1); topBg = make(w, y); topBg.getContext('2d').drawImage(bigBg, 0, 0); tiles = []; for (let x = 0; x < w; x += TILE) { const k = make(TILE, hh + 2 * m), b = k.getContext('2d'); b.drawImage(bigBg, x, y - 3, TILE, 3, 0, 0, TILE, m + 1); b.drawImage(bigBg, x, y + hh - m, TILE, m, 0, m + hh, TILE, m); b.drawImage(bigBg, x, y, TILE, hh, 0, m, TILE, hh); tiles.push(k); } }
  const ox = TX | 0, oy = TY | 0; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(topBg, ox, oy); for (let i = 0; i < tiles.length; i++) { const s = m - clamp(Math.round(tilt * (i * TILE + TILE / 2 - w / 2)), -m, m); c.drawImage(tiles[i], 0, s, TILE, hh, i * TILE + ox, y + oy, TILE, hh); } c.setTransform(scale, 0, 0, scale, TX, TY);
}
const calm = (c) => { if (!bigBg) return; if (bgCv.width < 2) { bgCv = bigBg; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bgCv, TX | 0, TY | 0); c.setTransform(scale, 0, 0, scale, TX, TY); } bigBg = topBg = tiles = null; };
/* a thing turned in steps of 15 degrees, every step is painted once and kept */
const TURN = 24, spun = new Map(); let spunNo = -1;
function turned(k, a, left, z = 1) { if (spunNo !== sizeNo) { spun.clear(); spunNo = sizeNo; } const n = ((Math.round(a / TAU * TURN) % TURN) + TURN) % TURN, key = k + n + (left ? 'L' : '') + z; let s = spun.get(key); if (!s) { const K = KIND[k], P = left ? K.left() : K.p(), ang = n * TAU / TURN, co = Math.abs(Math.cos(ang)), si = Math.abs(Math.sin(ang)), w = (K.w * co + K.h * si) * z + 2, h = (K.w * si + K.h * co) * z + 2; spun.set(key, s = stamp(w, h, (c) => { c.translate(w / 2, h / 2); c.rotate(ang); c.drawImage(P, -K.w * z / 2, -K.h * z / 2, K.w * z, K.h * z); })); } return s; }
const shine = cache(() => stamp(110, 110, (c) => { const g = c.createRadialGradient(55, 55, 6, 55, 55, 55); g.addColorStop(0, 'rgba(255,240,150,.9)'); g.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 110, 110); }));
function drawItem(c, i) { if (i.age > 330 && !i.roll && !i.hang && i.loose && i.age % 14 < 6) return; if (i.k === 'altin' || i.k === 'dev') blit(c, shine(), i.x - 55, i.y - 55); const P = turned(i.k, i.a, i.left); blit(c, P, i.x - P.w / 2, i.y - P.h / 2); }
/* Turned pictures are slow on a PC without a graphics card, so everybody is painted into a picture of their own, only as often as needed. It reaches a bit below the screen. */
const LOW = 30, headOf = (p) => (p.nine ? { x: p.k.x + (33 + p.k.a * 100) * p.k.dir, y: p.k.y - 110, r: 48 } : p.k.head());
function drawMan(c, p) {
  if (p.dk > .985) return; const k = p.k, big = k.headS > 1.3, i = p.item, top = i && KIND[i.k].top && !p.nine, w = big ? Math.max(top ? (isWig(i.k) ? 272 : 214) : 196, k.st.w * 2.5 + 52) : p.nine ? 224 : top && isWig(i.k) ? 212 : 178, h = LOW + (big ? (top ? 326 : 268) : p.nine ? 226 : top ? 250 : i && i.k === 'yastik' ? 218 : 208), now = p.sprNo !== sizeNo || p.sprItem !== i || p.sprKim !== p.kim || p.sprH !== h || p.sprW !== w || (p.goo > 0) !== p.sprGoo, H0 = k.hands[0], H1 = k.hands[1], look = now ? 99 : Math.abs(H0.x - k.x - p.s0) + Math.abs(H0.y - k.y - p.s1) + Math.abs(H1.x - k.x - p.s2) + Math.abs(H1.y - k.y - p.s3) + Math.abs(k.a - p.s4) * 130 + Math.abs(k.ha - p.s5) * 70 + Math.abs(p.sq - p.s6) * 90 + (k.dir !== p.s7 ? 20 : 0) + (p.goo && p.goo < 22 ? 7 : 0) + (p.bald !== p.s8 ? 20 : 0); let s = p.spr;
  if (!s || p.sprNo !== sizeNo || p.sprH !== h || p.sprW !== w) { const q = w + 'x' + h; if (p.boxNo !== sizeNo) { p.boxes = {}; p.boxNo = sizeNo; } s = p.spr = p.boxes[q] ||= stamp(w, h, () => {}); }
  if (now || (look > 11 && M.brush > 0 && M.t - p.sprT > (p.st === 'bak' && p.dk < .1 ? 7 : 1))) { M.brush--; p.sky = k.y; const b = s.getContext('2d'); p.sx = k.x; p.s0 = H0.x - k.x; p.s1 = H0.y - k.y; p.s2 = H1.x - k.x; p.s3 = H1.y - k.y; p.s4 = k.a; p.s5 = k.ha; p.s6 = p.sq; p.s7 = k.dir; p.s8 = p.bald; p.sprNo = sizeNo; p.sprItem = i; p.sprKim = p.kim; p.sprH = h; p.sprW = w; p.sprGoo = p.goo > 0; p.sprT = M.t; b.imageSmoothingQuality = 'low'; b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, s.width, s.height); b.setTransform(scale, 0, 0, scale, Math.round((w / 2 - p.sx) * scale), Math.round((h - H - LOW) * scale)); paintMan(b, p); }
  const X = k.x + p.shk; blit(c, s, X - w / 2, H + LOW - h + clamp(k.y - p.sky, -LOW, 400)); const T = headOf(p); T.x += p.shk;
  if (p.nine) { if (p.st === 'kur') mark(c, T.x, T.y - 74); return; }
  if (p.bald && !top) { const t = M.t % 70; if (t < 26) { const z = Math.sin(t / 26 * PI) * 15, x = T.x + 9 * k.dir, y = T.y - T.r * .86; poly(c, [x, y - z, x + z * .2, y - z * .2, x + z, y, x + z * .2, y + z * .2, x, y + z, x - z * .2, y + z * .2, x - z, y, x - z * .2, y - z * .2], '#fff'); } }
  if (p.st === 'bagir' || (p.st === 'egil' && p.dk < .9)) for (const d of [-1, 1]) { const t = (M.t * .06 + (d > 0 ? .5 : 0)) % 1, P = tear(); blit(c, P, T.x + d * (T.r * .7 + t * 22) - 5, T.y - 14 - Math.sin(t * PI) * 24); }
  if (p.st === 'sersem') dizzy(c, T.x, T.y - T.r - 8, 38); if (p.st === 'vur' && p.t > 18) mark(c, T.x, T.y - T.r - 34);
}
const tear = cache(() => stamp(10, 15, (c) => oval(c, 5, 7.5, 4, 6.5, '#8fdcff'))), starPic = cache(() => stamp(20, 20, (c) => star(c, 10, 10, 9))), dizzy = (c, x, y, r) => { for (let n = 0; n < 3; n++) { const a = M.t * .13 + n * TAU / 3; blit(c, starPic(), x + Math.cos(a) * r - 10, y + Math.sin(a) * 8 - 10); } };
function paintMan(c, p) {
  const k = p.k, q = k.pic(), s = k.s, i = p.item, K = i && KIND[i.k], top = i && K.top && !p.nine;
  if (p.nine) { c.save(); c.translate(k.x, Math.max(k.y, RY - 2) + 24); c.rotate(k.a); c.scale(k.dir * (1 - p.sq), 1 + p.sq); at0(c, i ? ninePic() : nineFree(), -NINEW / 2, -NINEH); if (p.goo) goo(c, 30, -152, 1.2, p.goo); c.restore(); return; }
  if (k.y < RY + 5) { c.save(); c.translate(k.x, k.y); c.scale(k.dir, 1); c.drawImage(q.shorts, -31 * s, -10 * s, 62 * s, 62 * s); c.restore(); }
  k.arm(c, 1); const [nx, ny] = k.neck(), hq = s * k.headS, hw = k.st.w * hq, hh = k.st.h * hq; c.save(); c.translate(k.x, k.y); c.rotate(k.a); c.scale(k.dir, 1); c.drawImage(q.shirt, -31 * s, -57 * s, 62 * s, 66 * s); c.restore();
  c.save(); c.translate(nx, ny); c.rotate(k.a + k.ha); c.scale(k.dir * (1 - k.sq), 1 + k.sq); if (p.bald) { const b = baldPic(p.kim, hq), up = TOPROOM * hq; c.drawImage(b, -hw / 2, -hh * .93 - up, hw, hh + up); } else c.drawImage(q.head, -hw / 2, -hh * .93, hw, hh); c.restore();
  const h = k.head(); if (top) { const z = K.wear * k.headS / 1.25; c.save(); c.translate(i.x, i.y); c.rotate(i.a); c.scale(k.dir * z, z); c.drawImage(IMG[p.wear = WEAR[i.k]], -K.w / 2 + K.dx / z, -K.h / 2 + K.dy / z, K.w, K.h); c.restore(); } else if (i) { const P = turned(i.k, i.a, 0); at0(c, P, i.x - P.w / 2, i.y - P.h / 2); }
  k.arm(c, 0); if (p.lump && !top) at0(c, lumpPic(), h.x - k.dir * 8 - 13, h.y - h.r * .95 - 14); if (p.goo) goo(c, h.x + 6 * k.dir, h.y - h.r * .55, k.headS, p.goo);
}
const WEAR = { sapka: 'sapka', peruk: 'peruk', peruk2: 'peruk-pembe', peruk3: 'peruk-sari' };
const lumpPic = cache(() => stamp(26, 28, (c) => { gBall(c, 13, 14, 11.5, '#ff6a5a'); oval(c, 10, 9, 3.5, 2.5, 'rgba(255,255,255,.7)'); }));
const goo = (c, x, y, k, t) => { const z = 62 * k, d = Math.min(14, (120 - t) * .14); c.globalAlpha = Math.min(1, t / 20); c.drawImage(messPic(), x - z / 2, y - z * .5 + d * .4, z, z * 1.05 + d); c.globalAlpha = 1; };
const markPic = cache(() => textStamp('!', 40, '#ff4a3a', '#fff')), mark = (c, x, y) => { const p = markPic(); blit(c, p, x - p.w / 2, y - p.h / 2 + Math.sin(M.t * .7) * 3); };
/* a gull from its parts: far wing, body, scarf, head, near wing. Poses are painted once and kept, cut close, because empty pixels cost time too */
const gullSpr = new Map(); let gullNo = -1; const BEATS = 5;
const wingAt = (g, dive) => { if (g.ko) return [g.flap & 1 ? .9 : -.6, -.35]; if (dive) return [.62 + (g.flap & 1 ? .08 : 0), -1.12]; const u = Math.sin(g.flap / BEATS * TAU), k = .2 + .72 * u; return [Math.abs(k) < .22 ? .22 * (k < 0 ? -1 : 1) : k, -.42 + u * .16]; };
function pose(look, kim, col, z, A, B, ko, dive, open, dir) {
  if (gullNo !== sizeNo || gullSpr.size > 700) { gullSpr.clear(); gullNo = sizeNo; } const key = look + kim + col + z + '|' + A + '|' + B + ko + dive + open + dir; let s = gullSpr.get(key); if (s) return s;
  if (dir < 0) { const m = pose(look, kim, col, z, A, B, ko, dive, open, 1); s = stamp(m.w, m.h, (c) => { c.setTransform(-1, 0, 0, 1, Math.ceil(m.w * scale), 0); c.drawImage(m, 0, 0); }); s.ox = -m.ox - Math.ceil(m.w * scale) / scale; s.oy = m.oy; gullSpr.set(key, s); return s; }
  const g = { flap: B, ko }, a = ko ? A / 8 * TAU : A / 5 * .86, [wk, wa] = wingAt(g, dive), fx = z, m0 = new DOMMatrix_(fx, z, a); let x0 = 0, y0 = 0, x1 = 0, y1 = 0; const see = (m, x, y) => { const [u, v] = m.at(x, y); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }, quad = (m, x, y, w, h) => { see(m, x, y); see(m, x + w, y); see(m, x, y + h); see(m, x + w, y + h); };
  quad(m0, -58, -31, BODY[0], BODY[1]); quad(m0, NECK[0] - 24, NECK[1] - (LOOK[look].hat || LOOK[look].head ? 66 : 32), 72, LOOK[look].hat || LOOK[look].head ? 92 : 58); for (const [ox, d] of [[0, 0], [15, .22]]) { const m = m0.then(SHO[0] + ox, SHO[1], wa + d, wk); quad(m, -WING[2], -WING[3], WING[0], WING[1]); }
  x0 = Math.floor(x0 * scale) / scale - 1; y0 = Math.floor(y0 * scale) / scale - 1; s = stamp(x1 - x0 + 2, y1 - y0 + 2, (c) => { c.translate(-x0, -y0); c.scale(fx, z); c.rotate(a); paintGull(c, look, kim, col, wk, wa, dive, open); }); s.ox = x0; s.oy = y0; gullSpr.set(key, s); return s;
}
/* small turn and stretch sum, to know how much room a pose needs */
class DOMMatrix_ { constructor(kx, ky, a, x = 0, y = 0, up = null) { Object.assign(this, { kx, ky, c: Math.cos(a), s: Math.sin(a), x, y, up }); } at(x, y) { if (this.up) { y *= this.ky; const u = x * this.c - y * this.s + this.x, v = x * this.s + y * this.c + this.y; return this.up.at(u, v); } return [(x * this.c - y * this.s) * this.kx, (x * this.s + y * this.c) * this.ky]; } then(x, y, a, ky) { return new DOMMatrix_(1, ky, a, x, y, this); } }
function paintGull(c, look, kim, col, wk, wa, dive, open) {
  const P = gullPic(look, kim, col), wing = (p, ox, d) => { c.save(); c.translate(SHO[0] + ox, SHO[1]); c.rotate(wa + d); c.scale(1, wk); at0(c, p, -WING[2], -WING[3]); c.restore(); };
  wing(P.far(), 15, .22); at0(c, P.body(), -58, -31); c.save(); c.translate(NECK[0], NECK[1]); if (dive) c.rotate(-.12); at0(c, open ? P.open() : P.shut(), -HX, -HY); c.restore(); if (P.scarf) { c.save(); c.translate(33, -10); c.rotate(.42); at0(c, P.scarf(), -17, -7); c.restore(); } wing(P.wing(), 0, 0);
}
/* painted before the start, so that nothing has to be painted for the first time in the middle of a dive */
function warmUp() {
  for (const g of M.gulls) { const f = (...a) => pose(g.look, g.kim, KITCOL[g.kit], g.base, ...a); for (const d of [1, -1]) { for (let A = -4; A < 3; A++) for (let B = 0; B < BEATS; B++) f(A, B, false, false, false, d); for (let A = 3; A < 6; A++) for (const B of [0, 1]) for (const open of [false, true]) f(A, B, false, true, open, d); } for (let A = 0; A < 8; A++) for (const B of [0, 1]) f(A, B, true, false, true, 1); }
  for (const [z, k, l] of [[34, '#ff9ad0', 'PERUĞUM! TERLİĞİM!'], [44, '#ff9ccb', 'TERLİK!'], [44, '#7fe3ff', 'ÇALDI!'], [44, '#ff9d3c', 'ŞLAK! GÜM! TOK! ÇAKTI!'], [30, '#ffd23e', 'ÇAT! PAT! KÜT!'], [28, '#ffd23e', 'BONK! KAFAMA! TONK!'], [44, '#ffd23e', 'TOS!'], [26, '#ff9ccb', 'AL_SANA! EDEPSİZ! KIŞŞT! BANA_MI?!'], [26, '#d6e07a', 'IYYY_+1 ŞLAP_+1 BÖĞK_+1'], [34, '#7fe3ff', 'KAPTI!'], [32, '#d6e07a', 'GÖZÜME!'], [27, '#ffd23e', '+5'], [32, '#ffd23e', '+15'], [37, '#ffd23e', '+30']]) for (const s of l.split(' ')) textStamp(s.replace('_', ' '), z, k); for (const g of M.gulls) for (const v of [5, 15, 30, 50]) tag(g.kit, String(v), 1)(); for (let n = 0; n < 10; n++) digit(n);
}
function drawGull(c, g, look = g.look, col = KITCOL[g.kit]) {
  if (g.safe && !M.over && g.safe % 10 < 4) return; const ko = g.ko > 0, dive = !ko && g.a > .5, A = ko ? ((Math.round((g.spin + g.a * .8 * g.face) / TAU * 8) % 8) + 8) % 8 : clamp(Math.round(g.a * 5), dive ? 3 : -4, dive ? 5 : 2), B = ko ? g.ko >> 3 & 1 : dive ? M.t >> 2 & 1 : ((Math.round(g.flap / TAU * BEATS) % BEATS) + BEATS) % BEATS, open = ko || (dive && !(g.stack && g.stack.length)), f = ko ? 1 : clamp(Math.abs(g.face), .2, 1), z = g.base || 1, q = (g.s || 1) / z, sq = Math.abs(g.sq || 0) < .09 ? 0 : g.sq, s = pose(look, g.kim, col, z, A, B, ko, dive, open, g.face < 0 && !ko ? -1 : 1);
  if (!sq && f > .9 && Math.abs(q - 1) < .02) blit(c, s, g.x + s.ox, g.y + s.oy); else { const kx = q * f * (1 - sq), ky = q * (1 + sq); c.drawImage(s, g.x + s.ox * kx, g.y + s.oy * ky, s.w * kx, s.h * ky); } if (g.blind) { const [bx, by] = beak(g), P = eyeMess(); blit(c, P, bx - g.face * 8 - P.w / 2, by - 12 - P.h / 2); } if (ko && !M.over) dizzy(c, g.x, g.y - 46, 30);
}
/* the player in the nest with the loot in front, one picture that is painted again only when something moves */
function drawOwner(c, p) {
  const t = M.teams[p], o = M.owner[p], n = nestAt(p), kim = t.kim[0], s = KISI[kim], hh = 86, hw = s.w * hh / s.h, col = KITCOL[t.kit], sad = M.over && M.win !== p, busy = o.joy || o.j || sad || o.goo, key = M.loot[p].join() + sizeNo + (busy ? M.t >> 2 : '') + !!busy, w = NESTW + 8, h = 186; if (!o.spr || o.spr.no !== sizeNo) { o.spr = stamp(w, h, () => {}); o.spr.no = sizeNo; o.key = ''; }
  if (key !== o.key && (M.brush > 0 || !o.key)) { M.brush--; o.key = key; const b = o.spr.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, o.spr.width, o.spr.height); b.setTransform(scale, 0, 0, scale, 0, 0); const x = w / 2, y = h - NESTH, j = o.joy ? Math.abs(Math.sin(M.t * .3)) * 14 : o.j ? Math.sin(o.j * .5) * 5 : 0, sq = o.joy ? Math.sin(M.t * .6) * .08 : 0; at0(b, nestPic(col), x - NESTW / 2, y);
    b.save(); b.translate(x, y + 48 - j + (sad ? 12 : 0)); b.rotate((o.joy ? Math.sin(M.t * .3) * .12 : 0) + (sad ? .2 : 0)); b.scale((p ? -1 : 1) * (1 - sq), 1 + sq); b.drawImage(M['own' + p](), -hw / 2, -hh, hw, hh); b.restore(); if (o.goo) goo(b, x, y - j, 1, o.goo);
    M.loot[p].forEach((k, i) => { const K = KIND[k], z = Math.min(1, 42 / K.w); b.drawImage(K.p(), x - 42 + i * 28 - K.w * z / 2, y + 42 - (i % 2) * 5 - K.h * z / 2, K.w * z, K.h * z); }); at0(b, nestFront(col), x - NESTW / 2, y); if (sad) for (const d of [-1, 1]) { const k = (M.t * .04 + d * .25 + 1) % 1; at0(b, tear(), x + d * (13 + k * 10) - 5, y - 8 + k * 34); } }
  blit(c, o.spr, n.x - w / 2, n.y - NESTUP + NESTH - h);
}
const eyeMess = pic('leke', 46, 48);
const clockBase = [0, 1].map((hot) => cache(() => stamp(74, 40, (c) => { c.fillStyle = hot ? '#d8281a' : 'rgba(18,9,5,.82)'; c.beginPath(); c.roundRect(2, 2, 70, 34, 13); c.fill(); }))), golPic = cache(() => textStamp('GOL!', 22, '#fff'));
/* over an empty gull a coloured arrow, under a loaded one what the tower is worth */
const tagPics = {}, tag = (kit, s, below) => (tagPics[kit + s + !!below] ||= cache(() => stamp(84, 44, (c) => { const col = KITCOL[kit]; if (!s) { poly(c, [22, 14, 62, 14, 42, 43], '#fff'); poly(c, [27, 17, 57, 17, 42, 38], col); return; } c.fillStyle = '#fff'; c.beginPath(); c.roundRect(8, below ? 9 : 1, 68, 33, 12); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(11, below ? 12 : 4, 62, 27, 9); c.fill(); poly(c, below ? [35, 12, 49, 12, 42, 2] : [35, 31, 49, 31, 42, 43], col); text(c, s, 42, below ? 26 : 18, below ? 23 : 18, '#fff', 'center', 'rgba(40,12,0,.55)'); })));
/* the numbers of the score are put together from ready figures, so that counting up costs nothing */
const digits = {}, digit = (n) => (digits[n] ||= cache(() => stamp(26, 34, (c) => text(c, n, 13, 18, 27, '#fff', 'center', 'rgba(0,0,0,.4)'))))(), NONE = ['', ''];
/* score, names and clock are one picture, painted again only when a number changes */
let panel = null, panelKey = '', panelT = 0;
function drawScore(c) {
  const left = Math.max(0, Math.ceil((TIME - M.t) / 60)), hot = M.t > LAST, key = M.show.join() + sizeNo + (M.over ? '' : M.draw2 ? 'x' : left) + M.teams.map((t) => t.kim[0] + t.kit).join(); if (!panel || panel.no !== sizeNo) { panel = stamp(380, 106, () => {}); panel.no = sizeNo; panelKey = ''; }
  if (key !== panelKey && (M.brush > 0 || !panelKey || M.over || M.t - panelT > 4)) { panelT = M.t; M.brush--; panelKey = key; const b = panel.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, panel.width, panel.height); b.setTransform(scale, 0, 0, scale, (190 - W / 2) * scale, 0); Bar.draw(b, M.teams, NONE); M.show.forEach((v, p) => { const s = String(v), d = s.length > 3 ? 12.5 : s.length > 2 ? 15.5 : 17; for (let i = 0; i < s.length; i++) at0(b, digit(s[i]), 290 + (p ? 225 : 155) + (i - (s.length - 1) / 2) * d - 13, 20); }); if (!M.over) { at0(b, clockBase[+hot](), W / 2 - 37, 64); if (M.draw2) at0(b, golPic(), W / 2 - golPic().w / 2, 65); else { const s = String(left); for (let i = 0; i < s.length; i++) at0(b, digit(s[i]), W / 2 + (i - (s.length - 1) / 2) * 16 - 13, 66); } } }
  blit(c, panel, W / 2 - 190, 0);
}
const BEAM = 182, nightPic = cache(() => stamp(BEAM * 2, BEAM * 2, (c) => { const g = c.createRadialGradient(BEAM, BEAM, 74, BEAM, BEAM, BEAM - 3); g.addColorStop(0, 'rgba(8,5,16,0)'); g.addColorStop(1, 'rgb(8,5,16)'); c.fillStyle = g; c.fillRect(0, 0, BEAM * 2, BEAM * 2); }));
let warmNo = 0, WARM = [];
function draw(c) {
  if (!M || !M.men.length) return; if (warmNo !== sizeNo && !M.idle) { warmNo = sizeNo; warmUp(); WARM = Object.keys(KISI); } { const m = c.getTransform(); TX = m.e; TY = m.f; } const r = M.rule; if (Math.abs(M.tilt) > .002) sway(c, M.tilt); else calm(c); M.brush = 1; /* only one bigger thing is painted anew in a frame */ const beam = r.dark && !M.over ? lamp() : 0; for (const p of [0, 1]) if (!beam || Math.abs(beam - nestAt(p).x) < BEAM + 50) drawOwner(c, p);
  for (let n = 0; n < 6; n++) { const p = M.men[(n + M.t) % 6]; if (!beam || Math.abs(p.x - beam) < 260) drawMan(c, p); } if (M.brush > 0 && WARM.length && M.t % 4 === 0) { const k = WARM.pop(); kitPic(k, kitOf(k), 1.38, 1.25)(); if (BALD[k]) baldPic(k, 1.38 * 1.25); } const d = M.dog; if (d) { c.save(); c.translate(d.x, RY + 14 - d.y + deck(d.x)); c.rotate(d.st === 'hop' ? clamp(-d.vy * .03, -.4, .4) * d.dir : .12 * d.dir); c.scale(d.dir * (d.st === 'cok' ? 1.12 : 1), d.st === 'cok' ? .84 : 1); at0(c, dogPic(), -48, -140); c.restore(); }
  if (beam) night(c); if (r.draw && !M.over) r.draw(M, c); for (const i of M.items) drawItem(c, i); for (const o of M.poops) { const P = dropPic(); if (o.s === 1) blit(c, P, o.x - P.w / 2, o.y - P.h / 2); else put(c, P, o.x, o.y, 0, o.s); }
  if (!M.over) { drawSay(c); if (!M.idle) Banner.draw(c, BANY); } if (M.crow) { drawGull(c, M.crow, 'karga', null); for (const i of M.crow.stack) drawItem(c, i); } const [a, b] = M.gulls; for (const g of a.ko ? [b, a] : [a, b]) { drawGull(c, g); for (const i of g.stack) drawItem(c, i); if (g.pay) for (const i of g.pay.items.slice(g.pay.i)) drawItem(c, i); }
  for (const f of M.fly) { const P = turned(f.i.k, f.i.a, f.i.left); blit(c, P, f.i.x - P.w / 2, f.i.y - P.h / 2); } for (const s of M.shoes) { const P = turned('terlik', s.a, 0, 1.1); blit(c, P, s.x - P.w / 2, s.y - P.h / 2); }
  drawFx(c); if (M.over) { drawSay(c); if (!M.idle) Banner.draw(c, BANY); } if (M.idle) return; if (!M.over) for (const g of M.gulls) if (!g.ko) { const n = g.stack.length; if (n) { blit(c, tag(g.kit, String(worth(g)), 1)(), g.x - 42, g.y + 32 * g.s); if (g.p < M.humans && M.part === 0) { const q = nestAt(g.p); blit(c, tag(g.kit, '')(), q.x - 42, q.y - 134 + Math.sin(M.t * .16) * 6); } } else blit(c, tag(g.kit, M.humans === 1 && !g.p && M.t < 420 ? 'SEN' : '')(), g.x - 42, g.y - 84 * g.s - (LOOK[g.look].hat ? 20 : 0) + Math.sin(M.t * .12) * 3); }
  drawScore(c);
}
const lamp = () => W / 2 + Math.sin(M.t * .021) * 350;
/* power cut: a lamp sweeps over the deck, in the dark only eyes shine */
const eyePic = cache(() => stamp(40, 24, (c) => { for (const x of [10, 29]) { oval(c, x, 12, 8, 10, '#fff'); oval(c, x + 2, 11, 3.6, 4.6, '#111'); } })), wink = cache(() => stamp(40, 24, (c) => { for (const x of [10, 29]) oval(c, x, 12, 8, 1, '#fff'); }));
function night(c) {
  const x = lamp(), y = 350, R = BEAM; c.fillStyle = '#080510'; c.fillRect(-30, -30, W + 60, y - R + 31); c.fillRect(-30, y + R - 1, W + 60, H); c.fillRect(-30, y - R, x - R + 31, R * 2); c.fillRect(x + R - 1, y - R, W + 60, R * 2); blit(c, nightPic(), x - R, y - R);
  for (const p of M.men) { if (p.dk > .5) continue; const h = headOf(p); if (Math.abs(h.x - x) < R * .6) continue; const shut = (M.t + p.i * 40) % 160 < 7; blit(c, shut ? wink() : eyePic(), h.x - 20 + p.k.dir * 8, h.y - 16); if (p.item && !p.nine) { c.globalAlpha = .4; drawItem(c, p.item); c.globalAlpha = 1; } }
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu ---------- */
const looks = Object.fromEntries(Object.entries(LOOK).filter(([k]) => k !== 'karga').map(([k, v]) => [k, [v.ad, v.price]]));
/* opened straight from a disk the browser does not hand out painted pictures: then the plain head is shown */
const gullIcon = (k) => { try { return iconOf(stamp(124, 104, (c) => { c.translate(56, 76); c.scale(.72, .72); paintGull(c, k, Common.me[0], KITCOL.turuncu, .55, -.6, false, false); })); } catch (e) { return '<img src="resim/marti-kafa-kapali.webp" alt="" style="height:46px">'; } };
const R = (kim, kit, look, level, note, rule) => ({ kim: [kim, 'samet'], kit, look, place: null, level, note, rule });
function boot() {
  fit(); scenery(['#ff7a2b', '#25b5bd']); const team = V.kadro; V.kadro = () => team().replace('Zıplama', 'Dönüş').replace('Takımını seç', 'Oyuncunu seç').replace('Takımları seç', 'Oyuncuları seç'); Menu({
    id: 'marti-baskini', title: 'Martı Baskını', logo: 'Martı<em>Baskını</em>', team: 1, noKits: true, balls: looks, ballsName: 'Martılar', icon: gullIcon, act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Basılı tut: dal. Bırak: yüksel. Tek dokun: kaka at. Çaldıklarını yuvana götür!',
    daily: [['cal', 40, '40 şey çal'], ['kaka', 10, '10 kez tam isabet kaka at'], ['peruk', 5, '5 peruk çal'], ['carp', 4, 'Rakip martıya 4 kez çarp'], ['kule', 3, 'Yuvana 3 kez 4 şey birden götür'], ['kap', 3, 'Rakibin düşürdüğü 3 şeyi kap']],
    stats: [['cal', 'Çalınan'], ['peruk', 'Peruk'], ['kaka', 'İsabetli kaka'], ['carp', 'Çarpma'], ['kule', 'Büyük soygun']],
    rivals: [R('tosun', 'kirmizi', 'tatil', .05, 'Uçmayı yeni öğrendi'), R('panik', 'mavi', 'civciv', .15, 'Hep telaşlı', 'balik'), R('bilgin', 'yesil', 'guvercin', .25, 'Kılık değiştirir', 'peruk'), R('koca', 'mor', 'fes', .34, 'Çarparsa uçarsın', 'nineler'), R('kirpi', 'pembe', 'suslu', .43, 'Tiz çığlık atar', 'yastik'), R('tarik', 'mavi', 'kulah', .52, 'Çok hızlı', 'turbo'), R('kaleci', 'yesil', 'fes', .6, 'Her şeyi kapar', 'korna'), R('pilot', 'kirmizi', 'tatil', .68, 'Göklerin hâkimi', 'firtina'), R('limon', 'yesil', 'civciv', .76, 'Ekşi yüzlü', 'cay'), R('portakal', 'siyah', 'insan', .84, 'Yarısı portakal', 'altin'), R('yilan', 'turkuaz', 'suslu', .92, 'Sinsi saldırır', 'ip'), R('tahta', 'altin', 'altin', 1, 'Son patron', 'dev')],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; Ses.music('menu'); if (screenNow !== 'oyun') newMatch({ humans: 0, level: .75, rule0: pick(['peruk', 'nineler', 'kafa', 'normal']), teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); },
    start(o) { humans = DEMO ? 0 : o.humans; o.rule0 = o.rule; if (o.mode === 'turnuva') o.look = Def.rivals[next.i].look; newMatch(o, false); }
  });
}
load(PICS.concat(Object.keys(KISI).map((k) => 'o-' + k), KITNAMES.map((k) => 'f-' + k))).then(boot);
