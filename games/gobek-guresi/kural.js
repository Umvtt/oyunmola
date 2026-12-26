/* What makes each round different. Fields change the world, on() runs at the start, step() every tick, draw() on top.
   Fields: g gravity, slip (1 = normal, more = slides further), stick (honey), size [a, b], bounce, L tray half length, tip how easily the tray tips,
   fuse [min, max] ticks until a belly goes off, homing (a burst belly flies at the rival), out (spinning tray pushes outwards), rope, float, head, worth. */
const RULES = [
  { id: 'normal', ad: 'Başla!', alt: '' },
  { id: 'bal', ad: 'Bal döküldü!', alt: 'Yapış yapış', stick: 1, tray: '#ffb21e' },
  { id: 'devcuce', ad: 'Dev ve cüce!', alt: '', on(M) { M.big = pick([0, 1]); }, size: [1.24, .72] },
  { id: 'baklava', ad: 'Baklava yağdı!', alt: 'Ye, şişmanla', step(M) { if (M.t % 42 === 20 && !M.wait && M.items.length < 6) drop('baklava', PV.x + rnd(-.75, .75) * M.L); } },
  { id: 'yay', ad: 'Yaylı göbekler!', alt: 'İki kat sekersin', bounce: 1.55 },
  { id: 'ay', ad: 'Ay\'dayız!', alt: 'Yer çekimi az', g: .22 },
  { id: 'amca', ad: 'Pala Amca geldi!', alt: 'Herkesi iter', on(M) { M.men.push(new Pehlivan({ team: 2, kim: 'koca', kit: 'siyah', s: 1.12, x: PV.x, y: -330, dir: pick([-1, 1]), biyik: 1, kemer: 'altin' })); } },
  { id: 'roket', ad: 'Roket göbek!', alt: 'Bırakma, patlat', fuse: [44, 52], homing: 1 },
  { id: 'yag', ad: 'Yağlı tepsi!', alt: 'Kaymamaya bak', slip: 2.4, tray: '#fff2a8' },
  { id: 'donen', ad: 'Tepsi dönüyor!', alt: 'Kenara savurur', out: .00105 },
  { id: 'karpuz', ad: 'Karpuz yağmuru!', alt: 'Kafanı koru', step(M) { if (M.t % 48 === 30 && !M.wait) drop('karpuz', PV.x + rnd(-1, 1) * M.L * .95); } },
  { id: 'ip', ad: 'Göbek göbeğe bağlı!', alt: 'Uçan geri gelir', rope: 215 },
  { id: 'balon', ad: 'Balon günü!', alt: 'Basılı tut, uç', float: 1, fuse: [130, 160], g: .4 },
  { id: 'kisa', ad: 'Küçük tepsi!', alt: 'Tek vuruş yeter', L: 205 },
  { id: 'tahta', ad: 'Tahterevalli!', alt: 'Zıpla, onu fırlat', tip: 1.5, throw: 2.1 },
  { id: 'hik', ad: 'Hıçkırık tuttu!', alt: 'Zamansız zıplarsın', step(M) { if (M.wait) return; for (const p of M.men) if (p.team < 2 && --p.hik < 0) hiccup(p); } },
  { id: 'kafa', ad: 'Koca kafalar!', alt: 'Kafa da vurur', head: 1.7 },
  { id: 'altin', ad: 'Altın tur!', alt: '2 sayı', worth: 2 }
];
/* things that fall from the sky */
function drop(k, x) { M.items.push({ k, x, y: -40, vx: 0, vy: 1, a: rnd(0, 6), va: rnd(-.08, .08), r: k === 'karpuz' ? 25 : 17, on: 0, u: 0, vu: 0, t: 0 }); }
function items() {
  const cs = Math.cos(M.th), sn = Math.sin(M.th);
  for (let i = M.items.length; i--;) {
    const f = M.items[i]; f.t++; let gone = false;
    if (f.on) { f.vu = (f.vu + sn * (f.k === 'karpuz' ? .42 : .12)) * (f.k === 'karpuz' ? .99 : .9); f.u += f.vu; f.a += f.vu / f.r; f.x = PV.x + f.u * cs + sn * f.r; f.y = PV.y + f.u * sn - cs * f.r; if (Math.abs(f.u) > M.L) { f.on = 0; f.off = 1; f.vx = f.vu; f.vy = 0; } if (f.k === 'baklava') f.a *= .8; }
    else { f.vy += .3; f.x += f.vx; f.y += f.vy; f.a += f.va; const u = (f.x - PV.x) * cs + (f.y - PV.y) * sn, h = (f.x - PV.x) * sn - (f.y - PV.y) * cs; if (!f.off && Math.abs(u) < M.L && h < f.r && f.vy > 0) { f.on = 1; f.u = u; f.vu = 0; M.w += f.vy * u / M.L * .00035; Snd.land(.7); if (f.k === 'karpuz') quake(3); } if (f.y > SY) { splash(f.x, .4); gone = true; } }
    for (const p of M.men) if (!gone && (p.mode === 'yer' || p.mode === 'hava')) {
      const h = p.headAt(), body = hyp(p.x - f.x, p.y - f.y) < p.r + f.r * .8, head = hyp(h.x - f.x, h.y - f.y) < h.r + f.r;
      if (f.k === 'baklava' && (body || head)) { gone = true; p.fat = Math.min(1.5, p.fat + .13); p.bump(.12); Ses.yut(); word(pick(['NAM!', 'HAM!', 'OH OH!']), h.x, h.y - 60, 26, '#ffd23e'); bits(f.x, f.y, 9, ['#d98a2b', '#8fbf4a', '#ffe1a0'], 5, .25, 6, 30); if (p.team === 0) count('baklava'); }
      else if (f.k === 'karpuz' && head && !f.on && f.vy > 2) { gone = true; smash(f); squashed(p, 42); word('TOK!', h.x, h.y - 50, 32, '#ff6b5e'); Ses.tok(); }
      else if (f.k === 'karpuz' && body && f.on && Math.abs(f.vu) > 1.6) { gone = true; smash(f); p.fly(sgn(f.vu) * 5, -4, 30); }
    }
    if (gone || f.y > H + 60) M.items.splice(i, 1);
  }
}
function smash(f) { Ses.splat(); quake(7); ring(f.x, f.y, 80, '#ff5a5a'); bits(f.x, f.y, 24, ['#ff4242', '#ff6b5e', '#2f8f3a', '#1b1310'], 9, .28, 10, 50); }
function hiccup(p) { p.hik = rnd(70, 150); if (p.mode !== 'yer' || p.ko || p.rise) return; const h = p.headAt(); word('HIK!', h.x, h.y - 60, 30, '#8fe3ff'); Ses.hik(); p.pop = 14; p.vhy = -7; if (p.ch > 12) launch(p); else { p.ch = 0; hop(p, .8); } }
