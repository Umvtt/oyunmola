// Wobbly football: two per team, one button = jump + kick.
let men, ball, sc, place, wait, rule, gh, still;
const FL = 478, GOAL = 5;
const RULES = [{ ad: 'Normal maç' }, { ad: 'Dev top!', r: 38 }, { ad: 'Ay yerçekimi!', g: .2, jump: 8.4 }, { ad: 'Buz zemin!', ice: 1 }, { ad: 'Koca kafalar!', head: 36 }, { ad: 'Büyük kale!', gh: 235 }, { ad: 'Küçük kale!', gh: 118 }, { ad: 'Zıp zıp top!', e: .96 }, { ad: 'Süper şut!', kick: 1.5 }, { ad: 'Dev adamlar!', h: 104 }, { ad: 'Mini adamlar!', h: 52 }];
function round(first) {
  rule = first ? RULES[0] : pick(RULES); place = pick(PLACES); bgDirty = true; wait = still = 0; gh = rule.gh || 170;
  World = { g: rule.g || .42, floor: FL, ice: rule.ice, jump: rule.jump, lo: [30, 30], hi: [W - 30, W - 30] }; const o = { headR: rule.head || 19, h: rule.h || 74 };
  men = [new Man(130, 0, { ...o, keeper: 1 }), new Man(350, 0, o), new Man(610, 1, o), new Man(830, 1, { ...o, keeper: 1 })]; men.forEach(m => { m.y = FL; m.ground = true; });
  ball = { x: W / 2, y: 140, vx: rnd(-2, 2), vy: 0, r: rule.r || 20, rot: 0 }; if (!first) toast(rule.ad, place.ad);
}
Game({
  title: 'Çılgın Futbol', pads: 'half', help: '<div><b>W</b> veya <b>Boşluk</b> Turuncu</div><div><b>↑</b> veya <b>Enter</b> Mavi</div><div>Tek tuş: zıpla ve vur.</div>',
  reset() { sc = [0, 0]; round(true); },
  bot(p, i, o) { if (o.b) { i.f = tick % 22 ? 1 : 0; return; } for (const m of men) if (m.team === p) { const d = (ball.x - m.x) * m.dir; if (m.ground && (d > -10 && d < 95 && ball.y > FL - 190 && Math.random() < .16 || m.a * m.dir > .22 && d > 120 && Math.random() < .05)) i.f = 1; } },
  step() {
    for (const m of men) {
      const goalX = m.team ? W - 90 : 90, behind = ball.x - m.dir * 45; let tx = m.keeper ? mix(goalX, behind, Math.abs(ball.x - goalX) < 330 ? .8 : .15) : behind; m.bias = clamp((tx - m.x) / 90, -1.2, 1.2); m.step(P[m.team], World);
      const f = m.foot(), dx = ball.x - f[0], dy = ball.y - f[1]; if (m.leg > .5 && hyp(dx, dy) < ball.r + 17 && !m.kc) { const k = (rule.kick || 1) * rnd(.85, 1.15); ball.vx = m.dir * 10.5 * k + m.vx * .5; ball.vy = -rnd(4.5, 8.5) * k; m.kc = 18; Snd.hit(); burst(f[0], f[1], 7, '#fff', 4); } if (m.kc) m.kc--;
    }
    separate(men); const b = ball; b.vy += World.g * .72; b.vx = clamp(b.vx * .995, -17, 17); b.vy = clamp(b.vy, -17, 17); b.x += b.vx; b.y += b.vy; b.rot += b.vx * .04;
    const e = rule.e || .74; if (b.y > FL - b.r) { b.y = FL - b.r; if (b.vy > 2) Snd.bounce(b.vy / 10); b.vy *= -e; b.vx *= .985; } if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * .6; }
    for (const m of men) ballMan(b, m, .55);
    const top = FL - gh; for (const s of [0, 1]) { const x = s ? W - 62 : 62; const inX = s ? b.x > x - b.r : b.x < x + b.r;
      if (inX && Math.abs(b.y - top) < b.r + 4 && b.y < top + b.r) { if (b.y < top) { b.y = top - b.r - 4; b.vy = -Math.abs(b.vy) * .6 - 1; b.vx += s ? -.8 : .8; } else { const dir = s ? -1 : 1; if ((s ? b.x < x : b.x > x)) { b.vx = Math.abs(b.vx) * .7 * dir; Snd.tone(700, .07, 'triangle', .07); } } }
      if (!wait && b.y > top && (s ? b.x > x + 14 : b.x < x - 14)) { const t = 1 - s; sc[t]++; wait = 95; confetti(s ? W - 50 : 50, FL - 80); shake = 8; Snd.score(); men.forEach(m => m.mood = m.team === t ? 1 : -1); toast('GOOOL!', NAMES[t]); if (sc[t] >= GOAL) finish(winText(t), sc[0] + ' - ' + sc[1]); } }
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .6; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .6; }
    still = Math.abs(b.vx) < .5 && !wait ? still + 1 : 0; if (still > 170) { b.vy = -9; b.vx = rnd(-4, 4); still = 0; }
    if (wait && --wait === 0 && !overT) round();
  },
  background(c) { const p = { ...place }; if (p.ad === 'Gündüz' || p.ad === 'Salon') p.floor = '#58b84f'; drawPlace(c, p, FL); },
  draw(c) {
    const top = FL - gh; for (const s of [0, 1]) { const x = s ? W - 62 : 62, o = s ? W : 0; c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(Math.min(x, o), top, 62, gh); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2; c.beginPath(); for (let i = 12; i < 62; i += 14) { c.moveTo(Math.min(x, o) + i, top); c.lineTo(Math.min(x, o) + i, FL); } for (let y = top + 14; y < FL; y += 16) { c.moveTo(x, y); c.lineTo(o, y); } c.stroke(); }
    for (const m of men) m.draw(c, true);
    const b = ball; c.save(); c.translate(b.x, b.y); c.rotate(b.rot); if (!pic(c, 'top-futbol', 0, 0, b.r * 2 + 3)) { circ(c, 0, 0, b.r, '#fff', DARK, 3.5); c.fillStyle = DARK; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.arc(Math.cos(a) * b.r * .78, Math.sin(a) * b.r * .78, b.r * .2, 0, TAU); c.fill(); } circ(c, 0, 0, b.r * .3, DARK); } c.restore();
    for (const s of [0, 1]) { const x = s ? W - 62 : 62; limb(c, [s ? W + 9 : -9, top, x, top, x, FL], 8, '#fff'); }
    scoreboard(c, sc[0], sc[1], GOAL);
  }
});
