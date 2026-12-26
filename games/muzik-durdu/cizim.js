'use strict';
/* Müzik Durdu: pictures, the loudspeaker and all sounds. Every picture is a real one from resim/, only lights, marks and shadows are painted here. */
const PICT = ['a-sinif', 'hoparlor', 'osuruk-yastigi', 'sandalye-tahta', 'sandalye-kral', 'sandalye-ofis', 'terlik', 'kedi', 'fes', 'ayi-pati', 'bal-kupu', 'ordek', 'kaz', 'trambolin', 'mancinik', 'mancinik-kol', 'inek-saskin', 'koyun', 'baklava', 'kopuk'];
/* the same picture in another colour, shape and light stay */
const dye = (name, w, h, col, op = 'color', much = .8) => cache(() => stamp(w, h, (c) => { const i = IMG[name]; if (!has(name)) return; c.drawImage(i, 0, 0, w, h); c.globalCompositeOperation = op; c.globalAlpha = much; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0, w, h); }));
/* a piece of a picture, in picture pixels, made k times as big. round: only the circle inside */
const part = (name, x, y, w, h, k, round) => cache(() => stamp(w * k, h * k, (c) => { const i = IMG[name]; if (!has(name)) return; if (round) { c.beginPath(); c.arc(w * k / 2, h * k / 2, w * k / 2, 0, TAU); c.clip(); } c.drawImage(i, x, y, w, h, 0, 0, w * k, h * k); }));

/* ---------- things to sit on ---------- w x h stage units, seat = height of the seat above the floor, sx = middle of the seat from the middle of the picture */
const chair = (ad, fiyat, name, w, h, seat, sx = 0, col = null) => ({ ad, fiyat, w, h, seat, sx, pic: col ? dye(name, w, h, col) : pic(name, w, h, null, 1) });
const CHAIRS = {
  tahta: chair('Tahta', 0, 'sandalye-tahta', 98, 132, 63, 3), pembe: chair('Pembe', 30, 'sandalye-tahta', 98, 132, 63, 3, '#ff4fa3'), ofis: chair('Ofis', 40, 'sandalye-ofis', 88, 134, 68),
  bal: chair('Bal küpü', 70, 'bal-kupu', 88, 104, 72, -2), trambolin: chair('Trambolin', 100, 'trambolin', 124, 54, 42), ordek: chair('Ördek', 130, 'ordek', 106, 101, 52, 14), baklava: chair('Baklava', 180, 'baklava', 116, 92, 60), koyun: chair('Koyun', 250, 'koyun', 124, 93, 74, -8)
};
const KRAL = chair('', 0, 'sandalye-kral', 126, 155, 62, 10), yastik = pic('osuruk-yastigi', 74, 41);
const duck = pic('ordek', 66, 63), kedi = pic('kedi', 118, 72), kediYuz = pic('kedi', 150, 92), fes = pic('fes', 56, 43), kaz = pic('kaz', 186, 144), terlik = pic('terlik', 204, 90), pati = pic('ayi-pati', 372, 166), tramp = pic('trambolin', 170, 75), inek = pic('inek-saskin', 240, 186);
const MK = .5, manc = pic('mancinik', 477 * MK, 387 * MK), kol = pic('mancinik-kol', 471 * MK, 198 * MK), gaz = dye('kopuk', 74, 74, '#8fd62a', 'color', .85), toz = pic('kopuk', 60, 60);

/* ---------- marks, lights ---------- */
const MARK = {}; const mark = (kit, no) => (MARK[kit + no] ||= cache(() => stamp(40, 40, (c) => { c.lineJoin = 'round'; for (const [w, col] of [[9, '#fff'], [0, KITCOL[kit]]]) { c.beginPath(); c.moveTo(8, 7); c.lineTo(32, 7); c.lineTo(20, 32); c.closePath(); if (w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); } else { c.fillStyle = col; c.fill(); } } if (no) text(c, no, 20, 15, 14, '#fff', 'center', null); })));
const RINGS = {}; const footRing = (kit) => (RINGS[kit] ||= cache(() => stamp(110, 42, (c) => { c.fillStyle = KITCOL[kit]; c.globalAlpha = .4; c.beginPath(); c.ellipse(55, 21, 49, 16, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); c.strokeStyle = KITCOL[kit]; c.lineWidth = 4; c.stroke(); })));
const yildizP = cache(() => stamp(18, 18, (c) => star(c, 9, 9, 8.5)));
const shadowP = cache(() => stamp(80, 20, (c) => softShadow(c, 40, 10, 38, 9, .5)));
const noteP = ['#ffd23e', '#7be495', '#ff8fc0', '#7fe3ff'].map((col) => cache(() => stamp(34, 42, (c) => { c.scale(1.3, 1.3); c.fillStyle = col; c.strokeStyle = col; c.beginPath(); c.ellipse(8, 25, 7, 5.5, -.4, 0, TAU); c.fill(); c.lineWidth = 4; c.beginPath(); c.moveTo(14, 24); c.lineTo(14, 4); c.quadraticCurveTo(24, 8, 23, 17); c.stroke(); })));
/* the key of a player, up or down, only a hint */
const TUS = {}; const keyCap = (t, kit, dn) => (TUS[t + kit + dn] ||= cache(() => stamp(52, 58, (c) => { const y = dn ? 9 : 0; c.fillStyle = '#1b0d06'; c.beginPath(); c.roundRect(0, y, 52, 58 - y, 12); c.fill(); c.fillStyle = shade(KITCOL[kit], -.35); c.beginPath(); c.roundRect(3, 12, 46, 43, 10); c.fill(); c.fillStyle = dn ? KITCOL[kit] : '#fff'; c.beginPath(); c.roundRect(3, y + 3, 46, 41, 10); c.fill(); text(c, t, 26, y + 25, 26, dn ? '#fff' : '#2a140a', 'center', null); })));

/* ---------- the room: chalk lines on the wooden floor show where everybody runs ---------- */
function chalk(c) { c.lineCap = 'round'; for (const [d, w, a, dash] of [[34, 5, .3, []], [-40, 5, .3, []], [0, 3, .22, [14, 20]]]) { c.strokeStyle = `rgba(255,232,200,${a})`; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); c.ellipse(CX, CY, RX + d * 1.35, RZ * K + d * .62, 0, 0, TAU); c.stroke(); } c.setLineDash([]); }
/* the record under the chairs. Its label is the cone of the loudspeaker */
const plakP = cache(() => stamp(460, 460, (c) => { c.fillStyle = '#121016'; c.beginPath(); c.arc(230, 230, 228, 0, TAU); c.fill(); c.lineWidth = 2; for (let r = 92; r < 222; r += 9) { c.strokeStyle = r % 27 < 9 ? 'rgba(255,200,140,.2)' : 'rgba(255,255,255,.08)'; c.beginPath(); c.arc(230, 230, r, 0, TAU); c.stroke(); } c.fillStyle = 'rgba(255,215,170,.13)'; for (const a of [.4, .4 + PI]) { c.beginPath(); c.moveTo(230, 230); c.arc(230, 230, 224, a, a + .5); c.fill(); } })), etiketP = cache(() => stamp(164, 164, (c) => { c.fillStyle = '#ff7a2b'; c.beginPath(); c.arc(82, 82, 80, 0, TAU); c.fill(); c.fillStyle = '#25b5bd'; c.fillRect(4, 74, 26, 16); c.fillRect(134, 74, 26, 16); c.drawImage(hAgiz(), 24, 24, 116, 116); }));
const buzP = cache(() => stamp(900, 218, (c) => { const g = c.createLinearGradient(0, 0, 0, 218); g.addColorStop(0, 'rgba(150,215,245,.6)'); g.addColorStop(1, 'rgba(225,247,255,.8)'); c.fillStyle = g; c.beginPath(); c.ellipse(450, 109, 446, 107, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.lineCap = 'round'; for (const [x, y, l] of [[150, 70, 60], [180, 82, 26], [560, 36, 70], [690, 150, 60], [720, 162, 24], [290, 176, 50]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y - l * .26); c.stroke(); } }));

/* ---------- clouds of gas and dust made of one real puff ---------- */
const GAS = [];
function gas(x, y, n, sp = 5, p = gaz, big = 1) { for (let i = 0; i < n && GAS.length < 26; i++) { const a = i * TAU / n + rnd(-.3, .3); GAS.push({ x, y, vx: Math.cos(a) * rnd(.4, 1) * sp, vy: Math.sin(a) * rnd(.3, .6) * sp - .6, t: 0, m: rnd(30, 52), s: rnd(.6, 1.2) * big, p }); } }
function gasStep() { for (let i = GAS.length; i--;) { const g = GAS[i]; g.x += g.vx; g.y += g.vy; g.vx *= .94; g.vy *= .94; if (++g.t > g.m) { GAS[i] = GAS[GAS.length - 1]; GAS.pop(); } } }
function drawGas(c) { for (const g of GAS) { const k = g.t / g.m; c.globalAlpha = .85 * (1 - k * k); { const p = g.p(), w = p.w * g.s * (.4 + 1.1 * Math.sqrt(k)); c.drawImage(p, g.x - w / 2, g.y - w / 2, w, w); } } c.globalAlpha = 1; }

/* ---------- the loudspeaker: body, two boots, two eyes and the mouth move by themselves, all cut from one picture (249 x 440) ---------- */
const HK = .53, HW = 249 * HK, HH = 440 * HK, HY = 331, AGIZ = [128 * HK - HW / 2, 237 * HK - HH];
const hGovde = part('hoparlor', 0, 0, 249, 366, HK), hBot = [part('hoparlor', 18, 352, 92, 88, HK), part('hoparlor', 142, 352, 98, 88, HK)], hAgiz = part('hoparlor', 38, 147, 180, 180, HK, 1), hGoz = [part('hoparlor', 38, 53, 82, 82, HK, 1), part('hoparlor', 134, 50, 82, 82, HK, 1)], ayak = [part('hoparlor', 18, 360, 92, 80, .42), part('hoparlor', 142, 360, 98, 80, .42)];
/* the body leaning by i steps, ready turned: turning a big picture every frame is what costs most */
const LEAN = .03, eg = {}, hEgik = (i) => (eg[i] ||= { pic: cache(() => stamp(HW + 44, 366 * HK + 12, (c) => { c.translate((HW + 44) / 2, 366 * HK + 6); c.rotate(i * LEAN); c.drawImage(hGovde(), -HW / 2, -366 * HK, HW, 366 * HK); })) });
const NOTES = [];
function speaker(c) {
  const b = M.beat * PI, play = (M.ph === 'cal' || M.ph === 'gel') && !M.fakeT, T = Loop.tick; let hop = 0, tilt = 0, sy = 1, sx = 1, eye = 1, mouth = 1, x = CX, b0 = 0, b1 = 0;
  if (play) { const w = Math.sin(b); hop = Math.abs(w) * 11; tilt = w * .09; b0 = w > 0 ? w * 16 : 0; b1 = w < 0 ? -w * 16 : 0; sy = 1 - M.pump * .07; sx = 1 + M.pump * .08; mouth = 1 + M.pump * .2; eye = 1 + M.pump * .1; }
  else if (M.shock > 0) { const q = M.shock / M.shock0; const u = (1 - q) * 60; sy = 1 - Math.exp(-u * .07) * Math.cos(u * .22) * .3; sx = 2 - sy; eye = 1 + Math.min(1, q * 2) * .42; mouth = .72; tilt = M.fakeT ? .13 : -.05; if (q > .5) x += rnd(-2.5, 2.5); }
  else if (M.ph === 'dur') { tilt = Math.sin(T * .05) * .05; eye = 1.12; b1 = Math.max(0, Math.sin(T * .35)) * 9; mouth = .85; }
  else { const w = Math.abs(Math.sin(T * .3)); hop = w * 9; mouth = 1 + w * .15; sy = 1 - w * .04; }
  if (M.gulp) { const w = Math.sin(M.gulp * .5); mouth = 1.25 + w * .2; sy *= 1 + w * .1; sx *= 1 - w * .08; }
  if (M.yut) { mouth = 1.35; tilt = 0; eye = 1.3; }
  for (const i of [0, 1]) { const p = hBot[i](), u = i ? b1 : b0; c.drawImage(p, x + (i ? 142 : 18) * HK - HW / 2, HY - p.h - u, p.w, p.h); }
  { const l = hEgik(clamp(Math.round(tilt / LEAN), -4, 4)); sx = Math.round(sx * 28) / 28; sy = Math.round(sy * 28) / 28; const w = Math.round((HW + 44) * sx * scale), h = Math.round((366 * HK + 12) * sy * scale); c.drawImage(Math.abs(sy - 1) < .08 ? readySeat(l, w, h, 1) : l.pic(), dot(x - w / scale / 2), dot(HY - 74 * HK - hop + 6 * sy - h / scale), w / scale, h / scale); }
  c.save(); c.translate(x, HY - 74 * HK - hop); c.scale(sx, sy); c.rotate(tilt); c.translate(0, 74 * HK);
  if (Math.abs(mouth - 1) > .03) put(c, hAgiz(), AGIZ[0], AGIZ[1], 0, mouth); if (eye > 1.05) { put(c, hGoz[0](), 79 * HK - HW / 2, 94 * HK - HH, 0, eye); put(c, hGoz[1](), 175 * HK - HW / 2, 91 * HK - HH, 0, eye); } c.restore();
  if (M.notes) { M.notes = 0; if (NOTES.length < 8) NOTES.push({ x: CX + rnd(-30, 30), y: HY + AGIZ[1] - 20, vx: pick([-1, 1]) * rnd(1.6, 3.4), t: 0, k: (Math.random() * 4) | 0 }); }
  for (let i = NOTES.length; i--;) { const n = NOTES[i]; n.t++; n.x += n.vx; n.y -= 1.1 - Math.sin(n.t * .2); if (!play) n.y += 8; if (n.t > 74 || n.y > 360) { NOTES.splice(i, 1); continue; } c.drawImage(noteP[n.k](), n.x - 17, n.y - 21, 34, 42); }
}

/* ---------- sounds: everything the game plays is in this one list ---------- */
Object.assign(Snd, {
  scratch() { this.tone(260, 1500, .07, 'sawtooth', .16); this.tone(1500, 130, .22, 'sawtooth', .18, .07); this.noise(.09, .4, 1200, 5200, 'bandpass', 1.6); this.noise(.24, .45, 4600, 500, 'bandpass', 1.6, .08); },
  stutter() { for (let i = 0; i < 4; i++) { this.tone(700, 300, .05, 'square', .09, i * .075); this.noise(.04, .3, 3000, 900, 'bandpass', 1.5, i * .075); } },
  squeak(v = 1) { this.tone(780, 1450, .07, 'triangle', .16 * v); this.tone(1350, 820, .09, 'triangle', .13 * v, .08); this.noise(.05, .2 * v, 700); },
  fart(d = .7) { let t = 0; while (t < d) { const k = t / d; this.tone(rnd(88, 128) * (1 - k * .35), 52, .055, 'sawtooth', .3 * (1 - k * .5), t); t += rnd(.024, .045) * (1 + k); } this.noise(d, .13, 420, 170, 'bandpass', 2); },
  burp() { for (let i = 0; i < 11; i++) this.tone(125 - i * 5, 64, .06, 'sawtooth', .22, i * .036); },
  meow() { this.tone(520, 980, .14, 'sawtooth', .11); this.tone(980, 430, .3, 'sawtooth', .12, .14); this.noise(.3, .2, 3500, 1500, 'bandpass', 1, .1); },
  quack() { for (const at of [0, .15]) { this.tone(620, 420, .1, 'sawtooth', .14, at); this.tone(930, 640, .09, 'square', .05, at); this.noise(.08, .16, 1500, 900, 'bandpass', 3, at); } },
  honk() { for (const at of [0, .2, .36]) { this.tone(410, 300, .13, 'sawtooth', .16, at); this.tone(560, 430, .12, 'square', .05, at); } },
  slide() { this.tone(1500, 240, .95, 'sine', .13); },
  moo() { this.tone(150, 205, .3, 'sawtooth', .2); this.tone(205, 118, .6, 'sawtooth', .22, .3); this.noise(.8, .1, 500, 260, 'bandpass', 3); },
  roar() { this.noise(.5, .5, 500, 180, 'bandpass', 2); this.tone(130, 60, .5, 'sawtooth', .22); },
  zip() { this.tone(200, 1900, .28, 'sine', .15); this.noise(.25, .16, 700, 4200, 'bandpass', 1); }, suck() { this.noise(.8, .3, 400, 2600, 'bandpass', 1.4, 0, .5); },
  pop() { this.tone(900, 90, .07, 'square', .14); this.noise(.06, .35, 2600); },
  ping() { this.tone(2100, 2090, .5, 'sine', .09); this.tone(3150, 3140, .35, 'sine', .05, .04); },
  ayy() { this.tone(440, 1050, .1, 'sawtooth', .1); this.tone(1050, 780, .3, 'sawtooth', .1, .1); }, face() { this.tone(230, 60, .14, 'sine', .4); this.noise(.12, .35, 1500, 300); this.noise(.3, .1, 900, 300, 'bandpass', 1, .1); },
  ups() { this.tone(330, 520, .08, 'triangle', .1); }
});
/* loud for the people who play, soft for the helpers: me = 1 or 0 */
const Au = {
  stop() { Snd.scratch(); }, dark() { Snd.scratch(); Snd.buzzer(); }, fake() { Snd.stutter(); }, go() { Ses.count(0); },
  crouch(me) { if (me) Snd.ups(); }, dive(me) { if (me) Ses.jump(.6); else Snd.throw(); }, elbow(me) { if (me) Ses.slam(.85); else Ses.hit(.45); }, bump() { Snd.bonk(); }, crash() { Ses.hit(1); Snd.bonk(); }, land(v = 1) { Snd.land(v); },
  sit(me) { Snd.squeak(me ? 1 : .45); if (me) Snd.pop(); }, flop(me) { if (me) { Snd.face(); Ses.ooh(.5); } else Snd.land(1); }, full() { Ses.bounce(.8); }, fight() { Ses.hit(.8); }, push(n) { Ses.combo(Math.min(12, n + 1)); }, shove() { Ses.slam(.6); Snd.squeak(); },
  launch() { Ses.bounce(1); Snd.zip(); }, fart() { Snd.fart(1); }, duck() { Snd.quack(); }, cat() { Snd.meow(); }, hop() { Snd.ups(); }, spin() { Snd.zip(); }, swap() { Ses.bounce(.9); }, dance() { Snd.squeak(.5); }, coin() { Ses.coin(); },
  point() { Ses.cheer(1); }, end() { Snd.buzzer(); }, gone() { Snd.pop(); },
  fall() { Snd.slide(); }, thud() { Ses.slam(1); }, smack() { Ses.slam(1); Snd.splat(); }, tramp(n) { Ses.bounce(.8, .85 + n * .2); }, roar() { Snd.roar(); }, scream() { Snd.ayy(); }, honk() { Snd.honk(); }, creak() { Snd.tone(210, 260, .07, 'sawtooth', .07); }, shot() { Ses.boom(.9); Snd.zip(); }, ping() { Snd.ping(); }, moo() { Snd.moo(); }, suck() { Snd.suck(); }, gulp() { Snd.pop(); }, burp() { Snd.burp(); }
};
