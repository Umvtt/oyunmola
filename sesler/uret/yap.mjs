// Makes the whole pack: node sesler/uret/yap.mjs  (needs Node and ffmpeg with Opus). Writes ses.js and dinle.html one folder up.
import { execFileSync } from 'node:child_process'; import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import EFEKT from './efektler.mjs'; import CALGI from './calgilar.mjs'; import { SR, filt, loud, peak } from './sentez.mjs';
/* the sounds are worked out on four threads */
if (!isMainThread) { for (const [n, i] of workerData) { const x = EFEKT[n].k[i](); parentPort.postMessage([n + i, Array.isArray(x) ? x : [x]]); } process.exit(0); }
const jobs = Object.keys(EFEKT).flatMap((n) => EFEKT[n].k.map((_, i) => [n, i])), slow = (n) => /goal|cheer|ooh/.test(n), made = {}; jobs.sort((a, b) => slow(b[0]) - slow(a[0]));
await Promise.all([0, 1, 2, 3].map((q) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, i) => i % 4 === q) }); w.on('message', ([k, x]) => { made[k] = x; }); w.on('error', no); w.on('exit', ok); })));
const here = (f) => new URL(f, import.meta.url), tmp = mkdtempSync(join(tmpdir(), 'ses-')), keep = process.env.WAV;
const TEN = 10, db = (v) => TEN ** (v / 20), rows = [];
/* small and clean: no useless deep rumble, no silence at the end, full height */
function tidy(chs, trim) {
  chs = chs.map((x) => filt(x, 'hp', 48)); let n = chs[0].length; const top = Math.max(...chs.map(peak));
  if (trim) { const quiet = top * db(-46); while (n > 960 && chs.every((x) => Math.abs(x[n - 1]) < quiet)) n--; n = Math.min(chs[0].length, n + 480); }
  return chs.map((x) => { const o = x.slice(0, n), f = trim ? Math.min(960, n) : 0; for (let i = 0; i < f; i++) o[n - 1 - i] *= i / f; for (let i = 0; i < n; i++) o[i] *= .89 / top; return o; });
}
function pack(name, chs, kbit) {
  const n = chs[0].length, b = new Float32Array(n * chs.length); chs.forEach((x, k) => { for (let i = 0; i < n; i++) b[i * chs.length + k] = x[i]; }); const raw = join(tmp, 'a.f32'), out = keep ? join(keep, name + '.ogg') : join(tmp, name + '.ogg'); writeFileSync(raw, Buffer.from(b.buffer));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', SR, '-ac', chs.length, '-i', raw, '-c:a', 'libopus', '-b:a', kbit + 'k', '-vbr', 'on', '-compression_level', '10', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', out]);
  if (keep) writeFileSync(join(keep, `${name}.${chs.length}.f32`), Buffer.from(b.buffer)); return readFileSync(out);
}
const data = {}, waves = {};
/* 24 bars that show the shape of a sound on the page */
const shape = (x) => Array.from({ length: 24 }, (_, i) => { const a = Math.floor(i * x.length / 24), b = Math.floor((i + 1) * x.length / 24); let e = 0; for (let k = a; k < b; k++) e += x[k] ** 2; return Math.min(9, Math.round(Math.sqrt(e / (b - a)) * 22)); }).join('');
for (const n in EFEKT) {
  const s = EFEKT[n], k = s.k.map((_, i) => { const x = tidy(made[n + i], !s.loop); if (!i) waves[n] = shape(x[0]) + (x[0].length / SR).toFixed(2); const file = pack(`${n}-${i + 1}`, x, s.b || (x.length > 1 ? 46 : 34)); rows.push({ name: `${n} ${i + 1}`, sec: +(x[0].length / SR).toFixed(2), kb: +(file.length / 1024).toFixed(1) }); return { file, l: loud(x.length > 1 ? x[0].map((v, q) => (v + x[1][q]) * .5) : x[0]) }; });
  /* the versions of one sound are close in loudness; one volume for all keeps their character */
  const l = k.reduce((a, b) => a + b.l, 0) / k.length; data[n] = { v: +db(s.level - l).toFixed(3), j: s.j, m: s.m, p: s.p, ...(s.d && { d: s.d }), ...(s.loop && { l: s.loop }), k: k.map((q) => q.file.toString('base64')) };
}
const kit = {}; for (const n in CALGI) { const x = tidy([CALGI[n]()], false), file = pack('k-' + n, x, { pad: 14, klar: 24, flut: 22, crash: 24, hat: 24 }[n] || 28); kit[n] = file.toString('base64'); rows.push({ name: 'band ' + n, sec: +(x[0].length / SR).toFixed(2), kb: +(file.length / 1024).toFixed(1) }); }
const lines = (o) => '{\n' + Object.entries(o).map(([n, d]) => JSON.stringify(n) + ':' + JSON.stringify(d)).join(',\n') + '\n}';
const js = `${readFileSync(here('calar.js'), 'utf8').trim()}\n/*SOUNDS*/Ses.data(${lines(data)});\n/*BAND*/Ses.kit=${lines(kit)};\n/*TUNES*/${readFileSync(here('muzik.js'), 'utf8').trim()}\n/*END*/\n`;
writeFileSync(here('../ses.js'), js);
/* the page: next to ses.js in the folder, and as one file for sending around (TEK=path) */
const page = readFileSync(here('sayfa.html'), 'utf8').replace('/*WAVES*/', () => JSON.stringify(waves)); writeFileSync(here('../dinle.html'), page);
if (process.env.TEK) writeFileSync(process.env.TEK, page.replace('<script src="ses.js"></script>', () => `<script>\n${js}</script>`));
rmSync(tmp, { recursive: true, force: true });
console.table(rows); console.log('biggest effect', Math.max(...rows.filter((r) => !r.name.startsWith('band')).map((r) => r.kb)), 'KB; ses.js', (js.length / 1024).toFixed(0), 'KB'); console.log(Object.fromEntries(Object.entries(data).map(([n, d]) => [n, d.v])));
