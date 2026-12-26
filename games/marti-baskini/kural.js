/* The surprises. Each one runs for a part of the match. Fields change the world, on() starts it, off() cleans up, step() runs every tick, draw() paints on top.
   all: everybody holds one of these. turbo: flying speed. head: size of the heads. nine: how many grannies. */
const RULES = [
  { id: 'normal', ad: 'Başla!', alt: 'Çal, yuvana götür', nine: 1 },
  { id: 'ishal', ad: 'Karnın bozuldu!', alt: 'Tutamıyorsun...', nine: 1, step(M) { for (const g of M.gulls) if (!g.ko && (M.t + g.p * 6) % 12 === 0) poop(g, 1); } },
  { id: 'peruk', ad: 'Peruk günü!', alt: 'Altı parlıyor', all: WIGS, bald: 1, nine: 0 },
  { id: 'altin', ad: 'Altın simit!', alt: 'Tam 100 puan', nine: 1, on(M) { M.goldT = 40; }, off(M) { M.items = M.items.filter((i) => i.k !== 'altin'); }, step(M) { const has = M.items.some((i) => i.k === 'altin') || M.gulls.some((g) => g.stack.some((i) => i.k === 'altin')); if (!has && --M.goldT <= 0) { M.goldT = 300; const s = pick([-1, 1]); M.items.push(newItem('altin', W / 2 + s * 60, 90, { vx: s * 2.6, vy: -3, roll: s * 2.7 })); SES.altin(); word('ALTIN SİMİT!', W / 2, 150, 34, '#ffd23e', 60); } } },
  { id: 'korna', ad: 'Korna!', alt: 'Her şey havaya uçar', nine: 1, on(M) { M.hornT = 150; }, step(M) { if (--M.hornT === 34) { SES.kornaKisa(); word('DÜT DÜT...', W / 2, 170, 28, '#ffd9b0', 34); } if (M.hornT <= 0) { M.hornT = 290; SES.korna(); quake(13); word('DÜÜÜÜÜT!', W / 2, 190, 64, '#ffd23e', 60); for (const p of M.men) { p.vsq = .2; p.jolt = 20; if (p.item && p.dk < .3) launch(p, rnd(-1.6, 1.6), rnd(-8.4, -10.4)); if (!p.nine) setMan(p, 'bagir', 60); } for (const x of [66, W - 66]) puff(x, 180, 9, 'rgba(255,240,220,.6)', 4); } } },
  { id: 'dev', ad: 'Dev balık!', alt: 'Yiyen dev olur', nine: 1, on(M) { M.devT = 50; }, off(M) { M.items = M.items.filter((i) => i.k !== 'dev'); }, step(M) { if (!M.items.some((i) => i.k === 'dev') && !M.gulls.some((g) => g.big) && --M.devT <= 0) { M.devT = 200; const x = rnd(360, W - 360); M.items.push(newItem('dev', x, 250, { hang: 250 })); ring(x, 250, 90, '#ff8cf0'); SES.sihir(); } } },
  { id: 'kopek', ad: 'Köpek!', alt: 'Alçaktan uçma', nine: 0, on(M) { M.dog = { x: W / 2, y: 0, vx: 0, vy: 0, t: 60, st: 'kos', dir: 1 }; SES.hav(); }, off(M) { M.dog = null; }, step: dogStep },
  { id: 'cay', ad: 'Çaylar kaynar!', alt: 'Gagan yanmadan yetiş', all: ['cay'], nine: 1, hot: 210 },
  { id: 'karanlik', ad: 'Işıklar gitti!', alt: '', nine: 1, dark: 1 },
  { id: 'balon', ad: 'Balonlar!', alt: 'Seni havaya çeker', all: ['balon'], nine: 1, balon: 1 },
  { id: 'firtina', ad: 'Fırtına!', alt: 'Şapkalar uçuyor', all: ['sapka', 'peruk', 'peruk2'], nine: 0, on(M) { M.wind = pick([-1, 1]) * 1.5; }, off(M) { M.wind = 0; }, step(M) { if (M.t % 330 === 0) { M.wind *= -1; word('RÜZGÂR DÖNDÜ!', W / 2, 150, 28, '#bfe9ff'); } if (M.t % 84 === 0) M.items.push(newItem(pick(['sapka', 'sapka', 'peruk', 'peruk2', 'peruk3']), M.wind > 0 ? -40 : W + 40, rnd(225, 335), { blow: 1, vx: M.wind * 2.6 })); if (M.t % 3 === 0 && FX.length < 110) FX.push({ k: 1, x: M.wind > 0 ? -10 : W + 10, y: rnd(30, RY), vx: sgn(M.wind) * rnd(15, 24), vy: rnd(-.5, .5), g: 0, s: 2, t: 0, m: 60, c: 'rgba(255,255,255,.5)' }); } },
  { id: 'salla', ad: 'Dev dalgalar!', alt: 'Herkes kayıyor', nine: 1, on(M) { M.waveT = pick([0, 121]); }, off(M) { M.waveT = -1; }, step(M) { M.waveT++; M.tilt = Math.sin(M.waveT * .026) * .1; M.slide = Math.sin(M.waveT * .026 - .5) * 96; if (M.waveT % 121 === 60) SES.gicir(); } },
  { id: 'balik', ad: 'Balıklar zıplıyor!', alt: 'Havada kap', all: ['balik'], nine: 0, step(M) { if (M.t % 38 === 0) { const x = rnd(140, W - 140); M.items.push(newItem('balik', x, H + 10, { vx: (W / 2 - x) * rnd(0, .006), vy: rnd(-13.4, -11), sea: 1 })); SES.sip(); bits(x, H - 14, 7, ['#bfe9ff', '#fff'], 5, .3, 6, 26); } } },
  { id: 'karga', ad: 'Hırsız karga!', alt: 'Çarp, çaldığını düşürsün', nine: 1, on(M) { const s = pick([-1, 1]); M.crow = { x: W / 2 - s * 540, y: 170, vx: s * 5, vy: 0, dir: s, stack: [], ko: 0, full: 0, flap: 0, a: 0, face: s, spin: 0, s: 1, base: 1, sq: 0, sp: 5, kim: 'karga' }; SES.karga(); }, off(M) { if (M.crow) { spill(M.crow, 2); M.crow = null; } }, step: crowStep },
  { id: 'turbo', ad: 'Turbo martı!', alt: '', nine: 1, turbo: 1.42 },
  { id: 'kafa', ad: 'Koca kafalar!', alt: '', all: ['sapka', 'sapka', 'peruk', 'peruk2'], head: 1.8, nine: 0 },
  { id: 'nineler', ad: 'Nineler geldi!', alt: 'Terlikten kaç', nine: 3 },
  { id: 'ip', ad: 'Bağlısınız!', alt: 'İp ikinizi de çeker', nine: 1, step: ropeStep, draw(M, c) { const [a, b] = M.gulls, d = hyp(a.x - b.x, a.y - b.y), s = Math.max(0, 1 - d / 330) * 170; c.strokeStyle = '#3a1808'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + s, b.x, b.y); c.stroke(); c.strokeStyle = d > 330 ? '#ff6a4a' : '#ffcf7a'; c.lineWidth = 4; c.stroke(); } }
];

/* a dog behind the rail runs after the lowest gull and jumps */
function dogStep(M) {
  const d = M.dog; if (!d) return; const low = M.gulls.filter((g) => !g.ko && g.y > 210).sort((a, b) => b.y - a.y)[0];
  if (d.st === 'kos') { const tx = low ? low.x + low.face * 50 : W / 2 + Math.sin(M.t * .02) * 280; d.vx += clamp((tx - d.x) * .02, -.5, .5); d.vx = clamp(d.vx * .94, -6.5, 6.5); d.x = clamp(d.x + d.vx, 110, W - 110); d.y = Math.abs(Math.sin(M.t * .3)) * 9; if (Math.abs(d.vx) > .6) d.dir = sgn(d.vx); if (d.t) d.t--; else if (low && Math.abs(low.x - d.x) < 150 && low.y > 235) { d.st = 'cok'; d.t = 13; SES.hav(); word('HAV!', d.x, RY - 120, 34, '#ffb05a', 26); } }
  else if (d.st === 'cok') { d.y = -14; if (!--d.t) { d.st = 'hop'; d.vy = 9.6; d.vx = low ? clamp((low.x + low.face * 60 - d.x) * .05, -5, 5) : 0; d.y = 0; SES.dal(); } }
  else { d.vy -= .36; d.y += d.vy; d.x = clamp(d.x + d.vx, 90, W - 90); for (const g of M.gulls) if (!g.ko && !g.safe && !g.big && hyp(g.x - d.x - d.dir * 16, g.y - (RY - 52 - d.y)) < 56) { SES.kit(); hitGull(g, d.dir * 3, -3, 'HAM!'); d.vy = Math.min(d.vy, 0); } if (d.y < 0) { d.y = 0; d.st = 'kos'; d.t = 34; } }
}
/* a crow that lives from other people's work */
function crowStep(M) {
  const k = M.crow; if (!k) return; k.flap += .3;
  if (k.ko) { k.ko--; k.vy += .3; k.x += k.vx; k.y += k.vy; k.spin += .3; if (k.ko === 0) { k.a = k.spin = 0; k.x = k.x < W / 2 ? -80 : W + 80; k.y = 160; k.vx = k.vy = 0; } return; }
  const t = M.gulls.filter((g) => g.stack.length && !g.ko).sort((a, b) => b.stack.length - a.stack.length)[0], goal = k.full > 0 || !t ? { x: W / 2 + Math.sin(M.t * .017) * 380, y: 150 + Math.sin(M.t * .05) * 50 } : t.stack[t.stack.length - 1];
  if (k.full) k.full--; const dx = goal.x - k.x, dy = goal.y - k.y, d = hyp(dx, dy) || 1, sp = 5.2; k.vx += (dx / d * sp - k.vx) * .045; k.vy += (dy / d * sp - k.vy) * .06; k.x += k.vx; k.y = clamp(k.y + k.vy, 50, 420); if (Math.abs(k.vx) > .5) k.dir = sgn(k.vx); k.face += clamp(k.dir - k.face, -.12, .12); k.a = clamp(k.vy * .1, -.6, .7); tower(k, k.x + k.dir * 50, k.y - 8, k.vx);
  if (t && !k.full && d < 34) { const it = t.stack.pop(); k.stack.push(it); it.ox = 0; k.full = 95; SES.karga(); word('KARGA KAPTI!', k.x, k.y - 50, 28, '#d8c8ff'); sparks(it.x, it.y, 8, '#d8c8ff'); }
  for (const g of M.gulls) if (!g.ko && attacking(g) && hyp(g.x - k.x, g.y - k.y) < 54 * g.s) { spill(k, 3); k.ko = 150; k.vx = g.face * 6; k.vy = -4; SES.vur(); SES.karga(); freeze(5); quake(10); feathers(k.x, k.y, 14, ['#3d3a4c', '#5b5666']); word('GAAAK!', k.x, k.y - 40, 40, '#d8c8ff'); if (g.p === 0) count('carp'); }
}
/* elastic rope: beyond its length it pulls both */
function ropeStep(M) {
  const [a, b] = M.gulls, dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, over = d - 330; if (over <= 0) return; const f = Math.min(.42, over * .0042); for (const [g, s] of [[a, 1], [b, -1]]) { const m = 1 / (1 + g.stack.length * .12); g.ex += s * dx / d * f * m; g.ey += s * dy / d * f * m; } if (over > 60 && M.t % 26 === 0) SES.gicir();
}
