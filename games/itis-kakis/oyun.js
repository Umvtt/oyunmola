// Bumper cars on a shrinking island. Release = spin, hold = drive. Last one on the island gets the point.
let cars, sc, R, wait, rule, holeR, tm;
const GOAL = 5, CX = W / 2, CY = 296;
const RULES = [{ ad: 'Normal' }, { ad: 'Buz pisti!', fr: .988, ac: .13 }, { ad: 'Dev arabalar!', r: 36 }, { ad: 'Ortada delik!', hole: 58 }, { ad: 'Turbo!', ac: .34 }, { ad: 'Lastik tampon!', k: 1.9 }, { ad: 'Minik ada!', R: 165 }];
function round(first) { rule = first ? RULES[0] : pick(RULES); R = rule.R || 222; holeR = rule.hole || 0; wait = 0; tm = 0; bgDirty = true; const a0 = pick([0, 1, 2, 3]) * Math.PI / 2 + rnd(-.3, .3); cars = [0, 1, 2, 3].map(i => { const a = a0 + [Math.PI, 0, -Math.PI / 2, Math.PI / 2][i]; return { x: CX + Math.cos(a) * R * .62, y: CY + Math.sin(a) * R * .62, vx: 0, vy: 0, a: a + Math.PI + rnd(-1.2, 1.2), sp: pick([-1, 1]), iq: rnd(.8, 1.3), r: rule.r || 29, i, fall: 0, on: 0 }; }); if (!first) toast(rule.ad); }
Game({
  title: 'İtiş Kakış', pads: 'half', help: '<div><b>W</b> veya <b>Boşluk</b> Turuncu</div><div><b>↑</b> veya <b>Enter</b> Mavi</div><div>Bırak: dön. Basılı tut: ileri! Herkesi adadan düşür.</div>',
  reset() { sc = [0, 0, 0, 0]; round(true); },
  think(k) { const e = cars.filter(o => o !== k && !o.fall).sort((a, b) => hyp(a.x - k.x, a.y - k.y) - hyp(b.x - k.x, b.y - k.y))[0]; if (!e) return 0; const d = hyp(k.x - CX, k.y - CY), nx = k.x + k.vx * 14 + Math.cos(k.a) * 20, ny = k.y + k.vy * 14 + Math.sin(k.a) * 20, nd = hyp(nx - CX, ny - CY); if (nd > R - 40 && nd > d || holeR && nd < holeR + 30) return 0; const t = d > R * .66 ? Math.atan2(CY - k.y, CX - k.x) : Math.atan2(e.y - k.y, e.x - k.x); return Math.abs(angDiff(k.a, t)) < (k.on ? .6 : .22) * k.iq ? 1 : 0; },
  bot(p, i) { const k = cars[p]; if (k && !k.fall) i.f = G.think(k); },
  step() {
    tm++; if (tm > 420 && R > (holeR ? holeR - 14 : 12)) R -= .13;
    for (const k of cars) {
      if (k.fall) { k.fall++; k.x += k.vx * .6; k.y += k.vy * .6; k.a += .15; continue; } const go = k.i < 2 ? P[k.i].b : G.think(k); if (go) { k.vx += Math.cos(k.a) * (rule.ac || .23); k.vy += Math.sin(k.a) * (rule.ac || .23); if (tick % 4 === 0) parts.length < 90 && parts.push({ x: k.x - Math.cos(k.a) * 22, y: k.y - Math.sin(k.a) * 22, vx: 0, vy: 0, g: 0, s: 7, t: 14, c: '#fff9' }); if (!k.on) Snd.tone(120, .08, 'sawtooth', .03, 200); } else { if (k.on) k.sp = -k.sp; k.a += k.sp * .062; } k.on = go; const f = rule.fr || .968; k.vx *= f; k.vy *= f; k.x += k.vx; k.y += k.vy;
      const d = hyp(k.x - CX, k.y - CY); if (d > R + 6 || d < holeR - 6) { k.fall = 1; Snd.tone(500, .5, 'triangle', .12, 80); burst(k.x, k.y, 14, ['#fff', '#9fe3ff'], 5); shake = 5; }
    }
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const a = cars[i], b = cars[j]; if (a.fall || b.fall) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, m = a.r + b.r; if (d < m) { const nx = dx / d, ny = dy / d, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny, p = (m - d) / 2; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p; if (v < 0) { const q = -v * (rule.k || 1.25) + 1.1; a.vx -= nx * q; a.vy -= ny * q; b.vx += nx * q; b.vy += ny * q; Snd.hit(); burst((a.x + b.x) / 2, (a.y + b.y) / 2, 7, ['#ffd23e', '#fff'], 4); shake = Math.min(6, -v); } } }
    const live = cars.filter(k => !k.fall); if (!wait && live.length < 2) { wait = 80; if (live[0]) { const w = live[0].i; sc[w]++; confetti(live[0].x, live[0].y); Snd.score(); toast(NAMES[w] + '!'); if (sc[w] >= GOAL) finish(mode === 1 ? (w ? 'Kaybettin' : 'Kazandın!') : NAMES[w] + ' kazandı!', sc.join(' - ')); } else toast('Berabere!'); }
    if (wait && --wait === 0 && !overT) round();
  },
  background(c) { c.fillStyle = '#1f8fc9'; c.fillRect(0, 0, W, H); c.fillStyle = '#3aa8df'; for (let i = 0; i < 60; i++) c.fillRect((i * 211) % W, (i * 89) % H, 34 + i % 3 * 12, 5); },
  draw(c) {
    circ(c, CX, CY + 16, R, '#0e5f8c'); circ(c, CX, CY + 8, R, '#b5783c'); circ(c, CX, CY, R, rule.fr ? '#dff4ff' : '#7ed36b', DARK, 4); circ(c, CX, CY, R * .66, null, 'rgba(255,255,255,.4)', 4); if (holeR) { circ(c, CX, CY, holeR, '#1f8fc9', DARK, 4); }
    for (const k of cars) { const z = k.fall ? Math.max(0, 1 - k.fall / 30) : 1; if (!z) continue; c.save(); c.translate(k.x, k.y); c.scale(z, z); circ(c, 3, 5, k.r, 'rgba(0,0,0,.2)'); c.rotate(k.a); if (!pic(c, 'carpisan-' + ['turuncu', 'mavi', 'sari', 'yesil'][k.i], 0, 0, k.r * 2 + 4)) { circ(c, 0, 0, k.r, '#2c2c38', DARK, 3); box(c, -k.r * .8, -k.r * .62, k.r * 1.6, k.r * 1.24, 9, COL[k.i], DARK, 3); poly(c, [k.r * .95, 0, k.r * .5, -k.r * .4, k.r * .5, k.r * .4], '#fff', DARK, 3); } c.restore(); head(c, k.x, k.y - 4, k.r * .5 * z, 0, Math.cos(k.a) < 0 ? -1 : 1, COL[k.i], k.on ? 1 : 0); }
    for (let i = 0; i < 4; i++) { box(c, W / 2 - 142 + i * 72, 8, 64, 38, 10, COL[i], DARK, 4); txt(c, sc[i], W / 2 - 110 + i * 72, 28, 26); }
  }
});
