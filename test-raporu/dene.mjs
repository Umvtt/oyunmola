// Test bench: runs a game with real key events and the same drawing engine Chrome uses (Skia, no graphics card), without a browser.
// Usage: node dene.mjs <game folder> <scenario.mjs> [out folder]
import { createRequire } from 'node:module'; import vm from 'node:vm'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const { createCanvas, Image: NImage } = createRequire('/opt/node-tools/package.json')('@napi-rs/canvas');
const [dir, scen, out = 'cikti'] = process.argv.slice(2), G = globalThis; fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), errors = [], missing = new Set(), sounds = {};
let now = 0, rafs = [], timers = [], seq = 1; const L = {};
const on = (t, f) => (L[t] ||= []).push(f), fire = (t, e) => { for (const f of L[t] || []) f(e); };
const real = { log: console.log, setTimeout: G.setTimeout, hr: () => Number(process.hrtime.bigint()) / 1e6 };
const cls = () => ({ add() {}, remove() {}, toggle() {}, contains: () => false });
function el(tag) {
  if (tag === 'canvas') { const k = createCanvas(300, 150); (G.__cv ||= []).push(new WeakRef(k)); k.style = {}; k.tagName = 'CANVAS'; k.H = {}; k.classList = cls(); k.addEventListener = (t, f) => (k.H[t] ||= []).push(f); k.focus = () => {}; k.remove = () => {}; k.getBoundingClientRect = () => ({ left: 0, top: 0, width: G.innerWidth, height: G.innerHeight }); return k; }
  let inner = ''; const e = { tagName: tag.toUpperCase(), style: { setProperty() {} }, dataset: {}, classList: cls(), H: {}, kids: [], className: '', textContent: '', id: '', addEventListener(t, f) { (e.H[t] ||= []).push(f); }, focus() {}, blur() {}, remove() {}, append(...a) { e.kids.push(...a); }, appendChild(a) { e.kids.push(a); return a; }, prepend(a) { e.kids.unshift(a); }, insertAdjacentHTML(w, h) { inner += h; for (const m of h.matchAll(/id="?([\w-]+)"?/g)) ids[m[1]] ||= Object.assign(el('div'), { id: m[1] }); }, setAttribute() {}, getAttribute: () => null, scrollIntoView() {}, closest: () => null,
    querySelector: (s) => find(inner, s) || null, querySelectorAll: () => [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) };
  Object.defineProperty(e, 'innerHTML', { get: () => inner, set: (v) => { inner = String(v); if (/undefined|NaN|\[object/.test(inner)) errors.push('Menu text holds a broken value: ' + inner.match(/.{40}(undefined|NaN|\[object).{20}/s)?.[0]); } }); return e;
}
const find = (h, s) => { const c = s.trim().split(/\s+/).pop(), m = c.match(/^\.([\w-]+)/); if (m ? new RegExp('class="[^"]*\\b' + m[1] + '\\b').test(h) : h.includes('<' + c)) return Object.assign(el('button'), {}); return null; };
const ids = {}, body = el('body'), root = el('html'), store = {};
const doc = { createElement: el, body, documentElement: root, title: '', hidden: false, activeElement: null, addEventListener: on, querySelector: (s) => { const m = s.match(/^#([\w-]+)(\s+.+)?$/); if (m) return m[2] ? el('button') : ids[m[1]] ||= Object.assign(el('div'), { id: m[1] }); return find(ids.ui?.innerHTML || '', s) || el('div'); }, querySelectorAll: () => [], getElementById: (i) => ids[i] ||= Object.assign(el('div'), { id: i }) };
const setImmediateReal = setImmediate; let pending = 0;
class Img extends NImage { set src(v) { if (typeof v !== 'string') { super.src = v; return; } pending++; const ok = this.onload, no = this.onerror; this.onload = this.onerror = null; const end = (f) => { pending--; f?.call(this, { target: this }); };
  if (v.startsWith('data:')) super.src = Buffer.from(v.split(',')[1], 'base64'); else { const f = path.join(dir, v); if (!fs.existsSync(f)) { missing.add(v); setImmediateReal(() => end(no)); return; } super.src = fs.readFileSync(f); }
  this.decode().then(() => end(ok), () => { errors.push('Broken picture ' + v); end(no); }); } get src() { return ''; } }

/* sound that checks its values the way a browser does */
const num = (n, v, pos) => { if (!Number.isFinite(v) || (pos && v <= 0)) { errors.push(`Bad sound value ${n}: ${v}`); } };
const param = () => ({ value: 0, setValueAtTime(v) { num('set', v); }, exponentialRampToValueAtTime(v) { num('ramp', v, true); }, linearRampToValueAtTime(v) { num('lin', v); }, setTargetAtTime(v) { num('target', v); }, cancelScheduledValues() {} });
const node = () => ({ connect: (x) => x, disconnect() {}, start() {}, stop() {}, type: '', frequency: param(), Q: param(), gain: param(), detune: param(), playbackRate: param(), pan: param(), threshold: param(), ratio: param() });
class AC { state = 'running'; currentTime = 0; sampleRate = 8000; destination = {}; resume() {} createGain() { return node(); } createOscillator() { return node(); } createBiquadFilter() { return node(); } createDynamicsCompressor() { return node(); } createStereoPanner() { return node(); } createBufferSource() { return node(); } createBuffer(a, b) { return { getChannelData: () => new Float32Array(b) }; } }
const def = (o) => { for (const k in o) Object.defineProperty(G, k, { value: o[k], writable: true, configurable: true }); };
def({ window: G, self: G, document: doc, Image: Img, AudioContext: AC, innerWidth: +(process.env.GEN || 960), innerHeight: +(process.env.YUK || 540), devicePixelRatio: 1, location: { hash: process.env.HASH || '', search: '', reload() {} }, addEventListener: on, removeEventListener() {}, getComputedStyle: () => ({}), matchMedia: () => ({ matches: false, addEventListener() {} }),
  localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => delete store[k] }, requestAnimationFrame: (f) => (rafs.push([seq, f]), seq++), cancelAnimationFrame: (i) => { rafs = rafs.filter((r) => r[0] !== i); },
  setTimeout: (f, ms = 0, ...a) => (timers.push([seq, now + ms, () => f(...a)]), seq++), clearTimeout: (i) => { timers = timers.filter((r) => r[0] !== i); }, setInterval: (f, ms) => { const id = seq++; const t = () => { f(); timers.push([id, now + ms, t]); }; timers.push([id, now + ms, t]); return id; }, clearInterval: (i) => { timers = timers.filter((r) => r[0] !== i); }, performance: { now: () => now } });
/* seeded random, so that a run can be repeated: TOHUM=5 */
let sd = +(process.env.TOHUM || 1); Math.random = () => { sd = (sd + 0x6d2b79f5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const settle = async () => { let calm = 0; for (let i = 0; i < 4000 && calm < 3; i++) { await new Promise((r) => real.setTimeout(r, pending ? 1 : 0)); calm = pending ? 0 : calm + 1; } };
const ev = (s) => vm.runInThisContext(s), held = new Set(), times = []; let bots = [], measure = false, frames = 0;
const KEY = { w: 'KeyW', space: 'Space', up: 'ArrowUp', enter: 'Enter', s: 'KeyS', down: 'ArrowDown', a: 'KeyA', d: 'KeyD', left: 'ArrowLeft', right: 'ArrowRight', esc: 'Escape' }, code = (k) => KEY[k] || k;
const evt = (k) => ({ code: code(k), key: k, repeat: false, target: body, preventDefault() {}, stopPropagation() {} });
const api = {
  ev, errors, missing, sounds, store,
  down(k) { if (!held.has(k)) { held.add(k); fire('keydown', evt(k)); } }, up(k) { if (held.delete(k)) fire('keyup', evt(k)); },
  /* a player that presses real keys: bot('w', () => true/false) is asked every frame; bot(null) removes all */
  bot(k, f) { if (!k) { bots.forEach(([q]) => api.up(q)); bots = []; } else bots.push([k, f]); },
  async run(n, each) { for (let i = 0; i < n; i++) { for (const [k, f] of bots) (f() ? api.down : api.up)(k); now += 16.67; const due = timers.filter((t) => t[1] <= now); timers = timers.filter((t) => t[1] > now); for (const t of due) t[2](); const r = rafs; rafs = []; const t0 = real.hr(); for (const [, f] of r) f(now); if (measure && r.length) { api.cv().getContext('2d').getImageData(0, 0, 1, 1); times.push(real.hr() - t0); } frames++; if (i % 30 === 29) await settle(); if (!measure && frames % 120 === 0) G.gc?.(); if (each && (await each(i)) === false) break; } },
  async tap(k, n = 4) { api.down(k); await api.run(n); api.up(k); await api.run(2); },
  cv: () => body.kids.find((k) => k.tagName === 'CANVAS'),
  /* menu: the buttons now on the screen, as [action, text] */
  ui: () => [...(ids.ui?.innerHTML || '').matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].map((m) => [m[1].match(/data-a="([^"]*)"/)?.[1], m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), /disabled/.test(m[1]) ? 'locked' : '']),
  text: () => (ids.ui?.innerHTML || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
  async click(a) { const all = api.ui().concat([['ses', ''], ['dur', '']]), b = all.find((q) => q[0] === a); if (!b) throw Error(`No button "${a}". On screen: ${JSON.stringify(api.ui())}`); if (b[2]) throw Error(`Button "${a}" is locked`); const t = Object.assign(el('button'), { disabled: false, dataset: { a } }); t.closest = () => t; ids.ui.onclick({ target: t, preventDefault() {} }); await settle(); await api.run(2); },
  shot(name) { fs.writeFileSync(path.join(out, name + '.png'), api.cv().toBuffer('image/png')); },
  /* contact sheet: n pictures, one every `gap` frames, in one PNG with cols columns */
  async sheet(name, n = 12, gap = 6, cols = 4, w = 480) { const h = Math.round(w * 9 / 16), k = createCanvas(cols * w, Math.ceil(n / cols) * h), c = k.getContext('2d'); for (let i = 0; i < n; i++) { await api.run(gap); c.drawImage(api.cv(), (i % cols) * w, ((i / cols) | 0) * h, w, h); c.fillStyle = '#fff'; c.font = '14px sans-serif'; c.fillText(String((i + 1) * gap), (i % cols) * w + 6, ((i / cols) | 0) * h + 16); } fs.writeFileSync(path.join(out, name + '.png'), k.toBuffer('image/png')); },
  /* card picture 480x360 from the stage: crop x,y,w (4:3) in stage units */
  async card(file, x = 120, y = 0, w = 720) { const k = createCanvas(480, 360), s = api.cv().width / 960; k.getContext('2d').drawImage(api.cv(), x * s, y * s, w * s, w * .75 * s, 0, 0, 480, 360); for (let q = 80; q > 10; q -= 6) { const b = k.toBuffer('image/webp', q); if (b.length < 15000) { fs.writeFileSync(file, b); break; } } },
  /* speed: frame times in ms on this machine and times 6 */
  async perf(n = 900) { times.length = 0; measure = true; await api.run(n); measure = false; const t = times.slice(20).sort((a, b) => a - b), q = (p) => +(t[Math.floor(t.length * p)] * 6).toFixed(1); return { frames: t.length, scale: ev('scale'), 'x6 median ms': q(.5), 'x6 p95 ms': q(.95), 'x6 p99 ms': q(.99), 'over 16.7 ms %': +(100 * t.filter((v) => v * 6 > 16.7).length / t.length).toFixed(1) }; },
  /* like run, without pauses for loading: for long bot matches after o.fast() */
  async sync(n, each) { for (let i = 0; i < n; i++) { for (const [k, f] of bots) (f() ? api.down : api.up)(k); now += 16.67; if (timers.length) { const due = timers.filter((t) => t[1] <= now); if (due.length) { timers = timers.filter((t) => t[1] > now); for (const t of due) t[2](); } } const r = rafs; rafs = []; for (const [, f] of r) f(now); if (i % 600 === 0) await settle(); if (each && each(i) === false) break; } },
  /* no drawing: many times faster, for matches between bots */
  fast(on = true) { ev(on ? 'globalThis.__p ||= paint; paint = () => {}' : 'paint = globalThis.__p'); },
  log: (...a) => real.log(...a)
};
process.on('uncaughtException', (e) => { errors.push(String(e.stack || e).split('\n').slice(0, 4).join(' | ')); });
for (const m of html.matchAll(/<script src="([^"]+)"/g)) { const f = path.join(dir, m[1]); vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f }); }
const S = ev('typeof Snd==="undefined"?null:Snd'); if (S) for (const k in S) if (typeof S[k] === 'function' && !['wake', 'set', 'tone', 'noise'].includes(k)) { const f = S[k]; S[k] = function (...a) { sounds[k] = (sounds[k] || 0) + 1; return f.apply(this, a); }; }
await settle(); await api.run(5);
try { await (await import(pathToFileURL(path.resolve(scen)))).default(api); } catch (e) { errors.push('Scenario: ' + String(e.stack || e).split('\n').slice(0, 4).join(' | ')); }
if (missing.size) real.log('Pictures not there yet (placeholder shown):', [...missing].join(', '));
real.log(errors.length ? 'ERRORS:\n' + [...new Set(errors)].slice(0, 12).join('\n') : 'No errors.'); process.exit(errors.length ? 1 : 0);
