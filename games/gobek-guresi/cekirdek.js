'use strict';
/* OyunMola core, second version. Canvas loop with slow motion, input, sound, particles, saving and small menu helpers.
   Units: the stage is always 960 x 540, whatever the screen size. */
const W = 960, H = 540, TAU = Math.PI * 2, PI = Math.PI;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const pick = (a) => a[(Math.random() * a.length) | 0], hyp = Math.hypot, sgn = (v) => (v < 0 ? -1 : 1), $ = (s) => document.querySelector(s);
const DEMO = /demo/.test(location.hash + location.search);

/* ---------- saving: only in this browser, nothing is sent anywhere ---------- */
function Save(id, start) {
  const key = 'om2-' + id;
  let d = {};
  try { d = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { /* storage is off: play without saving */ }
  const s = { ...structuredClone(start), ...d };
  Object.defineProperty(s, 'write', { enumerable: false, value() { try { localStorage.setItem(key, JSON.stringify(s)); } catch (e) { /* same */ } } });
  return s;
}
const today = () => { const d = new Date(); return d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); };

/* ---------- pictures ---------- */
const IMG = {};
const load = (names) => Promise.all(names.filter((n) => !IMG[n]).map((n) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => { IMG[n] = i; ok(); }; i.src = 'resim/' + n + '.webp'; })));

/* ---------- stage ---------- */
const cv = document.createElement('canvas'), cx = cv.getContext('2d', { alpha: false });
cv.tabIndex = 0; document.body.prepend(cv);
let scale = 1, cap = 1.5, bgCv = document.createElement('canvas'), bgPaint = null, bgOld = true;
/* a picture painted once at screen size and then reused */
function stamp(w, h, paint) { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w * scale)); k.height = Math.max(1, Math.ceil(h * scale)); k.w = w; k.h = h; const b = k.getContext('2d'); b.imageSmoothingQuality = 'high'; b.setTransform(scale, 0, 0, scale, 0, 0); paint(b); return k; }
const cut = (img, sx, sy, sw, sh, w, h) => stamp(w, h, (b) => img && img.width && b.drawImage(img, sx, sy, sw, sh, 0, 0, w, h));
/* values that depend on the screen size are remade when it changes */
let sizeNo = 0;
function cache(make) { let v, n = -1; return () => { if (n !== sizeNo) { v = make(); n = sizeNo; } return v; }; }
function fit() {
  const k = Math.min(innerWidth / W, innerHeight / H); scale = Math.max(.5, Math.min(k * Math.min(devicePixelRatio || 1, 2), cap));
  cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; cv.width = Math.round(W * scale); cv.height = Math.round(H * scale); sizeNo++; bgOld = true;
  document.documentElement.style.setProperty('--k', k); if (!Loop.on) paint();
}
function background(f) { bgPaint = f; bgOld = true; }

/* ---------- loop: 60 steps a second, with slow motion and freeze frames ---------- */
const Loop = { on: false, raf: 0, last: 0, acc: 0, tick: 0, slowT: 0, slowK: 1, freeze: 0, n: 0, sum: 0, step: null, draw: null };
const slow = (ticks, k = .35) => { Loop.slowT = ticks; Loop.slowK = k; }, freeze = (n) => { Loop.freeze = Math.max(Loop.freeze, n); };
let shake = 0; const quake = (v) => { shake = Math.max(shake, v); };
function play() { if (Loop.on) return; Loop.on = true; Loop.last = 0; Loop.acc = 0; Loop.raf = requestAnimationFrame(frame); }
function stop() { Loop.on = false; cancelAnimationFrame(Loop.raf); }
function frame(t) {
  if (!Loop.on) return; Loop.raf = requestAnimationFrame(frame);
  let dt = Loop.last ? t - Loop.last : 16.67; Loop.last = t;
  // On a slow PC the picture gets a little less sharp so that it stays smooth.
  if (dt < 100) { Loop.sum += dt; if (++Loop.n === 90) { if (Loop.sum / 90 > 20 && cap > .75) { cap = cap > 1 ? 1 : .75; fit(); } Loop.n = Loop.sum = 0; } }
  if (Math.abs(dt - 16.67) < 3) dt = 16.67;
  Loop.acc += Math.min(dt, 70) * (Loop.slowT > 0 ? Loop.slowK : 1); if (Loop.slowT > 0) Loop.slowT -= dt / 16.67;
  while (Loop.acc >= 16.6) { Loop.acc -= 16.67; if (Loop.freeze > 0) { Loop.freeze--; continue; } Loop.tick++; readKeys(); Loop.step && Loop.step(); stepFx(); if (!Loop.on) return; }
  paint();
}
function paint() {
  if (bgOld) { bgCv.width = cv.width; bgCv.height = cv.height; const b = bgCv.getContext('2d', { alpha: false }); b.imageSmoothingQuality = 'high'; b.setTransform(scale, 0, 0, scale, 0, 0); bgPaint && bgPaint(b); bgOld = false; }
  const sx = shake > .4 ? rnd(-shake, shake) * scale : 0, sy = shake > .4 ? rnd(-shake, shake) * scale : 0;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(bgCv, sx | 0, sy | 0); cx.setTransform(scale, 0, 0, scale, sx, sy);
  if (Loop.draw) Loop.draw(cx);
}

/* ---------- input: two buttons, one for each player ---------- */
const KEYS = [['KeyW', 'KeyF', 'Space', 'KeyS', 'KeyA', 'KeyD'], ['ArrowUp', 'Enter', 'NumpadEnter', 'Numpad0', 'ArrowDown', 'ArrowLeft', 'ArrowRight']];
const BTN = [{ d: 0, hit: 0, up: 0 }, { d: 0, hit: 0, up: 0 }], down = new Set(), tapped = new Set(), fingers = {};
let humans = 1, robot = null;
function readKeys() {
  for (let p = 0; p < 2; p++) {
    const b = BTN[p], o = b.d; let v = 0;
    if (p < humans) for (const k of humans === 1 ? KEYS[0].concat(KEYS[1], 'T0', 'T1') : KEYS[p].concat('T' + p)) { if (down.has(k) || tapped.has(k)) v = 1; } else if (robot) v = robot(p, o) ? 1 : 0;
    b.d = v; b.hit = v && !o; b.up = !v && o;
  }
  tapped.clear();
}
let onPause = null;
addEventListener('keydown', (e) => {
  const btn = e.target.tagName === 'BUTTON'; if (/^(Arrow|Space|Numpad)/.test(e.code) && !(btn && !Loop.on)) e.preventDefault();
  if (e.repeat) return; Snd.wake(); if ((e.code === 'Escape' || e.code === 'KeyP') && onPause) return onPause();
  if (Loop.on) { down.add(e.code); tapped.add(e.code); }
});
addEventListener('keyup', (e) => down.delete(e.code));
const letGo = () => { down.clear(); if (Loop.on && onPause && !DEMO) onPause(true); };
addEventListener('blur', letGo); document.addEventListener('visibilitychange', () => document.hidden && letGo());
cv.addEventListener('pointerdown', (e) => { Snd.wake(); const r = cv.getBoundingClientRect(), k = 'T' + (humans === 2 && e.clientX > r.left + r.width / 2 ? 1 : 0); fingers[e.pointerId] = k; down.add(k); tapped.add(k); cv.focus(); e.preventDefault(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { const k = fingers[e.pointerId]; if (k) { delete fingers[e.pointerId]; if (!Object.values(fingers).includes(k)) down.delete(k); } });
addEventListener('pointerdown', () => Snd.wake());

/* ---------- sound: made here, no files ---------- */
const Snd = {
  ac: null, on: true, out: null, buf: null, crowd: null,
  wake() {
    if (DEMO) return; if (!this.ac) try { const a = this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.out = a.createDynamicsCompressor(); this.vol = a.createGain(); this.vol.gain.value = this.on ? .9 : 0; this.out.connect(this.vol).connect(a.destination); this.buf = a.createBuffer(1, a.sampleRate, a.sampleRate); const q = this.buf.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } catch (e) { return; }
    if (this.ac.state === 'suspended') this.ac.resume();
  },
  set(on) { this.on = on; if (this.vol) this.vol.gain.value = on ? .9 : 0; },
  tone(f, to, d, type = 'sine', v = .1, at = 0) { const a = this.ac; if (!a || !this.on) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .02); },
  noise(d, v, f, to = f, type = 'lowpass', q = .8, at = 0, rise = .006) { const a = this.ac; if (!a || !this.on) return; const t = a.currentTime + at, s = a.createBufferSource(), g = a.createGain(), b = a.createBiquadFilter(); s.buffer = this.buf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random() * .8); s.stop(t + d + .02); },
  jump() { this.tone(170, 420, .13, 'triangle', .1); this.noise(.1, .05, 900, 2600, 'bandpass'); },
  land(v = 1) { this.tone(110, 45, .1, 'sine', .22 * v); this.noise(.06, .07 * v, 500); },
  ball(v = 1) { v = Math.min(1, v); this.tone(150 + 40 * v, 62, .13, 'sine', .4 * v); this.noise(.035, .12 * v, 1300); },
  rim() { for (const [f, v] of [[523, .07], [1187, .05], [1931, .035], [2777, .02]]) this.tone(f, f * .985, .42, 'sine', v); this.noise(.03, .1, 3500); },
  board() { this.tone(210, 150, .16, 'triangle', .2); this.noise(.07, .14, 1100); },
  swish() { this.noise(.3, .3, 5200, 1400, 'bandpass', .7); this.noise(.12, .12, 7000, 4000, 'highpass', .5, .05); },
  throw() { this.noise(.17, .12, 700, 2400, 'bandpass', 1.2); },
  grab() { this.noise(.05, .16, 1900); this.tone(240, 190, .06, 'triangle', .1); },
  punch(v = 1) { this.tone(190, 42, .2, 'sine', .55 * v); this.noise(.09, .4 * v, 1700, 300); },
  bonk() { this.tone(620, 310, .17, 'triangle', .28); this.tone(930, 460, .1, 'sine', .14); },
  slam() { this.tone(120, 32, .5, 'sine', .7); this.noise(.28, .5, 2400, 160); this.rim(); },
  boom() { this.tone(100, 24, .8, 'sine', .8); this.noise(.75, .7, 1900, 70); },
  splat() { this.noise(.22, .45, 900, 240, 'bandpass', 1.4); this.tone(260, 70, .18, 'sine', .25); },
  boing() { this.tone(140, 560, .1, 'sine', .28); this.tone(560, 210, .24, 'sine', .2, .1); },
  whistle() { for (const at of [0, .16]) { this.tone(2350, 2300, .13, 'square', .035, at); this.tone(2480, 2420, .13, 'square', .03, at); } },
  buzzer() { this.tone(180, 178, .7, 'sawtooth', .13); this.tone(226, 224, .7, 'square', .06); },
  click() { this.tone(520, 760, .06, 'triangle', .12); },
  coin() { this.tone(990, 990, .07, 'square', .05); this.tone(1480, 1480, .2, 'square', .05, .07); },
  fanfare() { [[523, 0], [659, .11], [784, .22], [1047, .33], [784, .47], [1047, .56]].forEach(([f, at]) => { this.tone(f, f, .22, 'square', .06, at); this.tone(f / 2, f / 2, .24, 'triangle', .1, at); }); },
  sad() { [[392, 0], [370, .22], [349, .44], [311, .66]].forEach(([f, at]) => this.tone(f, f * .97, .3, 'sawtooth', .06, at)); },
  tick() { this.tone(1150, 1100, .03, 'square', .05); },
  cheer(v = 1) { this.noise(1.6 * v, .2 * v, 900, 1250, 'bandpass', .5, 0, .16); this.noise(1.2 * v, .11 * v, 2100, 2600, 'bandpass', .9, .05, .2); for (let i = 0; i < 9 * v; i++) this.noise(.04, .09, 2600, 1700, 'bandpass', 1.5, .15 + Math.random() * 1.1); },
  aww() { this.noise(.9, .15, 760, 380, 'bandpass', 1.1, 0, .12); },
  hall(on) { const a = this.ac; if (!a) return; if (on && !this.crowd) { const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.buf; s.loop = true; b.type = 'bandpass'; b.frequency.value = 520; b.Q.value = .6; g.gain.value = .022; s.connect(b).connect(g).connect(this.out); s.start(); this.crowd = s; } else if (!on && this.crowd) { this.crowd.stop(); this.crowd = null; } },
  drum(beat) { const p = [1, 0, 1, 0, 2, 0, 0, 0, 1, 1, 0, 1, 2, 0, 0, 0][beat % 16]; if (p === 1) this.tone(92, 48, .16, 'sine', .13); if (p === 2) this.noise(.07, .06, 1900, 1200, 'bandpass', 1); }
};

/* ---------- particles, rings and floating words ---------- */
const FX = [], WORDS = [];
function puff(x, y, n = 5, col = 'rgba(255,225,190,.5)', sp = 2) { for (let i = 0; i < n && FX.length < 170; i++) FX.push({ k: 0, x, y, vx: rnd(-sp, sp), vy: rnd(-1.2, -.1), g: -.01, s: rnd(4, 9), t: 0, m: rnd(16, 28), c: col }); }
function sparks(x, y, n = 8, col = '#ffe08a', sp = 8) { for (let i = 0; i < n && FX.length < 170; i++) { const a = rnd(0, TAU), v = rnd(.4, 1) * sp; FX.push({ k: 1, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .12, s: rnd(1.5, 3.2), t: 0, m: rnd(12, 22), c: col }); } }
function bits(x, y, n, cols, sp = 8, g = .22, size = 7, m = 70) { for (let i = 0; i < n && FX.length < 170; i++) { const a = rnd(0, TAU), v = rnd(.2, 1) * sp; FX.push({ k: 2, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .5, g, s: rnd(.6, 1.2) * size, t: 0, m: rnd(.6, 1) * m, c: pick(cols), a: rnd(0, 3), va: rnd(-.3, .3) }); } }
function flame(x, y, s = 11) { if (FX.length < 170) FX.push({ k: 3, x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: rnd(-.5, .5), vy: rnd(-2.4, -1), g: 0, s: rnd(.7, 1.2) * s, t: 0, m: rnd(12, 22) }); }
function ring(x, y, r = 60, col = '#fff') { FX.push({ k: 4, x, y, vx: 0, vy: 0, g: 0, s: r, t: 0, m: 16, c: col }); }
const FONT = '900 {}px "Arial Black","Trebuchet MS","Segoe UI",system-ui,sans-serif';
function text(c, s, x, y, size, col = '#fff', al = 'center', edge = '#1b0d06') { c.font = FONT.replace('{}', size); c.textAlign = al; c.textBaseline = 'middle'; if (edge) { c.lineJoin = 'round'; c.strokeStyle = edge; c.lineWidth = Math.max(3, size * .22); c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function textStamp(s, size, col, edge) { cx.save(); cx.font = FONT.replace('{}', size); const w = cx.measureText(s).width + size * .7; cx.restore(); return stamp(w, size * 1.7, (b) => text(b, s, w / 2, size * .9, size, col, 'center', edge)); }
function word(s, x, y, size = 26, col = '#fff', life = 48) { const img = textStamp(s, size, col); WORDS.push({ img, x: clamp(x, img.w / 2 + 6, W - img.w / 2 - 6), y: clamp(y, 40, H - 40), t: 0, m: life }); if (WORDS.length > 7) WORDS.shift(); }
function stepFx() {
  shake *= .86; for (let i = FX.length; i--;) { const p = FX[i]; p.x += p.vx; p.y += p.vy; p.vy += p.g; if (p.k === 2) { p.a += p.va; p.vx *= .985; if (p.vy > 3.2) p.vy = 3.2; } if (++p.t > p.m) { FX[i] = FX[FX.length - 1]; FX.pop(); } }
  for (let i = WORDS.length; i--;) if (++WORDS[i].t > WORDS[i].m) WORDS.splice(i, 1);
}
function drawFx(c) {
  for (const p of FX) { const k = p.t / p.m;
    if (p.k === 0) { c.globalAlpha = 1 - k; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.s * (.6 + k), 0, TAU); c.fill(); }
    else if (p.k === 1) { c.globalAlpha = 1 - k; c.strokeStyle = p.c; c.lineWidth = p.s; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2); c.stroke(); }
    else if (p.k === 2) { c.globalAlpha = k > .75 ? (1 - k) * 4 : 1; c.fillStyle = p.c; const w = p.s * Math.abs(Math.cos(p.a)) + 1.5; c.fillRect(p.x - w / 2, p.y - p.s / 2, w, p.s); }
    else if (p.k === 3) { c.globalAlpha = .85 * (1 - k); c.fillStyle = k < .3 ? '#fff0a0' : k < .6 ? '#ffb02e' : '#ff5a1f'; c.beginPath(); c.arc(p.x, p.y, p.s * (1 - k * .8), 0, TAU); c.fill(); }
    else { c.globalAlpha = 1 - k; c.strokeStyle = p.c; c.lineWidth = 7 * (1 - k) + 1; c.beginPath(); c.arc(p.x, p.y, p.s * (.25 + .75 * Math.sqrt(k)), 0, TAU); c.stroke(); } }
  c.globalAlpha = 1;
  for (const w of WORDS) { const k = w.t < 7 ? .5 + w.t / 10 + (w.t < 5 ? .15 : 0) : 1, o = w.t > w.m - 10 ? (w.m - w.t) / 10 : 1; c.globalAlpha = o; c.drawImage(w.img, w.x - w.img.w * k / 2, w.y - w.t * .35 - w.img.h * k / 2, w.img.w * k, w.img.h * k); }
  c.globalAlpha = 1;
}
addEventListener('resize', fit);
