// Two wobbly players per team, one button each side. Hold = jump and raise the arm, release = shoot.
let men, ball, sc, place, hoops, wait, rule, wind;
const FL = 478, GOAL = 5;
const RULES = [
  { ad: 'Normal maç' }, { ad: 'Dev top!', r: 30 }, { ad: 'Ay yerçekimi!', g: .2, jump: 8.6 }, { ad: 'Buz zemin!', ice: 1 }, { ad: 'Koca kafalar!', head: 34 },
  { ad: 'Uzun kollar!', arm: 78 }, { ad: 'Alçak pota!', hy: 300 }, { ad: 'Yüksek pota!', hy: 190 }, { ad: 'Rüzgâr var!', wind: 1 }, { ad: 'Hareketli pota!', move: 1 }, { ad: 'Minik top!', r: 10 }, { ad: 'Süper zıplama!', jump: 14 }];
function round(first) {
  rule = first ? RULES[0] : pick(RULES); place = pick(PLACES); bgDirty = true; wait = 0; wind = rule.wind ? pick([-1, 1]) * .05 : 0;
  World = { g: rule.g || .42, floor: FL, ice: rule.ice, jump: rule.jump, lo: [40, 40], hi: [W - 40, W - 40] };
  const o = { headR: rule.head || 19, armL: rule.arm || 40 };
  men = [new Man(170, 0, o), new Man(360, 0, o), new Man(600, 1, o), new Man(790, 1, o)]; men.forEach(m => { m.y = FL; m.ground = true; });
  hoops = [{ x: 74, y: rule.hy || 245, s: 1 }, { x: W - 74, y: rule.hy || 245, s: -1 }];
  ball = { x: W / 2, y: 120, vx: rnd(-1, 1), vy: -3, r: rule.r || 18, own: null, cd: 0, rot: 0, last: 0, py: 0 };
  if (!first) toast(rule.ad, place.ad);
}
function shoot(m) {
  const h = hoops[1 - m.team], [x, y] = [ball.x, ball.y], d = Math.abs(h.x - x), T = 34 + d * .052 + Math.max(0, y - h.y) * .06, g = World.g * .8, q = Math.abs(m.arm - 2.35);
  const err = (.25 + q * 1.1 + d * .0009) * rnd(-1, 1); ball.vx = (h.x - x) / T - wind * T / 2 + err; ball.vy = (h.y - 14 - y) / T - .5 * g * T + err * .6; ball.own = null; ball.cd = 16; ball.last = m.team; ball.spin = .2 * m.dir; Snd.tone(420, .1, 'sine', .08, 700);
}
Game({
  title: 'Çılgın Basket', pads: 'half', help: '<div><b>W</b> veya <b>Boşluk</b> Turuncu</div><div><b>↑</b> veya <b>Enter</b> Mavi</div><div>Basılı tut: zıpla. Bırak: şut at.</div>',
  reset() { sc = [0, 0]; round(true); },
  bot(p, i, o) {
    const mine = men.filter(m => m.team === p), h = mine.find(m => ball.own === m);
    if (h) { if (o.b) { i.f = h.arm < 2.2 + Math.sin(tick) * .3 && !(h.vy > 2 && h.arm > 1.8) ? 1 : 0; } else i.f = h.ground && h.a * h.dir > .08 ? 1 : 0; }
    else { const m = mine.reduce((a, b) => Math.abs(a.x - ball.x) < Math.abs(b.x - ball.x) ? a : b), d = ball.x - m.x; i.f = o.b ? (m.arm < 2.9 ? 1 : 0) : (m.ground && (m.a * d > .02 * Math.abs(d) && Math.random() < .12 || Math.abs(d) < 60 && ball.y < FL - 110 && Math.random() < .2) ? 1 : 0); }
  },
  step() {
    if (rule.move) hoops.forEach(h => h.y = 245 + Math.sin(tick * .025) * 60);
    for (const m of men) {
      const tx = ball.own ? (ball.own.team === m.team ? hoops[1 - m.team].x : ball.own.x) : ball.x; m.bias = clamp((tx - m.x) / 140, -1, 1); if (ball.own !== m && Math.abs(m.x - tx) > 60 && men.find(q => q !== m && q.team === m.team && Math.abs(q.x - ball.x) < Math.abs(m.x - ball.x)) && !ball.own) m.bias *= .3;
      m.step(P[m.team], World); if (ball.own === m && P[m.team].up.b && !wait) shoot(m);
    }
    separate(men);
    const b = ball; if (b.cd > 0) b.cd--; b.py = b.y;
    if (b.own) { const [hx, hy] = b.own.hand(); b.x = hx; b.y = hy; b.vx = b.own.vx; b.vy = b.own.vy; if (!b.cd) for (const m of men) if (m.team !== b.own.team) { const [x, y] = m.hand(); if (hyp(x - b.x, y - b.y) < b.r + 12) { b.own = m; b.cd = 40; Snd.hit(); burst(b.x, b.y, 8, '#fff', 4); break; } } }
    else {
      b.vy += World.g * .8; b.vx += wind; b.x += b.vx; b.y += b.vy; b.rot += b.spin || 0;
      if (b.y > FL - b.r) { b.y = FL - b.r; if (b.vy > 1.5) Snd.bounce(b.vy / 10); b.vy *= -.72; b.vx *= .97; } if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .8; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .8; }
      for (const h of hoops) {
        const rx = [h.x - 27, h.x + 27], back = h.x - h.s * 40;
        if (Math.abs(b.x - back) < b.r + 5 && b.y > h.y - 92 && b.y < h.y + 14) { const s = b.x > back ? 1 : -1; b.x = back + s * (b.r + 5); b.vx = Math.abs(b.vx) * .7 * s; Snd.bounce(.6); }
        for (const x of rx) { const dx = b.x - x, dy = b.y - h.y, d = hyp(dx, dy), R = Math.min(b.r, 21) + 3; if (d < R && d) { const v = (b.vx * dx + b.vy * dy) / d; b.x = x + dx / d * R; b.y = h.y + dy / d * R; if (v < 0) { b.vx -= 1.6 * v * dx / d; b.vy -= 1.6 * v * dy / d; Snd.tone(900, .05, 'triangle', .05); } } }
        if (!wait && b.vy > 0 && b.py <= h.y + 6 && b.y > h.y + 6 && Math.abs(b.x - h.x) < 27) { const t = h === hoops[1] ? 0 : 1; sc[t]++; wait = 90; h.net = 20; b.vx *= .3; confetti(h.x, h.y + 20); shake = 7; Snd.score(); men.forEach(m => m.mood = m.team === t ? 1 : -1); toast('BASKET!', NAMES[t]); if (sc[t] >= GOAL) finish(winText(t), sc[0] + ' - ' + sc[1]); }
        if (h.net) h.net--;
      }
      if (!b.cd && !wait) for (const m of men) { const [x, y] = m.hand(), t = m.at(m.h * .5); if (hyp(x - b.x, y - b.y) < b.r + 14 || hyp(t[0] - b.x, t[1] - b.y) < b.r + 20) { b.own = m; b.cd = 14; Snd.tick(); break; } }
      if (!wait) for (const m of men) { const h = m.headPos(); if (hyp(h[0] - b.x, h[1] - b.y) < b.r + m.headR && b.own !== m) { ballMan(b, m); break; } }
    }
    if (wait && --wait === 0 && !overT) round();
  },
  background(c) { drawPlace(c, place, FL); },
  draw(c) {
    for (const h of hoops) { const bk = h.x - h.s * 40; box(c, bk - h.s * 26 - 7, h.y - 20, 14, FL - h.y + 26, 3, '#5a4a52', DARK, 3); box(c, bk - 6, h.y - 92, 12, 106, 4, '#fff', DARK, 4); c.fillStyle = COL[h.s > 0 ? 1 : 0]; c.fillRect(bk - 3, h.y - 50, 6, 34); }
    for (const m of men) m.draw(c);
    const b = ball; c.save(); c.translate(b.x, b.y); c.rotate(b.rot); if (!pic(c, 'top-basket', 0, 0, b.r * 2 + 3)) { circ(c, 0, 0, b.r, '#ff8a2b', DARK, 3.5); c.strokeStyle = DARK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-b.r, 0); c.lineTo(b.r, 0); c.moveTo(0, -b.r); c.lineTo(0, b.r); c.moveTo(-b.r * .7, -b.r * .7); c.quadraticCurveTo(0, 0, -b.r * .7, b.r * .7); c.moveTo(b.r * .7, -b.r * .7); c.quadraticCurveTo(0, 0, b.r * .7, b.r * .7); c.stroke(); } c.restore();
    for (const h of hoops) { const k = h.net ? Math.sin(h.net) * 5 : 0; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 4; i++) { const x = h.x - 25 + i * 12.5; c.moveTo(x, h.y); c.lineTo(h.x + (i - 2) * 7 + k, h.y + 40); } c.moveTo(h.x - 20, h.y + 14); c.lineTo(h.x + 20, h.y + 14); c.moveTo(h.x - 17, h.y + 28); c.lineTo(h.x + 17, h.y + 28); c.stroke(); limb(c, [h.x - 27, h.y, h.x + 27, h.y], 6, '#ff4b2b'); }
    scoreboard(c, sc[0], sc[1], GOAL);
  }
});
