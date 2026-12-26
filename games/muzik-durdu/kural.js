'use strict';
/* Müzik Durdu: the tunes, the surprise of each round and the ways to be thrown out. */

/* ---------- music: three small tunes in scale steps, _ = rest. 32 eighths each, with a chord root for every 4 ---------- */
const REST = -9, _ = REST, TUNES = [
  { m: [4, _, 4, 5, 4, 2, 0, _, 1, _, 1, 2, 1, _, 4, _, 4, _, 4, 5, 4, 2, 0, _, 1, 3, 2, 1, 0, _, 7, _], b: [0, 0, 4, 4, 0, 0, 4, 0] },
  { m: [0, 2, 4, 7, _, 7, 6, 4, 5, _, 3, _, 4, _, _, 2, 0, 2, 4, 7, _, 7, 8, 7, 6, 4, 5, 6, 7, _, 7, _], b: [0, 0, 3, 0, 0, 0, 4, 0] },
  { m: [7, _, 6, 7, 4, _, 2, _, 5, _, 4, 5, 2, _, 0, _, 3, 3, 5, 3, 2, 2, 4, 2, 1, 1, 3, 1, 0, _, 4, _], b: [0, 0, 3, 0, 3, 0, 4, 0] }
];
const SCALE = [0, 2, 4, 5, 7, 9, 11], note = (deg, key) => 440 * Math.pow(2, (SCALE[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7) + key - 9) / 12);
/* The tune is written a little ahead onto the clock of the sound card, so it stays even when the picture stutters.
   It has a tap of its own: Tune.cut() closes it and silence is there at once.
   q: { tune, key, every, left, mute, back } and counters: vn = eighths the picture has seen, n = eighths given to the sound card, at = when the next one sounds */
const Tune = Object.assign(Object.create(Snd), {
  tap: null, AHEAD: .2,
  cut() { if (this.tap) { try { this.tap.gain.setValueAtTime(0, Snd.ac.currentTime); this.tap.disconnect(); } catch (e) { /* already gone */ } this.tap = null; } },
  eighth(q, i, at) {
    i = q.back ? 31 - (i % 32) : i % 32; const t = TUNES[q.tune], d = t.m[i], r = t.b[i >> 2], L = q.every / 60, B = i % 4;
    if (d > REST) { const f = note(d, q.key); if (q.back) this.tone(f * .8, f, L * 1.1, 'sawtooth', .045, at); else { this.tone(f, f, L * 1.25, 'square', .05, at); this.tone(f * 2, f * 2, L * .5, 'triangle', .04, at); } }
    if (B === 0) { this.tone(note(r - 14, q.key), note(r - 14, q.key) * .98, L * 1.3, 'triangle', .26, at); this.tone(125, 45, .13, 'sine', .3, at); } else if (B === 2) { for (const u of [2, 4]) this.tone(note(r + u - 7, q.key), note(r + u - 7, q.key), L * .7, 'triangle', .07, at); this.noise(.07, .15, 1900, 1100, 'bandpass', 1, at); } else this.noise(.025, .05, 7000, 6000, 'highpass', .8, at);
  },
  /* once every tick while the music plays. True on every second eighth: that is when things jump */
  step(q) {
    const a = Snd.ac, L = q.every / 60; let fix = 0;
    if (a && Snd.on && !q.mute && a.state === 'running') {
      const now = a.currentTime; if (!this.tap) { this.tap = a.createGain(); this.out = this.tap; this.tap.connect(Snd.out); q.at = 0; }
      if (!(q.at > now)) { q.at = now + .02; q.n = q.vn; } while (q.at < now + this.AHEAD) { this.eighth(q, q.n++, q.at - now); q.at += L; }
      if (now !== q.seen) { fix = clamp((q.n - (q.at - now) / L - q.vn - 1 + q.left / q.every) * q.every * .15, -.5, 3); q.seen = now; } // the picture follows the sound
    }
    q.left -= 1 + fix; M.beat += (1 + fix) / q.every / 2; if (q.left > 0) return false; q.left += q.every; return ++q.vn % 2 === 1;
  }
});

/* ---------- what makes each round different ----------
   on() at the start of the round, tick() every tick, stop() when the music stops, sit(k, chair) when somebody lands on a free chair (return true if they may not stay) */
const good = (M) => M.chairs.filter((h) => !h.bad);
const RULES = [
  { id: 'normal', ad: '', alt: '' },
  { id: 'sahte', ad: 'Bozuk plak!', alt: 'Sahte duruşa kanma', on(M) { M.fakes = [rnd(60, 100), rnd(140, 200)].slice(0, Math.random() < .5 ? 1 : 2); M.len = Math.max(M.len, M.fakes[M.fakes.length - 1] + rnd(60, 130)); }, tick(M) { if (M.ph === 'cal' && M.fakes.length && M.t > M.fakes[0]) { M.fakes.shift(); fake(); } } },
  { id: 'firlat', ad: 'Zıplak koltuk!', alt: 'Biri fırlatıyor. Hangisi?', on(M) { pick(M.chairs).yay = 1; }, tick(M) { for (const h of M.chairs) { const k = h.who; if (h.yay && k && !h.f && k.hal === 'otur' && k.t > 34) { h.yay = 0; h.vh = 15; h.sq = -.4; h.who = null; throwUp(k, 15); Au.launch(); sayK(k, 'FIRLATTI!', 38, '#ffd23e'); freeze(4); quake(10); gas(h.x, h.fy, 6, 5, toz, .8); if (k.no >= 0) count('firla'); } } } },
  { id: 'osuruk', ad: 'Osuruk yastığı!', alt: 'Oturan etrafı dağıtır', on(M) { pick(M.chairs).yastik = 1; }, sit(k, h) { if (!h.yastik) return; h.yastik = 0; Au.fart(); quake(13); freeze(4); h.sq = -.35; say('PIRRRT!', h.x, h.fy + 34, 48, '#b6f24a', 70); gas(h.x, h.fy - 40, 9, 10, gaz, 1.45); for (const q of M.kids) if (q !== k && q.hal !== 'out' && hyp(q.gx - h.x, q.gz - h.z) < 235) { const d = hyp(q.gx - h.x, q.gz - h.z) || 1; knock(q, (q.gx - h.x) / d * 10, (q.gz - h.z) / d * 7, 9, 60); } if (k.no >= 0) count('osuruk'); } },
  { id: 'kacan', ad: 'Sandalyeler kaçıyor!', alt: 'Yakala, otur', walk: 1, tick(M) { for (const h of M.chairs) { if (h.who) { h.run = 0; continue; } let sx = Math.cos(h.w += .02) * .7, sz = Math.sin(h.w * 1.3) * .6; if (M.ph === 'dur') { let q = null, b = 1e9; for (const k of M.kids) { const d = hyp(k.gx - h.x, k.gz - h.z); if (d < b && k.hal !== 'out') { b = d; q = k; } } if (q && b < 250 && M.t < 80) { sx = (h.x - q.gx) / b * 3.3; sz = (h.z - q.gz) / b * 2.5; } } for (const g of M.chairs) if (g !== h) { const d = hyp(g.x - h.x, (g.z - h.z) * 1.5) || 1; if (d < 125) { sx += (h.x - g.x) / d * 2.2; sz += (h.z - g.z) / d * 2.2; } } h.run = 1; const ex = (h.x + sx - CX) / 262, ez = (h.z + sz) / 118; if (ex * ex + ez * ez < 1) { h.x += sx; h.z += sz; } else { h.x += (CX - h.x) * .02; h.z -= h.z * .02; } h.tx = h.x; h.tz = h.z; } } },
  { id: 'ordek', ad: 'Ördek var!', alt: 'Ördeğe oturma', on(M) { pick(M.chairs).ordek = 1; }, sit(k, h) { if (!h.ordek) return; h.ordek = 0; const s = pick([-1, 1]); M.duck = { x: h.x, y: h.fy - seatOf(h), F: h.fy + 14, vx: s * 7, vy: -9, a: 0, s }; throwUp(k, 14); k.vx = -s * 4; Au.duck(); sayK(k, 'VAK!', 46, '#ffd23e'); freeze(5); quake(9); sparks(h.x, h.fy - 60, 10); return true; } },
  { id: 'buz', ad: 'Buz pisti!', alt: 'Sandalyeyle kay', ice: 1,
    sit(k, h) { h.vx = k.dx * Math.min(13, k.v * 1.05); h.vz = k.dz * k.v * .7; Au.spin(); },
    tick(M) { for (const h of M.chairs) { if (!h.vx && !h.vz) continue; h.x += h.vx; h.z += h.vz; h.vx *= .965; h.vz *= .965; const ex = (h.x - CX) / 350, ez = h.z / 160; if (ex * ex + ez * ez > 1) { h.x -= h.vx; h.z -= h.vz; h.vx *= -.7; h.vz *= -.7; Au.land(1); }
      for (const g of M.chairs) if (g !== h && hyp(g.x - h.x, g.z - h.z) < 74) { const d = hyp(g.x - h.x, g.z - h.z) || 1, v = hyp(h.vx, h.vz), nx = (g.x - h.x) / d, nz = (g.z - h.z) / d; if (v < 1) continue; g.vx = nx * v * .9; g.vz = nz * v * .9; h.vx *= -.25; h.vz *= -.25; g.tx = g.x += nx * 8; g.tz = g.z += nz * 8; Au.crash(); quake(5); sparks((h.x + g.x) / 2, h.fy - 40, 9); const q = g.who; if (v > 3.5 && q && !g.f && q.hal === 'otur') { knock(q, nx * 9, nz * 4, 10, 34); freeze(4); if (q.no >= 0 || h.who && h.who.no >= 0) say('ÇARPTI!', g.x, g.fy + 34, 38, '#7fe3ff'); } }
      if (hyp(h.vx, h.vz) < .3) h.vx = h.vz = 0; h.tx = h.x; h.tz = h.z; } } },
  { id: 'cuce', ad: 'Cüceler!', alt: '', size: .6, reach: .78 },
  { id: 'kafa', ad: 'Koca kafalar!', alt: 'Tos at', head: 1.5 },
  { id: 'ters', ad: 'Geri sar!', alt: 'Yön birden döner', back: 1, on(M) { M.flip = rnd(50, 90); }, tick(M) { if (M.ph === 'cal' && M.t > M.flip) { M.flip += rnd(70, 120); M.yon *= -1; M.mus.back = !M.mus.back; Tune.cut(); Au.spin(); say('TERS!', CX, 100, 46, '#7fe3ff', 34); for (const k of M.kids) { k.hop = 1; k.vha = .25; } } } },
  { id: 'hizli', ad: 'Turbo müzik!', alt: '', tempo: 1.6, every: 6 },
  { id: 'sessiz', ad: 'Ses gitti!', alt: 'Hoparlöre bak', mute: 1 },
  { id: 'karanlik', ad: 'Elektrik gidecek!', alt: 'Yerini aklında tut', dark: 1 },
  { id: 'takas', ad: 'Yer değiştir!', alt: 'Durunca sandalyeler zıplar', stop(M) { let m = 0; for (const h of M.chairs) m += h.x; const u = m / M.chairs.length > CX + 40 ? -1 : m / M.chairs.length < CX - 40 ? 1 : pick([-1, 1]); M.chairs.forEach((h, i) => { h.x0 = h.x; h.z0 = h.z; h.tx = CX + u * (245 - Math.floor(i / 2) * 132); h.tz = M.chairs.length > 1 ? (i % 2 ? 60 : -60) : rnd(-40, 40); h.jump = 1; }); Au.swap(); } },
  { id: 'taht', ad: 'Altın taht!', alt: 'Oturana +1 sayı', on(M) { const h = pick(M.chairs); h.kral = 1; } },
  { id: 'kedi', ad: 'Kedi geziyor!', alt: 'Kediye oturma', on(M) { M.cat = { h: pick(M.chairs), t: 0 }; }, tick(M) { const c = M.cat; if (!c || !c.h) return; if (M.ph === 'cal' && M.chairs.length > 1 && ++c.t > 52) { c.t = 0; c.from = c.h; c.h = pick(M.chairs.filter((h) => h !== c.h)); Au.hop(); } }, sit(k, h) { const c = M.cat; if (!c || c.h !== h) return; c.h = null; k.kedi = 95; throwUp(k, 10); Au.cat(); sayK(k, 'MIYAAAV!', 44, '#ffb02e', 60); freeze(5); quake(9); return true; } },
  { id: 'plak', ad: 'Dönen plak!', alt: 'Sandalyeler dönüyor', disc: 1, on(M) { M.spin = -M.yon * .014; }, tick(M) { const n = M.chairs.length; if (M.ph === 'dur' && M.t === 1) M.spin *= .8; if (M.ph === 'cal' || M.ph === 'dur') M.da = (M.da || 0) + M.spin; M.chairs.forEach((h, i) => { const a = (M.da || 0) + i * TAU / n; h.tx = CX + Math.cos(a) * 208; h.tz = Math.sin(a) * 104; if (M.ph !== 'gel') { h.x = h.tx; h.z = h.tz; } }); } }
];

/* ---------- ways to be thrown out ----------
   k is the kid, o.t counts ticks, o.s the side where the thing comes from or goes to. draw(c, o, k) paints behind the kid, over(c, o, k) in front. A kid leaves when o.t passes len.
   kenar: the kid first jumps near the edge, orta: more to the middle */
const back2 = (q) => 1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2);
const OUTS = {
  kapak: { len: 64, step(o, k) { if (o.t < 18) { k.panik = 1; if (o.t > 5) k.h = 6 + Math.sin(o.t) * 4; } if (o.t === 18) Au.fall(); if (o.t > 18) { k.vh -= .8; k.h += k.vh; k.panik = 1; if (k.h < -260 && !o.ok) { o.ok = 1; k.hide = 1; Au.thud(); quake(9); gas(k.gx, k.F, 7, 5, toz); } } },
    draw(c, o, k) { const q = clamp(Math.min(o.t / 6, (64 - o.t) / 6), 0, 1); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(k.gx, k.F, 76 * q, 26 * q, 0, 0, TAU); c.fill(); c.fillStyle = '#080203'; c.beginPath(); c.ellipse(k.gx, k.F + 2, 68 * q, 21 * q, 0, 0, TAU); c.fill(); }, clip: 1 },
  /* mum's slipper, thrown from far away */
  terlik: { len: 70, step(o, k) { if (o.t < 16) { k.panik = 1; k.dir = -o.s; } if (o.t === 1) Au.spin(); if (o.t === 16) { k.vx = o.s * 15; k.vh = 15; k.va = o.s * .5; Au.smack(); freeze(8); quake(20); sayO(k, 'TERLİK!', 58, '#ffd23e', 55); sparks(k.gx, k.F - 130, 20); bits(k.gx, k.F - 130, 8, ['#fff'], 7, .3, 6, 40); } if (o.t >= 16) fly(k); },
    over(c, o, k) { const t = o.t; if (t < 16) { const q = 1 - t / 16; put(c, terlik(), o.x - o.s * (40 + q * 720), k.F0 - 145 - q * 330, -o.s * q * 9, o.s, 1); } else { const q = t - 16; put(c, terlik(), o.x - o.s * (40 + q * 7), k.F0 - 145 - q * 10 + q * q * .42, -o.s * q * .16, o.s, 1); } } },
  /* a jump, a higher jump, gone */
  trambolin: { len: 72, on(o) { o.n = 0; }, step(o, k) { k.panik = 1; const t = o.t; if (t < 42) { const a = t < 16 ? 0 : 16, b = a ? 42 : 16, q = (t - a) / (b - a); k.h = Math.sin(q * PI) * (a ? 130 : 60) + (a ? 38 : 38 * q); if (a) k.a = q * TAU * o.s; if (t === 15 || t === 41) { o.sq = 1; k.vsq = .25; Au.tramp(++o.n); quake(3 + o.n * 3); } } else { if (t === 42) { k.vh = 26; k.va = .4 * o.s; k.a = 0; freeze(5); sayO(k, 'BOİNG!', 56, '#ff7a2b', 50); gas(k.gx, k.F, 6, 6, toz); } k.panik = 0; k.vh -= .3; k.h += k.vh; k.a += k.va; if (t === 66) Au.ping(); } o.sq = (o.sq || 0) * .82; },
    draw(c, o, k) { const q = back2(Math.min(1, o.t / 8)), z = o.t > 62 ? (72 - o.t) / 10 : 1, u = o.sq || 0; c.save(); c.translate(k.gx, k.F0 + 14); c.scale((mix(.3, 1, q) + u * .12) * z, (mix(.3, 1, q) - u * .45) * z); c.drawImage(tramp(), -85, -75, 170, 75); c.restore(); } },
  /* a bear's paw grabs from the side */
  pati: { len: 58, kenar: 1, step(o, k) { if (o.t < 14) k.panik = 1; k.dir = o.s; if (o.t === 1) Au.roar(); if (o.t === 14) { Au.smack(); Au.scream(); freeze(7); quake(14); sayO(k, 'GEL BURAYA!', 44, '#ffb02e', 55); } if (o.t > 14 && o.t < 24) { k.a = -o.s * .5 + Math.sin(o.t) * .12; k.h = 10; } else if (o.t >= 24) { k.vx = o.s * (4 + (o.t - 24) * 1.5); k.gx += k.vx; k.a = -o.s * 1.1; k.h = 26; } },
    over(c, o, k) { const q = o.t < 14 ? 1 - o.t / 14 : 0, up = Math.sin(q * PI) * 40; put(c, pati(), k.gx + o.s * (138 + q * q * 420), k.F - k.h - 72 - up, o.s * (-.06 - q * .4) + (o.t > 14 && o.t < 24 ? Math.sin(o.t * 1.4) * .05 : 0), o.s, 1); } },
  /* a goose flies off with you */
  kaz: { len: 74, step(o, k) { k.panik = 1; k.dir = o.s; if (o.t === 2 || o.t === 42) Au.honk(); if (o.t === 18) { Au.scream(); freeze(5); quake(8); sayO(k, 'GÜLE GÜLE!', 44, '#ff8fc0', 60); } if (o.t > 18) { const q = o.t - 18; k.gx += o.s * Math.min(13, q * .32); k.h += Math.min(6, q * .22) + Math.sin(q * .3) * 1.4; k.a = -o.s * .35 + Math.sin(q * .3) * .22; } },
    over(c, o, k) { const q = Math.max(0, 1 - o.t / 18), f = Math.sin(o.t * .75), [hx, hy, hr] = headAt(k); put(c, kaz(), hx + o.s * 62 - o.s * q * 660, hy - hr - 40 - q * q * 200 + f * 5, -o.s * .12 + (o.t < 18 ? o.s * .3 : 0), o.s * (1 - f * .05), 1 + f * .13); } },
  mancinik: { len: 76, orta: 1, step(o, k) { k.dir = o.s; const p = kolTip(o, k); if (o.t < 12) { const q = o.t / 12; k.gx = mix(o.x, p[0], q); k.a = -o.s * 1.4 * q; setY(k, mix(k.F0 - LEG * k.s, p[1] - 16, q) - Math.sin(q * PI) * 60); } else if (o.t < 30) { k.gx = p[0]; setY(k, p[1] - 16); k.a = -o.s * 1.4; k.panik = 1; if (o.t % 6 === 2) { Au.creak(); quake(2); } } else { if (o.t === 30) { Au.shot(); freeze(4); quake(20); sayO(k, 'FIRLAT!', 56, '#ff7a1a', 50); } const q = (o.t - 30) / 38; k.panik = 0; k.a += .4; k.zoom = mix(1, .08, Math.sqrt(Math.min(1, q))); k.gx = clamp(o.x + o.s * mix(110, 250, q), 60, W - 60); setY(k, k.F0 - 260 - Math.sin(Math.min(1, q) * 2.2) * 130); if (o.t === 68) { Au.ping(); k.hide = 1; o.star = [k.gx, k.F0 - 260 - Math.sin(2.2) * 130]; } } },
    draw(c, o, k) { const z = Math.min(1, back2(Math.min(1, o.t / 8))) * (o.t > 58 ? Math.max(0, 1 - (o.t - 58) / 12) : 1); if (z < .02) return; c.save(); c.translate(o.x + o.s * 168, k.F0 + 12); c.scale(o.s * z, z); c.save(); c.translate(0, -(387 - 257) * MK); c.rotate(kolA(o)); c.drawImage(kol(), -425.6 * MK, -168.2 * MK, 471 * MK, 198 * MK); c.restore(); c.drawImage(manc(), -339 * MK, -387 * MK, 477 * MK, 387 * MK); c.restore(); }, over(c, o) { if (o.star) star(c, o.star[0], o.star[1], 24 * (76 - o.t) / 8); } },
  inek: { len: 58, orta: 1, step(o, k) { if (o.t < 18) { k.panik = 1; k.dir = -o.s; } if (o.t === 1) Au.moo(); if (o.t < 18 && o.t % 5 === 0) quake(3); if (o.t === 18) { Au.thud(); Au.scream(); freeze(7); quake(20); sayO(k, 'MÖÖÖ!', 58, '#fff', 50); sparks(k.gx, k.F - 90, 16); } if (o.t > 18) { k.gx = o.x + o.s * (o.t - 18) * 15; k.h = 60; k.a = o.s * 1.2 + Math.sin(o.t) * .1; } },
    over(c, o, k) { const x = o.x - o.s * 118 + o.s * (o.t - 18) * (o.t < 18 ? 36 : 15), w = Math.sin(o.t * .32); put(c, inek(), x, k.F0 - 92 - Math.abs(w) * 26, o.s * w * .12, o.s, 1); } },
  yutar: { len: 78, step(o, k) { M.yut = o.t > 4 && o.t < 42; if (o.t < 10) k.panik = 1; if (o.t === 4) { Au.suck(); sayO(k, 'HÜÜÜP!', 50, '#ffb02e', 44); } if (o.t >= 10 && o.t < 42) { const q = (o.t - 10) / 32, e = q * q; k.gx = mix(o.x, CX, e); k.gz = mix(o.z, -192, e); k.F = CY + k.gz * K; k.zoom = mix(1, .3, e); k.a += .35; setY(k, mix(k.F0 - LEG * k.s, HY + AGIZ[1], e) - Math.sin(q * PI) * 70); } if (o.t === 42) { k.hide = 1; M.gulp = 30; Au.gulp(); quake(6); } if (o.t === 56) { Au.burp(); M.gulp = 22; sayO(k, 'GARK!', 54, '#b6f24a', 46); gas(CX, HY + AGIZ[1], 6, 6); } } }
};
/* puts the waist of a kid at height y on the screen, whatever its size */
const setY = (k, y) => { k.h = (k.F - y) / (depth(k.gz) * k.zoom) - LEG * k.s; };
/* the arm of the catapult: turn and place of the spoon */
const kolA = (o) => (o.t < 12 ? 0 : o.t < 30 ? -.1 * (o.t - 12) / 18 : Math.min(1.35, (o.t - 30) * .34));
function kolTip(o, k) { const a = kolA(o), x = (57.7 - 425.6) * MK, y = (22.9 - 168.2) * MK; return [o.x + o.s * (168 + x * Math.cos(a) - y * Math.sin(a)), k.F0 + 12 - 130 * MK + x * Math.sin(a) + y * Math.cos(a)]; }
/* free flight of a kid that is being thrown out */
function fly(k) { k.gx += k.vx; k.h += k.vh; k.vh -= .5; k.a += k.va; k.trail = 1; }
