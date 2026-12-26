// Stack the sliding floors. Whatever hangs over is cut off.
let fl, cur, cam, combo, chips, over, hue; const HH = 34;
Game({
  title: 'Kule Yap', modes: [1], pads: 'half', help: '<div><b>Boşluk</b> veya tık: katı bırak</div><div>Üst üste tam oturt, kule büyüsün!</div>',
  reset() { hue = rnd(0, 360); fl = [{ x: W / 2 - 130, w: 260 }]; cam = 0; combo = 0; chips = []; over = 0; this.next(); bgDirty = true; },
  next() { const l = fl[fl.length - 1], s = fl.length % 2 ? 1 : -1; cur = { w: l.w, x: s > 0 ? -l.w * .4 : W - l.w * .6, v: s * Math.min(10.5, 4.2 + fl.length * .13) }; },
  bot(p, i) { const l = fl[fl.length - 1]; if (Math.abs(cur.x - l.x) < Math.abs(cur.v) * (Math.random() < .5 ? .6 : 1.8)) i.f = 1; },
  step() {
    for (const q of chips) { q.vy += .4; q.x += q.vx; q.y += q.vy; q.a += q.va; } chips = chips.filter(q => q.y < H + cam + 400); cam = mix(cam, Math.max(0, (fl.length - 6) * HH), .1); if (over) return;
    cur.x += cur.v; if (cur.x < -cur.w * .5 && cur.v < 0 || cur.x > W - cur.w * .5 && cur.v > 0) cur.v = -cur.v;
    if (P[0].hit.b) { const l = fl[fl.length - 1], d = cur.x - l.x, y = -fl.length * HH;
      if (Math.abs(d) >= cur.w) { over = 1; chips.push({ x: cur.x, y, w: cur.w, vx: cur.v * .3, vy: 0, a: 0, va: .03 * Math.sign(d), n: fl.length }); Snd.lose(); shake = 9; const s = fl.length - 1; finish(s + ' kat', 'En iyi ' + best('kule', s)); return; }
      if (Math.abs(d) < 7) { combo++; cur.x = l.x; if (combo > 2 && cur.w < 260) { cur.w = Math.min(260, cur.w + 14); cur.x -= 7; } Snd.tone(440 * Math.pow(1.06, Math.min(combo, 14)), .15, 'triangle', .12); burst(cur.x + cur.w / 2, 430 + y + cam, 14, ['#fff', '#ffd23e'], 7); if (combo > 1) toast(combo + 'x TAM!'); }
      else { combo = 0; const w = cur.w - Math.abs(d), cut = Math.abs(d); chips.push({ x: d > 0 ? l.x + l.w : cur.x, y, w: cut, vx: Math.sign(d) * 2, vy: -1, a: 0, va: Math.sign(d) * .06, n: fl.length }); cur.x = Math.max(cur.x, l.x); cur.w = w; Snd.hit(); shake = 3; }
      fl.push({ x: cur.x, w: cur.w }); this.next(); }
  },
  background(c) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2d2a66'); g.addColorStop(.6, '#d4637a'); g.addColorStop(1, '#ffb25c'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.fillStyle = '#ffffffaa'; c.fillRect((i * 191) % W, (i * 67) % 230, 2, 2); } },
  floor(c, x, y, w, n) { if (w < 1) return; const h = (hue + n * 9) % 360; box(c, x, y, w, HH, 4, `hsl(${h} 85% 60%)`, DARK, 4); c.fillStyle = `hsl(${h} 85% 72%)`; c.fillRect(x + 3, y + 3, Math.max(0, w - 6), 5); c.fillStyle = '#fff8d6'; for (let q = x + 12; q < x + w - 18; q += 26) c.fillRect(q, y + 13, 13, 13); },
  draw(c) {
    const Y = n => 430 - n * HH + cam; c.fillStyle = '#5a2f3a'; c.fillRect(0, Y(0) + HH, W, H); c.fillStyle = '#4c2631'; for (let i = 0; i < 14; i++) c.fillRect(i * 72 - 8, Y(0) + HH - 40 - (i * 37 % 60), 60, 40 + (i * 37 % 60));
    for (let i = Math.max(0, fl.length - 18); i < fl.length; i++) this.floor(c, fl[i].x, Y(i), fl[i].w, i); if (!over) { const y = Y(fl.length); c.strokeStyle = '#fff9'; c.lineWidth = 3; c.beginPath(); c.moveTo(cur.x + cur.w / 2, 0); c.lineTo(cur.x + cur.w / 2, y); c.stroke(); this.floor(c, cur.x, y, cur.w, fl.length); }
    for (const q of chips) { c.save(); c.translate(q.x + q.w / 2, 430 + q.y + cam + HH / 2); c.rotate(q.a); this.floor(c, -q.w / 2, -HH / 2, q.w, q.n); c.restore(); } txt(c, fl.length - 1, W / 2, 56, 66);
  }
});
