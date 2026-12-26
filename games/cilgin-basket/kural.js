/* What makes each round different. Fields change the world, on() runs at the start, step() every tick, draw() on top. */
const RULES = [
  { id: 'normal', ad: 'Başla!', alt: '' },
  { id: 'karpuz', ad: 'Karpuz!', alt: 'Çok sekerse patlar', skin: 'karpuz', r: 23, on(M) { M.balls.forEach((b) => (b.hp = 5)); }, bounce(M, b) { if (--b.hp <= 0) splatter(M, b); } },
  { id: 'bomba', ad: 'Bomba!', alt: 'Elinde patlamasın', skin: 'bomba', on(M) { M.balls.forEach((b) => (b.fuse = 60 * 9)); }, step(M) { for (const b of M.balls) if (b.fuse && !M.over) { b.fuse--; flame(b.x + b.r * .5, b.y - b.r * .9, 5); if (b.fuse % (b.fuse < 150 ? 12 : 40) === 0) Snd.tick(); if (!b.fuse) explode(M, b); } }, draw(M, c) { for (const b of M.balls) if (b.fuse) text(c, Math.ceil(b.fuse / 60), b.x, b.y, 22, b.fuse < 150 ? '#ff5a3c' : '#fff'); } },
  { id: 'dev', ad: 'Dev top!', alt: '', r: 37 },
  { id: 'ay', ad: 'Ay\'dayız!', alt: 'Yer çekimi az', g: .19, jump: 8.6 },
  { id: 'buz', ad: 'Buz pisti!', alt: 'Fren yok', ice: 1, skin: 'buz' },
  { id: 'kafa', ad: 'Koca kafalar!', alt: 'Kafa at', head: 1.75 },
  { id: 'cuce', ad: 'Cüceler ligi!', alt: '', size: [.52, .52] },
  { id: 'devler', ad: 'Dev ve cüce!', alt: '', size: [1.22, .5] },
  { id: 'cift', ad: 'Çift top!', alt: 'İkisi de sayı', balls: 2 },
  { id: 'trambolin', ad: 'Trambolin!', alt: 'Ortadan uç', tramp: 1, draw(M, c) { const x = W / 2, y = FL - 16, k = Math.sin(M.tr || 0) * 7; M.tr = Math.max(0, (M.tr || 0) - .5); c.strokeStyle = '#2b1a12'; c.lineWidth = 7; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x + s * 62, y); c.lineTo(x + s * 72, FL + 4); c.moveTo(x + s * 40, y); c.lineTo(x + s * 32, FL + 4); } c.stroke(); c.strokeStyle = '#27b7c4'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 72, y); c.quadraticCurveTo(x, y + k * 2, x + 72, y); c.stroke(); c.lineCap = 'butt'; } },
  { id: 'ruzgar', ad: 'Fırtına!', alt: 'Rüzgâr topu iter', on(M) { M.wind = pick([-1, 1]) * .07; }, step(M) { if (Loop.tick % 260 === 0) { M.wind *= -1; word('RÜZGÂR DÖNDÜ!', W / 2, 150, 24, '#bfe9ff'); } if (Loop.tick % 3 === 0 && FX.length < 120) FX.push({ k: 1, x: M.wind > 0 ? -10 : W + 10, y: rnd(30, FL), vx: sgn(M.wind) * rnd(15, 24), vy: rnd(-.5, .5), g: 0, s: 2, t: 0, m: 60, c: 'rgba(255,255,255,.5)' }); } },
  { id: 'gezen', ad: 'Pota kaçıyor!', alt: '', step(M) { M.hoops.forEach((h, i) => { h.y = 232 + Math.sin(M.t * .024 + i * PI) * 74; }); } },
  { id: 'uzun', ad: 'Lastik kollar!', alt: '', arm: 1.75 },
  { id: 'karanlik', ad: 'Elektrik gitti!', alt: '', dark: 1 },
  { id: 'altin', ad: 'Altın top!', alt: 'Basket 2 sayı', skin: 'altin', worth: 2 },
  { id: 'jet', ad: 'Roket ayakkabı!', alt: 'Basılı tut, uç', jet: 1, g: .34 },
  { id: 'lastik', ad: 'Lastik zemin!', alt: 'Her şey zıplar', bouncy: 1 },
  { id: 'futbol', ad: 'El yok!', alt: 'Kafa ve ayakla oyna', skin: 'futbol', nohands: 1, r: 21 },
  { id: 'alcak', ad: 'Smaç zamanı!', alt: 'Potalar alçaldı', hoop: 318 },
  { id: 'surpriz', ad: 'Meyve yağmuru!', alt: 'Kafana dikkat', step(M) { if (M.t % 46 === 0 && !M.wait) M.drops.push({ x: rnd(120, W - 120), y: -30, vy: 1, a: 0, k: pick(['limon', 'portakal', 'karpuz']) }); } }
];
function splatter(M, b) { Snd.splat(); quake(9); ring(b.x, b.y, 90, '#ff5a5a'); bits(b.x, b.y, 34, ['#ff4242', '#ff6b5e', '#2f8f3a', '#1b1310'], 10, .28, 11, 60); word('ŞLAP!', b.x, b.y - 30, 34, '#ff6b5e'); for (const p of M.men) if (hyp(p.x - b.x, p.y - b.y) < 95) p.knock((p.x - b.x) * .06, -4, 55); dropBall(b); b.x = rnd(300, W - 300); b.y = -60; b.vx = 0; b.vy = 1; b.hp = 5; }
function explode(M, b) {
  Snd.boom(); quake(22); freeze(5); ring(b.x, b.y, 230, '#ffd23e'); ring(b.x, b.y, 130, '#fff'); bits(b.x, b.y, 40, ['#ffd23e', '#ff7a1a', '#ff4b1f', '#5b4a44'], 14, .2, 12, 60); for (let i = 0; i < 16; i++) flame(b.x + rnd(-40, 40), b.y + rnd(-40, 40), 26);
  const loser = b.own ? b.own.team : b.x < W / 2 ? 0 : 1; for (const p of M.men) { const d = hyp(p.x - b.x, p.y - b.y); if (d < 230) p.knock((p.x - b.x) * .09 + sgn(p.x - b.x) * 3, -9 + d * .02, 100); } dropBall(b); b.gone = true; score(M, 1 - loser, 1, b, 'BUM!');
}
