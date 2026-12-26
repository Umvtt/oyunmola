'use strict';
/* Uçan İnek. One button: hold and let go to launch, press in the air for a gas boost, press just before the ground for a perfect bounce.
   World: x to the right, y = 0 is the ground, up is negative. 32 units are one metre. */
const MT = 32, GY = 468, MOON = 4000;
const RAKIP = [['tosun', 90], ['panik', 170], ['bilgin', 270], ['koca', 400], ['kirpi', 560], ['tarik', 760], ['kaleci', 1000], ['pilot', 1300], ['limon', 1700], ['portakal', 2200], ['yilan', 2800], ['tahta', 3500]];
const COST = [25, 50, 90, 140, 200, 270], UPG = { atis: ['Mancınık', 'Daha hızlı atış'], gaz: ['Gaz', 'Daha çok gaz'], yay: ['Zıplama', 'Daha az yavaşla'], kask: ['Kask', 'Kötü iniş az acıtır'], sans: ['Şans', 'Daha çok fırsat'] };
const lvl = (k) => (Mine.up && Mine.up[k]) || 0;
let R = null, C = null, cam = { x: 0, off: 0, z: 1 }, obs = [], air = [], kids = [], moo = 0;

/* ---------- surprises: one for every run after the first ---------- */
const SURPRIZ = [
  { id: 'duz', ad: '', alt: '' },
  { id: 'ruzgar', ad: 'Fırtına var!', alt: 'Rüzgâr arkadan esiyor', wind: .035 },
  { id: 'ay', ad: 'Ay çekimi!', alt: 'Her şey yavaş düşer', g: .6 },
  { id: 'kaz', ad: 'Kaz göçü!', alt: 'Kazlara çarp', kaz: 1 },
  { id: 'dev', ad: 'Dev inek!', alt: 'Ezer geçer', size: 1.75, heavy: 1 },
  { id: 'mini', ad: 'Minik inek!', alt: 'Top gibi seker', size: .6, rest: .2 },
  { id: 'simit', ad: 'Simit yağmuru!', alt: 'Bol bol gaz', hay: 1 },
  { id: 'cay', ad: 'Beş çay içti!', alt: 'Gaz kendi doluyor', refill: 75 },
  { id: 'lastik', ad: 'Lastik tarla!', alt: 'Yer zıplatıyor', rest: .3, skid: 1 },
  { id: 'altin', ad: 'Altın hasat!', alt: 'Paralar iki kat', coin: 2 },
  { id: 'tramp', ad: 'Trambolin tarlası!', alt: '', only: 'trambolin' },
  { id: 'trafik', ad: 'Traktör konvoyu!', alt: '', only: 'traktor' },
  { id: 'ari', ad: 'Arılar kızdı!', alt: 'Kaç kaç kaç!', ari: 1 },
  { id: 'ufo', ad: 'Uzaylılar geldi!', alt: '', ufo: 1, need: 'ufo' }
]; let bag = null;

/* ---------- a new run ---------- */
function newRun(idle) {
  const s = HAYVAN[idle ? pick(['inek', 'inek', 'koyun', 'kedi']) : Mine.ball] || HAYVAN.inek, id = Object.keys(HAYVAN).find((k) => HAYVAN[k] === s), U = idle ? { atis: 3, gaz: 3, yay: 3, kask: 2, sans: 3 } : { atis: lvl('atis'), gaz: lvl('gaz'), yay: lvl('yay'), kask: lvl('kask'), sans: lvl('sans') };
  const r = idle ? SURPRIZ[0] : Mine.runs ? (bag ||= Bag(SURPRIZ.filter((q) => !q.need || has(q.need))))(R && R.force) : SURPRIZ[0], size = (s.big || 1) * (r.size || 1);
  FX.length = WORDS.length = 0; Banner.t = 999; tint = '';
  R = { idle, r, U, st: 'nisan', t: 0, pull: 0, needle: 0, coins: 0, picks: 0, best: idle ? 1e9 : Mine.best, perfects: 0, combo: 0, maxCombo: 0, gases: 0, top: 0, hits: 0, passed: [], fresh: [], nextG: 820, nextA: 560, tank: Math.max(1, 3 + U.gaz + s.gas), force: null, still: 0, rec: false, warp: 0, end: 0 };
  R.gas = R.tank; const all = (U.atis + U.gaz + U.yay + U.kask + U.sans) / 30; R.lung = 1200 + 1600 * all; R.pace = 10.5 + 19.5 * all; // seconds of breath and the speed it can keep up
  C = { id, s, x: -84, y: -78, vx: 0, vy: 0, a: 0, va: 0, size, R: 34 * size, face: 0, faceT: 0, sq: 0, vsq: 0, ha: 0, vha: 0, legs: [0, 1, 2, 3].map(() => ({ a: 0, v: 0 })), tail: 0, vt: 0, ear: 0, dirt: 0, fire: 0, armed: 0, late: 0, last: 99, ground: false, hold: 0, ride: 0, flies: 0, trail: [] };
  obs = []; air = []; kids = RAKIP.map(([kim, m], i) => ({ kim, m, x: m * MT, i, k: null, hit: 0 }));
  if (!idle && Mine.best > 20) R.flag = Mine.best * MT; cam = { x: -300, off: 0, z: 1 };
  if (r.ad) Banner.show(r.ad.replace('inek', s.ad.toLocaleLowerCase('tr')), r.alt);
}
const G = () => .34 * C.s.g * (R.r.g || 1);
const metre = () => Math.max(0, Math.floor(C.x / MT));

/* ---------- what stands on the way ---------- */
const YER = { // width, height, how likely, from metre
  trambolin: [150, 56, 3, 0], traktor: [160, 92, 2.2, 60], ciftci: [100, 120, 2.2, 30], saman: [120, 74, 2.4, 0], yastik: [118, 60, 1.6, 40], yuva: [128, 78, 1.6, 70], gubre: [104, 56, 1.2, 160], kumes: [126, 100, 1.4, 160], suru: [230, 60, 1.7, 100], camur: [185, 8, 2.4, 90]
};
function spawn() {
  const far = C.x + 1700 / cam.z, m = R.nextG / MT, L = R.U.sans;
  while (R.nextG < far) {
    const kinds = Object.keys(YER).filter((k) => ready(k) && R.nextG / MT >= YER[k][3]), w = kinds.map((k) => YER[k][2] * (k === 'camur' ? 1.25 - L * .13 : 1)), only = R.r.only; let q = Math.random() * w.reduce((a, b) => a + b, 0), k = kinds[0]; for (let i = 0; i < kinds.length; i++) if ((q -= w[i]) < 0) { k = kinds[i]; break; } if (only && Math.random() < .7) k = only; if (!R.idle && Mine.runs < 2 && R.nextG < 4200) k = pick(['trambolin', 'ciftci', 'saman', 'trambolin', 'traktor', 'suru']);
    if (kids.some((d) => Math.abs(d.x - R.nextG) < 190)) { R.nextG += 210; continue; }
    const o = { k, x: R.nextG, w: YER[k][0], h: YER[k][1], t: 0, done: 0, a: 0, v: 0, vx: k === 'traktor' ? 1.6 : 0, y: 0, vy: 0, s: rnd(0, 9) }; if (k === 'suru') o.sheep = [-72, 0, 72].map((x) => ({ x, y: 0, v: 0, a: 0 })); obs.push(o);
    R.nextG += rnd(330, 640) * (1 + m / 9000) * (only ? .75 : 1) * (1 - L * .035);
  }
  while (R.nextA < far) {
    const x = R.nextA, mm = x / MT, L2 = L * .03, q = Math.random(), low = -rnd(170, 430); R.nextA += rnd(260, 470);
    const add = (k, y, r, more) => ready(k) && air.push({ k, x, y, r, t: 0, a: 0, ...more });
    if (q < .36 + L2) coins(x, low - rnd(0, 400)); else if (q < .49 + L2) add('simit', low, 32); else if (q < .53 + L2) add(Math.random() < .5 && ready('fasulye') ? 'fasulye' : 'cay', low - 120, 34); else if (q < .71) geese(x, low - rnd(40, 400)); else if (q < .78 && mm > 40) add('ari', low - rnd(0, 160), 34, { vx: 1.5 }); else if (q < .8 + L2 && mm > 60) add('roket', low - rnd(0, 250), 40); else if (q < .88) add('balon', low - 60, 46); else if (mm > 150 && q < .96) add('ucak', -rnd(800, 1350), 66, { x: x + 300, vx: 3 });
    if (R.r.kaz && Math.random() < .7) geese(x + 120, -rnd(150, 520)); if (R.r.hay && Math.random() < .9) add('simit', -rnd(300, 900), 32, { x: x + 60, fall: rnd(.5, 1.4) }); if (R.r.ari && Math.random() < .8) add('ari', -rnd(120, 520), 34, { x: x + 90, vx: 1.5 });
    if (Math.random() < (R.r.ufo ? .22 : .04) && mm > (R.r.ufo ? 40 : 300)) add('ufo', R.r.ufo ? -rnd(300, 620) : -rnd(1000, 1500), 70, { x: x + 200 });
    const h = -rnd(720, 1750), z = Math.random(); if (z < .3) coins(x, h); else if (z < .4) geese(x, h); else if (z < .48) add('simit', h, 32); else if (z < .53) add('uydu', h - 200, 46); else if (z < .57 && mm > 100) add('ucak', h, 66, { vx: 3 }); else if (z < .6) add('ari', h, 34, { vx: 1.5 });
  }
  const back = cam.x - 260; if (obs.length && obs[0].x < back) obs.shift(); for (let i = air.length; i--;) if (air[i].x < back || air[i].gone) { air[i] = air[air.length - 1]; air.pop(); }
}
function coins(x, y) { const n = 4 + ((Math.random() * 3) | 0), up = rnd(20, 70); for (let i = 0; i < n; i++) air.push({ k: 'para', x: x + i * 36, y: y - Math.sin(i / (n - 1) * PI) * up, r: 18, t: i * 5 }); }
function geese(x, y) { const n = 3 + ((Math.random() * 3) | 0); for (let i = 0; i < n; i++) air.push({ k: 'kaz', x: x + i * 46, y: y + Math.abs(i - (n - 1) / 2) * 30, r: 27, t: i * 7, a: 0, vx: 1.2 }); }

/* ---------- sounds of the farm ---------- */
const Hayvan = {
  moo(k = 1) { if (Loop.tick - moo < 40) return; moo = Loop.tick; const p = C.s.tone; if (C.id === 'ordek') { Snd.tone(900, 1250, .07, 'square', .06); Snd.tone(1250, 700, .16, 'square', .06, .08); return; } Snd.tone(135 * p, 205 * p * k, .16, 'sawtooth', .07); Snd.tone(205 * p * k, 118 * p, .55, 'sawtooth', .08, .14); Snd.tone(103 * p, 60 * p, .5, 'triangle', .1, .16); },
  gas(big) { const n = big ? 9 : 5; for (let i = 0; i < n; i++) Snd.tone(rnd(88, 130) - i * 3, rnd(52, 70), .07, 'sawtooth', .13 - i * .006, i * .042); Snd.noise(big ? .5 : .26, .16, 500, 170, 'lowpass', 2); },
  perfect(n) { Ses.combo(Math.min(n, 16)); Snd.boing(); },
  gak() { Snd.tone(520, 330, .09, 'sawtooth', .07); Snd.tone(480, 260, .13, 'sawtooth', .07, .1); }, mee() { for (let i = 0; i < 5; i++) Snd.tone(430 - i * 8, 390, .05, 'sawtooth', .05, i * .06); }, gidak() { for (const [f, a] of [[620, 0], [660, .09], [610, .18], [980, .28]]) Snd.tone(f, f * .8, .07, 'square', .05, a); }, korna() { Snd.tone(330, 325, .16, 'square', .06); Snd.tone(415, 410, .16, 'square', .05); Snd.tone(330, 325, .3, 'square', .06, .2); Snd.tone(415, 410, .3, 'square', .05, .2); }
};

/* ---------- screen helpers: effects live on the screen, so world points are turned into screen points ---------- */
const sx = (x) => (x - cam.x) * cam.z, sy = (y) => GY + cam.off + y * cam.z;
const say = (s, x, y, size, col, life) => { if (!R.idle) word(s, sx(x), sy(y), size, col, life); };
/* a word beside the animal: the camera keeps it at the left, so the right side stays free */
const shout = (s, y, size, col, life) => { if (!R.idle) word(s, sx(C.x) + 80 * C.size * cam.z + s.length * size * .36, sy(y) - 20, size, col, life); };
const face = (f, t = 50) => { C.face = f; C.faceT = t; };
function thump(x, y, n, col) { puff(sx(x), sy(y), n, col || tone(), 3.4); }
const tone = () => ({ kar: 'rgba(255,240,230,.75)', aycicek: 'rgba(190,170,90,.55)', col: 'rgba(240,170,90,.6)', tuhaf: 'rgba(200,150,240,.55)' }[TEMA[temaAt(C.x)].kind] || 'rgba(215,150,85,.55)');
const temaAt = (x) => { let i = TEMA.length - 1; while (i && x < TEMA[i].at * MT) i--; return i; };
/* everything that throws the animal up again ends here */
/* the animal gets tired after 20 seconds, with all upgrades after 45: 1 = fresh, 0 = worn out. So every run ends */
const fresh1 = () => clamp(1 - (R.t - R.lung) / 1700, 0, 1);
function toss(vy, vx, spin) { const F = fresh1(); C.vy = -vy * (.4 + .6 * F); C.vx = Math.min(48, Math.max(C.vx, 0) * (.82 + .18 * F) + vx * F); C.va = spin ?? rnd(.09, .16) * (Math.random() < .75 ? 1 : -1); C.vsq = -.13; C.ground = false; C.armed = C.late = 0; C.y = Math.min(C.y, -C.R - 2); R.still = 0; }

/* ---------- one tick ---------- */
function step() {
  if (!R) return; const b = BTN[0], ox = cam.x, oo = cam.off; R.t++; if (R.st === 'nisan') aim(b); else if (R.st === 'ucus') fly(b); else if (R.st === 'ay') toMoon(); else if (R.st === 'bitti' && ++R.end > (R.idle ? 90 : 75)) return finish();
  wobble(); camera(); things(); kidStep(); const dx = (cam.x - ox) * cam.z, dy = cam.off - oo; for (const p of FX) { p.x -= dx; p.y += dy; } if (R.st !== 'ay') spawn();
}
/* the needle swings while the button is held, green in the middle is best */
function aim(b) {
  if (R.pull === 0) { if (b.d && R.t > 12) { R.pull = 1; Snd.tone(90, 160, .4, 'sawtooth', .05); } if (R.t % 150 === 100) { Hayvan.moo(); face(2, 40); } }
  else if (b.d) { R.pull++; R.needle = Math.sin(R.pull * .062 - PI / 2); if (R.pull % 9 === 0) Snd.tone(140 + 160 * (1 - Math.abs(R.needle)), 150, .04, 'square', .025); C.face = 1; C.faceT = 9; }
  else return launch();
  const p = R.arm = R.pull ? mix(R.arm || 0, 1, .2) : 0; if (has('mancinik-kol')) { const [x, y] = spoon(armTurn()); C.x = x + 16; C.y = y - 30; C.a = -.12 - p * .22; } else { C.x = mix(-84, -92, p); C.y = mix(-78, -52, p); C.a = -.25 - p * .2; }
}
function launch() {
  const off = Math.abs(R.needle), best = off < .17, k = best ? 1.12 : 1 - off * .36, v = (18.5 + R.U.atis * 1.9) * k * C.s.v, an = .8;
  R.st = 'ucus'; R.t = 0; R.swing = 1; if (Banner.t < 84) Banner.t = 84; C.x = 30; C.y = -190; C.vx = Math.cos(an) * v; C.vy = -Math.sin(an) * v; C.va = .1; face(best ? 2 : 1, 70); Snd.slam(); Snd.throw(); Hayvan.moo(1.3); quake(best ? 15 : 9); thump(-20, 0, 9); sparks(sx(20), sy(-170), best ? 22 : 10); if (!R.idle) Mine.runs = (Mine.runs || 0) + 1;
  if (best) { freeze(6); slow(34, .35); ring(sx(30), sy(-190), 150, '#7be495'); say('MÜKEMMEL ATIŞ!', 330, -150, 42, '#7be495', 80); C.fire = 80; count('atis'); Snd.cheer(.6); } else say(off < .5 ? 'GÜZEL!' : 'EH İŞTE', 270, -150, 32);
  for (const p of kids) if (p.host) p.k.knock(-2, -5, 40);
}
/* how many ticks until the feet touch the ground */
const landIn = () => { const h = -C.R - C.y, g = G(), v = C.vy; return h <= 0 ? 0 : (-v + Math.sqrt(v * v + 2 * g * h)) / g; };
const windowT = () => Math.max(5, 12 - R.combo * .55);
function fly(b) {
  const r = R.r, g = G(); C.last++; if (C.fire) C.fire--; if (R.swing) R.swing = Math.min(R.swing + 1, 60);
  if (r.refill && R.t % r.refill === 0 && R.gas < R.tank) { R.gas++; R.pop = 12; }
  if (C.ride) return rideStep();
  const T = C.ground ? 0 : landIn(), below = !C.ground && C.vy > 0 && T < 30 && !overThing(T);
  C.cue = below ? T : 99;
  // hammering gives the animal a cramp: for a moment nothing works
  if (C.numb) { C.numb--; b = { d: b.d, hit: 0, up: 0 }; } if (b.hit) { C.quick = R.t - (C.pt || -99) < 15 ? C.quick + 1 : 0; C.pt = R.t; if (C.quick > 2) { C.quick = 0; C.numb = 34; b = { d: b.d, hit: 0, up: 0 }; Snd.tone(300, 120, .3, 'sawtooth', .07); face(1, 34); say('KRAMP GİRDİ!', C.x + 120, C.y - 40, 26, '#ff9d3c', 34); } }
  if (b.hit) { // near the ground a press is for the bounce, everywhere else it is gas
    if (below && T <= windowT() && C.last > 16) { C.armed = 1; } else if (below && T < 21) C.late = 1; else if (!below || C.vy < 0) boost(); C.last = 0;
  }
  if (C.ground) {
    C.vx *= mix(.955, .977, R.U.kask / 6) * (r.skid ? 1.01 : 1); C.x += C.vx; C.y = -C.R * .86; C.a *= .9; C.va = 0; if (R.t % 3 === 0 && C.vx > 2) thump(C.x - 30, 0, 1); if (R.t % 7 === 0 && C.vx > 3) Snd.noise(.09, .08, 700, 300);
    if (C.vx < .5) { C.vx = 0; if (++R.still > (R.gas > 0 ? 85 : 20)) over(); else if (R.still === 1 && R.gas > 0) { say('GAZIN VAR!', C.x + 60, -140, 28, '#c8f05a', 80); } } else R.still = 0;
  } else {
    // a tired animal gets slower, so every run comes to an end
    const tired = (1 - fresh1()) * .009; if (R.t === R.lung + 400 && !R.idle) { say('YORULUYOR...', C.x, C.y - 70, 28, '#ffd9b0', 60); } C.vy += g; C.vx = C.vx * (.9984 + R.U.yay * .00006 - tired ) - Math.max(0, C.vx - R.pace) * .012 + (r.wind || 0) * (C.vx < R.pace + 5 ? 1 : 0); C.vy = clamp(C.vy, -40, 32); if (C.y < -1900) C.vy += .25; C.x += C.vx; C.y += C.vy; C.a += C.va; C.va *= .995;
    if (C.vy > 8 && C.faceT < 1) C.face = 1; else if (C.faceT < 1) C.face = C.vy < 0 ? 2 : 0;
    if (C.fire && R.t % 2) flame(sx(C.x - 30), sy(C.y), 13 * cam.z);
    if (C.cue < 15) C.a -= Math.atan2(Math.sin(C.a), Math.cos(C.a)) * .13; // belly down before it lands
    if (C.y >= -C.R) ground();
  }
  C.x > 0 && hitThings(); hitAir(); R.top = Math.max(R.top, -C.y / MT); milestones();
}
function boost() {
  if (R.gas < 1) { Snd.tone(210, 190, .05, 'square', .04); R.pop = -10; return; } R.gas--; R.pop = 12; R.gases++; count('gaz'); const up = C.vy > 2 ? 5.6 : 4.2; const F = fresh1(), k = clamp(C.last / 24, .3, 1); C.vy = Math.min(C.vy, 1.5) - (up * k + (C.ground ? 5 : 0)) * (.4 + .6 * F); C.vx += (1.7 + R.U.gaz * .16) * F * k; C.ground = false; C.y = Math.min(C.y, -C.R - 2); R.still = 0; C.va = -.05; C.vsq = .12; C.vt = -.5; Hayvan.gas(); face(2, 24); const x = sx(C.x - 46 * C.size), y = sy(C.y + 8); puff(x, y, 9, 'rgba(178,214,74,.72)', 3.6); puff(x - 16, y + 6, 4, 'rgba(120,150,40,.6)', 2.4); quake(3); if (R.gases % 4 === 1) say(pick(['PIRT!', 'PÜFFF!', 'OHH!']), C.x - 110, C.y + 30, 24, '#c8f05a', 34);
}
/* the ground: perfect bounce or belly flop */
function ground() {
  const v = C.vy, U = R.U, r = R.r, z = C.s.z; C.y = -C.R;
  if (C.armed && C.vx > 2.2) {
    R.combo++; R.perfects++; R.maxCombo = Math.max(R.maxCombo, R.combo); count('tam'); C.vx *= .925 + U.yay * .0095; toss(clamp(v * (.88 + U.yay * .012) * z, 8.4 + U.yay * .35, 22 + U.yay), .1 + U.yay * .06, .13); Hayvan.perfect(R.combo); face(2, 34); freeze(2); quake(5); ring(sx(C.x), sy(0), 90, '#7be495'); thump(C.x, 0, 7); sparks(sx(C.x), sy(-4), 9, '#b8ffcb', 9); say(R.combo > 1 ? 'TAM! x' + R.combo : 'TAM ZAMANI!', C.x + 118 / cam.z, -64, 24 + Math.min(20, R.combo * 2), '#7be495', 40); if (R.combo % 5 === 0) { R.coins += 3; C.fire = 90; say('ALEV ALDI!', C.x + 80, -190, 38, '#ff9d3c', 60); Snd.cheer(.5); } return;
  }
  if (C.late) say('ERKEN BASTIN!', C.x + 150, -130, 22, '#ffd9b0', 34); R.combo = 0; C.armed = C.late = 0; const rest = .45 + U.yay * .026 + (r.rest || 0), keep = r.skid ? .9 : .68 + U.yay * .015 + U.kask * .018, out = v * rest * z; C.vx *= keep; C.vsq = -.02 * v; Snd.punch(clamp(v / 16, .3, 1)); Snd.land(1); thump(C.x, 0, 4 + v * .5 | 0); quake(v * .55); if (v > 9) { freeze(3); face(3, 40); say(pick(['PAT!', 'ŞLAP!', 'AH POPOM!', 'GÜM!', 'OF!']), C.x + 130 / cam.z, -60, 26 + v * .5, '#ff9d3c', 38); Hayvan.moo(.8); } else if (v > 4) face(1, 26);
  if (out < 3.2 || C.vx < 2.2) { C.ground = true; C.vy = 0; } else { C.vy = -out; C.va = rnd(-.14, .18); }
}
const near = (o) => Math.abs(C.x - o.x) < o.w / 2 + C.R * .7;
/* will a landing in T ticks come down on something that throws the animal up anyway? */
const overThing = (T) => { const x = C.x + C.vx * T; for (const o of obs) if (!o.done && o.k !== 'camur' && Math.abs(x - (o.x + o.vx * T)) < o.w / 2 + C.R * .6) return true; return false; };
function hitThings() {
  if (C.vy < 0 && !C.ground) return; for (const o of obs) if (!o.done && near(o) && C.y + C.R > -o.h) { if (o.k === 'camur' && C.y + C.R < -3) continue; o.done = 1; o.t = 1; HIT[o.k](o, Math.max(6, C.vy)); if (o.k !== 'camur') { R.hits++; count('carp'); C.last = 0; } return; }
}
const jolt = (o, x, h, w, col, size = 32) => { freeze(4); quake(9); sparks(sx(C.x), sy(-o.h), 9); if (w) shout(w, Math.min(h * .55, C.y), size, col, 46); };
const HIT = {
  trambolin(o, v) { toss(clamp(v * (1.05 + R.U.yay * .02), 15 + R.U.yay * 1.3, 22 + R.U.yay * 2.4), 1.2, .19); o.v = -9; Snd.boing(); Snd.jump(); face(2, 50); jolt(o, o.x, -150, pick(['BOİNG!', 'HOPPA!', 'YUPPİ!']), '#7fe3ff', 40); ring(sx(o.x), sy(-50), 110, '#7fe3ff'); },
  traktor(o, v) { toss(clamp(v * .7, 11, 17), 4.2 + R.U.yay * .2, .1); o.vx = 9; o.v = 7; Hayvan.korna(); Snd.punch(); jolt(o, o.x, -190, pick(['GAZLA!', 'DÜÜÜT!', 'TRAKTÖÖÖR!']), '#ff7a5c', 38); bits(sx(o.x), sy(-90), 9, ['#e2331f', '#444', '#ffc12e'], 8); },
  ciftci(o, v) { toss(clamp(v * .92, 13 + R.U.yay * .5, 24), 1.8, -.12); o.v = 12; o.vy = -6; o.vx = 3; o.fly = 1; Snd.boing(); Snd.bonk(); face(2, 40); jolt(o, o.x, -200, pick(['GÖBEK ATTI!', 'BENİM İNEĞİM!', 'DUR KIZ!', 'AMCAAA!']), '#ffd23e', 34); },
  saman(o, v) { toss(clamp(v * .75, 10, 15), .4, .14); gasUp(2); Snd.noise(.25, .3, 2600, 900, 'bandpass', .8); Snd.grab(); face(2, 40); quake(4); bits(sx(o.x), sy(-60), 26, ['#ffd676', '#dba23a', '#a86f1c'], 9, .2, 8, 60); shout('+2 GAZ', C.y, 32, '#c8f05a', 46); o.v = 9; },
  yastik(o, v) { toss(clamp(v * .95, 14, 21), 1.6, .16); gasUp(9); o.v = 13; Hayvan.gas(1); face(2, 50); jolt(o, o.x, -150, pick(['PIRRRT!', 'PARDON!', 'KİM YAPTI?!']), '#ff8ac0', 42); puff(sx(o.x + 50), sy(-30), 12, 'rgba(190,214,90,.75)', 5); },
  gubre(o, v) { toss(clamp(v * .8, 12, 18), 1, .16); gasUp(9); C.flies = 420; Snd.splat(); jolt(o, o.x, -150, pick(['IYYY!', 'GÜBREEE!', 'TAZE GÜBRE!']), '#c8f05a', 38); bits(sx(o.x), sy(-40), 20, ['#6b4020', '#8a552c', '#4c2c12'], 10, .3, 11, 50); C.dirt = 1; },
  yuva(o, v) { toss(clamp(v * .78, 12, 17), .8, .1); Hayvan.gak(); Snd.slam(); R.coins += 2; o.v = 8; face(1, 40); jolt(o, o.x, -170, pick(['GAK GAK GAK!', 'EVİMİZ!', 'YUMURTALAR!']), '#fff3e0', 34); bits(sx(o.x), sy(-60), 20, ['#b98a5a', '#7c5633', '#e9d2b4'], 10, .2, 9, 70); o.hens = [0, 1, 2].map((i) => ({ x: o.x, y: -60, vx: 4 + i * 3.5, vy: -11 + i * 2.5, up: 1 })); },
  kumes(o, v) { toss(clamp(v * .72, 11, 16), .6, .1); Snd.slam(); Hayvan.gidak(); R.coins += 2; jolt(o, o.x, -180, pick(['GIT GIT GIDAK!', 'TAVUKLAAAR!']), '#fff3e0', 32); bits(sx(o.x), sy(-70), 24, ['#fff', '#fff3e0', '#c0392b', '#b8632c'], 11, .13, 9, 90); o.hens = [0, 1, 2, 3].map((i) => ({ x: o.x, y: -60, vx: 2 + i * 3, vy: -13 + i * 1.6, hen: 1 })); },
  suru(o, v) { toss(clamp(v * .85, 12, 20), 1, .2); Hayvan.mee(); Snd.boing(); face(2, 40); jolt(o, o.x, -140, pick(['MEEE!', 'PAMUK GİBİ!']), '#fff7ea', 36); for (const s of o.sheep) { s.v = rnd(-12, -6); s.va = rnd(-.2, .2); } bits(sx(o.x), sy(-40), 14, ['#fff', '#fff4e2'], 7, .05, 9, 80); },
  camur(o, v) { C.dirt = 1; Snd.splat(); bits(sx(o.x), sy(-6), 26, ['#5a3518', '#7a5029', '#3b210d'], 11, .32, 10, 48); if (C.s.heavy || R.r.heavy) { shout('ÇAMUR MU?', C.y, 28); C.ground = false; C.y = -C.R; toss(clamp(v * .7, 9, 14), 0); return; } R.combo = 0; C.vx *= .5 + R.U.kask * .06; face(3, 60); freeze(3); quake(7); shout(pick(['ÇAMUUUR!', 'VICIK!', 'IYY!']), C.y, 34, '#d79a5e', 46); C.armed = C.late = 0; if (!C.ground) { C.vy = -Math.min(7, v * .4); C.y = -C.R - 2; } }
};
function gasUp(n) { R.gas = Math.min(R.tank, R.gas + n); R.pop = 14; }
function hitAir() {
  const pull = 34 + R.U.sans * 15; for (const o of air) {
    if (o.gone || (o.k === 'ufo' && R.t < (R.ufoT || 0))) continue; const dx = o.x - C.x, dy = o.y - C.y, q = hyp(dx, dy); if (o.k === 'para' && q < pull + C.R && q > 1) { o.x -= dx / q * 14; o.y -= dy / q * 14; } if (q > o.r + C.R) continue; o.k !== 'ucak' && o.k !== 'ufo' && (o.gone = 1); if (o.hit) continue; o.hit = 1; const X = sx(o.x), Y = sy(o.y);
    switch (o.k) {
      case 'para': R.picks++; R.coins += .5 * (R.r.coin || 1); Snd.tone(990 + (R.picks % 8) * 60, 1300, .06, 'square', .035); sparks(X, Y, 3, '#ffd23e', 4); break;
      case 'simit': gasUp(1); Snd.grab(); Snd.tone(300, 520, .12, 'triangle', .12); bits(X, Y, 9, ['#ffd676', '#c4803a', '#fff0c8'], 6, .2, 6, 40); say('+1 GAZ', o.x, o.y - 20, 22, '#c8f05a', 32); break;
      case 'ari': C.vx += 4.5; C.vy = Math.min(C.vy, 0) - 7.5; C.va += .16; C.fire = 24; face(1, 60); Snd.tone(240, 1100, .28, 'sawtooth', .07); Snd.bonk(); freeze(3); quake(8); shout(pick(['AAAH, POPOM!', 'SOKTU!', 'VIZZZT!']), C.y, 34, '#ffd23e', 50); break;
      case 'cay': case 'fasulye': gasUp(9); C.vx += 5; C.vy = Math.min(C.vy, 0) - 9; C.fire = 60; Hayvan.gas(1); face(1, 50); quake(9); slow(16, .4); puff(sx(C.x - 40), sy(C.y), 14, 'rgba(178,214,74,.8)', 5); shout(o.k === 'cay' ? 'ÇAY GÜCÜ!' : 'FASULYE GÜCÜ!', C.y, 36, '#c8f05a', 60); break;
      case 'kaz': C.vy = Math.min(C.vy * .3, 0) - 5.4; C.vx += .8; Hayvan.gak(); Snd.bonk(); freeze(2); quake(5); bits(X, Y, 10, ['#fff', '#f4f1ec', '#ff9d2e'], 7, .08, 7, 60); C.va += .06; count('kaz'); R.kaz = (R.kaz || 0) + 1; if (R.t - (R.kazT || -99) > 22 || R.kaz % 5 === 0) { R.kazT = R.t; say(R.kaz % 5 ? pick(['GAK!', 'VAK!', 'PARDON!']) : 'KAZ AVCISI!', C.x + 130, C.y - 20, R.kaz % 5 ? 26 : 36, '#fff3e0', 34); } break;
      case 'uydu': C.vy = Math.min(C.vy, 0) - 7; C.vx += 1.5; R.coins += 3; C.va += .1; Snd.rim(); Snd.slam(); freeze(4); quake(10); bits(X, Y, 18, ['#8a929e', '#2f78e0', '#ffd23e', '#fff'], 10, .14, 9, 80); face(3, 50); shout('UYDU GİTTİ! +3', C.y, 32, '#7fe3ff', 50); break;
      case 'balon': C.ride = 75; C.rideK = 'balon'; Snd.tone(300, 700, .3, 'sine', .15); face(2, 90); shout('UÇUYORUM!', C.y, 32, '#7fe3ff', 60); break;
      case 'roket': C.ride = 85; C.rideK = 'roket'; Snd.boom(); quake(14); freeze(4); face(1, 100); shout('ROKET ' + C.s.ad.toLocaleUpperCase('tr') + '!', C.y, 44, '#ff9d3c', 80); count('roket'); break;
      case 'ucak': C.ride = 110; C.rideK = 'ucak'; C.host = o; Snd.slam(); freeze(4); quake(10); face(2, 120); shout('BİLETSİZ YOLCU!', C.y, 38, '#ffd23e', 80); break;
      case 'ufo': C.ride = 95; C.rideK = 'ufo'; C.host = o; R.ufoT = R.t + 260; Snd.tone(200, 1400, 1.1, 'sine', .16); face(1, 120); shout('IŞINLANDI!', C.y, 42, '#a6ff7a', 80); break;
    }
    if (C.ride) { C.last = 0; return; }
  }
}
/* carried by something for a moment */
function rideStep() {
  const k = C.rideK, h = C.host; C.ride--; C.ground = false;
  if (k === 'balon') { C.vy = mix(C.vy, -5.2, .12); C.vx = Math.max(C.vx * .998, 7); C.a = Math.sin(R.t * .12) * .3; if (BTN[0].hit && C.ride > 8) C.ride = 0; }
  if (k === 'roket') { C.vx = mix(C.vx, R.pace + 13, .09); C.vy = mix(C.vy, -5, .1); C.a = -.15 + Math.sin(R.t * .6) * .07; for (let i = 0; i < 2; i++) flame(sx(C.x - 66 * C.size), sy(C.y + 6), 17 * cam.z); if (R.t % 5 === 0) { Snd.noise(.12, .2, 900, 300); quake(3); } }
  if (k === 'ucak') { h.x += (h.vx = mix(h.vx, R.pace + 8, .06)); h.y += Math.sin(R.t * .1) * 1.4; C.x = h.x - 10; C.y = h.y - 48 - C.R * .6; C.a = Math.sin(R.t * .2) * .12; C.vx = h.vx; if (R.t % 8 === 0) Snd.noise(.1, .07, 260, 200); }
  if (k === 'ufo') { h.x += (h.vx = mix(h.vx || 0, R.pace + 20, .08)); C.x = h.x; C.y = h.y + 104; C.a += .16; C.vx = h.vx * .7; if (R.t % 2) FX.length < 150 && FX.push({ k: 1, x: W + 10, y: rnd(20, H - 60), vx: -34, vy: 0, g: 0, s: 2.5, t: 0, m: 30, c: '#a6ff7a' }); }
  if (k === 'balon' || k === 'roket') { C.x += C.vx; C.y += C.vy; if (C.y > -C.R) C.y = -C.R; if (C.y < -1900) C.vy = 0; }
  if (C.ride <= 0) { C.ride = 0; C.host = null; if (h) { h.gone = k === 'ufo'; h.out = 1; } C.va = .12; if (k === 'balon') { Snd.splat(); Snd.tone(900, 200, .1, 'square', .08); bits(sx(C.x), sy(C.y - 80), 12, ['#25b5bd', '#ffd23e', '#f0476b'], 8, .2, 8, 40); say('PAT!', C.x, C.y - 90, 26); C.vy = -4; } else { C.vy = -8; C.vx = Math.min(C.vx, 25); Snd.throw(); } C.face = 1; C.faceT = 30; }
  hitAirCoins(); R.top = Math.max(R.top, -C.y / MT); milestones();
}
function hitAirCoins() { for (const o of air) if (o.k === 'para' && !o.gone && hyp(o.x - C.x, o.y - C.y) < 60 + C.R + R.U.sans * 14) { o.gone = 1; R.picks++; R.coins += .5 * (R.r.coin || 1); Snd.tone(1100, 1300, .06, 'square', .03); sparks(sx(o.x), sy(o.y), 3, '#ffd23e', 4); } }

/* ---------- the kids along the way, records, the moon ---------- */
function milestones() {
  for (const p of kids) if (!p.hit && C.x > p.x - 20) {
    p.hit = 1; const beaten = !R.idle && !(Mine.gec || []).includes(p.i), low = C.y > -230; if (p.k) { p.k.joy = 0; p.k.knock(clamp(C.vx * .7, 5, 14), low ? -11 : -7, 150); } if (R.idle) continue; const ad = KISI[p.kim].ad;
    if (low) { Snd.punch(); freeze(4); quake(10); }
    if (beaten) { (Mine.gec ||= []).push(p.i); R.passed.push(p.i); R.coins += 6 + p.i * 2; Snd.fanfare(); slow(30, .4); if (R.gecW) { const i = WORDS.indexOf(R.gecW); if (i >= 0) WORDS.splice(i, 1); } word(ad.toLocaleUpperCase('tr') + ' GEÇİLDİ!', W / 2, H - 56, 42, '#ffd23e', 95); R.gecW = WORDS[WORDS.length - 1]; bits(W / 2, 150, 34, ['#ffd23e', '#ff7a2b', '#fff', '#4cd964'], 11, .17, 9, 90); if (!Common.open.includes(p.kim)) { Common.open.push(p.kim); R.fresh.push(p.kim); } R.pop2 = { kim: p.kim, t: 0 }; Common.write(); Mine.write(); }
    else { R.coins += 1; say(low ? 'ÇAT!' : pick(['VUUU!', 'HOP!', 'YİNE Mİ?']), p.x, -170, 28); Snd.bonk(); }
  }
  if (R.flag && !R.rec && C.x > R.flag) { R.rec = true; Snd.fanfare(); Snd.cheer(); word('YENİ REKOR!', W / 2, 120, 50, '#ffd23e', 90); C.fire = 120; bits(W / 2, 120, 30, ['#ffd23e', '#fff'], 11, .17, 9, 90); }
  if (!R.idle && !R.moon && C.x > MOON * MT) { R.moon = 1; if (!has('ufo') || !has('ay')) { const first = !Mine.balls.includes('uzay'); if (first) Mine.balls.push('uzay'); R.coins += first ? 150 : 40; Mine.write(); Snd.fanfare(); Snd.cheer(1.3); word(first ? 'EFSANE! UZAYLI İNEK SENİN!' : 'EFSANE! +40', W / 2, 150, 44, '#a6ff7a', 130); bits(W / 2, 130, 40, ['#a6ff7a', '#ffd23e', '#fff'], 12, .17, 9, 100); } else if (!Mine.ay) { R.st = 'ay'; R.t = 0; C.ride = 0; C.host = null; Snd.tone(150, 1600, 2.4, 'sine', .2); say('BU DA NE?!', C.x, C.y - 80, 44, '#a6ff7a', 90); } else { R.coins += 40; word('AYA SELAM! +40', W / 2, 150, 40, '#a6ff7a', 90); } }
}
/* first time past 4000 m: the flying saucer takes the cow to the cheese moon */
function toMoon() {
  C.face = R.t > 230 ? 2 : 1; C.faceT = 5; if (R.t < 170) { C.vx *= .97; C.x += C.vx; C.y -= 4 + R.t * .03; C.a += .12; if (R.t % 12 === 0) Snd.tone(400 + R.t * 5, 500 + R.t * 5, .1, 'sine', .08); return; }
  if (R.t === 170) { FX.length = 0; R.scene = 1; R.my = -80; R.mv = 0; } R.mv += .09; R.my += R.mv; if (R.my > 330) { if (R.mv > 2.4) { Snd.boing(); puff(W / 2, 372, 9, 'rgba(255,220,110,.8)'); quake(6); } R.my = 330; R.mv *= -.62; C.vsq = -.12; }
  C.a = R.t < 330 ? C.a * .94 + .02 : Math.sin(R.t * .1) * .12; if (R.t === 250) { Snd.fanfare(); word('AY PEYNİRMİŞ!', W / 2, 120, 58, '#ffd23e', 170); Snd.cheer(1.4); } if (R.t > 250 && R.t % 14 === 0) bits(rnd(100, W - 100), 30, 8, ['#ffd23e', '#ff7a2b', '#fff', '#8ff06a'], 6, .12, 9, 110);
  if (R.t > 440) { Mine.ay = 1; if (!Mine.balls.includes('uzay')) Mine.balls.push('uzay'); R.coins += 150; finish(); }
}
function over() { if (R.st !== 'ucus') return; R.st = 'bitti'; R.end = 0; C.face = 3; C.faceT = 999; Snd.sad(); Hayvan.moo(.7); say(pick(['MÖÖÖ...', 'PES!', 'YORULDUM']), C.x, -130, 32, '#ffd9b0', 70); }
let doneAt = -1e9;
function finish() {
  if (R.idle) return newRun(true); const m = metre(), pay = Math.round(R.coins * .8 + 5 + Math.sqrt(m) * .6 + (R.rec ? 5 : 0)); Mine.fresh = 0; const s = Mine.stat; s.yuksek = Math.max(s.yuksek || 0, Math.round(R.top)); s.seri = Math.max(s.seri || 0, R.maxCombo); s.tur = (s.tur || 0) + 1; if (m >= 500) count('uzak');
  R.pay = pay; doneAt = performance.now(); soloOver(m, pay, [['Yükseklik', Math.round(R.top) + ' m'], ['Tam zamanı', R.perfects], ['En uzun seri', R.maxCombo]], R.scene ? 'Aya vardın!' : pick(['Az kaldı!', 'Fena değil', 'Bir daha!']));
}

/* ---------- body, camera, moving things ---------- */
function wobble() {
  const j = C.vy - (C.py || 0); C.py = C.vy; if (C.faceT) C.faceT--; C.vsq += -C.sq * .2 - (C.ground ? 0 : j * .0012); C.vsq *= .82; C.sq = clamp(C.sq + C.vsq, -.42, .34); C.vha += -C.ha * .14 - C.va * .5 - j * .012; C.vha *= .84; C.ha = clamp(C.ha + C.vha, -.6, .6);
  const run = C.ground && C.vx > 1 ? 1 : 0; C.legs.forEach((l, i) => { const want = R.st === 'ucus' && !C.ground ? Math.sin(R.t * (.24 + Math.abs(C.vy) * .012) + i * 1.9) * clamp(.35 + Math.abs(C.vy) * .035, .3, .95) + (i < 2 ? .5 : -.5) : run ? (i < 2 ? 1.25 : -1.25) : (i < 2 ? .5 : -.5) * (C.ground || R.st === 'bitti' ? 2.6 : 1); l.v += (want - l.a) * .16 - C.va * .25; l.v *= .78; l.a += l.v; });
  C.vt += -C.tail * .1 - C.va * .7 + (Math.sin(R.t * .3) * .02); C.vt *= .9; C.tail = clamp(C.tail + C.vt, -1.2, 1.2); C.ear = Math.sin(R.t * .5) * clamp(Math.abs(C.vy) * .04, .05, .5); if (C.flies) C.flies--; if (C.dirt) C.dirt = Math.max(0, C.dirt - .003); if (R.pop) R.pop -= sgn(R.pop); if (R.st === 'bitti' && C.vx) C.vx = 0;
}
function camera() {
  const h = -C.y, start = R.st === 'nisan', z = start ? 1 : clamp(1 - (h - 260) / 1900, .6, 1) * clamp(1.12 - C.vx / 110, .8, 1); cam.z = mix(cam.z, z, .05); const want = start ? -330 : C.x - mix(300, 210, clamp(C.vx / 30, 0, 1)) / cam.z; cam.x = start ? -330 : mix(cam.x, want, R.st === 'ucus' ? clamp(.12 + R.t * .002, .12, .4) : .06); if (!start && C.x - cam.x > 620 / cam.z) cam.x = C.x - 620 / cam.z;
  const y = GY + C.y * cam.z, off = Math.max(0, (C.vy < 0 ? 175 : 205) - y); cam.off = mix(cam.off, off, .16); if (GY + C.y * cam.z + cam.off < 60) cam.off = 60 - GY - C.y * cam.z;
}
function things() {
  for (const o of obs) { if (o.vx) { o.x += o.vx; if (o.done && !o.fly) o.vx = Math.max(0, o.vx * .985); } if (o.done) o.t++; o.v += -o.a * .25; o.v *= .86; o.a += o.v; if (o.fly) { o.vy += .32; o.y += o.vy; o.rot = (o.rot || 0) + .09; if (o.y > 0) { o.y = 0; o.vy *= -.4; o.vx *= .5; if (Math.abs(o.vy) < 1) { o.fly = 0; o.vx = 0; o.down = 1; } } } if (o.sheep) for (const s of o.sheep) { if (o.done) { s.v += .4; s.y += s.v; s.a += s.va || 0; if (s.y > 0) { s.y = 0; s.v = o.t < 200 ? -rnd(3, 7) : 0; s.a = 0; s.va = 0; } } } if (o.hens) for (const q of o.hens) { q.vy += q.hen ? .16 : -.12; q.x += q.vx; q.y += q.vy; } }
  for (const o of air) { o.t++; if ((o.k === 'kaz' || o.k === 'ari') && !o.hit) o.x += o.vx; if (o.k === 'ucak' && C.host !== o) { o.x += o.vx; if (o.out) o.y -= 2; } if (o.fall) { o.y += o.fall; if (o.y > -26) { o.y = -26; o.fall = 0; } } }
}
/* the kids are drawn with the shared wobbly player on a small stage of their own */
function kidStep() {
  for (const p of kids) { const v = p.x - cam.x; if (v > -300 && v < 1900) { if (!p.k) { if (!IMG['o-' + p.kim]) { load(['o-' + p.kim]); continue; } p.k = new Kukla({ kim: p.kim, kit: Object.keys(KITS)[p.i % 9], x: 480, y: 492 - 74 * .85, s: .85, dir: -1, ground: true, joy: 1 }); } if (v < 1700 && !(p.hit && p.k.ko < 1 && v < -200)) p.k.step({ d: 0, hit: 0, up: 0 }, { g: .4, floor: 492 }); } }
}
robot = (p, was) => { if (!R || p) return 0; if (R.st === 'nisan') return R.t < 40 ? 0 : R.pull < 5 || Math.abs(R.needle) > .15 ? 1 : 0; if (R.st !== 'ucus' || was) return 0; if (C.cue < windowT() - 3 && C.last > 16) return Math.random() < .5; if (C.ground) return C.vx < 2 && R.gas > 0; return R.gas > 0 && C.vy > 3 && C.cue > 40 && Math.random() < .025; };

/* ---------- drawing ---------- */
let tint = ''; const Sky = { pic: null, top: 0 };
function draw(c) {
  if (!R) return; if (R.t % 30 === 0 && (R.idle || R.st === 'nisan')) { const q = tiles[(R.t / 30) % tiles.length]; q.far(); q.mid(); q.field(); } // the later parts of the way are painted before they are needed
  if (R.scene) return drawMoon(c); const o = cam.off, z = cam.z, s = scale, S = sky(), up = clamp(o * .62, 0, SKYH - H);
  const T = c.getTransform(), mx = Math.round(24 * s), X = Math.round(T.e), Y = Math.round(T.f); c.setTransform(1, 0, 0, 1, X, Y); c.imageSmoothingEnabled = false; // whole pixels: much quicker
  // the sky is the backdrop: its part of the tall picture is only copied again when the camera has really moved up or down
  { const top = Math.round((SKYH - H - up) * s); if (Sky.pic !== S || Math.abs(top - Sky.top) > 1 && (Loop.tick % 2 || Math.abs(top - Sky.top) > 60)) { Sky.pic = S; Sky.top = top; const b = bgCv.getContext('2d', { alpha: false }); b.setTransform(1, 0, 0, 1, 0, 0); b.imageSmoothingEnabled = false; b.drawImage(S, mx, top, bgCv.width, bgCv.height, 0, 0, bgCv.width, bgCv.height); } }
  if (has('bulut')) for (let i = 0; i < 4; i++) { const L = 1500, x = ((i * 551 - cam.x * (.1 + (i % 3) * .05)) % L + L) % L - 220, y = -60 - (i * 97) % 300 + o * .5; if (y > -190 && y < GY - 200) c.drawImage(P.bulut(), x - 60, y - 40, 360, 230); }
  const gy = GY + o, n = temaAt(cam.x + 480 / z); if (n) layer(c, 'far', .12, 262 + o * .55, gy, n); layer(c, 'mid', .34, 304 + o * .8, gy, n); c.setTransform(T); if (gy < H + 8) field(c, gy); c.imageSmoothingEnabled = true;
  c.save(); c.translate(0, gy); c.scale(z, z); c.translate(-cam.x, 0); const L = cam.x - 200, Rr = cam.x + W / z + 200, low = gy < H + 260;
  if (low) { if (L < 300) drawCatapult(c); for (const q of obs) if (q.x > L && q.x < Rr) drawThing(c, q); if (R.flag && R.flag > L && R.flag < Rr) flag(c, R.flag, 'REKOR', '#ffd23e'); for (const p of kids) if (p.x > L - 200 && p.x < Rr) drawKid(c, p); }
  for (const q of air) if (q.x > L && q.x < Rr) drawAir(c, q);
  if (!R.scene) { if (low) softShadow(c, C.x, 3, 46 * C.size * clamp(1 + C.y / 900, .3, 1), 8, .34); cue(c); drawCow(c, C.x, C.y); }
  c.restore(); if (R.st === 'ay' && R.t > 6) beam(c); drawFx(c); if (!R.idle) hud(c); Banner.draw(c, 118);
}
function layer(c, k, f, y, gy, n) { if (y > H) return; const p = tiles[n][k](), w = p.width - 1, x = -(Math.round(cam.x * f * scale) % w + w) % w, Y = Math.round(y * scale); for (let i = x - (x > -24 * scale ? w : 0); i < cv.width + 24; i += w) c.drawImage(p, i, Y); const b = Y + p.height - 1, e = Math.min(cv.height + 30, Math.round(gy * scale) + 2); if (b < e) { c.fillStyle = shade(TEMA[n].hill, -.75); c.fillRect(-30, b, cv.width + 60, e - b); } }
function field(c, gy) { const w = 640 * cam.z, h = Math.max(H - gy + 6, 200 * cam.z); let k = Math.floor(cam.x / 640); for (let x = (k * 640 - cam.x) * cam.z; x < W + 24; x += w, k++) c.drawImage(tiles[temaAt((k + .5) * 640)].field(), x, gy - 5 * cam.z, w + 1.2, h); }
/* the real catapult is two pictures: a frame and an arm that turns round a pin. PIN = the pin on the field, KK = size */
const KK = .48, PIN = [-20, -58], ARMPIN = [425.6, 168.2], SPOON = [57.7, 22.9];
const armTurn = () => { const p = R.st === 'nisan' ? R.arm || 0 : 1; return R.st === 'nisan' ? mix(.02, -.3, p) + (R.pull ? Math.sin(R.t) * .012 : 0) : mix(-.3, 1.28, clamp(R.swing / 6, 0, 1)) + (R.swing > 6 ? Math.sin(R.swing * .5) * .25 * Math.exp(-R.swing * .08) : 0); };
const spoon = (a) => { const x = (SPOON[0] - ARMPIN[0]) * KK, y = (SPOON[1] - ARMPIN[1]) * KK, C1 = Math.cos(a), S1 = Math.sin(a); return [PIN[0] + x * C1 - y * S1, PIN[1] + x * S1 + y * C1]; };
function drawCatapult(c) {
  softShadow(c, -70, 3, 120, 9, .4); c.save(); c.translate(PIN[0], PIN[1]); c.rotate(armTurn()); c.drawImage(P.kol(), -ARMPIN[0] * KK, -ARMPIN[1] * KK, 471 * KK, 198 * KK); c.restore(); c.drawImage(P.mancinik(), PIN[0] - 339 * KK, PIN[1] - 257.4 * KK, 477 * KK, 387 * KK);
}
/* gauge above the catapult while aiming */
const gauge = cache(() => stamp(250, 140, (c) => { const col = ['#e02a2a', '#ff7a2b', '#ffd23e', '#4cd964', '#ffd23e', '#ff7a2b', '#e02a2a'], at = [-1, -.72, -.42, -.17, .17, .42, .72, 1]; c.lineWidth = 34; c.strokeStyle = '#1b0d06'; c.beginPath(); c.arc(125, 125, 95, PI + .24, TAU - .24); c.stroke(); c.lineWidth = 25; col.forEach((q, i) => { c.strokeStyle = q; c.beginPath(); c.arc(125, 125, 95, -PI / 2 + at[i] * 1.27, -PI / 2 + at[i + 1] * 1.27 + (i < 6 ? .01 : 0)); c.stroke(); }); }));
const hint = cache(() => ['BASILI TUT', 'YEŞİLDE BIRAK!'].map((t, i) => textStamp(t, 34, i ? '#7be495' : '#fff')));
function drawThing(c, o) {
  const p = P[o.k](), k = o.a * .02, w = p.w, h = p.h;
  if (o.k === 'suru') { for (const s of o.sheep) { softShadow(c, o.x + s.x, 3, 32, 6, .3); put(c, p, o.x + s.x, s.y - 35 + Math.sin(R.t * .1 + s.x) * 1.5, s.a, s.x > 40 ? -1 : 1); } return; }
  if (o.k === 'camur') { c.drawImage(p, o.x - w / 2, -20, w, h); return; }
  if (o.k === 'ciftci' && (o.fly || o.down)) { put(c, p, o.x, o.down ? -40 : o.y - 62, o.down ? 1.5 : o.rot); return; }
  c.save(); c.translate(o.x, o.k === 'traktor' ? Math.sin(R.t * .8) * 1.3 : 0); if (o.k === 'kumes' && o.done) c.rotate(Math.min(.22, o.t * .02)); if (o.k === 'ciftci') c.translate(0, -Math.abs(Math.sin(R.t * .12 + o.s)) * 5); c.scale(1 + k, 1 - k); c.drawImage(p, -w / 2, -h + 4, w, h); c.restore();
  if (o.k === 'traktor' && R.t % 7 === 0) puff(sx(o.x + 44), sy(-116), 1, 'rgba(70,50,45,.5)'); if (o.k === 'gubre') for (let i = 0; i < 3; i++) { const t = R.t * .13 + i * 2.1; c.drawImage(P.sinek(), o.x + Math.cos(t) * 40, -72 + Math.sin(t * 1.7) * 14, 14, 10); }
  if (o.hens) for (const q of o.hens) if (q.hen) { if (q.y < 40) put(c, P.tavuk(), q.x, q.y, Math.sin(R.t * .4 + q.vx) * .3, 1, 1 + Math.sin(R.t * .9) * .15); } else if (q.y > -1500) put(c, P.kaz(), q.x, q.y, -.35 + Math.sin(R.t * .5) * .1, 1, 1 + Math.sin(R.t * .9) * .15);
}
function drawAir(c, o) {
  if (o.gone) return; const t = o.t; if (o.k === 'para') { const p = P.para(), k = Math.abs(Math.cos(t * .08)) * .8 + .2; c.drawImage(p, o.x - 13 * k, o.y - 13, 26 * k, 26); return; }
  if (o.k === 'kaz') { put(c, P.kaz(), o.x, o.y + Math.sin(t * .3) * 5, Math.sin(t * .3) * .1, 1, 1 + Math.sin(t * .6) * .12); return; }
  if (o.k === 'ari') { put(c, P.ari(), o.x + Math.sin(t * .21) * 9, o.y + Math.sin(t * .34) * 10, Math.sin(t * .4) * .16, 1, 1 + (t & 2 ? .05 : -.05)); return; }
  if (o.k === 'ufo') { c.save(); c.globalAlpha = .22; c.fillStyle = '#a6ff7a'; c.beginPath(); c.moveTo(o.x - 28, o.y + 20); c.lineTo(o.x + 28, o.y + 20); c.lineTo(o.x + 92, o.y + 190); c.lineTo(o.x - 92, o.y + 190); c.fill(); c.restore(); put(c, P.ufo(), o.x, o.y + Math.sin(t * .07) * 5, Math.sin(t * .05) * .07); return; }
  const p = P[o.k](); 
  put(c, p, o.x, o.y + Math.sin(t * .06) * 5, o.k === 'simit' ? t * .03 : o.k === 'roket' ? -.35 + Math.sin(t * .05) * .1 : o.k === 'uydu' ? t * .012 : Math.sin(t * .05) * .12);
}
const flagPics = {}; function flag(c, x, txt, col) { const p = (flagPics[txt + col] ||= stamp0(112, 40, (b) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, 2); b.lineTo(110, 2); b.lineTo(96, 20); b.lineTo(110, 38); b.lineTo(0, 38); b.fill(); text(b, txt, 48, 21, 19, '#fff', 'center', '#3a1a08'); }))(); c.fillStyle = '#e9d2b4'; c.fillRect(x - 3, -172, 6, 172); c.save(); c.translate(x + 3, -170); c.transform(1, Math.sin(Loop.tick * .09) * .05, 0, 1, 0, 0); c.drawImage(p, 0, 0, 112, 40); c.restore(); }
function drawKid(c, p) { const done = !R.idle && (Mine.gec || []).includes(p.i); flag(c, p.x + 44, p.m + ' m', done ? '#2fa04f' : '#e0451f'); if (!p.k) return; c.save(); c.translate(p.x - 480, -492); p.k.shadow(c, 492); p.k.back(c); p.k.front(c); c.restore(); }
/* green ring that closes when it is time to press */
function cue(c) { const T = C.cue, w = windowT(); if (R.st !== 'ucus' || C.ride || !(T < 30) || R.idle) return; const ok = T <= w, k = clamp((T - w) / 18, 0, 1); c.strokeStyle = C.armed ? '#fff' : ok ? '#5dff8f' : 'rgba(255,255,255,.75)'; c.lineWidth = ok ? 8 : 4; c.beginPath(); c.arc(C.x, C.y, C.R + 16 + k * 62, 0, TAU); c.stroke(); }

/* the animal: loose legs, tail, body, head with helmet */
function drawCow(c, x, y) {
  const s = C.s, q = C.size, up = C.ride && C.rideK === 'roket', pose = up ? 2 : C.face === 1 || C.face === 3 ? 1 : 0, p = wholePic(C.id, pose), f = Math.sin(R.t * .5) * clamp(Math.abs(C.vy) * .006, .01, .05), w = p.w / 1.22, h = p.h / 1.22;
  c.save(); c.translate(x, y); c.rotate(C.a); c.scale(q * (1 - C.sq), q * (1 + C.sq)); if (up && !s.cow) put(c, P.roket(), -4, 40, 0, 1.6);
  if (!s.cow && C.face && !up) c.rotate(Math.sin(R.t * .9) * .07); c.transform(1, f, -f * .6, 1, 0, 0); c.drawImage(p, -w / 2, -h / 2, w, h);
  if (C.dirt > .02) { c.globalAlpha = Math.min(1, C.dirt * 1.6); c.drawImage(P.camur(), -46, -6, 78, 26); c.drawImage(P.camur(), -14, 12, 62, 22); c.globalAlpha = 1; }
  const H = helm()[R.idle ? 2 : R.U.kask]; if (H && s.cow && pose < 2) { const [X, Y, z] = HEADTOP[pose]; c.translate(X, Y); c.rotate(z + C.ear * .1); if (R.U.kask > 1 || R.idle) c.drawImage(H, -36, -29, 52, 48.6); else c.drawImage(H, -36, -47, 58, 54); }
  c.restore(); if (C.ride && C.rideK === 'balon') c.drawImage(P.balon(), x - 48, y - 168, 96, 150); if (C.face === 3 && R.st !== 'ay') for (let i = 0; i < 3; i++) { const a = R.t * .13 + i * TAU / 3; star(c, x + 40 * q + Math.cos(a) * 34, y - 78 * q + Math.sin(a) * 9, 8); }
  if (C.flies) for (let i = 0; i < 4; i++) { const a = R.t * .17 + i * 1.7; c.drawImage(P.sinek(), x + Math.cos(a) * 60, y - 30 + Math.sin(a * 1.6) * 34, 14, 10); }
}
function beam(c) { const x = sx(C.x), k = clamp(R.t / 30, 0, 1); c.globalAlpha = .28 * k; c.fillStyle = '#a6ff7a'; c.beginPath(); c.moveTo(x - 40, 40); c.lineTo(x + 40, 40); c.lineTo(x + 170, H); c.lineTo(x - 170, H); c.fill(); c.globalAlpha = 1; const p = P.ufo(); c.drawImage(p, x - 170, -80 + 80 * k, 340, 172); if (R.t > 140) { c.globalAlpha = clamp((R.t - 140) / 28, 0, 1); c.fillStyle = '#fff'; c.fillRect(-20, -20, W + 40, H + 40); c.globalAlpha = 1; } }
function drawMoon(c) { c.drawImage(moonScene(), 0, 0, W, H); const x = W / 2; c.fillStyle = '#e9d2b4'; c.fillRect(x + 130, 210, 7, 180); c.fillStyle = '#e0451f'; c.fillRect(x + 137, 212, 120, 70); const h = wholePic('inek', 0); c.drawImage(h, x + 145, 222, 104, 48); softShadow(c, x, 388, 70, 12, .4); const q = C.size; C.size = 1.5; drawCow(c, x, R.my + 4); C.size = q; if (R.t < 200) { c.globalAlpha = (200 - R.t) / 30; c.fillStyle = '#fff'; c.fillRect(-20, -20, W + 40, H + 40); c.globalAlpha = 1; } drawFx(c); }

/* ---------- distance, gas, coins, next rival ---------- */
const DIG = cache(() => { const o = {}; for (const [k, z, col] of [['b', 54, '#fff'], ['s', 24, '#ffd23e'], ['n', 22, '#fff']]) { o[k] = {}; for (const d of '0123456789m') o[k][d] = textStamp(d, z, col); o[k].z = z; } return o; });
function digits(c, s, x, y, k) { const D = DIG()[k], cutW = D.z * .72; let w = 0; for (const d of s) w += D[d].w - cutW; let p = x - w / 2; for (const d of s) { const i = D[d]; c.drawImage(i, p - cutW / 2, y - i.h / 2, i.w, i.h); p += i.w - cutW; } }
const gasPic = cache(() => [0, 1].map((f) => stamp(30, 34, (c) => { c.fillStyle = '#1b0d06'; c.beginPath(); c.roundRect(0, 0, 30, 34, 9); c.fill(); if (f) { gBox(c, 3, 3, 24, 28, 7, '#a8d838'); } else { c.fillStyle = '#3a2214'; c.beginPath(); c.roundRect(3, 3, 24, 28, 7); c.fill(); } }))), coinS = cache(() => stamp(24, 24, (c) => gBall(c, 12, 12, 11, '#ffc21f')));
const Next = { key: '', p: null };
function hud(c) {
  if (R.st === 'nisan') { const g = gauge(), x = 610, y = 200; if (R.pull) { c.drawImage(g, x - 125, y, 250, 140); const a = R.needle * 1.27; c.save(); c.translate(x, y + 125); c.rotate(a); c.fillStyle = '#1b0d06'; c.fillRect(-7, -112, 14, 112); c.fillStyle = '#fff'; c.fillRect(-3.5, -108, 7, 106); c.restore(); } const h = hint()[R.pull ? 1 : 0], k = 1 + Math.sin(R.t * .12) * .05; if ((Mine.runs || 0) < 4 || !R.pull) c.drawImage(h, x - h.w * k / 2, (R.pull ? 366 : 300) - h.h * k / 2, h.w * k, h.h * k); }
  else digits(c, metre() + 'm', W / 2, 40, 'b');
  const n = R.tank, k = R.pop ? 1 + Math.abs(R.pop) * .012 : 1, g = gasPic(); for (let i = 0; i < n; i++) c.drawImage(g[i < R.gas ? 1 : 0], 16 + i * 33 - (R.pop < 0 ? Math.sin(R.pop * 2) * 4 : 0), 16 - (k - 1) * 17, 30, 34 * k);
  c.drawImage(coinS(), 18, 58, 24, 24); digits(c, String(Math.floor(R.coins)), 66 + String(Math.floor(R.coins)).length * 4, 71, 's');
  const p = kids.find((q) => !q.hit); if (p) { const left = Math.max(0, p.m - Math.floor(metre() / 5) * 5), key = p.kim + sizeNo; if (Next.key !== key) { Next.key = key; const i = IMG['o-' + p.kim]; Next.p = i && i.width ? stamp(150, 54, (b) => { b.fillStyle = 'rgba(18,9,5,.72)'; b.beginPath(); b.roundRect(0, 0, 150, 54, 14); b.fill(); const q = KISI[p.kim], z = 44 / Math.max(q.w, q.h); b.drawImage(i, 0, 0, Math.round(q.w * 2), q.h * 2, 28 - q.w * z / 2, 27 - q.h * z / 2, q.w * z, q.h * z); }) : null; } if (Next.p) { c.drawImage(Next.p, W - 166, 48, 150, 54); digits(c, left + 'm', W - 66, 75, 'n'); } }
  const f = R.pop2; if (f && f.t++ < 130) { const i = IMG['o-' + f.kim], q = KISI[f.kim], t = f.t, y = H - 150 * clamp(Math.min(t, 130 - t) / 12, 0, 1); if (i && i.width) { f.p ||= headPic(f.kim, 150); const h = f.p(); c.save(); c.translate(W - 110, y + 80); c.rotate(Math.sin(t * .25) * .12); c.drawImage(h, -h.w / 2, -75, h.w, h.h); c.restore(); } }
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu ---------- */
const upIcon = { atis: () => P.kol(), gaz: () => P.yastik(), yay: () => P.trambolin(), kask: () => helm()[Math.min(6, lvl('kask') + 1)] || P.camur(), sans: () => P.simit() }, animalPic = (id) => wholePic(id, 0);
const canBuy = () => Object.keys(UPG).some((k) => lvl(k) < 6 && COST[lvl(k)] <= Common.coin), nextKid = () => RAKIP.find((_, i) => !(Mine.gec || []).includes(i));
let icons = {}; const icon = (key, make) => (icons[key] ||= iconOf(make()));
function boot() {
  fit(); background(() => { Sky.pic = null; }); Solo({
    id: 'ucan-inek', title: 'Uçan İnek', logo: 'Uçan<em>İnek</em>', unit: 'm', noKits: true, balls: Object.fromEntries(Object.entries(HAYVAN).map(([k, v]) => [k, [v.ad, v.fiyat]])),
    small: () => { const n = nextKid(); return Mine.best ? `Rekor: ${Mine.best} m` : n ? `İlk hedef: ${KISI[n[0]].ad}, ${n[1]} m` : ''; },
    keys: '<b>Boşluk</b> veya <b>W</b><br>Basılı tut, yeşilde bırak. Havada bas: gaz. Yere değmeden hemen önce bas: tam zıplama!',
    daily: [['tam', 15, '15 kez tam zamanında zıpla'], ['kaz', 12, '12 kaza çarp'], ['gaz', 20, '20 kez gaz çıkar'], ['carp', 20, '20 şeyin üstüne düş'], ['atis', 4, '4 mükemmel atış yap'], ['uzak', 3, '3 kez 500 metreyi geç']],
    stats: [['yuksek', 'En yüksek (m)'], ['seri', 'En uzun seri'], ['tam', 'Tam zamanı'], ['kaz', 'Kaz'], ['roket', 'Roket'], ['tur', 'Uçuş']],
    act: { yuk(k) { const n = lvl(k); if (n >= 6) return; if (Common.coin < COST[n]) return Snd.sad(); Common.coin -= COST[n]; (Mine.up ||= {})[k] = n + 1; Snd.coin(); Snd.boing(); Common.write(); Mine.write(); delete icons.kask; show('dolap'); } },
    idle() { Ses.music('menu'); humans = 0; load(['o-tosun', 'o-panik', 'o-bilgin', ...Object.keys(KITS).slice(0, 3).map((k) => 'f-' + k)]).then(() => { if (screenNow !== 'oyun') { newRun(true); humans = 0; } }); },
    start() { Ses.music('action'); humans = DEMO ? 0 : 1; newRun(false); }
  });
  Mine.gec ||= []; Mine.up ||= {};
}
/* the shop: upgrades on top, animals below */
V.dolap = () => { const s = Mine.stat; return `<div class="kutu"><h2>Dolap ${coinTag(Common.coin)}</h2><h3>Geliştir</h3><div class="esya">${Object.keys(UPG).map((k) => { const n = lvl(k), ok = n < 6 && COST[n] <= Common.coin; return `<button data-a="yuk:${k}" class="${ok ? 'secili' : ''}">${icon(k, upIcon[k])}<b>${UPG[k][0]}</b><small>${UPG[k][1]}</small><span class="yildiz">${'<b class="var">●</b>'.repeat(n)}${'<b>●</b>'.repeat(6 - n)}</span>${n < 6 ? coinTag(COST[n]) : '<small>Tamam</small>'}</button>`; }).join('')}</div><h3>Hayvanlar</h3><div class="esya">${Object.keys(HAYVAN).map((k) => { const h = HAYVAN[k], have = Mine.balls.includes(k), secret = h.fiyat < 0 && !have; return `<button data-a="top:${k}" ${secret ? 'disabled' : ''} class="${Mine.ball === k ? 'secili' : ''}">${secret ? '<span class="soru">?</span>' : icon('h' + k, () => animalPic(k))}<b>${secret ? '???' : h.ad}</b><small>${secret ? '4000 metrede' : h.not}</small>${secret ? '' : have ? `<small>${Mine.ball === k ? 'Seçili' : 'Seç'}</small>` : coinTag(h.fiyat)}</button>`; }).join('')}</div><h3>Rekorlar</h3><div class="rekor"><span>Rekor (m)<b>${Mine.best}</b></span>${Def.stats.map(([k, n]) => `<span>${n}<b>${s[k] || 0}</b></span>`).join('')}</div><div class="alt"><button data-a="ana" class="sade">Geri</button><button data-a="basla" class="git">Oyna</button></div></div>`; };
load(PICS.concat(RAKIP.map((r) => 'o-' + r[0]), Object.keys(KITS).map((k) => 'f-' + k))).then(() => {
  for (const k in HAYVAN) if (!has(HAYVAN[k].pic[0])) delete HAYVAN[k];
  boot(); if (!HAYVAN[Mine.ball]) Mine.ball = 'inek'; load(LATE).then(() => { sizeNo++; bgOld = true; icons = {}; if (screenNow === 'dolap') show('dolap'); });
  for (const k of ['basla', 'dolap']) { const f = Act[k]; Act[k] = () => { if (screenNow !== 'solo' || performance.now() - doneAt > 600) f(); }; } // the last press of a run must not press a button
  const solo = V.solo; // the result also shows new friends, the next rival and whether something can be bought
  V.solo = (r) => { const n = nextKid(), f = R.fresh.map((k) => `<div class="yeni">${headIcon(k, 54)}<span>Yeni oyuncu açıldı:<b>${KISI[k].ad}</b></span></div>`).slice(-1).join(''), g = Common.coin; let h = solo(r); h = h.replace(/(<p>)?<span class="para">/, (m) => (R.scene ? '<div class="yeni"><span>Yeni hayvan açıldı:<b>Uzaylı İnek</b></span></div>' : f) + (n ? `<p>Sıradaki: ${KISI[n[0]].ad}, ${n[1]} m</p>` : '') + m); if (canBuy()) h = h.replace('data-a="dolap">Dolap', 'data-a="dolap" class="git">Geliştir').replace('data-a="basla" class="git"', 'data-a="basla"'); return h; };
});
