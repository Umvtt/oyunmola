/* Pictures of Martı Baskını. Everything is a finished picture from resim/, painted once at the size it is shown. */
const PICS = ['a-vapur', 'marti-govde', 'marti-kanat', 'marti-kafa-acik', 'marti-kafa-kapali', 'fular', 'simit', 'simit-altin', 'cay', 'sapka', 'peruk', 'peruk-sari', 'peruk-pembe', 'telefon', 'balik', 'balik-dev', 'yastik', 'terlik', 'nine', 'nine-el', 'kopek', 'yuva', 'yuva-ip', 'leke', 'fes', 'kulah', 'ordek'];
const poly = (c, p, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const oval = (c, x, y, rx, ry, col, a = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
/* a picture in another colour: light and shadow stay. k is how strong */
function dye(c, w, h, paint, col, k = 1, lift = 0) { paint(c); if (lift) { c.globalCompositeOperation = 'screen'; c.globalAlpha = lift; paint(c); } c.globalCompositeOperation = 'multiply'; c.globalAlpha = k; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; paint(c); c.globalCompositeOperation = 'source-over'; }
const flipped = (p) => stamp(p.w, p.h, (c) => { c.setTransform(-1, 0, 0, 1, p.width, 0); c.drawImage(p, 0, 0); });

/* ---------- things to steal. up is the step in the tower, top: sits on a head, say: what the owner shouts, wear: how much bigger it is on a head ---------- */
const thing = (name, w, up, o = {}) => { const h = Math.round(w * o.r), p = pic(name, w, h); return { w, h, up, p, left: cache(() => flipped(p())), say: '', ...o }; };
const WIG = { r: .7, up: 36, top: 1, say: 'PERUĞUM!', wear: 1.52, dx: 14, dy: -20 };
const KIND = {
  simit: thing('simit', 50, 24, { r: 1, say: 'SİMİDİM!' }), cay: thing('cay', 52, 34, { r: .86, say: 'ÇAYIM!' }), sapka: thing('sapka', 84, 24, { r: .464, top: 1, say: 'ŞAPKAM!', wear: 1.5, dx: 0, dy: 3 }), telefon: thing('telefon', 34, 34, { r: 1.573, say: 'TELEFONUM!' }), balik: thing('balik', 66, 30, { r: .678, say: 'BALIĞIM!' }),
  yastik: thing('yastik', 66, 26, { r: .56, say: 'YASTIĞIM!' }), terlik: thing('terlik', 60, 20, { r: .443, say: 'TERLİĞİM!' }), altin: thing('simit-altin', 60, 30, { r: 1, extra: 50, say: 'ALTIN SİMİT!' }), dev: thing('balik-dev', 84, 30, { r: .678 }),
  peruk: thing('peruk', 98, 36, WIG), peruk2: thing('peruk-pembe', 98, 36, WIG), peruk3: thing('peruk-sari', 98, 36, WIG)
};
const isWig = (k) => k.startsWith('peruk'), WIGS = ['peruk', 'peruk2', 'peruk3'];

/* ---------- seagulls. The wings and the scarf always have the colour of the side, the look changes the feathers and what is on the head ----------
   hat: picture, width, height, x and y of its middle from the neck joint, turn */
const LOOK = {
  klasik: { ad: 'Martı', price: 0 },
  tatil: { ad: 'Tatilci', price: 40, hat: ['sapka', 66, 31, 1, -34, -.12] },
  fes: { ad: 'Fesli', price: 60, hat: ['fes', 38, 29, 1, -36, -.14] },
  guvercin: { ad: 'Güvercin', price: 80, m: '#8f9dc4', s: .94, tr: .006, pow: -.3, hat: ['ordek', 38, 36, 2, -40, -.05] },
  kulah: { ad: 'Külah Kafa', price: 100, hat: ['kulah', 29, 58, -3, -47, -.18] },
  civciv: { ad: 'Civciv', price: 120, m: '#ffdf52', s: .9, cr: .15, tr: .01, pow: -.7 },
  suslu: { ad: 'Süslü', price: 140, hat: ['peruk-pembe', 74, 52, 8, -25, 0] },
  insan: { ad: 'Yarı İnsan', price: 180, head: 1 },
  altin: { ad: 'Altın', price: 250, m: '#ffc93c', hat: ['simit-altin', 36, 36, 1, -33, 0] },
  karga: { m: '#3b3650', dark: 1 }
};
/* joints in stage units, x right, the middle of the body is 0,0 */
const Q = .45, NECK = [38, -17.5], SHO = [3.5, -14.5], BODY = [259 * Q, 141 * Q, 58, 31.5], WING = [128 * Q, 207 * Q, 85.2 * Q, 195 * Q], SHUT = [137 * Q, 79 * Q, 39.1 * Q, 55.6 * Q], OPEN = [132 * Q, 92 * Q, 37.9 * Q, 46.6 * Q], HEADW = 128, HEADH = 116, HX = 46, HY = 84;
const gullPics = {};
function gullPic(look, kim, col) {
  const key = look + (LOOK[look].head ? kim : '') + col, L = LOOK[look]; if (gullPics[key]) return gullPics[key];
  const raw = (name, b) => (c) => c.drawImage(IMG[name], 0, 0, b[0], b[1]), part = (name, b, m, k, lift) => cache(() => stamp(b[0], b[1], (c) => (m ? dye(c, b[0], b[1], raw(name, b), m, k, lift) : raw(name, b)(c))));
  const wing = col ? part('marti-kanat', WING, col, .9, .85) : part('marti-kanat', WING, L.m, 1, 0), far = cache(() => stamp(WING[0], WING[1], (c) => { c.drawImage(wing(), 0, 0, WING[0], WING[1]); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(40,14,30,.42)'; c.fillRect(0, 0, WING[0], WING[1]); }));
  const head = (name, b, open) => cache(() => stamp(HEADW, HEADH, (c) => { const at = (f) => { c.save(); c.translate(HX - b[2], HY - b[3]); f(); c.restore(); };
    if (L.head) { const s = KISI[kim], q = 62 / s.h, i = IMG['o-' + kim]; if (i && i.width) c.drawImage(i, 0, 0, Math.round(s.w * 2), s.h * 2, HX + 1 - s.w * q / 2, HY - 46, s.w * q, s.h * q); c.save(); c.translate(4, open ? -2 : 4); at(() => { c.beginPath(); c.rect(b[0] * (open ? .43 : .54), 0, b[0], b[1]); c.clip(); raw(name, b)(c); }); c.restore(); return; }
    at(() => c.drawImage(part(name, b, L.m, 1, L.dark ? 0 : .3)(), 0, 0, b[0], b[1])); const h = L.hat; if (h) { c.save(); c.translate(HX + h[3], HY + h[4]); c.rotate(h[5]); c.drawImage(IMG[h[0]], -h[1] / 2, -h[2] / 2, h[1], h[2]); c.restore(); } }));
  return (gullPics[key] = { wing, far, body: part('marti-govde', BODY, L.m, 1, L.dark ? 0 : .3), open: head('marti-kafa-acik', OPEN, 1), shut: head('marti-kafa-kapali', SHUT, 0), scarf: col ? cache(() => stamp(34, 30, (c) => dye(c, 34, 30, (q) => q.drawImage(IMG.fular, 0, 0, 34, 29.5), col))) : null });
}

/* ---------- people: the bald head under the wig. Brow line and dome are in pixels of the head picture ---------- */
const BALD = { samet: [[14, 60, 32, 26, 56, 10, 96, 22], 62, 42, 45, 52, '#cf9f7c'], kaan: [[18, 62, 34, 29, 64, 23, 98, 44], 57, 46, 41, 46, '#b8745a'], tosun: [[8, 70, 24, 58, 38, 48, 106, 49], 63, 54, 44, 50, '#e9ab88'], panik: [[8, 76, 22, 51, 54, 37, 106, 49], 59, 52, 45, 50, '#e6a985'], koca: [[8, 80, 36, 52, 56, 49, 84, 63, 126, 77], 66, 60, 51, 54, '#dd9b77'], kaleci: [[8, 84, 36, 49, 54, 46, 76, 60, 112, 66], 60, 56, 43, 54, '#e3a27a'], kirpi: [[20, 98, 38, 57, 60, 49, 82, 44, 118, 59], 70, 62, 46, 56, '#e5a78d'] };
const SKIN = ['samet', 'kaan', 'tosun', 'panik', 'koca', 'kaleci', 'kirpi'], TOPROOM = 14;
const baldPics = {};
/* head picture with the hair gone, TOPROOM units of room above */
function baldPic(kim, q) {
  const key = kim + q; return (baldPics[key] ||= cache(() => { const s = KISI[kim], i = IMG['o-' + kim], b = BALD[kim]; return stamp(s.w * q, (s.h + TOPROOM) * q, (a) => { a.scale(q / 2, q / 2); a.translate(0, TOPROOM * 2); if (!i || !i.width) return; const w = Math.round(s.w * 2), h = s.h * 2; a.drawImage(i, 0, 0, w, h, 0, 0, w, h); if (!b) return; const [p, x, y, rx, ry, col] = b; a.globalCompositeOperation = 'destination-out'; for (let e = 0; e < 5; e++) { a.globalAlpha = e ? .4 : 1; const d = e ? 5 - e : 5; a.beginPath(); a.moveTo(-9, -40); a.lineTo(-9, p[1] - d); for (let k = 0; k < p.length; k += 2) a.lineTo(p[k], p[k + 1] - d); a.lineTo(w + 9, p[p.length - 1] - d); a.lineTo(w + 9, -40); a.fill(); } a.globalAlpha = 1; a.globalCompositeOperation = 'destination-over'; const g = a.createRadialGradient(x + 12, y - ry * .55, 3, x, y, rx * 1.15); g.addColorStop(0, '#fff6ea'); g.addColorStop(.12, '#ffe2cb'); g.addColorStop(.3, col); g.addColorStop(.75, col); g.addColorStop(1, '#8a4a2c'); a.fillStyle = g; a.beginPath(); a.ellipse(x, y, rx, ry, 0, 0, TAU); a.fill(); }); }))();
}
const messPic = pic('leke', 92, 97), dropPic = pic('leke', 34, 36), NINEW = 188, NINEH = 196, ninePic = pic('nine', NINEW, NINEH, null, 1), nineFree = cache(() => stamp(NINEW, NINEH, (c) => { const k = NINEW / 384; c.drawImage(IMG.nine, 0, 0, NINEW, NINEH); c.clearRect(0, 0, 140 * k, 170 * k); c.drawImage(IMG['nine-el'], 0, 0, 140 * k, 170 * k); })), dogPic = pic('kopek', 96, 147, null, 1);

/* ---------- the deck: backdrop, and on each side a mast with a nest in the colour of its owner ---------- */
const NESTX = 76, NESTY = 206, NESTW = 148, NESTH = NESTW * 263 / 380, NESTUP = 38;
function mast(c, x, col) { const i = IMG['a-vapur'], w = 19, y0 = NESTY + 30, y1 = 436; c.save(); c.drawImage(i, 95, 492, 20, 36, x - w / 2, y0, w, y1 - y0); c.globalCompositeOperation = 'multiply'; c.fillStyle = col; for (let y = y0 + 24, n = 0; y < y1 - 10; y += 27, n++) if (n % 2 === 0) c.fillRect(x - w / 2 + 1, y, w - 2, 27); c.restore(); c.drawImage(i, 88, 638, 36, 14, x - w * .8, y1 - 7, w * 1.6, 11); }
function scenery(cols) { background((c) => { c.drawImage(IMG['a-vapur'], 0, 0, W, H); if (cols) cols.forEach((k, p) => mast(c, p ? W - NESTX : NESTX, k)); }); }
const nestPics = {}, nestPic = (col) => (nestPics[col] ||= cache(() => stamp(NESTW, NESTH, (c) => { c.drawImage(IMG.yuva, 0, 0, NESTW, NESTH); c.drawImage(stamp(NESTW, NESTH, (b) => dye(b, NESTW, NESTH, (q) => q.drawImage(IMG['yuva-ip'], 0, 0, NESTW, NESTH), col)), 0, 0, NESTW, NESTH); })))();
/* only the front wall of the nest, so that a head can sit inside */
const frontPics = {}, nestFront = (col) => (frontPics[col] ||= cache(() => stamp(NESTW, NESTH, (c) => { c.drawImage(nestPic(col), 0, 0, NESTW, NESTH); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(-5, -5); c.lineTo(-5, NESTH * .3); c.lineTo(NESTW * .14, NESTH * .38); c.quadraticCurveTo(NESTW * .5, NESTH * .66, NESTW * .9, NESTH * .34); c.lineTo(NESTW + 5, NESTH * .3); c.lineTo(NESTW + 5, -5); c.fill(); })))();
