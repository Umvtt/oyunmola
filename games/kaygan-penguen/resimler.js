/* Pictures of Kaygan Penguen. Every object has a stand-in that is painted once; the real picture from resim/ replaces it by itself. */

/* the pictures that are in resim/. A new one (balik-bomba, sapka-koni, penguen-turuncu from the 3D notebook ...) only has to be added here */
const READY = ['a-buz', 'hedef', 'kardan-adam', 'penguen-turuncu-duz', 'penguen-mavi-duz', 'fok-duz'];

/* ---------- things that turn: penguins and the seal ----------
   The real art, best first. Whatever is in resim/ is used:
   1. resim/<name>.webp from the 3D notebook: 32 square pictures in rows of 8, or one row of N. Picture 0 looks to the right and each next one is turned a bit clockwise. If it turns the other way set TURN.way to -1; if it starts elsewhere set TURN.first (in turns, .25 = starts looking down)
   2. resim/<name>-duz.webp: one flat picture seen from above with the head pointing down, turned here */
const TURN = { way: 1, first: 0, steps: 48 };
/* size = the square the picture is made for, box = the part of it that is never empty: only that part is kept, which is quicker to paint. wide = width of the flat picture, extra(c) paints a hat on it */
function turner(name, size, box, wide, paint) {
  const [bx, by, bw, bh] = box;
  let pics = {}, no = -1, src = null; const glow = /turuncu/.test(name) ? '#ff8a2b' : /mavi/.test(name) ? '#2fe6f5' : ''; // a rim of light in the team colour
  return (a, pose = 0, hat = 'yok') => {
    const i = IMG[name], grid = has(name) && (i.width === i.height * 2 ? 8 : i.width >= i.height * 3 ? Math.round(i.width / i.height) : 0), flat = !grid && has(name + '-duz'), many = grid === 8 ? 32 : grid || (flat ? TURN.steps : 24);
    if (no !== sizeNo || src !== i) { pics = {}; no = sizeNo; src = i; }
    let t = a / TAU; if (grid) t = (t - TURN.first) * TURN.way; if (grid || flat) pose = 0; else hat = 'yok'; // the real art has one pose
    const n = ((Math.round(t * many) % many) + many) % many, k = n + pose * many + hat;
    return (pics[k] ||= stamp(bw, bh, (c) => {
      c.translate(-bx, -by);
      if (grid) { const h = i.width / grid; c.drawImage(i, (n % grid) * h, ((n / grid) | 0) * h, h, h, 0, 0, size, size); return; }
      c.translate(size / 2, size / 2);
      if (flat) { const f = IMG[name + '-duz'], z = wide / f.width; c.rotate(n / many * TAU - PI / 2); if (glow) { c.shadowColor = glow; c.shadowBlur = 5 * scale; } for (let q = glow ? 3 : 1; q--;) c.drawImage(f, -wide / 2, -f.height * z / 2, wide, f.height * z); c.shadowBlur = 0; c.shadowColor = 'transparent'; if (hat !== 'yok') { c.translate(0, -wide * .16); c.scale(wide / 58, wide / 58); c.drawImage(hatPic[hat](), -30, -34, 60, 60); } } else paint(c, n / many * TAU, pose);
    }));
  };
}
/* true when the penguins are real pictures: hats are then part of the picture */
const flatPen = () => has('penguen-turuncu') || has('penguen-turuncu-duz');

/* ---------- stand-ins built from glossy balls in space, so every angle looks right ----------
   f = forward, s = to its right, u = up. The camera looks down at a slant. */
const TILT = .8, UPW = .66;
function solid(c, a, parts) {
  const C = Math.cos(a), S = Math.sin(a), at = (f, s, u) => [f * C - s * S, (f * S + s * C) * TILT - u * UPW, (f * S + s * C) * UPW + u * TILT];
  parts.map((p) => { const [x, y, z] = at(p.f, p.s || 0, p.u); return { ...p, x, y, z: z + (p.z || 0) }; }).sort((p, q) => p.z - q.z).forEach((p) => {
    if (p.eye) { const [x2, y2, z2] = at(p.f - 5, p.s * .6, p.u - 2); if (p.z < z2 - .5) return; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(p.x, p.y, p.r, p.r * 1.12, 0, 0, TAU); c.fill(); c.fillStyle = '#1b0d06'; c.beginPath(); c.arc(p.x + (p.x - x2) * .12, p.y + (p.y - y2) * .12, p.r * .56, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x - p.r * .2, p.y - p.r * .3, p.r * .22, 0, TAU); c.fill(); return; }
    gBall(c, p.x, p.y, p.r, p.c, p.ry || p.r);
  });
}
const DARK = '#2a2f45', WHITE = '#f6f1ea', BEAK = '#ffa51f';
/* pose 0 stands, pose 1 slides on the belly, pose 2 stands with the wings up; 3 to 5 are the same without the woolly hat, for penguins that wear a bought one */
/* body in the team colour, dark head, pale scarf */
function penguin(c, a, pose, col, gold) {
  const bare = pose > 2; pose %= 3;
  const H = gold ? '#ffd24a' : DARK, D = gold ? '#e8a51c' : col, w = [], line = (n, f) => { for (let i = 0; i < n; i++) w.push(f(i / (n - 1))); };
  if (pose === 1) {
    for (const s of [-1, 1]) { w.push({ f: -23, s: s * 7, u: 4, r: 5, c: BEAK }, { f: -19, s: s * 7, u: 5, r: 4, c: BEAK }); line(5, (k) => ({ f: 3 - k * 9, s: s * (15 + k * 13), u: 9 + k * 5, r: 5.5 - k * 2, c: D })); }
    w.push({ f: -8, u: 12, r: 16, c: D }, { f: 2, u: 12, r: 17.5, c: D }, { f: 6, u: 7, r: 16, c: WHITE }); line(11, (k) => ({ f: 13, s: Math.sin((k - .5) * PI) * 13, u: 14 + Math.cos((k - .5) * PI) * 9, r: 4.6, c: '#fff4e4', z: 2 }));
    w.push({ f: 22, u: 19, r: 13.5, c: H }, { f: 27, s: -5, u: 19, r: 8, c: WHITE }, { f: 27, s: 5, u: 19, r: 8, c: WHITE }, { f: 37, u: 17, r: 4.6, c: BEAK }, { f: 41, u: 16, r: 3, c: BEAK }, { f: 32, s: -6, u: 26, r: 5, eye: 1, z: 9 }, { f: 32, s: 6, u: 26, r: 5, eye: 1, z: 9 }); if (!bare) w.push({ f: 16, u: 26, r: 11.5, c: col, z: 4 }, { f: 10, u: 34, r: 5, c: '#ffffff', z: 6 });
  } else {
    for (const s of [-1, 1]) { w.push({ f: 8, s: s * 8, u: 1, r: 5.5, c: BEAK }, { f: 13, s: s * 9, u: 1, r: 4, c: BEAK }); line(5, (k) => pose ? { f: 0, s: s * (17 + k * 12), u: 27 + k * 14, r: 5.5 - k * 2, c: D } : { f: -1, s: s * (17 + k * 4), u: 27 - k * 16, r: 5.5 - k * 1.6, c: D }); }
    w.push({ f: -3, u: 17, r: 19, c: D }, { f: -2, u: 26, r: 16, c: D }, { f: 5, u: 16, r: 16.5, c: WHITE }, { f: 4, u: 25, r: 12.5, c: WHITE }); line(17, (k) => ({ f: Math.cos(k * TAU) * 11, s: Math.sin(k * TAU) * 13, u: 35, r: 4.8, c: '#fff4e4' }));
    w.push({ f: 0, u: 48, r: 15.5, c: H }, { f: 6, s: -5, u: 46, r: 9, c: WHITE }, { f: 6, s: 5, u: 46, r: 9, c: WHITE }, { f: 15, u: 42, r: 5, c: BEAK }, { f: 20, u: 41, r: 3.2, c: BEAK }, { f: 13, s: -6.5, u: 51, r: 5.6, eye: 1, z: 9 }, { f: 13, s: 6.5, u: 51, r: 5.6, eye: 1, z: 9 }); if (!bare) w.push({ f: -3, u: 57, r: 13, c: col, z: 3 }, { f: -5, u: 71, r: 5.5, c: '#ffffff', z: 4 });
  }
  solid(c, a, w);
}
function seal(c, a) {
  const D = '#7d8aa3', w = []; for (const s of [-1, 1]) w.push({ f: -52, s: s * 10, u: 5, r: 8, c: '#5b6780' }, { f: -60, s: s * 16, u: 5, r: 6, c: '#5b6780' }, { f: 14, s: s * 32, u: 6, r: 9, c: '#5b6780' }, { f: 9, s: s * 40, u: 5, r: 7, c: '#5b6780' });
  w.push({ f: -40, u: 12, r: 13, c: D }, { f: -24, u: 17, r: 20, c: D }, { f: -4, u: 21, r: 27, c: D }, { f: 14, u: 22, r: 26, c: D }, { f: 16, u: 14, r: 23, c: '#c9d0dc' }, { f: 32, u: 40, r: 20, c: D }, { f: 45, s: -6, u: 34, r: 9, c: '#e6e9ef' }, { f: 45, s: 6, u: 34, r: 9, c: '#e6e9ef' }, { f: 53, u: 38, r: 4, c: '#1b0d06', z: 8 }, { f: 44, s: -9, u: 47, r: 6, eye: 1, z: 12 }, { f: 44, s: 9, u: 47, r: 6, eye: 1, z: 12 });
  solid(c, a, w);
}
/* what the two teams throw */
const PBOX = [6, 6, 100, 100];
const PENG = [turner('penguen-turuncu', 112, PBOX, 98, (c, a, p) => { c.translate(0, 14); penguin(c, a, p, '#ff6a14'); }), turner('penguen-mavi', 112, PBOX, 98, (c, a, p) => { c.translate(0, 14); penguin(c, a, p, '#18c3d6'); })];
const GOLD = [0, 1].map((k) => turner('penguen-altin-' + (k ? 'mavi' : 'turuncu'), 112, PBOX, 98, (c, a, p) => { c.translate(0, 14); penguin(c, a, p, k ? '#18c3d6' : '#ff6a14', 1); }));
const SEAL = turner('fok', 170, [0, 0, 170, 170], 156, (c, a) => { c.translate(0, 16); seal(c, a); });

/* ---------- flat things ---------- */
const PLATE = 82;
const platePic = pic('hedef', PLATE * 2, PLATE * 2, (c) => {
  const m = PLATE; c.translate(m, m); const g = c.createRadialGradient(-20, -26, 8, 0, 0, m); g.addColorStop(0, '#6d4a86'); g.addColorStop(.74, '#3c2456'); g.addColorStop(.81, '#1d0f2e'); g.addColorStop(.85, '#ffe08a'); g.addColorStop(.93, '#e0a526'); g.addColorStop(1, '#7d4d0a'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, m - 1, 0, TAU); c.fill();
  for (let i = 0; i < 7; i++) { c.save(); if (i) { c.rotate((i - 1) * TAU / 6 + .3); c.translate(40, 0); c.rotate(PI / 2 + .25); } fish(c, 0, 0, i ? .85 : 1); c.restore(); }
});
function fish(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); const g = c.createLinearGradient(0, -10, 0, 10); g.addColorStop(0, '#e9f6ff'); g.addColorStop(.5, '#8fb9d8'); g.addColorStop(1, '#4a7296'); c.fillStyle = g; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-24, -9); c.lineTo(-22, 0); c.lineTo(-24, 9); c.closePath(); c.fill(); c.beginPath(); c.ellipse(0, 0, 18, 9, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(1, -4, 11, 2.4, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(11, -2, 3.6, 0, TAU); c.fill(); c.fillStyle = '#1b0d06'; c.beginPath(); c.arc(11.8, -2, 1.9, 0, TAU); c.fill(); c.restore(); }
const bombPic = pic('balik-bomba', 74, 60, (c) => { c.translate(37, 34); c.fillStyle = '#c23a1c'; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-35, -14); c.lineTo(-31, 0); c.lineTo(-35, 14); c.closePath(); c.fill(); gBall(c, 0, 0, 23, '#f0472a', 19); gEyes(c, 11, -5, 7, 5, .3); c.strokeStyle = '#ffe08a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, -18); c.quadraticCurveTo(-2, -28, 7, -29); c.stroke(); });
const snowPic = pic('kardan-adam', 74, 96, (c) => { gBall(c, 37, 70, 26, '#eef5ff', 23); gBall(c, 37, 36, 19, '#ffffff'); c.strokeStyle = '#5b3018'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 62); c.lineTo(2, 48); c.moveTo(60, 62); c.lineTo(72, 48); c.stroke(); gEyes(c, 37, 32, 6, 7, .1); c.fillStyle = '#ff8a1f'; c.beginPath(); c.moveTo(35, 38); c.lineTo(55, 43); c.lineTo(35, 45); c.fill(); gBox(c, 22, 5, 30, 15, 4, '#d6402a'); gBox(c, 15, 18, 44, 6, 3, '#d6402a'); }, 1);

/* ---------- hats, seen from above ---------- */
const HATS = { yok: ['Bere', 0], boynuz: ['Boynuz', 30], simit: ['Simit', 50], koni: ['Koni', 60], hasir: ['Hasır', 80], pervane: ['Pervane', 110], disko: ['Disko', 150], tac: ['Taç', 250] };
const cap2 = (c, r, col) => { gBall(c, 0, 0, r, col, r * .86); };
const HATPAINT = {
  yok() {}, boynuz(c) { for (const q of [-1, 1]) { c.fillStyle = '#fff2d0'; c.beginPath(); c.moveTo(q * 11, -2); c.quadraticCurveTo(q * 25, -4, q * 22, -21); c.quadraticCurveTo(q * 16, -10, q * 10, -10); c.fill(); } cap2(c, 15, '#9aa3b4'); gBox(c, -15, 0, 30, 6, 3, '#d9a02a'); gBox(c, -3, -14, 6, 16, 2, '#d9a02a'); },
  simit(c) { c.lineWidth = 8; c.strokeStyle = '#7a3a0c'; c.beginPath(); c.ellipse(0, 1, 13, 10, 0, 0, TAU); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#d98528'; c.beginPath(); c.ellipse(0, 0, 13, 10, 0, 0, TAU); c.stroke(); c.fillStyle = '#ffe9b8'; for (let i = 0; i < 14; i++) c.fillRect(Math.cos(i * 1.7) * 13 - 1, Math.sin(i * 1.7) * 10 - 1 + (i % 3) - 1, 2.6, 1.8); },
  koni(c) { gBox(c, -15, -1, 30, 11, 4, '#ff6a14'); const g = c.createLinearGradient(-10, 0, 10, 0); g.addColorStop(0, '#ff9a4a'); g.addColorStop(1, '#c94a06'); c.fillStyle = g; c.beginPath(); c.moveTo(-11, 5); c.lineTo(-2.5, -22); c.lineTo(2.5, -22); c.lineTo(11, 5); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-8, -4); c.lineTo(-5.5, -12); c.lineTo(5.5, -12); c.lineTo(8, -4); c.fill(); },
  hasir(c) { gBall(c, 0, 2, 23, '#e8bd62', 15); c.strokeStyle = 'rgba(120,70,10,.35)'; c.lineWidth = 1.5; for (const r of [21, 17]) { c.beginPath(); c.ellipse(0, 2, r, r * .65, 0, 0, TAU); c.stroke(); } gBall(c, 0, -3, 12, '#f2cf80', 10); c.strokeStyle = '#c8321e'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(0, 0, 12, 8.5, 0, 0, PI); c.stroke(); },
  pervane(c) { cap2(c, 14, '#f2c41f'); c.fillStyle = '#2f78e0'; c.beginPath(); c.moveTo(0, -12); c.ellipse(0, 0, 5, 12, 0, 0, TAU); c.fill(); },
  disko(c) { gBall(c, 0, -5, 15, '#c9c2e8'); for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) if (i * i + j * j < 7) { c.fillStyle = ['#ff7bd0', '#7be0ff', '#fff6a0', '#ffffff', '#b58cff'][(i * 2 + j * 3 + 20) % 5]; c.globalAlpha = .8; c.fillRect(i * 5.4 - 2.2, j * 5.4 - 7.2, 4.2, 4.2); } c.globalAlpha = 1; },
  tac(c) { const g = c.createLinearGradient(0, -16, 0, 8); g.addColorStop(0, '#fff1a0'); g.addColorStop(1, '#d98a08'); c.fillStyle = g; c.beginPath(); c.moveTo(-14, 6); c.lineTo(-17, -12); c.lineTo(-7, -4); c.lineTo(0, -17); c.lineTo(7, -4); c.lineTo(17, -12); c.lineTo(14, 6); c.quadraticCurveTo(0, 12, -14, 6); c.fill(); for (const [x, q] of [[-8, '#e0301e'], [0, '#18a0e0'], [8, '#e0301e']]) gBall(c, x, 3, 3, q); }
};
const hatPic = Object.fromEntries(Object.keys(HATS).map((k) => [k, pic('sapka-' + k, 60, 60, (c) => { c.translate(30, 34); HATPAINT[k](c); })]));
const hatIcon = (k) => (k === 'yok' ? `<img src="${PENG[0](PI / 2).toDataURL()}" alt="" style="height:46px">` : iconOf(hatPic[k]()));

/* shadow with a coloured disc, tells the teams apart; the bright one is for penguins on the fish */
const disc = [0, 1].map((t) => [.55, .95].map((o) => cache(() => stamp(56, 46, (c) => { c.fillStyle = 'rgba(10,42,64,.3)'; c.beginPath(); c.ellipse(29, 25, 24, 18.5, 0, 0, TAU); c.fill(); c.globalAlpha = o; c.fillStyle = t ? '#19c4d8' : '#ff7a1f'; c.beginPath(); c.ellipse(26, 21, 22, 17.6, 0, 0, TAU); c.fill(); }))));
/* the plate as it lies on the ice, for rounds in which it does not turn */
const flatPlate = cache(() => stamp(PLATE * 2 + 12, (PLATE * 2 + 12) * .8, (c) => { c.scale(1, .8); c.fillStyle = 'rgba(20,50,70,.4)'; c.beginPath(); c.arc(PLATE + 6, PLATE + 10, PLATE + 2, 0, TAU); c.fill(); c.drawImage(platePic(), 6, 0, PLATE * 2, PLATE * 2); }));
/* the ring round the plate, in the colour of the team that is ahead */
const leadRing = [0, 1].map((t) => cache(() => stamp(PLATE * 2 + 30, (PLATE * 2 + 30) * .8, (c) => { c.scale(1, .8); c.strokeStyle = t ? '#19c4d8' : '#ff7a1f'; c.lineWidth = 11; c.beginPath(); c.arc(PLATE + 15, PLATE + 15, PLATE + 7, 0, TAU); c.stroke(); })));
