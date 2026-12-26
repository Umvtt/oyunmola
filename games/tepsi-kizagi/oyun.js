/* Tepsi Kızağı. Two kids race down a snowy hill on tea trays, one button each.
   Tap: hop. Hold in the air: somersault. A clean landing gives a boost, a bad one makes you a snowball.
   Land on the other one to plant them in the snow. */
/* times of day: a tint over the mountain picture and how it is mixed; the last one is a snowfall */
const DAYS = [['', ''], ['#3a4f9a', 'color'], ['rgba(190,70,120,.55)', 'color'], ['rgba(120,140,170,.62)', 'source-over', 1]];
const WINS = 3, G = .32, VMAX = 8.6, DRAG = .0132, BOOSTV = 13.2, HOP = 6.9, SPIN = .172;
let M = null;
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/* very high flights come down quicker, so the snow stays in the picture */
const pull = (p) => clamp((M.hy(p.x) - p.y - (M.world.g ? 330 : 210)) * .002, 0, .5);

/* ---------- one racer. (x, y) is the point where the tray touches the snow, a is the tray's angle ---------- */
class Racer {
  constructor(o) { Object.assign(this, { x: 90, y: 0, vx: 0, vy: 0, a: 0, va: 0, ground: true, rot: 0, holdT: 0, boost: 0, blaze: 0, wreck: 0, br: 24, ba: 0, bury: 0, rider: null, fin: 0, sq: 0, vsq: 0, airT: 0, held: 0, thrown: 0, hurt: 0, flips: 0, joy: 0, lean: 0, vlean: 0 }, o); this.resize(1); }
  resize(k) { const w = M.world; this.k = k; this.man = new Kukla({ kim: this.kim, kit: this.kit, s: .66 * k, headS: 1.28 * (w.head ? w.head / 1.28 : 1), dir: w.back ? -1 : 1, x: this.x, y: this.y }); this.st = this.man.st; this.spin = SPIN * (w.spin || 1) * (k < 1 ? 1.25 : k > 1 ? .85 : 1); }
  get mass() { return (.8 + this.st.guc * .1) * this.k; }
  air() { this.ground = false; this.airT = 0; this.rot = 0; this.y -= 3; }
  hop() { const s = M.slope(this.x), n = hyp(1, s), J = (M.world.hop || HOP) * (.93 + this.st.zip * .02); this.vx += J * s / n * .35; this.vy -= J / n; this.air(); this.holdT = 0; this.va = 0; this.vsq = .06; Snd.jump(); this.snow(5, 3); }
  snow(n, v = 2) { puff(M.sx(this.x) - 20, M.sy(this.y), n, 'rgba(255,248,240,.85)', v); }
  crash(say) {
    this.wreck = 78 - this.st.guc * 3; this.br = 21 * Math.sqrt(this.k); this.ba = this.a; this.boost = this.blaze = 0; this.rider = null; this.bury = 0; this.thrown = 0; this.vy = Math.min(this.vy, 0) * .3 - 3; this.vx = Math.max(3.4, this.vx * .62); this.ground = false; this.y -= 4;
    Ses.fall(.8); Snd.punch(.7); freeze(4); quake(9); const x = M.sx(this.x), y = M.sy(this.y); bits(x, y - 20, 18, ['#fff', '#ffe9d8', '#f0d6cc'], 8, .25, 10, 45); this.snow(8, 5); shout(say || pick(['PAT!', 'KÜT!', 'YUVARLANDI!', 'AYYY!']), x, y - 135, 32, '#ffb36b');
  }
  plant(by) { this.bury = 62 - this.st.guc * 3; this.boost = this.blaze = 0; this.wreck = 0; this.rider = null; this.vx *= .35; this.vy = 0; this.y = M.hy(this.x); this.ground = true; }
  mash() { if (this.wreck > 8) { this.wreck -= 7; this.vsq = .08; this.snow(2); } if (this.bury > 8) { this.bury -= 7; this.snow(3); } }
  step(b) {
    const w = M.world, g = w.g || G, t = this; if (t.held) { t.held--; t.body(); return; }
    const px = t.vx, py = t.vy, foe = M.run[1 - t.i], gap = foe.x - t.x, help = t.fin || M.over ? 1 : 1 + clamp(gap, -300, 500) / 500 * (gap > 0 ? (t.lazy < 120 ? .19 : -.1) : t.lazy < 120 ? .08 : .3) - (t.lazy > 200 && !M.idle && t.i < M.humans ? .17 : 0), vmax = VMAX * (w.vmax || 1) * (.965 + t.st.hiz * .012) * help * (t.rider ? .84 : 1) * (t.i && M.humans === 1 && !M.idle ? .85 + M.level * .155 : 1);
    t.lazy = b.d ? 0 : (t.lazy || 0) + 1; if (b.hit && !t.fin) t.mash(); if (t.hurt) t.hurt--;
    if (t.bury) { t.bury--; const s = M.slope(t.x); t.vx = mix(t.vx, 1.7, .08); t.x += t.vx; t.y = M.hy(t.x); t.a = Math.atan(s); if (!t.bury) { t.hop(); t.vx = 6.5; t.vy -= 2; t.hurt = 100; Snd.boing(); shout('PLOP!', M.sx(t.x), M.sy(t.y) - 60, 28, '#fff'); } t.body(); return; }
    if (t.wreck) t.wreck--;
    if (t.ground) {
      const s = M.slope(t.x), n = hyp(1, s), top = t.wreck ? vmax * .74 : t.boost ? BOOSTV * Math.min(help, 1.1) * (w.vmax ? 1.06 : 1) : vmax; let v = (t.vx + t.vy * s) / n; v += g * s / n - DRAG * v; if (!t.fin) { if (v < top) v += t.boost ? .32 : .05; else v += (top - v) * (w.ice ? .02 : .05); if (v < 3.6) v += .14; } else v = t.brake ? v * .9 : Math.max(v * .995, 7.5);
      const x1 = t.x + v / n, y1 = t.y + v * s / n + g, h = M.hy(x1);
      if (h > y1 + 1.2) { t.x = x1; t.y = y1; t.vx = v / n; t.vy = v * s / n; t.air(); t.y += 3; } else { t.x = x1; t.y = h; const s2 = M.slope(x1), m = hyp(1, s2); t.vx = v / m; t.vy = v * s2 / m; }
      t.a += angle(Math.atan(M.slope(t.x)) - t.a) * .45; if (v > 5 && Loop.tick % 3 === t.i && !w.ice) puff(M.sx(t.x) - 34, M.sy(t.y) - 2, 1, 'rgba(255,248,240,.75)', 1.6);
      if (t.wreck) { t.br = Math.min(46, t.br + .32); t.ba += v / t.br; if (t.wreck === 1) t.pop(); } else if (b.hit && !t.fin && M.go) t.hop();
    } else {
      t.airT++; t.vy = Math.min(17, t.vy + g - (M.gust || 0) + pull(t)); t.x += t.vx; t.y += t.vy; const h = M.hy(t.x), s = M.slope(t.x), sa = Math.atan(s), high = h - t.y;
      if (t.wreck) t.ba += .16; else if (w.jet) { if (b.d && !t.fin) { t.vy -= .56; if (t.vx < 11.5) t.vx += .09; const [q, z] = t.at(-44, 4); flame(q, z, 10); } t.a += angle(sa * .5 - (b.d ? .35 : 0) - t.a) * .08; }
      else { t.holdT = b.d ? t.holdT + 1 : 0; const diff = angle(sa - t.a); if (t.thrown) t.va *= .985; else if (t.holdT > 5 && !t.fin) t.va += (-t.spin - t.va) * .22; else { t.va *= .8; if (Math.abs(diff) < 1.3) t.a += diff * .07; else t.va -= .006; } t.a += t.va; t.rot -= t.va; }
      if (t.y >= h && t.vy > t.vx * s - .5) t.land(h, s, sa);
      else if (t.boost) t.boost -= .35;
    }
    if (t.boost > 0 && t.ground) t.boost = Math.max(0, t.boost - 1); if (t.boost < 0) t.boost = 0; if ((t.boost || t.blaze) && !t.wreck) { const [q, z] = t.at(-46, 6); flame(q, z, (t.ground ? 10 : 7) + Math.min(8, t.boost * .06)); if (!t.ground) flame(q - t.vx * .5, z - t.vy * .5, 6); }
    if (t.rider && --t.rider.t < 0) t.drop(); t.vlean += (-t.lean * .14 - (t.vx - px) * .05 - t.va * .1); t.vlean *= .82; t.lean = clamp(t.lean + t.vlean, -.5, .5);
    t.vsq += -t.sq * .22; t.vsq *= .8; t.sq = clamp(t.sq + t.vsq, -.3, .3); t.body(px, py);
  }
  pop() { this.wreck = 0; bits(M.sx(this.x), M.sy(this.y) - 24, 16, ['#fff', '#ffe9d8'], 8, .25, 11, 40); this.hop(); this.vy += 1.5; this.a = Math.atan(M.slope(this.x)); this.hurt = 30; Snd.boing(); }
  land(h, s, sa) {
    const w = M.world, n = hyp(1, s), hard = (this.vy - this.vx * s) / n, v = Math.min(15.5, (this.vx + this.vy * s) / n); this.y = h; this.ground = true; this.vx = v / n; this.vy = v * s / n; this.vsq = -clamp(hard * .02, .02, .13); if (hard > 3) { Snd.land(clamp(hard / 9, .4, 1)); this.snow(3 + hard * .5, 3); quake(clamp(hard * .7 - 2, 0, 7)); }
    if (this.wreck) return; const d = Math.abs(angle(sa - this.a)), f = Math.floor((this.rot + .95) / TAU), x = M.sx(this.x), y = M.sy(this.y); this.va = 0;
    const lim = w.tub ? 1.5 : this.fin ? 9 : 1; if (d > lim) return this.crash(this.thrown ? 'PAAAT!' : ''); if (this.thrown) this.thrown = 0;
    if (f > 0) { const best = d < .24; this.boost = Math.min(190, (34 + f * 30 + (best ? 14 : 0)) * (w.boost || 1)); this.flips += f; ring(x, y, 50 + f * 25, f > 1 ? '#ff7a1a' : '#ffd23e'); sparks(x, y, 6 + f * 5, '#ffd23e', 9); if (f > 1) { quake(6 + f * 2); freeze(2); } Snd.throw(); Snd.tone(200, 700 + f * 200, .25, 'sawtooth', .07); shout(['', best ? 'TERTEMİZ!' : 'TAKLA!', 'ÇİFT TAKLA!', 'ÜÇLÜ TAKLA!', 'DELİ BU!'][Math.min(4, f)], x, y - 105, 26 + f * 7, ['', '#ffe08a', '#ff9d3c', '#ff6a2a', '#ff4b6b'][Math.min(4, f)]); if (this.i === 0) { count('takla', f); M.coins += f; if (best) count('temiz'); } if (this.rider) this.drop(); }
    else if (d > .6) { this.vx *= .8; this.vlean = .12; shout('HOOP!', x, y - 90, 22); }
  }
  drop() { const r = this.rider; if (!r) return; this.rider = null; M.obj.push({ k: r.k === 'koyun' ? 'koyun' : 'kafa', x: this.x, y: this.y - 70, vx: this.vx * .6, vy: -9, a: 0, va: .2, fly: 1, on: 0 }); Snd.boing(); }
  /* a point of the tray in screen units */
  at(u, v) { const c = Math.cos(this.a), s = Math.sin(this.a), k = this.k; return [M.sx(this.x) + (u * c - v * s) * k, M.sy(this.y) + (u * s + v * c - 12) * k]; }
  /* places the kid on the tray; hands and head swing on springs */
  body() {
    const p = this.man, k = this.k, up = !this.ground || this.joy, [x, y] = this.at(-9 * p.dir, M.world.tub ? -27 : -15 - (TRAYS[this.pan][4] || 0)); const mx = x + M.cam.x, my = y + M.cam.y, dx = mx - p.x, dy = my - p.y; p.x = mx; p.y = my; p.a = this.a + (this.lean - (this.boost ? .32 : .12)) * (M.world.back ? .4 : 1);
    const ax = dx - (p.ox || 0), ay = dy - (p.oy || 0); p.ox = dx; p.oy = dy; p.vha += -p.ha * .12 - clamp(ax, -6, 6) * .035 + this.va * .22; p.vha *= .83; p.ha = clamp(p.ha + p.vha, -.75, .75); p.vsq += -p.sq * .2 - clamp(ay, -9, 9) * .006; p.vsq *= .8; p.sq = clamp(p.sq + p.vsq, -.3, .3);
    p.hands.forEach((h, i) => { const [sx, sy] = p.at(i ? 15 : -14, 38), R = (UP + FORE) * p.s, wob = Math.sin(Loop.tick * .35 + i * 2 + this.i) * 7; let q; if (up) q = p.at((i ? 34 : -22) + wob, 92 + wob); else { const e = this.at((i ? 27 : 5) * p.dir, -20); q = [e[0] + M.cam.x, e[1] + M.cam.y]; } h.vx = (h.vx + (q[0] - h.x - dx) * .3) * .6; h.vy = (h.vy + (q[1] - h.y - dy) * .3) * .6; h.x += h.vx + dx; h.y += h.vy + dy; const ux = h.x - sx, uy = h.y - sy, d = hyp(ux, uy) || 1; if (d > R * .98) { h.x = sx + ux / d * R * .98; h.y = sy + uy / d * R * .98; } });
  }
  head() { const h = this.man.head(); return h; }

  draw(c) {
    const t = this, k = t.k, X = M.sx(t.x), Y = M.sy(t.y), p = t.man, s = p.s, P = p.pic(), w = M.world;
    if (!t.held) { const gy = M.sy(M.hy(t.x)), q = clamp(1 - (gy - Y) / 260, .25, 1); c.globalAlpha = .3 * q; c.fillStyle = '#4a1f1a'; c.save(); c.translate(X, gy + t.lane + 2); c.rotate(Math.atan(M.slope(t.x))); c.beginPath(); c.ellipse(0, 0, 46 * q * k, 6 * q, 0, 0, TAU); c.fill(); c.restore(); c.globalAlpha = 1; }
    c.save(); c.translate(0, t.lane);
    if (t.bury) { // only the shorts and two kicking legs stick out
      const u = Loop.tick * .5, hard = t.bury > 14 ? .34 : .7, q = 1 + t.sq; c.save(); c.translate(X, Y + 2); c.rotate(t.a * .4 + Math.sin(u) * .06); c.scale(1 / q, q);
      for (const i of [0, 1]) { c.save(); c.translate(i * 19 * s - 9 * s, -44 * s); c.rotate(-PI / 2 + (i ? .28 : -.28) + Math.sin(u + i * 2.4) * hard); c.drawImage(P.up, -6 * s, -12 * s, 50 * s, 25 * s); c.translate(40 * s, 0); c.rotate(Math.sin(u * 1.3 + i) * .5); c.drawImage(P.up, -6 * s, -10 * s, 42 * s, 21 * s); c.translate(34 * s, 0); c.rotate(PI / 2); c.scale(1, -1); c.drawImage(P.shoe, -20 * s, -14 * s, 50 * s, 30 * s); c.restore(); }
      c.save(); c.translate(0, -30 * s); c.rotate(PI); c.drawImage(P.shorts, -34 * s, -24 * s, 68 * s, 60 * s); c.restore(); c.restore(); c.drawImage(heapPic(), X - 50 * k, Y - 24 * k, 100 * k, 42 * k); c.save(); c.translate(X + 62 * k, Y - 20 * k); c.rotate(-1.1); t.flat(c, .88 * k); c.restore(); c.restore(); return;
    }
    if (t.wreck) { const r = t.br; c.translate(X, Y - r + 3); c.save(); c.rotate(t.ba); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * PI / 2 + .5 + Math.sin(Loop.tick * .5 + i) * .2); c.translate(r * .72, 0); if (i % 2) c.drawImage(P.fore, -8 * s, -16 * s, 75 * s * .8, 32 * s); else { c.drawImage(P.up, -4 * s, -10 * s, 40 * s, 20 * s); c.translate(34 * s, 0); c.rotate(PI / 2); c.drawImage(P.shoe, -17 * s, -14 * s, 40 * s, 24 * s); } c.restore(); } c.drawImage(ballPic(), -r, -r, r * 2, r * 2); const q = s * p.headS, hw = t.st.w * q * .9, hh = t.st.h * q * .9; c.rotate(-.4); c.drawImage(P.head, -hw / 2, -r - hh * .42, hw, hh); c.restore(); c.save(); c.rotate(t.ba * .5 + 2); c.translate(r + 10, 0); c.rotate(PI / 2); t.flat(c, .64); c.restore(); c.restore(); return; }
    c.save(); c.translate(-M.cam.x, -M.cam.y); p.arm(c, 1);
    if (!w.tub) { c.save(); c.translate(M.cam.x, M.cam.y); t.trayAt(c, w); c.restore(); }
    // legs: both feet stick out in front
    const d = p.dir; for (const i of [1, 0]) { const kick = !t.ground || t.joy ? Math.sin(Loop.tick * .4 + i * 2.6) * 7 : Math.sin(Loop.tick * .5 + i) * 1.2, [hx, hy] = p.at(4, -4), [fx, fy] = (() => { const e = t.at((35 + i * 8) * d, -17 + kick - i * 3 - (w.tub ? 0 : (TRAYS[t.pan][4] || 0) * .8)); return [e[0] + M.cam.x, e[1] + M.cam.y]; })(), L = hyp(fx - hx, fy - hy), g = Math.atan2(fy - hy, fx - hx); c.save(); c.translate(hx, hy); c.rotate(g); c.drawImage(P.up, -6 * s, -11 * s, L + 10 * s, 23 * s); c.restore(); c.save(); c.translate(fx, fy); c.rotate(t.a - .9 * d); c.scale(d, 1); c.drawImage(P.shoe, -15 * s, -17 * s, 44 * s, 26 * s); c.restore(); }
    c.save(); c.translate(p.x, p.y); c.save(); c.rotate(t.a - 1.05 * d); c.scale(d, 1); c.drawImage(P.shorts, -31 * s, -17 * s, 62 * s, 52 * s); c.restore(); c.rotate(p.a); c.scale(d * (1 + t.sq * .5), 1 - t.sq * .5); c.drawImage(P.shirt, -31 * s, -57 * s, 62 * s, 66 * s); c.restore();
    const [nx, ny] = p.neck(), q = s * p.headS, hw = t.st.w * q, hh = t.st.h * q; c.save(); c.translate(nx, ny); c.rotate(p.a + p.ha); c.scale(d * (1 - p.sq), 1 + p.sq); if (t.rider && t.rider.k === 'kafa') c.drawImage(manHeadPic(), -34, -66, 66, 71); else c.drawImage(P.head, -hw / 2, -hh * .93, hw, hh); if (t.rider && t.rider.k === 'koyun') { c.rotate(Math.sin(Loop.tick * .3) * .12); c.drawImage(sheepPic(), -40, -hh * .8 - 54, 84, 70); } c.restore();
    p.arm(c, 0); c.restore(); if (w.tub) t.trayAt(c, w);
    if (t.hurt > 50 || t.thrown) { const [hx, hy] = [M.sx(nx), M.sy(ny) - hh * .9], u = Loop.tick * .2; for (let i = 0; i < 3; i++) star(c, hx + Math.cos(u + i * 2.1) * 26, hy + Math.sin(u + i * 2.1) * 7, 6); }
    c.restore();
  }
  trayAt(c, w) { const k = this.k; c.save(); c.translate(M.sx(this.x), M.sy(this.y)); c.rotate(this.a); if (w.tub) { c.drawImage(tubPic(), -66 * k, -60 * k, 132 * k, 70 * k); } else { const p = this.tray(); c.drawImage(p, -p.w / 2 * k, (6 - p.h) * k, p.w * k, p.h * k); if (w.jet) c.drawImage(rocketPic(), -84 * k, -46 * k, 72 * k, 42 * k); } c.restore(); }
  tray() { return trayPic[this.pan](); }
  flat(c, k) { const p = this.tray(); c.drawImage(p, -p.w / 2 * k, -p.h / 2 * k, p.w * k, p.h * k); }
}

/* ---------- match and rounds ---------- */
let bag = null; // filled when the pictures are there
function newMatch(o, idle) { M = { ...o, idle, sc: [0, 0], coins: 0, round: 0 }; const mine = (!idle && Mine && Mine.ball) || 'kirmizi', others = Object.keys(TRAYS).filter((k) => k !== mine); M.pans = [mine, o.humans === 2 ? (mine === 'mavi' ? 'kirmizi' : 'mavi') : pick(others)]; FX.length = WORDS.length = 0; newRound(o.rule || (idle ? 'trambolin' : 'normal')); }
function newRound(first) {
  const r = M.rule = bag(first); M.round++; M.front = M.lost ?? (Math.random() < .5 ? 1 : 0); // the loser of the last round starts in front
  M.t = 0; M.over = 0; M.end = 0; M.go = 0; M.world = r; M.gust = 0; M.yeti = M.lav = M.big = null; M.obj = []; M.kick = null; M.close = 0; M.rope = r.rope ? 1 : 0; M.day = r.id === 'normal' ? DAYS[0] : DAYS[(M.round || 0) % DAYS.length]; background((c) => { const i = IMG['a-dag']; if (has('a-dag')) { const k = Math.max(W / i.width, H / i.height); c.drawImage(i, (W - i.width * k) / 2, 0, i.width * k, i.height * k); } const t = r.dark ? 'rgba(5,8,24,.84)' : M.day[0]; if (t) { c.globalCompositeOperation = r.dark ? 'source-over' : M.day[1]; c.fillStyle = t; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; } });
  const L = M.hill = makeHill(r.id === 'normal' ? 7000 : r.g && r.g < .2 ? 8400 : 7800, r.list || FUN), h = L.h; M.hy = (x) => { const q = clamp(x / STEP, 0, h.length - 2), i = q | 0; return mix(h[i], h[i + 1], q - i); }; M.slope = (x) => { const i = clamp((x / STEP) | 0, 1, h.length - 3), q = clamp(x / STEP - i, 0, 1); return mix(h[i + 1] - h[i - 1], h[i + 2] - h[i], q) / (2 * STEP); };
  M.z = 1.2; M.vw = W / 1.2; M.vh = H / 1.2; M.cam = { x: -120, y: M.hy(300) - 350 }; M.sx = (x) => x - M.cam.x; M.sy = (y) => y - M.cam.y;
  M.run = []; M.teams.forEach((t, i) => M.run.push(new Racer({ i, team: i, kim: t.kim[0], kit: t.kit, pan: M.pans[i], lane: i ? -11 : 15, x: 118 + (i === M.front ? 27 : -27), y: M.hy(110) })));
  for (let i = 0; i < 4; i++) for (let q = 0; q < 9; q++) { const x = mix(800, L.fin - 700, (i + Math.random()) / 4); if (!M.obj.some((o) => Math.abs(o.x - x) < 200)) { M.obj.push({ k: 'cay', x, y: M.hy(x) - rnd(64, 120), on: 1, w: rnd(0, 6), a: 0 }); break; } }
  M.trees = []; for (let x = 200; x < L.fin + 1200; x += rnd(120, 420)) M.trees.push([x, rnd(.55, 1)]); M.dots = []; for (let x = 0; x < L.fin + 1700; x += rnd(28, 70)) M.dots.push([x, rnd(24, 210), rnd(8, 34)]);
  if (has('cay-ocagi')) M.obj.push({ k: 'ocak', x: L.fin + 640, y: M.hy(L.fin + 640), on: 1, a: 0 }); else for (const [x, z] of [[400, 0], [450, 1], [474, -1], [504, 2], [528, 0], [552, -2]]) M.obj.push({ k: 'labut', x: L.fin + x, y: M.hy(L.fin + x) + z * 5, on: 1, a: 0, w: rnd(0, 6) }); M.pins = 0; if (r.on) r.on(M); M.obj.sort((a, b) => a.x - b.x); for (const q of M.run) { q.body(); q.body(); }
  M.plans = [{}, {}]; Banner.show(r.ad, r.alt); if (!M.idle) Snd.whistle();
}

/* ---------- one tick ---------- */
function step() {
  if (!M || !M.run) return; const r = M.rule, [a, b] = M.run; M.t++; if (!M.idle && !M.over && M.t % 8 === 0) Snd.drum((M.t / 8) | 0);
  if (M.t === 46) { M.go = 1; Snd.throw(); for (const p of M.run) { p.vx = 5.5; p.snow(6, 4); } if (r.id === 'normal') Banner.show('Kay!', ''); }
  if (M.t > 46) { if (r.step) r.step(M); for (const p of M.run) p.step(M.over && !p.fin ? { d: 0, hit: 0, up: 0 } : BTN[p.i]); if (M.rope) ropeStep(a, b); if (a.ground && b.ground && !a.bury && !b.bury && Math.abs(a.x - b.x) < 50) { const d = a.x > b.x ? .55 : -.55; a.x += d; b.x -= d; a.y = M.hy(a.x); b.y = M.hy(b.x); } if (M.t % 2) { meet(a, b); meet(b, a); } else { meet(b, a); meet(a, b); } things(); if (!M.over) far(a, b); } else for (const p of M.run) { p.sq = Math.sin(M.t * .5) * .03; p.body(); }
  // whoever crosses the line first takes the round
  const F = M.hill.fin; for (const p of M.run) if (!p.fin && p.x >= F) { p.fin = M.t; p.boost = 0; !M.over && win(p.x === M.run[1 - p.i].x ? pick(M.run) : p); }
  if (!M.over && !M.close && Math.max(a.x, b.x) > F - 230 && Math.abs(a.x - b.x) < 110) { M.close = 1; slow(42, .32); shout('FOTO FİNİŞ!', M.vw / 2, 190, 40, '#ffd23e', 70); }
  if (!M.over && M.t > 60 * 34) win(a.x > b.x ? a : b);
  camera(); if (M.over && --M.end <= 0) { if (Math.max(...M.sc) >= WINS) { if (M.idle) return Def.idle(); const s = M.sc.slice(); if (s[0] === 3 && !s[1]) s[0] = { valueOf: () => 4, toString: () => '3' }; return matchOver(s, Math.min(26, Math.round(M.coins * .5))); } newRound(); }
}
function win(p) {
  M.over = 1; M.end = 165; M.sc[p.i]++; M.lost = 1 - p.i; p.joy = 1; const last = M.sc[p.i] >= WINS; if (last) { slow(60, .4); M.end = 200; } if (p.i === 0 && M.humans === 1) M.coins += 4; const x = M.sx(p.x), y = M.sy(p.y); Snd.cheer(last ? 1.4 : 1); bits(x, y - 60, 50, [KITCOL[p.kit], '#ffd23e', '#fff', '#ff5d8f', '#4cd964'], 11, .17, 9, 95); quake(8); shout(last ? 'ŞAMPİYON!' : pick(['KAZANDI!', 'ÖNDE!', 'BİTİRDİ!']), x, y - 150, 42, '#ffd23e', 90);
}
/* the camera pulls back when somebody flies high or the two are far apart, so the snow below stays in the picture */
function camera() {
  const [a, b] = M.run, lead = Math.max(a.x, b.x), last = Math.min(a.x, b.x), F = M.hill.fin, near = (p) => p.x > last - 5 && p.x < lead + 5 && lead - p.x < 700, top = Math.min(...M.run.filter(near).map((p) => p.y)), low = Math.max(M.hy(lead) + 40, M.hy(lead + 260)), ox = M.cam.x, oy = M.cam.y;
  const z = clamp(Math.min(385 / Math.max(270, low - top + 60), 720 / Math.max(400, lead - last + 190)), .66, 1.2); M.z += (z - M.z) * (z < M.z ? .09 : .025); M.vw = W / M.z; M.vh = H / M.z;
  const tx = Math.min(Math.max(lead - M.vw * .5, Math.min(last - 100, lead - M.vw * .34)), F - (M.over ? 90 : 160)); M.cam.x += (tx - M.cam.x) * (M.t < 46 ? .02 : .14);
  const base = mix(M.hy(lead), M.hy(lead + 260), .5) - M.vh * .66, ty = Math.max(Math.min(base, top - 195 / M.z), M.hy(lead) + 60 - M.vh); M.cam.y += (ty - M.cam.y) * .16; const dx = M.cam.x - ox, dy = M.cam.y - oy; for (const p of FX) if (!p.w) { p.x -= dx; p.y -= dy; } for (const w of WORDS) { const h = w.img.w / 2 + 6; w.x = clamp(w.x - dx * .4, h, M.vw - h); w.y = clamp(w.y - dy * .4, 100 / M.z, M.vh - 40); }
}
/* a word at a place on the hill; it stays inside the picture */
function shout(s, x, y, size, col, life) { word(s, 0, 0, size / Math.max(.72, M.z), col, life); const w = WORDS[WORDS.length - 1], h = w.img.w / 2; w.x = clamp(x, h + 6, M.vw - h - 6); w.y = clamp(y, 115 / M.z, M.vh - 40); for (const q of WORDS) if (q !== w && q.t < 14 && Math.abs(q.y - w.y) < 34 && Math.abs(q.x - w.x) < 160) w.y = q.y - 40; }
/* the last one is too far behind: a big foot from the left edge helps */
function far(a, b) {
  if (M.kick && ++M.kick.t > 40) M.kick = null; if (M.yeti || M.lav || M.rope || M.kick) return; const p = a.x < b.x ? a : b, l = p === a ? b : a; if (l.x - p.x > 940 && !(p.lazy > 200) && !p.held && l.x < M.hill.fin - 700) { M.kick = { t: 0, x: p.x, y: p.y }; p.wreck = p.bury = 0; p.rider = null; p.air(); p.vx = l.vx + 8; p.vy = -9; p.a = -.2; p.va = -TAU / 62; p.thrown = 1; p.x += 60; Snd.slam(); quake(12); shout('YETİ TEKMESİ!', 190, 200, 36, '#bfe4ff', 70); }
}
function ropeStep(a, b) { const d = b.x - a.x, L = 170; if (Math.max(a.x, b.x) > M.hill.fin - 520 && !M.over) { M.rope = 0; Snd.board(); shout('İP KOPTU!', M.vw / 2, 200, 36, '#ffd23e'); return; } if (Math.abs(d) > L) { const f = clamp((Math.abs(d) - L) * .0042, 0, .9) * sgn(d); a.vx += f; b.vx -= f; if (Math.abs(d) > L + 110 && !a.ground && Math.random() < .02) Snd.boing(); } }

/* ---------- racer against racer: t acts on u ---------- */
function meet(t, u) {
  if (t.held || u.held || M.over || t.bury) return; const dx = u.x - t.x, R = 46 * Math.max(t.k, u.k), dy = u.y - t.y;
  // from above: planted head down in the snow
  if (!t.ground && !t.wreck && !u.wreck && !u.bury && !u.hurt && u.ground && t.vy - u.vy > 1.6 && t.airT > 12 && Math.abs(dx) < R && dy > 14 && dy < 62 * u.k + 18) { if (u.boost > 8) { t.vy = -8; t.y -= 6; t.airT = 0; t.rot = 0; Snd.boing(); sparks(M.sx(u.x), M.sy(u.y) - 50, 8, '#ff9d3c'); return; } u.plant(); t.vy = u.vx * M.slope(u.x) - 7.5; t.y -= 6; t.vx += 1.5; t.rot = 0; t.airT = 0; Snd.bonk(); Snd.splat(); freeze(6); quake(13); const x = M.sx(u.x), y = M.sy(u.y); sparks(x, y - 40, 12); bits(x, y - 10, 14, ['#fff', '#ffe9d8'], 8, .25, 10, 40); shout(pick(['GÖMDÜ!', 'ÇİVİ GİBİ!', 'EZDİ!']), x - 30, y - 165, 44, '#ffd23e', 60); if (t.i === 0) { count('gom'); M.coins += 2; } return; }
  if (u.bury || u.hurt || Math.abs(dy) > 60 || Math.abs(dx) > R + (t.wreck ? t.br - 20 : 0)) return; const rel = t.vx - u.vx;
  // a rolling snowball or a burning tray sends the other one flying
  if (((t.boost > 6 && !u.boost) || (t.wreck > 0 && !u.wreck && rel > 1.2)) && rel > .8 && dx > -12 && !t.hurt) { const m = t.mass / u.mass; if (u.wreck) { u.vx += 3; return; } u.air(); u.vx = t.vx * .92; u.vy -= 6 + m; u.va = -.26; u.thrown = 1; u.boost = 0; t.vx *= .93; Snd.punch(); freeze(5); quake(11); const x = M.sx(u.x), y = M.sy(u.y); sparks(x, y - 30, 14); shout(t.wreck ? 'STRAYK!' : pick(['GÜM!', 'ÇEKİL!', 'UÇTU!']), x, y - 100, 38, '#ff9d3c'); if (t.i === 0) { count('carp'); M.coins++; } }
}

/* ---------- things on the hill ---------- */
function things() {
  for (const o of M.obj) {
    if (o.fly) { o.vy += .3; o.x += o.vx; o.y += o.vy; o.a += o.va; const h = M.hy(o.x); if (o.y > h) { o.y = h; o.vy *= -.45; o.vx *= .8; if (o.k === 'labut') o.va *= .7; if (Math.abs(o.vy) < 1) { o.fly = 0; if (o.k !== 'labut') o.a = 0; o.va = 0; } } }
    if (!o.on) continue; const sx = o.x - M.cam.x; if (sx < -300 || sx > M.vw + 300) continue;
    for (const p of M.run) {
      if (p.held || !o.on) continue; const dx = p.x - o.x, dy = o.y - p.y, near = Math.abs(dx) < 34 * p.k + 14;
      if (o.k === 'cay') { if (!M.over && Math.abs(dx) < 46 && Math.abs(p.y - 34 * p.k - o.y) < 56 * Math.max(1, p.k) && !p.wreck && !p.bury) { o.on = 0; o.gone = 1; p.boost = Math.max(p.boost, 46); Snd.coin(); sparks(sx, M.sy(o.y), 12, '#ffb03c'); if (p.i === 0) { count('cay'); M.coins++; } } }
      else if (o.k === 'tramp') { if (near && Math.abs(dy) < 34 && p.vy > -3 && !p.bury && !(o.cd > M.t)) { o.cd = M.t + 12; o.sq = 1; p.air(); p.y = o.y - 26; p.vy = -12.5; p.vx = Math.max(p.vx, 7); p.holdT = 0; p.va = 0; p.thrown = 0; Snd.boing(); puff(sx, M.sy(o.y) - 20, 5, 'rgba(120,230,240,.7)'); } }
      else if (o.k === 'koyun') { if (near && dy < 44 && dy > -40 && !p.fin) { if (!p.ground && p.vy > 1 && dy > 20) { p.vy = -9; p.airT = 0; p.rot = 0; o.sq = 1; Snd.boing(); bleat(); shout('MEEE!', sx, M.sy(o.y) - 150, 28); } else { o.on = 0; bleat(); Snd.bonk(); freeze(3); if (p.wreck || p.boost || p.rider) { o.fly = 1; o.vx = p.vx * 1.3; o.vy = -11; o.va = .3; shout('MEEEEE!', sx, M.sy(o.y) - 90, 34, '#fff'); } else { o.gone = 1; p.rider = { k: 'koyun', t: 260 }; p.vx *= .7; shout('MEEE!', sx, M.sy(o.y) - 185, 32, '#fff'); if (p.i === 0) count('koyun'); } } } }
      else if (o.k === 'kardan') { if (near && dy < 84 && dy > -40 && !p.fin && !p.bury) { o.on = 0; o.gone = 1; smash(sx, M.sy(o.y) - 40); if (p.boost || p.wreck) { shout('PARÇALADI!', sx, M.sy(o.y) - 110, 34, '#ff9d3c'); M.obj.push({ k: 'kafa', x: o.x, y: o.y - 60, vx: p.vx * 1.2, vy: -10, a: 0, va: .25, fly: 1, on: 0 }); if (p.i === 0) count('kardan'); } else { p.vx *= .5; p.vy *= .5; p.rider = { k: 'kafa', t: 190 }; shout(pick(['KAFA KİMİN?', 'GÜM!']), sx, M.sy(o.y) - 110, 32); } break; } }
      // the snowmen behind the finish line are bowling pins
      else if (o.k === 'labut') { if (p.fin && p.x > o.x - 40) { o.on = 0; o.fly = 1; o.vx = Math.max(6, p.vx) * rnd(.7, 1.5); o.vy = -rnd(8, 15); o.va = rnd(.12, .34) * pick([1, 1, -1]); const x = sx, y = M.sy(o.y); Snd.punch(); bits(x, y - 50, 9, ['#fff', '#fff6ea', '#dfe6f5'], 9, .25, 9, 50); p.vx *= .93; p.boost = 0; if (!M.pins++) { Snd.slam(); Snd.boom(); freeze(5); quake(18); ring(x, y - 60, 150, '#fff'); shout('STRAYK!', x + 60, y - 190, 52, '#ffd23e', 80); } else quake(8); if (M.pins > 4) p.brake = 1; } }
      else if (o.k === 'ocak') { if (p.fin && p.x > o.x - 60) { o.on = 0; o.gone = 1; const x = sx, y = M.sy(o.y); Snd.boom(); Snd.rim(); quake(18); freeze(5); bits(x, y - 60, 40, ['#8a4a22', '#d98a45', '#e0312c', '#fff0dc', '#e2481a'], 13, .25, 13, 70); ring(x, y - 60, 160, '#ffd23e'); shout('ŞANGIR ŞUNGUR!', x, y - 170, 38, '#fff', 80); for (let i = 0; i < 5; i++) M.obj.push({ k: 'cay2', x: o.x + rnd(-40, 40), y: o.y - 80, vx: rnd(-3, 8), vy: rnd(-13, -7), a: 0, va: rnd(-.3, .3), fly: 1, on: 0 }); p.boost = 0; p.brake = 1; p.vx *= .5; break; } }
    }
  }
  M.obj = M.obj.filter((o) => !o.gone);
  // nobody stays out of the picture for long: after a second the one behind is swept along by the wind
  for (const p of M.run) { const l = M.run[1 - p.i]; p.out = !p.held && !p.fin && !l.fin && !M.over && !(p.lazy > 200) && M.sx(p.x) < 10 ? (p.out || 0) + 1 : 0; if (p.out > 50) { p.vx = Math.max(p.vx, l.vx + 3.2); if (Loop.tick % 3 === 0) puff(12, M.sy(p.y) - 20, 2, 'rgba(255,248,240,.8)', 4); } }
}
const bleat = () => { Snd.tone(420, 330, .32, 'sawtooth', .09); for (let i = 0; i < 4; i++) Snd.tone(460, 400, .06, 'square', .03, i * .07); };
function smash(x, y) { Snd.splat(); Snd.punch(); freeze(4); quake(10); bits(x, y, 30, ['#fff', '#fff6ea', '#f0d6cc', '#e0312c', '#ff8a1f'], 11, .26, 13, 60); ring(x, y, 80, '#fff'); }

/* ---------- computer player: looks where a hop would land and how many turns fit ---------- */
function flight(p, vx, vy, y) { const g = M.world.g || G; let x = p.x; for (let n = 1; n < 170; n++) { vy = Math.min(17, vy + g + clamp((M.hy(x) - y - (M.world.g ? 330 : 210)) * .002, 0, .5)); x += vx; y += vy; if (y >= M.hy(x)) return [n, Math.atan(M.slope(x)), x]; } return [170, 0, x]; }
robot = (i, was) => {
  if (!M || !M.run || !M.go || M.over) return 0; const p = M.run[i], foe = M.run[1 - i], L = M.idle ? .75 : M.level, q = M.plans[i]; if (p.fin || p.held) return 0;
  if (p.wreck || p.bury) return !was && Math.random() < .03 + L * .13 ? 1 : 0;
  if (M.world.jet) { if (p.ground) return !was && Math.random() < .02 + L * .06 ? 1 : 0; const high = M.hy(p.x) - p.y; if (M.t % 6) return was; return high < 60 + L * 90 && Math.random() < .35 + L * .6 ? 1 : 0; }
  if (p.ground) {
    q.n = 0; q.set = 0; if (was || M.t % 3 || Math.random() > .25 + L * .75) return 0;
    const wall = M.obj.find((o) => o.on && (o.k === 'koyun' || o.k === 'kardan') && o.x > p.x + 30 && o.x < p.x + 130); if (wall && !p.boost && Math.random() < .1 + L * .6) return 1;
    if (M.big && M.big.some((b) => p.x - b.x < 170 && p.x > b.x) && Math.random() < .1 + L * .7) return 1;
    const s = M.slope(p.x), n = hyp(1, s), J = HOP * (.93 + p.st.zip * .02), [T] = flight(p, p.vx + J * s / n * .35, p.vy - J / n, p.y - 3), need = TAU / p.spin + 13; if (T > need + 9 - L * 4) return Math.random() < .05 + L * .45 ? 1 : 0;
    if (foe.ground && !foe.hurt && !foe.bury && foe.x > p.x + 60 && foe.x < p.x + 200 && Math.random() < L * .07) return 1; return Math.random() < .012 * (1 - L) ? 1 : 0;
  }
  if (p.thrown) return 0; const [T, sa] = flight(p, p.vx, p.vy, p.y), per = TAU / p.spin;
  if (!q.set) { if (p.airT < 2 + (1 - L) * 14) return was && p.airT < 4 ? 1 : 0; q.set = 1; q.n = Math.max(0, Math.floor((T + 2 - 8) / per)); if (Math.random() > .3 + L * .7) q.n = 0; else if (Math.random() < (1 - L) * .3) q.n++; q.err = rnd(-1, 1) * (1 - L) * 1.5 + rnd(-.12, .12); if (T < per * .5) q.n = 0; }
  if (!q.n) return 0; const left = q.n * TAU + q.err - .55 - p.rot; return left > 0 && (T > 5 || L < .5) ? 1 : 0;
};

/* ---------- drawing ---------- */
const icons = {}; const smallHead = (kim) => (icons[kim] ||= headPic(kim, 30))();
const flake = cache(() => stamp(6, 6, (c) => { const g = c.createRadialGradient(3, 3, 0, 3, 3, 3); g.addColorStop(0, 'rgba(255,250,240,.95)'); g.addColorStop(.5, 'rgba(255,250,240,.7)'); g.addColorStop(1, 'rgba(255,250,240,0)'); c.fillStyle = g; c.fillRect(0, 0, 6, 6); }));
const flagPic = cache(() => stamp(26, 150, (c) => { for (let y = 0; y < 15; y++) { c.fillStyle = y % 2 ? '#e0312c' : '#fff6ea'; c.fillRect(8, y * 10, 9, 10); } }));
const gatePic = cache(() => stamp(170, 50, (c) => { if (has('bitis')) { const i = IMG.bitis, k = Math.min(170 / i.width, 50 / i.height); return c.drawImage(i, 85 - i.width * k / 2, 25 - i.height * k / 2, i.width * k, i.height * k); } for (let i = 0; i < 17; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#2b140c' : '#fff6ea'; c.fillRect(i * 10, 5 + j * 10, 10, 10); } c.strokeStyle = '#ff7a1a'; c.lineWidth = 5; c.strokeRect(2.5, 4, 165, 42); }));
function draw(c) {
  if (!M || !M.run) return; const r = M.rule, C = M.cam, night = r.dark, F = M.hill.fin;
  c.save(); c.scale(M.z, M.z); const VW = M.vw, VH = M.vh + 30;
  if (!night) for (const [x, k] of M.trees) { const sx = x - C.x; if (sx > -60 && sx < VW + 60) c.drawImage(treePic(), sx - 45 * k, M.hy(x) - C.y - 140 * k + 4, 90 * k, 130 * k); }
  if (r.behind) r.behind(M, c);
  // hill: four flat colours, light on top
  const P = []; for (let x = Math.floor((C.x - 30) / 25) * 25; x < C.x + VW + 50; x += 25) P.push(x - C.x, M.hy(x) - C.y); const n = P.length, shape = (d, e) => { // a band from d to e under the surface; bands hardly overlap, so every pixel is painted about once
    let a = 0, b = n - 2; while (a < n - 4 && P[a + 3] + d > VH) a += 2; while (b > a + 2 && P[b - 1] + d > VH) b -= 2; if (P[a + 1] + d > VH && P[b + 1] + d > VH) return; c.beginPath(); c.moveTo(P[a], P[a + 1] + d); for (let i = a + 2; i <= b; i += 2) c.lineTo(P[i], P[i + 1] + d); if (e) for (let i = b; i >= a; i -= 2) c.lineTo(P[i], Math.min(VH, P[i + 1] + e)); else { c.lineTo(P[b], VH); c.lineTo(P[a], VH); } c.fill(); };
  const col = night ? ['#54688f', '#222c4a', '#161d35', '#0e1324'] : r.ice ? ['#e9fdff', '#a5e4f2', '#5fb4d2', '#357fa6'] : ['#ffffff', '#dfe6f5', '#a9b8da', '#6f80b0']; c.fillStyle = col[0]; shape(-15, 6); c.fillStyle = col[1]; shape(5, 47); c.fillStyle = col[2]; shape(46, 151); c.fillStyle = col[3]; shape(150);
  c.fillStyle = night ? 'rgba(255,220,180,.08)' : 'rgba(255,255,255,.4)'; for (const [x, d, w] of M.dots) { const sx = x - C.x; if (sx > -40 && sx < VW) { c.beginPath(); c.ellipse(sx, M.hy(x) - C.y + d, w * .7, 2.6, Math.atan(M.slope(x)), 0, TAU); c.fill(); } }
  // finish gate
  const fx = F - C.x; if (fx < VW + 200) { const fy = M.hy(F) - C.y; c.drawImage(flagPic(), fx + 60, fy - 160, 26, 150); }
  for (const o of M.obj) { const x = o.x - C.x, y = o.y - C.y; if (x < -160 || x > VW + 160) continue; if (o.sq) { o.sq -= .08; if (o.sq < 0) o.sq = 0; } const q = o.sq ? Math.sin(o.sq * 9) * .25 * o.sq : 0, sl = o.fly ? 0 : Math.atan(M.slope(o.x));
    if (o.k === 'cay') { const b = Math.sin(Loop.tick * .08 + o.w) * 5; c.drawImage(teaGlow(), x - 38, y - 38 + b, 76, 76); c.drawImage(teaPic(), x - 24, y - 24 + b, 48, 44); } else if (o.k === 'cay2') put(c, teaPic(), x, y - 18, o.a); else if (o.k === 'ocak') c.drawImage(stallPic(), x - 60, y - 186, 220, 190);
    else { const [p, w, h] = o.k === 'koyun' ? [sheepPic(), 80, 67] : o.k === 'kardan' || o.k === 'labut' ? [snowmanPic(), 80, 112] : o.k === 'kafa' ? [manHeadPic(), 50, 54] : [trampPic(), 130, 58]; c.save(); c.translate(x, y + 4); c.rotate(o.k === 'kardan' ? sl * .3 : sl); if (o.fly || o.k === 'labut' && o.a) { c.translate(0, -h / 2); c.rotate(o.a); c.translate(0, h / 2); } else if (o.k === 'koyun') c.translate(0, -Math.abs(Math.sin(Loop.tick * .12 + o.w)) * 5); c.scale(1 + q, 1 - q); c.drawImage(p, -w / 2, -h, w, h); c.restore(); } }
  if (r.draw) r.draw(M, c); if (M.kick) { const t = M.kick.t, x = -70 + Math.sin(clamp(t / 26, 0, 1) * PI) * 150; c.save(); c.translate(x, 330); c.rotate(.5 - t * .02); c.drawImage(yetiPic(), -110, -110, 208, 220); c.restore(); }
  if (M.rope) { const [a, b] = M.run, d = Math.abs(a.x - b.x), x0 = M.sx(a.x), y0 = M.sy(a.y) - 22, x1 = M.sx(b.x), y1 = M.sy(b.y) - 22; c.strokeStyle = '#7a4a22'; c.lineWidth = d > 230 ? 4 : 6; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + Math.max(0, 60 - d * .3), x1, y1); c.stroke(); }
  const order = [M.run[1], M.run[0]]; if (night) for (const p of order) if (!p.wreck && !p.bury) { const [x, y] = p.at(10, -50); c.save(); c.translate(x, y); c.rotate(p.a + .16); c.drawImage(lampPic(), 0, -85, 330, 170); c.restore(); }
  for (const p of order) p.draw(c);
  if (fx < VW + 200) { const fy = M.hy(F) - C.y; c.drawImage(flagPic(), fx - 50, fy - 150, 26, 160); c.save(); c.translate(fx - 40, fy - 164); c.rotate(-.05); c.drawImage(gatePic(), 0, -26, 124, 40); c.restore(); }
  if (!night) { c.fillStyle = 'rgba(255,250,240,.8)'; for (let i = 0; i < (M.day[2] ? 70 : 22); i++) { const z = 1 + (i % 3) * .5, x = (((i * 173 - C.x * .5 * z - Loop.tick * .6) % 980) + 980) % 980 - 10, y = (((i * 97 + Loop.tick * 1.3 * z - C.y * .5 * z) % 560) + 560) % 560 - 10; c.drawImage(flake(), x, y, 3 * z, 3 * z); } }
  drawFx(c); c.restore();
  // somebody is out of the picture
  for (const p of M.run) { const x = M.sx(p.x) * M.z, y = M.sy(p.y) * M.z; if (x < -20) { const h = smallHead(p.kim), q = clamp(y - 40, 120, H - 60); c.fillStyle = KITCOL[p.kit]; c.beginPath(); c.moveTo(4, q); c.lineTo(22, q - 14); c.lineTo(22, q + 14); c.fill(); c.drawImage(h, 26, q - h.h / 2, h.w, h.h); } }
  if (M.idle) return; Bar.draw(c, M.teams, M.sc); const bx = W / 2 - 150, by = 94; c.fillStyle = 'rgba(18,9,5,.7)'; c.beginPath(); c.roundRect(bx - 8, by - 5, 316, 10, 5); c.fill(); c.fillStyle = '#fff'; c.fillRect(bx + 299, by - 10, 4, 20); for (const p of order) { const h = smallHead(p.kim), x = bx + clamp(p.x / F, 0, 1) * 300; c.fillStyle = KITCOL[p.kit]; c.beginPath(); c.arc(x, by, 7, 0, TAU); c.fill(); c.drawImage(h, x - h.w * .5, by + (p.i ? 5 : -5 - h.h), h.w, h.h); }
  Banner.draw(c, 150);
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const R = (kim, kit, level, note, rule) => ({ kim: [kim], kit, level, note, rule });
const PICS = ['a-dag', 'tepsi-kirmizi', 'tepsi-mavi', 'tepsi-yesil', 'tepsi-bakir', 'tepsi-terlik', 'tepsi-osuruk', 'tepsi-balik', 'tepsi-altin', 'koyun', 'kardan-adam', 'yeti', 'cam-agaci', 'cay', 'trambolin', 'roket', 'kopuk'];
function boot() {
  for (const k in TRAYS) if (!has('tepsi-' + k)) delete TRAYS[k]; bag = Bag(RULES.filter((q) => !q.need || has(q.need)));
  fit(); Menu({
    id: 'tepsi', title: 'Tepsi Kızağı', logo: 'Tepsi<em>Kızağı</em>', team: 1, act: {}, balls: Object.fromEntries(Object.keys(TRAYS).map((k) => [k, TRAYS[k].slice(0, 2)])), ballsName: 'Tepsiler', icon: (k) => iconOf(trayPic[k]()),
    keys: '<b>W</b> veya <b>Boşluk</b> 1. oyuncu &nbsp; <b>↑</b> veya <b>Enter</b> 2. oyuncu<br>Bas: zıpla. Havada basılı tut: takla. Düz in: hızlan. Rakibin tepesine in: göm!',
    daily: [['takla', 25, '25 takla at'], ['gom', 3, 'Rakibi 3 kez kara göm'], ['cay', 10, '10 çay iç'], ['temiz', 10, '10 tertemiz iniş yap'], ['carp', 5, 'Rakibe 5 kez hızla çarp'], ['kardan', 3, '3 kardan adam parçala']],
    stats: [['takla', 'Takla'], ['gom', 'Gömme'], ['carp', 'Çarpma'], ['temiz', 'Temiz iniş'], ['cay', 'Çay'], ['koyun', 'Koyun']],
    rivals: [R('tosun', 'mavi', .05, 'Tepsiye zor sığar'), R('panik', 'kirmizi', .15, 'Gözleri kapalı kayar', 'koyun'), R('bilgin', 'yesil', .25, 'Açıyı hesaplar', 'kardan'), R('kaleci', 'mor', .34, 'Her çukura düşer', 'trambolin'), R('koca', 'siyah', .43, 'Çarparsa uçarsın', 'kafa'), R('kirpi', 'pembe', .52, 'Hep havada', 'ay'), R('limon', 'yesil', .61, 'Ekşi ama hızlı', has('kuvet') ? 'kuvet' : 'ters'), R('tarik', 'mavi', .68, 'Çok hızlı', 'buz'), R('portakal', 'siyah', .7, 'Yuvarlanmayı sever', 'kartopu'), R('pilot', 'kirmizi', .82, 'Roketini getirdi', 'roket'), R('yilan', 'turkuaz', .93, 'Kıvrılarak kayar', 'cig'), R('tahta', 'altin', 1, 'Son patron', 'yeti')],
    idle() { Ses.music('menu'); const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; load(['o-' + k[0], 'o-' + k[1], 'f-turuncu', 'f-turkuaz']).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .8, teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); humans = 0; } }); },
    start(o) { Ses.music('action'); humans = DEMO ? 0 : o.humans; newMatch(o, false); }
  });
}
load(PICS).then(() => { boot(); if (!TRAYS[Mine.ball]) Mine.ball = 'kirmizi'; });
