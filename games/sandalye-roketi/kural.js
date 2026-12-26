/* What makes each round different. Fields change the world, on() runs at the start, step() every tick,
   back() paints on the roof once, floor() draws under the players every frame, draw() on top of them. */
const RULES = [
  { id: 'normal', ad: 'Başla!', alt: '' },
  { id: 'islak', ad: 'Islak zemin!', alt: 'Fren yok', fr: .9925, wet: 1, back: wetFloor },
  { id: 'minik', ad: 'Minicik çatı!', alt: '', g: .68 },
  { id: 'dev', ad: 'Dev ve cüce!', alt: '', on(M) { M.big ^= 1; M.men.forEach((p, i) => p.size(i === M.big ? 1.34 : .74)); } },
  { id: 'cift', ad: 'Çift tüp!', alt: 'İki kat güç', kick: 1.42, tubes: 2, fill: 1.5 },
  { id: 'kafa', ad: 'Balon kafa!', alt: 'Kafalar zıplatır', head: 1.6, bounce: 1.4 },
  { id: 'topac', ad: 'Topaç!', alt: 'Çok hızlı dönüyorsun', spin: 1.95, bounce: 1.15 },
  { id: 'zipla', ad: 'Yaylı sandalye!', alt: 'Kafasına in', hop: 1 },
  { id: 'delik', ad: 'Ortada delik!', alt: '', hole: 80 },
  { id: 'sonsuz', ad: 'Bitmeyen tüp!', alt: 'Basılı tut, uç', endless: 1 },
  { id: 'lastik', ad: 'Lastikle bağlısınız!', alt: '', step(M) {
      const [a, b] = M.men; if (a.fall || b.fall) return; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, f = Math.max(0, d - 240) * .0027; M.pull = f; a.vx += dx / d * f / a.m; a.vy += dy / d * f / a.m; b.vx -= dx / d * f / b.m; b.vy -= dy / d * f / b.m; if (f > .7 && M.t % 16 === 0) SES.gerildi();
    }, floor(M, c) { const [a, b] = M.men; if (a.fall > 20 || b.fall > 20) return; const x = a.X, y = a.Y - 62, x2 = b.X, y2 = b.Y - 62, d = hyp(x2 - x, y2 - y), sag = Math.max(0, 200 - d) * .4, w = clamp(15 - d / 42, 4, 13); c.lineCap = 'round'; for (const [col, k] of [['#7a1430', w + 5], ['#ff5d8f', w]]) { c.strokeStyle = col; c.lineWidth = k; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2, (y + y2) / 2 + sag, x2, y2); c.stroke(); } } },
  { id: 'kenar', ad: 'Yaylı kenarlar!', alt: 'Yanlar seni geri atar', rails: 1, floor(M, c) { if (M.roof.n) return; for (const s of [0, 1]) { const p = sidePic[s](), k = (M.rail && M.rail[s]) || 0, X = p.x + (s ? 1 : -1) * Math.sin(k * 1.1) * k * 1.2; blit(c, p, X, p.y); if (k > 0) M.rail[s] = Math.max(0, k - .5); } } },
  { id: 'karanlik', ad: 'Elektrik gitti!', alt: 'Kenarı unutma', dark: 1 },
  { id: 'supurge', ad: 'Robot süpürge!', alt: 'Kızdırma', on(M) { M.robot = { x: 0, y: 105 * pick([-1, 1]), vx: 0, vy: 0, a: rnd(0, TAU), d: 1.6, t: 0, r: 46, go: 0, sq: 0, turn: pick([0, 1]) }; }, step: robotStep, items: (M) => [M.robot], one(c, b) {
      const k = near(b.y), z = ROBO * k, n = ((Math.round(b.d / TAU * 32) % 32) + 32) % 32, p = roboPic(), q = ROBO * scale, X = sx(b.x, b.y) + (b.t > 125 && !b.go ? rnd(-3, 3) : 0), Y = sy(b.y); shadowAt(c, X, Y + 5 * k, 52 * k, .3); c.drawImage(p, (n % 8) * q, (n >> 3) * q, q, q, X - z / 2, Y - z * .61 - b.sq * 40, z, z); } },
  { id: 'penguen', ad: 'Şişko penguen!', alt: 'Rakibine it', on(M) { M.peng = { x: 0, y: 0, vx: 0, vy: 0, a: 0, r: 52, hp: 6, z: 330, vz: 0, sq: 0 }; }, step: pengStep, items: (M) => (M.peng ? [M.peng] : []), one(c, b) { const k = near(b.y), X = sx(b.x, b.y), Y = sy(b.y); if (!b.out) shadowAt(c, X, Y + 2, 50 * k * (b.z > 0 ? .6 : 1), .3); b.sq *= .85; put(c, pengPic(), X, Y - (44 + b.z) * k, b.a, k * (1 + b.sq), k * (1 - b.sq)); } },
  { id: 'hoparlor', ad: 'Dev hoparlör!', alt: 'Müzik seni iter', on(M) { M.wind = pick([-1, 1]); M.blow = 0; }, step(M) {
      if (M.t % 210 === 0) { M.wind *= -1; M.blow = 0; say('ÖBÜR TARAF!', null, 28, '#bfe9ff', 40); } M.blow = Math.min(1, M.blow + .014); for (const p of M.men) if (!p.fall && !p.tee) p.vx += M.wind * .044 * M.blow / p.m; if (M.t % 24 === 0) SES.ruzgar();
    }, floor(M, c) { const F = FULL; for (const s of [-1, 1]) { const on = M.wind === -s, y = -F.B * .52, X = sx(s * F.A * 1.03, y), Y = sy(y), b = on ? Math.abs(Math.sin(M.t * .131)) : 0; put(c, boxPic[0](), X, Y - 62 - b * 5, on ? s * .05 * Math.sin(M.t * .131) : 0, s * (1 + b * .09), 1 + b * .09); if (on && !M.wait) { c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = ((M.t % 24) / 24 + i) / 3; c.globalAlpha = (1 - q) * .55; c.strokeStyle = '#ffe3b0'; c.lineWidth = 6; c.beginPath(); c.arc(X, Y - 55, 60 + q * 330, s > 0 ? PI - .42 : -.42, s > 0 ? PI + .42 : .42); c.stroke(); } c.globalAlpha = 1; } } } },
  { id: 'egik', ad: 'Çatı sallanıyor!', alt: '', tilt: 1, step(M) { M.tl = Math.sin(M.t * .017) * Math.min(1, M.t / 90) * (M.side || (M.side = pick([-1, 1]))); for (const p of M.men) if (!p.fall && !p.tee) p.vx += M.tl * .06; if (M.t % 92 === 0) SES.gicirti(); } },
  { id: 'yastik', ad: 'Osuruk yastığı!', alt: 'Çarp, ona geçsin', on(M) { M.bomb = { own: pick([0, 1]), fuse: 60 * 6, cd: 40 }; }, step(M) {
      const b = M.bomb; if (!b || M.wait) return; if (b.cd) b.cd--; b.fuse--; if (b.fuse % (b.fuse < 150 ? 10 : 36) === 0) SES.tik(); const p = M.men[b.own]; if (p.fall) { M.bomb = null; return; }
      if (!b.fuse) { M.bomb = null; SES.pirt(); quake(20); freeze(6); zoom(p, 1.25, 40); const X = sx(p.x, p.y), Y = sy(p.y) - 60; ring(X, Y, 220, '#ffd23e'); bits(X, Y, 14, ['#ff7ab8', '#ffd23e', '#e85a9c'], 14, .2, 12, 60); for (let i = 0; i < 14; i++) FX.push({ k: 0, x: X + rnd(-30, 30), y: Y + rnd(-20, 40), vx: rnd(-7, 7), vy: rnd(-4, 3), g: 0, s: rnd(18, 34), t: 0, m: 46, c: pick(['#a9c94e', '#c5dc6a', '#8fb23a']) }); say('PÖÖÖÖRT!', p, 58, '#d7f06a', 70, 3); edge(p.x, p.y); const a = Math.atan2(ED.ny, ED.nx) + rnd(-.3, .3); p.tee = 0; p.vx = Math.cos(a) * 12; p.vy = Math.sin(a) * 10; p.vz = 7; p.z = 3; p.stun = 80; p.sw = .5; p.hurt = 300; }
    }, top(M, c, p, y) { const b = M.bomb; if (!b || M.men[b.own] !== p) return; const u = 1 - b.fuse / 360, k = .8 + u * .7 + Math.max(0, Math.sin(M.t * (b.fuse < 150 ? .6 : .2))) * .1; put(c, yastikPic(), 0, y - 14 * k, Math.sin(M.t * .3) * .08 * (1 + u), k); } },
  { id: 'kaz', ad: 'Kaz saldırısı!', alt: '', on(M) { M.gulls = []; }, step(M) {
      if (M.t % 100 === 40 && M.gulls.length < 7) { const s = pick([-1, 1]), y = rnd(-110, 120); for (let i = 0; i < 3; i++) M.gulls.push({ x: -s * (560 + i * 80), y: y + (i - 1) * 60, vx: s * rnd(4.6, 5.6), t: i * 9, hit: 0 }); SES.kaz(); }
      for (let i = M.gulls.length; i--;) { const g = M.gulls[i]; g.x += g.vx; g.t++; if (Math.abs(g.x) > 780) { M.gulls.splice(i, 1); continue; } if (!g.hit) for (const p of M.men) if (!p.fall && p.z < 40 && hyp(p.x - g.x, p.y - g.y) < p.r + 22) { g.hit = 1; p.vx += sgn(g.vx) * 3.2 / p.m; p.sd *= -1; p.hurt = Math.max(p.hurt, 30); p.vha += sgn(g.vx) * .25; bits(sx(p.x, p.y), sy(p.y) - 100, 9, ['#fff', '#e9eef4', '#cfd8e2'], 5, .05, 8, 60); SES.tokat(); say('GAAAK!', p, 28, '#fff'); } }
    }, draw(M, c) { for (const g of M.gulls) { const k = near(g.y); put(c, kazPic[g.vx > 0 ? 0 : 1](), sx(g.x, g.y), sy(g.y) - 92 * k + Math.sin(g.t * .2) * 8, Math.sin(g.t * .2) * .1, k, k * (1 + Math.sin(g.t * .5) * .12)); } } }
];
const shadowAt = (c, x, y, r, o) => { c.globalAlpha = o; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y, r, r * .46, 0, 0, TAU); c.fill(); c.globalAlpha = 1; };
/* water on the stones, painted once into the background */
function wetFloor(c) {
  const q = (x, y, k = .955) => c.lineTo(sx(x * FULL.A * k, y * FULL.B), sy(y * FULL.B)); c.save(); c.beginPath(); q(-.93, -.72); q(.93, -.72); q(.94, .92); q(-.94, .92); c.clip(); c.fillStyle = 'rgba(24,52,78,.42)'; c.fillRect(0, 0, W, H);
  for (const [x, y, r] of [[-.62, -.42, 1], [-.2, .1, 1.35], [.34, -.38, 1.2], [.66, .22, 1.1], [-.7, .52, 1.25], [.12, .66, 1], [0, -.6, .7]]) { const X = sx(x * FULL.A, y * FULL.B), Y = sy(y * FULL.B), k = r * near(y * FULL.B), g = c.createLinearGradient(0, Y - 26 * k, 0, Y + 26 * k); g.addColorStop(0, 'rgba(236,150,84,.5)'); g.addColorStop(.45, 'rgba(120,120,140,.42)'); g.addColorStop(1, 'rgba(20,40,62,.6)'); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * TAU / 40, q = 1 + Math.sin(a * 3 + x * 9) * .13 + Math.sin(a * 5 + y * 7) * .07; c.lineTo(X + Math.cos(a) * 92 * k * q, Y + Math.sin(a) * 25 * k * q); } c.fill(); c.strokeStyle = 'rgba(255,238,210,.55)'; c.lineWidth = 1.6; c.stroke(); c.strokeStyle = 'rgba(255,250,238,.75)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.ellipse(X, Y, 66 * k, 15 * k, 0, 3.5, 4.3); c.stroke(); } c.restore();
}

/* the robot wanders, shakes with anger, then rams somebody */
function robotStep(M) {
  const b = M.robot; b.t++; b.sq *= .85; const close = M.men.filter((p) => !p.fall).sort((p, q) => hyp(p.x - b.x, p.y - b.y) - hyp(q.x - b.x, q.y - b.y))[0];
  if (b.go) { b.go--; b.vx *= .985; b.vy *= .985; } else if (b.t > 175 && close && !M.wait) { const p = M.men[(b.turn ^= 1)], q = p.fall ? close : p, d = hyp(q.x - b.x, q.y - b.y) || 1; b.vx = (q.x - b.x) / d * 6.2; b.vy = (q.y - b.y) / d * 6.2; b.go = 56; b.t = 0; SES.robot(); say('VIZZZ!', { X: sx(b.x, b.y), Y: sy(b.y), S: .5 }, 28, '#ff8a6a', 34); } else { b.a += rnd(-.12, .12); b.vx = mix(b.vx, Math.cos(b.a) * 1.7, .06); b.vy = mix(b.vy, Math.sin(b.a) * 1.7, .06); if (b.t > 125) { b.vx *= .8; b.vy *= .8; } }
  // it looks where it goes, and at its victim while it gets angry
  const v = M.men[b.turn ^ 1], look = b.t > 110 && !b.go && !v.fall ? Math.atan2((v.y - b.y) * K, v.x - b.x) : Math.atan2(b.vy * K, b.vx); b.d += clamp(diff(look, b.d), -.16, .16);
  b.x += b.vx; b.y += b.vy; edge(b.x, b.y); if (ED.d > -72) { const n = b.vx * ED.nx + b.vy * ED.ny; b.x -= ED.nx * (ED.d + 72); b.y -= ED.ny * (ED.d + 72); if (n > 0) { b.vx -= 1.7 * n * ED.nx; b.vy -= 1.7 * n * ED.ny; b.a += PI + rnd(-.6, .6); } }
  for (const p of M.men) shove(p, b, 2.4, b.go ? 1.1 : .5);
}
/* a very fat penguin slides about. After a few hard knocks it has had enough */
function pengStep(M) {
  const b = M.peng; if (!b) return; if (b.z > 0 && !b.out) { b.vz -= .8; b.z += b.vz; if (b.z <= 0) { b.z = 0; b.sq = .3; quake(9); SES.guum(); puff(sx(b.x, b.y), sy(b.y), 8); } else return; }
  if (b.out) { b.z -= (b.vz += .6); b.a += .12 * sgn(b.vx); if (b.z < -500) M.peng = null; b.x += b.vx; b.y += b.vy; return; }
  b.vx *= .991; b.vy *= .991; b.x += b.vx; b.y += b.vy; b.a += b.vx * .012; if (Math.abs(b.vx) < 1.5) b.a = diff(b.a, 0) * .94; edge(b.x, b.y); if (ED.d > 2) { b.out = 1; b.vz = -5; say('GLUUUK!', { X: sx(b.x, b.y), Y: sy(b.y), S: .7 }, 32, '#bfe9ff'); SES.penguen(); return; }
  for (const p of M.men) { const f = shove(p, b, 1.25, 1.5); if (f > 4.4 && --b.hp <= 0) return angry(M, b); }
}
function angry(M, b) { SES.guum(); SES.penguen(); quake(14); freeze(4); const x = sx(b.x, b.y), y = sy(b.y) - 40; ring(x, y, 150, '#bfe9ff'); say('YETER BE!', { X: x, Y: y, S: .7 }, 44, '#bfe9ff', 60, 2); for (const p of M.men) { const dx = p.x - b.x, dy = p.y - b.y, d = hyp(dx, dy) || 1; if (d < 220 && !p.fall) { p.vx += dx / d * 5; p.vy += dy / d * 5; p.stun = 24; p.sw = .3; p.hurt = 60; } } b.out = 1; b.vz = -17; b.vx = pick([-5, 5]); b.vy = 0; }
/* a heavy thing (mass m) meets a chair. Returns how hard */
function shove(p, b, m, plus) {
  if (p.fall || p.z > 40) return 0; const dx = p.x - b.x, dy = p.y - b.y, d = hyp(dx, dy) || 1, R = p.r + b.r; if (d > R) return 0; const nx = dx / d, ny = dy / d, rel = (b.vx - p.vx) * nx + (b.vy - p.vy) * ny; p.x = b.x + nx * R; p.y = b.y + ny * R; if (rel <= 0) return 0;
  const imp = 1.7 * rel / (1 / p.m + 1 / m), add = rel > 1.5 ? plus : .3; p.vx += nx * (imp / p.m + add); p.vy += ny * (imp / p.m + add); b.vx -= nx * imp / m; b.vy -= ny * imp / m; if (b.sq !== undefined) b.sq = .2;
  if (rel > 3) { p.stun = Math.max(p.stun, 8 + rel * 2); p.sw = .1 + rel * .03; p.hurt = 50; p.sq = -.2; if (p.tee) p.tip(); SES.guum(); quake(4 + rel); freeze(3); sparks(sx(p.x, p.y), sy(p.y) - 40, 9); say(pick(['GÜM!', 'BAM!', 'ÇAT!']), p, 36, '#ff9d3c'); }
  return rel;
}

/* ---------- something funny answers from below. wear: it stays on the head for the rest of the match ---------- */
const GAGS = [
  { k: 'kedi', say: 'MIYAAAV!', col: '#ffb35c', ses: 'kedi', up: 190, spin: 1, wear: 1 }, { k: 'ordek', say: 'VAK VAK!', col: '#ffe04a', ses: 'vak', up: 170, spin: 1, wear: 1 }, { k: 'inek', say: 'MÖÖÖÖ!', col: '#fff', ses: 'inek', up: 210, slow: 1 },
  { k: 'peruk', say: 'PERUĞUM!', col: '#e0a878', ses: 'aww', up: 230, slow: 1, wear: 1 }, { k: 'fes', say: 'FESİM!', col: '#ff8a7a', ses: 'aww', up: 220, spin: 1, wear: 1 }, { k: 'simit', say: 'SİMİTLERİM!', col: '#ffc37a', ses: 'aww', up: 200, many: 5, wear: 1 },
  { k: 'kulah', say: 'DONDURMAM!', col: '#ffc4dd', ses: 'sap', up: 200, spin: 1, wear: 1 }, { k: 'terlik', say: 'TERLİK YEDİ!', col: '#e0a070', ses: 'tokat', up: 230, spin: 1, wear: 1 }, { k: 'trambolin', say: 'BOİNG!', col: '#7be495', ses: 'ziplat', back: 1 }
];
