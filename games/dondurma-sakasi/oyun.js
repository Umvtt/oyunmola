/* Dondurma Şakası. The ice cream seller's trick as a duel of nerves, one button each.
   Customer: hold to grab, tap to fake a grab. Seller: press to whip the cone away.
   Every whip for nothing drops a small scoop on the seller, at the end the big one. Three empty grabs and the customer wears it. */
const GOAL = 5, CART = 388, S = 2.75, STICK = 262, SHX = 121, SHY = 385, REACH = 338, REST = [150, 446];
let M = null;

/* ---------- sounds: every sound of the game goes through this table. Ses = the shared sound pack ---------- */
const SES = {
  uzan: () => Snd.throw(), hile: () => { Snd.noise(.14, .16, 900, 3600, 'bandpass', 1.4); Snd.tone(420, 1250, .12, 'triangle', .1); }, zil: () => { Snd.tone(2093, 2080, .32, 'sine', .035); Snd.tone(3140, 3120, .2, 'sine', .018); },
  bos: () => { Ses.pop(.7, .7); Snd.tone(300, 120, .12, 'triangle', .2); }, gul: () => { for (let i = 0; i < 5; i++) Snd.tone(430 - i * 26, 300 - i * 16, .085, 'triangle', .13, i * .105); }, kap: () => { Snd.grab(); Ses.hit(1); }, isir: () => { Snd.noise(.07, .34, 2600, 700, 'bandpass', 1.1); Snd.tone(210, 120, .07, 'square', .06); },
  slap: () => { Ses.slam(1); Ses.splash(1, 1.1); }, plop: (v = .6) => Ses.splash(v, 1.5), dus: () => Ses.fall(.8), tezahurat: (v) => Ses.cheer(v), ooo: () => Ses.ooh(.9), kafa: () => Snd.bonk(), boing: () => Ses.bounce(.5), geger: () => { Snd.tone(98, 58, .8, 'sawtooth', .24); Snd.noise(.75, .2, 420, 170, 'bandpass', 2.5); }, pirt: () => { Snd.tone(150, 92, .5, 'sawtooth', .2); Snd.tone(163, 74, .55, 'square', .09); Snd.noise(.5, .16, 500, 240, 'bandpass', 3); },
  dondu: () => { for (let i = 0; i < 6; i++) Snd.tone(1900 + i * 210, 1850 + i * 210, .12, 'sine', .035, i * .05); }, ates: () => Ses.boom(.6, 1.5), ciglik: () => Snd.tone(520, 1150, .3, 'sawtooth', .06), miyav: () => { Snd.tone(560, 860, .16, 'sawtooth', .05); Snd.tone(860, 470, .28, 'sawtooth', .05, .16); }, zipla: () => Ses.jump(.9), kon: () => Snd.land(.8), vizz: () => Snd.tone(210, 250, .4, 'sawtooth', .05),
  kalp: () => { Snd.tone(74, 46, .11, 'sine', .4); Snd.tone(68, 40, .12, 'sine', .3, .17); }, dusus: () => Ses.fall(.7, 1.15), hik: () => Snd.tone(260, 920, .08, 'square', .07), degis: () => Snd.tone(700, 1000, .08, 'triangle', .09), of: () => Snd.tone(230, 130, .3, 'sawtooth', .06), tik: () => Snd.tick(), duduk: () => Ses.whistle(.8), sapka: () => Snd.tone(240, 700, .18, 'sine', .14), davul: (n) => { if (!Ses.state.music) Snd.drum(n); }, cik: () => Ses.pop(1, 1.2), koku: () => Snd.tone(330, 160, .5, 'sawtooth', .05), seri: (n) => Ses.combo(n)
};
const ses = (n, v) => { if (M && !M.idle) SES[n](v); };

/* straight pictures land on whole pixels at their real size: several times quicker to paint than a turned or scaled one */
const blit = (c, p, x, y) => c.drawImage(p, Math.round(x * scale) / scale, Math.round(y * scale) / scale, p.width / scale, p.height / scale);
function mirror(get, on) { return on ? cache(() => { const p = get(); return stamp(p.w, p.h, (b) => { b.translate(p.w, 0); b.scale(-1, 1); b.drawImage(p, 0, 0, p.w, p.h); }); }) : get; }
/* turned and squashed copies, made when first needed and kept while there is room. (px, py) is the pivot in the picture, it lands on (X, Y).
   N = steps in a full turn. second = true: only keep a pose that was asked for before, a pose seen for the first time is painted directly */
/* where a picture really has paint: left and right end of every few rows. Turned stamps are cut tight around it, empty pixels cost as much as full ones */
function outline(p) {
  if (p.o) return p.o; const w = p.w, h = p.h, o = []; try { const a = p.getContext('2d').getImageData(0, 0, p.width, p.height).data, k = p.w / p.width, W1 = p.width; for (let y = 0; y < p.height; y += 2) { let i = 0, j = W1 - 1; const r = y * W1 * 4 + 3; while (i < W1 && a[r + i * 4] < 9) i++; if (i === W1) continue; while (a[r + j * 4] < 9) j--; o.push([(i - 1) * k, (y - 1) * k], [(j + 2) * k, (y - 1) * k], [(i - 1) * k, (y + 3) * k], [(j + 2) * k, (y + 3) * k]); } } catch (e) { /* opened as a file: not allowed to look */ }
  return (p.o = o.length ? o : [[0, 0], [w, 0], [0, h], [w, h]]);
}
/* the box around the paint, on whole pixels: [x, y, w, h] */
function tight(p) { if (p.t) return p.t; const f = p.width / p.w, o = outline(p); let a = p.width, b = p.height, c = 0, d = 0; for (const [x, y] of o) { a = Math.min(a, x * f); b = Math.min(b, y * f); c = Math.max(c, x * f); d = Math.max(d, y * f); } a = Math.max(0, Math.floor(a)); b = Math.max(0, Math.floor(b)); c = Math.min(p.width, Math.ceil(c)); d = Math.min(p.height, Math.ceil(d)); return (p.t = [a / f, b / f, (c - a) / f, (d - b) / f]); }
const SPUN = new Map(), SEEN = new Set(); let spunNo = -1, spunPx = 0, spunNew = 0; // spunNew: one new pose a frame is enough, the rest waits its turn
function spin(c, img, id, a, sy, px, py, X, Y, N = 96, kx = 1, second = false) {
  if (spunNo !== sizeNo) { SPUN.clear(); SEEN.clear(); spunNo = sizeNo; spunPx = 0; } const n = ((Math.round(a / TAU * N) % N) + N) % N, key = id + '/' + n / N + '/' + Math.round(kx * 48) + '/' + Math.round(sy * 48); let s = SPUN.get(key);
  if (!s) {
    const t = n * TAU / N, C = Math.cos(t), K = Math.sin(t); if (second && (spunNew > 1 || !SEEN.has(key))) { if (SEEN.size > 3000) SEEN.clear(); SEEN.add(key); c.save(); c.translate(X, Y); c.rotate(t); c.scale(kx, sy); const [l, m, r, o] = tight(img), f = img.width / img.w; c.drawImage(img, l * f, m * f, r * f, o * f, l - px, m - py, r, o); c.restore(); return; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of outline(img)) { const u = (q[0] - px) * kx, v = (q[1] - py) * sy, x = u * C - v * K, y = u * K + v * C; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } x0 -= 1; y0 -= 1;
    s = { x: x0, y: y0, p: stamp(x1 - x0 + 1, y1 - y0 + 1, (b) => { b.imageSmoothingQuality = 'low'; b.translate(-x0, -y0); b.rotate(t); b.scale(kx, sy); b.drawImage(img, -px, -py, img.w, img.h); }) }; SPUN.set(key, s); spunPx += s.p.width * s.p.height; spunNew++;
    for (const [k, o] of SPUN) { if (spunPx < 12e6 * Math.max(1, scale * scale)) break; SPUN.delete(k); spunPx -= o.p.width * o.p.height; }
  } else { SPUN.delete(key); SPUN.set(key, s); }
  blit(c, s.p, X + s.x, Y + s.y);
}

/* ---------- pictures: all from resim/, 2 pixels per stage unit. pic() paints them once at screen size ---------- */
const FLAV = { cilek: ['Çilek', 0, '#ff8db4'], sade: ['Sade', 30, '#fff3da'], cikolata: ['Çikolata', 40, '#86461f'], fistik: ['Fıstık', 50, '#a4d25c'], limon: ['Limon', 60, '#ffe04a'], visne: ['Vişne', 80, '#d3224f'], mavi: ['Bulut', 100, '#62c9ff'], gokkusagi: ['Gökkuşağı', 150, '#ff8db4'], altin: ['Altın', 250, '#ffc52e'] };
const HATS = { fes: ['Fes', 0], turkuaz: ['Mavi fes', 40], hasir: ['Hasır', 60], kulah: ['Külah', 90], ordek: ['Ördek', 120], peruk: ['Peruk', 150], altin: ['Altın fes', 250] };
const SCOOP = {}, BIG = {}; for (const k of [...Object.keys(FLAV), 'aci']) { SCOOP[k] = pic('top-' + k, 99, 89.5); BIG[k] = pic('top-' + k, 173, 156.4); }
const conePic = pic('kulah-bos', 62.5, 125), stickPic = pic('sopa', 340, 20), cartPic = pic('tezgah', 420, 221.5), lidPic = pic('kapak-bakir', 134, 62), fishPic = pic('balik', 118, 80), duckPic = pic('ordek', 92, 88), fartPic = pic('osuruk-yastigi', 116, 65);
const turnedPic = (p, a, w, h) => cache(() => stamp(w, h, (c) => { const i = p(); c.translate(w / 2, h / 2); c.rotate(a); c.drawImage(i, -i.w / 2, -i.h / 2, i.w, i.h); }));
const catR = pic('kedi', 184, 113), catL = mirror(catR, 1), catUp = turnedPic(catR, -1.05, 164, 186), beeR = pic('ari', 92, 89), beeL = mirror(beeR, 1), fishUp = turnedPic(fishPic, -1.25, 96, 122);
/* what sits in the wrong cones and jumps out of the cart: picture and what people shout */
const GAG = { balik: [fishUp, 'IYYY, BALIK!'], ordek: [duckPic, 'VAK VAK!'], osuruk: [fartPic, 'PIRRRT!'], kedi: [catUp, 'TIRMIK!'] };
/* splats, tinted once for each flavour, size and turn */
const SPLT = new Map(); function splatOf(k, z, n) { const id = k + z + '/' + n + '/' + sizeNo; let p = SPLT.get(id); if (!p) { if (SPLT.size > 40) SPLT.clear(); const w = 176 * z; p = stamp(w, w, (c) => { const i = IMG[k === 'cilek' ? 'dondurma-lekesi' : 'leke-acik']; if (!i || !i.width) return; c.translate(w / 2, w / 2); c.rotate(n * TAU / 8); const a = 165 * z, b = 174 * z; c.drawImage(i, -a / 2, -b / 2, a, b); if (k !== 'cilek' && k !== 'sade') { c.globalCompositeOperation = 'multiply'; c.fillStyle = FLAV[k][2]; c.fillRect(-w, -w, 2 * w, 2 * w); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, -a / 2, -b / 2, a, b); } }); SPLT.set(id, p); } return p; }
const HATP = { fes: pic('sapka-fes', 122, 94), turkuaz: pic('sapka-turkuaz', 122, 94), altin: pic('sapka-altin', 122, 94), hasir: pic('sapka-hasir', 172, 80), ordek: mirror(pic('ordek', 108, 103), 1), peruk: pic('peruk', 158, 111), kulah: turnedPic(pic('kulah-bos', 62.5, 125), PI, 64, 126) };
const heartPic = [0, 1].map((k) => cache(() => stamp(38, 36, (c) => { c.beginPath(); c.moveTo(19, 33); c.bezierCurveTo(-8, 14, 6, -4, 19, 9); c.bezierCurveTo(32, -4, 46, 14, 19, 33); c.fillStyle = k ? '#ff3b4e' : 'rgba(20,8,5,.75)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#2a0c08'; c.stroke(); if (k) { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(11, 11, 5, 3.4, -.7, 0, TAU); c.fill(); } }))), glowPic = cache(() => stamp(150, 150, (c) => { const g = c.createRadialGradient(75, 75, 12, 75, 75, 75); g.addColorStop(0, 'rgba(255,224,140,.75)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 150, 150); }));
const lumpPic = cache(() => stamp(64, 60, (c) => { gBall(c, 32, 31, 28, '#ff5a45', 26); c.fillStyle = '#fff9'; c.beginPath(); c.ellipse(23, 19, 8, 5, -.6, 0, TAU); c.fill(); })), icePic = cache(() => stamp(200, 74, (c) => { c.fillStyle = '#d6f4ff'; c.strokeStyle = '#8fd4f2'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = 10 + i * 20, h = [30, 52, 38, 66, 44, 70, 36, 54, 28][i]; c.beginPath(); c.moveTo(x - 10, 4); c.lineTo(x + 12, 4); c.lineTo(x, h); c.closePath(); c.fill(); c.stroke(); } }));
const words = {}, tagPic = (s, size, col) => { const k = s + size + col; if (!words[k]) words[k] = cache(() => textStamp(s, size, col, '#3a1206')); return words[k](); };
const eyeHole = cache(() => stamp(340, 340, (c) => { const g = c.createRadialGradient(170, 170, 70, 170, 170, 168); g.addColorStop(0, 'rgba(6,3,8,0)'); g.addColorStop(1, 'rgb(6,3,8)'); c.fillStyle = g; c.fillRect(0, 0, 340, 340); }));

const HATY = { fes: 18, turkuaz: 18, altin: 18, hasir: 26, ordek: 12, peruk: 46, kulah: 18 }, HAT2 = {}, hatPic = (k, m) => (HAT2[k + m] ||= mirror(HATP[k], m))();

/* ---------- a person from the waist up ---------- */
/* where the face is in each head picture (0 to 1): n nose, m mouth, e eyes, h top for the hat */
const YUZ = { samet: { n: [.72, .37], m: [.66, .62], e: [.46, .3, .77, .28], h: [.5, .13] }, kaan: { n: [.7, .4], m: [.66, .6], e: [.5, .36, .75, .34], h: [.45, .15] }, tosun: { n: [.7, .65], m: [.74, .77], e: [.5, .54, .83, .55], h: [.52, .19] }, panik: { n: [.55, .6], m: [.62, .77], e: [.34, .57, .72, .48], h: [.52, .19] }, koca: { n: [.58, .64], m: [.56, .76], e: [.48, .53, .72, .65], h: [.52, .17] }, kaleci: { n: [.66, .58], m: [.48, .78], e: [.47, .48, .75, .57], h: [.55, .17] }, tarik: { n: [.78, .7], m: [.68, .8], e: [.65, .56, .83, .64], h: [.58, .13] }, kirpi: { n: [.7, .6], m: [.74, .8], e: [.49, .62, .78, .53], h: [.42, .25] }, cem: { n: [.4, .66], m: [.34, .8], e: [.23, .58, .55, .64], h: [.45, .2] }, elif: { n: [.7, .74], m: [.62, .83], e: [.6, .56, .8, .7], h: [.68, .1] }, pilot: { n: [.57, .82], m: [.5, .88], e: [.44, .68, .72, .75], h: [.5, .1] }, bilgin: { n: [.52, .76], m: [.48, .86], e: [.37, .63, .68, .69], h: [.46, .14] }, portakal: { n: [.68, .46], m: [.75, .61], e: [.54, .48, .87, .36], h: [.62, .16] }, limon: { n: [.62, .48], m: [.61, .58], e: [.5, .4, .8, .54], h: [.5, .15] }, yilan: { n: [.9, .45], m: [.66, .66], e: [.42, .26, .83, .26], h: [.5, .1] }, tahta: { n: [.53, .5], m: [.53, .76], e: [.28, .36, .74, .37], h: [.5, .09] } };
const TINT = { r1: 'rgba(255,40,10,.26)', r2: 'rgba(255,20,0,.46)', mavi: 'rgba(60,170,255,.55)', yesil: 'rgba(110,190,40,.5)', kara: 'rgba(24,14,10,.72)' };
class Adam {
  constructor(o) { Object.assign(this, { k: 0, jx: 0, jy: 0, ls: 0, ox: 0, oy: 0, vx: 0, vy: 0, lx: 0, ly: 0, a: 0, va: 0, ta: 0, ha: 0, hva: 0, tha: 0, sq: 0, vsq: 0, hy: 0, hvy: 0, z: 1, taps: 0, fly: 0, laugh: 0, shake: 0, tint: '', mess: [], cone: 0, lump: 0, ice: 0, star: 0, blink: rnd(0, 200), G: null, hat: 0, haty: 0, hatv: 0, hata: 0, squash: 0, ph: rnd(0, 6), lock: 0 }, o); this.dir = this.k ? -1 : 1; this.st = KISI[this.kim]; this.f = YUZ[this.kim]; this.x0 = this.k ? W - 160 : 160; this.y0 = 494; this.q = S * 1.06; this.h = [0, 1].map((i) => ({ x: this.x0 + this.dir * (REST[0] - i * 40), y: REST[1] + i * 8 })); this.pic = cache(() => this.make()); }
  make() {
    const s = S, m = this.k, o = IMG['o-' + this.kim], f = IMG['f-' + this.kit], st = this.st, hw = Math.round(st.w * 2), hh = st.h * 2, w = st.w * this.q, h = st.h * this.q, bw = 62 * s, bh = 84 * s, ok = o && o.width, flip = (b, W0) => { if (m) { b.translate(W0, 0); b.scale(-1, 1); } };
    const body = () => stamp(bw, bh, (b) => { flip(b, bw); if (f && f.width) { b.drawImage(f, 0, 132, 124, 124, 0, 49 * s, bw, bw); b.drawImage(f, 0, 0, 124, 132, 0, 0, bw, 66 * s); } if (ok) b.drawImage(o, hw + 4, 0, 124, 66, 0, 0, bw, 33 * s); });
    const head = (t) => stamp(w, h, (b) => { flip(b, w); if (ok) b.drawImage(o, 0, 0, hw, hh, 0, 0, w, h); if (t) { b.globalCompositeOperation = 'source-atop'; b.fillStyle = TINT[t]; b.fillRect(0, 0, 999, 999); } }), P = { b: body(), n: head(''), t: {}, fore: cut(o, 0, hh + 4, 150, 64, 75 * s, 32 * s), up: cut(o, 154, hh + 4, 92, 42, 46 * s, 21 * s) };
    P.tint = (t) => (t ? (P.t[t] ||= head(t)) : P.n); return P;
  }
  get x() { return this.x0 + this.ox; } get y() { return this.y0 + this.oy; }
  at(u, v) { const s = S * this.z, c = Math.cos(this.a), k = Math.sin(this.a); u *= this.dir * s; v *= s; return [this.x + u * c + v * k, this.y + u * k - v * c]; }
  neck() { const [x, y] = this.at(2, 46); return [x + this.jx, y + this.hy + this.jy]; }
  /* a point of the head picture in stage units */
  spot(u, v) { const [x, y] = this.neck(), a = this.a + this.ha, w = this.st.w * this.q * this.z, h = this.st.h * this.q * this.z, px = (u - .5) * w * this.dir * (1 - this.sq), py = (v - .93) * h * (1 + this.sq); return [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)]; }
  face(k) { return this.spot(this.f[k][0], this.f[k][1]); }
  head() { const [x, y] = this.spot(.5, .5); return { x, y }; }
  kick(vx, vy = 0, va = 0) { this.vx += vx; this.vy += vy; this.hva += va; }
  step() {
    if (this.fly) { this.fly--; this.vy += .55; this.ox += this.vx; this.oy += this.vy; this.a += this.va; if (!this.fly) { this.a = this.va = 0; this.ox = -this.dir * 330; this.oy = 60; this.vx = this.vy = 0; } }
    else { this.vx = (this.vx + (this.lx - this.ox) * .14) * .7; this.vy = (this.vy + (this.ly - this.oy) * .16) * .72; this.ox += this.vx; this.oy += this.vy; this.va = (this.va + (this.ta - this.a) * .16) * .7; this.a += this.va; }
    const L = this.laugh ? 1 : 0; if (L) { this.laugh--; const t = Math.sin(Loop.tick * .62); this.ls = t > .2 ? .0625 : t < -.2 ? -.0625 : 0; this.jy = -Math.abs(t) * 7; this.tha = -.16 * this.dir; this.oy += t * 1.4; } else this.tha = this.ls = this.jy = 0; // laughing uses few poses, so they come from the kept stamps
    if (this.shake) { this.shake--; this.jx = Math.sin(Loop.tick * 1.9) * 7; } else this.jx = 0;
    this.hva = (this.hva + (this.tha + (this.look || 0) - this.ha) * .13 - this.va * .12) * .8; this.ha = clamp(this.ha + this.hva, -1.1, 1.1); this.vsq = (this.vsq - (this.sq - this.squash) * .2) * .8; this.sq = clamp(this.sq + this.vsq, -.42, .55);
    this.hvy += 1.1; this.hy += this.hvy; if (this.hy > 0) { if (this.hvy > 5) { this.vsq -= .12; ses('boing'); } this.hy = 0; this.hvy *= -.25; if (this.hvy > -1.5) this.hvy = 0; }
    this.hatv += .8; this.haty += this.hatv; if (this.haty > 0) { this.haty = 0; this.hatv *= -.3; this.hata *= .6; } this.hata *= .97; if (this.star) this.star--; if (this.lock) this.lock--;
    for (const m of this.mess) if (m.t++ > 20 && m.y < .95) m.y += .0011;
  }
  /* the arm bends at the elbow and stretches like rubber when the hand is far. h = where the palm is */
  arm(c, i, wavy) {
    const p = this.pic(), s = S * this.z, h = this.h[i], [sx, sy] = this.at(i ? 17 : -13, 38), A = 34 * s, B = 50 * s, dx = h.x - sx, dy = h.y - sy, d = hyp(dx, dy) || 1, q = Math.max(1, d / ((A + B) * .985)), a = A * q, b = B * q, D = clamp(d, Math.abs(a - b) + 1, a + b - .5), t = Math.atan2(dy, dx), e = Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1)) * this.dir, a1 = t + e, ex = sx + Math.cos(a1) * a, ey = sy + Math.sin(a1) * a, a2 = Math.atan2(h.y - ey, h.x - ex), f = this.dir * (i ? 1 : -1) * (this.flip ? -1 : 1), th = clamp(1.08 - (q - 1) * .3, .7, 1.1);
    const Q = Math.round(q * 8) / 8, z = this.z, id = this.kim + this.k, th2 = Math.round(mix(th, 1.12, .5) * 8) / 8; spin(c, p.up, id + 'u', a1, f * Math.round(th * 8) / 8 * z, 9 * S, 10.5 * S, sx, sy, 72, Q * z); spin(c, p.fore, id + 'f', a2, f * th2 * z, 58 * S, 16 * S, h.x, h.y, 72, Math.round(mix(q, 1, .15) * 8) / 8 * z);
  }
  body(c) {
    const p = this.pic().b, s = S * this.z; if (this.fly && this.y > 900) return; this.arm(c, 1);
    spin(c, p, 'b' + this.kim + this.kit + this.k, this.a, this.z, 31 * S, 57 * S, this.x, this.y, Math.abs(this.va) > .01 ? 120 : 240, this.z, true); this.headDraw(c);
  }
  headDraw(c) {
    const p = this.pic(), z = this.z, d = this.dir, w = this.st.w * this.q, h = this.st.h * this.q, [x, y] = this.neck(), F = this.f, X = (u) => (u - .5) * w * d, Y = (v) => (v - .93) * h, t = this.tint || (this.red > .5 ? 'r2' : ''), an = this.a + this.ha, kx = (1 - this.sq - this.ls) * z, ky = (1 + this.sq + this.ls) * z, fast = Math.abs(this.hva) + Math.abs(this.vsq) > .022, qs = fast ? 16 : 40, C = Math.cos(an), K = Math.sin(an), at = (u, v) => [x + u * kx * C - v * ky * K, y + u * kx * K + v * ky * C];
    spin(c, p.tint(t), 'h' + this.kim + this.k + t, an, Math.round(ky * qs) / qs, w / 2, h * .93, x, y, fast ? 90 : 240, Math.round(kx * qs) / qs, true);
    for (const m of this.mess) { const [u, v] = at(X(m.x), Y(m.y)), q = splatOf(m.f || M.flav, m.s, Math.round(m.a * 3) & 7), k = Math.min(1, .4 + m.t * .12); if (k < 1) c.drawImage(q, u - q.w * k / 2, v - q.h * k / 2, q.w * k, q.h * k); else blit(c, q, u - q.w / 2, v - q.h / 2); }
    if (this.lump || this.ice || this.wide) {
      c.save(); c.translate(x, y); c.rotate(an); c.scale(kx, ky); if (this.lump) { const k = this.lump * (1 + Math.sin(Loop.tick * .3) * .06); c.drawImage(lumpPic(), X(F.n[0]) - 32 * k, Y(F.n[1]) - 30 * k, 64 * k, 60 * k); } if (this.ice) c.drawImage(icePic(), -w * .42, Y(F.h[1]) - 6, w * .84, 74);
      if (this.wide) for (const i of [0, 2]) { const ex = X(F.e[i]), ey = Y(F.e[i + 1]), b = (Loop.tick + this.blink) % 46 < 5 ? .12 : 1; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 17, 20 * b, 0, 0, TAU); c.fill(); c.strokeStyle = '#5b2a12'; c.lineWidth = 2.5; c.stroke(); if (b > .5) { c.fillStyle = '#1b0d06'; c.beginPath(); c.arc(ex + 3 * d, ey + 2, 7.5, 0, TAU); c.fill(); } } c.restore();
    }
    if (this.cone) { const [u, v] = at(X(F.n[0]), Y(F.n[1] + .02)); spin(c, conePic(), 'c', an - 1.45 * d, 1, 31, 14, u, v, 240); }
    if (this.hat) { const H0 = hatPic(this.hatk, this.k), [u, v] = at(X(F.h[0]), Y(F.h[1]) + this.haty + this.hats * 34); spin(c, H0, 't' + this.hatk + this.k, an + this.hata * d, z * (this.hats ? .72 : 1), H0.w / 2, H0.h - HATY[this.hatk], u, v, fast ? 90 : 180, z, true); }
    if (this.star) { const q = this.head(), t = Loop.tick * .14; for (let i = 0; i < 4; i++) star(c, q.x + Math.cos(t + i * TAU / 4) * 82 * z, q.y - 96 * z + Math.sin(t + i * TAU / 4) * 17, 13); }
  }
}

/* ---------- the front of the cart is the sign: short words of the play stand here, away from the cone and the faces ---------- */
let SIGN = null; const SIGNS = {};
function say(s, size = 40, col = '#ffd23e', life = 55) { const id = s + size + col; SIGN = { p: (SIGNS[id] ||= cache(() => textStamp(s, size, col, '#2a0a04'))), t: 0, m: life }; }
function drawSign(c) { if (!SIGN) return; const p = SIGN.p(), t = SIGN.t, k = t < 6 ? .6 + t * .09 : 1; if (SIGN.m - t < 8) c.globalAlpha = (SIGN.m - t) / 8; if (k < 1) c.drawImage(p, W / 2 - p.w * k / 2, 497 - p.h * k / 2, p.w * k, p.h * k); else blit(c, p, W / 2 - p.w / 2, 497 - p.h / 2); c.globalAlpha = 1; }

/* ---------- match and rounds ---------- */
const U = (u) => (M.c ? W - u : u), inTrick = () => M.trick && M.trick.t <= M.trick.safe, canGrab = () => M.ph === 'oyna' && !M.cu.G && !M.cu.lock && !(M.rule.busy && M.rule.busy(M)), after = (n, f) => M.tl.push([n, f]);
function newMatch(o, idle) {
  M = { ...o, idle, drops: [], sc: [0, 0], coins: 0, round: 0, c: 0, tl: [], bag: Bag(RULES.filter((r) => r.id !== 'x')), get cu() { return this.men[this.c]; }, get se() { return this.men[1 - this.c]; } };
  FX.length = WORDS.length = 0; M.men = o.teams.map((t, k) => new Adam({ k, kim: t.kim[0], kit: t.kit, hatk: k === 0 || o.mode === 'iki' || idle ? hatNow() : pick(Object.keys(HATS)), hats: 0 })); if (idle) M.men.forEach((p) => (p.hatk = 'fes')); M.c = idle ? 1 : o.mode === 'iki' ? pick([0, 1]) : 0; M.c = 1 - M.c; M.flav = Mine.ball || 'cilek'; newRound(true); if (!idle) { ses('duduk'); Snd.hall(true); Ses.music('action'); }
}
const GIR = 54, hatNow = () => (Mine.x0 && HATS[Mine.x0.now] ? Mine.x0.now : 'fes');
function newRound(first) {
  const last = M.sc[0] === GOAL - 1 && M.sc[1] === GOAL - 1, r = M.rule = first ? RULES.find((q) => q.id === M.rule0) || RULES[0] : last ? RULES.find((q) => q.duel) : M.round === 1 && !M.idle ? pick(RULES.filter((q) => /^(dev|uzun|kedi|dil)$/.test(q.id))) : M.bag();
  M.round++; M.c = 1 - M.c; Object.assign(M, { ph: 'gir', t: 0, tl: [], trick: null, hearts: r.hearts || 3, maxH: r.hearts || 3, loose: 0, dodge: 0, maxL: (r.loose || 3) + (M.humans === 1 && M.c === 1 ? Math.round(Math.pow(1 - M.level, 3) * 3) : 0), safe: r.safe || 1, open: r.open || 11, cat: null, bee: null, hot: 0, duel: null, seg: null, sw: 0, baited: 0, flying: null, ai: [{}, {}], fakeT: -99 });
  M.cone = { x: U(520), y: 250, vx: 0, vy: 0, a: 0, va: 0, sa: 0, sva: 0, k: 1, on: 'sopa', ph: 0, spin: 0, trail: [] }; M.tip = { x: U(520), y: 250, vx: 0, vy: 0 };
  M.men.forEach((p, i) => { Object.assign(p, { G: null, tint: '', mess: [], empty: 0, cone: 0, lump: 0, ice: 0, star: 0, wide: 0, laugh: 0, shake: 0, squash: 0, lx: 0, ly: 0, ta: 0, look: 0, red: 0, lock: 0, z: 1, hats: 0, G2: null, tongue: null }); const was = p.hat; p.hat = !r.duel && i !== M.c ? 1 : 0; if (p.hat && !was) { p.haty = -190; p.hatv = -4; p.hata = 1.4 * p.dir; } if (p.fly) { p.fly = 1; } });
  if (!M.peek) { const k = Object.keys(KISI).filter((q) => !M.men.some((p) => p.kim === q)).sort(() => Math.random() - .5).slice(0, 2); M.peek = k.map((kim, i) => ({ kim, x: 448 + i * 64, y: 0, v: 0, ph: i * 2, pic: headPic(kim, 74) })); const P = M.peek; load(k.map((q) => 'o-' + q)).then(() => P.forEach((p) => (p.pic = headPic(p.kim, 74)))); }
  if (r.mini) { M.se.z = r.mini; } if (r.duel) { M.duel = { n: 0, t: 0, wait: 40, item: null, left: 2 + (Math.random() * 3 | 0) }; M.cone.on = 'yok'; } if (r.on) r.on(M); if (!first) ses('sapka'); M.ad = last ? 'Son külah!' : r.ad; Banner.show(M.ad); SIGN = null; if (last || r.alt) after(5, () => say(last ? 'Dondurma çıkınca bas' : r.alt, 30, '#ffe08a', 185));
  after(GIR, () => { M.ph = 'oyna'; Banner.t = Math.max(Banner.t, 84); M.t = 0; M.seg = { d: SWING[5], t: -34, m: false }; if (!r.duel) ses('zil'); });
}
function swapRoles() { M.c = 1 - M.c; M.swapAt = M.t + rnd(210, 300); M.hearts = M.maxH; M.loose = 0; M.men.forEach((p, i) => { p.G = null; p.red = 0; p.lx = p.ta = 0; p.hat = i !== M.c ? 1 : 0; if (p.hat) { p.haty = -200; p.hatv = -6; } p.vsq += .14; }); M.ai = [{}, {}]; M.seg = null; M.cone.x = U(520); say('DEĞİŞ TONTON!', 44, '#7fe3ff', 60); ses('duduk'); quake(7); freeze(5); }
function point(team) { M.sc[team]++; if (team === 0 && M.humans === 1) M.coins++; bits(M.men[team].x, 200, 24, [KITCOL[M.teams[team].kit], '#ffd23e', '#fff', '#ff5d8f', '#4cd964'], 11, .17, 9, 95); ses('tezahurat', M.sc[team] >= GOAL ? 1.4 : 1); if (M.sc[team] >= GOAL) M.over = 1; }

/* ---------- the cone: swings by itself, whips away in a trick ---------- */
/* swing patterns: distance from the customer's edge (small = close) and height, t from 0 to 1 */
const SWING = [
  { n: 130, f: (t) => [430 + 108 * Math.cos(t * TAU * 1.5), 285 + 34 * Math.sin(t * TAU * 3)] },
  { n: 104, f: (t) => [420 + 92 * Math.cos(t * TAU * 2), 285 + 74 * Math.sin(t * TAU * 2)] },
  { n: 62, f: (t) => [t < .72 ? 312 + 9 * Math.sin(t * 40) : 480, 292 + 8 * Math.cos(t * 31)] },
  { n: 84, f: (t) => [400 + 60 * Math.sin(t * TAU), 240 + 95 * Math.sin(t * TAU * 2)] },
  { n: 70, f: (t) => [t % .5 < .25 ? 350 : 500, t % .5 < .25 ? 330 : 230] },
  { n: 92, f: (t) => [540 - 215 * Math.sin(t * PI), 300 - 60 * Math.sin(t * TAU)] }
];
/* every trick has its own length in ticks: who learns them by eye knows when the cone comes back */
const TRICKS = { burun: 21, ters: 25, bos: 28, pervane: 31, yukari: 35, arka: 38 };
function startTrick(free) {
  if (M.trick || M.ph !== 'oyna') return false; const c = M.cone, near = U(M.rule.big ? 390 : 372), k = pick(Object.keys(TRICKS).filter((q) => q !== M.lastK && !(M.rule.cones && (q === 'bos' || q === 'arka')) && !(M.rule.mini && q === 'arka')));
  M.lastK = k; M.trick = { k, k0: k, vs: M.cu.G, t: 0, x: c.x, y: c.y, ex: near + rnd(-18, 18), ey: rnd(318, 350), a0: c.a, won: 0, free: free || 0, end: 0, safe: Math.round(TRICKS[k] * M.safe) }; c.trail.length = 0; if (M.cu.G && M.cu.G.kind < 2) { M.cu.G.fx = c.x; M.cu.G.fy = c.y; M.trick.real = 1; M.trick.left = M.cu.G.T - M.cu.G.t; } c.spin = 0; ses('hile'); const s = M.se; s.vsq += .1; s.kick(-s.dir * 5, -2, -.05 * s.dir); return true;
}
function trickAt(q, p) {
  const s = Math.sin(p * PI), d = M.c ? 1 : -1, e = p * p * (3 - 2 * p), bx = mix(q.x, q.ex, e), by = mix(q.y, q.ey, e), se = M.se, wide = Math.pow(s, .55);
  if (q.k === 'ters') return [bx - d * 70 * wide, by - 50 * s, PI * Math.min(1, wide * 1.15) * d * (p < .5 ? 1 : 1)];
  if (q.k === 'arka') return [mix(bx, se.x - d * 96, wide), by - 175 * Math.pow(Math.sin(p * TAU), 2) * .9, -2.2 * wide * d];
  if (q.k === 'pervane') { const [hx, hy] = se.at(26, 30), R = 205, a0 = Math.atan2(q.y - hy, q.x - hx), g = Math.sin(clamp(p * 1.25, 0, 1) * PI) ; return [mix(bx, hx + Math.cos(a0 - d * p * TAU) * R, Math.min(1, g * 1.6)), mix(by, hy + Math.sin(a0 - d * p * TAU) * R, Math.min(1, g * 1.6)), -d * p * TAU]; }
  if (q.k === 'yukari') return [bx - d * 40 * wide, mix(by, 96, wide), d * p * TAU * 2]; if (q.k === 'bos') return [mix(bx, se.x + d * 70, wide), mix(by, 250, wide), -.5 * wide * d];
  const f = M.cu.face('n'), g = p < .5 ? Math.sin(p * TAU) : 0; if (p > .2 && p < .3 && !q.dab) { q.dab = 1; M.cu.mess.push({ x: M.cu.f.n[0], y: M.cu.f.n[1], s: .3, a: rnd(-1, 1), t: 0 }); M.cu.vsq -= .1; ses('plop'); sparks(f[0], f[1], 6, '#fff'); } return p < .5 ? [mix(q.x, f[0] - d * 34, g), mix(q.y, f[1] + 34, g), -.8 * g * d] : [mix(q.x, q.ex, (p - .5) * 2) - d * 90 * s, mix(q.y, q.ey, (p - .5) * 2), 0];
}
function coneStep() {
  const c = M.cone, r = M.rule, px = c.x, py = c.y, sp = (r.speed || 1) * (M.t > 720 ? .8 : 1) * (1 + Math.min(M.round, 9) * .025);
  if (c.on === 'sopa') {
    const q = M.trick; if (q) {
      q.t++; if (q.t <= q.safe) { const [x, y, a] = trickAt(q, q.t / q.safe), k = q.k === 'pervane' || q.k === 'burun' ? .8 : .62; c.x = mix(c.x, x, k); c.y = mix(c.y, y, k); c.a = a; c.va = 0; if (q.t % 2 === 0) { c.trail.push(c.x, c.y); if (c.trail.length > 16) c.trail.splice(0, 2); }
        if (r.cones) c.ph += TAU / 3 / q.safe; if (q.t === q.safe && !q.won && !q.free && M.ph === 'oyna') wasted(); }
      else if (q.won) { M.trick = null; M.seg = null; } else { if (c.trail.length) c.trail.splice(0, 2); const w = Math.sin(q.t * .3); c.x = mix(c.x, q.ex + w * 5, .3); c.y = mix(c.y, q.ey + Math.abs(w) * 5, .3); c.a = mix(c.a % TAU, .16 * (M.c ? 1 : -1) + w * .08, .3); if (q.t >= q.safe + (q.free ? 2 : M.open) || q.end) { M.trick = null; M.seg = null; } }
    } else {
      if (!M.seg || (M.seg.t += sp) > M.seg.d.n) { const d = pick(SWING.filter((s) => !M.seg || s !== M.seg.d)); M.seg = { d, t: 0, m: Math.random() < .5 }; if (!M.idle && M.ph === 'oyna') ses('zil'); }
      let [u, y] = M.seg.d.f(M.seg.m && M.seg.d.n > 80 ? 1 - M.seg.t / M.seg.d.n : M.seg.t / M.seg.d.n); u = 415 + (u - 415) * (r.amp || 1) + (r.near || 0); y = 285 + (y - 285) * Math.min(1.2, r.amp || 1); if (M.ph === 'olay' || M.ph === 'son') { u = 500; y = 230; } if (M.ph === 'gir') { u = 500; y = 290; }
      u = clamp(u, 262, 610); const k = r.big ? .05 : .085; c.vx = (c.vx + (U(u) - c.x) * k) * .74; c.vy = (c.vy + (y - c.y) * k) * .74; c.x += c.vx; c.y += c.vy; if (r.cones) c.ph += .026; c.va = (c.va + (clamp(-c.vx * .05, -.5, .5) - c.a) * .12) * .84; c.a = Math.atan2(Math.sin(c.a), Math.cos(c.a)) + c.va; if (c.trail.length) c.trail.splice(0, 2);
    }
    M.tip.x = c.x; M.tip.y = c.y; M.tip.vx = c.x - px;
  } else { c.trail.length = 0; const p = M.tip; p.vx = (p.vx + (U(560) - p.x) * .1) * .82; p.vy = (p.vy + (210 - p.y) * .1) * .82; p.x += p.vx; p.y += p.vy; if (c.on === 'el') { const h = M.cu.h[0]; const l = M.rule.tongue && M.cu.tongue; c.x = l ? l[2] : mix(c.x, h.x, .45); c.y = l ? l[3] + 26 : mix(c.y, h.y - 14, .45); c.a *= .8; } if (c.on === 'at') { c.vy += .7; c.x += c.vx; c.y += c.vy; c.a += .3; if (c.y > 700) c.on = 'yok'; } }
  const lean = (M.loose / M.maxL) * .62 * (M.c ? 1 : -1); c.sva = (c.sva + (lean + clamp((px - c.x) * .012, -.3, .3) - c.sa) * .2) * .86; c.sa = clamp(c.sa + c.sva, -.95, .95); if (M.loose >= M.maxL - 1 && M.ph === 'oyna') c.sa += Math.sin(Loop.tick * .8) * .03;
  if (M.t > 600 && Loop.tick % 7 === 0) drip();
}
const drip = () => { const c = M.cone; if (FX.length < 110 && c.on === 'sopa') FX.push({ k: 2, x: c.x + rnd(-24, 24), y: c.y + 4, vx: 0, vy: 1, g: .25, s: 7, t: 0, m: 40, c: FLAV[M.flav][2], a: 0, va: 0 }); }, sweat = (p) => { const h = p.head(); if (FX.length < 110) FX.push({ k: 2, x: h.x + rnd(-60, 60), y: h.y - 60, vx: rnd(-2, 2), vy: -2, g: .25, s: 6, t: 0, m: 34, c: '#9fe2ff', a: 0, va: 0 }); };
/* the three cones of the shell game turn around the tip of the stick, number 0 is the real one */
const coneAt = (i) => { const c = M.cone; if (!M.rule.cones) return [c.x, c.y]; const a = c.ph + i * TAU / 3; return [c.x + Math.cos(a) * 86, c.y + 6 + Math.sin(a) * 74]; };
function nearestCone() { if (!M.rule.cones) return 0; const [sx, sy] = [U(SHX), SHY]; let b = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const [x, y] = coneAt(i), d = hyp(x - sx, y - sy); if (d < bd) { bd = d; b = i; } } return b; }
function wasted() {
  const G = M.cu.G, c = M.cone, q = M.trick; q.vs = q.vs || G; if (q.vs && q.vs.kind === 2 && !q.vs.fresh) return; M.loose++; if (M.loose < M.maxL) M.drops.push({ x: M.se.x0 + (M.loose - (M.maxL + 1) / 2) * 38, y: 44, v: 0, k: M.flav, p: M.se, z: .4 }); c.sva += .16 * (M.c ? 1 : -1); M.baited = M.cuFake || (M.cu.G && M.cu.G.kind === 2) ? 1 : 0; if (M.loose >= M.maxL) return win(M.c, 'dustu'); if (M.loose === M.maxL - 1) { say('DÜŞÜYOR!', 44, '#ffb14a', 50); ses('ooo'); } else say('BOŞA!', 36, '#fff', 34);
}

/* ---------- the customer's hand ---------- */
function grabTime() { const q = M.trick, c = q ? { x: q.ex, y: q.ey } : M.cone, d = hyp(c.x - U(SHX), c.y - SHY); return Math.round((22.8 + Math.max(0, d - 190) * .05 - (M.cu.st.hiz - 3) * .5) * (M.rule.T || 1)); }
function startGrab(kind = 0) { const p = M.cu; p.G = { t: 0, kind, T: grabTime(), n: 0 }; if (!kind) ses('uzan'); p.vsq -= .05; }
const ease = (k) => k * .35 + k * k * (3 - 2 * k) * .65;
function grabStep() {
  const p = M.cu, b = BTN[M.c], G = p.G, r = M.rule; if (!G) { if (b.hit && canGrab()) startGrab(); return; } if (M.ph !== 'oyna') return; G.t++;
  if (G.kind === 0 && G.t < 9 && !b.d && (p.taps = M.t - (M.fakeT || -99) < 45 ? p.taps + 1 : 0) >= 3) { G.kind = 1; p.taps = 0; } // wild tapping: the fourth tap grabs for real
  if (G.kind === 0 && !b.d && G.t <= 9) { G.kind = 2; G.end = G.t; M.cuFake = 55; G.fresh = M.t - (M.fakeT || -99) > 72; M.fakeT = M.t; } if (G.kind === 0 && G.t === 9) { G.kind = 1; p.taps = 0; }
  if (G.kind === 1) { if (G.t === G.T) arrive(0); else if (r.twin && G.t === G.T + r.twin) arrive(1); }
  if (G.kind === 2 && G.t > 26) { p.G = null; }
}
function arrive(n) {
  const p = M.cu, G = p.G, r = M.rule, d0 = [U(SHX), SHY], i = nearestCone(), [cx0, cy0] = coneAt(i), d = hyp(cx0 - d0[0], cy0 - d0[1]), limit = REACH * (1 + (p.st.zip - 3) * .02) * (r.reach || 1), more = r.twin && n === 0; let why = '';
  if (inTrick()) why = 'kac'; else if (d > limit) why = 'kisa'; else if (i) why = 'corap'; else if (r.touch) why = r.touch(M);
  if (!why) return win(M.c, 'kap'); if (more) { G.first = why; G.fx = M.cone.x; G.fy = M.cone.y; ses('bos'); return; }
  if (why === 'kac') { ses('seri', ++M.dodge); const q = M.trick; q.won = 1; if (hyp(M.cone.x - p.h[0].x, M.cone.y - p.h[0].y) < 190 && q.k !== 'arka' || q.k === 'burun') { q.k = 'yukari'; q.x = M.cone.x; q.y = M.cone.y; q.t = 3; } else if (q.t > q.safe - 12) q.t = q.safe - 12; q.ex = U(520); q.ey = 230; if (q.left !== undefined && q.left <= 6) { say('SON ANDA!', 46, '#7be495', 60); M.late = 1; if (M.c === 1) { count('sonan'); if (M.humans === 1) M.coins++; } } if (M.c === 1) count('kacir'); } miss(why);
}
const SAY = { kac: ['HOOOP!', 'OLMADI!', 'KAÇTI!', 'BİR DAHA!', 'ELİN BOŞ!', 'YAVAŞ!'], kisa: ['YETİŞMEDİ!'],  ari: ['VIZZT!'], aci: ['YANDIM!'], kedi: ['PENÇE!'] };
function miss(why) {
  const p = M.cu, s = M.se, c = M.cone, G = p.G || { fx: c.x }, hx = p.h[0].x, hy = p.h[0].y; M.ph = 'olay'; M.hearts = Math.max(0, Math.ceil(M.hearts - .001) - 1); if (G) G.kind = 3; ses('bos'); freeze(4); quake(6); const kk = why === 'kac' && M.trick ? M.trick.k0 : ''; if (kk === 'bos') p.empty = 52; if (why !== 'kedi' && !M.late) say(kk === 'bos' ? 'BOŞ KÜLAH!' : kk === 'burun' ? 'BURNUNA!' : why === 'corap' ? GAG[FAKE2[nearestCone()]][1] : pick(SAY[why]), 42);
  p.red = 1 - M.hearts / M.maxH; p.vsq += .16; p.kick(p.dir * 7, 0, .16 * p.dir); s.laugh = 52; ses('gul'); sparks(hx, hy, 9); let n = 54;
  if (why === 'corap') { p.tint = 'yesil'; p.shake = 40; ses('koku'); puff(hx, hy, 8, 'rgba(150,200,60,.6)'); } if (why === 'ari') { p.lump = 1; p.star = 60; ses('ciglik'); p.hvy = -11; } if (why === 'aci') { n = 74; p.tint = 'r2'; p.hvy = -9; ses('ates'); M.fire = 46; } if (why === 'kac' && M.trick && M.trick.k0 !== 'bos' && !M.late && Math.random() < .7) after(12, () => { if (M.ph === 'olay') { const h = p.head(); M.bonk = 14; ses('kafa'); p.vsq -= .26; p.star = 40; quake(5); word('TOK!', h.x + p.dir * 20, h.y - 128, 34, '#fff'); } });
  M.late = 0; if (M.hearts === 1) after(16, () => { steam(p); ses('of'); }); if (M.hearts <= 0) return after(why === 'aci' ? 48 : 30, () => win(1 - M.c, 'slap'));
  after(n, () => { M.ph = 'oyna'; p.G = null; p.tint = ''; M.trick = null; M.seg = null; });
}
function steam(p) { for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const h = p.head(); FX.push({ k: 0, x: h.x + k * 74, y: h.y - 10, vx: k * rnd(2, 5), vy: rnd(-2, 0), g: -.03, s: rnd(8, 14), t: 0, m: rnd(18, 30), c: 'rgba(255,255,255,.75)' }); } p.hvy = -7; }
function splash(x, y, n = 34) { ring(x, y, 130, '#fff'); bits(x, y, n, [FLAV[M.flav][2], '#fff', '#ffe9c8'], 13, .32, 13, 60); }

/* ---------- how a round ends: small scenes ---------- */
function win(team, how) {
  if (M.ph !== 'son') SIGN = null;
  if (M.ph === 'son') return; M.ph = 'son'; if (how === 'slap') M.hearts = 0; if (how === 'dustu') M.loose = M.maxL; M.tl = []; M.how = how; const p = M.cu, s = M.se, c = M.cone, mine = team === 0, q = M.trick; let end = 128;
  if (how === 'kap') {
    c.on = 'el'; const bait = q && M.baited; freeze(7); quake(12); slow(20, .4); ses('kap'); ring(c.x, c.y, 120, '#7be495'); sparks(c.x, c.y, 16); word(bait ? 'KANDIRDI!' : pick(['KAPTI!', 'YAKALADI!', 'BENİM!']), W / 2, 150, 56, '#7be495', 70); point(team); if (mine) { count('kap'); if (bait) { count('kandir'); if (M.humans === 1) M.coins++; } }
    s.squash = .3; s.hvy = -13; s.hatv = -11; s.hata = .5; s.vsq += .3; ses('ciglik'); p.G.kind = 4; M.trick = null; p.lx = 0; p.ta = 0;
    [24, 37, 50].forEach((t, i) => after(t, () => { c.k = [.72, .4, 0][i]; const [x, y] = p.face('m'); bits(x, y, 12, [FLAV[M.flav][2], '#e59a3f', '#fff'], 7, .3, 9, 40); p.vsq -= .2; ses('isir'); word(['HAM!', 'HUM!', 'HAM!'][i], x + p.dir * [70, 20, 90][i], y - [50, 96, 60][i], 34, '#fff', 20); if (i === 2) { c.on = 'at'; c.vx = -p.dir * 9; c.vy = -13; } })); after(40, () => (s.squash = 0, s.shake = 30, tears(s)));
    after(66, () => pick([freezeBrain, burp, dance])(p, s));
  } else if (how === 'slap') {
    if (q) M.trick = null; p.shake = 26; p.red = 1; p.lx = p.dir * 26; steam(p); s.laugh = 0; s.lx = -s.dir * 46; s.ta = -s.dir * .16; M.wind = 1; slow(12, .5);
    after(20, () => { M.wind = 2; s.lx = s.dir * 80; s.ta = s.dir * .26; ses('hile'); }); after(27, () => {
      const [x, y] = p.face('n'); M.wind = 0; c.on = 'yok'; p.mess.push({ x: p.f.n[0] - .06, y: p.f.n[1], s: 1, a: rnd(-.3, .3), t: 0 }); p.cone = 1; p.wide = 1; p.red = 0; freeze(9); quake(22); slow(24, .35); ses('slap'); splash(x, y, 32); word('ŞLAP!', W / 2 - p.dir * 40, 210, 84, '#fff', 60); point(team); if (mine) count('slap');
      p.ta = -p.dir * .22; p.lx = -p.dir * 26; p.kick(-p.dir * 16, 0, -.1 * p.dir); s.lx = 0; s.ta = 0; }); [50, 60].forEach((t) => after(t, () => ses('tik')));
    after(74, () => { p.fly = 60; p.vx = -p.dir * 2.4; p.vy = -7; p.va = -p.dir * .035; p.lx = p.ta = 0; ses('dusus'); s.laugh = 90; ses('gul'); }); after(112, () => { quake(10); ses('kon'); puff(p.x0 - p.dir * 60, 520, 12, 'rgba(255,230,200,.6)', 6); word('PAT!', p.x0 - p.dir * 40, 470, 40, '#fff', 40); }); end = 158;
  } else if (how === 'dustu' || how === 'sicak') {
    M.trick = null; c.k = 0; const [hx, hy] = s.spot(s.f.h[0], s.f.h[1]); M.flying = { x: c.x, y: c.y - 34, vx: (hx - c.x) / 66, vy: -14.5, a: 0, t: 0 }; M.flying.g = (2 * (hy - 20 - M.flying.y + 14.5 * 66)) / (66 * 66); ses('dus'); s.look = -.32 * s.dir; p.look = -.32 * p.dir; s.shake = 60; say('EYVAH!', 56, '#fff', 60); slow(16, .5); end = 170; s.lock = 1;
    after(66, () => { const h = s.spot(s.f.h[0], s.f.h[1]); M.flying = null; s.look = p.look = 0; s.hats = 1; s.mess.push({ x: s.f.h[0], y: s.f.h[1] + .06, s: 1, a: 0, t: 0 }); s.wide = 1; freeze(9); quake(20); ses('slap'); splash(h[0], h[1], 32); s.vsq -= .42; s.vy += 12; s.star = 90; word('ŞAP!', W / 2 - s.dir * 30, 200, 80, '#fff', 60); point(team); p.laugh = 80; if (mine) count('sallat'); }); after(84, () => ses('gul'));
  } else if (how === 'kedi') { c.on = 'kedi'; M.trick = null; freeze(6); quake(10); ses('miyav'); ses('kap'); word('KEDİ KAPTI!', W / 2, 150, 54, '#ffb14a', 76); point(team); s.squash = .3; s.hvy = -12; s.hatv = -11; ses('ciglik'); p.laugh = 80; after(46, () => { s.squash = 0; tears(s); s.shake = 40; }); after(60, () => ses('gul')); }
  if (M.over) { end += 70; after(end - 80, () => rain(M.men[1 - team])); after(end - 84, () => { const w = M.men[team]; w.laugh = 130; ses('gul'); ses('tezahurat', 1.2); word('AFİYET OLSUN!', W / 2, 190, 48, '#ffd23e', 110); }); } after(end, next1);
}
function next1() { if (!M.over) return newRound(); if (M.idle) return Def.idle(); Snd.hall(false); Ses.music('menu'); matchOver(M.sc, M.coins); }
const tears = (p) => { for (let i = 0; i < 7; i++) after(i * 6 + 1, () => { for (const j of [0, 2]) { const [x, y] = p.spot(p.f.e[j], p.f.e[j + 1] + .05); FX.push({ k: 2, x, y, vx: (j ? 1 : -1) * rnd(2, 5), vy: rnd(-6, -3), g: .4, s: 10, t: 0, m: 40, c: '#8fdcff', a: 0, va: .1 }); } }); };
function freezeBrain(p) { p.tint = 'mavi'; p.ice = 1; p.shake = 60; p.vsq += .2; ses('dondu'); const h = p.head(); word('BEYNİM DONDU!', h.x, h.y - 120, 32, '#bfefff', 62); sparks(h.x, h.y - 60, 14, '#d6f4ff'); }
function burp(p, s) { p.squash = .16; p.ta = -p.dir * .1; ses('boing'); after(12, () => { p.squash = -.1; p.ta = p.dir * .16; ses('geger'); const [x, y] = p.face('m'); word('GEĞĞĞK!', W / 2, y - 50, 48, '#c9f27a', 60); quake(9); for (let i = 0; i < 16; i++) FX.push({ k: 0, x, y, vx: p.dir * rnd(4, 11), vy: rnd(-2, 1.4), g: -.01, s: rnd(9, 20), t: 0, m: rnd(26, 46), c: 'rgba(190,230,110,.55)' }); s.ta = -s.dir * .3; s.lx = -s.dir * 30; s.hatv = -13; s.hata = -2; s.tint = 'yesil'; s.shake = 40; }); after(48, () => { p.squash = 0; p.ta = 0; }); }
function dance(p) { word('OH, MİS!', p.head().x, p.head().y - 120, 38, '#ffd23e', 60); for (let i = 0; i < 6; i++) after(i * 9 + 1, () => { p.vy -= 8; p.lx = (i % 2 ? 1 : -1) * 22; p.hva += (i % 2 ? .1 : -.1); if (i % 2) ses('zil'); }); after(58, () => (p.lx = 0)); }
/* the loser of the match gets the rest of the ice cream */
function rain(p) { p.fly = 0; for (let i = 0; i < 6; i++) after(i * 9 + 1, () => { const h = p.head(); M.drops.push({ x: h.x + rnd(-50, 50), y: -60, v: 9, k: pick(Object.keys(FLAV)), p }); }); }

/* ---------- "Kim kapar": things pop out of the cart, first hand on the ice cream wins ---------- */
const FAKES = Object.keys(GAG), FAKE2 = ['', 'balik', 'ordek'], DX = W / 2, DY = CART - 70;
function duelStep() {
  const D = M.duel; if (M.ph !== 'oyna') return; D.t++; if (!D.item) { if (D.t >= D.wait) { D.t = 0; D.item = D.left-- > 0 ? pick(FAKES.filter((k) => k !== D.old)) : 'dondurma'; D.old = D.item; D.up = 0; ses('cik'); puff(DX, CART, 7); } return; }
  D.up = Math.min(1, D.up + .2); const hit = [0, 1].filter((k) => BTN[k].hit && !M.men[k].lock); if (!hit.length) { if (D.item !== 'dondurma' && D.t > 44) { D.item = null; D.t = 0; D.wait = rnd(26, 64); } return; }
  for (const k of hit) M.men[k].R = { t: 0 };
  if (D.item === 'dondurma') { if (hit.length > 1) { D.item = null; D.t = 0; D.wait = 60; D.left = 1; say('AYNI ANDA!', 44, '#fff', 60); quake(10); ses('kafa'); for (const p of M.men) { p.vsq -= .2; p.lock = 30; p.kick(-p.dir * 9); } return; } M.ph = 'son'; const k = hit[0], p = M.men[k], o = M.men[1 - k]; o.R = { t: -5 }; M.c = k; p.G = { kind: 4, t: 0 }; after(9, () => { M.ph = 'x'; D.item = null; M.cone.x = p.h[0].x; M.cone.y = p.h[0].y; M.cuFake = 0; if (k === 0) count('duello'); win(k, 'kap'); }); return; }
  for (const k of hit) { const p = M.men[k], it = D.item; p.lock = 80; after(9, () => { const h = p.head(); freeze(4); quake(8); say(GAG[it][1], 44, '#ffb14a', 60); p.shake = 50; ses(it === 'kedi' ? 'miyav' : it === 'osuruk' ? 'pirt' : 'koku'); p.tint = it === 'kedi' ? 'r1' : 'yesil'; if (it === 'kedi') p.star = 60; else puff(h.x, h.y + 40, 9, 'rgba(150,200,60,.6)'); M.men[1 - k].laugh = 50; ses('gul'); }); after(80, () => (p.tint = '')); }
  D.item2 = D.item; D.keep = 14; after(12, () => { D.item = null; D.t = 0; D.wait = rnd(30, 60); });
}

/* ---------- one tick ---------- */
function step() {
  if (!M) return; const r = M.rule; M.t++; for (let i = 0; i < M.tl.length; i++) { const e = M.tl[i]; if (--e[0] <= 0) { M.tl.splice(i--, 1); e[1](); if (!M || !M.tl.length) break; } } if (!M || screenNow === 'sonuc') return;
  if (!M.idle && !M.over && Loop.tick % 9 === 0) ses('davul', (Loop.tick / 9) | 0); if (M.cuFake) M.cuFake--; if (M.bonk) M.bonk--; if (M.ph === 'oyna' && !r.duel && M.hearts <= 1 && M.t % 34 === 0) { ses('kalp'); M.cu.vsq += .07; } if (r.step && (M.ph === 'oyna' || (r.id === 'kedi' && M.ph !== 'gir'))) r.step(M);
  if (r.duel) { duelStep(); if (M.cone.on !== 'yok') coneStep(); } else {
    if (M.ph === 'oyna') { if (BTN[1 - M.c].hit) startTrick(); if (M.ph === 'oyna') { const was = Math.ceil(M.hearts); M.hearts -= (r.drain || 1) / (330 + (M.cu.st.guc - 3) * 14); if (M.hearts <= 0) { say('SABRI BİTTİ!', 44, '#ffb14a', 60); win(1 - M.c, 'slap'); } else if (Math.ceil(M.hearts) < was) { M.cu.red = 1 - Math.ceil(M.hearts) / M.maxH; say(pick(['HADİ!', 'OFFF!', 'YETER!']), 36, '#ffb14a', 45); ses('of'); steam(M.cu); } } }
    grabStep(); coneStep();
  }
  if (M.ph === 'gir' && (M.t === 12 || M.t === 20)) M.men[M.t === 12 ? 0 : 1].pic().tint('r2'); if (SIGN && ++SIGN.t > SIGN.m) SIGN = null; scene(); for (const p of M.men) p.step(); if (M.fire) { M.fire--; const [x, y] = M.cu.face('m'); for (let i = 0; i < 2 && FX.length < 150; i++) FX.push({ k: 3, x, y, vx: M.cu.dir * rnd(9, 17), vy: rnd(-2.5, 2.5), g: 0, s: rnd(18, 34), t: 0, m: rnd(16, 26) }); if (M.fire === 26) { M.se.tint = 'kara'; M.se.shake = 20; M.se.laugh = 0; } if (M.fire === 1) after(30, () => { if (M.se.tint === 'kara') M.se.tint = ''; }); }
  for (const p of M.peek) { const up = (M.duel && !M.over) || (M.cat && !M.over) ? -70 : M.ph === 'son' ? 66 + Math.sin(M.t * .35 + p.ph) * 14 : 40 + Math.sin(Loop.tick * .05 + p.ph) * 7; p.v = (p.v + (up - p.y) * .12) * .72; p.y += p.v; }
  if (M.flying) { const f = M.flying; f.vy += f.g; f.x += f.vx; f.y += f.vy; f.a += .09; } for (let i = M.drops.length; i--;) { const f = M.drops[i]; f.v += .6; f.y += f.v; const h = f.p.head(); if (f.z) { f.x += (h.x - f.x) * .12; if (f.y > h.y - 92) { M.drops.splice(i, 1); f.p.mess.push({ x: rnd(.25, .75), y: rnd(.08, .3), s: .4, a: rnd(-1, 1), t: 0 }); f.p.vsq -= .2; f.p.haty = -26; f.p.hatv = -5; ses('plop', .5); bits(f.x, f.y, 5, [FLAV[f.k][2], '#fff'], 5, .3, 8, 30); } } else if (f.y > h.y - 80) { M.drops.splice(i, 1); f.p.mess.push({ x: rnd(.2, .8), y: rnd(.05, .5), s: .62, a: rnd(-1, 1), t: 0, f: f.k }); f.p.wide = 1; f.p.vsq -= .2; ses('plop'); quake(8); bits(f.x, f.y, 10, [FLAV[f.k][2], '#fff'], 8, .3, 10, 40); } }
}
/* hands, leaning and little poses */
function scene() {
  const r = M.rule, c = M.cone; for (const p of M.men) {
    const cust = p === M.cu && !r.duel, t = Loop.tick * .07 + p.ph, z = p.z, near = p.h[0], far = p.h[1]; let nx = p.x0 + p.dir * REST[0] + p.ox * .5, ny = REST[1] + Math.sin(t) * 3, fx = p.x0 + p.dir * (REST[0] - 46) + p.ox * .5, fy = REST[1] + 6, kn = .4, kf = .3; p.flip = 0; const G = p.G;
    if (M.ph === 'oyna' && !(G && G.kind < 3)) { p.lx = 0; p.ta = 0; }
    if (r.duel && (M.ph !== 'son' || p.R) && !(G && G.kind === 4 && c.on !== 'yok')) { nx = p.x0 + p.dir * 170; ny = 392 + Math.sin(t * 3) * 6; if (p.R) { const k = p.R.t++ / 9; if (k >= 0) { const e = k < 1 ? ease(k) : clamp(1 - (k - 1.8) / 1.4, 0, 1); nx = mix(nx, DX - p.dir * 8, e); ny = mix(ny, DY - 14, e); kn = 1; p.lx = p.dir * 70 * e; p.ta = p.dir * .2 * e; } if (k > 3.3) p.R = null; } }
    else if (cust && G && !r.tongue) reachPose(p, G); else if (cust && r.tongue && G) tonguePose(p, G);
    else if (cust && M.ph === 'oyna') { const d = hyp(c.x - U(SHX), c.y - SHY); if (d < REACH * .97 && !r.tongue) { nx += p.dir * 14; ny = 412 + Math.sin(Loop.tick * .5) * 4; } }
    if (cust && G && !r.tongue) { [nx, ny] = [G.hx, G.hy]; kn = 1; if (r.twin && G.kind === 1) { [fx, fy] = [G.hx2, G.hy2]; kf = 1; } }
    if (c.on === 'el' && p === M.cu && !r.tongue) { const [mx, my] = p.face('m'), k = Math.min(1, (p.eat = (p.eat || 0) + 1) / 22); nx = mix(near.x, mx + p.dir * 26, k > .3 ? .24 : .06); ny = mix(near.y, my + 34, k > .3 ? .24 : .06); kn = 1; } else p.eat = 0;
    if (p.fly) { const h = p.at(30 + Math.sin(Loop.tick * .7) * 8, 78), g = p.at(-34, 84 + Math.sin(Loop.tick * .8) * 8); [fx, fy] = h; [nx, ny] = g; kn = kf = .8; }
    if (p === M.se && !r.duel && !p.fly) { // the stick hand lies on the line from the shoulder to the cone
      const [sx, sy] = p.at(-13, 38), L = STICK * mix(z, 1, .15); if (M.wind) { const f = M.cu.face('n'); const k = M.wind === 1 ? .16 : .5, tx = M.wind === 1 ? p.x - p.dir * 40 : f[0], ty = M.wind === 1 ? 170 : f[1] + 20; c.x = mix(c.x, tx, k); c.y = mix(c.y, ty, k); c.a = mix(c.a, M.wind === 2 ? p.dir * 1.3 : -p.dir * .5, .3); M.tip.x = c.x; M.tip.y = c.y; }
      const dx = M.tip.x - sx, dy = M.tip.y - sy, D = hyp(dx, dy) || 1, g = clamp(D - L, 76 * z, 190 * mix(z, 1, .3)); nx = sx + dx / D * g; ny = sy + dy / D * g + 8; kn = 1; if (p.laugh) { fx = p.x + p.dir * 42; fy = p.y - 62 + Math.sin(Loop.tick * .62) * 12; } else if (M.trick && M.trick.k === 'bos') { fx = mix(far.x, M.trick.x - p.dir * 6, .5); fy = mix(far.y, M.trick.y + 30, .5); kf = 1; } else if (M.trick && M.trick.t > M.trick.safe) { fx = p.x + p.dir * 80; fy = p.y - 40; } else { fx = p.x + p.dir * (96 + Math.sin(t * 2.2) * 16) * z; fy = p.y - (96 + Math.cos(t * 2.2) * 20) * z; }
    } else if (p.laugh && !G && !p.fly) { nx = p.x + p.dir * 50; ny = p.y - 56 + Math.sin(Loop.tick * .62) * 12; }
    if (p.squash > .2 || (p.star && !cust)) { const h = p.head(); nx = p === M.se && !r.duel ? nx : h.x - 90; fx = h.x + p.dir * 92; fy = h.y - 20; } near.x += (nx - near.x) * kn; near.y += (ny - near.y) * kn; far.x += (fx - far.x) * kf; far.y += (fy - far.y) * kf;
    if (r.mini && p === M.se) { p.ly = CART - 532; p.lx = p.dir * (150 + Math.sin(M.t * .055 * (M.ph === 'oyna' ? 1 : 0)) * 58); if (M.ph === 'oyna') p.oy -= Math.abs(Math.sin(M.t * .3)) * 5; }
  }
}
function aimAt(p, G) { const q = M.trick; if (G.fx !== undefined) return [G.fx, G.fy]; const [x, y] = coneAt(nearestCone()); if (q && q.t <= q.safe) { G.fx = q.x; G.fy = q.y; return [q.x, q.y]; } return [x, y]; }
function reachPose(p, G) {
  const r = M.rule, x0 = p.x0 + p.dir * REST[0], y0 = REST[1], [tx, ty] = G.kind < 3 ? aimAt(p, G) : [G.lx || p.h[0].x, G.ly || p.h[0].y], lim = REACH * (r.reach || 1) + 14, sx = U(SHX), D = hyp(tx - sx, ty - SHY), m = D > lim ? lim / D : 1, ax = sx + (tx - sx) * m, ay = SHY + (ty - SHY) * m + 10; let e = 0;
  if (G.kind < 2) { e = ease(Math.min(1, G.t / G.T)); if (r.twin && G.t > G.T) e = 1; } else if (G.kind === 2) { const k = G.t, top = ease(Math.min(12, k) / G.T); e = k <= 12 ? top : top * (1 - ease((k - 12) / 11)); } else { G.b = (G.b || 0) + 1; e = G.b < 14 ? 1 : Math.max(0, 1 - (G.b - 14) / 26); }
  if (G.kind < 3) { G.lx = tx; G.ly = ty; } G.hx = mix(x0, ax, e); G.hy = mix(y0, ay, e) - Math.sin(Math.min(1, e) * PI) * 16; if (r.rubber && e > .1) G.hy += Math.sin(Loop.tick * .6) * 7; if (r.twin) { const e2 = G.kind < 2 ? ease(clamp((G.t - r.twin) / G.T, 0, 1)) : e; G.hx2 = mix(x0 - p.dir * 40, ax, e2); G.hy2 = mix(y0, ay + 16, e2); }
  if (G.kind < 4) { p.lx = p.dir * 52 * e; p.ta = p.dir * .2 * e; }
}
/* the frog tongue: goes straight for the place where the cone was when it started */
function tonguePose(p, G) { const [mx, my] = p.face('m'); if (G.kind < 2 && G.ax === undefined) { [G.ax, G.ay] = aimAt(p, G); } if (G.kind < 2) [G.ax, G.ay] = aimAt(p, G); let e = G.kind < 2 ? ease(Math.min(1, G.t / G.T)) : G.kind === 2 ? Math.max(0, ease(Math.min(12, G.t) / G.T) * (G.t < 12 ? 1 : 1 - (G.t - 12) / 11)) : (G.b = (G.b || 0) + 1, Math.max(0, 1 - Math.max(0, G.b - 16) / 14)); if (G.kind === 2 && G.ax === undefined) [G.ax, G.ay] = aimAt(p, G); p.tongue = [mx, my, mix(mx, G.ax, e), mix(my, G.ay, e), e]; p.lx = p.dir * 20 * e; p.ta = p.dir * .1 * e; p.vsq += e > .8 && G.kind < 3 ? .01 : 0; G.hx = p.x0 + p.dir * REST[0]; G.hy = REST[1]; if (G.kind === 3 && e > .9) { p.hva += Math.sin(Loop.tick * 1.3) * .03; } if (G.kind > 2 && e <= 0) p.tongue = null; }

/* ---------- computer player: sees what a person sees, late and with errors that shrink with the level ---------- */
const HAB = { fake: .5, open: .8, wait: 1, greed: .5, panic: .5, late: 0, eye: .6 };
robot = (team, was) => {
  if (!M || M.ph !== 'oyna') return 0; const L = M.idle ? .6 : Math.pow(M.level, .85), b = M.ai[team], h = { ...HAB, ...(M.habit || {}) }, p = M.men[team], c = M.cone; if (M.bots) { const v = M.bots(team, was, b); if (v !== undefined) return v; }
  if (M.rule.duel) { const D = M.duel; if (was) return 0; if (!D.item || p.lock) { b.it = null; return 0; } if (b.it !== D.item) { b.it = D.item; b.n = D.item === 'dondurma' ? mix(33, 15, L) + rnd(-3, 6) : Math.random() < mix(.3, .06, L) ? rnd(14, 30) : 999; } return --b.n <= 0 ? ((b.n = 999), 1) : 0; }
  if (team !== M.c) { // seller
    const G = M.cu.G; if (was || M.trick) return 0; if (G && b.G !== G && G.t > 0) { b.G = G; b.wait = Math.random() < L * h.eye * .75; b.at = Math.max(4, (b.wait ? rnd(17, 20) : mix(26, 15.3, L) + rnd(-3.5, 5)) + h.late * (1 - L * .6)); b.done = 0; if (Math.random() < L * .02 + .06 + .66 * Math.pow(1 - L, 3.4)) b.done = 1; }
    if (G && b.G === G && !b.done && G.t >= b.at) { b.done = 1; if (!(G.kind === 2 && b.wait)) return 1; } if (M.cat && M.cat.st === 2 && M.cat.vy < 0 && Math.abs(M.cat.x - c.x) < 90 && Math.random() < .04 + L * .16) return 1;
    return !G && Math.random() < mix(.011, .0016, L) * (.4 + h.panic * 1.6) ? 1 : 0;
  }
  if (b.hold > 0) { b.hold--; return 1; } if (was || p.G) return 0; if (M.rule.busy && M.rule.busy(M)) return 0; b.n = b.n === undefined ? rnd(30, 60) * h.wait : b.n - 1; const q = M.trick;
  if (q && b.q !== q) { b.q = q; b.go = Math.random() < mix(.2, .9, L) * h.open ? mix(29, q.safe, L) + mix(rnd(-20, 24), rnd(-5, 15), L) - grabTime() : 999; } if (q) { if (q.t >= b.go && b.go < 900) { b.go = 999; b.hold = 11; return 1; } return 0; }
  if (b.n > 0) return 0; const d = hyp(c.x - U(SHX), c.y - SHY), bad = (M.rule.touch && M.rule.touch(M)) || (M.rule.cones && nearestCone() !== 0) || (M.cat && M.cat.st > 0); if ((d > REACH * (M.rule.reach || 1) - 25 || bad) && Math.random() < .5 + L * .5) return 0;
  const fake = Math.random() < h.fake * (M.loose > 1 ? 1.25 : 1) && (b.f = (b.f || 0) + 1) < 4; if (!fake) b.f = 0; b.hold = fake ? (rnd(2, 5) | 0) : 11; b.n = fake ? rnd(24, 44) : mix(rnd(80, 170), rnd(30, 74), Math.sqrt(L)) * h.wait; return 1;
};

/* ---------- drawing ---------- */
/* cone and scoop from turned stamps, 1.5 degrees apart. (x, y) is the middle of the rim. a = turn of the cone, sa = extra lean of the scoop, z = size of the scoop */
function drawScoop(c, k, x, y, a, z) { if (z <= 0) return; if (z > 1.2) spin(c, BIG[k](), 'S' + k, a, z / 1.75, 86.5, 112, x, y, inTrick() ? 60 : 180, z / 1.75, true); else spin(c, SCOOP[k](), 's' + k, a, z, 49.5, 64, x, y, inTrick() ? 60 : 180, z, true); }
function drawCone(c, x, y, a, sa, z, k, q = 1) { spin(c, conePic(), 'c', a, q, 31, 14, x, y, inTrick() ? 60 : 180, q, true); drawScoop(c, k, x, y, a + sa, z); }
/* the stick keeps its shape: seen from further away it is smaller as a whole */
function drawStick(c, h, tip) { const dx = tip.x - h.x, dy = tip.y - h.y, k = Math.round(clamp((hyp(dx, dy) + 56) / 340, .3, 1.35) * 10) / 10; spin(c, stickPic(), 'q', Math.atan2(dy, dx), Math.max(k, .8), 318, 10, tip.x, tip.y, inTrick() ? 90 : 180, k, true); }
/* paints a picture that stands behind the counter: everything under the edge is cut off */
function behind(c, p, x, y) { const n = Math.min(p.height, Math.round((CART + 1 - y) * scale)); if (n > 0) c.drawImage(p, 0, 0, p.width, n, Math.round((x - p.w / 2) * scale) / scale, Math.round((CART + 1) * scale - n) / scale, p.width / scale, n / scale); }
const FULL = {}, fullPic = (k) => (FULL[k] ||= cache(() => stamp(99, 176, (c) => { c.drawImage(conePic(), 18, 50, 62.5, 125); c.drawImage(SCOOP[k](), 0, 0, 99, 89.5); })))();
function coneAll(c) {
  const k = M.cone, r = M.rule, z = (r.big || 1) * k.k, f = M.hot ? 'aci' : M.flav; if (k.on === 'yok') return; if (r.cones && k.on === 'sopa') { c.strokeStyle = '#aab1bd'; c.lineWidth = 8; c.beginPath(); for (let i = 0; i < 3; i++) { const [x, y] = coneAt(i); c.moveTo(k.x, k.y); c.lineTo(x, y); } c.stroke(); for (const i of [1, 2]) { const [x, y] = coneAt(i), g = GAG[FAKE2[i]][0](); blit(c, g, x - g.w / 2, y + 8 - g.h + Math.sin(Loop.tick * .15 + i * 2) * 3); spin(c, conePic(), 'c', 0, .84, 31, 14, x, y, 240, .84); } const [x, y] = coneAt(0); drawCone(c, x, y, k.a * .3, k.sa, .84, f, .84); return; }
  if (k.on === 'kedi') return; drawCone(c, k.x, k.y, k.a, k.sa, z, f);
}
function draw(c) {
  if (!M) return; spunNew = 0; if (shake > .4) { const t = c.getTransform(); c.setTransform(t.a, 0, 0, t.d, Math.round(t.e), Math.round(t.f)); } // whole pixels keep the shaking cheap
  const r = M.rule, k = M.cone, s = M.se, u = M.cu, q = M.trick, back = q && q.k === 'arka' && q.t > 4 && q.t < q.safe - 5, stickOn = !r.duel;
  if (back) { drawStick(c, s.h[0], M.tip, s.z); coneAll(c); }
  // the cart is part of the backdrop, people stand in front of it, children and cats behind it
  const D = M.duel, shaky = D && !D.item && M.ph === 'oyna' && D.wait - D.t < 16; for (const p of M.peek) if (p.y > -40) behind(c, p.pic(), p.x, CART + 24 - p.y - p.pic().h / 2); if (D && D.item) drawItem(c, D); if (shaky) for (const i of [0, 1]) blit(c, lidPic(), LID[i], LIDY - Math.abs(Math.sin(D.t * .9 + i)) * 9);
  if (M.cat && M.cat.st < 2) drawCat(c, M.cat); if (r.mini) { u.body(c); s.body(c); } else for (const p of M.men) p.body(c);
  if (M.cat && M.cat.st > 1) drawCat(c, M.cat); const ready = M.ph === 'oyna' && k.on === 'sopa' && !r.duel; if (ready && !inTrick()) { const [x, y] = coneAt(0), near = hyp(x - U(SHX), y - SHY) < REACH * (r.reach || 1); if (q && !(r.touch && r.touch(M))) { c.strokeStyle = '#7be495'; c.lineWidth = 8; c.beginPath(); c.arc(x, y - 6, 78 + Math.sin(Loop.tick * .5) * 5, 0, TAU); c.stroke(); } else if (near && !M.hot) blit(c, glowPic(), x - 75, y - 92); }
  if (k.trail.length > 3) { // one tapered white swoosh
    const t = k.trail, n = t.length, L = []; c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); for (let i = 0; i < n; i += 2) { const j = Math.min(i + 2, n - 2), q = Math.max(0, j - 2), dx = t[j] - t[q], dy = t[j + 1] - t[q + 1], d = hyp(dx, dy) || 1, w = 2 + i * 1.5; c.lineTo(t[i] - dy / d * w, t[i + 1] + dx / d * w); L.push(t[i] + dy / d * w, t[i + 1] - dx / d * w); } for (let i = L.length; i; i -= 2) c.lineTo(L[i - 2], L[i - 1]); c.fill(); }
  if (stickOn && !back) { drawStick(c, s.h[0], M.bonk ? { x: u.head().x + s.dir * -20, y: u.head().y - 90 } : M.tip, s.z); if (!M.bonk || k.on !== 'sopa') coneAll(c); else drawCone(c, k.x, k.y, k.a, k.sa, k.k * (r.big || 1), M.flav); } else if (!stickOn) coneAll(c);
  if (q && q.k === 'bos' && q.t < q.safe) drawCone(c, s.h[1].x + s.dir * 6, s.h[1].y - 40, .1, 0, 0, M.flav); if (r.tongue && u.tongue && u.G) { const [x0, y0, x1, y1] = u.tongue; c.lineCap = 'round'; for (const [w, col] of [[36, '#8f1c38'], [28, '#ff6f8d'], [8, '#ff9db1']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 24, x1, y1); c.stroke(); } c.fillStyle = '#ff6f8d'; c.beginPath(); c.arc(x1, y1, 17, 0, TAU); c.fill(); c.fillStyle = '#ffb3c2'; c.beginPath(); c.arc(x1 - 5, y1 - 6, 5, 0, TAU); c.fill(); c.lineCap = 'butt'; }
  if (r.twin && u.G) u.arm(c, 1); for (const p of M.men) if (!p.fly || p.y < 800) { if (p.empty) { p.empty--; drawCone(c, p.h[0].x + p.dir * 8, p.h[0].y - 44, .12 * p.dir, 0, 0, M.flav); } p.arm(c, 0); } if (M.bee) drawBee(c, M.bee); if (M.flying) drawScoop(c, M.flav, M.flying.x, M.flying.y + 20, M.flying.a, r.big || 1); for (const f of M.drops) drawScoop(c, f.k, f.x, f.y, .3, f.z || 1);
  if (r.dark && M.ph !== 'son') dark(c); if (!M.idle) drawSign(c); fxAll(c); if (M.idle) return; Bar.draw(NUL, M.teams, M.sc); blit(c, Bar.p, 290, 2); if (!r.duel) meters(c); hints(c); if (Banner.t < 101) Banner.draw(c, 122);
}
const NUL = { drawImage() {} }, LID = [W / 2 - 202, W / 2 + 68], LIDY = CART - 56;
/* particles from the engine, but the words land on whole pixels: cheaper */
function fxAll(c) { const ws = WORDS.splice(0); drawFx(c); for (const w of ws) { WORDS.push(w); const k = w.t < 7 ? .5 + w.t / 10 + (w.t < 5 ? .15 : 0) : 1, i = w.img, y = w.y - w.t * .35; if (w.t > w.m - 10) c.globalAlpha = (w.m - w.t) / 10; if (k === 1) blit(c, i, w.x - i.w / 2, y - i.h / 2); else c.drawImage(i, w.x - i.w * k / 2, y - i.h * k / 2, i.w * k, i.h * k); c.globalAlpha = 1; } }
function drawItem(c, D) {
  const e = D.up * (2 - D.up), j = Math.sin(D.t * .4) * 3; if (D.item === 'dondurma') { const p = fullPic(M.flav); blit(c, glowPic(), DX - 75, CART - 152 * e); behind(c, p, DX, CART + 6 - 138 * e + j); return; }
  const p = GAG[D.item][0](), hh = Math.min(p.h, 128); behind(c, p, DX, CART + 4 - hh * e + j);
}
function drawCat(c, k) {
  const d = M.cone.x > k.x ? 1 : -1; if (k.st === 2) { const p = (k.vx < 0 ? catL : catR)(); spin(c, p, 'k' + (k.vx < 0), clamp(k.vy * .035, -.5, .45) * (k.vx < 0 ? -1 : 1), 1, 92, 56, k.x, CART - 60 + k.y, 72); if (k.got) drawCone(c, k.x + (k.vx < 0 ? -1 : 1) * 70, CART - 88 + k.y, .3 * d, 0, 1, M.flav); return; }
  const h = k.got ? 118 : k.st === 1 ? 62 + Math.sin(k.t * .9) * 5 : Math.min(104, 20 + k.t * 6) + Math.sin(Loop.tick * .1) * 4; behind(c, catUp(), k.x, CART - h); if (k.got) { const z = Math.max(0, 1 - k.t++ / 90); drawCone(c, k.x + 44, CART - 70, .3, 0, z, M.flav); }
}
function drawBee(c, b) { blit(c, (b.x < M.cone.x ? beeR : beeL)(), b.x - 46, b.y - 46 + (Loop.tick & 2)); if (b.on === 1) { c.strokeStyle = '#ff4b3a'; c.lineWidth = 6; c.beginPath(); c.arc(M.cone.x, M.cone.y - 10, 76, 0, TAU); c.stroke(); } }
/* only the cone is lit: solid black around it is quicker to paint than see-through black. Eyes shine in the dark */
function dark(c) {
  const x = Math.round(clamp(M.cone.x, 0, W) * scale) / scale, y = Math.round(clamp(M.cone.y - 10, 40, H) * scale) / scale, e = eyeHole(), n = Math.round(168 * scale) / scale; c.fillStyle = '#060308'; c.fillRect(-30, -30, W + 60, y - n + 30); c.fillRect(-30, y + n, W + 60, H); c.fillRect(-30, y - n, x - n + 30, 2 * n); c.fillRect(x + n, y - n, W, 2 * n); const o = Math.round(170 * scale) - Math.round(168 * scale), q = 2 * Math.round(168 * scale); c.drawImage(e, o, o, q, q, x - n, y - n, 2 * n, 2 * n);
  for (const p of M.men) for (const j of [0, 2]) { const [ex, ey] = p.spot(p.f.e[j], p.f.e[j + 1]), g = p.G ? 1.3 : 1, b = (Loop.tick + p.blink) % 150 < 6 ? .1 : 1; if (hyp(ex - x, ey - y) < 100) continue; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 15 * g, 18 * g * b, 0, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(ex + clamp((x - ex) * .02, -6, 6), ey + clamp((y - ey) * .03, -5, 5), 7, 0, TAU); c.fill(); }
}
/* hearts = patience of the customer, small scoops over the seller = what still can fall on them */
const MET = [{}, {}]; function metPic(k, key, w, paint) { const m = MET[k]; key += '/' + sizeNo; if (m.key !== key) { m.key = key; m.p = stamp(w, 40, paint); } return m.p; }
function meters(c) {
  if (M.ph === 'gir') return; const n = M.maxH, m = M.maxL, f = Math.ceil(M.hearts * 14) / 14, low = M.hearts < 1 && Loop.tick % 20 < 10 ? 3 : 0;
  const a = metPic(0, f + '/' + n, n * 42, (b) => { for (let i = 0; i < n; i++) { const v = clamp(f - (n - 1 - i), 0, 1), r = heartPic[1](), h = Math.round(r.height * v); if (v < 1) b.drawImage(heartPic[0](), i * 42 + 2, 0, 38, 36); if (h > 0) b.drawImage(r, 0, r.height - h, r.width, h, i * 42 + 2, 36 * (1 - v), 38, 36 * v); } }); blit(c, a, M.cu.x0 - n * 21, 22 + low);
  if (M.loose < m) { const l = M.loose, p = metPic(1, l + '/' + m + M.flav, (m - l) * 38, (b) => { for (let i = 0; i < m - l; i++) b.drawImage(SCOOP[M.flav](), i * 38, 0, 38, 34.4); }); blit(c, p, M.se.x0 - m * 19 + l * 38, 24 + (l === m - 1 && Loop.tick % 16 < 8 ? 4 : 0)); }
}
/* role for a moment in every round, the keys only in the first two rounds */
const PILLS = {}, pill = (s, z, col) => (PILLS[s + z] ||= cache(() => { const t = textStamp(s, z, col, null), h = Math.round(z * 1.5), w = t.w + 8; return stamp(w, h, (b) => { b.fillStyle = 'rgba(20,8,6,.84)'; b.beginPath(); b.roundRect(0, 0, w, h, h * .4); b.fill(); b.drawImage(t, 4, h / 2 - z * .93, t.w, t.h); }); }))();
function hints(c) {
  if (M.rule.duel || M.ph === 'son') return; const t = M.ph === 'gir' ? M.t : M.t + GIR, long = M.round < 3 && M.humans > 0; if (t > (long ? 440 : 90)) return;
  for (const p of M.men) { const seller = p === M.se; if (t < 90) { const a = pill(seller ? 'SATICI' : 'MÜŞTERİ', 32, seller ? '#ffd23e' : '#fff'), e = Math.min(1, t / 8), z = e < 1 ? 1.4 - e * .4 : 1; if (t > 78) c.globalAlpha = (90 - t) / 12; if (z === 1) blit(c, a, p.x0 - a.w / 2, 398); else c.drawImage(a, p.x0 - a.w * z / 2, 422 - a.h * z / 2, a.w * z, a.h * z); c.globalAlpha = 1; }
    if (long && p.k < M.humans) { const w = M.humans === 1 ? 'Boşluk' : p.k ? '↑' : 'W', l = seller ? [w + ' bas: kaçır', 'Boşa basma: düşer'] : [w + ' basılı tut: kap', 'Kısa dokun: kandır']; l.forEach((s, i) => { const b = pill(s, 22, i ? '#ffe9c8' : '#fff'); blit(c, b, p.x0 - b.w / 2, 460 + i * 37); }); } }
}
Loop.step = step; Loop.draw = draw;

/* ---------- menu data ---------- */
const R = (kim, kit, level, note, habit) => ({ kim: [kim], kit, level, note, habit });
function boot() {
  fit(); background((c) => { if (has('a-sahil')) c.drawImage(IMG['a-sahil'], 0, 0, W, H); c.drawImage(cartPic(), W / 2 - 210, CART, 420, 221.5); for (const x of LID) c.drawImage(lidPic(), x, LIDY, 134, 62); });
  const kadro = V.kadro; V.kadro = () => kadro().replace('Takımları seç', 'Oyuncuları seç').replace('Takımını seç', 'Oyuncunu seç').replace('Zıplama', 'Uzanma').replace('>Hız<', '>El hızı<').replace('>Güç<', '>Sabır<');
  Menu({
    id: 'dondurma', title: 'Dondurma Şakası', logo: 'Dondurma<em>Şakası</em>', team: 1, balls: FLAV, ballsName: 'Dondurmalar', icon: (k) => iconOf(SCOOP[k]()), extra: [{ name: 'Satıcı şapkaları', list: HATS, icon: (k) => iconOf(HATP[k]()) }], act: {},
    keys: '<b>W</b> veya <b>Boşluk</b> Turuncu &nbsp; <b>↑</b> veya <b>Enter</b> Turkuaz<br>Müşteri: basılı tut, kap. Kısa dokun, kandır. Satıcı: bas, kaçır.',
    daily: [['kap', 8, '8 külah kap'], ['kacir', 10, '10 kez külahı kaçır'], ['sonan', 4, '4 kez son anda kaçır'], ['kandir', 4, '4 kez kandırıp kap'], ['slap', 5, '5 surata dondurma yapıştır'], ['sallat', 2, '2 kez dondurmayı kafasına düşür']],
    stats: [['kap', 'Kaptığın'], ['kacir', 'Kaçırdığın'], ['sonan', 'Son anda'], ['kandir', 'Kandırma'], ['slap', 'Surata dondurma'], ['duello', 'Kim kapar']],
    rivals: [R('tosun', 'kirmizi', .05, 'Uykulu', { late: 5, fake: .1 }), R('panik', 'mavi', .15, 'Boşuna sallar', { panic: 2.2, fake: .2 }), R('limon', 'yesil', .26, 'Hemen atlar', { wait: .45, fake: .1 }), R('koca', 'mor', .36, 'Hiç kandırmaz', { fake: 0, late: 2 }), R('kirpi', 'pembe', .45, 'Kolay kanar', { eye: 0, panic: 1.2 }), R('bilgin', 'mavi', .54, 'Hep açığı bekler', { open: 1.3, fake: .75, wait: 1.4 }), R('tarik', 'yesil', .62, 'Eli çabuk', { wait: .6 }), R('kaleci', 'kirmizi', .7, 'Geç kaçırır', { late: 3, eye: 1 }), R('portakal', 'siyah', .78, 'İki kez kandırır', { fake: .85 }), R('pilot', 'kirmizi', .85, 'Hiç durmaz', { wait: .5, fake: .6 }), R('yilan', 'turkuaz', .93, 'Sinsi', { fake: .7, eye: 1, open: 1.2 }), R('tahta', 'altin', 1, 'Son patron', { fake: .55, eye: .9, open: 1.2, panic: 0 })],
    idle() { const k = Object.keys(KISI).sort(() => Math.random() - .5); humans = 0; Ses.music('menu'); load(k.slice(0, 2).map((n) => 'o-' + n).concat('f-turuncu', 'f-turkuaz')).then(() => { if (screenNow !== 'oyun') { newMatch({ humans: 0, level: .6, teams: [{ kim: [k[0]], kit: 'turuncu', ad: '' }, { kim: [k[1]], kit: 'turkuaz', ad: '' }] }, true); humans = 0; } }); },
    start(o) { humans = DEMO ? 0 : o.humans; o.rule0 = o.rule; if (o.mode === 'turnuva') o.habit = Def.rivals[next.i].habit; newMatch(o, false); }
  });
}
load(['a-sahil', 'kulah-bos', 'sopa', 'dondurma-lekesi', 'leke-acik', 'tezgah', 'kapak-bakir', 'kedi', 'ari', 'balik', 'ordek', 'osuruk-yastigi', 'peruk', 'sapka-fes', 'sapka-turkuaz', 'sapka-altin', 'sapka-hasir', ...Object.keys(SCOOP).map((k) => 'top-' + k)]).then(boot);
