'use strict';
/* OyunMola mini engine: canvas, fixed 60 steps/s, input for 2 players, menu, sound, particles.
   A game calls Game({...}) with: title, modes, help, reset(mode), step(), draw(c), background(c), bot(p,input). */
const W = 960, H = 540, TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t, pick = a => a[Math.random() * a.length | 0], hyp = Math.hypot;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const COL = ['#ff7a1a', '#27a5ff', '#ffd23e', '#4cd964'], DARK = '#1b1310', NAMES = ['Turuncu', 'Mavi', 'Sarı', 'Yeşil'];
const DEMO = /demo/.test(location.hash + location.search);
const $id = s => document.getElementById(s);

/* ---------- sound (made by code, no files) ---------- */
const Snd = {
  on: true, ac: null,
  wake() { if (!this.ac && this.on) try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.on = false; } if (this.ac && this.ac.state === 'suspended') this.ac.resume(); },
  tone(f, d = .1, type = 'square', v = .06, to = f) {
    const a = this.ac; if (!a || !this.on || DEMO) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d);
  },
  noise(d = .15, v = .1, f = 900) {
    const a = this.ac; if (!a || !this.on || DEMO) return;
    if (!this.nb) { this.nb = a.createBuffer(1, a.sampleRate / 2, a.sampleRate); const q = this.nb.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), g = a.createGain(), b = a.createBiquadFilter(), t = a.currentTime; s.buffer = this.nb; b.type = 'lowpass'; b.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(a.destination); s.start(t); s.stop(t + d);
  },
  jump() { this.tone(260, .12, 'square', .035, 520); }, bounce(v = 1) { this.tone(180, .07, 'sine', .12 * Math.min(1, v), 90); },
  hit() { this.noise(.12, .16, 1400); this.tone(150, .12, 'triangle', .12, 60); }, boom() { this.noise(.35, .25, 700); this.tone(110, .3, 'triangle', .15, 35); },
  coin() { this.tone(880, .07, 'square', .04); setTimeout(() => this.tone(1320, .12, 'square', .04), 60); }, tick() { this.tone(620, .04, 'square', .03); },
  score() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, .14, 'square', .05), i * 80)); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, .17, 'square', .05), i * 110)); }, lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, .2, 'triangle', .09), i * 150)); }
};

/* ---------- input ---------- */
const KEYS = [{ l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], f: ['Space', 'KeyF'] },
              { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], f: ['Enter', 'NumpadEnter', 'Numpad0'] }];
const down = new Set(), tapped = new Set(), padDown = [{}, {}];
const mk = () => ({ l: 0, r: 0, u: 0, d: 0, f: 0, b: 0, hit: {}, up: {} });
const P = [mk(), mk()], ptr = { x: W / 2, y: H / 2, down: false, hit: false, up: false, used: false, touch: false };
let ptrHit = false, ptrUp = false;

/* ---------- drawing helpers ---------- */
function circ(c, x, y, r, f, s, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw || 3; c.stroke(); } }
function box(c, x, y, w, h, r, f, s, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw || 3; c.stroke(); } }
function limb(c, pts, w, f, o = DARK) { c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); if (o) { c.strokeStyle = o; c.lineWidth = w + 6; c.stroke(); } c.strokeStyle = f; c.lineWidth = w; c.stroke(); }
function poly(c, pts, f, s, lw) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.lineJoin = 'round'; c.strokeStyle = s; c.lineWidth = lw || 3; c.stroke(); } }
const FONT = '"Trebuchet MS","Segoe UI",system-ui,sans-serif';
function txt(c, s, x, y, size, f = '#fff', al = 'center', o = DARK) { c.font = '900 ' + size + 'px ' + FONT; c.textAlign = al; c.textBaseline = 'middle'; if (o) { c.lineJoin = 'round'; c.strokeStyle = o; c.lineWidth = Math.max(3, size * .2); c.strokeText(s, x, y); } c.fillStyle = f; c.fillText(s, x, y); }
/* a small picture painted once and then reused: much cheaper than drawing text or people every frame */
function stamp(w, h, paint, k = layer(1, 1)) { k.width = Math.ceil(w * scale); k.height = Math.ceil(h * scale); k.w = w; k.h = h; const b = k.getContext('2d'); b.setTransform(scale, 0, 0, scale, 0, 0); paint(b); return k; }
let board, boardKey;
function scoreboard(c, a, b, max) {
  const key = [a, b, max, scale].join();
  if (key !== boardKey) { boardKey = key; board = stamp(192, 86, k => { box(k, 4, 10, 84, 46, 12, COL[0], DARK, 4); box(k, 104, 10, 84, 46, 12, COL[1], DARK, 4); txt(k, a, 46, 34, 32); txt(k, b, 146, 34, 32); if (max) txt(k, max + ' olan kazanır', 96, 69, 13, '#fff'); }, board); }
  c.drawImage(board, W / 2 - 96, 0, 192, 86);
}
/* draw permanently on the background picture (tire marks, trails) */
function onBg() { const b = bg.getContext('2d', { alpha: false }); b.setTransform(scale, 0, 0, scale, 0, 0); return b; }
function layer(w = W, h = H) { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; }
/* Pictures. resim.js lists the pictures this game has. Until one is loaded, or if there is none, pic() returns false and the game draws the object itself.
   Every picture faces right. (x, y) is its middle, or its bottom edge is at y + foot when foot is given. */
const ART = {}, HEADS = { [COL[0]]: 'kafa-turuncu', [COL[1]]: 'kafa-mavi', [COL[2]]: 'kafa-sari', [COL[3]]: 'kafa-yesil' };
for (const id of window.RESIM || []) { const im = new Image(); im.onload = () => { ART[id] = { im, sizes: new Map(), k: 0 }; bgDirty = true; if (G && state !== 'play') render(); }; im.src = 'resim/' + id + '.webp'; }
function pic(c, id, x, y, w, a = 0, dir = 1, foot) {
  const p = ART[id]; if (!p) return false;
  w = Math.round(w); const h = w * p.im.height / p.im.width; if (p.k !== scale) { p.k = scale; p.sizes.clear(); }
  let s = p.sizes.get(w); if (!s) { if (p.sizes.size < 8) p.sizes.set(w, s = stamp(w, h, b => { b.imageSmoothingQuality = 'high'; b.drawImage(p.im, 0, 0, w, h); })); else s = p.im; }
  c.save(); c.translate(x, y); if (a) c.rotate(a); if (dir < 0) c.scale(-1, 1); c.drawImage(s, -w / 2, foot === undefined ? -h / 2 : foot - h, w, h); c.restore(); return true;
}
/* funny head used in every game */
function head(c, x, y, r, a, dir, col, mood = 0, skin = '#ffd2a1') {
  if (r < 3) return;
  c.save(); c.translate(x, y); c.rotate(a); c.scale(dir, 1);
  if (!pic(c, HEADS[col], 0, 0, r * 2 + 3)) {
    circ(c, 0, 0, r, skin, DARK, 3);
    c.beginPath(); c.arc(0, 0, r - 1, Math.PI * 1.04, Math.PI * 1.96); c.closePath(); c.fillStyle = col; c.fill();
    c.fillStyle = '#fff'; c.fillRect(-r * .95, -r * .3, r * 1.9, r * .2);
  }
  circ(c, r * .28, r * .06, r * .24, '#fff'); circ(c, r * .74, r * .06, r * .2, '#fff'); circ(c, r * .36, r * .08, r * .11, DARK); circ(c, r * .8, r * .08, r * .1, DARK);
  c.beginPath(); if (mood > 0) { c.arc(r * .45, r * .42, r * .3, 0, Math.PI); c.fillStyle = '#7a1f1f'; c.fill(); } else { c.strokeStyle = DARK; c.lineWidth = 2.5; if (mood < 0) c.arc(r * .45, r * .72, r * .22, Math.PI, 0); else { c.moveTo(r * .22, r * .52); c.lineTo(r * .7, r * .5); } c.stroke(); }
  c.restore();
}

/* ---------- particles ---------- */
const parts = [];
function burst(x, y, n, cols, sp = 5, g = .2, size = 5, life = 40) { for (let i = 0; i < n && parts.length < 140; i++) { const a = rnd(0, TAU), v = rnd(.2, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, g, s: rnd(.5, 1) * size, t: life * rnd(.5, 1), c: Array.isArray(cols) ? pick(cols) : cols }); } }
const confetti = (x, y) => burst(x, y, 46, ['#ff7a1a', '#27a5ff', '#ffd23e', '#4cd964', '#ff5d8f', '#fff'], 9, .16, 9, 80);

/* ---------- engine ---------- */
let G, mode = 0, state = 'menu', tick = 0, shake = 0, say = null, cv, cx, bg, bgDirty = true, scale = 1, raf = 0, last = 0, acc = 0, slowT = 0, slowN = 0, cap = 1.5, overT = 0, lockT = 0, overTxt = '', overSub = '';
const toast = (s, sub = '') => { say = { s, sub, t: 100 }; };
function Game(def) {
  G = def; document.title = G.title;
  const modes = G.modes || [1, 2];
  document.body.insertAdjacentHTML('beforeend', `<canvas id="cv" tabindex="0"></canvas>
  <div id="ov"><h1>${G.title}</h1><p id="sub"></p><div id="btns">${modes.map(m => `<button data-m="${m}">${m === 1 ? (modes.length > 1 ? '1 Oyuncu' : 'Oyna') : '2 Oyuncu'}</button>`).join('')}</div><div id="help">${G.help || ''}</div></div>
  <div id="bar"><button id="ses" aria-label="Ses">Ses açık</button><button id="dur" aria-label="Duraklat">Duraklat</button></div><div id="pads"></div>`);
  cv = $id('cv'); cx = cv.getContext('2d', { alpha: false }); bg = layer();
  $id('btns').onclick = e => { const b = e.target.closest('button'); if (b && performance.now() > lockT) { Snd.wake(); b.dataset.m === 'go' ? resume() : b.dataset.m === 'menu' ? menu() : start(b.dataset.m === 'again' ? mode : +b.dataset.m); } };
  $id('ses').onclick = () => { Snd.on = !Snd.on; Snd.wake(); $id('ses').textContent = Snd.on ? 'Ses açık' : 'Ses kapalı'; cv.focus(); };
  $id('dur').onclick = () => state === 'play' ? pause() : state === 'pause' && resume();
  addEventListener('keydown', e => {
    if (/^(Arrow|Space|Enter|Numpad)/.test(e.code) && !(state !== 'play' && e.target.tagName === 'BUTTON')) e.preventDefault();
    if (e.repeat) return; Snd.wake();
    if (e.code === 'Escape' || e.code === 'KeyP') return state === 'play' ? pause() : state === 'pause' && resume();
    if (e.code === 'KeyM') return $id('ses').click();
    if (state === 'done' && (e.code === 'Space' || e.code === 'Enter') && e.target.tagName !== 'BUTTON') return performance.now() > lockT && start(mode);
    down.add(e.code); tapped.add(e.code);
  });
  addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => { down.clear(); padDown[0] = {}; padDown[1] = {}; if (state === 'play' && !DEMO) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pause(); });
  const pos = e => { const b = cv.getBoundingClientRect(); ptr.x = (e.clientX - b.left) * W / b.width; ptr.y = (e.clientY - b.top) * H / b.height; ptr.used = true; };
  const half = {};
  cv.addEventListener('pointerdown', e => { Snd.wake(); pos(e); ptr.touch = e.pointerType === 'touch'; ptr.down = ptrHit = true; if (G.pads === 'half') { const p = mode === 2 && ptr.x > W / 2 ? 1 : 0; half[e.pointerId] = p; padDown[p].f = 1; tapped.add('pad' + p + 'f'); } cv.setPointerCapture(e.pointerId); e.preventDefault(); cv.focus(); });
  cv.addEventListener('pointermove', pos);
  const end = e => { if (ptr.down) ptrUp = true; ptr.down = false; if (e.pointerId in half) { padDown[half[e.pointerId]].f = 0; delete half[e.pointerId]; } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  mode = DEMO ? 0 : modes[modes.length - 1]; G.reset(mode); addEventListener('resize', fit); fit(); if (DEMO) start(0);
}
function buildPads() {
  const el = $id('pads'); el.innerHTML = ''; if (!Array.isArray(G.pads) || !matchMedia('(pointer:coarse)').matches) return;
  const lab = { l: '◀', r: '▶', u: '▲', d: '▼', f: '●' };
  for (let p = 0; p < (mode === 2 ? 2 : 1); p++) { const d = document.createElement('div'); d.className = 'pad p' + p + (mode === 2 ? ' two' : ''); for (const k of G.pads) { const b = document.createElement('i'); b.textContent = lab[k]; b.style.background = COL[p]; const on = e => { e.preventDefault(); padDown[p][k] = 1; tapped.add('pad' + p + k); }, off = () => { padDown[p][k] = 0; }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); d.append(b); } el.append(d); }
}
function fit() { const k = Math.min(innerWidth / W, innerHeight / H), s = Math.max(.5, Math.min(k * Math.min(devicePixelRatio || 1, 2), cap)); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; scale = s; cv.width = Math.round(W * s); cv.height = Math.round(H * s); bgDirty = true; if (state !== 'play') render(); }
function overlay(title, sub, btns, help) { $id('ov').style.display = 'flex'; $id('ov').querySelector('h1').textContent = title; $id('sub').textContent = sub || ''; $id('btns').innerHTML = btns.map(b => `<button data-m="${b[0]}">${b[1]}</button>`).join(''); $id('help').style.display = help ? '' : 'none'; document.body.classList.remove('oynuyor'); const f = $id('btns').querySelector('button'); f && f.focus(); }
function menu() { state = 'menu'; const m = G.modes || [1, 2]; overlay(G.title, '', m.map(k => [k, k === 1 ? (m.length > 1 ? '1 Oyuncu' : 'Oyna') : '2 Oyuncu']), true); $id('pads').innerHTML = ''; }
function start(m) { mode = m; parts.length = 0; say = null; shake = 0; tick = 0; overT = 0; tapped.clear(); ptrHit = ptrUp = false; G.reset(m); bgDirty = true; buildPads(); resume(); }
function resume() { state = 'play'; $id('ov').style.display = 'none'; document.body.classList.add('oynuyor'); cv.focus(); last = 0; acc = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
function pause() { state = 'pause'; overlay('Duraklatıldı', '', [['go', 'Devam'], ['menu', 'Menü']], true); }
/* end of match. winner: 0/1 for two sides, or a text for solo games */
function finish(title, sub = '') { if (overT) return; overT = 70; overTxt = title; overSub = sub; }
const winText = w => mode === 1 ? (w === 0 ? 'Kazandın!' : 'Kaybettin') : NAMES[w] + ' kazandı!';
const best = (k, v) => { let b = 0; try { b = +localStorage.getItem('om-' + k) || 0; if (v > b) { localStorage.setItem('om-' + k, v); b = v; } } catch (e) { } return b; };
function inputs() {
  for (let p = 0; p < 2; p++) {
    const i = P[p], o = { l: i.l, r: i.r, u: i.u, d: i.d, f: i.f, b: i.b };
    const human = mode === 2 || (mode === 1 && p === 0);
    if (human) for (const k of 'lrudf') { let v = padDown[p][k] || tapped.has('pad' + p + k); for (const s of (mode === 1 ? KEYS[0][k].concat(KEYS[1][k]) : KEYS[p][k])) if (down.has(s) || tapped.has(s)) v = 1; i[k] = v ? 1 : 0; }
    else { i.l = i.r = i.u = i.d = i.f = 0; G.bot && G.bot(p, i, o); }
    i.b = i.u || i.f ? 1 : 0; for (const k of 'lrudfb') { i.hit[k] = i[k] && !o[k]; i.up[k] = !i[k] && o[k]; }
  }
  ptr.hit = ptrHit; ptr.up = ptrUp; ptrHit = ptrUp = false; tapped.clear();
}
function loop(t) {
  if (state !== 'play') return; raf = requestAnimationFrame(loop);
  let dt = last ? t - last : 16.67; last = t;
  if (dt < 100) { slowT += dt; if (++slowN === 90) { const a = slowT / 90; slowT = slowN = 0; if (a > 20 && cap > .75) { cap = cap > 1 ? 1 : .75; fit(); } } }
  if (Math.abs(dt - 16.67) < 3) dt = 16.67; acc += Math.min(dt, 70);
  while (acc >= 16.6) { acc -= 16.67; tick++; inputs(); G.step();
    for (let i = parts.length; i--;) { const q = parts[i]; q.x += q.vx; q.y += q.vy; q.vy += q.g; if (--q.t < 0) { parts[i] = parts[parts.length - 1]; parts.pop(); } }
    if (say && --say.t < 0) say = null; shake *= .88;
    if (overT && --overT === 0) { if (DEMO) { window.__ends = (window.__ends || 0) + 1; start(0); return; } state = 'done'; lockT = performance.now() + 700; render(); overlay(overTxt, overSub, [['again', 'Tekrar'], ['menu', 'Menü']], false); return; } }
  render();
}
function render() {
  if (bgDirty) { bg.width = cv.width; bg.height = cv.height; const b = bg.getContext('2d', { alpha: false }); b.setTransform(scale, 0, 0, scale, 0, 0); G.background ? G.background(b) : (b.fillStyle = '#20150f', b.fillRect(0, 0, W, H)); bgDirty = false; }
  const c = cx; c.setTransform(1, 0, 0, 1, 0, 0); const sx = shake > .5 ? rnd(-shake, shake) * scale : 0, sy = shake > .5 ? rnd(-shake, shake) * scale : 0;
  if (!G.ownBg) c.drawImage(bg, sx | 0, sy | 0); c.setTransform(scale, 0, 0, scale, sx, sy); G.draw(c);
  for (const q of parts) { c.fillStyle = q.c; c.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
  if (say) { const k = Math.min(1, (100 - say.t) / 8), z = say.t < 12 ? say.t / 12 : 1; c.globalAlpha = z; 
    if (k < 1) txt(c, say.s, W / 2, 150, 30 + 18 * k, '#fff');
    else { if (!say.img || say.k !== scale) { c.font = '900 48px ' + FONT; say.k = scale; say.img = stamp(Math.min(W, c.measureText(say.s).width + 24), 96, b => txt(b, say.s, b.canvas.w / 2, 50, 48, '#fff')); } c.drawImage(say.img, W / 2 - say.img.w / 2, 100, say.img.w, 96); }
    if (say.sub) txt(c, say.sub, W / 2, 192, 20, '#ffd23e'); c.globalAlpha = 1; }
}
