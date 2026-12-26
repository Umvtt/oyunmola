// Throw darts at the spinning wheel, never hit another dart.
let lv, left, darts, ang, w0, fly, fx, sc, cd, apples, pieces; const CX = W / 2, CY = 205, R = 105, PAL = ['#ff7a1a', '#27a5ff', '#ff5d8f', '#4cd964', '#a06bff', '#ffd23e'];
function level(n) { lv = n; left = 6 + Math.min(6, n >> 1); darts = []; ang = 0; cd = 20; fly = null; apples = []; const k = Math.min(5, n >> 1); for (let i = 0; i < k; i++) darts.push(i * TAU / k + .3); for (let i = 0; i < 1 + n % 3; i++) apples.push({ a: rnd(0, TAU) }); w0 = rnd(0, 9); if (n > 1) toast('Seviye ' + n); }
const speed = () => { const b = .026 + Math.min(.026, lv * .003); return lv % 3 === 1 ? b : lv % 3 === 2 ? b * (1 + Math.sin(tick * .02 + w0) * .75) : b * 1.35 * Math.sin(tick * .013 + w0); };
Game({
  title: 'Dart Çarkı', modes: [1], pads: 'half', help: '<div><b>Boşluk</b> veya tık: dart at</div><div>Diğer dartlara çarpma, elmaları vur!</div>',
  reset() { sc = 0; pieces = []; level(1); }, hitA: () => ((Math.PI / 2 - ang) % TAU + TAU) % TAU,
  bot(p, i) { if (cd || fly || !left) return; const a = this.hitA() - speed() * 9; if (darts.every(d => Math.abs(angDiff(d, a)) > .3) && Math.random() < .1) i.f = 1; },
  step() {
    ang += speed(); if (cd) cd--; for (const q of pieces) { q.vy += .4; q.x += q.vx; q.y += q.vy; q.a += q.va; } pieces = pieces.filter(q => q.y < H + 60); if (overT) return;
    if (P[0].hit.b && !fly && left && !cd) { fly = { y: 470 }; left--; Snd.tone(600, .07, 'triangle', .08, 900); }
    if (fly) { fly.y -= 30; if (fly.y < CY + R + 14) { const a = this.hitA(); fly = null; if (darts.some(d => Math.abs(angDiff(d, a)) < .155)) { Snd.boom(); shake = 12; pieces.push({ x: CX, y: CY + R + 40, vx: rnd(-5, 5), vy: -6, a: 0, va: .4 }); const b = best('dart', sc); finish(sc + ' puan', 'Seviye ' + lv + '   En iyi ' + b); return; } darts.push(a); sc++; shake = 3; Snd.hit(); burst(CX, CY + R, 7, ['#e0a45e', '#fff'], 4); for (const q of apples) if (!q.t && Math.abs(angDiff(q.a, a)) < .2) { q.t = 1; sc += 3; Snd.coin(); burst(CX, CY + R + 16, 14, ['#ff4b3e', '#fff', '#4cd964'], 6); }
      if (!left) { Snd.score(); shake = 9; for (const d of darts) pieces.push({ x: CX + Math.cos(d + ang) * R, y: CY + Math.sin(d + ang) * R, vx: Math.cos(d + ang) * 6, vy: Math.sin(d + ang) * 6 - 4, a: d, va: rnd(-.3, .3) }); burst(CX, CY, 40, [PAL[lv % 6], '#fff', '#e0a45e'], 9, .2, 12, 60); sc += 2; level(lv + 1); } } }
  },
  dart(c, col) { if (pic(c, 'dart', 30, 0, 62, 0, -1)) return; limb(c, [0, 0, 26, 0], 4, '#dfe3ee'); limb(c, [24, 0, 44, 0], 8, col); poly(c, [42, 0, 60, -11, 56, 0, 60, 11], '#fff', DARK, 3); },
  background(c) { c.fillStyle = '#3b1f4a'; c.fillRect(0, 0, W, H); c.fillStyle = '#48275a'; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; c.beginPath(); c.moveTo(CX, CY); c.arc(CX, CY, 800, a, a + TAU / 32); c.fill(); } },
  draw(c) {
    const col = PAL[lv % 6]; c.save(); c.translate(CX, CY); c.rotate(ang); for (const d of darts) { c.save(); c.rotate(d); c.translate(R - 12, 0); this.dart(c, '#ff7a1a'); c.restore(); } for (const q of apples) if (!q.t) { c.save(); c.rotate(q.a); if (pic(c, 'meyve-elma', R + 15, 0, 32, Math.PI / 2, 1, 16)) { c.restore(); continue; } circ(c, R + 15, 0, 15, '#ff4b3e', DARK, 3.5); circ(c, R + 19, -5, 4, '#ffb3a8'); limb(c, [R + 28, 0, R + 36, 3], 3, '#4cd964'); c.restore(); } if (!pic(c, 'hedef', 0, 0, R * 2 + 5)) { circ(c, 0, 0, R, '#e0a45e', DARK, 5); circ(c, 0, 0, R * .82, col, DARK, 3); circ(c, 0, 0, R * .55, '#fff', DARK, 3); circ(c, 0, 0, R * .3, col, DARK, 3); c.fillStyle = DARK; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.fillRect(R * .84, -1.5, R * .14, 3); } } c.restore(); head(c, CX, CY, 26, 0, 1, col, overT ? -1 : 1);
    c.save(); if (fly) { c.translate(CX, fly.y); c.rotate(Math.PI / 2); this.dart(c, '#ff7a1a'); } else if (left && !overT) { c.translate(CX, 460 + cd); c.rotate(Math.PI / 2); this.dart(c, '#ff7a1a'); } c.restore(); for (const q of pieces) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); this.dart(c, '#ff7a1a'); c.restore(); }
    for (let i = 0; i < left; i++) { c.save(); c.translate(40, 500 - i * 26); this.dart(c, '#ff7a1a'); c.restore(); } txt(c, sc, 40, 44, 46, '#fff', 'left'); txt(c, 'Seviye ' + lv, 40, 84, 20, '#ffd23e', 'left');
  }
});
