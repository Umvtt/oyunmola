// Tug of war by timing: press while your marker is on green. Three in a row = super pull.
let sc, pos, vel, pl, men, wait, age; const GOAL = 3, FL = 420;
function round() { pos = 0; vel = 0; age = 0; wait = 0; pl = [0, 1].map(i => ({ t: rnd(0, 6), sp: .055, z: rnd(-.5, .5), w: .3, combo: 0, stun: 0, fx: 0 })); men = []; World = { g: .42, floor: FL }; for (let t = 0; t < 2; t++) for (let i = 0; i < 3; i++) { const m = new Man(0, t, { ph: i }); m.off = (t ? 1 : -1) * (120 + i * 74); m.y = FL; m.dir = t ? -1 : 1; m.ground = true; men.push(m); } }
Game({
  title: 'Halat Çekme', pads: 'half', help: '<div><b>W</b> veya <b>Boşluk</b> Turuncu</div><div><b>↑</b> veya <b>Enter</b> Mavi</div><div>İbre yeşildeyken bas. 3 kez üst üste: süper çekiş!</div>',
  reset() { sc = [0, 0]; round(); },
  bot(p, i, o) { const q = pl[p], v = Math.sin(q.t); if (!o.b && !q.stun && Math.abs(v - q.z) < q.w * .8 && Math.random() < .16) i.f = 1; },
  step() {
    age++;
    pl.forEach((q, i) => { if (q.stun) { q.stun--; } else q.t += q.sp; if (q.fx) q.fx--; if (P[i].hit.b && !wait && !q.stun) { if (Math.abs(Math.sin(q.t) - q.z) < q.w) { q.combo++; const sup = q.combo % 3 === 0; vel += (i ? 1 : -1) * (sup ? 6 : 2.6) * (1 + age / 700); q.z = rnd(-.7, .7); q.sp = Math.min(.115, q.sp + .004); q.w = Math.max(.17, q.w - .008); q.fx = sup ? 34 : 14; Snd.tone(300 + q.combo * 40, .12, 'square', .06, 500); burst(W / 2 + pos + (i ? 150 : -150), FL, sup ? 18 : 7, '#d9a866', 5); if (sup) { shake = 8; toast('SÜPER ÇEKİŞ!', NAMES[i]); } } else { q.combo = 0; q.stun = 34; Snd.lose(); } } });
    vel *= .9; pos += vel; for (const m of men) { const q = pl[m.team], pull = q.fx ? .62 : q.stun ? -.15 : .36; const tx = W / 2 + pos + m.off; m.x = m.x ? tx : tx; m.a += (-m.dir * (pull + Math.sin(tick * .15 + m.ph) * .05) - m.a) * .15; m.arm = 1.35; m.mood = q.stun ? -1 : q.fx ? 1 : 0; }
    if (!wait && Math.abs(pos) > 150) { const t = pos < 0 ? 0 : 1; sc[t]++; wait = 90; confetti(W / 2 + pos, FL - 80); Snd.score(); toast(NAMES[t] + ' çekti!'); shake = 8; if (sc[t] >= GOAL) finish(winText(t), sc[0] + ' - ' + sc[1]); } if (wait && --wait === 0 && !overT) round();
  },
  background(c) { drawPlace(c, { ...PLACES[0], floor: '#7ed36b', line: '#7ed36b' }, FL); c.fillStyle = '#8a5a33'; c.beginPath(); c.ellipse(W / 2, FL + 14, 120, 24, 0, 0, TAU); c.fill(); c.fillStyle = '#6d4425'; c.beginPath(); c.ellipse(W / 2, FL + 16, 96, 16, 0, 0, TAU); c.fill(); },
  draw(c) {
    const ry = FL - 46, x = W / 2 + pos; limb(c, [x - 400, ry + 8, x - 120, ry, x + 120, ry, x + 400, ry + 8], 8, '#e0b56e'); poly(c, [x - 9, ry + 4, x + 9, ry + 4, x, ry + 34], '#ff4b3e', DARK, 3); 
    // Each person is repainted every third frame and moved every frame, so six people cost little.
    men.forEach((m, i) => { if (!m.pic || m.k !== scale || i % 3 === tick % 3) { m.k = scale; m.pic = stamp(170, 150, b => { b.translate(85 - m.x, 130 - m.y); m.draw(b); }, m.pic); } c.drawImage(m.pic, m.x - 85, m.y - 130, 170, 150); });
    for (const s of [-1, 1]) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(W / 2 + s * 150, FL + 4); c.lineTo(W / 2 + s * 150, FL + 40); c.stroke(); }
    pl.forEach((q, i) => { const cx = i ? W - 230 : 230, hw = 180; box(c, cx - hw, 478, hw * 2, 34, 12, q.stun ? '#6b4a48' : '#ff6a55', DARK, 4); c.fillStyle = '#4cd964'; c.fillRect(cx + (q.z - q.w) * (hw - 14), 481, q.w * 2 * (hw - 14), 28); box(c, cx + Math.sin(q.t) * (hw - 14) - 5, 470, 10, 50, 4, '#fff', DARK, 3); for (let k = 0; k < 3; k++) circ(c, cx - 26 + k * 26, 458, 8, k < q.combo % 3 || q.fx > 14 ? '#ffd23e' : '#0005', DARK, 3); });
    scoreboard(c, sc[0], sc[1], GOAL);
  }
});
