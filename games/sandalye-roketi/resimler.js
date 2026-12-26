/* The pictures of this game: which file, how big, and the small pieces made out of them. Everything is painted once at screen size. */
const RESIM = ['a-cati', 'a-cati-ust', 'tup', 'kopuk', 'robot-supurge-32', 'sandalye', 'sandalye-kirmizi', 'sandalye-siyah', 'sandalye-pembe', 'sandalye-tahta', 'sandalye-kral', 'koyun', 'ordek', 'penguen-sisman', 'hoparlor', 'osuruk-yastigi', 'kaz', 'inek-saskin', 'trambolin', 'peruk', 'simit', 'terlik', 'kulah', 'kedi', 'fes', 'yay'];
const oval = (c, col, x, y, rx, ry = rx, a = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
/* a finished picture, w units wide, in its own proportions. flip: mirrored. Riders are drawn up to BIG times their own size, so their parts are painted that big */
const art = (name, w, flip, big = 1) => cache(() => { const i = IMG[name]; if (!has(name)) return stamp(2, 2, () => {}); const h = w * i.height / i.width, p = stamp(w * big, h * big, (c) => { if (flip) { c.translate(w * big, 0); c.scale(-1, 1); } c.drawImage(i, 0, 0, w * big, h * big); }); p.w = w; p.h = h; return p; });
const BIG = 1.2;
/* the same picture in many sizes, each painted when it is first needed: a picture in its exact size draws two to five times quicker than a scaled one.
   Call it with the size (always a multiple of 1/32) and whether it is mirrored */
function sized(w, h, paint) { let m = null, n = -1; return (q, flip) => { if (n !== sizeNo) { m = new Map(); n = sizeNo; } const key = Math.round(q * 32) * (flip ? -1 : 1); let p = m.get(key); if (!p) { p = stamp(w * q, h * q, (c) => { c.imageSmoothingQuality = 'medium'; if (flip) { c.translate(w * q, 0); c.scale(-1, 1); } c.scale(q, q); paint(c); }); p.w = w; p.h = h; m.set(key, p); } return p; }; }
const step32 = (v) => Math.round(v * 32) / 32;

/* ---------- chairs. seat: how high the seat is over the ground (always near 62), dx: where the kid sits, sideways ---------- */
const CHAIRS = {
  ofis: { ad: 'Ofis', para: 0, pic: 'sandalye', w: 80 }, kirmizi: { ad: 'Yarışçı', para: 40, pic: 'sandalye-kirmizi', w: 80 }, pembe: { ad: 'Sakızlı', para: 50, pic: 'sandalye-pembe', w: 80 }, siyah: { ad: 'Müdür', para: 60, pic: 'sandalye-siyah', w: 80 },
  tahta: { ad: 'Okul', para: 80, pic: 'sandalye-tahta', w: 98, dx: 6 }, ordek: { ad: 'Dev ördek', para: 100, pic: 'ordek', w: 122, dx: 22, flip: 1, low: 4 }, koyun: { ad: 'Koyun', para: 150, pic: 'koyun', w: 128, dx: 14 }, taht: { ad: 'Taht', para: 250, pic: 'sandalye-kral', w: 126, dx: 2 }
};
const SHAPE = { sandalye: 280 / 183, 'sandalye-tahta': 260 / 193, 'sandalye-kral': 300 / 244, koyun: 195 / 260, ordek: 143 / 150 }, chairPic = {};
for (const k in CHAIRS) { const C = CHAIRS[k], h = C.w * (SHAPE[C.pic] || SHAPE.sandalye); chairPic[k] = sized(C.w, h, (c) => { if (!has(C.pic)) return; if (C.flip) { c.translate(C.w, 0); c.scale(-1, 1); } c.drawImage(IMG[C.pic], 0, 0, C.w, h); }); }

/* the extinguisher: the nozzle points right from (0, 0), the red bottle hangs under it */
const TUP = { w: 66, x: 20, y: 13 }, tupPic = art('tup', TUP.w, 0, BIG);
/* foam puffs in fixed sizes, so that they are never scaled while playing */
const PUFF = [16, 24, 32, 40, 48, 58], puffPic = PUFF.map((s) => cache(() => stamp(s, s, (c) => has('kopuk') && c.drawImage(IMG.kopuk, 0, 0, s, s))));
const heap = (c, list) => { for (const [x, y, s] of list) c.drawImage(IMG.kopuk, x - s / 2, y - s / 2, s, s); };
/* foam lying on the roof */
const poolPic = [.8, 1, 1.25].map((k) => cache(() => stamp(84 * k, 44 * k, (c) => { c.scale(k, k); oval(c, 'rgba(30,20,16,.28)', 42, 27, 40, 15); heap(c, [[16, 24, 22], [68, 24, 22], [30, 18, 26], [52, 17, 27], [42, 27, 30], [26, 30, 20], [60, 30, 20]]); })));
const beardPic = cache(() => stamp(84, 70, (c) => heap(c, [[18, 22, 34], [64, 22, 34], [28, 40, 38], [56, 40, 38], [42, 52, 34], [42, 26, 36]])));
/* the robot: 32 directions on one sheet, each painted in its own size when it is needed */
const ROBO = 150, roboPic = Array.from({ length: 32 }, (_, n) => sized(ROBO, ROBO, (c) => { const i = IMG['robot-supurge-32'], q = i && i.width / 8; if (has('robot-supurge-32')) c.drawImage(i, (n % 8) * q, (n >> 3) * q, q, q, 0, 0, ROBO, ROBO); }));
const pengPic = art('penguen-sisman', 146), boxPic = [1, .93].map((k) => art('hoparlor', 74 * k)), yastikPic = art('osuruk-yastigi', 84, 0, 1.5), kazPic = [0, 1].map((f) => art('kaz', 104, f));

/* what comes up from below after a fall: file, width. Some of it stays on the head */
const gagPics = { kedi: art('kedi', 150), ordek: art('ordek', 96, 1), inek: art('inek-saskin', 190), peruk: art('peruk', 120), fes: art('fes', 104), simit: art('simit', 58), kulah: art('kulah', 66), terlik: art('terlik', 92), trambolin: art('trambolin', 200) };
const wearPics = { kedi: art('kedi', 96, 0, BIG), ordek: art('ordek', 56, 1, BIG), peruk: art('peruk', 92, 0, BIG), fes: art('fes', 50, 0, BIG), simit: art('simit', 40, 0, BIG), terlik: art('terlik', 62, 0, BIG), kulah: cache(() => { const i = IMG.kulah, w = 34, h = w * 380 / 198, p = stamp(w * BIG, h * BIG, (c) => { if (!has('kulah')) return; c.translate(w * BIG, h * BIG); c.rotate(PI); c.drawImage(i, 0, 0, w * BIG, h * BIG); }); p.w = w; p.h = h; return p; }) };
/* springs: one under each chair, and long ones lying along the sides of the roof */
const springPic = cache(() => stamp(38 * BIG, 118 * BIG, (c) => has('yay') && c.drawImage(IMG.yay, 0, 0, 38 * BIG, 118 * BIG)));
const sidePic = [-1, 1].map((s) => cache(() => { const g = 1, x0 = sx(s * M.roof.A, -M.roof.B * .86), y0 = sy(-M.roof.B * .86), x1 = sx(s * M.roof.A, M.roof.B * .9), y1 = sy(M.roof.B * .9), L = hyp(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) - PI / 2, w = Math.abs(x1 - x0) + 60, p = stamp(w, y1 - y0 + 40, (c) => { c.translate(w / 2, (y1 - y0) / 2 + 20); c.rotate(a); if (has('yay')) for (const k of [0, 1]) c.drawImage(IMG.yay, -19, -L / 2 + k * L / 2, 38, L / 2 + 4); }); p.x = (x0 + x1) / 2 - w / 2; p.y = y0 - 20; return p; }));

/* ---------- small things on the face ---------- */
const lumpPic = cache(() => stamp(30, 28, (c) => { c.scale(1.15, 1.15); gBall(c, 13, 13, 12, '#ef8a6c', 12); oval(c, 'rgba(214,52,44,.55)', 13, 8, 7, 5); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(9, 9, 3.6, 2.4, -.5, 0, TAU); c.fill(); }));
const plasterPic = cache(() => stamp(34, 16, (c) => { c.scale(1.13, 1.13); gBox(c, 1, 2, 28, 10, 5, '#f0c79a'); c.fillStyle = '#fdeedb'; c.fillRect(10, 3, 10, 8); }));
const tearPic = cache(() => stamp(14, 20, (c) => { c.scale(1.13, 1.13); c.fillStyle = '#55c4f5'; c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(13, 10, 6, 17); c.quadraticCurveTo(-1, 10, 6, 0); c.fill(); oval(c, '#e8fbff', 4.6, 11, 1.8, 2.6); }));
const starPic = cache(() => stamp(22, 22, (c) => star(c, 11, 11, 10)));
const arrowPic = {}; for (const k in KITCOL) arrowPic[k] = cache(() => stamp(76, 50, (c) => { c.scale(1.08, 1.08); c.beginPath(); c.moveTo(4, 14); c.lineTo(36, 14); c.lineTo(36, 3); c.lineTo(66, 23); c.lineTo(36, 43); c.lineTo(36, 32); c.lineTo(4, 32); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#2a120a'; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4.5; c.stroke(); c.fillStyle = KITCOL[k]; c.fill(); }));

/* ---------- the roof picture on the screen ----------
   The game counts in flat roof units: the outside edge of the stone rim is x = -388 to 388 and y = -200 (far) to 200 (near).
   sx and sy turn that into the slanted roof of the picture: far things are smaller and closer together. */
const FULL = { A: 388, B: 200 }, PX = .585, RIM = { x: 721, y0: 8, y1: 455, far: 517.5, near: 712 }, CX = 480, MIDY = 308, K = .7;
const GEO = { g: 1, top: 0, k: 1 }, FAR = RIM.far / RIM.near, FA = 1 / FAR;
/* how wide the roof is at depth y, 1 at the near edge */
const wide = (y) => 1 / (FA - (FA - 1) * clamp((y / (FULL.B * GEO.g) + 1) / 2, -.5, 1.5));
const sx = (x, y) => CX + x * PX * RIM.near / FULL.A * wide(y);
const sy = (y) => GEO.top + (wide(y) - FAR) / (1 - FAR) * (RIM.y1 - RIM.y0) * PX * GEO.g;
/* size of people and things at depth y */
const near = (y) => wide(y) * 1.12;
function setRoof(g) { GEO.g = g; GEO.top = 0; GEO.top = MIDY - sy(0) - (1 - g) * 6; }
/* the edge of what is left of the roof. A whole roof has sharp corners like the picture, a broken one is round and rough */
function rim(F, a, grow = 0) { const u = Math.cos(a), v = Math.sin(a), p = F.n ? 4 : 14, r = 1 / Math.pow(Math.abs(u) ** p + Math.abs(v) ** p, 1 / p); return [u * r * (F.A + grow), v * r * (F.B + grow)]; }
function roofPath(c, F, dy = 0, rough = 1, n = 64) { c.beginPath(); let s = 11; for (let i = 0; i < n; i++) { const [x, y] = rim(F, i * TAU / n); s = (s * 16807) % 2147483647; const k = rough ? 1 - (s / 2147483647) * .055 : 1; c.lineTo(sx(x * k, y * k), sy(y * k) + dy); } c.closePath(); }

const cityPic = cache(() => stamp(W, H, (c) => { c.imageSmoothingQuality = 'high'; c.fillStyle = '#1c0c07'; c.fillRect(0, 0, W, H); const q = IMG['a-cati'], k = 960 / 1440, h = 630 * k; if (has('a-cati')) c.drawImage(q, 0, 0, 1440, 630, 0, 0, W, h); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(18,8,12,.18)'); g.addColorStop(.42, 'rgba(20,8,8,.12)'); g.addColorStop(.7, 'rgba(24,9,6,.55)'); g.addColorStop(.79, 'rgba(24,10,6,1)'); g.addColorStop(1, 'rgba(12,5,4,1)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }));
const roofAt = (c, dy = 0) => { const s = PX * GEO.g, i = IMG['a-cati-ust']; if (has('a-cati-ust')) c.drawImage(i, CX - RIM.x * s, GEO.top - RIM.y0 * s + dy, i.width * s, i.height * s); };
/* brick wall cut out of the same picture, from height y down to the bottom of the screen */
function wallAt(c, y, x0, x1) { const s = PX * GEO.g, i = IMG['a-cati-ust'], y0 = 516, h = 168, x = CX - RIM.x * s; c.save(); c.beginPath(); c.rect(x0, y - 2, x1 - x0, H); c.clip(); for (let n = 0; y + n * h * s < H; n++) c.drawImage(i, 60, y0, 1320, h, x + 60 * s, y + n * h * s, 1320 * s, h * s + 1); const g = c.createLinearGradient(0, y, 0, y + 260); g.addColorStop(0, 'rgba(20,8,5,.1)'); g.addColorStop(1, 'rgba(20,8,5,.8)'); c.fillStyle = g; c.fillRect(x0, y - 2, x1 - x0, H); c.restore(); }
function paintRoof(c, F) {
  if (!has('a-cati-ust')) return; c.save(); c.imageSmoothingQuality = 'high'; const s = PX * GEO.g;
  if (!F.n) { const b = GEO.top + (684 - RIM.y0) * s; if (b < H) wallAt(c, b - 2, CX - (RIM.x - 75) * s, CX + (1362 - RIM.x) * s); roofAt(c); }
  else {
    // what is left after pieces broke away: the same picture with a rough edge, its thickness, and the wall under it
    const q = F.A * .8, y1 = sy(F.B * .97), x0 = sx(-q, F.B), x1 = sx(q, F.B); wallAt(c, y1, x0, x1);
    c.save(); roofPath(c, F, 17); c.clip(); roofAt(c, 17); c.fillStyle = 'rgba(38,18,10,.62)'; c.fillRect(0, 0, W, H); c.restore(); c.save(); roofPath(c, F); c.clip(); roofAt(c); c.restore(); roofPath(c, F); c.strokeStyle = 'rgba(255,236,204,.75)'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke();
  }
  if (F.hole) {
    const ringAt = (R, k, dy = 0) => { c.beginPath(); let s = 5; for (let i = 0; i < 40; i++) { const a = i * TAU / 40; s = (s * 16807) % 2147483647; const r = R * (1 + (s / 2147483647) * k); c.lineTo(sx(Math.cos(a) * r, Math.sin(a) * r), sy(Math.sin(a) * r) + dy); } c.closePath(); };
    c.save(); ringAt(F.hole, .1); c.fillStyle = '#0d0504'; c.fill(); c.clip(); const y = sy(-F.hole); wallAt(c, y + 12, CX - 150, CX + 150); const g = c.createLinearGradient(0, y, 0, y + 110); g.addColorStop(0, 'rgba(10,4,3,.15)'); g.addColorStop(.75, 'rgba(10,4,3,.96)'); c.fillStyle = g; c.fillRect(CX - 160, y, 320, 200); c.beginPath(); c.rect(0, 0, W, H); c.restore(); c.save(); ringAt(F.hole, .1); c.strokeStyle = 'rgba(48,26,16,.9)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#ffe6bd'; c.lineWidth = 3; c.stroke(); c.restore();
  }
  c.restore();
}
const wholeRoof = cache(() => stamp(W, H, (c) => paintRoof(c, { A: FULL.A, B: FULL.B, n: 0 })));
/* pieces of the roof that fly off: cut out of the picture too */
const chunk = [[250, 70], [820, 140], [560, 260], [980, 440], [420, 450]].map(([x, y]) => cache(() => stamp(64, 58, (c) => { if (!has('a-cati-ust')) return; const p = (dy) => { c.beginPath(); for (const [a, b] of [[4, 14], [22, 3], [44, 5], [60, 18], [54, 36], [34, 44], [12, 38]]) c.lineTo(a, b + dy); c.closePath(); }; c.fillStyle = '#3a2419'; p(11); c.fill(); c.fillStyle = '#57382a'; p(6); c.fill(); p(0); c.save(); c.clip(); c.drawImage(IMG['a-cati-ust'], x, y, 128, 96, 0, 0, 64, 48); c.restore(); })));
