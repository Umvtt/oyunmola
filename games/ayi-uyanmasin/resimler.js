'use strict';
/* Ayı Uyanmasın: all pictures. Real art drops in by name (resim/<name>.webp), until then these stand-ins are painted. */
const BW = 400, BH = 360; // the bear's box: all three poses share it, bear lies at the bottom and looks left
const FUR = '#a8602c', FURD = '#8f4f22', FURL = '#bd7238', FUR2 = '#e7b176', INK = '#2a1208';
function line(c, w, col, ...p) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.stroke(); }
function paintBear(c, mood) {
  const up = mood ? -10 : 0;
  // tail, body, back foot with pads
  gBall(c, 384, 236, 20, FUR); gBall(c, 258, 226, 138, FUR, 130); c.fillStyle = 'rgba(255,214,160,.18)'; c.beginPath(); c.ellipse(235, 140, 80, 26, -.25, 0, TAU); c.fill();
  gBall(c, 318, 312, 62, FURD, 44); gBall(c, 268, 322, 34, FUR2, 36); for (const [x, y, r] of [[266, 330, 15], [250, 300, 7], [266, 293, 7], [283, 299, 7]]) gBall(c, x, y, r, '#8a4a2e');
  // front paws: a pillow for the chin
  gBall(c, 178, 326, 66, FURD, 32); gBall(c, 78, 330, 62, FUR, 29); for (const x of [30, 48, 68]) line(c, 4, shade(FUR, -.5), x, 326, x - 5, 338, x - 1, 350);
  c.save(); c.translate(0, up);
  // ears, head, cheeks
  for (const [x, y] of [[62, 74], [208, 66]]) { gBall(c, x, y, 36, FUR); gBall(c, x + 1, y + 4, 21, '#f0a58a'); }
  gBall(c, 134, 172, 116, FUR, 112); gBall(c, 152, 90, 30, FURL, 15); gBall(c, 128, 82, 22, FURL, 13);
  // muzzle
  if (mood === 2) { c.fillStyle = '#5a1410'; c.beginPath(); c.ellipse(84, 248, 52, 40, .05, 0, TAU); c.fill(); gBall(c, 88, 270, 30, '#ff7d84', 14); c.fillStyle = '#fff'; for (const [x, k] of [[48, 1], [118, 1], [60, -1], [106, -1]]) { const y = k > 0 ? 226 : 278; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.lineTo(x, y + k * 21); c.fill(); } }
  gBall(c, 82, 208, 62, FUR2, mood === 2 ? 32 : 44); gBall(c, 48, 184, 25, '#3a1a12', 18); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(41, 177, 8, 5, -.4, 0, TAU); c.fill();
  if (mood !== 2) { line(c, 6, INK, 48, 203, 50, 222, 60, 228, 84, 238, 112, 222); if (!mood) { gBall(c, 78, 238, 15, '#ff8a90', 13); line(c, 3, '#c9505a', 77, 230, 78, 238, 77, 243); } }
  c.globalAlpha = .5; gBall(c, 162, 214, 23, '#ff8a6a', 15); c.globalAlpha = 1;
  // eyes and brows
  const eye = (x, y, r, look) => { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, r + 4, r * 1.12 + 4, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, r, r * 1.12, 0, 0, TAU); c.fill(); c.fillStyle = '#ffb21e'; c.beginPath(); c.arc(x + look, y + 4, r * .62, 0, TAU); c.fill(); c.fillStyle = '#160903'; c.beginPath(); c.arc(x + look * 1.2, y + 5, r * .36, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + look - 5, y - 3, r * .17, 0, TAU); c.fill(); };
  const shut = (x, y, r) => { line(c, 8, INK, x - r, y - 3, x, y + r * .8, x + r, y - 4); line(c, 4, INK, x - r + 3, y + 2, x - r - 3, y + 6, x - r - 6, y + 10); };
  if (!mood) { shut(72, 140, 20); shut(150, 142, 23); line(c, 10, shade(FUR, -.55), 50, 112, 68, 102, 88, 110); line(c, 10, shade(FUR, -.55), 130, 110, 152, 100, 174, 112); }
  if (mood === 1) { eye(74, 130, 27, -9); shut(152, 144, 23); line(c, 12, shade(FUR, -.55), 42, 88, 70, 70, 100, 84); line(c, 12, shade(FUR, -.55), 130, 120, 152, 114, 176, 124); }
  if (mood === 2) { eye(72, 138, 24, -7); eye(150, 138, 27, -9); c.fillStyle = FUR; c.beginPath(); c.moveTo(38, 92); c.lineTo(106, 122); c.lineTo(106, 96); c.fill(); c.beginPath(); c.moveTo(186, 88); c.lineTo(112, 124); c.lineTo(112, 94); c.fill(); line(c, 14, '#4a1f0c', 40, 98, 74, 104, 100, 124); line(c, 14, '#4a1f0c', 186, 94, 146, 104, 118, 126); }
  c.restore();
}
const BEAR = [pic('ayi-uyku', BW, BH, (c) => paintBear(c, 0), 1), pic('ayi-tek-goz', BW, BH, (c) => paintBear(c, 1), 1), pic('ayi-kizgin', BW, BH, (c) => paintBear(c, 2), 1)];
/* the bear in the lights-out act */
const bearDark = cache(() => stamp(BW, BH, (c) => { c.drawImage(BEAR[0](), 0, 0, BW, BH); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(14,7,16,.86)'; c.fillRect(0, 0, BW, BH); }));
/* paw at the left end (0 to 130), arm from 130 to 260: the arm half gets stretched like rubber */
const pawPic = pic('ayi-pati', 260, 130, (c) => { gBox(c, 90, 34, 200, 64, 0, FUR); gBall(c, 74, 66, 68, FUR, 58); gBall(c, 72, 78, 28, '#6d3420', 22); for (const [x, y] of [[24, 56], [48, 32], [82, 24], [112, 36]]) { gBall(c, x, y, 13, '#6d3420', 12); } c.fillStyle = '#fff3dc'; for (const [x, y, a] of [[4, 44, -1.2], [30, 12, -.7], [72, 2, -.1], [112, 12, .5]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-7, 12); c.lineTo(7, 12); c.lineTo(0, -10); c.fill(); c.restore(); } });
const JW = 40, JH = 38;
const paintJar = (gold) => (c) => { gBox(c, 3, 11, 34, 26, 11, gold ? '#ffd52e' : '#f39a12'); c.fillStyle = gold ? '#fff6b0' : '#ffd257'; c.beginPath(); c.moveTo(5, 14); c.quadraticCurveTo(6, 25, 11, 22); c.quadraticCurveTo(14, 20, 16, 27); c.quadraticCurveTo(20, 33, 23, 24); c.quadraticCurveTo(26, 18, 29, 23); c.quadraticCurveTo(34, 26, 35, 14); c.fill(); gBox(c, 5, 5, 30, 10, 4, gold ? '#ff5a3c' : '#fff0d2'); gBall(c, 20, 5, 6, gold ? '#ffd52e' : '#c9743a', 4); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(10, 25, 2.6, 6, .2, 0, TAU); c.fill(); };
const jarPic = pic('bal-kupu', JW, JH, paintJar(0), 1), goldPic = pic('bal-altin', JW, JH, paintJar(1), 1);
const duckPic = pic('ordek', 46, 42, (c) => { gBall(c, 25, 28, 18, '#ffd21f', 13); gBall(c, 38, 22, 8, '#ffc400', 6); gBall(c, 16, 14, 12, '#ffd21f'); gBall(c, 5, 17, 7, '#ff7a1a', 4); c.fillStyle = '#1b0d06'; c.beginPath(); c.arc(13, 11, 3, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(12, 10, 1.1, 0, TAU); c.fill(); line(c, 3, '#d99a00', 20, 26, 28, 35, 36, 26); }, 1);
const beePic = pic('ari', 52, 44, (c) => { c.fillStyle = 'rgba(225,245,255,.85)'; for (const a of [-.5, .5]) { c.beginPath(); c.ellipse(28 + a * 14, 10, 8, 12, a, 0, TAU); c.fill(); } gBall(c, 28, 26, 19, '#ffc81e', 14); c.save(); c.beginPath(); c.ellipse(28, 26, 19, 14, 0, 0, TAU); c.clip(); c.fillStyle = '#33180a'; c.fillRect(26, 8, 6, 36); c.fillRect(37, 8, 5, 36); c.restore(); gEyes(c, 16, 22, 6, 5, -.3); line(c, 3, INK, 12, 33, 16, 29, 21, 32); c.fillStyle = INK; c.beginPath(); c.moveTo(45, 22); c.lineTo(52, 26); c.lineTo(45, 30); c.fill(); });
const cubPic = pic('ayi-yavru', 84, 88, (c) => { gBall(c, 44, 62, 28, FUR, 25); gBall(c, 38, 66, 16, FUR2, 16); for (const x of [20, 60]) { gBall(c, x, 13, 11, FUR); gBall(c, x, 15, 6, '#f0a58a'); } gBall(c, 40, 32, 28, FUR, 25); gBall(c, 30, 40, 13, FUR2, 10); gBall(c, 24, 35, 6, '#3a1a12', 4.5); gEyes(c, 34, 26, 7, 10, -.3); line(c, 3, INK, 24, 44, 30, 50, 38, 44); gBall(c, 14, 58, 11, FUR, 8); gBall(c, 24, 82, 13, FUR, 7); gBall(c, 60, 82, 13, FUR, 7); }, 1);
const basketPic = (k, col) => pic('sepet-' + k, 108, 58, (c) => { gBox(c, 6, 14, 96, 42, 14, '#b06a2c'); c.strokeStyle = '#7d4516'; c.lineWidth = 3; for (let x = 18; x < 100; x += 14) { c.beginPath(); c.moveTo(x, 22); c.lineTo(x + (x - 54) * -.08, 54); c.stroke(); } c.beginPath(); c.moveTo(10, 36); c.lineTo(98, 36); c.stroke(); gBox(c, 2, 8, 104, 14, 7, col); }, 1);
const nutPic = pic('findik', 22, 22, (c) => { gBall(c, 11, 12, 9, '#c07a35', 9); gBall(c, 11, 6, 8, '#7a4417', 4); });
/* the bubble at the nose, Z letters, honey stain, cloud, light spot */
const bubblePic = cache(() => stamp(80, 80, (c) => { const g = c.createRadialGradient(32, 28, 4, 40, 40, 38); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.4, 'rgba(150,225,255,.28)'); g.addColorStop(1, 'rgba(150,225,255,.7)'); c.fillStyle = g; c.beginPath(); c.arc(40, 40, 37, 0, TAU); c.fill(); c.strokeStyle = 'rgba(235,250,255,.9)'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(26, 24, 8, 5, -.7, 0, TAU); c.fill(); }));
const zPics = ['#a9dcff', '#ffd23e', '#ff6a4a'].map((col) => cache(() => textStamp('Z', 44, col)));
const stainPic = cache(() => stamp(110, 34, (c) => { for (const [x, y, r] of [[52, 17, 34], [24, 20, 16], [84, 15, 18], [100, 22, 7], [8, 12, 6]]) { c.fillStyle = '#c96d06'; c.beginPath(); c.ellipse(x, y + 2, r, r * .42, 0, 0, TAU); c.fill(); } for (const [x, y, r] of [[52, 16, 33], [24, 19, 15], [84, 14, 17], [100, 21, 6], [8, 11, 5]]) { c.fillStyle = '#ffae1a'; c.beginPath(); c.ellipse(x, y, r, r * .4, 0, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,245,190,.8)'; c.beginPath(); c.ellipse(42, 12, 14, 3, 0, 0, TAU); c.fill(); }));
const puddlePic = cache(() => stamp(132, 34, (c) => { c.globalAlpha = .8; c.drawImage(stainPic(), 0, 0, 132, 34); })), discoPics = ['#ff3d8b', '#35c8ff', '#ffd23e', '#5be07f'].map((col) => cache(() => stamp(160, 50, (c) => { c.globalAlpha = .26; c.fillStyle = col; c.beginPath(); c.ellipse(80, 25, 79, 24, 0, 0, TAU); c.fill(); })));
const gasPic = cache(() => stamp(200, 172, (c) => { c.scale(1.33, 1.32); for (const [x, y, r] of [[75, 65, 46], [38, 74, 32], [112, 70, 34], [60, 36, 28], [96, 34, 26], [76, 98, 28]]) { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(190,220,60,.62)'); g.addColorStop(.7, 'rgba(150,190,40,.42)'); g.addColorStop(1, 'rgba(120,160,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }));
const crackPic = cache(() => stamp(420, 340, (c) => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; for (let i = 0; i < 13; i++) { let a = i * TAU / 13 + (i % 3) * .1, x = 210, y = 170; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { a += [.25, -.3, .2, -.2][(k + i) % 4]; x += Math.cos(a) * (26 + (i * 7) % 24); y += Math.sin(a) * (22 + (i * 5) % 20); c.lineTo(x, y); } c.stroke(); } }));
const boxPic = pic('kutu', 100, 112, (c) => { gBox(c, 4, 10, 92, 100, 4, '#c98f4e'); c.fillStyle = 'rgba(90,50,15,.35)'; c.fillRect(4, 10, 92, 9); c.fillStyle = '#e8c48c'; c.fillRect(42, 10, 15, 100); c.fillStyle = '#2a1508'; c.beginPath(); c.roundRect(20, 40, 62, 24, 10); c.fill(); gEyes(c, 53, 52, 9, 14, .35); });

/* ---------- disguises: worn on the head. w, h in stage units at size 1, dy = how far it slips down over the head ---------- */
const KILIK = { yok: ['Yok', 0], ayi: ['Ayı Kulağı', 30], tencere: ['Tencere', 50], saksi: ['Saksı', 70], kutu: ['Karton Kutu', 90], abajur: ['Abajur', 120], koyun: ['Koyun', 150], kovan: ['Arı Kovanı', 190], sovalye: ['Kova', 230] };
const hat = (n, w, h, dy, f) => ({ w, h, dy, p: pic('k-' + n, w, h, f, 1) });
const HATS = {
  ayi: hat('ayi', 76, 34, 12, (c) => { line(c, 8, '#7a3f18', 6, 32, 38, 8, 70, 32); for (const x of [17, 59]) { gBall(c, x, 14, 14, FUR); gBall(c, x, 16, 8, '#ffb09a'); } }),
  tencere: hat('tencere', 92, 42, 12, (c) => { gBox(c, 14, 8, 64, 32, 10, '#d23b30'); gBox(c, 9, 33, 74, 9, 4, '#8f949c'); gBox(c, 0, 14, 16, 8, 4, '#2c2c34'); gBox(c, 76, 14, 16, 8, 4, '#2c2c34'); gBall(c, 46, 7, 7, '#2c2c34', 5); }),
  saksi: hat('saksi', 74, 74, 10, (c) => { line(c, 5, '#2f8f3a', 37, 44, 36, 30, 38, 18); gBall(c, 24, 32, 12, '#3fae4a', 6); gBall(c, 51, 34, 12, '#3fae4a', 6); for (let i = 0; i < 6; i++) gBall(c, 38 + Math.cos(i * TAU / 6) * 11, 15 + Math.sin(i * TAU / 6) * 10, 7, '#ff5d9e'); gBall(c, 38, 15, 7, '#ffd23e'); gBox(c, 14, 48, 46, 26, 6, '#d0622c'); gBox(c, 9, 42, 56, 12, 4, '#e8793c'); }),
  kutu: hat('kutu', 84, 48, 10, (c) => { gBox(c, 8, 10, 68, 38, 3, '#c98f4e'); c.fillStyle = '#e8c48c'; c.fillRect(36, 10, 12, 38); c.fillStyle = '#b57b3c'; c.beginPath(); c.moveTo(8, 12); c.lineTo(0, 0); c.lineTo(34, 2); c.lineTo(40, 12); c.fill(); c.fillStyle = '#d9a562'; c.beginPath(); c.moveTo(76, 12); c.lineTo(84, 1); c.lineTo(50, 2); c.lineTo(44, 12); c.fill(); }),
  abajur: hat('abajur', 88, 56, 8, (c) => { const g = c.createLinearGradient(0, 0, 88, 0); g.addColorStop(0, '#d9731a'); g.addColorStop(.45, '#ffe69a'); g.addColorStop(1, '#c65f12'); c.fillStyle = g; c.beginPath(); c.moveTo(26, 6); c.lineTo(62, 6); c.lineTo(86, 50); c.lineTo(2, 50); c.fill(); c.fillStyle = '#b3372a'; c.fillRect(24, 3, 40, 6); c.fillRect(1, 47, 86, 7); gBall(c, 44, 3, 5, '#ffd23e', 3); }),
  koyun: hat('koyun', 92, 50, 9, (c) => { for (const x of [6, 86]) gBall(c, x, 34, 9, '#4a3a3a', 6); for (const [x, y, r] of [[22, 32, 15], [70, 32, 15], [34, 20, 16], [58, 20, 16], [46, 14, 14], [46, 32, 18]]) gBall(c, x, y, r, '#f6f1e6'); }),
  kovan: hat('kovan', 82, 68, 8, (c) => { for (const [y, r] of [[58, 38], [44, 36], [30, 29], [17, 19]]) gBall(c, 41, y, r, '#eaa92e', 10); gBall(c, 41, 47, 9, '#4a2208', 8); gBall(c, 72, 18, 6, '#ffd23e', 5); gBall(c, 12, 26, 5, '#ffd23e', 4); }),
  sovalye: hat('sovalye', 86, 56, 11, (c) => { const g = c.createLinearGradient(8, 0, 78, 0); g.addColorStop(0, '#6f7a88'); g.addColorStop(.35, '#eef4fa'); g.addColorStop(.6, '#aab6c4'); g.addColorStop(1, '#5a6472'); c.fillStyle = g; c.beginPath(); c.moveTo(18, 6); c.lineTo(68, 6); c.lineTo(80, 54); c.lineTo(6, 54); c.fill(); gBall(c, 43, 7, 25, '#c3ced9', 6); c.fillStyle = 'rgba(40,50,60,.35)'; c.fillRect(11, 34, 64, 4); line(c, 4, '#4a525e', 8, 48, 43, 74, 78, 48); })
};

/* ---------- the cave ---------- */
function paintCave(c) {
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c0d07'); g.addColorStop(.6, '#4a230f'); g.addColorStop(1, '#2a130a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // warm hollow behind the bear and by the baskets
  for (const [x, y, r, a] of [[770, 260, 400, .62], [90, 250, 230, .3], [430, 210, 260, .26]]) { g = c.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, `rgba(255,150,52,${a})`); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // way out with the moon
  c.fillStyle = '#16203f'; c.beginPath(); c.moveTo(-10, 372); c.lineTo(-10, 150); c.quadraticCurveTo(60, 90, 128, 180); c.quadraticCurveTo(158, 260, 142, 372); c.fill(); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(62, 190, 22, 0, TAU); c.fill(); c.fillStyle = '#16203f'; c.beginPath(); c.arc(72, 183, 19, 0, TAU); c.fill(); c.fillStyle = '#cfe0ff'; for (const [x, y] of [[20, 170], [104, 226], [30, 246], [92, 166], [62, 268]]) { c.beginPath(); c.arc(x, y, 1.8, 0, TAU); c.fill(); }
  c.strokeStyle = '#2a140a'; c.lineWidth = 20; c.beginPath(); c.moveTo(-10, 150); c.quadraticCurveTo(60, 90, 128, 180); c.quadraticCurveTo(158, 260, 142, 380); c.stroke();
  // rocks hanging from the roof
  for (let i = 0; i < 17; i++) { const x = i * 62 - 10, h = 34 + ((i * 37) % 60), w = 30 + ((i * 23) % 22); g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#241108'); g.addColorStop(.4, '#5b2d15'); g.addColorStop(1, '#1b0c06'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, -4); c.quadraticCurveTo(x - 6, h * .5, x, h); c.quadraticCurveTo(x + 8, h * .5, x + w, -4); c.fill(); }
  // shelf with little pots, a picture of the bear's mum, a lantern
  gBox(c, 300, 214, 190, 12, 4, '#7a4119'); for (const [x, k] of [[318, .7], [352, .85], [430, .75]]) { c.save(); c.translate(x, 214 - JH * k); c.scale(k, k); c.globalAlpha = .8; paintJar(0)(c); c.restore(); } gBox(c, 384, 172, 36, 42, 4, '#d9a040'); c.fillStyle = '#3a1c0e'; c.fillRect(389, 177, 26, 32); gBall(c, 402, 196, 10, '#c87a3c'); gBall(c, 394, 187, 4, '#c87a3c'); gBall(c, 410, 187, 4, '#c87a3c');
  for (const x of [212, 560]) { c.strokeStyle = '#140904'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 118); c.stroke(); g = c.createRadialGradient(x, 138, 4, x, 138, 90); g.addColorStop(0, 'rgba(255,215,120,.75)'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(x - 90, 48, 180, 180); gBox(c, x - 13, 118, 26, 34, 8, '#ffcf5a'); gBox(c, x - 16, 112, 32, 9, 4, '#5a2f12'); gBox(c, x - 15, 150, 30, 7, 3, '#5a2f12'); }
  // floor with two paths
  g = c.createLinearGradient(0, 350, 0, H); g.addColorStop(0, '#6b3818'); g.addColorStop(1, '#3a1c0c'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 368); for (let x = 0; x <= W; x += 60) c.quadraticCurveTo(x + 30, 356 + (x % 120 ? 8 : -4), x + 60, 366); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  for (const [y, h] of [[384, 24], [486, 34]]) { c.fillStyle = 'rgba(255,190,110,.17)'; c.beginPath(); c.ellipse(330, y + 6, 390, h * .62, 0, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse((i * 137) % W, 378 + ((i * 53) % 150), 5 + (i % 5) * 3, 3 + (i % 3), 0, 0, TAU); c.fill(); }
  // rug under the bear
  c.fillStyle = '#7c2a1e'; c.beginPath(); c.ellipse(780, 492, 218, 40, 0, 0, TAU); c.fill(); c.strokeStyle = '#e0a03c'; c.lineWidth = 5; c.beginPath(); c.ellipse(780, 491, 200, 33, 0, 0, TAU); c.stroke();
}
