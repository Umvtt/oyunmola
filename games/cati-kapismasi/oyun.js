// Rooftop duel with water balloons. The arm swings by itself; the button hops and throws.
let men, shots, sc, roofs, wait, gun, night, map;
const GOAL = 5;
const GUNS = [{ ad: 'Su balonu', pic: 'su-balonu', r: 11, v: 12, k: 1, col: '#35c3ff', cd: 26 }, { ad: 'Domates yağmuru', pic: 'domates', r: 9, v: 11, k: .55, n: 3, col: '#ff4b3e', cd: 34 }, { ad: 'Karpuz!', pic: 'meyve-karpuz', r: 22, v: 10, k: 2, col: '#46b04a', cd: 48 }, { ad: 'Kartopu makinesi', r: 7, v: 14, k: .5, col: '#ffffff', cd: 9 }, { ad: 'Zıplayan lastik', r: 13, v: 10, k: 1.1, col: '#ff5d8f', cd: 28, bounce: 1 }];
const MAPS = [[[190, 400, 580]], [[120, 390, 270], [570, 390, 270]], [[240, 420, 480], [410, 250, 140]], [[90, 350, 230], [400, 430, 160], [640, 350, 230]], [[250, 380, 460]], [[130, 400, 230], [600, 400, 230], [430, 330, 100, 1]]];
function round(first) {
  gun = first ? GUNS[0] : pick(GUNS); map = first ? MAPS[0] : pick(MAPS); night = Math.random() < .5; roofs = map.map(r => ({ x: r[0], y: r[1], w: r[2], mv: r[3], x0: r[0] })); shots = []; wait = 0; bgDirty = true;
  World = { g: .4, floor: 9999, lo: [-400, -400], hi: [W + 400, W + 400] }; const L = roofs[0], R = roofs.length > 1 && roofs[roofs.length - 1].mv ? roofs[1] : roofs[roofs.length - 1].y < 300 ? L : roofs[roofs.length - 1];
  men = [new Man(L.x + 60, 0), new Man(R.x + R.w - 60, 1)]; men.forEach((m, i) => { m.y = (i ? R : L).y - 60; m.cd = 30; m.ph = 0; }); if (!first) toast(gun.ad);
}
const floorAt = m => { let f = 9999; for (const r of roofs) if (m.x > r.x - 8 && m.x < r.x + r.w + 8 && m.y <= r.y + 14 && r.y < f) f = r.y; return f; };
function aim(m) { const [sx, sy] = m.at(m.h * .74), t = m.arm * m.dir, a = m.a; return [sx, sy, Math.sin(t) * Math.cos(a) - Math.cos(t) * Math.sin(a), Math.sin(t) * Math.sin(a) + Math.cos(t) * Math.cos(a)]; }
function fire(m) { const [x, y, dx, dy] = aim(m), n = gun.n || 1; for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * .16, c = Math.cos(s), k = Math.sin(s); shots.push({ x: x + dx * 52, y: y + dy * 52, vx: (dx * c - dy * k) * gun.v, vy: (dx * k + dy * c) * gun.v, t: 170, o: m.team }); } m.vx -= dx * gun.v * .16 * gun.k; m.va -= m.dir * .03 * gun.k; m.cd = gun.cd; Snd.tone(340, .12, 'triangle', .12, 120); burst(x + dx * 52, y + dy * 52, 4, '#fff', 3); }
Game({
  title: 'Çatı Kapışması', pads: 'half', help: '<div><b>W</b> veya <b>Boşluk</b> Turuncu</div><div><b>↑</b> veya <b>Enter</b> Mavi</div><div>Tek tuş: zıpla ve fırlat. Rakibi çatıdan düşür!</div>',
  reset() { sc = [0, 0]; round(true); },
  bot(p, i) { const m = men[p], e = men[1 - p]; if (!m || m.cd > 0 || wait) return; const [x, y, dx, dy] = aim(m), t = (e.x - x) / (dx * gun.v || .01); const hitY = y + dy * gun.v * t + .5 * .16 * t * t; i.f = t > 0 && t < 90 && Math.abs(hitY - (e.y - 45)) < 42 && Math.random() < .3 || (m.x < roofs[0].x + 30 || Math.random() < .004) ? 1 : 0; },
  step() {
    for (const r of roofs) if (r.mv) { const nx = r.x0 + Math.sin(tick * .02) * 110; r.dx = nx - r.x; r.x = nx; }
    for (const m of men) {
      const e = men[1 - m.team]; if (m.ground && Math.abs(e.x - m.x) > 20) m.dir = e.x > m.x ? 1 : -1; const f = floorAt(m); m.fl = f; if (m.ground && m.y < f - 3) m.ground = false; const r = roofs.find(r => r.y === f); if (r && m.ground && r.mv) m.x += r.dx;
      const mid = r ? r.x + r.w / 2 : W / 2; m.bias = clamp((mid - m.x) / 220, -.6, .6); const inp = P[m.team], h = inp.hit.b && !wait; if (inp.hit.b && !m.ground && !m.air2) { m.vy = -6.5; m.air2 = 1; Snd.jump(); } if (m.ground) m.air2 = 0;
      m.step({ b: 0, hit: { b: h }, up: {} }, { ...World, floor: f, jump: 7.6 }); m.arm = 1.55 + Math.sin(tick * .055 + m.team) * .85; if (m.cd > 0) m.cd--; if (h && m.cd <= 0) fire(m);
      if (m.y > H + 130 && !wait) { const t = 1 - m.team; sc[t]++; wait = 85; shake = 8; Snd.score(); confetti(men[t].x, men[t].y - 60); men[t].mood = 1; toast('DÜŞTÜ!', NAMES[t] + ' sayı aldı'); if (sc[t] >= GOAL) finish(winText(t), sc[0] + ' - ' + sc[1]); }
    }
    for (let i = shots.length; i--;) { const s = shots[i]; s.vy += .16; s.x += s.vx; s.y += s.vy; let dead = --s.t < 0 || s.x < -60 || s.x > W + 60 || s.y > H + 40;
      for (const r of roofs) if (s.x > r.x && s.x < r.x + r.w && s.y > r.y - gun.r && s.y < r.y + 30) { if (gun.bounce && s.vy > 0) { s.vy *= -.8; s.y = r.y - gun.r; Snd.bounce(.5); } else dead = splash(s); }
      for (const m of men) if (m.team !== s.o || s.t < 130) { const [hx, hy] = m.headPos(), [bx, by] = m.at(m.h * .45); if (hyp(s.x - hx, s.y - hy) < gun.r + m.headR || hyp(s.x - bx, s.y - by) < gun.r + 22) { const k = gun.k; m.vx += Math.sign(s.vx) * 6.4 * k; m.vy = -3.6 * Math.min(1.6, k) - 1; m.va += Math.sign(s.vx) * .1; m.ground = false; m.y -= 3; m.mood = -1; Snd.hit(); shake = 5 * k; dead = splash(s); } }
      if (dead) shots.splice(i, 1); }
    if (wait && --wait === 0 && !overT) round();
  },
  background(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, night ? '#1c2350' : '#ff9a4d'); g.addColorStop(1, night ? '#5a3a78' : '#ffd88a'); c.fillStyle = g; c.fillRect(0, 0, W, H); circ(c, night ? 760 : 200, 110, 46, night ? '#fff6d0' : '#fff2b0');
    if (night) for (let i = 0; i < 60; i++) { c.fillStyle = '#fff'; c.fillRect((i * 173) % W, (i * 97) % 260, 2, 2); }
    for (let L = 0; L < 2; L++) for (let i = 0; i < 12; i++) { const x = i * 88 - 20 + L * 30, h = 130 + ((i * 53 + L * 37) % 130) - L * 40; c.fillStyle = night ? ['#2b2c5c', '#23234a'][L] : ['#e8804a', '#cf6438'][L]; c.fillRect(x, H - h, 80, h); c.fillStyle = night ? '#ffd86b' : '#ffd9a0'; for (let y = H - h + 14; y < H; y += 26) for (let q = 0; q < 3; q++) if ((i * 7 + y + q * 5 | 0) % 3) c.fillRect(x + 12 + q * 22, y, 11, 13); }
  },
  draw(c) {
    for (const r of roofs) { box(c, r.x + 8, r.y + 10, r.w - 16, r.mv ? 26 : H, 4, '#8a4b3c', DARK, 4); if (!r.mv) { c.fillStyle = '#ffd86b'; for (let x = r.x + 30; x < r.x + r.w - 40; x += 46) for (let y = r.y + 46; y < H; y += 44) c.fillRect(x, y, 20, 24); } box(c, r.x, r.y, r.w, 20, 5, '#c96a4a', DARK, 4); }
    for (const m of men) { m.draw(c); const [x, y, dx, dy] = aim(m); limb(c, [x + dx * 34, y + dy * 34, x + dx * 54, y + dy * 54], 12, '#5b5f78'); if (m.cd <= 0) { const r = Math.min(12, gun.r); if (!pic(c, gun.pic, x + dx * 60, y + dy * 60, r * 2 + 3)) circ(c, x + dx * 60, y + dy * 60, r, gun.col, DARK, 3); } }
    for (const s of shots) { if (pic(c, gun.pic, s.x, s.y, gun.r * 2 + 3, s.t * .12 * (s.o ? 1 : -1))) continue; circ(c, s.x, s.y, gun.r, gun.col, DARK, 3); circ(c, s.x - gun.r * .3, s.y - gun.r * .3, gun.r * .25, 'rgba(255,255,255,.8)'); }
    scoreboard(c, sc[0], sc[1], GOAL);
  }
});
function splash(s) { burst(s.x, s.y, 12, [gun.col, '#fff'], 5); return true; }
