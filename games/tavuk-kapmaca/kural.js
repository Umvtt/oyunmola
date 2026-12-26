/* What makes each round different. Fields change the world, on() runs at the start, step() every tick while playing, draw() on top of the field.
   herd = how many chickens walk about, make(s) changes a new chickens */
const RULES = [
  { id: 'normal', ad: 'Başla!', alt: 'Üstlerine zıpla, kümese götür' },
  { id: 'altin', ad: 'Altın tavuk!', alt: '3 tavuk sayılır', make(s, M) { if (!M.gold && Math.random() < .5) { M.gold = 1; kind(s, 'altin'); } } },
  { id: 'horoz', ad: 'Horoz geldi!', alt: '3 sayılır ama kuleyi sallar', make(s, M) { if ((M.gold || 0) < 2 && Math.random() < .45) { M.gold = (M.gold || 0) + 1; kind(s, 'horoz'); } } },
  { id: 'tilki', ad: 'Tilki çetesi!', alt: 'Üstüne basan kazanır', step(M) { if (M.t % 330 === 120) fox(M); } },
  { id: 'inek', ad: 'İnek yağdı!', alt: 'Kafanda taşı, 5 tavuk sayılır', step(M) { if (M.t === 90 || M.t === 640) { const s = drop('inek', M.t < 100 ? W / 2 : rnd(300, 660)); s.vy = 3; Snd.tone(900, 160, .8, 'sine', .1); } } },
  { id: 'dev', ad: 'Dev tavuklar!', alt: 'İkişer sayılır', herd: 5, make(s) { kind(s, 'dev'); } },
  { id: 'civciv', ad: 'Civciv yağmuru!', alt: '', herd: 13, fast: 1, make(s) { kind(s, 'civciv'); } },
  { id: 'kaz', ad: 'Kazlar geldi!', alt: 'Uzun kuleye çarpar', step(M) { if (M.t % 190 === 80) { const d = pick([-1, 1]), n = 2 + ((Math.random() * 2) | 0), y = FL - rnd(225, 330); for (let i = 0; i < n; i++) M.obj.push({ k: 'kaz', x: d > 0 ? -60 - i * 80 : W + 60 + i * 80, y: y + i * 18, v: d * 5.6, t: i * 9 }); honk(); } } },
  { id: 'traktor', ad: 'Traktör!', alt: 'Üstünden atla', step(M) { if (M.t % 300 === 110) { const d = pick([-1, 1]); M.obj.push({ k: 'traktor', x: d > 0 ? -110 : W + 110, y: FL, v: d * 6.2, t: 0 }); for (const a of [0, .18]) { Snd.tone(330, 325, .14, 'square', .06, a); Snd.tone(415, 410, .14, 'square', .05, a); } } } },
  { id: 'saman', ad: 'Saman yuvarlanıyor!', alt: 'Zıpla', step(M) { if (M.t % 170 === 90) { const d = pick([-1, 1]); M.obj.push({ k: 'saman', x: d > 0 ? -50 : W + 50, y: FL - 32, v: d * rnd(4.2, 5.8), a: 0, t: 0 }); Snd.noise(.4, .15, 300, 120); } } },
  { id: 'ay', ad: 'Ay\'dayız!', alt: 'Herkes uçuyor', g: .17, jump: 8 },
  { id: 'camur', ad: 'Çamur oldu!', alt: 'Fren tutmaz', ice: 1 },
  { id: 'ruzgar', ad: 'Fırtına!', alt: 'Kuleyi sallar', on(M) { M.wind = pick([-1, 1]); }, step(M) { M.gust = Math.max(0, Math.sin(M.t * .035)); if (M.t % 300 === 0) M.wind *= -1; if (M.gust > .3 && Loop.tick % 3 === 0 && FX.length < 100) FX.push({ k: 1, x: M.wind > 0 ? -10 : W + 10, y: rnd(60, FL), vx: M.wind * rnd(15, 24), vy: rnd(-.5, .5), g: 0, s: 2, t: 0, m: 60, c: 'rgba(255,240,220,.5)' }); } },
  { id: 'deprem', ad: 'Deprem!', alt: 'Zıplayan kurtulur', step(M) { const t = M.t % 230; if (t === 150) { word('SALLANIYOR...', W / 2, 200, 30, '#ffd23e', 45); Snd.tone(60, 40, .7, 'sawtooth', .14); } if (t > 195 && t < 222) { quake(9); for (const p of M.men) if (p.ground && !p.ko && p.tower.length) p.vsw += rnd(-.5, .5) * 1.4; } if (t === 196) Snd.boom(); } },
  { id: 'trambolin', ad: 'Trambolin!', alt: 'Ortadan uç', tramp: 1 },
  { id: 'kafa', ad: 'Koca kafalar!', alt: 'Kule daha sağlam', head: 1.7, firm: .55 },
  { id: 'lastik', ad: 'Zıp zıp tavuklar!', alt: 'Hiç durmazlar', bouncy: 1 },
  { id: 'takas', ad: 'Kümesler değişti!', alt: 'Evin karşı tarafta', swap: 1 }
];
