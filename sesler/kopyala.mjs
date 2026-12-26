// Puts the sounds a game needs into its folder, as one file ses.js.
//   node sesler/kopyala.mjs games/<id>                     finds the sounds by reading the game's scripts
//   node sesler/kopyala.mjs games/<id> jump slam music     these ones (music = all four tunes, or menu sport action calm)
//   node sesler/kopyala.mjs games/<id> all                 everything
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import vm from 'node:vm';
const [dir, ...asked] = process.argv.slice(2); if (!dir) { console.error('Give the game folder.'); process.exit(1); }
const src = readFileSync(new URL('./ses.js', import.meta.url), 'utf8'), at = (m) => src.indexOf('/*' + m + '*/'), part = (a, b) => src.slice(at(a) + a.length + 4, at(b));
const player = src.slice(0, at('SOUNDS')), sounds = JSON.parse(part('SOUNDS', 'BAND').trim().slice(9, -2)), kit = JSON.parse(part('BAND', 'TUNES').trim().slice(8, -1)), tunes = part('TUNES', 'END');
const box = vm.createContext({ Ses: {} }); vm.runInContext(tunes, box); const score = vm.runInContext('Ses.score', box), TUNES = Object.keys(score);
/* old engine call -> new sound, the same list as bridge() in the player */
const OLD = { punch: 'hit', hit: 'hit', slam: 'slam', boom: 'boom', boing: 'bounce', jump: 'jump', whistle: 'whistle', click: 'click', coin: 'coin', fanfare: 'win', win: 'win', sad: 'lose', lose: 'lose', cheer: 'cheer', aww: 'ooh' };
const want = new Set();
if (asked.length) for (const a of asked) { if (a === 'all') [...Object.keys(sounds), ...TUNES].forEach((n) => want.add(n)); else if (a === 'music') TUNES.forEach((n) => want.add(n)); else if (sounds[a] || score[a]) want.add(a); else { console.error(`There is no sound "${a}". Sounds: ${Object.keys(sounds).join(' ')}. Music: ${TUNES.join(' ')}`); process.exit(1); } }
else {
  const code = readdirSync(dir).filter((f) => /\.(js|html)$/.test(f) && f !== 'ses.js').map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  for (const [, n] of code.matchAll(/\bSes\??\.(\w+)/g)) if (sounds[n]) want.add(n);
  for (const [, n] of code.matchAll(/\bSes\??\.play\(\s*['"`](\w+)/g)) if (sounds[n]) want.add(n);
  for (const [, n] of code.matchAll(/\b(?:Snd|this)\.(\w+)\(/g)) if (OLD[n]) want.add(OLD[n]);
  if (/\bSes\??\.music\(/.test(code)) { const named = TUNES.filter((t) => new RegExp(`['"\`]${t}['"\`]`).test(code)); (named.length ? named : TUNES).forEach((t) => want.add(t)); }
  /* Ses[name]() with a name made while playing: take everything, so no sound is ever missing */
  if (/\bSes\[/.test(code) || /\bSes\.play\(\s*[^'"`\s]/.test(code)) Object.keys(sounds).forEach((n) => want.add(n));
}
if (want.has('count')) want.add('go'); if (want.has('combo')) want.add('coin');
const mine = Object.fromEntries(Object.entries(sounds).filter(([n]) => want.has(n))), songs = TUNES.filter((t) => want.has(t)); let out = `${player}Ses.data(${JSON.stringify(mine)});\n`;
if (songs.length) {
  const DRUM = { K: 'kick', S: 'snare', H: 'hat', C: 'clap', D: 'dum', T: 'tek', A: 'ka', X: 'shake', O: 'tom', Z: 'crash' }, need = new Set();
  for (const t of songs) for (const k of score[t].tracks) if (k.i) need.add(k.i); else for (const c of k.n.toUpperCase()) if (DRUM[c]) need.add(DRUM[c]);
  out += `Ses.kit=${JSON.stringify(Object.fromEntries(Object.entries(kit).filter(([n]) => need.has(n))))};\n${tunes.trim()}\n`;
}
writeFileSync(join(dir, 'ses.js'), out); console.log(`${join(dir, 'ses.js')}: ${(out.length / 1024).toFixed(0)} KB. Sounds: ${Object.keys(mine).join(' ') || 'none'}. Music: ${songs.join(' ') || 'none'}.`);
