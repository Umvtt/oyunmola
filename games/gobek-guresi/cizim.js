/* Pictures of Göbek Güreşi. Everything still is painted once; each frame only puts pictures together. */
const PV = { x: 480, y: 410 }, L0 = 335, SY = 508, R0 = 66, LEGH = 27;
/* where the eyes and the mouth are on each head: x1 y1 r1 x2 y2 r2 mouthX mouthY, as a part of the width and height (r of the width) */
const YUZ = { samet: [.46, .3, .12, .77, .28, .09, .68, .7], kaan: [.5, .36, .1, .74, .32, .08, .68, .62], tosun: [.48, .55, .11, .83, .55, .09, .73, .78], panik: [.33, .56, .11, .71, .47, .11, .64, .82], koca: [.46, .51, .1, .71, .63, .08, .53, .79], kaleci: [.47, .47, .09, .74, .56, .08, .5, .82], tarik: [.64, .54, .08, .82, .65, .055, .67, .8], kirpi: [.48, .62, .1, .78, .53, .085, .73, .82], cem: [.23, .58, .095, .55, .65, .1, .35, .84], elif: [.6, .57, .07, .79, .71, .055, .61, .84], pilot: [.42, .66, .1, .72, .74, .08, .5, .9], bilgin: [.36, .61, .11, .68, .69, .1, .46, .88], portakal: [.53, .47, .11, .85, .36, .09, .75, .64], limon: [.5, .4, .085, .8, .53, .07, .61, .6], yilan: [.42, .26, .14, .84, .27, .06, .58, .76], tahta: [.27, .38, .13, .74, .38, .12, .5, .77] };

/* ---------- pictures ---------- */
const own = (name, w, h, at) => pic(name, w, h, null, at);
/* the same picture in another colour: col over it (keeps light and dark), k = darker below 1, lit = how much white is added */
const dye = (c, w, h, col, k = 1, lit = 0) => { c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = col; c.fillRect(0, 0, w, h); if (k < 1) { const g = Math.round(k * 255); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(0, 0, w, h); } if (lit) { c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,255,255,${lit})`; c.fillRect(0, 0, w, h); } c.restore(); };
const masked = (c, i, x, y, w, h) => { c.globalCompositeOperation = 'destination-in'; c.drawImage(i, x, y, w, h); c.globalCompositeOperation = 'source-over'; };
const P = {
  baklava: own('baklava', 58, 46), koyun: own('koyun', 152, 114), karpuz: own('karpuz', 54, 54), fes: own('fes', 92, 71), sicrama: own('serbet-sicrama', 260, 162, 1),
  goz: cache(() => stamp(44, 44, (c) => { const g = c.createRadialGradient(17, 15, 3, 22, 22, 21); g.addColorStop(0, '#fff'); g.addColorStop(.75, '#f3f1ee'); g.addColorStop(1, '#b9b0aa'); c.fillStyle = g; c.beginPath(); c.arc(22, 22, 20, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,20,5,.7)'; c.lineWidth = 1.6; c.stroke(); c.strokeStyle = 'rgba(230,60,40,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(4, 17); c.lineTo(11, 19); c.lineTo(13, 16); c.moveTo(6, 30); c.lineTo(12, 27); c.moveTo(39, 28); c.lineTo(33, 27); c.stroke(); c.fillStyle = '#180b05'; c.beginPath(); c.arc(24, 22, 5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(22.5, 20, 1.7, 0, TAU); c.fill(); })),
  donuk: cache(() => stamp(44, 44, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(22, 22, 19, 0, TAU); c.fill(); c.strokeStyle = '#3a1a0a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let t = 0; t < 17; t += .3) c.lineTo(22 + Math.cos(t) * t * .95, 22 + Math.sin(t) * t * .95); c.stroke(); })),
  dil: cache(() => stamp(22, 34, (c) => { gBox(c, 2, 0, 18, 32, 9, '#f0607a'); c.strokeStyle = 'rgba(140,20,50,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(11, 2); c.lineTo(11, 22); c.stroke(); })),
  sis: cache(() => stamp(34, 32, (c) => { gBall(c, 17, 17, 14, '#f0706a', 14); c.save(); c.translate(17, 13); c.rotate(.6); c.fillStyle = '#f6dfb8'; c.beginPath(); c.roundRect(-13, -4, 26, 8, 3); c.fill(); c.rotate(PI / 2); c.beginPath(); c.roundRect(-13, -4, 26, 8, 3); c.fill(); c.restore(); })),
  serbet: cache(() => stamp(76, 40, (c) => { const g = c.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, '#ffd76a'); g.addColorStop(1, '#d98208'); c.fillStyle = g; c.beginPath(); c.moveTo(4, 14); c.quadraticCurveTo(38, -10, 72, 14); c.lineTo(72, 24); c.quadraticCurveTo(68, 34, 63, 23); c.quadraticCurveTo(56, 20, 52, 32); c.quadraticCurveTo(46, 44, 42, 26); c.quadraticCurveTo(34, 18, 29, 28); c.quadraticCurveTo(24, 38, 19, 24); c.quadraticCurveTo(12, 22, 8, 30); c.quadraticCurveTo(3, 28, 4, 14); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(26, 9, 10, 3, -.3, 0, TAU); c.fill(); })),
  ter: cache(() => stamp(12, 18, (c) => { c.fillStyle = '#a6e4ff'; c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(13, 11, 6, 17); c.quadraticCurveTo(-1, 11, 6, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(4.5, 11, 1.6, 0, TAU); c.fill(); })),
  ip: cache(() => stamp(60, 14, (c) => { c.fillStyle = '#7a4a1c'; c.fillRect(0, 1, 60, 12); for (let x = -6; x < 60; x += 10) { c.fillStyle = '#e2b06a'; c.beginPath(); c.moveTo(x, 13); c.quadraticCurveTo(x + 4, 1, x + 13, 1); c.lineTo(x + 9, 13); c.fill(); } }))
};
/* ---------- trays: one picture in several metals. 777 x 87, feet stand on the line TF below its top ---------- */
const TW = 777, TT = 87, TF = 30, TEPSI = { tepsi: ['Bakır', 0], cini: ['Mavi', 40, '#1f74d8', 1, .25], gumus: ['Gümüş', 60, '#aab6c6', 1, .8], zumrut: ['Zümrüt', 90, '#0f9a62', 1, .2], gul: ['Pembe', 120, '#f0559c', 1, .5], altin: ['Altın', 250, '#ff8c1a', 1, .6] };
function paintTray(c, k, over) {
  const i = IMG.tepsi, q = TW / 1400; c.drawImage(i, 0, 0, TW, TT); const t = TEPSI[k];
  if (t[2]) { dye(c, TW, TT, t[2], t[3], t[4]); masked(c, i, 0, 0, TW, TT); if (k !== 'gumus') for (const x of [0, 1296]) c.drawImage(i, x, 0, 104, 78, x * q, 0, 104 * q, 78 * TT / 157); }
  if (over === 'bal') { const g = c.createLinearGradient(0, 14, 0, 74); g.addColorStop(0, '#ffc63e'); g.addColorStop(.4, '#f39a10'); g.addColorStop(1, '#b85e02'); c.fillStyle = g; c.beginPath(); c.ellipse(TW / 2, 26, 322, 11, 0, 0, TAU); c.fill(); for (const [x, w, h] of [[110, 24, 30], [176, 18, 44], [262, 30, 34], [352, 20, 50], [446, 26, 38], [520, 16, 48], [598, 28, 32], [668, 18, 38]]) { c.beginPath(); c.moveTo(x - w, 30); c.quadraticCurveTo(x - w * .4, 33, x - w * .36, 30 + h * .6); c.arc(x, 30 + h * .7, w * .36, PI, 0, true); c.quadraticCurveTo(x + w * .4, 33, x + w, 30); c.fill(); } c.fillStyle = 'rgba(255,250,215,.8)'; for (const [x, w] of [[210, 90], [470, 60], [600, 30]]) { c.beginPath(); c.ellipse(x, 21, w, 2.2, 0, 0, TAU); c.fill(); } for (const [x, h] of [[172, 34], [346, 40], [514, 38]]) { c.beginPath(); c.roundRect(x, 38, 3, h * .6, 1.5); c.fill(); } }
  if (over === 'yag') { c.fillStyle = 'rgba(255,238,130,.62)'; c.beginPath(); c.ellipse(TW / 2, 27, 318, 10, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, w, y] of [[150, 44, 24], [290, 70, 22], [430, 34, 29], [560, 62, 23], [650, 20, 28]]) { c.beginPath(); c.ellipse(x, y, w, 2, 0, 0, TAU); c.fill(); } }
}
const tray = {}; for (const k in TEPSI) for (const v of ['', 'bal', 'yag']) tray[k + v] = cache(() => stamp(TW, TT, (c) => has('tepsi') && paintTray(c, k, v)));
/* ---------- belts: one picture, the leather in several colours, the gold stays ---------- */
const KEMER = { beyaz: ['Beyaz', 0], kirmizi: ['Kırmızı', 30, '#e02a22', .8], siyah: ['Siyah', 50, '#555', .26], mavi: ['Mavi', 80, '#2a62e8', .72], mor: ['Mor', 100, '#9a3fe0', .72], altin: ['Altın', 200, '#ffbe2e', .95] };
const belt = {}; for (const k in KEMER) belt[k] = cache(() => stamp(150, 56, (c) => { const i = IMG.kemer, t = KEMER[k], q = 150 / 440; if (!has('kemer')) return; c.drawImage(i, 0, 0, 150, 56); if (!t[2]) return; dye(c, 150, 56, t[2], t[3], 0); if (k !== 'siyah') { c.globalCompositeOperation = 'multiply'; c.fillStyle = t[2]; c.globalAlpha = k === 'altin' ? .6 : .9; c.fillRect(0, 0, 150, 56); c.globalAlpha = 1; } masked(c, i, 0, 0, 150, 56); c.save(); c.beginPath(); c.arc(219 * q, 80 * q, 73 * q, 0, TAU); for (const x of [123, 315]) { c.moveTo((x + 18) * q, 81 * q); c.ellipse(x * q, 81 * q, 18 * q, 22 * q, 0, 0, TAU); } c.clip(); c.drawImage(i, 0, 0, 150, 56); c.restore(); }));

/* ---------- belly of one wrestler: the bare ball in the colour of the head, a shirt that rode up, a champion belt. Painted once ---------- */
const TEN = { samet: '#c27a58', kaan: '#bd7350', tosun: '#e6a17b', panik: '#e3a57e', koca: '#e29b71', kaleci: '#e9a97d', tarik: '#dc9371', kirpi: '#eaaf8d', cem: '#e4a177', elif: '#e9a476', pilot: '#d3996a', bilgin: '#e29d76', portakal: '#ff9a1e', limon: '#ffe23a', yilan: '#3fb0ee', tahta: '#b67c46' }, lum = (h) => { const n = parseInt(h.slice(1), 16); return (.3 * (n >> 16) + .59 * ((n >> 8) & 255) + .11 * (n & 255)) / 172; };
const BEL = 160;
function bellyPic(kim, kit, kemer, red = 0) { // red 0 to 1: only the skin turns red, the shirt keeps its colour
  return stamp(BEL, BEL, (c) => {
    const f = IMG['f-' + kit], o = IMG['o-' + kim], g = IMG.gobek, st = KISI[kim]; if (!has('gobek')) return; c.drawImage(g, 0, 0, BEL, BEL); dye(c, BEL, BEL, TEN[kim], Math.min(1, lum(TEN[kim])), lum(TEN[kim]) > 1.1 ? .8 : 0); if (lum(TEN[kim]) > 1.1) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .3; c.fillStyle = TEN[kim]; c.fillRect(0, 0, BEL, BEL); c.globalAlpha = 1; } masked(c, g, 0, 0, BEL, BEL); c.globalCompositeOperation = 'source-atop'; if (red) { c.fillStyle = `rgba(232,28,12,${red * .5})`; c.fillRect(0, 0, BEL, BEL); }
    // the shirt ends high in front, over the belly button, and lower at the back
    const hem = (dy) => { c.beginPath(); c.moveTo(-6, 92 + dy); c.quadraticCurveTo(40, 92 + dy, 92, 66 + dy); c.quadraticCurveTo(128, 48 + dy, 168, 44 + dy); c.lineTo(168, -10); c.lineTo(-6, -10); c.closePath(); };
    for (const [d, a] of [[11, .13], [7, .16], [3.5, .25]]) { c.fillStyle = `rgba(60,15,5,${a})`; hem(d); c.fill(); }
    c.save(); hem(0); c.clip(); if (f && f.width) { const at = (i, sx, sw, sh) => c.drawImage(i, sx, 0, sw, sh, -46, -30, 222 * sw / 124, 150 * sh / 132); at(f, 0, 124, 132); if (o && o.width) at(o, Math.round(st.w * 2) + 4, 124, 66); }
    if (kit === 'turuncu') { c.globalAlpha = .75; dye(c, BEL, BEL, '#ff7d12', 1, .5); c.globalAlpha = 1; }
    c.globalCompositeOperation = 'source-atop'; c.strokeStyle = 'rgba(40,10,0,.35)'; c.lineWidth = 12; hem(1); c.stroke(); c.strokeStyle = kit === 'siyah' ? '#7d8296' : shade(KITCOL[kit], .62); c.lineWidth = 7; hem(0); c.stroke(); c.restore();
    c.drawImage(belt[kemer](), 17, 103, 150, 56);
    const l = c.createRadialGradient(58, 40, 10, 80, 80, 84); l.addColorStop(0, 'rgba(255,255,255,.3)'); l.addColorStop(.35, 'rgba(255,255,255,.04)'); l.addColorStop(.75, 'rgba(60,15,0,0)'); l.addColorStop(1, 'rgba(50,10,0,.4)'); c.fillStyle = l; c.fillRect(0, 0, BEL, BEL); masked(c, g, 0, 0, BEL, BEL);
  });
}
const REDS = 5, redOf = (p, o) => [p, ...Array.from({ length: REDS }, (_, i) => stamp(p.w, p.h, (c) => { c.drawImage(p, 0, 0, p.w, p.h); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(235,25,10,${(o * (i + 1)) / REDS})`; c.fillRect(0, 0, p.w, p.h); }))];

/* ---------- the place: backdrop, spectators, a pool of syrup in the floor ---------- */
const PLACES = ['pazar', 'sahil', 'vapur'], poolY = (x) => 566 - 104 * Math.sqrt(1 - ((x - W / 2) / 632) ** 2);
/* somebody who watches: head, shirt and arms, cut off where the pool begins. h = height of the head, dark = how far back, up = one arm in the air */
const fanPic = (kim, kit, h, tall, dark, up, flip) => { const s = KISI[kim], w = s.w * h / s.h, q = h / 66, all = 116 * q; return stamp(all, tall, (c) => { if (flip) { c.translate(all, 0); c.scale(-1, 1); } const m = all / 2, o = IMG['o-' + kim], f = IMG['f-' + kit], sy = h * .82; if (!o || !o.width || !f || !f.width) return; const Y = s.h * 2 + 4, limb = (x, a, b, k) => { c.save(); c.translate(x, sy + 17 * q); c.rotate(a); c.scale(1, k); c.drawImage(o, 154, Y, 92, 42, -8 * q, -10 * q, 46 * q, 21 * q); c.translate(27 * q, 0); c.rotate(b); c.drawImage(o, 0, Y, 150, 64, -7 * q, -15 * q, 68 * q, 29 * q); c.restore(); };
  if (up) limb(m + 17 * q, -.7, -1, 1); else limb(m + 16 * q, 1.2, -.6, 1); c.drawImage(f, 0, 0, 124, 132, m - 31 * q, sy, 62 * q, 66 * q); c.drawImage(o, Math.round(s.w * 2) + 4, 0, 124, 66, m - 31 * q, sy, 62 * q, 33 * q); if (up) limb(m - 17 * q, PI + .7, -1, -1); else limb(m - 16 * q, PI - 1.2, -.6, -1);
  c.drawImage(o, 0, 0, Math.round(s.w * 2), s.h * 2, m - w / 2, 0, w, h); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(30,12,8,${dark})`; c.fillRect(0, 0, 200, 200); }); };
function place(name, crowd = []) {
  const n = 'a-' + name, need = crowd.flatMap((q) => ['o-' + q[0], 'f-' + q[1]]); load([n, ...need]).then(() => background((c) => {
    wall = null; const i = IMG[n]; if (has(n)) c.drawImage(i, 0, 0, W, H);
    crowd.forEach(([kim, kit], q) => { const x = [18, 84, 152, 222, 292, 668, 738, 808, 876, 942][q], h = 44, y = poolY(x) - 78 - (q % 2) * 5, p = fanPic(kim, kit, h, poolY(x) - y + 3, .5, q % 3 !== 1), d = x < W / 2 ? 1 : -1; c.save(); c.translate(x, y); c.scale(d, 1); c.drawImage(p, -p.w / 2, 0, p.w, p.h); c.restore(); });
    pool(c, i); c.drawImage(IMG['tepsi-ayak'], 0, 0, 158, 260, PV.x - 38, PV.y + 10, 76, 125); foot(c);
  }));
}
/* the syrup: the place mirrored in it, golden, with light on the edge */
function pool(c, i) {
  const el = (d) => { c.beginPath(); c.ellipse(W / 2, 566 + d * .3, 632 + d * 2, 104 + d, 0, 0, TAU); }, v = c.createLinearGradient(0, 380, 0, 470); v.addColorStop(0, 'rgba(12,4,2,0)'); v.addColorStop(1, 'rgba(12,4,2,.55)'); c.fillStyle = v; c.fillRect(0, 380, W, 160);
  c.fillStyle = 'rgba(15,5,0,.6)'; el(9); c.fill(); c.fillStyle = '#6d3a16'; el(6); c.fill(); c.fillStyle = 'rgba(255,214,150,.55)'; el(5); c.fill(); c.fillStyle = '#3d1804'; el(2.5); c.fill(); c.save(); el(0); c.clip();
  const g = c.createLinearGradient(0, 462, 0, 540); g.addColorStop(0, '#6b2a02'); g.addColorStop(.22, '#a85205'); g.addColorStop(.6, '#e08a10'); g.addColorStop(1, '#f6ab26'); c.fillStyle = g; c.fillRect(0, 455, W, 90);
  if (i && i.width) { c.save(); c.globalAlpha = .5; c.globalCompositeOperation = 'screen'; c.translate(0, 462); c.scale(1, -1); c.drawImage(i, 0, 0, i.width, i.height * .62, 0, -92, W, 92); c.restore(); }
  for (const [x, y, w, a] of [[150, 503, 96, .5], [300, 484, 70, .55], [404, 474, 44, .4], [574, 476, 60, .5], [668, 487, 84, .55], [820, 502, 80, .5], [480, 497, 120, .3]]) { const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(255,236,160,${a})`); q.addColorStop(1, 'rgba(255,200,80,0)'); c.save(); c.translate(x, y); c.scale(w, 4.5); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); c.fillStyle = `rgba(255,252,225,${a + .15})`; c.beginPath(); c.ellipse(x - w * .1, y - .6, w * .45, 1.1, 0, 0, TAU); c.fill(); }
  c.restore();
}
/* rings around the leg */
function foot(c) { c.lineWidth = 2; for (const [r, a] of [[50, .75], [70, .4], [94, .2]]) { c.strokeStyle = `rgba(255,232,150,${a})`; c.beginPath(); c.ellipse(PV.x, 504, r, r * .13, 0, 0, TAU); c.stroke(); } }
/* the front of the syrup, hides what sinks. One picture that slides sideways */
let wave = cache(() => stamp(1110, 44, (c) => {
  const top = (d, k = 4) => { for (let x = 0; x <= 1110; x += 6) c.lineTo(x, 8 + d + Math.sin(x * TAU / 140) * k); }, g = c.createLinearGradient(0, 4, 0, 44); g.addColorStop(0, '#ffcb52'); g.addColorStop(.25, '#f3a31e'); g.addColorStop(1, '#c96a06'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 44); top(0); c.lineTo(1110, 44); c.fill(); c.lineJoin = 'round';
  c.lineWidth = 6; c.strokeStyle = 'rgba(255,226,130,.55)'; c.beginPath(); top(5, 3.4); c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#fff6c8'; c.beginPath(); top(0); c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(150,70,0,.25)'; c.beginPath(); top(17, 3); c.stroke(); c.strokeStyle = 'rgba(255,225,120,.35)'; c.beginPath(); top(24, 2.5); c.stroke();
  for (let i = 0; i < 1110; i += 140) for (const [x, y, r] of [[22, 22, 3.5], [64, 30, 2.4], [104, 20, 2.8], [120, 33, 4]]) { c.fillStyle = 'rgba(255,240,170,.35)'; c.beginPath(); c.arc(i + x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,240,.8)'; c.beginPath(); c.arc(i + x - r * .3, y - r * .3, r * .32, 0, TAU); c.fill(); }
}));
/* a whole arm, bent at the elbow, two poses: [0] nearly straight, [1] bent up. ox, oy = where the shoulder is */
const armPic = (o, h, s, bend) => { const w = bend > .3 ? 114 : 124, t = bend > .3 ? 76 : 46, p = stamp(w * s, t * s, (c) => { if (!o || !o.width) return; c.scale(s, s); c.translate(14, t - (bend > .3 ? 16 : 18)); c.rotate(.12); c.drawImage(o, 154, h * 2 + 4, 92, 42, -14, -14, 62, 28); c.translate(34, 0); c.rotate(-.12 - bend); c.drawImage(o, 0, h * 2 + 4, 150, 64, -10, -20, 94, 40); }); p.ox = 14 * s; p.oy = (t - (bend > .3 ? 16 : 18)) * s; return p; };
/* a small picture already turned: 40 angles, made when first needed. A straight copy costs a fifth of turning it on the spot.
   ox, oy = the point it turns around, flip = mirrored */
const TURNS = 40; function turned(p, a, flip) {
  const n = ((Math.round((a / TAU) * TURNS) % TURNS) + TURNS) % TURNS, key = n + (flip ? TURNS : 0), box = p.turns || (p.turns = []); if (box[key]) return box[key];
  const an = (n / TURNS) * TAU, c = Math.cos(an), s = Math.sin(an), f = flip ? -1 : 1; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of [[-p.ox, -p.oy], [p.w - p.ox, -p.oy], [-p.ox, p.h - p.oy], [p.w - p.ox, p.h - p.oy]]) { const u = x * f, X = u * c - y * s, Y = u * s + y * c; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  const q = stamp(x1 - x0, y1 - y0, (b) => { b.translate(-x0, -y0); b.rotate(an); b.scale(f, 1); b.drawImage(p, -p.ox, -p.oy, p.w, p.h); }); q.x0 = x0; q.y0 = y0; return (box[key] = q);
}
/* a picture drawn straight on whole screen points: copied, not smoothed */
const flat = (c, p, x, y) => c.drawImage(p, Math.round(x * scale) / scale, Math.round(y * scale) / scale, p.width / scale, p.height / scale);
/* the tray at every small step of its angle: at low sharpness a copy costs a third of turning it. The copies are made in quiet moments (warm) */
const TILT = .0075, SIDE = Math.ceil(.29 / TILT); let trays = [], traysNo = '';
function trayAt(c, k, name) {
  const p = tray[name](), a = Math.round(M.th / TILT), no = sizeNo + name + k; let q = null; if (scale <= 1 && !(M.mad && !M.wait)) { if (traysNo !== no) { trays = []; traysNo = no; trays.make = (n) => turnTray(p, k, n * TILT); } q = trays[a + SIDE]; }
  if (q) { for (const z of q) flat(c, z, PV.x + z.x0, PV.y + z.y0); return; } c.save(); c.translate(PV.x, PV.y); c.rotate(M.th); c.drawImage(p, -TW * k / 2, -TF * k, TW * k, TT * k); c.restore();
}
/* in five pieces, so that the empty corners above and below a slanting tray are not copied too */
function turnTray(p, k, an) {
  const cs = Math.cos(an), t = Math.tan(an), hw = TW * k / 2, w = Math.ceil((hw * cs + TT * k * Math.abs(Math.sin(an)) + 2) * scale), n = 5, step = Math.ceil((w * 2) / n), out = [];
  for (let i = 0; i < n; i++) { const x0 = -w + i * step, ya = x0 * t, yb = (x0 + step) * t, y0 = Math.floor(Math.min(ya, yb) - (TF * k / cs + 2) * scale), y1 = Math.ceil(Math.max(ya, yb) + ((TT - TF) * k / cs + 2) * scale), q = stamp((step - .01) / scale, (y1 - y0 - .01) / scale, (b) => { b.imageSmoothingQuality = 'low'; b.translate(-x0 / scale, -y0 / scale); b.rotate(an); b.drawImage(p, -hw, -TF * k, TW * k, TT * k); }); q.x0 = x0 / scale; q.y0 = y0 / scale; out.push(q); }
  return out;
}
/* one more tray: the one needed now first, then its neighbours. Answers false when all are there */
function warmTray() { if (!trays.make) return false; const a = Math.round(M.th / TILT); for (let d = 0; d <= SIDE * 2; d++) for (const n of [a + d, a - d]) if (Math.abs(n) <= SIDE && !trays[n + SIDE]) { trays[n + SIDE] = trays.make(n); return true; } return false; }
/* particles as in the engine, but the round ones are small ready pictures and the lines go in one stroke: several times quicker */
let dots = new Map(), dotsNo = -1;
const dot = (col, r) => { if (dotsNo !== sizeNo || dots.size > 160) { dots = new Map(); dotsNo = sizeNo; } const n = Math.max(1, Math.round(r / 1.5)), key = col + n; let p = dots.get(key); if (!p) { const R = n * 1.5; dots.set(key, p = stamp(R * 2 + 1, R * 2 + 1, (c) => { c.fillStyle = col; c.beginPath(); c.arc(R + .5, R + .5, R, 0, TAU); c.fill(); })); } return p; };
drawFx = function (c) {
  let line = null; for (const p of FX) { const k = p.t / p.m;
    if (p.k === 0) { const q = dot(p.c, p.s * (.6 + k)); c.globalAlpha = 1 - k; flat(c, q, p.x - q.w / 2, p.y - q.h / 2); }
    else if (p.k === 1) (line || (line = [])).push(p);
    else if (p.k === 2) { c.globalAlpha = k > .75 ? (1 - k) * 4 : 1; c.fillStyle = p.c; const w = p.s * Math.abs(Math.cos(p.a)) + 1.5; c.fillRect(snap(p.x - w / 2), snap(p.y - p.s / 2), snap(w) || 1 / scale, snap(p.s) || 1 / scale); }
    else { c.globalAlpha = 1 - k; c.strokeStyle = p.c; c.lineWidth = 7 * (1 - k) + 1; c.beginPath(); c.arc(p.x, p.y, p.s * (.25 + .75 * Math.sqrt(k)), 0, TAU); c.stroke(); } }
  if (line) { c.globalAlpha = .85; c.lineWidth = 2.4; c.strokeStyle = line[0].c; c.beginPath(); for (const p of line) { const f = 1 - p.t / p.m; c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.6 * f, p.y - p.vy * 2.6 * f); } c.stroke(); } c.globalAlpha = 1;
};
