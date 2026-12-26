/* Martı Baskını. Two greedy seagulls over a ferry, one button each: hold to dive, let go to swoop up, tap to drop a poop.
   Stolen things pile up in the beak and only count at your own nest: 10, 30, 60, 100... A hit makes the whole tower fall. */
const RY = 476, CY = 134, TIME = 75 * 60, PARTS = [0, 15 * 60, 35 * 60, 55 * 60], LAST = 65 * 60, SLOT = [158, 290, 418, 542, 670, 802];
const MAD = ['kaan', 'tosun', 'koca', 'kaleci', 'tahta', 'yilan', 'tarik'], SHY = ['samet', 'panik', 'kirpi'], KITNAMES = Object.keys(KITS), manPics = {};
let M = null;

/* ---------- sounds: the only place that knows how anything sounds, so the shared pack can replace it ---------- */
const SES = {
  dal() { Snd.noise(.42, .13, 500, 2300, 'bandpass', 1.1, 0, .12); }, gak(k = 1) { for (const at of [0, .13]) { Snd.tone(900 * k, 1250 * k, .05, 'sawtooth', .05, at); Snd.tone(1250 * k, 620 * k, .11, 'sawtooth', .06, at + .04); } },
  kap(n) { const f = 420 * Math.pow(1.122, Math.min(n, 12)); Snd.tone(f, f * 1.6, .09, 'triangle', .2); Snd.noise(.05, .16, 1900); }, ode(i) { const f = 660 * Math.pow(1.122, Math.min(i, 14)); Snd.tone(f, f, .07, 'square', .05); Snd.tone(f * 1.5, f * 1.5, .16, 'square', .05, .05); }, buyukOde() { Snd.fanfare(); },
  ciglik(k = 1) { Snd.tone(520 * k, 1250 * k, .1, 'sawtooth', .05); Snd.tone(1250 * k, 700 * k, .34, 'sawtooth', .055, .09); Snd.tone(1300 * k, 730 * k, .34, 'triangle', .08, .09); }, sap() { Snd.splat(); Snd.noise(.06, .3, 2600, 900); }, kaka() { Snd.tone(520, 190, .16, 'sine', .16); }, pirt() { Snd.tone(150, 72, .2, 'sawtooth', .1); Snd.tone(95, 60, .15, 'square', .06, .06); },
  vur() { Snd.punch(); }, tokat() { Snd.noise(.07, .5, 3200, 900); Snd.punch(.6); }, kafa() { Snd.bonk(); }, cat() { Snd.punch(.9); Snd.board(); }, at() { Snd.throw(); }, kit() { Snd.grab(); Snd.punch(.8); }, sip() { Snd.noise(.22, .16, 2400, 700, 'bandpass', 1); }, pat() { Snd.noise(.06, .5, 3800, 800); Snd.tone(420, 120, .08, 'sine', .2); },
  korna() { for (const [f, v] of [[92, .2], [138, .14], [185, .1]]) { Snd.tone(f, f * .985, 1.15, 'sawtooth', v); } }, kornaKisa() { for (const at of [0, .2]) for (const f of [110, 165]) Snd.tone(f, f, .13, 'sawtooth', .1, at); }, hav() { for (const at of [0, .17]) { Snd.tone(420, 170, .11, 'sawtooth', .13, at); Snd.noise(.07, .16, 1100, 600, 'bandpass', 1, at); } }, karga() { for (const at of [0, .16, .32]) Snd.tone(520, 300, .13, 'sawtooth', .07, at); },
  altin() { [1047, 1319, 1568, 2093].forEach((f, i) => Snd.tone(f, f, .12, 'square', .04, i * .06)); }, sihir() { [523, 740, 988, 1319].forEach((f, i) => Snd.tone(f, f * 1.05, .16, 'triangle', .09, i * .07)); }, dev() { Snd.tone(90, 380, .5, 'sawtooth', .12); Snd.boing(); }, yan() { Snd.noise(.5, .25, 5200, 2200, 'highpass', .7); SES.gak(1.4); }, gicir() { Snd.tone(210, 320, .3, 'sawtooth', .03); Snd.tone(330, 230, .3, 'sawtooth', .025, .28); }, tik() { Snd.tick(); }, cikis() { Snd.boing(); }, sevinc(v) { Snd.cheer(v); }, dudukSon() { Snd.whistle(); Snd.buzzer(); }, ritim(b) { Snd.drum(b); }
};

/* painted words are kept, the same shouts come back all the time. Words never sit on top of each other: a new one looks for free room above, small talk is dropped when it is crowded */
{ const make = textStamp, kept = new Map(); textStamp = function (s, size, col, edge) { const k = s + size + col + edge + sizeNo; let v = kept.get(k); if (!v) { if (kept.size > 120) kept.clear(); kept.set(k, v = make(s, size, col, edge)); } return v; }; }
const SAY = [];
word = function (s, x, y, size = 26, col = '#fff', life = 48) {
  if (size < 25 && SAY.length > 3) return; const img = textStamp(s, size, col), w = { img, x: clamp(x, img.w / 2 + 6, W - img.w / 2 - 6), y: clamp(y, 40, H - 40), t: 0, m: life };
  for (let n = 0; n < 5; n++) { const o = SAY.find((q) => Math.abs(q.x - w.x) < (q.img.w + img.w) * .42 && Math.abs(q.y - q.t * .35 - w.y) < (q.img.h + img.h) * .3); if (!o) break; w.y = o.y - o.t * .35 - (o.img.h + img.h) * .32; } if (w.y < 84) w.y = Math.min(400, y + 60); SAY.push(w); if (SAY.length > 6) SAY.shift();
};
const sayStep = () => { for (let i = SAY.length; i--;) if (++SAY[i].t > SAY[i].m) SAY.splice(i, 1); };
function drawSay(c) { for (const w of SAY) { const p = w.img, k = w.t < 7 ? .5 + w.t / 10 + (w.t < 5 ? .15 : 0) : 1, o = w.t > w.m - 10 ? (w.m - w.t) / 10 : 1, y = w.y - w.t * .35; if (o < 1) c.globalAlpha = o; if (k === 1) blit(c, p, w.x - p.w / 2, y - p.h / 2); else c.drawImage(p, w.x - p.w * k / 2, y - p.h * k / 2, p.w * k, p.h * k); c.globalAlpha = 1; } }

/* ---------- match ---------- */
const newItem = (k, x, y, o = {}) => ({ k, x, y, vx: 0, vy: 0, a: 0, va: 0, age: 0, not: -1, ox: 0, ov: 0, ...o });
const deck = (x) => (M.tilt ? M.tilt * (x - W / 2) : 0), nestAt = (p) => { const x = p ? W - 66 : 66; return { x, y: 196 }; };
function newGull(p, t, look) {
  const L = LOOK[look], st = KISI[t.kim[0]];
  return { p, kit: t.kit, kim: t.kim[0], look, L, s: L.s || 1, base: L.s || 1, cr: 5.5 + (L.cr || 0) + (st.hiz - 3) * .1, tr: .078 + (L.tr || 0) + (st.zip - 3) * .002, pow: (L.pow || 0) + (st.guc - 3) * .22, x: p ? W - 90 : 90, y: CY + 10, sp: 5, a: 0, dir: p ? -1 : 1, face: p ? -1 : 1, ex: 0, ey: 0, stack: [], ko: 0, safe: 0, blind: 0, big: 0, heat: 0, flap: p * 2, wing: 0, sq: 0, vsq: 0, spin: 0, held: 0, belly: 0, gak: 0, pay: null, bot: null, tail: [0, 0, 0, 0], joy: 0 };
}
function newMatch(o, idle) {
  M = { ...o, idle, sc: [0, 0], show: [0, 0], coins: 0, t: 0, part: -1, over: 0, rule: RULES[0], men: [], items: [], shoes: [], poops: [], fly: [], loot: [[], []], owner: [{ j: 0, a: 0, goo: 0 }, { j: 0, a: 0, goo: 0 }], wind: 0, tilt: 0, slide: 0, waveT: -1, clash: 0, dbl: 1, draw2: 0, bag: null };
  const mine = LOOK[Mine.ball] ? Mine.ball : 'klasik', all = Object.keys(LOOK).filter((k) => k !== 'karga'); M.gulls = [newGull(0, o.teams[0], idle ? pick(all) : mine), newGull(1, o.teams[1], idle ? pick(all) : o.look || (o.humans === 2 ? pick(all.filter((k) => k !== mine)) : pick(all)))];
  M.bagOf = Bag(RULES); FX.length = SAY.length = 0; const granny = 2 + (Math.random() * 2 | 0); SLOT.forEach((x, i) => { const p = { i, x0: x, x, hot: 0, k: null }; M.men.push(p); reborn(p, i === granny); p.dk = 1; p.t = 10 + i * 5; });
  startPart(0); if (!idle) { warmUp(); SES.kornaKisa(); SES.gak(); }
}
function startPart(n) {
  const old = M.rule; M.part = n; if (old.off) old.off(M); const r = n === 0 ? RULES.find((q) => q.id === M.rule0) || RULES[0] : M.bagOf(); M.rule = r; if (n && old.dark) M.items.length = Math.min(M.items.length, 6);
  if (r.on) r.on(M); if (n || r !== RULES[0] || !M.idle) Banner.show(r.ad, r.alt); if (n && !M.idle) { SES.korna(); slow(26, .45); quake(6); }
  // everybody ducks and comes back with what the surprise needs
  if (n || r !== RULES[0]) { const want = r.nine === undefined ? 1 : r.nine, seats = want > 2 ? [0, 3, 5] : want ? [2 + (Math.random() * 2 | 0)] : []; M.men.forEach((p, i) => { const nine = seats.includes(i); if (nine !== !!p.nine || r.all || r.head || old.head || old.all) { p.next = nine; setMan(p, 'git', 26 + i * 4); } }); }
}
const kitPic = (kim, kit, s, headS) => { const key = kim + kit + s + headS; if (!manPics[key]) { const k = new Kukla({ kim, kit, s, headS }); manPics[key] = k.pic; } return manPics[key]; };
/* someone new comes up from behind the rail */
function reborn(p, nine) {
  const r = M.rule, used = M.men.map((q) => q.kim).concat(M.teams.map((t) => t.kim[0])), item = nine ? 'terlik' : pick(r.all || ['simit', 'simit', 'cay', 'sapka', 'sapka', 'telefon', 'balik', 'peruk', 'peruk2', 'peruk3']), pool = Object.keys(KISI).filter((k) => !used.includes(k)), skin = pool.filter((k) => SKIN.includes(k)), headS = r.head || 1.25;
  p.nine = nine; p.kim = nine ? 'bilgin' : isWig(item) && skin.length && Math.random() < .85 ? pick(skin) : pick(pool.length ? pool : Object.keys(KISI)); p.kit = nine ? 'mor' : pick(KITNAMES); const s = 1.3; p.k = new Kukla({ kim: p.kim, kit: p.kit, s, headS, x: p.x, y: RY + 170 }); p.k.pic = kitPic(p.kim, p.kit, s, headS); p.temper = MAD.includes(p.kim) ? 'mad' : SHY.includes(p.kim) ? 'shy' : 'ok';
  p.bald = isWig(item) && !!BALD[p.kim]; p.item = item ? newItem(item, p.x, RY) : null; p.goo = 0; p.st = 'bak'; p.t = 0; p.dk = 1; p.vsq = 0; p.sq = 0; p.jolt = 0; p.seen = 0; p.robbed = 0; p.throwT = rnd(90, 200); p.next = undefined; p.aim = null; p.phase = rnd(0, TAU); p.lump = 0;
}
const setMan = (p, st, t) => { if (p.st === 'git' && st !== 'git') return; p.st = st; p.t = t; };
const feathers = (x, y, n, cols = ['#fff', '#e8e4da', '#cfd4de']) => bits(x, y, n, cols, 8, .05, 10, 80);
const attacking = (g) => g.big > 0 || Math.abs(g.a) > .42 || g.sp > g.cr * (M.rule.turbo || 1) + 1.3;
function points(p, n) { if (M.over) return; M.sc[p] += n; }

/* ---------- flying. Also used to look into the future for the computer player ---------- */
function fly(g, d) {
  const r = M.rule, n = Math.min(g.stack.length, 9), up = r.balon ? n : 0, k = r.turbo || 1, cr = (g.cr - (up ? 0 : n * .2)) * k, cy = CY - up * 9, y = g.y;
  const want = d ? Math.max(.3, 1.08 - up * .17) : y > cy + 6 ? -clamp((y - cy) / 115, .1, .95 - n * .035) : y < cy - 6 ? .2 : 0;
  const low = !d && y > 330 && g.a > 0 ? 1.5 : 1, tr = g.tr * Math.sqrt(k); g.a += clamp(want - g.a, -tr * low, tr); const s = Math.sin(g.a); g.sp += s * (s > 0 ? .17 + n * .006 : .115); g.sp += (cr - g.sp) * (g.sp < cr ? .035 : .013); g.sp = clamp(g.sp, 3.4, 12.5 * k);
  if (g.x < 58 && g.dir < 0) g.dir = 1; else if (g.x > W - 58 && g.dir > 0) g.dir = -1; g.face += clamp(g.dir - g.face, -.088 * k, .088 * k); g.ex *= .92; g.ey *= .92; g.x = clamp(g.x + g.face * Math.cos(g.a) * g.sp + g.ex + M.wind, 20, W - 20); g.y = Math.max(44, g.y + s * g.sp + g.ey);
}
const beak = (g) => { const f = g.face * g.s, c = Math.cos(g.a), s = Math.sin(g.a); return [g.x + (c * 56 + s * 6) * f, g.y + (s * 56 - c * 6) * g.s]; };
/* the wobbling tower on the beak */
function tower(g, x, y, vx) { let ox = 0; const pull = (vx - (g.pvx || 0)) * 1.1; g.pvx = vx; g.stack.forEach((i, n) => { const q = 1 + n * .16; i.ov += -i.ox * .11 - pull * q * .55 + Math.sin(M.t * .09 + n) * .05; i.ov *= .86; i.ox = clamp(i.ox + i.ov, -11, 11); ox += i.ox; const K = KIND[i.k]; y -= (n ? K.up : K.up * .72) * (g.stack.length > 4 ? .82 : 1); i.x += (x + ox - i.x) * .8; i.y += (y - i.y) * .8; i.a = i.ox * .03; }); }

function gullStep(g, b) {
  g.flap += g.ko ? .8 : g.a < -.12 || g.sp < g.cr - .3 ? .42 : .17; g.vsq += -g.sq * .2; g.vsq *= .78; g.sq = clamp(g.sq + g.vsq, -.45, .45); if (g.safe) g.safe--; if (g.belly) g.belly--; if (g.gak) g.gak--; if (g.joy) g.joy--;
  if (g.big) { g.big--; if (!g.big) { SES.kaka(); word('KÜÇÜLDÜ!', g.x, g.y - 60, 26); } } g.s += ((g.big ? 1.75 : g.base) - g.s) * .12;
  if (g.ko) { g.ko--; g.vy = Math.min(g.vy + .32, 11); g.x = clamp(g.x + g.vx, 30, W - 30); g.y += g.vy; g.spin += g.va; g.vx *= .985; const fl = RY - 12 + deck(g.x); if (M.over > 60) { if (g.y > H - 6 && !g.wet) { g.wet = 1; SES.sip(); Snd.boom(); quake(12); word('CUP!', g.x, H - 90, 60, '#9fe6ff', 70); bits(g.x, H - 14, 34, ['#bfe9ff', '#fff', '#5fb4d8'], 12, .34, 9, 60); } } else if (g.y > fl) { g.y = fl; if (g.vy > 3) { SES.kafa(); g.sq = -.4; feathers(g.x, g.y - 10, 5); quake(4); } g.vy *= -.42; g.vx *= .7; g.va *= .5; } if (!g.ko && !M.over) { g.spin = 0; g.a = -.9; g.sp = 6.5; g.safe = 55; g.face = g.dir; g.gak = 14; SES.gak(1.2); } g.stack.length && spill(g, 2); return; }
  let d = b.d; if (g.blind) { g.blind--; if (g.blind % 38 < 12) d = !d; }
  if (b.hit) { g.held = 0; } if (b.d && ++g.held === 9) { SES.dal(); g.gak = 24; } if (b.up && g.held < 10) poop(g); fly(g, d); while (g.spin > .05) g.spin *= .8;
  const [bx, by] = beak(g), floor = RY - 20 + deck(g.x); tower(g, bx - g.face * 14, by - 7, g.face * Math.cos(g.a) * g.sp);
  if (g.sp > 8.4 && M.t % 2 === 0 && FX.length < 120) FX.push({ k: 1, x: g.x - g.face * 40 + rnd(-10, 10), y: g.y - 10 + rnd(-16, 16), vx: g.face * Math.cos(g.a) * 5, vy: Math.sin(g.a) * 5, g: 0, s: 2, t: 0, m: 12, c: 'rgba(255,255,255,.55)' });
  if (g.y > floor) { g.y = floor; if (g.a > .12) { crash(g); return; } g.a = Math.min(g.a, -.2); }
  if (M.over) return;
  // hot tea burns the beak
  if (M.rule.hot && g.stack.length) { if (++g.heat % 9 === 0) puff(bx, by - 10, 1, 'rgba(255,255,255,.6)', 1); if (g.heat > M.rule.hot - 70 && g.heat % 10 === 0) SES.tik(); if (g.heat > M.rule.hot) { SES.yan(); word('YANDIM!', g.x, g.y - 60, 40, '#ff7a3c'); for (let i = 0; i < 9; i++) flame(bx, by, 15); spill(g, 3); g.a = -1.2; g.sp = 10; g.heat = 0; g.vsq = .2; quake(6); } } else g.heat = Math.max(0, g.heat - 4);
  if (!g.blind) grab(g, bx, by); const n = nestAt(g.p); if (g.stack.length && !g.pay && hyp(g.x - n.x, g.y - n.y + 26) < 82) { g.pay = { items: g.stack, i: 0, t: 0, sum: 0, mult: M.dbl }; g.stack = []; g.heat = 0; }
}
function crash(g) { SES.cat(); quake(9); freeze(3); word(pick(['ÇAT!', 'PAT!', 'KÜT!']), g.x, g.y - 50, 38, '#ffd23e'); feathers(g.x, g.y, 9); spill(g, 1); g.ko = 40; g.vx = g.face * 1.6; g.vy = -3.4; g.va = g.face * .1; g.sq = -.45; g.pvx = 0; }
/* touch it and it is yours */
function grab(g, bx, by) {
  const R = 17 * (g.big ? 2.1 : 1);
  for (const p of M.men) { const i = p.item; if (!i || p.dk > .7 || (p.nine && p.st !== 'kur')) continue; const K = KIND[i.k]; if (Math.abs(bx - i.x) < R + K.w * .36 && Math.abs(by - i.y) < R + K.h * .34) { p.item = null; p.just = 30; p.robbed++; const wigy = isWig(i.k); take(g, i); p.vsq = .16; SES.ciglik(p.nine ? .7 : .8 + p.i * .09); word(K.say, p.x, i.y - 46, p.nine || wigy ? 31 : 26, wigy ? '#ff9ad0' : '#fff', 56); setMan(p, 'bagir', p.nine ? 150 : 84); if (wigy) { sparks(p.x, i.y + 14, 10, '#fff'); if (g.p === 0) count('peruk'); } return; } }
  for (let n = M.items.length; n--;) { const i = M.items[n], K = KIND[i.k]; if (i.age < 9 || (i.not === g.p && i.age < 40)) continue; if (Math.abs(bx - i.x) < R + 6 + K.w * .4 && Math.abs(by - i.y) < R + 6 + K.h * .4) { M.items.splice(n, 1); if (i.k === 'dev') { g.big = 480; g.vsq = .3; SES.dev(); quake(10); freeze(6); ring(g.x, g.y, 130, '#ff8cf0'); word('DEV MARTI!', g.x, g.y - 70, 44, '#ff9af4', 70); continue; } if (i.not === 1 - g.p && i.not >= 0) { word('KAPTI!', i.x, i.y - 40, 34, '#7fe3ff'); if (g.p === 0) count('kap'); } else if (i.k === 'altin') word('ALTIN SİMİT!', i.x, i.y - 44, 34, '#ffd23e'); take(g, i); return; } }
}
function take(g, i) { if (g.stack.length > 6) return M.items.push(Object.assign(i, { vx: g.face * -2, vy: -5, age: 0, not: g.p })); i.ox = i.ov = 0; g.stack.push(i); const n = g.stack.length; SES.kap(n); freeze(2); g.vsq = -.07; g.belly = 0; ring(i.x, i.y, 34 + n * 4, KITCOL[g.kit]); if (n >= 4) word(['AÇGÖZLÜ!', 'YOK ARTIK!', 'OHAA!', 'DÜŞECEK!'][Math.min(n - 4, 3)], g.x, g.y - 60, 24 + n * 2, '#ffd23e'); if (g.p === 0) count('cal'); }
function spill(g, v) { for (const [n, i] of g.stack.entries()) { if (i.k === 'balon') { SES.pat(); bits(i.x, i.y, 8, ['#ff3b52', '#ff9aa6'], 7, .1, 7, 26); continue; } Object.assign(i, { vx: rnd(-1, 1) * v + (g.vx || 0) * .4, vy: rnd(-4, -6.4) - n * .5, va: rnd(-.12, .12), age: 0, not: g.p === undefined ? -1 : g.p, sea: 0, roll: i.k === 'altin' ? sgn(rnd(-1, 1)) * 2.7 : 0 }); M.items.push(i); } g.stack = []; g.heat = 0; }
function hitGull(g, vx, vy, say, col = '#ff9d3c') { if (g.ko || g.safe || M.over > 60) return false; const n = g.stack.length; g.vx = vx; g.vy = vy; g.va = (sgn(vx) || 1) * .24; g.ko = 58; g.gak = 60; spill(g, 2.4); feathers(g.x, g.y, 12); sparks(g.x, g.y, 10); freeze(n > 2 ? 8 : 5); quake(n > 2 ? 15 : 9); if (n > 3) slow(34, .4); g.vsq = -.2; word(say, g.x, g.y - 54, 44, col, 56); SES.gak(1.5); return true; }

/* two gulls meet: the one who dives or swoops into the other wins */
function meet() {
  const [a, b] = M.gulls; if (M.clash) M.clash--; const d = hyp(a.x - b.x, a.y - b.y); if (a.ko || b.ko || M.over || M.clash || d > 50 * (a.s + b.s) / 2) return; const A = attacking(a), B = attacking(b);
  if (!A && !B) { const u = (a.y - b.y || rnd(-1, 1)) > 0 ? 1 : -1; a.ey += u * .5; b.ey -= u * .5; return; } if (a.safe || b.safe) return;
  const f = (g, o, on) => (on ? 2.2 : 0) + g.sp * .5 + clamp((o.y - g.y) * .06, -2.4, 2.4) + g.pow + (g.big ? 20 : 0), q = f(a, b, A) - f(b, a, B), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; M.clash = 26; ring(mx, my, 90, '#fff');
  if (Math.abs(q) < .55) { SES.vur(); SES.kafa(); freeze(5); quake(9); sparks(mx, my, 14); word('TOS!', mx, my - 40, 44, '#ffd23e'); for (const [g, o] of [[a, b], [b, a]]) { const s = sgn(g.x - o.x); g.ex = s * 9; g.ey = (g.y > o.y ? 1 : -1) * 3; g.dir = s; g.a = -.3; g.vsq = -.2; const top = g.stack.pop(); if (top) { const keep = g.stack; g.stack = [top]; g.vx = s * 3; spill(g, 1.5); g.stack = keep; } } return; }
  const w = q > 0 ? a : b, l = q > 0 ? b : a, s = sgn(l.x - w.x || w.face), had = l.stack.length; let loot = null; if (had && w.stack.length < 9 && !['balon'].includes(l.stack[had - 1].k)) { loot = l.stack.pop(); } SES.vur(); if (!hitGull(l, s * (3.5 + w.sp * .45), w.y < l.y ? 1.5 : -5, pick(['GÜM!', 'TOK!', 'ÇAKTI!']))) return;
  w.sp *= .8; w.a = -.35; w.vsq = -.12; if (loot) { take(w, loot); word('ÇALDI!', w.x, w.y - 74, 30, '#7fe3ff'); } if (w.p === 0) { count('carp'); }
}

/* ---------- poop ---------- */
function poop(g, sick) {
  if (g.ko || M.over) return; if (g.belly && !sick) { if (g.belly < 80) { SES.pirt(); puff(g.x - g.face * 44, g.y + 10, 3, 'rgba(190,200,120,.6)', 1); } return; } if (!sick) g.belly = 92; g.vsq = .09; if (sick && M.t % 24 < 12) SES.pirt(); else SES.kaka(); M.poops.push({ p: g.p, x: g.x - g.face * 24, y: g.y + 18, vx: g.face * Math.cos(g.a) * g.sp * .55 + M.wind * .4, vy: 1.5, s: g.big ? 1.8 : 1 });
}
function poopStep() {
  for (let n = M.poops.length; n--;) {
    const o = M.poops[n]; o.vy += .3; o.x += o.vx; o.y += o.vy; let hit = false;
    for (const p of M.men) { if (p.dk > .5 || hit) continue; const h = p.k.head(); if (hyp(h.x - o.x, h.y - 8 - o.y) < h.r + 7 * o.s) { hit = true; if (p.goo < 30) { p.goo = 150; points(o.p, 5 * M.dbl); word('+' + 5 * M.dbl, o.x + 40, o.y - 34, 22, '#fff'); word(pick(['IYYY!', 'ŞLAP!', 'BÖĞK!', 'KAFAMA!']), p.x, h.y - 60, 34, '#d6e07a'); setMan(p, 'igren', 120); p.vsq = -.16; freeze(3); quake(5); SES.ciglik(.7); if (o.p === 0) { count('kaka'); } } } }
    const u = M.gulls[1 - o.p]; if (!hit && !u.ko && !u.safe && hyp(u.x - o.x, u.y - o.y) < 32 * u.s) { hit = true; u.blind = 85; u.vsq = -.2; word('GÖZÜME!', u.x, u.y - 50, 32, '#d6e07a'); points(o.p, 5 * M.dbl); freeze(4); if (o.p === 0) count('kaka'); }
    const q = nestAt(1 - o.p), w = M.owner[1 - o.p]; if (!hit && hyp(q.x - o.x, q.y - 50 - o.y) < 40) { hit = true; if (!w.goo) { w.goo = 170; w.j = 20; points(o.p, 5 * M.dbl); word('ŞLAP!', q.x, q.y - 90, 34, '#d6e07a'); freeze(3); if (o.p === 0) count('kaka'); } }
    if (hit) { SES.sap(); bits(o.x, o.y, 9, ['#fffdf4', '#e8e0c4', '#a9b85a'], 6, .3, 7, 26); } else if (o.y > RY + 4 + deck(o.x)) { hit = true; bits(o.x, RY, 4, ['#fffdf4', '#e8e0c4'], 3, .3, 6, 18); Snd.noise(.05, .08, 900); } if (hit) M.poops.splice(n, 1);
  }
}

/* ---------- the people ---------- */
function launch(p, vx, vy) { const i = p.item; if (!i) return; p.item = null; Object.assign(i, { vx, vy, va: rnd(-.14, .14), age: 0, not: -1 }); M.items.push(i); }
function near(p, up) { let best = null, bd = 1e9; for (const g of M.gulls) { const d = hyp(g.x - p.x, (g.y - 350) * .7); if (d < bd && (!up || !g.ko)) { bd = d; best = g; } } return [best, bd]; }
function manStep(p) {
  const k = p.k, r = M.rule; p.x = clamp(p.x0 + M.slide, 60, W - 60); const [g, gd] = near(p); if (p.t > 0) p.t--; if (p.goo) p.goo--; if (p.just) p.just--; if (p.jolt) p.jolt--; if (p.lump) p.lump--; p.vsq += -p.sq * .2; p.vsq *= .8; p.sq = clamp(p.sq + p.vsq, -.35, .35);
  let low = 0, h0 = [-22, 8], h1 = [51, 78], lean = Math.sin(M.t * .04 + p.phase) * .05 + (M.waveT >= 0 ? M.tilt * 2 : 0) + M.wind * .05, tilt = 0, shakeX = 0; const T = M.t + p.i * 17;
  if (g && Math.abs(g.x - p.x) > 34 && p.st !== 'vur' && p.st !== 'kur') k.dir = g.x > p.x ? 1 : -1; if (g && gd < 420) tilt = -clamp((300 - g.y) / 420, -.1, .42) * k.dir;
  if (p.item && KIND[p.item.k].top) h1 = [26, 6]; if (p.item && p.item.k === 'telefon') h1 = [52, 64]; if (p.item?.k === 'balon') h1 = [48, 66]; if (p.nine) h1 = p.item ? [46, 66] : [30, -2];
  if (p.st === 'bak') {
    if (!p.nine && g && !g.ko && !M.over) { // angry ones wind up a slap, shy ones duck. Speed beats both
      const ahead = (p.x - g.x) * g.face, close = ahead > -20 && ahead < 165 && g.y > 215 && g.a > -.5; p.seen = close || (hyp(g.x - p.x, g.y - 370) < 95) ? p.seen + 1 : 0;
      if (p.temper === 'mad' && p.seen > 5 && !p.goo) { p.seen = 0; setMan(p, 'vur', 36); if (Math.random() < .5) word('KIŞT!', p.x, 300, 20, '#ffb27a', 26); } else if (p.temper === 'shy' && p.seen > 15 && p.item) { p.seen = 0; setMan(p, 'egil', 58); word('İMDAT!', p.x, 330, 20, '#cfe8ff', 26); } else if (g.big && gd < 200 && p.temper !== 'mad') setMan(p, 'egil', 40);
    }
    if (p.nine && !M.over) { if (--p.throwT <= 0) { const t = M.gulls.filter((q) => !q.ko && !q.safe && q.x > 40 && q.x < W - 40).sort((a, b) => b.stack.length * 90 - a.stack.length * 90 + Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (t) { p.aim = t; setMan(p, 'kur', 46); SES.cikis(); } } }
    if (!p.item && !p.t) { if (p.robbed > 1 || p.bald || Math.random() < .45) setMan(p, 'git', 34); else { p.item = newItem(p.nine ? 'terlik' : pick(r.all || ['simit', 'cay', 'telefon', 'balik', 'sapka']), p.x, RY); p.vsq = .1; if (!M.idle) Snd.tone(300, 520, .08, 'sine', .06); } }
  } else if (p.st === 'vur') { // 40..18 wind up, 18..8 the slap
    if (p.t > 18) { h0 = [-34, 92]; lean = -.16 * k.dir; } else { h0 = [48, p.t > 8 ? 74 : 40]; lean = .22 * k.dir; if (p.t === 17) SES.at(); if (p.t > 8) for (const q of M.gulls) { const h = k.head(); if (!q.ko && !q.safe && !q.big && (q.x - p.x) * k.dir > -30 && hyp(q.x - h.x - k.dir * 26, q.y - h.y) < 64) { SES.tokat(); hitGull(q, k.dir * 7, -5.5, 'ŞLAK!'); p.t = 8; } } } if (!p.t) setMan(p, 'bak', 0);
  } else if (p.st === 'egil') { low = .92; h0 = [-20, 90]; h1 = [20, 90]; if (!p.t) setMan(p, 'bak', 0); }
  else if (p.st === 'kur') { // granny takes aim, clearly
    const t = p.aim; k.dir = t.x > p.x ? 1 : -1; h1 = [6, 98]; lean = -.13 * k.dir; if (p.t < 12) shakeX = rnd(-2, 2); if (!p.t) { setMan(p, 'bak', 24); p.throwT = rnd(120, 210) * (r.nine > 2 ? 1.25 : 1); if (p.item) { const i = p.item, F = hyp(t.x - i.x, t.y - i.y) / 10.5, tx = t.x + (t.ko ? 0 : t.face * Math.cos(t.a) * t.sp * F * .92), ty = t.y + Math.sin(t.a) * t.sp * F * .5; M.shoes.push({ x: i.x, y: i.y, vx: clamp((tx - i.x) / F, -11, 11), vy: (ty - i.y) / F - .05 * F, a: 0, va: k.dir * .38, by: p, t: 0 }); p.item = null; p.t = 60; SES.at(); word(pick(['AL SANA!', 'EDEPSİZ!', 'KIŞŞT!']), p.x, 290, 28, '#ff9ccb', 40); p.vsq = .12; } } }
  else if (p.st === 'igren') { const w = Math.sin(T * .5) * 7; h0 = [-42 + w, 90]; h1 = [50 - w, 92]; shakeX = Math.sin(T * .9) * 2; if (p.item && KIND[p.item.k].top) h1 = [50 - w, 88]; if (!p.t) setMan(p, 'bak', 0); }
  else if (p.st === 'sersem') { h0 = [-24, -4]; h1 = [28, -4]; lean = Math.sin(T * .14) * .22; if (!p.t) setMan(p, 'bak', p.item ? 0 : 50); }
  else if (p.st === 'bagir') { const w = Math.sin(T * .7) * 9; if (p.bald) { h0 = [-37 + w * .4, 104]; h1 = [40 + w * .4, 104]; } else { h0 = [-44, 82 + w]; h1 = [52, 82 - w]; } shakeX = Math.sin(T * 1.7) * 1.8; p.vsq += Math.sin(T * .6) * .012; if (!p.t) setMan(p, 'bak', p.bald ? 90 : rnd(40, 110)); }
  else if (p.st === 'git') { low = 1; if (!p.t && p.dk > .96) { reborn(p, p.next === undefined ? !!p.nine : p.next); SES.cikis(); return; } }
  if (M.over) { h0 = [-30, 88 + Math.sin(T * .4) * 9]; h1 = [36, 88 - Math.sin(T * .4) * 9]; low = 0; }
  if (p.jolt) low = -.14; if (p.t && p.st === 'bak' && p.dk > .9) low = 1; p.dk += (low - p.dk) * (low > p.dk ? .3 : .16);
  k.x = p.x + shakeX + (p.nine ? 22 * k.dir : 0); k.y = RY - 4 + p.dk * 178 + deck(p.x) + Math.sin(M.t * .06 + p.phase) * 1.6; k.a += (lean - k.a) * .25; k.ha += (tilt - k.ha) * .16; k.sq = p.sq; k.raise = 1; [h0, h1].forEach(([u, v], i) => { const H = k.hands[i], [tx, ty] = k.at(u, v); H.x += (tx - H.x) * .38; H.y += (ty - H.y) * .38; });
  const i = p.item; if (i) { const K = KIND[i.k]; if (K.top && !p.nine) { const h = k.head(), a = k.a + k.ha, up = k.st.h * k.s * k.headS * (isWig(i.k) ? (BALD[p.kim] ? .24 : .31) : .42); i.x = h.x + Math.sin(a) * up; i.y = h.y - Math.cos(a) * up * (1 + p.sq); i.a = a; } else { const H = k.hands[1]; i.x = H.x + k.dir * 5; i.y = H.y - (i.k === 'balon' ? 74 : i.k === 'cay' ? 20 : 15); i.a = i.k === 'balon' ? Math.sin(T * .05) * .14 : k.dir * (i.k === 'telefon' ? -.15 : 0) + k.a; } }
  // a gull that dives onto a head knocks the thing loose
  if (p.dk < .4 && !p.just) for (const q of M.gulls) if (!q.ko && !M.over && q.a > .3 && q.sp > 5) { const h = k.head(); if (hyp(q.x + q.face * 18 - h.x, q.y - h.y) < h.r + 15) { p.just = 50; p.lump = 220; SES.kafa(); freeze(4); quake(6); sparks(h.x, h.y - h.r, 9); word(pick(['BONK!', 'KAFAMA!', 'TONK!']), h.x, h.y - 58, 32, '#ffd23e'); p.sq = -.3; if (p.item) launch(p, q.face * rnd(.4, 1.6), -7.6); setMan(p, 'sersem', 80); q.a = -.85; q.sp = Math.max(5, q.sp * .8); q.vsq = -.2; q.y -= 6; } }
}

/* ---------- things in the air, slippers, paying ---------- */
function itemStep() {
  for (let n = M.items.length; n--;) {
    const i = M.items[n], K = KIND[i.k], fl = RY - K.h * .34 + deck(i.x); i.age++; if (i.hang) { i.y = i.hang + Math.sin(i.age * .05) * 26; i.x += Math.sin(i.age * .023) * 1.1; if (i.age % 7 === 0) sparks(i.x, i.y, 1, '#ff9af4', 3); continue; }
    if (i.blow) { i.x += i.vx; i.y += Math.sin(i.age * .07) * 2.2; i.a += .07 * sgn(i.vx); if (i.x < -80 || i.x > W + 80) M.items.splice(n, 1); continue; }
    i.vy += .24; if (i.vy > 6) i.vy = 6; i.vx = i.roll ? i.roll : i.vx * .99 + M.wind * .02; i.x += i.vx; i.y += i.vy; i.a += i.va;
    if (i.sea && i.vy > 0 && i.y > H + 20) { M.items.splice(n, 1); continue; } if (i.x < 26 || i.x > W - 26) { i.x = clamp(i.x, 26, W - 26); i.vx *= -.7; i.roll = -(i.roll || 0); }
    if (i.y > fl && !i.sea) { i.y = fl; i.vy = i.roll ? (i.vy > 3 ? -i.vy * .7 : -4.4) : Math.abs(i.vy) > 1.5 ? -i.vy * .4 : 0; i.vx = i.vx * .8 - deck(1) * 0 + (M.tilt ? M.tilt * 3 : 0); i.va = i.roll ? i.roll * .045 : i.va * .5; if (!i.roll && !i.va) i.a *= .8; if (i.roll) Snd.ball(.25); }
    if (i.age > 420 && !i.roll) { M.items.splice(n, 1); puff(i.x, i.y, 4); continue; }
    if (i.age > 24 && i.vy > 0 && !i.sea && !i.roll && i.k !== 'dev' && !M.over) for (const p of M.men) if (!p.item && !p.nine && p.dk < .3 && (p.st === 'bagir' || p.st === 'bak') && Math.abs(i.x - p.x) < 44 && i.y > 335 && i.y < RY - 20) { M.items.splice(n, 1); p.item = i; i.va = 0; setMan(p, 'bak', 0); p.vsq = -.12; Snd.grab(); word('TUTTUM!', p.x, 300, 22, '#7be495', 34); if (isWig(i.k)) p.bald = !!BALD[p.kim]; break; }
  }
}
function shoeStep() {
  for (let n = M.shoes.length; n--;) {
    const s = M.shoes[n]; s.t++; s.vy += .1; s.x += s.vx + M.wind * .3; s.y += s.vy; s.a += s.va; let hit = s.x < -40 || s.x > W + 40 || s.y > H;
    if (s.fin) { const g = s.fin; if (s.t > 10) { s.vx += clamp((g.x - s.x) * .03, -1.6, 1.6); s.vy += clamp((g.y - s.y) * .03, -1.6, 1.6); s.vx *= .94; s.vy *= .94; } if (s.t > 60) hit = true; if (hyp(g.x - s.x, g.y - s.y) < 40) { hit = true; SES.tokat(); g.ko = 40; g.vx = sgn(W / 2 - g.x) * rnd(0, 2.4) + rnd(-1, 1); g.vy = g.y < 170 ? 1 : -4; g.va = rnd(-.3, .3); g.vsq = -.25; feathers(g.x, g.y, 6); quake(8); if (M.over < 70) word(pick(['TOK!', 'ŞLAK!', 'PAT!', 'AH!']), g.x + rnd(-70, 70), g.y - 40, 34, '#ff9ccb', 30); } }
    else { for (const g of M.gulls) if (!hit && !g.ko && !g.safe && hyp(g.x - s.x, g.y - s.y) < 34 * g.s) { hit = true; SES.tokat(); if (g.big) { word('TIK.', g.x, g.y - 60, 24); } else hitGull(g, s.vx * .5, -3, 'TERLİK!', '#ff9ccb'); }
      if (!hit && s.t > 14 && s.vy > 0) for (const p of M.men) { if (p === s.by || p.dk > .4) continue; const h = p.k.head(); if (hyp(h.x - s.x, h.y - s.y) < h.r + 10) { hit = true; SES.tokat(); p.lump = 220; p.sq = -.28; word('BANA NE VURDUN!', h.x, h.y - 60, 22, '#ff9ccb'); if (p.item) launch(p, s.vx * .15, -7); setMan(p, 'sersem', 80); break; } } }
    if (hit) M.shoes.splice(n, 1);
  }
}
/* what the tower would bring right now, shown over the gull */
const worth = (g) => g.stack.reduce((v, i, n) => v + (10 * (n + 1) + (KIND[i.k].extra || 0) + (M.rule.hot ? 10 : 0)) * M.dbl, 0);
function payStep(g) {
  const q = g.pay; if (!q || q.t++ % 6) return; const o = M.owner[g.p], n = nestAt(g.p); if (q.i < q.items.length) { const i = q.items[q.i++], v = (10 * q.i + (KIND[i.k].extra || 0) + (M.rule.hot ? 10 : 0)) * q.mult; points(g.p, v); q.sum += v; SES.ode(q.i + (q.mult > 1 ? 3 : 0)); o.j = 26; M.fly.push({ i, x: i.x, y: i.y, t: 0, p: g.p }); return; }
  const c = q.items.length; g.pay = null; o.joy = 70; g.joy = 40; word('+' + q.sum, n.x, n.y - 96, 30 + Math.min(c, 6) * 6, '#ffd23e', 80); bits(n.x, n.y - 20, 6 + c * 5, ['#ffd23e', '#fff', KITCOL[g.kit]], 7 + c, .2, 8, 60); if (c >= 4) { SES.buyukOde(); quake(8 + c); slow(20, .5); word(c >= 6 ? 'EFSANE SOYGUN!' : 'BÜYÜK SOYGUN!', W / 2, 180, 46, '#ffd23e', 80); if (g.p === 0) count('kule'); } if (g.p === 0 && M.humans === 1) M.coins += Math.min(4, c);
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; M.t++; sayStep();
  if (!M.over) {
    if (M.part < 3 && M.t >= PARTS[M.part + 1]) startPart(M.part + 1); if (M.rule.step) M.rule.step(M); if (M.waveT < 0 && M.tilt) { M.tilt *= .93; M.slide *= .93; if (Math.abs(M.tilt) < .001 && Math.abs(M.slide) < .5) M.tilt = M.slide = 0; }
    if (!M.idle && M.t % (M.dbl > 1 ? 7 : 9) === 0) SES.ritim((M.t / (M.dbl > 1 ? 7 : 9)) | 0);
    if (M.t === LAST) { M.dbl = 2; Banner.show('SON 10 SANİYE!', 'Çift puan'); SES.kornaKisa(); } if (M.t > LAST && M.t < TIME && M.t % 60 === 0) SES.tik();
    if (M.t >= TIME && !M.gulls.some((g) => g.pay)) { if (M.sc[0] !== M.sc[1]) finish(); else if (!M.draw2) { M.draw2 = 1; Banner.show('BERABERE!', 'İlk puan kazanır'); } else if (M.t > TIME + 1500) points(M.gulls[0].stack.length > M.gulls[1].stack.length ? 0 : M.gulls[1].stack.length > M.gulls[0].stack.length ? 1 : Math.random() * 2 | 0, 5); }
  } else ending();
  for (const g of M.t & 1 ? M.gulls : [M.gulls[1], M.gulls[0]]) { gullStep(g, M.over ? { d: 0, hit: 0, up: 0 } : BTN[g.p]); payStep(g); } meet(); for (const p of M.men) manStep(p); itemStep(); shoeStep(); poopStep();
  for (const o of M.owner) { if (o.j) o.j--; if (o.goo) o.goo--; if (o.joy) o.joy--; } { const p = M.t % 8 ? -1 : M.t & 8 ? 1 : 0; if (p >= 0 && M.show[p] < M.sc[p]) M.show[p] += Math.max(5, Math.ceil((M.sc[p] - M.show[p]) / 15) * 5); }
  for (let n = M.fly.length; n--;) { const f = M.fly[n], q = nestAt(f.p); if (++f.t > 13) { M.loot[f.p].push(f.i.k); if (M.loot[f.p].length > 4) M.loot[f.p].shift(); puff(q.x, q.y - 10, 2); M.fly.splice(n, 1); } else { const k = f.t / 13; f.i.x = mix(f.x, q.x + (n % 3 - 1) * 16, k); f.i.y = mix(f.y, q.y - 8, k) - Math.sin(k * PI) * 46; f.i.a += .2; } }
}
function finish() {
  M.over = 1; const w = M.sc[0] > M.sc[1] ? 0 : 1, l = M.gulls[1 - w]; M.win = w; if (M.rule.off) M.rule.off(M); SES.dudukSon(); freeze(8); quake(10); if (!M.idle) Banner.show('BİTTİ!', ''); else Banner.t = 999; M.items = M.items.filter((i) => !i.hang); if (l.stack.length) spill(l, 3); l.ko = 0; l.safe = 0; l.a = 0; l.big = M.gulls[w].big = 0; M.poops.length = 0;
}
/* everybody throws a slipper at the loser, the winner sits on the loot */
function ending() {
  const g = M.gulls[M.win], l = M.gulls[1 - M.win], n = nestAt(M.win); M.over++; g.ko = 0; g.safe = 9; g.x += (n.x + (M.win ? -8 : 8) - g.x) * .09; g.y += (n.y - 62 - g.y) * .09; g.a *= .8; g.face = M.win ? -1 : 1; g.dir = g.face; M.owner[M.win].joy = 9;
  if (M.over < 40) { l.ko = 2; l.vx = (W / 2 - l.x) * .06; l.vy = (250 - l.y) * .07; l.spin *= .9; l.va = 0; } if (M.over > 26 && M.over < 100 && M.over % 9 === 0) { const p = M.men[(M.over / 9 | 0) % 6], h = p.k.hands[1], F = 24; M.shoes.push({ x: h.x, y: h.y, vx: (l.x - h.x) / F, vy: (l.y - h.y) / F - .05 * F, a: 0, va: .4, by: p, t: 0, fin: l }); SES.at(); if (!p.nine) p.vsq = .1; }
  if (M.over === 44) slow(50, .4); if (M.over === 60) { SES.sevinc(1.3); word(M.idle ? 'KAZANDI!' : KISI[M.teams[M.win].kim[0]].ad.toLocaleUpperCase('tr') + ' KAZANDI!', W / 2, 112, 50, '#ffd23e', 110); } if (M.over % 14 === 0) bits(n.x, n.y - 60, 9, ['#ffd23e', '#fff', KITCOL[g.kit], '#4cd964'], 9, .16, 9, 80);
  l.ko = Math.max(l.ko, 3); if (M.over > 40 && M.over < 118 && l.y > 250) l.vy = Math.min(l.vy, -2); if (M.over > 190) { if (M.idle) return Def.idle(); const [a, b] = M.sc, k = a / Math.max(1, b); if (M.humans === 1) M.coins = Math.min(24, M.coins + (a / 60 | 0)); pointsOver(M.sc, M.coins, k > 1.8 ? 3 : k > 1.3 ? 2 : 1); }
}

/* ---------- computer player: tries dives in its head and takes the best one ---------- */
const FUT = [], ghost = (g) => ({ x: g.x, y: g.y, sp: g.sp, a: g.a, face: g.face, dir: g.dir, cr: g.cr, tr: g.tr, ex: g.ex, ey: g.ey, stack: g.stack, s: g.s });
function plan(g, L) {
  FUT.length = 0; const n = g.stack.length, u = M.gulls[1 - g.p]; for (const p of M.men) if (p.item && !p.nine && p.dk < .35 && p.st !== 'git' && p.st !== 'egil') FUT.push({ x: p.item.x, y: p.item.y, vx: 0, vy: 0, r: 21, v: 10 * (n + 1) * (p.temper === 'mad' && !p.goo ? 1 - L * .25 : 1) * (p.goo ? 1.2 : 1), o: p });
  for (const i of M.items) if (i.not !== g.p) FUT.push({ x: i.x, y: i.y, vx: i.vx, vy: Math.abs(i.vy) > 1 ? i.vy : 0, r: 24, v: i.k === 'altin' ? 100 : i.k === 'dev' ? 45 : 9 * (n + 1), g: Math.abs(i.vy) > 1 ? .24 : 0 }); if (!u.ko && !u.safe && L > .25 && !M.rule.id.startsWith('ip')) FUT.push({ x: u.x, y: u.y, vx: u.face * u.sp * Math.cos(u.a), vy: Math.sin(u.a) * u.sp, r: 40, v: L * (4 + 14 * u.stack.length), u: 1 });
  let best = null, bv = 0; const s = ghost(g);
  for (let t = 1; t <= 62; t++) { fly(s, 1); if (s.y > RY - 24) break; if (t < 9 || t % 4) continue; const q = ghost(s); let v = 0, seen = 0; for (let k = 1; k < 30; k += 1) { fly(q, 0); if (q.y > RY - 28) { v = -1; break; } if (k % 2) continue; const [bx, by] = beak(q), T = t + k; for (let i = 0; i < FUT.length; i++) { if (seen & (1 << i)) continue; const f = FUT[i], fx = f.x + f.vx * T, fy = Math.min(RY - 14, f.y + f.vy * T + (f.g ? f.g * T * T / 2 : 0)); if (f.u ? hyp(q.x - fx, q.y - fy) < f.r : hyp(bx - fx, by - fy) < f.r) { seen |= 1 << i; v += f.v * (1 - T * .005); } } } if (v > bv) { bv = v; best = t; } }
  return best;
}
function think(g, L, was) {
  const q = (g.bot ||= { h: 0, w: 20 }); if (g.ko || M.over) { q.h = 0; q.w = 12 * (1 - L) + 4; return 0; } if (q.h > 0) { q.h--; return 1; } if (was) return 0; if (q.w > 0) { q.w--; return 0; }
  const n = nestAt(g.p), home = (n.x - g.x) * g.face, k = g.stack.length; if (k && home > 0 && home < 150 + k * 34 && L > .15) return 0; if (g.y > 250 && g.a < -.2 && L < .8) return 0;
  // a poop when somebody is right below
  if (!g.belly && Math.random() < (L < .1 ? .02 : .1) + L * .25) { const T = Math.sqrt(2 * (350 - g.y) / .3), px = g.x - g.face * 24 + g.face * Math.cos(g.a) * g.sp * .55 * T; if (M.men.some((p) => p.dk < .3 && p.goo < 30 && Math.abs(p.x - px) < 20 + (1 - L) * 26)) { q.h = 3; q.w = 12; return 1; } }
  const t = plan(g, L); if (!t) { q.w = 3 + (1 - L) * 12; return 0; } if (Math.random() > (L < .1 ? .1 : .2 + L * .8)) { q.w = rnd(10, 46); return 0; } const z = 1 - L, e = z * z * 16 + 1; q.h = Math.max(4, Math.round(t + rnd(-e, e * .8))); q.w = 5 + z * z * rnd(30, 170) * (L < .1 ? 3.4 : 1); return 1;
}
robot = (p, was) => (M ? think(M.gulls[p], M.idle ? .75 : M.level, was) : 0);

/* ---------- drawing ---------- */
/* sky, funnel, mast and the side of the ferry never move, so they are part of the backdrop. When the sea is rough the part near the rail is painted over without the ferry side */
const sky = (c) => { const i = IMG['a-vapur']; if (has('a-vapur')) { const k = Math.max(W / i.width, H / i.height); c.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); } else skyline(c); };
const behind = (c) => { sky(c); at0(c, funnelPic(), 12, 200); at0(c, mastPic(), W - 120, 200); }, seaPic = cache(() => stamp(W, H - RY + 60, (c) => { c.translate(0, 60 - RY); behind(c); })), scenery = () => background((c) => { behind(c); at0(c, wallPic(), -50, RY - 7); });
/* On whole pixels a picture is copied as it is, between pixels it has to be mixed, which takes four times as long. blit puts a ready picture on whole pixels, used for everything that is not turned. */
let TX = 0, TY = 0; const at0 = (c, p, x, y) => c.drawImage(p, x, y, p.w, p.h);
const blit = (c, p, x, y) => { c.setTransform(1, 0, 0, 1, Math.round(TX + x * scale), Math.round(TY + y * scale)); c.drawImage(p, 0, 0); c.setTransform(scale, 0, 0, scale, TX, TY); };
const shine = cache(() => stamp(130, 130, (c) => { const g = c.createRadialGradient(65, 65, 6, 65, 65, 65); g.addColorStop(0, 'rgba(255,240,150,.9)'); g.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 130, 130); }));
function drawItem(c, i) { const K = KIND[i.k]; if (i.age > 330 && !i.roll && !i.hang && M.items.includes(i) && i.age % 14 < 6) return; if (i.k === 'altin' || i.k === 'dev') { const z = 100 + Math.sin(M.t * .15) * 14; c.drawImage(shine(), i.x - z / 2, i.y - z / 2, z, z); } const P = K.p(); if (i.a < .07 && i.a > -.07) (c === cx ? blit : at0)(c, P, i.x - K.w / 2, i.y - K.h / 2); else put(c, P, i.x, i.y, i.a); }
/* Turned pictures are slow on a PC without a graphics card, so everybody is painted into a picture of their own, only as often as needed, and that picture ends at the rail. */
const railY = (p) => RY - 5 + deck(p.x);
function drawMan(c, p) {
  if (p.dk > .985) return; const big = p.k.headS > 1.3, w = big ? 270 : 184, h = big ? 310 : 210, now = p.sprNo !== sizeNo || p.sprItem !== p.item || p.sprKim !== p.kim || p.sprH !== h || (p.goo > 0) !== p.sprGoo, every = Math.abs(p.dk - p.sdk) > .012 || Math.abs(p.sq) > .05 ? 2 : p.st === 'vur' || p.st === 'kur' ? 3 : p.st !== 'bak' ? 4 : 9; let s = p.spr;
  if (!s || p.sprNo !== sizeNo || p.sprH !== h) s = p.spr = stamp(w, h, (b) => { b.imageSmoothingQuality = 'low'; });
  if (now || (M.t >= Math.min(p.due, p.sprT + every) && M.brush > (p.dk < p.sdk - .012 ? -1 : 0))) { M.brush--; p.sky = p.k.y; p.due = M.t + every; const b = s.getContext('2d'); p.sx = p.k.x;  p.sy = railY(p); p.sdk = p.dk; p.sprNo = sizeNo; p.sprItem = p.item; p.sprKim = p.kim; p.sprH = h; p.sprGoo = p.goo > 0; p.sprT = M.t; b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, s.width, s.height); b.setTransform(scale, 0, 0, scale, Math.round((w / 2 - p.sx) * scale), Math.round((h - p.sy) * scale)); paintMan(b, p); }
  { const low = Math.round((p.k.y - p.sky) * scale), hp = s.height; if (low <= 0) blit(c, s, p.k.x - w / 2, railY(p) - h); else if (low < hp) { c.setTransform(1, 0, 0, 1, Math.round(TX + (p.k.x - w / 2) * scale), Math.round(TY + (railY(p) - h) * scale)); c.drawImage(s, 0, 0, s.width, hp - low, 0, low, s.width, hp - low); c.setTransform(scale, 0, 0, scale, TX, TY); } } const k = p.k, H = k.head();
  if (p.nine) { if (p.st === 'kur') mark(c, k.x - 22 * k.dir, k.y - 184); return; }
  if (p.bald && !(p.item && KIND[p.item.k].top)) { const t = M.t % 70; if (t < 26) { const z = Math.sin(t / 26 * PI) * 15, x = H.x + 9 * k.dir, y = H.y - H.r * .86; poly(c, [x, y - z, x + z * .2, y - z * .2, x + z, y, x + z * .2, y + z * .2, x, y + z, x - z * .2, y + z * .2, x - z, y, x - z * .2, y - z * .2], '#fff'); } }
  if (p.st === 'bagir' || (p.st === 'egil' && p.dk < .9)) for (const d of [-1, 1]) { const t = (M.t * .06 + (d > 0 ? .5 : 0)) % 1; oval(c, H.x + d * (H.r * .7 + t * 22), H.y - 6 - Math.sin(t * PI) * 24, 4, 6.5 * (1 - t * .5), '#8fdcff'); }
  if (p.st === 'sersem') for (let n = 0; n < 3; n++) { const a = M.t * .13 + n * TAU / 3; star(c, H.x + Math.cos(a) * 38, H.y - H.r - 8 + Math.sin(a) * 8, 8); } if (p.st === 'vur' && p.t > 18) mark(c, H.x, H.y - H.r - 34);
}
function paintMan(c, p) {
  const k = p.k, q = k.pic(), s = k.s, i = p.item, top = i && KIND[i.k].top && !p.nine; if (i && i.k === 'balon') { c.strokeStyle = '#fff9'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(k.hands[1].x, k.hands[1].y); c.lineTo(i.x, i.y + 28); c.stroke(); }
  if (p.nine) { c.save(); c.translate(k.x, k.y); c.rotate(k.a); c.scale(k.dir * (1 - p.sq), 1 + p.sq); c.drawImage(ninePic(), -64 * 1.12 - 22, -140 * 1.12, 128 * 1.12, 150 * 1.12); c.restore(); const gx = k.x - 22 * k.dir; if (p.goo) goo(c, gx + 4 * k.dir, k.y - 124, 1.1, p.goo); k.arm(c, 1); const [sx, sy] = k.at(15, 38); oval(c, sx, sy, 17, 15, '#7d3bb0'); if (i) drawItem(c, i); return; }
  k.arm(c, 1); const [nx, ny] = k.neck(), hq = s * k.headS, hw = k.st.w * hq, hh = k.st.h * hq; c.save(); c.translate(k.x, k.y); c.rotate(k.a); c.scale(k.dir, 1); c.drawImage(q.shirt, -31 * s, -57 * s, 62 * s, 66 * s); c.restore();
  c.save(); c.translate(nx, ny); c.rotate(k.a + k.ha); c.scale(k.dir * (1 - k.sq), 1 + k.sq); if (p.bald) { const b = baldPic(p.kim, hq), up = TOPROOM * hq; c.drawImage(b, -hw / 2, -hh * .93 - up, hw, hh + up); } else c.drawImage(q.head, -hw / 2, -hh * .93, hw, hh); c.restore();
  const h = k.head(); if (top) { if (k.headS > 1) { c.save(); c.translate(i.x, i.y); c.rotate(i.a); c.scale(k.headS * .86, k.headS * .86); at0(c, KIND[i.k].p(), -KIND[i.k].w / 2, -KIND[i.k].h / 2); c.restore(); } else drawItem(c, i); }
  if (i && !top) drawItem(c, i); k.arm(c, 0);
  if (p.lump && !top) { gLump(c, h.x - k.dir * 8, h.y - h.r * .95); } if (p.goo) goo(c, h.x, h.y - h.r * .3, k.headS, p.goo);
}
const lumpPic = cache(() => stamp(26, 24, (c) => { gBall(c, 13, 14, 11.5, '#ff6a5a'); oval(c, 10, 9, 3.5, 2.5, 'rgba(255,255,255,.7)'); })), gLump = (c, x, y) => at0(c, lumpPic(), x - 13, y - 14);
const goo = (c, x, y, k, t) => { const z = 78 * k, d = Math.min(12, (170 - t) * .14); c.globalAlpha = Math.min(1, t / 20); c.drawImage(gooPic(), x - z / 2, y - z * .5 + d * .4, z, z * .88 + d); c.globalAlpha = 1; };
const markPic = cache(() => textStamp('!', 40, '#ff4a3a', '#fff')), mark = (c, x, y) => { const p = markPic(), k = 1 + Math.sin(M.t * .7) * .14; c.drawImage(p, x - p.w * k / 2, y - p.h * k / 2, p.w * k, p.h * k); };
const darks = {}, dark = (c) => (darks[c] ||= shade(c, -.32));
/* a gull from its parts: far wing, body, scarf, head, near wing */
const gullSpr = new Map(); let gullNo = -1;
/* one painted pose of a gull, kept */
function pose(look, kim, col, z, A, B, ko, dive, open, goo, left) {
  if (gullNo !== sizeNo || gullSpr.size > 500) { gullSpr.clear(); gullNo = sizeNo; } const key = look + kim + col + A + '|' + B + ko + dive + open + goo; let s = gullSpr.get(key);
  if (!s) gullSpr.set(key, s = stamp(196 * z, 196 * z, (b) => { b.imageSmoothingQuality = 'low'; b.scale(z, z); b.translate(98, 98); paintGull(b, { x: 0, y: 0, a: ko ? 0 : A / 6, spin: ko ? A / 16 * TAU : 0, ko: ko ? 9 : 0, face: 1, s: 1, sq: 0, flap: ko ? B * 2 : B * TAU / 5, sp: 5, kim, gak: open, blind: goo, dive2: dive ? B * 1.6 : 0 }, look, col); }));
  if (left) { let m = gullSpr.get(key + 'L'); if (!m) gullSpr.set(key + 'L', m = stamp(196 * z, 196 * z, (b) => { b.setTransform(-1, 0, 0, 1, s.width, 0); b.drawImage(s, 0, 0); })); return m; } return s;
}
/* painted before the start, so that nothing has to be painted for the first time in the middle of a dive */
function warmUp() {
  for (const g of M.gulls) for (const left of [false, true]) { for (let A = -5; A < 4; A++) for (let B = 0; B < 5; B++) pose(g.look, g.kim, KITCOL[g.kit], g.base, A, B, false, false, false, false, left); for (let A = 4; A < 8; A++) for (const B of [0, 1]) for (const open of [false, true]) pose(g.look, g.kim, KITCOL[g.kit], g.base, A, B, false, true, open, false, left); }
  for (const [s, z, k] of [['PERUĞUM!', 31, '#ff9ad0'], ['SİMİDİM!', 26, '#fff'], ['ÇAYIM!', 26, '#fff'], ['ŞAPKAM!', 26, '#fff'], ['TELEFONUM!', 26, '#fff'], ['BALIĞIM!', 26, '#fff'], ['IYYY!', 34, '#d6e07a'], ['ŞLAP!', 34, '#d6e07a'], ['BÖĞK!', 34, '#d6e07a'], ['KAFAMA!', 34, '#d6e07a'], ['BONK!', 32, '#ffd23e'], ['KAFAMA!', 32, '#ffd23e'], ['TONK!', 32, '#ffd23e'], ['TERLİK!', 44, '#ff9ccb'], ['+5', 22, '#fff']]) textStamp(s, z, k);
}
function drawGull(c, g, look = g.look, col = KITCOL[g.kit]) {
  if (g.safe && !M.over && g.safe % 10 < 4) return; if (g.big || g.s > 1.2) return paintGull(c, g, look, col);
  // pose in steps: angle, wing beat, beak. Knocked out ones only turn
  const ko = g.ko > 0, dive = !ko && g.a > .5, A = ko ? ((Math.round((g.spin + g.a * .8 * g.face) / TAU * 16) % 16) + 16) % 16 : Math.round(g.a * 6), B = ko ? g.ko >> 3 & 1 : dive ? M.t >> 2 & 1 : Math.round(g.flap / TAU * 5) % 5, open = ko || !!(g.gak || g.joy || (dive && !(g.stack && g.stack.length))), z = g.base || 1, sq = g.sq || 0, flat = Math.abs(g.face) > .97 && Math.abs(sq) < .03 && Math.abs((g.s || 1) - z) < .01, s = pose(look, g.kim, col, z, A, B, ko, dive, open, !!g.blind, !ko && g.face < 0);
  if (flat) return blit(c, s, g.x - 98 * z, g.y - 98 * z); const f = Math.max(.16, Math.abs(g.face)), q = (g.s || 1) / z, kx = 98 * z * q * f * (1 - sq), ky = 98 * z * q * (1 + sq); c.drawImage(s, g.x - kx, g.y - ky, kx * 2, ky * 2);
}
function paintGull(c, g, look, col) {
  const wv = g.x || g.y ? M.t * .3 : g.flap + (g.dive2 || 0); const P = gullPic(look, g.kim), face = Math.abs(g.face) < .16 ? .16 * (g.face < 0 ? -1 : 1) : g.face, dive = !g.ko && g.a > .5, up = g.ko ? Math.sin(g.flap * 1.4) * .9 : dive ? .02 + Math.sin(wv * 3) * .05 : Math.sin(g.flap) * .62 + .3, open = g.ko || g.gak || (dive && !g.stack?.length) || g.joy;
  c.save(); c.translate(g.x, g.y); if (g.ko && g.spin) c.rotate(g.spin); c.scale(face * (g.s || 1) * (1 - g.sq), (g.s || 1) * (1 + g.sq)); c.rotate(g.a * .86);
  c.save(); c.translate(24, -10); c.rotate(up * .85 + .12); at0(c, P.far(), -88, -24); c.restore(); at0(c, P.body(), -58, -30);
  if (col) { const w = Math.sin(wv) * 6, l = 40 + Math.min(24, (g.sp || 4) * 2.6); c.fillStyle = dark(col); c.beginPath(); c.moveTo(24, -14); c.quadraticCurveTo(4, -30 + w, 22 - l, -26 - w); c.lineTo(28 - l, -18 - w); c.lineTo(18 - l, -9 - w); c.quadraticCurveTo(4, -10 + w, 26, 2); c.fill(); }
  c.save(); c.translate(34, -10); c.rotate(g.ko ? Math.sin(wv * 2) * .4 : -g.a * .3 + (dive ? .1 : Math.sin(g.flap) * .05)); at0(c, open ? P.open() : P.shut(), -26, -62); if (g.blind) c.drawImage(gooPic(), -20, -44, 52, 48); if (g.ko) for (const x of [0, 17]) { c.strokeStyle = '#141017'; c.lineWidth = 3.5; c.lineCap = 'round'; oval(c, x + 1, -28, 9, 10, '#fff'); c.beginPath(); c.moveTo(x - 4, -33); c.lineTo(x + 6, -23); c.moveTo(x + 6, -33); c.lineTo(x - 4, -23); c.stroke(); } c.restore();
  if (col) { c.save(); c.translate(30, -7); c.rotate(.28); c.fillStyle = col; c.beginPath(); c.roundRect(-12, -18, 24, 39, 11); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.roundRect(-6, -14, 6, 30, 3); c.fill(); c.restore(); }
  c.save(); c.translate(20, -10); c.rotate(up); at0(c, P.wing(), -90, -24); c.restore(); c.restore();
}
function drawOwner(c, p) {
  const t = M.teams[p], o = M.owner[p], n = nestAt(p), s = KISI[t.kim[0]], q = 1.25, hw = s.w * q, hh = s.h * q, key = 'own' + p; if (!M[key]) M[key] = p ? cache(() => { const h = headPic(t.kim[0], hh)(); return stamp(h.w, h.h, (b) => { b.setTransform(-1, 0, 0, 1, h.width, 0); b.drawImage(h, 0, 0); }); }) : headPic(t.kim[0], hh); const j = o.joy ? Math.abs(Math.sin(M.t * .3)) * 16 : o.j ? Math.sin(o.j * .5) * 6 : 0, sq = o.joy ? Math.sin(M.t * .6) * .08 : Math.sin(M.t * .05 + p) * .02, sad = M.over && M.win !== p;
  if (!o.joy && !o.j && !sad) blit(c, M[key](), n.x - hw / 2, n.y - 48 - hh / 2); else if (!o.joy && !sad) blit(c, M[key](), n.x - hw / 2, n.y - 48 - j - hh / 2); else put(c, M[key](), n.x, n.y - 48 - j + (sad ? 10 : 0), (o.joy ? Math.sin(M.t * .3) * .12 : 0) + (sad ? .2 : 0), 1 - sq, 1 + sq); if (o.goo) goo(c, n.x, n.y - 58 - j, 1.1, o.goo); if (sad) for (const d of [-1, 1]) { const k = (M.t * .04 + d * .25 + 1) % 1; oval(c, n.x + d * (13 + k * 10), n.y - 48 + k * 34, 4.5, 7, '#8fdcff'); }
  M.loot[p].forEach((k, i) => { const K = KIND[k], P = K.p(), z = Math.min(1, 40 / K.w); c.drawImage(P, n.x - 36 + i * 24 - K.w * z / 2, n.y - 7 - (i % 2) * 5 - K.h * z / 2, K.w * z, K.h * z); }); blit(c, nestPic(), n.x - NESTW / 2, n.y - 26);
}
const clockPics = {}, clock = (s, hot) => (clockPics[s + (hot ? 'h' : '')] ||= cache(() => stamp(74, 40, (c) => { c.fillStyle = hot ? '#d8281a' : 'rgba(18,9,5,.82)'; c.beginPath(); c.roundRect(2, 2, 70, 34, 13); c.fill(); text(c, s, 37, 20, 23, '#fff', 'center', null); })));
/* over an empty gull a coloured arrow, under a loaded one what the tower is worth */
const tagPics = {}, tag = (kit, s, below) => (tagPics[kit + s + !!below] ||= cache(() => stamp(80, 40, (c) => { const col = KITCOL[kit]; if (!s) { poly(c, [23, 14, 57, 14, 40, 39], '#fff'); poly(c, [27, 16, 53, 16, 40, 35], col); return; } c.fillStyle = '#fff'; c.beginPath(); c.roundRect(10, below ? 9 : 1, 60, 29, 11); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(12, below ? 11 : 3, 56, 25, 9); c.fill(); poly(c, below ? [33, 11, 47, 11, 40, 2] : [33, 27, 47, 27, 40, 38], col); text(c, s, 40, below ? 24 : 16, 18, '#fff', 'center', null); })));
const BEAM = 182, nightPic = cache(() => stamp(BEAM * 2, BEAM * 2, (c) => { const g = c.createRadialGradient(BEAM, BEAM, 74, BEAM, BEAM, BEAM - 3); g.addColorStop(0, 'rgba(8,5,16,0)'); g.addColorStop(1, 'rgb(8,5,16)'); c.fillStyle = g; c.fillRect(0, 0, BEAM * 2, BEAM * 2); }));
function draw(c) {
  if (!M || !M.men.length) return; { const m = c.getTransform(); TX = m.e; TY = m.f; } const r = M.rule, tilt = M.tilt; if (tilt) blit(c, seaPic(), 0, RY - 60); const beam = r.dark && !M.over ? lamp() : 0; for (const p of [0, 1]) if (!beam || Math.abs(beam - nestAt(p).x) < BEAM + 50) drawOwner(c, p);
  M.brush = 1; for (let n = 0; n < 6; n++) { const p = M.men[(n + M.t) % 6]; if (!beam || Math.abs(p.x - beam) < 260) drawMan(c, p); } const d = M.dog; if (d) { c.save(); c.beginPath(); c.rect(-40, 0, W + 80, RY - 5); c.clip(); c.translate(d.x, RY + 34 - d.y + deck(d.x)); c.rotate(clamp(-d.vy * .03, -.4, .4) * d.dir * (d.st === 'hop' ? 1 : 0)); c.scale(d.dir * (d.st === 'cok' ? 1.12 : 1), d.st === 'cok' ? .84 : 1); at0(c, dogPic(), -56, -116); c.restore(); }
  if (tilt) { c.save(); c.translate(W / 2, RY); c.rotate(tilt); at0(c, wallPic(), -530, -7); c.restore(); } blit(c, wavePic(), -((M.t * 1.6) % 60) - 30, H - 26 + Math.sin(M.t * .05) * 2);
  if (r.dark && !M.over) night(c); if (r.draw && !M.over) r.draw(M, c); for (const i of M.items) drawItem(c, i); for (const o of M.poops) put(c, poopPic(), o.x, o.y, -o.vx * .05, o.s);
  if (M.crow) { drawGull(c, M.crow, 'karga', null); for (const i of M.crow.stack) drawItem(c, i); } const [a, b] = M.gulls; for (const g of a.ko ? [b, a] : [a, b]) { drawGull(c, g); for (const i of g.stack) drawItem(c, i); if (g.pay) for (const i of g.pay.items.slice(g.pay.i)) drawItem(c, i); }
  for (const f of M.fly) put(c, KIND[f.i.k].p(), f.i.x, f.i.y, f.i.a, 1 - f.t / 30); for (const s of M.shoes) put(c, KIND.terlik.p(), s.x, s.y, s.a, 1.05);
  if (!M.idle && !M.over) for (const g of M.gulls) if (!g.ko) { const n = g.stack.length, tall = n > 1; blit(c, tag(g.kit, tall ? String(worth(g)) : M.humans === 1 && !g.p && M.t < 420 ? 'SEN' : '', tall)(), g.x - 40, tall ? g.y + 40 * g.s : (n ? Math.min(g.y - 50, g.stack[0].y - 26) : g.y - 50 * g.s) - 40 + Math.sin(M.t * .12) * 3); }
  drawFx(c); drawSay(c); if (M.idle) return; { const ex = Math.round(TX + 290 * scale) - 290 * scale, ey = Math.round(TY + 2 * scale) - 2 * scale; c.setTransform(scale, 0, 0, scale, ex, ey); Bar.draw(c, M.teams, M.show); c.setTransform(scale, 0, 0, scale, TX, TY); } if (!M.over) { const s = Math.max(0, Math.ceil((TIME - M.t) / 60)), hot = M.t > LAST, P = clock(M.draw2 ? 'GOL!' : s, hot)(), k = hot ? 1.1 + (M.t % 60 < 10 ? .2 : 0) : 1; if (k === 1) blit(c, P, W / 2 - 37, 64); else c.drawImage(P, W / 2 - 37 * k, 64, 74 * k, 40 * k); } Banner.draw(c, 178);
}
const lamp = () => W / 2 + Math.sin(M.t * .021) * 350;
/* power cut: the lighthouse sweeps over the deck, in the dark only eyes shine */
function night(c) {
  const x = lamp(), y = 330, R = BEAM; c.fillStyle = '#080510'; c.fillRect(-30, -30, W + 60, y - R + 31); c.fillRect(-30, y + R - 1, W + 60, H); c.fillRect(-30, y - R, x - R + 31, R * 2); c.fillRect(x + R - 1, y - R, W + 60, R * 2); blit(c, nightPic(), x - R, y - R);
  for (const p of M.men) { if (p.dk > .5) continue; const h = p.k.head(); if (Math.abs(h.x - x) < R * .6) continue; const shut = (M.t + p.i * 40) % 160 < 7; for (const e of [1, 20]) { const ex = h.x + p.k.dir * e; oval(c, ex, h.y - 4, 8, shut ? 1 : 10, '#fff'); if (!shut) oval(c, ex + p.k.dir * 2.5, h.y - 5, 3.6, 4.6, '#111'); } if (p.item) { c.globalAlpha = .34; drawItem(c, p.item); c.globalAlpha = 1; } }
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu ---------- */
const looks = Object.fromEntries(Object.entries(LOOK).filter(([k]) => k !== 'karga').map(([k, v]) => [k, [v.ad, v.price]]));
const gullIcon = (k) => iconOf(stamp(110, 74, (c) => { const P = gullPic(k, Common.me[0]); c.translate(4, 8); c.scale(.82, .82); at0(c, P.body(), 0, 18); c.save(); c.translate(92, 38); at0(c, P.shut(), -26, -62); c.restore(); c.save(); c.translate(78, 38); c.rotate(.25); at0(c, P.wing(), -90, -24); c.restore(); }));
const R = (kim, kit, look, level, note, rule) => ({ kim: [kim, 'samet'], kit, look, place: null, level, note, rule });
function boot() {
  fit(); scenery(); const team = V.kadro; V.kadro = () => team().replace('Zıplama', 'Dönüş').replace('Takımını seç', 'Oyuncunu seç').replace('Takımları seç', 'Oyuncuları seç'); Menu({
    id: 'marti-baskini', title: 'Martı Baskını', logo: 'Martı<em>Baskını</em>', team: 1, noKits: true, balls: looks, ballsName: 'Martılar', icon: gullIcon, act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Basılı tut: dal. Bırak: yüksel. Tek dokun: kaka at. Çaldıklarını yuvana götür!',
    daily: [['cal', 40, '40 şey çal'], ['kaka', 10, '10 kez tam isabet kaka at'], ['peruk', 5, '5 peruk çal'], ['carp', 4, 'Rakip martıya 4 kez çarp'], ['kule', 3, 'Yuvana 3 kez 4 şey birden götür'], ['kap', 3, 'Rakibin düşürdüğü 3 şeyi kap']],
    stats: [['cal', 'Çalınan'], ['peruk', 'Peruk'], ['kaka', 'İsabetli kaka'], ['carp', 'Çarpma'], ['kule', 'Büyük soygun']],
    rivals: [R('tosun', 'kirmizi', 'tavuk', .05, 'Uçmayı yeni öğrendi'), R('panik', 'mavi', 'civciv', .15, 'Hep telaşlı', 'balik'), R('bilgin', 'yesil', 'guvercin', .25, 'Kılık değiştirir', 'peruk'), R('koca', 'mor', 'tavuk', .34, 'Çarparsa uçarsın', 'nineler'), R('kirpi', 'pembe', 'klasik', .43, 'Tiz çığlık atar', 'balon'), R('tarik', 'mavi', 'havali', .52, 'Çok hızlı', 'turbo'), R('kaleci', 'yesil', 'korsan', .6, 'Her şeyi kapar', 'korna'), R('pilot', 'kirmizi', 'havali', .68, 'Göklerin hâkimi', 'firtina'), R('limon', 'yesil', 'civciv', .76, 'Ekşi yüzlü', 'cay'), R('portakal', 'siyah', 'insan', .84, 'Yarısı portakal', 'altin'), R('yilan', 'turkuaz', 'korsan', .92, 'Sinsi saldırır', 'ip'), R('tahta', 'altin', 'altin', 1, 'Son patron', 'dev')],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; if (screenNow !== 'oyun') newMatch({ humans: 0, level: .75, rule0: pick(['peruk', 'nineler', 'kafa', 'normal']), teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); },
    start(o) { humans = DEMO ? 0 : o.humans; o.rule0 = o.rule; if (o.mode === 'turnuva') o.look = Def.rivals[next.i].look; newMatch(o, false); }
  });
}
load(PICS.concat(Object.keys(KISI).map((k) => 'o-' + k), KITNAMES.map((k) => 'f-' + k))).then(boot);
