// Wobbly volleyball: one button = jump and swing. The ball must not touch your floor.
let men, ball, sc, place, wait, rule, nh, serve;
const FL = 478, GOAL = 7;
const RULES = [{ ad: 'Normal maç' }, { ad: 'Dev top!', r: 40 }, { ad: 'Ay yerçekimi!', g: .22, jump: 8.4 }, { ad: 'Buz zemin!', ice: 1 }, { ad: 'Koca kafalar!', head: 36 }, { ad: 'Yüksek file!', nh: 215 }, { ad: 'Alçak file!', nh: 90 }, { ad: 'Uzun kollar!', arm: 76 }, { ad: 'Hızlı top!', fast: 1 }, { ad: 'Minik top!', r: 13 }];
function round(first) {
  rule = first ? RULES[0] : pick(RULES); place = first ? PLACES[3] : pick(PLACES); bgDirty = true; wait = 0; nh = rule.nh || 150;
  World = { g: rule.g || .42, floor: FL, ice: rule.ice, jump: rule.jump, lo: [40, W / 2 + 34], hi: [W / 2 - 34, W - 40] }; const o = { headR: rule.head || 19, armL: rule.arm || 42 };
  men = [new Man(150, 0, o), new Man(340, 0, o), new Man(620, 1, o), new Man(810, 1, o)]; men.forEach(m => { m.y = FL; m.ground = true; });
  ball = { x: serve ? W * .73 : W * .27, y: 120, vx: 0, vy: -4, r: rule.r || 22, rot: 0, hit: 0, land: 0 }; if (!first) toast(rule.ad, place.ad);
}
const BG = () => rule.fast ? .3 : .2;
function landX() { const b = ball, g = BG(), t = (-b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * g * (FL - 110 - b.y)))) / g; return b.x + b.vx * t; }
Game({
  title: 'Çılgın Voleybol', pads: 'half', help: '<div><b>W</b> veya <b>Boşluk</b> Turuncu</div><div><b>↑</b> veya <b>Enter</b> Mavi</div><div>Tek tuş: zıpla ve smaç vur.</div>',
  reset() { sc = [0, 0]; serve = 0; round(true); },
  bot(p, i, o) { if (o.b) { i.f = tick % 26 ? 1 : 0; return; } for (const m of men) if (m.team === p && m.ground) { const d = Math.abs(ball.x - m.x); if (d < 85 && ball.y < FL - 120 && ball.y > FL - 330 && ball.vy > -1 && Math.random() < .13) i.f = 1; } },
  step() {
    ball.land = landX(); for (const m of men) { const tm = men.find(q => q !== m && q.team === m.team), near = Math.abs(m.x - ball.land) <= Math.abs(tm.x - ball.land), own = ball.land > W / 2 === !!m.team; m.bias = clamp(((own && near ? ball.land - m.dir * 12 : m.home) - m.x) / 60, -1.5, 1.5); m.step(P[m.team], World); }
    separate(men); const b = ball, g = BG(); if (b.hit) b.hit--; b.vy += g; b.x += b.vx; b.y += b.vy; b.rot += b.vx * .03; b.vx = clamp(b.vx, -13, 13); b.vy = clamp(b.vy, -13, 13);
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .8; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .8; } if (b.y < b.r && b.vy < 0) b.vy *= -.5;
    const nt = FL - nh, nx = W / 2; if (b.y > nt) { if (Math.abs(b.x - nx) < b.r + 6) { const s = (b.x - b.vx) > nx ? 1 : -1; b.x = nx + s * (b.r + 6); b.vx = Math.abs(b.vx) * .5 * s; } } else { const dx = b.x - nx, dy = b.y - nt, d = hyp(dx, dy); if (d < b.r + 6) { const v = (b.vx * dx + b.vy * dy) / d; b.x = nx + dx / d * (b.r + 6); b.y = nt + dy / d * (b.r + 6); if (v < 0) { b.vx -= 1.7 * v * dx / d; b.vy -= 1.7 * v * dy / d; } } }
    if (!wait) for (const m of men) { const [x, y] = m.hand();
      if (!b.hit && P[m.team].b && m.arm > .8 && hyp(x - b.x, y - b.y) < b.r + 18) { const tx = m.team ? rnd(60, W / 2 - 80) : rnd(W / 2 + 80, W - 60), smash = !m.ground && b.y < nt - 10, T = smash ? rnd(34, 46) : rnd(62, 84) * (rule.fast ? .85 : 1); b.vx = (tx - b.x) / T; b.vy = (FL - 60 - b.y) / T - .5 * g * T; if (smash && b.vy > -1.5 && b.y + b.vy * Math.abs((nx - b.x) / b.vx) > nt - 24) b.vy = -2.2; b.hit = 16; Snd.hit(); burst(b.x, b.y, smash ? 14 : 6, smash ? '#ffd23e' : '#fff', 5); if (smash) shake = 5; }
      else if (ballMan(b, m, .5) && !b.hit) { b.vy = Math.min(b.vy, -7.4); b.vx += (m.team ? -1 : 1) * rnd(.6, 2.2); b.hit = 8; } }
    if (!wait && b.y > FL - b.r) { const t = b.x < W / 2 ? 1 : 0; sc[t]++; serve = t; wait = 80; burst(b.x, FL, 16, place.floor, 6); shake = 6; Snd.score(); men.forEach(m => m.mood = m.team === t ? 1 : -1); toast('SAYI!', NAMES[t]); if (sc[t] >= GOAL) finish(winText(t), sc[0] + ' - ' + sc[1]); }
    if (b.y > FL - b.r) { b.y = FL - b.r; b.vy *= -.5; b.vx *= .9; } if (wait && --wait === 0 && !overT) round();
  },
  background(c) { drawPlace(c, place, FL); },
  draw(c) {
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(ball.x, FL + 4, ball.r, 6, 0, 0, TAU); c.fill(); for (const m of men) m.draw(c);
    const nt = FL - nh; c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(W / 2 - 2, nt + 10, 4, 70); limb(c, [W / 2, FL + 8, W / 2, nt], 9, '#ffd23e'); circ(c, W / 2, nt, 9, '#ff4b2b', DARK, 3);
    const b = ball; c.save(); c.translate(b.x, b.y); c.rotate(b.rot); if (!pic(c, 'top-voleybol', 0, 0, b.r * 2 + 3)) { circ(c, 0, 0, b.r, '#ffe45c', DARK, 3.5); c.strokeStyle = '#2f7fd0'; c.lineWidth = b.r * .2; for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); c.arc(b.r * .75, 0, b.r * .75, 2.2, 4.1); c.stroke(); } circ(c, 0, 0, b.r, null, DARK, 3.5); } c.restore();
    if (b.y < -b.r) poly(c, [b.x - 10, 22, b.x + 10, 22, b.x, 8], '#ffd23e', DARK, 3); scoreboard(c, sc[0], sc[1], GOAL);
  }
});
