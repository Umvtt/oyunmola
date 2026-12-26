/* What makes each round different. Plain fields change the numbers, on() runs at the start, step() every tick, hit() after a punch lands (may return other damage), miss() when a punch finds nothing. */
const slapSnd = () => { Snd.noise(.07, .55, 2600, 900, 'bandpass', 1.1); Snd.tone(420, 180, .07, 'square', .06); };
const RULES = [
  { id: 'normal', ad: 'Başla!', alt: '' },
  { id: 'cekic', ad: 'Çekiç!', alt: 'Yavaş ama ezer', glove: 'cekic', gr: 1.35, slowG: 1.6, over: 1, dmg: 1.9, say: ['ÇAKTI!', 'ÇİVİ GİBİ!', 'EZDİ!'], snd() { Snd.slam(); Snd.tone(260, 90, .2, 'square', .08); }, hit(b, f, g, d) { f.flat = 46; f.stun = 50; f.vL = -40; f.squash(-.48, PI / 2); quake(18); puff(f.x, FL, 10); return d; } },
  { id: 'balik', ad: 'Balık tokadı!', alt: 'Şap şap şap', glove: 'balik', gr: 1.1, dmg: .3, say: ['ŞAP!'], snd: slapSnd, hit(b, f, g, d) { g.st = 5; g.m = 0; g.n2 = 0; f.stun = 46; f.vx *= .3; return d; },
    slap(b, g) { const f = foeOf(b); g.m++; const k = Math.cos(g.m * .42), side = k > 0 ? 1 : -1; g.x += (f.hx + k * 96 - g.x) * .6; g.y += (f.hy - 14 + Math.sin(g.m * .84) * 24 - g.y) * .6; g.a = side > 0 ? 2.4 : .7; if (f.off || g.n2 > 3 || M.wait) { g.st = 3; g.m = 0; return; } if (side !== g.side && g.side) { g.n2++; f.push(-side * 13, -2); f.vha -= side * .2; f.squash(-.34, 0); f.dmg += .035 + g.pow * .05; slapSnd(); freeze(3); quake(6); sparks(f.hx - side * 40, f.hy, 7); word('ŞAP!', f.hx - side * 70, f.hy - 60 - g.n2 * 12, 28, '#9fe8ff', 26); if (f.dmg >= 1) { g.st = 3; g.m = 0; knockout(f, b, -side, 1); } } g.side = side; } },
  { id: 'cift', ad: 'Çift eldiven!', alt: 'Biri olmazsa öbürü', two: 1, dmg: .68 },
  { id: 'lastik', ad: 'Lastik zemin!', alt: 'Kutular zıplar', rubber: 1 },
  { id: 'takas', ad: 'Uçan kafalar!', alt: 'Kutular değişir', step(m) { if (m.wait) return; m.swapT++; if (m.swapT === 200) { word('HOOOP!', W / 2, 150, 44, '#7be495', 50); Snd.tone(300, 900, .5, 'triangle', .12); } if (m.swapT > 236 && m.men.every((q) => !q.off && !q.fly)) { m.swapT = 0; swapHeads(m); } } },
  { id: 'uzun', ad: 'Upuzun yaylar!', alt: '', len: 142, long: 26 },
  { id: 'minik', ad: 'Minik kafalar!', alt: 'Vurması zor', head: .56, gr: .9, dmg: 1.25 },
  { id: 'dev', ad: 'Dev kafalar!', alt: '', head: 1.42, dmg: .85, near: 215 },
  { id: 'buz', ad: 'Buz pisti!', alt: 'Kutular kayar', ice: 1, kb: 1.15 },
  { id: 'ay', ad: 'Ay\'dayız!', alt: 'Her şey yavaş uçar', moon: 1, kb: .8 },
  { id: 'yakin', ad: 'Burun buruna!', alt: 'Kaçacak yer yok', near: 88, kb: .12, close: 178, dmg: .8 },
  { id: 'karanlik', ad: 'Elektrik gitti!', alt: 'Gözlere vur', dark: 1 },
  { id: 'bumerang', ad: 'Bumerang!', alt: 'Dönerse saklan', boom: 1, dmg: 1.1, miss(b, g) { g.st = 6; g.m = 0; g.vx = b.dir * 15; g.vy = -3; g.lane = FL - BH - b.L0 - b.hr; b.lock = 0; Snd.throw(); },
    back(b, g) { g.m++; const home = g.m > 5, bx = b.x - b.dir * 140; if (g.m % 9 === 0) Snd.noise(.09, .1, 900, 1700, 'bandpass', 2); g.vx += (home ? -b.dir : 0) * 1.9; g.vx = clamp(g.vx, -15, 15); g.vy += (g.lane - g.y) * .05; g.vy *= .8; g.x += g.vx; g.y += g.vy; g.a += .5 * b.dir; const f = b, o = foeOf(b); if (g.m < 3) g.back = 0;
      if (home && !g.back && !o.off && !o.fly && !M.wait && g.vx * b.dir < 0 && hyp(o.hx - g.x, o.hy - g.y) < o.rad + g.R * .6) { g.back = 1; o.dmg += .13; o.push(-b.dir * 14, -4); o.squash(-.35, 0); o.stun = 14; o.held = false; o.ch = 0; freeze(4); quake(7); Snd.punch(.7); sparks(g.x, g.y, 10); say('ARKADAN!', o.hx, o.hy - 90, 32, '#7be495'); if (o.dmg >= 1) { g.st = 3; g.m = 0; return knockout(o, b, -b.dir, .5); } }
      if (home && !f.off && !f.fly && hyp(f.hx - g.x, f.hy - g.y) < f.rad + g.R * .7) { f.dmg += .17; f.push(-b.dir * 16, -5); f.squash(-.4, 0); f.stun = 20; f.held = false; f.ch = 0; freeze(5); quake(9); Snd.punch(.8); Snd.bonk(); sparks(g.x, g.y, 14); word('KENDİNE!', f.hx, f.hy - 80, 34, '#ff9d3c'); g.st = 3; g.m = 0; if (f.dmg >= 1) knockout(f, foeOf(f), -b.dir, .5); } else if ((g.x - bx) * b.dir < 0 || g.m > 130 || M.wait) { g.st = 3; g.m = 0; } } },
  { id: 'pasta', ad: 'Pasta savaşı!', alt: 'Üç pasta yeter', glove: 'pasta', gr: 1.15, say: ['ŞLAP!', 'KREMA!'], snd() { Snd.splat(); Snd.noise(.3, .3, 500, 150); }, hit(b, f, g) { f.cream++; bits(f.hx, f.hy, 22, ['#fff', '#fff3df', '#ff9ec4', '#e0303a'], 9, .3, 11, 55); return .34; } },
  { id: 'tek', ad: 'Tek yumruk!', alt: 'İlk vuran kazanır', glove: 'altin', on(m) { for (const b of m.men) b.dmg = .62; }, hit: () => 1 },
  { id: 'misafir', ad: 'Davetsiz misafir!', alt: 'Ortadaki kafaya vur', near: 236, close: 440, dmg: 1, on(m) { m.men.push(new Boks({ team: 2, kim: m.guest, kit: 'mor', x: W / 2, dir: pick([-1, 1]), big: 1.06 })); m.men[2].L0 = 104; } }
];
/* the heads change boxes, and take over the spring they land on, good or bad */
function swapHeads(m) {
  const [a, b] = m.men; for (const k of ['x', 'y', 'vx', 'vy', 't', 'vt', 'dir', 'dmg', 'kit', 'g', 'glove', 'warn', 'L']) { const v = a[k]; a[k] = b[k]; b[k] = v; }
  [a, b].forEach((q, i) => { q.fly = { t: 0, n: 36, x: q.hx, y: q.hy, h: i ? 40 : 170 }; q.held = false; q.ch = 0; q.a = .15; q.va = 0; q.stun = q.lock = 0; q.mode = 0; for (const g of q.g) if (g.st) { g.st = 3; g.m = 0; } }); Snd.boing(); Snd.tone(200, 1100, .3, 'triangle', .15);
}
