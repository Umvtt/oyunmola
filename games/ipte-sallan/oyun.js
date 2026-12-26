// One button rope swing: hold to grab the next hook, release to fly.
let m, hooks, cam, rope, dist, stars, theme, over; const TH = [['#ff9a5c', '#ffd98a', '#c65a3a'], ['#4aa7e0', '#b8ecff', '#2f7fb8'], ['#3a2a6b', '#8a4f9e', '#251a48']];
function add() { const l = hooks[hooks.length - 1], n = hooks.length, gap = rnd(190, 235) + Math.min(135, n * 2.4); hooks.push({ x: l.x + gap, y: clamp(l.y + rnd(-60, 60), 90, 230), r: 0 }); if (Math.random() < .6) stars.push({ x: l.x + gap / 2, y: rnd(230, 390) }); }
const target = () => { let b = null, s = 1e9; for (const h of hooks) { const dx = h.x - m.x, d = hyp(dx, h.y - m.y); if (dx > -30 && d < 350 && h.y < m.y + 20) { const v = Math.abs(dx - 120); if (v < s) { s = v; b = h; } } } return b; };
Game({
  title: 'İpte Sallan', modes: [1], pads: 'half', help: '<div><b>Boşluk</b> basılı tut: ipi tut</div><div>Bırak: uç!</div>',
  reset() { theme = pick(TH); bgDirty = true; m = { x: 130, y: 250, vx: 5, vy: -5, a: 0 }; hooks = [{ x: 260, y: 150, r: 0 }]; stars = []; for (let i = 0; i < 6; i++) add(); cam = 0; rope = null; dist = 0; over = 0; m.st = 0; },
  bot(p, i, o) { if (rope) { const an = Math.atan2(m.x - rope.x, m.y - rope.y); i.f = !(m.vx > 0 && an > .62 && m.vy < 0); } else { const t = target(); i.f = t && (m.vy > 1.5 || m.y > 260) && t.x - m.x < 210 ? 1 : 0; } },
  step() {
    while (hooks[hooks.length - 1].x < cam + W + 500) add(); const b = P[0].b;
    if (b && !rope && !over && (P[0].hit.b || tick % 3 === 0)) { const t = target(); if (t) { rope = t; m.L = Math.max(70, hyp(t.x - m.x, t.y - m.y)); Snd.tone(500, .1, 'triangle', .1, 900); } } if (rope && !b) { rope = null; m.vx *= 1.06; m.vy = m.vy * 1.05 - 1.6; Snd.jump(); burst(m.x - cam, m.y, 6, '#fff', 3); }
    m.vy += .34; if (rope) { m.vx += Math.sign(m.vx || 1) * .05; if (m.L > 110) m.L -= .7; } m.x += m.vx; m.y += m.vy; if (rope) { const dx = m.x - rope.x, dy = m.y - rope.y, d = hyp(dx, dy); if (d > m.L) { const nx = dx / d, ny = dy / d; m.x = rope.x + nx * m.L; m.y = rope.y + ny * m.L; const v = m.vx * nx + m.vy * ny; if (v > 0) { m.vx -= nx * v; m.vy -= ny * v; } } m.a = mix(m.a, -Math.atan2(dx, dy), .3); } else m.a += clamp(m.vx * .03, -.2, .2);
    m.vx = clamp(m.vx, -11, 12); m.vy = clamp(m.vy, -12, 13); if (m.x < cam + 20) { m.x = cam + 20; m.vx = Math.abs(m.vx) * .6; } cam = Math.max(cam, mix(cam, m.x - 330, .1)); dist = Math.max(dist, (m.x - 130) / 24 | 0);
    for (const s of stars) if (!s.t && hyp(s.x - m.x, s.y - m.y) < 44) { s.t = 1; m.st++; Snd.coin(); burst(s.x - cam, s.y, 10, '#ffd23e', 5); } if (m.y > H + 40 && !over) { over = 1; Snd.lose(); const s = dist + m.st * 5; finish(dist + ' metre', 'Puan ' + s + '   En iyi ' + best('sallan', s)); }
    if (hooks.length > 40) hooks = hooks.filter(h => h.x > cam - 200); stars = stars.filter(s => !s.t && s.x > cam - 60);
  },
  background(c) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, theme[0]); g.addColorStop(1, theme[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); circ(c, 720, 150, 60, '#ffffff55'); },
  draw(c) {
    for (let L = 0; L < 2; L++) { c.globalAlpha = L ? .75 : .4; c.fillStyle = theme[2]; const k = L ? .45 : .2, w = 120, o = cam * k; for (let i = Math.floor(o / w); i * w - o < W; i++) { const h = 90 + L * -20 + Math.abs(Math.sin(i * 12.9 + L * 4)) * 130; c.fillRect(i * w - o, H - h, w - 14, h); } } c.globalAlpha = 1; c.fillStyle = '#5b1f14'; for (let x = -(cam % 40); x < W; x += 40) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + 20, H - 26); c.lineTo(x + 40, H); c.fill(); }
    const t = !rope && !over && target(); for (const h of hooks) { const x = h.x - cam; if (x < -20 || x > W + 20) continue; c.fillStyle = '#0003'; c.fillRect(x - 2, 0, 4, h.y); circ(c, x, h.y, 13, h === rope || h === t ? '#ffd23e' : '#fff', DARK, 4); circ(c, x, h.y, 4, DARK); }
    for (const s of stars) { const x = s.x - cam, p = []; if (pic(c, 'yildiz', x, s.y, 34, Math.sin(tick * .05) * .2)) continue; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2 + Math.sin(tick * .05) * .2, r = i % 2 ? 7 : 16; p.push(x + Math.cos(a) * r, s.y + Math.sin(a) * r); } poly(c, p, '#ffd23e', DARK, 3); }
    const x = m.x - cam; if (rope) limb(c, [x, m.y, rope.x - cam, rope.y], 4, '#ffe9c4'); c.save(); c.translate(x, m.y); c.rotate(m.a); const k = Math.sin(tick * .2) * 6; limb(c, [-3, 44, -10 - k, 66], 9, '#3b2b52'); limb(c, [4, 44, 11 + k, 64], 9, '#4a3766'); if (!pic(c, 'govde-turuncu', 0, 31, 26)) limb(c, [0, 20, 0, 42], 20, '#ff7a1a'); limb(c, [2, 20, rope ? 0 : 20, rope ? -4 : 6], 8, '#ffd2a1'); limb(c, [-3, 20, rope ? -2 : -20, rope ? 2 : 8], 8, '#ffbd86'); head(c, 0, 2, 17, 0, 1, '#ff7a1a', over ? -1 : 1); c.restore();
    txt(c, dist + ' m', 20, 34, 34, '#fff', 'left'); txt(c, '★ ' + m.st, 20, 72, 22, '#ffd23e', 'left');
  }
});
