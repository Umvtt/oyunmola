// Small sound workshop: oscillators, noise, filters, strings, voices and rooms. All times in seconds, 48000 samples a second.
export const SR = 48000, TAU = Math.PI * 2;
let seed = 1;
export const luck = (n) => { seed = n | 0; };
export const rnd = (a = 0, b = 1) => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a); };
export const buf = (d) => new Float64Array(Math.ceil(d * SR));
export const val = (v, t) => (typeof v === 'function' ? v(t) : v);
export const fill = (d, f) => { const o = buf(d); for (let i = 0; i < o.length; i++) o[i] = f(i / SR, i); return o; };
export const add = (o, x, at = 0, g = 1) => { const s = Math.round(at * SR); for (let i = Math.max(0, -s); i < x.length && i + s < o.length; i++) o[i + s] += x[i] * g; return o; };
export const mul = (x, e) => { for (let i = 0; i < x.length; i++) x[i] *= val(e, i / SR); return x; };
export const midi = (n) => 440 * 2 ** ((n - 69) / 12);
export const note = (s) => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); return midi({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1)); };

// curves
export const hit = (tau, a = .002) => (t) => (t < a ? t / a : Math.exp(-(t - a) / tau));
export const line = (...p) => (t) => { if (t <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (t < p[i][0]) { const [a, x] = p[i - 1], [b, y] = p[i]; return x + (y - x) * (t - a) / (b - a); } return p[p.length - 1][1]; };
// the same, but in equal musical steps (for pitch)
export const bend = (...p) => { const f = line(...p.map(([t, v]) => [t, Math.log(v)])); return (t) => Math.exp(f(t)); };
export const hold = (d, a = .01, r = .05) => (t) => Math.min(1, t / a) * Math.min(1, Math.max(0, (d - t) / r));

// sources
const blep = (p, d) => (p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0);
export function osc(d, f, a = 1, wave = 'sin', ph = 0) {
  let p = ph; return fill(d, (t) => { const k = val(f, t) / SR; p += k; p -= Math.floor(p); let v;
    if (wave === 'sin') v = Math.sin(p * TAU); else if (wave === 'tri') v = 1 - 4 * Math.abs(((p + .25) % 1) - .5); else if (wave === 'saw') v = 2 * p - 1 - blep(p, k);
    else { const w = +wave.slice(2) || .5; v = (p < w ? 1 : -1) + blep(p, k) - blep((p + 1 - w) % 1, k) - (2 * w - 1); }
    return v * val(a, t); });
}
export const noise = (d, a = 1) => fill(d, (t) => rnd(-1, 1) * val(a, t));
export const modes = (d, f, list, a = .0008) => { const o = buf(d); for (const [r, g, tau] of list) add(o, osc(d, f * r, (t) => g * Math.min(1, t / a) * Math.exp(-t / tau), 'sin', rnd() * .1)); return o; };

// filters: frequency and sharpness may move
export function filt(x, type, f, q = .707, db = 0) {
  const o = new Float64Array(x.length); let b0, b1, b2, a1, a2, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    if (i % 16 === 0) { const w = TAU * Math.min(.47, Math.max(10, val(f, i / SR)) / SR), c = Math.cos(w), s = Math.sin(w), al = s / (2 * val(q, i / SR)), A = 10 ** (db / 40); let a0;
      if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'hp') { b1 = -1 - c; b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'pk') { b0 = 1 + al * A; b1 = a1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
      else { const r = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 + (A - 1) * c + r); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - r); a0 = A + 1 - (A - 1) * c + r; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - r; }
      b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; }
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; o[i] = v;
  } return o;
}
export const sat = (x, k = 2) => { const n = Math.tanh(k); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k) / n; return x; };
export const peak = (x) => { let m = 0; for (const v of x) { const a = Math.abs(v); if (a > m) m = a; } return m; };
export const norm = (x, to = 1) => { const m = peak(x) || 1; for (let i = 0; i < x.length; i++) x[i] *= to / m; return x; };

// a plucked string (steel or nylon by brightness), with a pick at one point of the string
export function pluck(d, f, { bright = .5, decay = .996, at = .18, soft = 0 } = {}) {
  const n = SR / f, N = Math.floor(n - .5), fr = n - .5 - N, line = new Float64Array(N + 2), o = buf(d); let ex = filt(noise(N / SR + .001), 'lp', 1500 + bright * 9000);
  for (let i = 0; i < N; i++) line[i] = ex[i] - (i > at * N ? ex[i - ((at * N) | 0)] : 0);
  let p = 0, last = 0, ap = 0, prev = 0; const s = .5 - bright * .42;
  for (let i = 0; i < o.length; i++) { const v = line[p]; o[i] = v; const lp = v * (1 - s) + last * s; last = v; const c = (1 - fr) / (1 + fr), y = c * lp + prev - c * ap; prev = lp; ap = y; line[p] = y * decay; p = (p + 1) % N; }
  return mul(o, (t) => Math.min(1, t / (.0005 + soft)));
}

// one voice: buzzing throat through a moving mouth. mouth = [[time, vowel], ...]
const MOUTH = { a: [[850, 1], [1300, .7], [2900, .3], [3900, .18]], e: [[560, 1], [2000, .55], [2700, .35], [3800, .15]], i: [[310, 1], [2500, .5], [3200, .35], [3900, .15]], o: [[500, 1], [900, .6], [2700, .12], [3600, .07]], u: [[340, 1], [720, .4], [2500, .07], [3500, .04]], l: [[380, .7], [1100, .25], [2600, .15], [3500, .05]] };
export function voice(d, f0, mouth, { size = 1, rough = .02, air = .06, vib = .012 } = {}) {
  const rate = rnd(4.6, 6.4), ph = rnd(0, 6); let w = 0; const jit = fill(d, () => (w = w * .9985 + rnd(-1, 1) * .0015 * 18));
  let i = 0; const src = osc(d, (t) => val(f0, t) * (1 + vib * Math.sin(t * rate * TAU + ph) * Math.min(1, t * 3) + rough * jit[Math.min(jit.length - 1, i++)]), 1, 'saw', rnd());
  const s = filt(src, 'lp', 2600, .6), n = noise(d, air); for (let k = 0; k < s.length; k++) s[k] += n[k];
  const o = buf(d); for (let k = 0; k < 4; k++) add(o, mul(filt(s, 'bp', (t) => size * bend(...mouth.map(([m, v]) => [m, MOUTH[v][k][0]]))(t), [5, 7, 9, 9][k]), line(...mouth.map(([m, v]) => [m, MOUTH[v][k][1] * 2])))); return o;
}

// a room: a few early echoes and a short tail. Gives [left, right].
export function room(x, { size = 1, tail = .25, wet = .2, tone = 4500, extra = .25 } = {}) {
  const n = x.length + Math.round(extra * SR), inn = new Float64Array(n); inn.set(x); const dull = filt(inn, 'lp', tone);
  return [0, 1].map((side) => { const o = new Float64Array(n), T = [29.7, 37.1, 41.1, 43.7].map((ms) => Math.round((ms + side * 1.7) * size * SR / 1000)), L = T.map((k) => new Float64Array(k)), P = [0, 0, 0, 0], lo = [0, 0, 0, 0], g = T.map((k) => 10 ** (-3 * k / SR / tail));
    for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 4; k++) { const v = L[k][P[k]]; lo[k] = v * .7 + lo[k] * .3; L[k][P[k]] = dull[i] + lo[k] * g[k]; P[k] = (P[k] + 1) % T[k]; s += v; } o[i] = s * .3; }
    for (const [ms, a] of [[7, .5], [13, -.4], [19, .3]]) { const k = Math.round((ms + side * 2.3) * size * SR / 1000); for (let i = k; i < n; i++) o[i] += dull[i - k] * a; }
    const d1 = [225, 556].map((k) => k + side * 23); let y = o; for (const k of d1) { const z = new Float64Array(n); for (let i = 0; i < n; i++) z[i] = -.5 * y[i] + (i >= k ? y[i - k] + .5 * z[i - k] : 0); y = z; }
    for (let i = 0; i < n; i++) y[i] = inn[i] + y[i] * wet; return y; });
}
export const mono = ([l, r]) => l.map((v, i) => (v + r[i]) / 2);

// how loud it seems on small laptop speakers: no deep bass, ears are most open at 1 to 4 kHz. Loudest 80 ms, in dB.
export function loud(x) {
  const y = filt(filt(filt(Float64Array.from(x), 'hp', 180), 'hs', 1600, .707, 4), 'lp', 12000), w = Math.round(.08 * SR), h = Math.round(.01 * SR); let best = 1e-9;
  for (let s = 0; s < Math.max(1, y.length - w / 2); s += h) { let e = 0; for (let i = s; i < Math.min(y.length, s + w); i++) e += y[i] * y[i]; best = Math.max(best, e / w); } return 10 * Math.log10(best);
}
