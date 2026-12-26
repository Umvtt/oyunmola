/* What makes each round different. Fields change the world, on() runs at the start, step() every tick,
   floor() draws on the roof under the players, draw() on top of them. */
const RULES = [
  { id: 'normal', ad: 'Başla!', alt: '' },
  { id: 'islak', ad: 'Islak zemin!', alt: 'Fren yok', fr: .9955, wet: 1 },
  { id: 'minik', ad: 'Minicik çatı!', alt: '', A: 215, B: 142 },
  { id: 'dev', ad: 'Dev ve cüce!', alt: '', on(M) { M.big ^= 1; M.men.forEach((p, i) => p.size(i === M.big ? 1.42 : .76)); } },
  { id: 'cift', ad: 'Çift tüp!', alt: 'İki kat güç', kick: 1.42, tubes: 2, fill: 1.5 },
  { id: 'kafa', ad: 'Balon kafa!', alt: 'Kafalar zıplatır', head: 1.75, bounce: 1.45 },
  { id: 'topac', ad: 'Topaç!', alt: 'Çok hızlı dönüyorsun', spin: 1.95, bounce: 1.15 },
  { id: 'zipla', ad: 'Zıplayan sandalye!', alt: 'Kafasına in', hop: 1 },
  { id: 'delik', ad: 'Ortada delik!', alt: '', hole: 82 },
  { id: 'sonsuz', ad: 'Bitmeyen tüp!', alt: 'Basılı tut, uç', endless: 1 },
  { id: 'lastik', ad: 'Lastikle bağlısınız!', alt: '', step(M) {
      const [a, b] = M.men; if (a.fall || b.fall) return; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, f = Math.max(0, d - 250) * .0026; M.pull = f; a.vx += dx / d * f / a.m; a.vy += dy / d * f / a.m; b.vx -= dx / d * f / b.m; b.vy -= dy / d * f / b.m; if (f > .7 && M.t % 16 === 0) SES.gerildi();
    }, floor(M, c) { const [a, b] = M.men; if (a.fall > 20 || b.fall > 20) return; const x = sx(a.x), y = sy(a.y) - 46, x2 = sx(b.x), y2 = sy(b.y) - 46, d = hyp(x2 - x, y2 - y), sag = Math.max(0, 200 - d) * .4, w = clamp(15 - d / 42, 4, 13); c.lineCap = 'round'; for (const [col, k] of [['#7a1430', w + 5], ['#ff5d8f', w]]) { c.strokeStyle = col; c.lineWidth = k; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2, (y + y2) / 2 + sag, x2, y2); c.stroke(); } } },
  { id: 'kenar', ad: 'Zıplatan kenar!', alt: 'Yanlar seni geri atar', rails: 1, draw() {}, floor(M, c) { for (const s of [-1, 1]) { const x = sx(s * M.roof.A) - s * 8, k = (M.rail && M.rail[s > 0 ? 1 : 0]) || 0, y0 = sy(-M.roof.B * .8), y1 = sy(M.roof.B * .8), off = -s * Math.sin(k * .9) * k; for (const [col, w] of [['#5a1230', 22], ['#ff4f86', 15], ['#ffb3cd', 4]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y0 - 16); c.quadraticCurveTo(x + off * 2.4, (y0 + y1) / 2 - 16, x, y1 - 16); c.stroke(); } if (M.rail && k > 0) M.rail[s > 0 ? 1 : 0] = Math.max(0, k - .7); } } },
  { id: 'karanlik', ad: 'Elektrik gitti!', alt: 'Kenarı unutma', dark: 1 },
  { id: 'supurge', ad: 'Robot süpürge!', alt: 'Kızdırma', on(M) { M.robot = { x: 0, y: -120 * pick([-1, 1]), vx: 0, vy: 0, a: rnd(0, TAU), t: 0, r: 46, go: 0, sq: 0 }; }, step: robotStep, items: (M) => [M.robot], one(c, b) { const k = b.go ? 1 + Math.sin(b.t * .9) * .05 : 1; softShadow(c, sx(b.x), sy(b.y) + 4, 50, 24, .3); c.save(); c.translate(sx(b.x) + (b.t > 100 && !b.go ? rnd(-3, 3) : 0), sy(b.y) - 12); c.scale((b.vx < 0 ? -1 : 1) * k * (1 + b.sq), k * (1 - b.sq)); c.drawImage(robotPic(), -52, -38, 104, 74); c.restore(); } },
  { id: 'karpuz', ad: 'Dev karpuz!', alt: 'Rakibine yuvarla', on(M) { M.melon = { x: 0, y: 0, vx: 0, vy: 0, a: 0, r: 47, hp: 6, z: 300, vz: 0 }; }, step: melonStep, items: (M) => (M.melon ? [M.melon] : []), one(c, b) { softShadow(c, sx(b.x), sy(b.y) + 4, 44 * (b.z > 0 ? .6 : 1), 20, .3); c.save(); c.translate(sx(b.x), sy(b.y) - 40 - b.z); c.rotate(b.a); c.drawImage(melonPic(), -50, -50, 100, 100); if (b.hp < 4) { c.strokeStyle = '#ff5a5a'; c.lineWidth = 5; c.beginPath(); c.moveTo(-20, -30); c.lineTo(-6, -12); c.lineTo(-18, 2); if (b.hp < 3) { c.moveTo(16, 34); c.lineTo(8, 14); c.lineTo(24, 2); c.lineTo(14, -14); } c.stroke(); } c.restore(); } },
  { id: 'firtina', ad: 'Dev vantilatör!', alt: '', on(M) { M.wind = pick([-1, 1]); M.blow = 0; }, step(M) {
      if (M.t % 230 === 0) { M.wind *= -1; M.blow = 0; word('ÖBÜR TARAF!', W / 2, 150, 28, '#bfe9ff'); } M.blow = Math.min(1, M.blow + .02); for (const p of M.men) if (!p.fall && !p.tee) p.vx += M.wind * .062 * M.blow / p.m; if (M.t % 24 === 0) SES.ruzgar(); if (M.t % 3 === 0 && FX.length < 110) FX.push({ k: 1, x: M.wind > 0 ? 60 : W - 60, y: rnd(150, 470), vx: M.wind * rnd(15, 26), vy: rnd(-.4, .4), g: 0, s: 2.4, t: 0, m: 46, c: 'rgba(255,255,255,.55)' });
    }, floor(M, c) { for (const s of [-1, 1]) { const x = W / 2 + s * 436, on = M.wind === -s; M['fan' + s] = (M['fan' + s] || 0) + (Loop.on ? (on ? .55 * M.blow : .03) : 0); c.save(); c.translate(x + (on ? rnd(-1.5, 1.5) : 0), 204); c.scale(s, 1); c.drawImage(fanPic(), -65, -75, 130, 150); c.save(); c.translate(0, -13); c.rotate(M['fan' + s]); c.drawImage(bladePic(), -52, -52, 104, 104); c.restore(); c.drawImage(cagePic(), -65, -75, 130, 130); c.restore(); } } },
  { id: 'egik', ad: 'Çatı sallanıyor!', alt: '', tilt: 1, step(M) { M.tl = Math.sin(M.t * .017) * Math.min(1, M.t / 90) * (M.side || (M.side = pick([-1, 1]))); for (const p of M.men) if (!p.fall && !p.tee) p.vx += M.tl * .085; if (M.t % 92 === 0) SES.gicirti(); } },
  { id: 'bomba', ad: 'Bomba sende!', alt: 'Çarp, ona geçsin', on(M) { M.bomb = { own: pick([0, 1]), fuse: 60 * 9, cd: 40 }; }, step(M) {
      const b = M.bomb; if (!b || M.wait) return; if (b.cd) b.cd--; b.fuse--; if (b.fuse % (b.fuse < 150 ? 10 : 36) === 0) SES.tik(); const p = M.men[b.own]; if (p.fall) { M.bomb = null; return; }
      if (!b.fuse) { M.bomb = null; SES.patlama(); quake(24); freeze(6); zoom(p, 1.25, 40); ring(sx(p.x), sy(p.y) - 60, 240, '#ffd23e'); ring(sx(p.x), sy(p.y) - 60, 130, '#fff'); bits(sx(p.x), sy(p.y) - 60, 36, ['#ffd23e', '#ff7a1a', '#ff4b1f', '#5b4a44'], 14, .2, 12, 60); for (let i = 0; i < 16; i++) flame(sx(p.x) + rnd(-40, 40), sy(p.y) - 50 + rnd(-40, 40), 26); word('BUM!', sx(p.x), sy(p.y) - 150, 60, '#ffd23e', 70); p.soot = 1; edge(p.x, p.y); const a = Math.atan2(ED.ny, ED.nx) + rnd(-.3, .3); p.vx = Math.cos(a) * 12; p.vy = Math.sin(a) * 10; p.vz = 7; p.z = 3; p.stun = 200; p.sw = .5; p.hurt = 300; }
    }, top(M, c, p) { const b = M.bomb; if (!b || M.men[b.own] !== p) return; const k = 1 + Math.max(0, Math.sin(M.t * (b.fuse < 150 ? .6 : .2))) * .12; c.save(); c.translate(0, -158); c.scale(k, k); c.drawImage(bombPic(), -27, -40, 54, 62); c.restore(); text(c, Math.ceil(b.fuse / 60), 0, -156, 21, b.fuse < 150 ? '#ff5a3c' : '#fff', 'center', null); if (Loop.on) flame(sx(p.x) + 12, sy(p.y) - 196 * p.s, 5); } },
  { id: 'marti', ad: 'Martı saldırısı!', alt: '', on(M) { M.gulls = []; }, step(M) {
      if (M.t % 100 === 40 && M.gulls.length < 9) { const s = pick([-1, 1]), y = rnd(-130, 130); for (let i = 0; i < 3; i++) M.gulls.push({ x: -s * (560 + i * 70), y: y + (i - 1) * 62, vx: s * rnd(4.6, 5.6), t: i * 9, hit: 0 }); SES.marti(); }
      for (let i = M.gulls.length; i--;) { const g = M.gulls[i]; g.x += g.vx; g.t++; if (Math.abs(g.x) > 760) { M.gulls.splice(i, 1); continue; } if (!g.hit) for (const p of M.men) if (!p.fall && p.z < 40 && hyp(p.x - g.x, p.y - g.y) < p.r + 20) { g.hit = 1; p.vx += sgn(g.vx) * 3.2 / p.m; p.sd *= -1; p.hurt = Math.max(p.hurt, 30); p.vha += sgn(g.vx) * .25; bits(sx(p.x), sy(p.y) - 100, 9, ['#fff', '#e9eef4', '#cfd8e2'], 5, .05, 8, 60); SES.tokat(); word('GAK!', sx(p.x), sy(p.y) - 150, 26, '#fff'); } }
    }, draw(M, c) { for (const g of M.gulls) { c.save(); c.translate(sx(g.x), sy(g.y) - 84 + Math.sin(g.t * .2) * 6); c.scale(1.25, 1.25 * (.72 + Math.sin(g.t * .5) * .4)); c.drawImage(gullPic(), -35, -23, 70, 46); c.restore(); } } }
];

/* the robot wanders, then picks somebody and rams */
function robotStep(M) {
  const b = M.robot; b.t++; b.sq *= .85; const near = M.men.filter((p) => !p.fall).sort((p, q) => hyp(p.x - b.x, p.y - b.y) - hyp(q.x - b.x, q.y - b.y))[0];
  if (b.go) { b.go--; b.vx *= .985; b.vy *= .985; } else if (b.t > 135 && near && !M.wait) { const p = (M.lastRam = M.men[M.lastRam ? 0 : 1].team) === 0 ? M.men[0] : M.men[1], q = p.fall ? near : p, d = hyp(q.x - b.x, q.y - b.y) || 1; b.vx = (q.x - b.x) / d * 7.4; b.vy = (q.y - b.y) / d * 7.4; b.go = 62; b.t = 0; SES.robot(); word('VIZZZ!', sx(b.x), sy(b.y) - 70, 28, '#ff6a4a'); } else { b.a += rnd(-.12, .12); b.vx = mix(b.vx, Math.cos(b.a) * 1.7, .06); b.vy = mix(b.vy, Math.sin(b.a) * 1.7, .06); if (b.t > 100) { b.vx *= .8; b.vy *= .8; } }
  b.x += b.vx; b.y += b.vy; edge(b.x, b.y); if (ED.d > -34) { const n = b.vx * ED.nx + b.vy * ED.ny; b.x -= ED.nx * (ED.d + 34); b.y -= ED.ny * (ED.d + 34); if (n > 0) { b.vx -= 1.7 * n * ED.nx; b.vy -= 1.7 * n * ED.ny; b.a += PI + rnd(-.6, .6); } }
  for (const p of M.men) shove(p, b, 3, b.go ? 4.2 : 1.6);
}
function melonStep(M) {
  const b = M.melon; if (!b) return; if (b.z > 0) { b.vz -= .8; b.z += b.vz; if (b.z <= 0) { b.z = 0; quake(9); SES.guum(); puff(sx(b.x), sy(b.y), 8); } else return; }
  if (b.out) { b.z -= (b.vz += .6); if (b.z < -500) M.melon = null; b.x += b.vx; b.y += b.vy; return; }
  b.vx *= .991; b.vy *= .991; b.x += b.vx; b.y += b.vy; b.a += b.vx * .02; edge(b.x, b.y); if (ED.d > 6) { b.out = 1; b.vz = 0; word('KARPUUUZ!', sx(b.x), sy(b.y) - 60, 28, '#ff8a8a'); return; }
  for (const p of M.men) { const f = shove(p, b, 1.25, 1.5); if (f > 4.4 && --b.hp <= 0) { splat(M, b); M.melon = null; return; } }
}
function splat(M, b) { SES.sap(); quake(14); freeze(4); const x = sx(b.x), y = sy(b.y) - 40; ring(x, y, 150, '#ff5a5a'); bits(x, y, 44, ['#ff4242', '#ff6b5e', '#2f8f3a', '#1b1310'], 12, .28, 12, 70); word('ŞLAP!', x, y - 60, 48, '#ff6b5e', 60); for (const p of M.men) { const dx = p.x - b.x, dy = p.y - b.y, d = hyp(dx, dy) || 1; if (d < 200 && !p.fall) { p.vx += dx / d * 5; p.vy += dy / d * 5; p.stun = 30; p.sw = .3; p.hurt = 60; } } }
/* a heavy thing (mass m) meets a chair. Returns how hard */
function shove(p, b, m, plus) {
  if (p.fall || p.z > 40) return 0; const dx = p.x - b.x, dy = p.y - b.y, d = hyp(dx, dy) || 1, R = p.r + b.r; if (d > R) return 0; const nx = dx / d, ny = dy / d, rel = (b.vx - p.vx) * nx + (b.vy - p.vy) * ny; p.x = b.x + nx * R; p.y = b.y + ny * R; if (rel <= 0) return 0;
  const imp = 1.75 * rel / (1 / p.m + 1 / m), add = rel > 1.5 ? plus : .3; p.vx += nx * (imp / p.m + add); p.vy += ny * (imp / p.m + add); b.vx -= nx * imp / m; b.vy -= ny * imp / m; if (b.sq !== undefined) b.sq = .2;
  if (rel > 3) { p.stun = Math.max(p.stun, 10 + rel * 2.4); p.sw = .1 + rel * .03; p.hurt = 60; p.sq = -.2; if (p.tee) p.tip(); SES.guum(); quake(4 + rel); freeze(3); sparks(sx(p.x - nx * 30), sy(p.y - ny * 30) - 40, 9); word(pick(['GÜM!', 'BAM!', 'ÇAT!']), sx(p.x), sy(p.y) - 130, 34, '#ff9d3c'); }
  return rel;
}

/* ---------- something funny answers from below ---------- */
const GAGS = [
  { k: 'su', w: 170, h: 130, say: 'CUP!', col: '#8fdcf5', ses: 'su', up: 118, on(x, y) { bits(x, y - 60, 16, ['#8fdcf5', '#e8fbff', '#59c8ee'], 9, .3, 9, 60); } },
  { k: 'tavuk', w: 96, h: 100, say: 'GIDAAAK!', col: '#fff', ses: 'tavuk', up: 170, flap: 1, on(x, y) { bits(x, y - 40, 26, ['#fff', '#fff6ea', '#f3e6d4'], 8, .05, 10, 100); } },
  { k: 'araba', w: 170, h: 84, say: 'VİYUV VİYUV!', col: '#ffd23e', ses: 'alarm', up: 92, blink: 1 },
  { k: 'kedi', w: 100, h: 96, say: 'MIYAAAV!', col: '#ffb35c', ses: 'kedi', up: 190, spin: 1 },
  { k: 'don', w: 96, h: 74, say: 'DONUM!', col: '#ff9cc4', ses: 'ziplat', up: 240, slow: 1 },
  { k: 'simit', w: 48, h: 48, say: 'SİMİTLERİM!', col: '#ffc37a', ses: 'aww', up: 200, many: 5 },
  { k: 'kapak', w: 92, h: 54, say: 'ÇANGIR!', col: '#d5dbe3', ses: 'cangir', up: 150, spin: 1, on(x, y) { bits(x, y - 40, 14, ['#7bb04a', '#c98a4a', '#e8d9a0', '#5b4a44'], 8, .25, 9, 60); } },
  { k: 'geri', say: 'BOİNG!', col: '#7be495', ses: 'ziplat' }
];
