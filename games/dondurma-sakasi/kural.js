'use strict';
/* What makes each round different. Numbers change the duel, hooks add things to it:
   on() at the start, step() every tick, touch() when a hand arrives (return a reason to make it a miss), draw() on top, under() behind the hands.
   safe = length of the tricks, open = ticks that leave the cone hanging. T = time a hand needs. loose = tricks for nothing before the scoop falls. */
const RULES = [
  { id: 'normal', ad: 'Başla!', alt: '' },
  { id: 'uc', ad: 'Üç külah!', alt: 'Biri dondurma, ikisi şaka', cones: 3, amp: .7, loose: 4, drain: .65, T: .708 },
  { id: 'dev', ad: 'Dev top!', alt: 'Ağır, kolay düşer', big: 1.75, speed: .62, safe: 1.35, open: 10, loose: 2, T: 1.05 },
  { id: 'uzun', ad: 'Upuzun sopa!', alt: 'Yakından geçerken kap', amp: 1.75, speed: 1.45, near: -30, T: 1.02 },
  { id: 'kedi', ad: 'Kedi de istiyor!', alt: 'Zıplayınca kaçır', loose: 4, open: 7, T: 1.15,
    on(M) { M.cat = { x: W / 2, y: 0, t: 0, st: 0, n: 130, vy: 0, a: 0 }; },
    step(M) {
      const k = M.cat, c = M.cone; k.t++; if (k.st === 0) { k.x += clamp(clamp(c.x, 330, 630) - k.x, -1.6, 1.6); if (k.t > k.n) { k.st = 1; k.t = 0; } }
      else if (k.st === 1) { if (k.t === 1) ses('miyav'); if (k.t > 30) { k.st = 2; k.t = 0; k.vy = -Math.sqrt(1.24 * clamp(CART - 52 - c.y, 50, 230)); k.vx = clamp((c.x + c.vx * 8 + rnd(-95, 95) - k.x) / (-k.vy / .62), -6, 6); ses('zipla'); } }
      else if (k.st === 2) { k.vy += .62; k.y += k.vy; k.x += k.vx; if (k.y > 0 && k.vy > 0) { k.y = 0; k.st = 0; k.t = 0; k.n = rnd(130, 200); ses('kon'); }
        if (M.ph === 'oyna') { const kx = k.x, ky = CART - 60 + k.y, p = M.cu; if (!inTrick() && k.vy > -5 && k.vy < 4 && hyp(c.x - kx, c.y - ky) < 50) { k.got = 1; k.t = 0; win(M.c, 'kedi'); } else if (p.G && p.G.kind < 3 && p.G.t > 8 && hyp(p.h[0].x - kx, p.h[0].y - ky) < 52) { say('TIRMIK!', 42, '#ffb14a'); miss('kedi'); } } }
    } },
  { id: 'dil', ad: 'Kurbağa dili!', alt: 'El yok, dil var', tongue: 1, T: .92, reach: 1.25, amp: 1.15 },
  { id: 'ari', ad: 'Arı geldi!', alt: 'Arı konunca dokunma', loose: 4, T: .95,
    on(M) { M.bee = { x: W / 2, y: 60, on: 0, t: 0, n: 80, a: 0 }; },
    step(M) { const b = M.bee, c = M.cone, p = M.cu; b.t++; b.a += .11; let tx = c.x + Math.cos(b.a) * 95, ty = c.y - 20 + Math.sin(b.a * 1.7) * 60, k = .12; if (b.on === 1) { tx = c.x; ty = c.y - 66; k = .5; if (b.t > b.n) { b.on = 0; b.t = 0; b.n = rnd(60, 110); } if (inTrick()) { b.on = 2; b.t = 0; ses('vizz'); say('VIZZZ!', 40); } } else if (b.on === 2) { const f = p.face('n'); tx = f[0]; ty = f[1] - 10; k = .22; p.ha += Math.sin(b.t * .9) * .05; if (b.t > 55) { b.on = 0; b.t = 0; b.n = rnd(50, 90); } } else if (b.t > b.n && !M.trick) { b.on = 1; b.t = 0; b.n = rnd(60, 95); ses('vizz'); } b.x += (tx - b.x) * k; b.y += (ty - b.y) * k; },
    touch(M) { return M.bee.on === 1 ? 'ari' : ''; }, busy(M) { return M.bee.on === 2; } },
  { id: 'ikiel', ad: 'İki el birden!', alt: 'İkisinden de kaçır', twin: 10, safe: 1.12, open: 9, T: 1.08 },
  { id: 'minik', ad: 'Minik satıcı!', alt: 'Tezgâhta koşar', mini: .58, amp: .6, safe: .9, open: 11, loose: 4, near: -10, T: .95 },
  { id: 'hik', ad: 'Hıçkırık!', alt: 'Eller kendi oynar', T: 1.06, on(M) { M.hik = 60; },
    step(M) { if (M.ph !== 'oyna' || --M.hik > 0) return; M.hik = rnd(46, 96) | 0; const p = Math.random() < .75 ? M.cu : M.se; if (p === M.cu ? p.G : M.trick) return; p.vsq += .16; p.vy -= 5; word('HIK!', p.head().x + p.dir * 90, p.head().y - 90, 36, '#bfe9ff', 34); ses('hik'); if (p === M.cu) startGrab(2); else { startTrick(1); } } },
  { id: 'sicak', ad: 'Cehennem sıcağı!', alt: 'Her şey çok hızlı', drain: 1.9, loose: 2, speed: 1.35, hot: 1, T: 1.05, step(M) { if (M.t % 5 === 0) drip(); if (M.t % 9 === 0) for (const p of M.men) sweat(p); } },
  { id: 'karanlik', ad: 'Elektrik gitti!', alt: '', dark: 1 },
  { id: 'lastik', ad: 'Lastik kol!', alt: 'Her yere uzanır', rubber: 1, reach: 2, T: 1.17, amp: 1.5 },
  { id: 'aci', ad: 'Acı biberli!', alt: 'Kırmızıyken dokunma', loose: 4, drain: .8, T: .82, on(M) { M.hot = 0; M.hotT = 90; },
    step(M) { if (--M.hotT <= 0) { M.hot = 1 - M.hot; M.hotT = M.hot ? rnd(36, 58) : rnd(90, 150); ses('degis'); sparks(M.cone.x, M.cone.y - 30, 8, M.hot ? '#ff5a2a' : '#fff'); } if (M.hot && Loop.tick % 3 === 0) flame(M.cone.x + rnd(-20, 20), M.cone.y - 66, 9); }, touch(M) { return M.hot ? 'aci' : ''; } },
  { id: 'kapis', ad: 'Kim kapar?', alt: 'Dondurma çıkınca bas', duel: 1 },
  { id: 'degis', ad: 'Değiş tonton!', alt: 'Roller hep değişir', hearts: 2, loose: 2, step(M) { if (M.ph === 'oyna' && !M.cu.G && !M.trick && M.t > M.swapAt) swapRoles(); }, on(M) { M.swapAt = 250; } }
];
