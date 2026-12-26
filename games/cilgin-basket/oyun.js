/* Çılgın Basket. Two wobbly players a side, one button: press to jump, let go to shoot.
   Let go at the top of the jump for a perfect shot, get close for a dunk, land on heads for fun. */
const FL = 492, GOAL = 5, BALLS = { basket: ['Klasik', 0], buz: ['Buz', 30], mor: ['Mor', 30], futbol: ['Futbol', 50], karpuz: ['Karpuz', 70], limon: ['Limon', 70], portakal: ['Portakal', 90], altin: ['Altın', 150] };
const ORDER = ['basket', 'futbol', 'karpuz', 'altin', 'buz', 'mor', 'bomba', 'portakal', 'limon'], ballX = (k) => ORDER.indexOf(k) * 86, PLACES = ['salon', 'cati', 'stadyum'], TEAM = ['#ff8a2b', '#2cc3cf'], KITCOL = { turuncu: '#ff7a2b', turkuaz: '#25b5bd', mavi: '#2f78e0', kirmizi: '#e02a2a', yesil: '#2fa04f', pembe: '#f06bb0', mor: '#8a4fd6', siyah: '#4a4d5c', altin: '#f0b52a' };
let M = null;

/* ---------- match and rounds ---------- */
function newMatch(o, idle) {
  M = { ...o, idle, sc: [0, 0], coins: 0, men: [], balls: [], hoops: [], drops: [], t: 0, wait: 0, over: 0, round: 0, streak: [0, 0], place: o.place || pick(PLACES), bag: [], banner: null, world: {} };
  load(['a-' + M.place, 'toplar', 'pota']).then(() => { background((c) => { const i = IMG['a-' + M.place]; if (i && i.width) c.drawImage(i, 0, 0, W, H); }); });
  M.look = o.teams.map((t) => t.kim); M.board = null; FX.length = WORDS.length = 0; newRound(true); if (!idle) { Snd.whistle(); Snd.hall(true); }
}
function newRound(first) {
  if (!M.bag.length) M.bag = RULES.slice(1).sort(() => Math.random() - .5);
  const r = M.rule = first ? (RULES.find((q) => q.id === M.rule0) || RULES[0]) : M.bag.pop(); M.round++; M.t = 0; M.wait = 0; M.wind = 0; M.drops = []; M.slowed = 0;
  M.world = { g: r.g || .4, floor: FL, ice: r.ice, jump: r.jump || 9.3, jet: r.jet, wait: 0 };
  M.hoops = [1, -1].map((q) => ({ x: q > 0 ? 84 : W - 84, x0: q > 0 ? 84 : W - 84, y: r.hoop || 226, s: q, net: 0, bend: 0, k: 1 })); M.big = false;
  const old = M.men, xs = [[200, 370], [760, 590]]; M.men = [];
  M.teams.forEach((t, k) => t.kim.forEach((kim, i) => { const s = .85 * (r.size ? r.size[i] / .85 : 1) * (r.size ? .98 : 1) * (M.boss && k ? 1.12 : 1), p = new Kukla({ team: k, kim, kit: t.kit, s, headS: r.head || 1, armS: r.arm || 1, x: xs[k][i], y: -70 - i * 60 - k * 25, dir: k ? -1 : 1, slot: i }); if (old.length && old[k * 2 + i] && old[k * 2 + i].kim === kim && old[k * 2 + i].s === s && p.headS === old[k * 2 + i].headS) p.pic = old[k * 2 + i].pic; p.pic(); M.men.push(p); }));
  M.balls = Array.from({ length: r.balls || 1 }, (_, i) => ({ x: W / 2 + (r.balls > 1 ? i * 140 - 70 : 0), y: -120, vx: 0, vy: 0, r: r.r || 19, a: 0, va: .05, own: null, cd: 0, by: null, shot: 0, trail: [], skin: r.skin || (M.idle ? 'basket' : Mine.ball) || 'basket' }));
  if (r.on) r.on(M); M.banner = r.alt || !first ? { a: textStamp(r.ad, 56, '#fff', '#7a2c06'), b: r.alt ? textStamp(r.alt, 24, '#ffd23e') : null, t: 0 } : { a: textStamp('Başla!', 64, '#fff', '#7a2c06'), b: null, t: 0 };
}
const dropBall = (b) => { if (b.own) { b.own.hold = null; b.own = null; } b.cd = 14; b.trail.length = 0; };
const hoopOf = (team) => M.hoops[1 - team];

function score(M, team, n, b, say) {
  if (M.wait || M.over) return; M.sc[team] += n; M.streak[team]++; M.streak[1 - team] = 0; M.wait = 105; M.world.wait = 1; dropBall(b); M.board = null;
  Snd.cheer(M.sc[team] >= GOAL ? 1.4 : 1); word(say, b.x, clamp(b.y - 60, 90, 300), 46, '#ffd23e', 75); if (n > 1) word('+' + n, b.x, clamp(b.y, 140, 340), 38, '#fff', 75);
  bits(b.x, b.y, 46, [KITCOL[M.teams[team].kit], '#ffd23e', '#fff', '#ff5d8f', '#4cd964'], 11, .17, 9, 95); quake(9); for (const p of M.men) p.joy = p.team === team && !p.ko ? 1 : 0;
  if (M.streak[team] === 2) { word('ALEV ALDINIZ!', W / 2, 160, 34, '#ff9d3c', 90); }
  if (M.sc[team] >= GOAL) { M.over = 1; M.wait = 190; slow(70, .3); if (!M.idle) Snd.buzzer(); for (const p of M.men) if (p.team !== team) setTimeout(() => p.knock(rnd(-3, 3), -5, 200), rnd(200, 700)); }
  if (team === 0 && M.humans === 1) M.coins += n;
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return;
  const w = M.world, r = M.rule; M.t++; if (M.banner && ++M.banner.t > 100) M.banner = null; if (r.step) r.step(M);
  if (!M.idle && !M.over && M.t % 9 === 0) Snd.drum((M.t / 9) | 0);
  // nobody scores for a while: the hoops grow
  if (M.t === 1080 && !M.wait) { M.big = true; word('POTALAR BÜYÜYOR!', W / 2, 170, 34, '#7be495', 90); Snd.boing(); }
  if (M.big) for (const h of M.hoops) if (h.k < 1.9) { h.k += .02; h.x = h.x0 + h.s * 29 * (h.k - 1); }
  autopilot(); for (const p of M.men) { const b = BTN[p.team]; if (p.dunk) dunkStep(p); p.step(M.over ? { d: 0, hit: 0, up: 0 } : b, w); if (p.hold && b.up && !M.wait && !p.dunk) release(p); else if (p.hold && !p.ground && !p.dunk && !p.ko) tryDunk(p); if (r.tramp) tramp(p); if (r.bouncy && p.ground && p.crv > 5 && !p.ko) { p.vy = -p.crv * 1.05; p.ground = false; p.y -= 3; Snd.boing(); } }
  bodies(); for (const b of M.balls) if (!b.gone) ballStep(b); fruit();
  if (M.wait && --M.wait === 0) { if (M.over) { if (M.idle) return Def.idle(); Snd.hall(false); return matchOver(M.sc, M.coins); } newRound(); }
}
function tramp(p) { if (Math.abs(p.x - W / 2) < 66 && p.ground && !p.ko && p.crv > 1) { p.vy = -14.5; p.ground = false; p.y -= 6; p.va += rnd(-.06, .06); M.tr = 9; Snd.boing(); puff(p.x, FL - 12, 5, 'rgba(120,230,240,.6)'); } }

/* The players walk by themselves, so one button is enough. */
function autopilot() {
  for (const p of M.men) {
    if (p.ko || p.rise) { p.want = 0; continue; } const mate = M.men.find((q) => q !== p && q.team === p.team), b = M.balls.reduce((m, q) => (Math.abs(q.x - p.x) < Math.abs(m.x - p.x) && !q.gone ? q : m), M.balls[0]), own = b.own, goal = hoopOf(p.team), home = M.hoops[p.team], near = !mate || mate.ko || Math.abs(p.x - b.x) <= Math.abs(mate.x - b.x); let tx;
    if (own === p) tx = goal.x - (p.team ? -1 : 1) * 40; else if (own && own.team === p.team) tx = own.x + (goal.x > own.x ? 1 : -1) * (p.slot ? 170 : -150); else if (own) tx = near ? own.x + (home.x > own.x ? 34 : -34) : home.x + (home.x < W / 2 ? 120 : -120); else tx = near || M.rule.nohands ? b.x + (M.rule.nohands ? (p.team ? 26 : -26) : 0) : mix(b.x, home.x, .45);
    const d = clamp(tx, 60, W - 60) - p.x; p.want = Math.abs(d) < 10 ? 0 : clamp(d / 60, -1, 1); const look = own === p ? goal.x : b.x; if (Math.abs(look - p.x) > 14 && !p.dunk) p.dir = look > p.x ? 1 : -1; if (M.over || M.wait) p.want *= .3;
  }
}

function release(p) {
  const b = p.hold, h = hoopOf(p.team), g = M.world.g * .8, d = Math.abs(h.x - b.x), q = p.ground ? 1.2 : Math.abs(p.vy + .4) / 6, best = ripe(p), T = (36 + d * .05 + Math.max(0, b.y - h.y) * .07) * Math.sqrt(.32 / g), err = best ? 0 : (.22 + q * 1 + d * .0011) * rnd(-1, 1);
  dropBall(b); b.vx = (h.x - b.x) / T - ((M.wind || 0) * T) / 2 + err; b.vy = (h.y - 6 - b.y) / T - .5 * g * T + err * .5; b.va = -.16 * p.dir; b.by = p; b.shot = 70; b.sure = best ? h : null; b.far = (p.team ? p.x > W / 2 + 40 : p.x < W / 2 - 40) ? 2 : 1; b.fire = M.streak[p.team] >= 2; b.top = b.y; p.raise = 1; Snd.throw(); if (best) { word('TAM ZAMANI!', p.x, p.y - 130 * p.s, 22, '#7be495'); ring(b.x, b.y, 46, '#7be495'); if (p.team === 0) count('perfect'); }
}
/* the green moment: let go near the top of the jump. From far away it is much shorter. */
const ripe = (p) => !p.ground && !p.ko && !p.dunk && Math.abs(p.vy + .4) < clamp(1.75 - Math.abs(hoopOf(p.team).x - p.x) / 380, .4, 1.4);

function tryDunk(p) { const h = hoopOf(p.team), dx = h.x - p.x; if (Math.abs(dx) < 128 && Math.sign(dx) === p.dir && p.hold.y < h.y + 40 && p.vy < 4 && !M.wait) { p.dunk = 1; p.x0 = p.x; p.y0 = p.y; Snd.throw(); slow(26, .42); } }
function dunkStep(p) {
  const h = hoopOf(p.team), b = p.hold, side = h.s; p.dunk++;
  if (p.dunk < 17 && b) { const k = p.dunk / 16, gx = h.x + side * 30, gy = h.y + 84 * p.s; p.x = mix(p.x0, gx, k); p.y = mix(p.y0, gy, k) - Math.sin(k * PI) * 46; p.a = -.35 * p.dir * k; p.vx = p.vy = 0; if (M.streak[p.team] >= 2) flame(b.x, b.y, 14);
    for (const q of M.men) if (q.team !== p.team && !q.ko && !q.ground && q.raise > .7 && q.hands.some((n) => hyp(n.x - b.x, n.y - b.y) < b.r + 15)) { dropBall(b); b.vx = -p.dir * 9; b.vy = -5; p.knock(-p.dir * 6, -2, 80); word('BLOK!', b.x, b.y - 30, 42, '#7fe3ff', 60); Snd.punch(); freeze(7); quake(10); sparks(b.x, b.y, 14); if (q.team === 0) { count('block'); M.coins += 2; } return; } }
  else if (b) { h.net = 30; h.bend = 1; Snd.slam(); freeze(6); quake(16); ring(h.x, h.y, 120, '#ffd23e'); sparks(h.x, h.y, 18); dropBall(b); b.x = h.x; b.y = h.y + 30; b.vx = 0; b.vy = 10; if (p.team === 0) { count('dunk'); M.coins += 2; } for (const q of M.men) if (q.team !== p.team && hyp(q.x - p.x, q.y - p.y) < 90) q.knock(side * 7, -4, 80); score(M, p.team, M.rule.worth || 1, b, 'SMAÇ!'); }
  if (p.dunk >= 17) { p.x = h.x + side * 30 + Math.sin(p.dunk * .13) * 9; p.y = h.y + 84 * p.s; p.a = Math.sin(p.dunk * .13) * .22; p.vx = p.vy = 0; if (p.dunk > 62) { p.dunk = 0; p.vx = side * 3; p.vy = 1; h.bend = 0; } }
}

/* ---------- players against players ---------- */
function bodies() {
  const m = M.men; for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) {
    const a = m[i], b = m[j]; if (a.dunk || b.dunk || (a.ko && b.ko)) continue; const dx = b.x - a.x, dy = b.y - a.y, foe = a.team !== b.team;
    // landing on somebody's head
    for (const [t, u] of [[a, b], [b, a]]) if (foe && !t.ground && t.vy > 3.5 && !u.ko && !t.ko) { const h = u.head(), fy = t.y + LEG * t.s; if (Math.abs(t.x - h.x) < h.r + 12 && fy > h.y - h.r && fy < h.y + 8) { u.knock(0, 1, 70); u.sq = -.28; t.vy = -8.5; t.air = 0; Snd.bonk(); freeze(3); sparks(h.x, h.y - h.r, 9); word(pick(['EZDİ!', 'BOINK!', 'TEPEDEN!']), h.x, h.y - 50, 30, '#ffd23e'); if (u.hold) { const k = u.hold; dropBall(k); k.vy = -6; k.vx = rnd(-3, 3); } if (t.team === 0) count('stomp'); } }
    const R = 30 * (a.s + b.s) * .62; if (Math.abs(dx) < R && Math.abs(dy) < 80 && !a.ko && !b.ko) {
      const n = dx < 0 ? -1 : 1, p = (R - Math.abs(dx)) * .16, rel = (a.vx - b.vx) * n; a.x -= n * p; b.x += n * p;
      if (foe && rel > 4.6 && !M.wait) { const A = Math.abs(a.vx) * a.mass, B = Math.abs(b.vx) * b.mass, lose = A > B ? b : a, win = lose === a ? b : a, d = lose === b ? n : -n; lose.knock(d * (4 + rel * .8), -5, 80); win.vx *= .3; Snd.punch(); freeze(4); quake(8); sparks((a.x + b.x) / 2, (a.y + b.y) / 2 - 20, 12); word(pick(['GÜM!', 'ÇAT!', 'UÇTU!']), lose.x, lose.y - 110 * lose.s, 32, '#ff9d3c'); if (lose.hold) { const k = lose.hold; dropBall(k); k.vy = -7; k.vx = d * 3; } if (win.team === 0) { count('ko'); M.coins++; } }
    }
  }
}

/* ---------- ball ---------- */
function ballStep(b) {
  const w = M.world, r = M.rule, py = b.y; if (b.cd) b.cd--; if (b.shot) b.shot--; b.a += b.va;
  if (b.own) {
    const p = b.own; if (p.ko) { dropBall(b); b.vx = p.vx + rnd(-2, 2); b.vy = -6; return; } const [gx, gy] = p.grip(b.r); b.x = gx; b.y = Math.min(gy, FL - b.r); b.vx = p.vx; b.vy = p.vy; b.va = 0; b.a *= .9; if (M.streak[p.team] >= 2 && Loop.tick % 2) flame(b.x, b.y, 13);
    if (++b.held > 420 && !p.dunk) { dropBall(b); b.vy = -8; b.vx = -p.dir * 5; b.cd = 40; word('ÇOK TUTTUN!', b.x, b.y - 40, 26); Snd.boing(); return; }
    if (!b.cd && !p.dunk && !M.wait) for (const q of M.men) if (q.team !== p.team && !q.ko && BTN[q.team].d && q.raise < .85 && q.hands.some((n) => hyp(n.x - b.x, n.y - b.y) < b.r + 9)) { dropBall(b); b.vx = q.dir * rnd(1, 4); b.vy = -7; Snd.grab(); word('ÇALDI!', b.x, b.y - 40, 28, '#7fe3ff'); sparks(b.x, b.y, 6); if (q.team === 0) count('steal'); break; }
    return;
  }
  b.vy += w.g * .8; b.vx += M.wind || 0; const v = hyp(b.vx, b.vy); if (v > 19) { b.vx *= 19 / v; b.vy *= 19 / v; } b.x += b.vx; b.y += b.vy; b.top = Math.min(b.top || 999, b.y); if (b.fire && b.shot) flame(b.x, b.y, 14);
  if (b.shot && Loop.tick % 2 === 0) { b.trail.push(b.x, b.y); if (b.trail.length > 18) b.trail.splice(0, 2); } else if (!b.shot && b.trail.length) b.trail.splice(0, 2);
  if (b.y > FL - b.r) { b.y = FL - b.r; if (b.vy > 1.6) { Snd.ball(b.vy / 11); if (b.vy > 5) puff(b.x, FL, 3); if (r.bounce && b.vy > 2.5) r.bounce(M, b); } b.vy *= r.bouncy ? -.96 : -.74; if (Math.abs(b.vy) < 1) b.vy = 0; b.vx *= .985; b.va = b.vx * .05; b.sure = null; b.shot = Math.min(b.shot, 4); if (b.air && !M.wait) Snd.aww(); b.air = 0; }
  if (r.tramp && Math.abs(b.x - W / 2) < 66 && b.y > FL - 20 - b.r && b.vy > 0) { b.vy = -11; M.tr = 7; Snd.boing(); }
  if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .8; Snd.ball(.5); } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .8; Snd.ball(.5); }
  for (const h of M.hoops) {
    const bx = h.x0 - h.s * 41, hw = 29 * h.k, t = h === M.hoops[1] ? 0 : 1;
    if (Math.abs(b.x - bx) < b.r + 5 && b.y > h.y - 104 && b.y < h.y + 14) { const s = b.x > bx ? 1 : -1; b.x = bx + s * (b.r + 5); if (Math.abs(b.vx) > 2) Snd.board(); b.vx = Math.abs(b.vx) * .62 * s; b.va *= -.6; }
    if (b.sure !== h && !M.wait) for (const x of [h.x - hw, h.x + hw]) { const dx = b.x - x, dy = b.y - h.y, d = hyp(dx, dy), R = Math.min(b.r, 21) + 3; if (d < R && d) { const n = (b.vx * dx + b.vy * dy) / d; b.x = x + (dx / d) * R; b.y = h.y + (dy / d) * R; if (n < 0) { b.vx -= (1.62 * n * dx) / d; b.vy -= (1.62 * n * dy) / d; if (n < -1.5) { Snd.rim(); h.net = Math.max(h.net, 8); } } } }
    if (b.vy > 0 && py <= h.y + 4 && b.y > h.y + 4 && Math.abs(b.x - h.x) < hw + 1 && !M.wait && !M.over) {
      h.net = 26; Snd.swish(); b.vx *= .25; b.vy *= .7; const by = b.by, own = by && by.team !== t, far = b.shot || b.by ? (b.far && by && by.team === t ? b.far : 1) : 1; const n = far * (r.worth || 1); slow(22, .35); if (t === 0) { count('basket'); if (far > 1) count('far'); }
      score(M, t, n, b, own ? 'KENDİ POTASI!' : far > 1 ? 'UZAKTAN!' : b.sure ? 'TERTEMİZ!' : pick(['BASKET!', 'SAYI!', 'GİRDİ!'])); if (b.hp) splatter(M, b);
    }
    if (h.net) h.net--;
  }
  if (b.y > FL - b.r - 1 && Math.abs(b.vx) < .3) { if (++b.still > 200) { b.vy = -11; b.vx = rnd(-4, 4); b.still = 0; } } else b.still = 0;
  if (M.wait) return;
  for (const p of M.men) {
    if (p.ko || (b.by === p && b.shot > 50)) continue; const foe = b.by && b.by.team !== p.team, sp = hyp(b.vx - p.vx, b.vy - p.vy), h = p.head();
    // a shot meets raised hands
    if (b.shot && foe && b.shot < 66 && !p.ground && p.raise > .6 && p.hands.some((n) => hyp(n.x - b.x, n.y - b.y) < b.r + 13) && b.vy < 5) { if (b.fire) { p.knock(b.vx * .8, -3, 70); word('YAKTI!', p.x, p.y - 110, 30, '#ff9d3c'); Snd.punch(); continue; } b.vx = -b.vx * .55 + p.vx; b.vy = -2.5; b.shot = 0; b.sure = null; b.cd = 10; b.by = p; word('BLOK!', b.x, b.y - 34, 38, '#7fe3ff', 55); Snd.punch(.8); freeze(4); quake(6); sparks(b.x, b.y, 12); if (p.team === 0) { count('block'); M.coins++; } return; }
    if (r.nohands) { kick(p, b, h); continue; }
    if (!b.cd && !p.hold && (sp < 11 || !foe)) { const [cx0, cy0] = p.at(8, 16); if (p.hands.some((n) => hyp(n.x - b.x, n.y - b.y) < b.r + 14) || hyp(cx0 - b.x, cy0 - b.y) < b.r + 26 * p.s) { b.own = p; p.hold = b; b.cd = 22; b.held = 0; b.shot = 0; b.sure = null; b.by = p; b.trail.length = 0; Snd.grab(); return; } }
    const dx = b.x - h.x, dy = b.y - h.y, d = hyp(dx, dy), R = b.r + h.r; if (d < R && d) { const n = ((b.vx - p.vx) * dx + (b.vy - p.vy) * dy) / d; b.x = h.x + (dx / d) * R; b.y = h.y + (dy / d) * R; if (n < 0) { b.vx -= (1.7 * n * dx) / d; b.vy -= (1.7 * n * dy) / d; p.vsq = n * .02; p.vha += dx * -.002 * n; b.sure = null; if (n < -9 && foe) { p.knock(-dx / d * 5, -2, 65); Snd.bonk(); freeze(4); word('KAFAYA!', h.x, h.y - 46, 34, '#ffd23e'); if (b.by.team === 0) count('ko'); } else if (n < -2) Snd.bonk(); } }
  }
}
/* the round without hands: heads and feet send the ball towards the hoop */
function kick(p, b, h) {
  if (b.cd) return; const feet = p.feet.some((f) => hyp(f.x - b.x, f.y - 10 - b.y) < b.r + 20), hd = hyp(h.x - b.x, h.y - b.y) < b.r + h.r + 3, hit = BTN[p.team].d; if (!feet && !hd) return; const g = M.world.g * .8, q = hoopOf(p.team), T = 52 + Math.abs(q.x - b.x) * .05;
  if (hit || hd) { const e = rnd(-1.6, 1.6); b.vx = ((q.x - b.x) / T) * (hit ? 1 : .55) + e; b.vy = (q.y - 20 - b.y) / T - .5 * g * T * (hit ? 1 : .7) + e * .5; b.va = b.vx * .04; b.by = p; b.cd = 16; b.shot = hit ? 50 : 0; b.far = 1; Snd.punch(.5); sparks(b.x, b.y, 7); if (hd) { p.vsq = -.1; Snd.bonk(); } } else { b.vx = p.dir * 4; b.vy = -4; b.cd = 12; b.by = p; Snd.ball(.8); }
}
function fruit() { for (let i = M.drops.length; i--;) { const f = M.drops[i]; f.vy += .16; f.y += f.vy; f.a += .06; let hit = f.y > FL - 14; for (const p of M.men) { const h = p.head(); if (!p.ko && hyp(h.x - f.x, h.y - f.y) < h.r + 16) { p.knock(rnd(-3, 3), 0, 55); p.sq = -.25; Snd.bonk(); word('AH!', h.x, h.y - 40, 26); hit = true; } } if (hit) { Snd.splat(); bits(f.x, f.y, 12, { limon: ['#ffe14d', '#fff3a0'], portakal: ['#ff9a2b', '#ffc37a'], karpuz: ['#ff4b4b', '#2f8f3a'] }[f.k], 7, .3, 8, 40); M.drops.splice(i, 1); } } }

/* ---------- computer player ---------- */
robot = (team, was) => {
  if (!M) return 0; const L = M.idle ? .6 : M.level, mine = M.men.filter((p) => p.team === team), b = M.balls[0], h = mine.find((p) => p.hold), goal = hoopOf(team); if (M.wait) return 0;
  if (h) {
    if (h.dunk) return 1; const d = Math.abs(goal.x - h.x);
    if (was) { if (h.ground) return M.t % 60 ? 1 : 0; const late = (1 - L) * 5; if (h.aimT === undefined || h.aimJ !== h.air0) { h.aimJ = h.air0; h.aimT = rnd(-late, late * .7) - .4; } return h.vy < h.aimT ? 1 : 0; }
    if (!h.ground) return 0; h.air0 = Loop.tick; h.aimT = undefined; const close = d < 230, lean = h.a * (goal.x > h.x ? 1 : -1) > .02; return close && lean ? (Math.random() < .1 + L * .16 ? 1 : 0) : d < 520 && Math.random() < .003 + L * .005 ? 1 : 0;
  }
  const foe = M.men.find((p) => p.team !== team && p.hold); if (was) return mine.some((p) => !p.ground && p.vy < 3) ? 1 : 0;
  if (foe) return mine.some((p) => p.ground && Math.abs(p.x - foe.x) < 105) && (!foe.ground ? Math.random() < .08 + L * .34 : Math.random() < .012 + L * .022) ? 1 : 0;
  return mine.some((p) => p.ground && Math.abs(p.x - b.x) < 80 && b.y < p.y - 60 && b.y > p.y - 240 && b.vy > -3) && Math.random() < .05 + L * .14 ? 1 : 0;
};

/* ---------- drawing ---------- */
const boardPic = cache(() => stamp(56, 126, (c) => { const g = c.createLinearGradient(0, 0, 56, 0); g.addColorStop(0, '#59606b'); g.addColorStop(.5, '#c9ced6'); g.addColorStop(1, '#7c838f'); c.fillStyle = 'rgba(190,225,240,.30)'; c.beginPath(); c.moveTo(20, 6); c.lineTo(38, 16); c.lineTo(38, 118); c.lineTo(20, 104); c.fill(); c.strokeStyle = g; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(19, 8); c.lineTo(19, 103); c.stroke(); c.strokeStyle = '#ff7a2b'; c.lineWidth = 4; c.beginPath(); c.moveTo(26, 62); c.lineTo(33, 67); c.lineTo(33, 100); c.lineTo(26, 94); c.closePath(); c.stroke(); }));
const polePic = cache(() => stamp(70, 330, (c) => { const g = c.createLinearGradient(0, 0, 22, 0); g.addColorStop(0, '#2c2f37'); g.addColorStop(.4, '#8d949f'); g.addColorStop(1, '#33363f'); c.strokeStyle = '#6a717d'; c.lineWidth = 9; c.beginPath(); c.moveTo(10, 60); c.lineTo(66, 22); c.moveTo(10, 20); c.lineTo(66, 22); c.stroke(); c.fillStyle = g; c.fillRect(0, 0, 20, 330); c.fillStyle = '#ff7a2b'; c.fillRect(0, 200, 20, 90); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(13, 200, 7, 90); }));
const netPic = cache(() => cut(IMG.pota, 0, 0, 129, 144, 66, 74)), glow = cache(() => stamp(260, 260, (c) => { const g = c.createRadialGradient(130, 130, 10, 130, 130, 130); g.addColorStop(0, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 260, 260); }));
const ballPics = {}; function ballPic(b) { const k = b.skin + b.r; if (!ballPics[k]) { const { skin, r } = b; ballPics[k] = cache(() => cut(IMG.toplar, ballX(skin), 0, 84, 84, r * 2 + 2, r * 2 + 2)); } return ballPics[k](); }
const darkPic = cache(() => { const k = document.createElement('canvas'); k.width = k.height = 340; const c = k.getContext('2d'), g = c.createRadialGradient(170, 170, 60, 170, 170, 168); g.addColorStop(0, 'rgba(6,3,8,0)'); g.addColorStop(1, 'rgb(6,3,8)'); c.fillStyle = g; c.fillRect(0, 0, 340, 340); return k; });
function drawHoopBack(c, h) { const f = h.s; c.save(); c.translate(h.x0 - f * 41, h.y); c.scale(-f, 1); if (h.bend) c.rotate(.05 + Math.sin(Loop.tick * .6) * .02); c.drawImage(polePic(), 34, -72, 70, 330); c.drawImage(boardPic(), -24, -108, 56, 126); c.restore(); }
function drawNet(c, h) { const k = h.net ? 1 + Math.sin(h.net * .55) * .2 * (h.net / 26) : 1; c.save(); c.translate(h.x, h.y); if (h.bend) c.rotate(-h.s * .16); c.scale(-h.s * h.k, 1); c.transform(1, 0, h.net ? Math.sin(h.net * .8) * .06 : 0, k, 0, 0); c.drawImage(netPic(), -32, -22, 66, 74); c.restore(); }
function scoreBoard() {
  if (M.board && M.boardNo === sizeNo) return M.board; M.boardNo = sizeNo;
  return (M.board = stamp(380, 66, (c) => { for (const k of [0, 1]) { const x = k ? 194 : 0, col = KITCOL[M.teams[k].kit]; c.fillStyle = 'rgba(18,9,5,.78)'; c.beginPath(); c.roundRect(x + 3, 8, 180, 50, 14); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(k ? x + 3 : x + 127, 8, 56, 50, 14); c.fill(); text(c, M.sc[k], k ? x + 31 : x + 155, 35, 34, '#fff', 'center', '#0006'); const kim = M.teams[k].kim[0], s = KISI[kim], i = IMG['o-' + kim], q = 44 / Math.max(s.w, s.h); if (i && i.width) c.drawImage(i, 0, 0, Math.round(s.w * 2), s.h * 2, (k ? 354 : 26) - s.w * q / 2, 33 - s.h * q / 2, s.w * q, s.h * q); text(c, M.teams[k].ad, k ? x + 66 : x + 120, 34, 15, '#fff', k ? 'left' : 'right', null); } }));
}
function draw(c) {
  if (!M || !M.men.length) return; const r = M.rule; if (r.ice) { c.fillStyle = 'rgba(170,230,255,.42)'; c.fillRect(0, 424, W, H); }
  for (const h of M.hoops) drawHoopBack(c, h); for (const p of M.men) p.shadow(c, FL); for (const b of M.balls) if (!b.gone && !b.own) { const k = clamp(1 - (FL - b.y) / 420, .25, 1); c.globalAlpha = .35 * k; c.fillStyle = '#000'; c.beginPath(); c.ellipse(b.x, FL + 5, b.r * k + 3, 5 * k, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
  if (r.draw && r.tramp) r.draw(M, c);
  for (const b of M.balls) { for (let i = 0; i < b.trail.length; i += 2) { c.globalAlpha = (i / b.trail.length) * .38; c.fillStyle = b.fire ? '#ff7a1a' : b.sure ? '#7be495' : '#ffd9a8'; c.beginPath(); c.arc(b.trail[i], b.trail[i + 1], b.r * (.3 + (.6 * i) / b.trail.length), 0, TAU); c.fill(); } c.globalAlpha = 1; }
  const men = M.men.slice().sort((a, b) => (a.hold ? 1 : 0) - (b.hold ? 1 : 0)); for (const p of men) { p.back(c); if (p.hold) drawBall(c, p.hold); p.front(c); } for (const b of M.balls) if (!b.own && !b.gone) drawBall(c, b);
  for (const h of M.hoops) drawNet(c, h); for (const f of M.drops) { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.drawImage(ballPic({ skin: f.k, r: 17 }), -18, -18, 36, 36); c.restore(); }
  if (r.dark) { // solid black around the ball is quicker to paint than see-through black; eyes glow in the dark
    const b = M.balls[0], x = clamp(b.x, 0, W), y = clamp(b.y, 40, H), y0 = Math.max(0, y - 170), hh = Math.min(H, y + 170) - y0; c.fillStyle = '#060308'; c.fillRect(-30, -30, W + 60, Math.max(0, y - 169) + 30); c.fillRect(-30, y + 169, W + 60, H); c.fillRect(-30, y0, Math.max(0, x - 169) + 30, hh); c.fillRect(x + 169, y0, W, hh); c.drawImage(darkPic(), 0, y0 - y + 170, 340, hh, x - 170, y0, 340, hh);
    for (const p of M.men) { const h = p.head(); if (hyp(h.x - x, h.y - y) < 140) continue; for (const e of [2, 14]) { const ex = h.x + p.dir * e, ey = h.y + (p.ko ? 3 : 0); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 5.5, (Loop.tick + p.slot * 70 + p.team * 40) % 170 < 7 || p.ko ? 1 : 7, 0, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(ex + p.dir * 1.5, ey, 2.4, 0, TAU); c.fill(); } }
    for (const h of M.hoops) { c.strokeStyle = 'rgba(255,122,43,.75)'; c.lineWidth = 4; c.beginPath(); c.ellipse(h.x, h.y, 29 * h.k, 6, 0, 0, TAU); c.stroke(); }
  }
  if (r.draw && !r.tramp) r.draw(M, c); drawFx(c);
  if (!M.idle) { c.drawImage(scoreBoard(), W / 2 - 190, 2, 380, 66); const t = M.banner; if (t) { const k = t.t < 9 ? t.t / 9 : 1, z = t.t > 84 ? (100 - t.t) / 16 : 1, s = k < 1 ? 1.7 - .7 * k : 1; c.globalAlpha = Math.max(0, Math.min(k, z)); c.drawImage(t.a, W / 2 - (t.a.w * s) / 2, 130 - (t.a.h * s) / 2, t.a.w * s, t.a.h * s); if (t.b) c.drawImage(t.b, W / 2 - t.b.w / 2, 164, t.b.w, t.b.h); c.globalAlpha = 1; } }
}
function drawBall(c, b) {
  const p = b.own; if (p && ripe(p)) { c.strokeStyle = '#7be495'; c.lineWidth = 5; c.beginPath(); c.arc(b.x, b.y, b.r + 7, 0, TAU); c.stroke(); } else if (p && !p.ground && p.vy < 0) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, b.r + 7 + Math.min(20, -p.vy * 3), 0, TAU); c.stroke(); }
  c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.drawImage(ballPic(b), -b.r - 1, -b.r - 1, b.r * 2 + 2, b.r * 2 + 2); c.restore();
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const R = (a, b, kit, place, level, note, rule) => ({ kim: [a, b], kit, place, level, note, rule });
function boot() {
  fit(); Menu({
    id: 'basket', title: 'Çılgın Basket', logo: 'Çılgın<em>Basket</em>', team: 2, balls: BALLS, ballX, act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Bas: zıpla. Bırak: şut. Halka yeşilken bırak, top kesin girer. Potaya yakınsan smaç!',
    daily: [['dunk', 5, '5 smaç bas'], ['block', 4, '4 blok yap'], ['perfect', 8, '8 kez tam zamanında bırak'], ['ko', 6, '6 rakibi yere ser'], ['far', 3, 'Uzaktan 3 basket at'], ['stomp', 3, '3 rakibin kafasına bas'], ['basket', 20, '20 basket at']],
    stats: [['basket', 'Basket'], ['dunk', 'Smaç'], ['block', 'Blok'], ['ko', 'Yere serme'], ['perfect', 'Tam zamanı'], ['far', 'Uzaktan']],
    rivals: [R('tosun', 'samet', 'kirmizi', 'salon', .05, 'Yavaş ama ağır'), R('panik', 'kaan', 'mavi', 'salon', .16, 'Hep panik yapar'), R('bilgin', 'cem', 'yesil', 'salon', .27, 'Hesaplı oynar'), R('koca', 'tosun', 'mor', 'cati', .36, 'Çarparsa uçarsın'), R('kirpi', 'elif', 'pembe', 'cati', .45, 'Çok yükseğe zıplar'), R('tarik', 'cem', 'mavi', 'cati', .54, 'Çok hızlı'), R('kaleci', 'panik', 'yesil', 'stadyum', .62, 'Her şutu bloklar'), R('pilot', 'elif', 'kirmizi', 'stadyum', .7, 'Gaza basar'), R('limon', 'portakal', 'yesil', 'stadyum', .77, 'Ekşi yüzlü'), R('portakal', 'limon', 'siyah', 'cati', .84, 'İçi suyla dolu'), R('yilan', 'kirpi', 'turkuaz', 'stadyum', .92, 'Topu kapar kaçar'), R('tahta', 'yilan', 'altin', 'salon', 1, 'Son patron')],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load(k.slice(0, 4).map((n) => 'o-' + n).concat('f-turuncu', 'f-turkuaz')).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .6, teams: [{ kim: k.slice(0, 2), kit: 'turuncu', ad: '' }, { kim: k.slice(2, 4), kit: 'turkuaz', ad: '' }] }, true); humans = 0; } }); },
    start(o) { humans = DEMO ? 0 : o.humans; o.rule0 = o.rule; o.boss = o.mode === 'turnuva' && o.teams[1].kim[0] === 'tahta'; newMatch(o, false); }
  });
}
load(['toplar', 'pota', 'a-salon']).then(boot);
