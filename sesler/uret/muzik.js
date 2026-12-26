/* Music: four tunes written for OyunMola, as notes. Ses.mix turns one into a loop with the small band in Ses.kit.
   Notes: A4:2 = the note A4 for two sixteenths, -:4 = silence, C4+E4:4 = together, B4/A4:2 = slides up from A4, ! = louder, , = softer. Drums: one sign per sixteenth, big = loud. */
(() => {
  const x = (s, n) => Array(n).fill(s).join(' ');
  const A1 = 'A4:2 Bb4:2 C#5:2 D5:2 C#5:4! Bb4:2 A4:2 | E5/D5:3! D5:1 C#5:2 Bb4:2 C#5:4 -:4', A2 = 'D5:2 E5:2 F5:2! E5:2 D5:2 C#5:2 Bb4:2 C#5:2 | A4:3! Bb4:1 A4:2 G4:2 A4:4 -:2 E4:2', A3 = 'D5:1 E5:1 F5:2! E5:1 F5:1 E5:2 D5:2 C#5:2 Bb4:4 | A4:2! -:1 A4:1 A4:2! -:2 A4:2! -:6';
  const low = (s) => s.replace(/([A-G][#b]?)(\d)/g, (m, a, b) => a + (b - 1));
  Ses.score = {
    menu: { bpm: 116, bars: 16, g: .5, tracks: [
      { i: 'klar', v: .5, p: .12, e: .22, n: `${A1} | ${A2} | ${A1} | ${A3} | -:16 | F5:2 E5:2 F5:1 E5:1 D5:2 C#5:4 D5:3 -:1 | -:16 | E5:2 F5:2 E5:1 D5:1 C#5:2 Bb4:2 C#5:2 A4:3 -:1 | ${A1} | ${A3}` },
      { i: 'bag', v: .72, p: -.3, e: .12, g: 1.3, n: low(`${A1} | ${A2} | ${A1} | ${A3} | D5:2! D5:1 E5:1 F5:2 D5:2 A5:2! F5:2 D5:4 | -:8 D5:2 -:2 D5:2 -:2 | G5:2! G5:1 A5:1 Bb5:2 G5:2 D6:2! Bb5:2 G5:4 | -:8 A4:2 -:2 A4:2 E5:2 | ${A1} | ${A3}`) },
      { i: 'mar', v: .3, p: .4, g: .7, n: [...'AAGAAAGR', ...'DDGAAAGR'].map((c) => ({ A: x('-:2 A4+C#5+E5:2', 4), D: x('-:2 A4+D5+F5:2', 4), G: x('-:2 G4+Bb4+D5:2', 2) + ' ' + x('-:2 A4+C#5+E5:2', 2), R: '-:16' }[c])).join(' | ') },
      { i: 'bass', v: .75, g: .8, n: [...'AAGAAAGR', ...'DDGAAAGR'].map((c) => ({ A: 'A2:3! A2:1 -:2 A2:2 E2:3 E2:1 -:2 G2:2', D: 'D3:3! D3:1 -:2 D3:2 A2:3 A2:1 -:2 C#3:2', G: 'G2:3! G2:1 -:2 D3:2 A2:3 A2:1 -:2 E2:2', R: 'A2:2! -:1 A2:1 A2:2! -:2 A2:2! -:2 E2:1 F2:1 G2:1 G#2:1' }[c])).join(' | ') },
      { v: .72, p: -.08, n: x('D.TaAaT.D.aaT.Aa D.TaAaT.D.aaT.Aa D.TaAaT.D.aaT.Aa D.TaTaT.D.TaTaTa', 1) + x(' D.TaAaT.D.aaT.Aa D.TaAaT.D.aaT.Aa D.TaAaT.D.aaT.Aa D..DD...D..attTT', 1) + x(' D.TaAaT.D.aaT.Aa D.TaAaT.D.aaT.Aa D.TaAaT.D.aaT.Aa D.TaTaT.DTTaDTTa', 1) + ' D.TaAaT.D.aaT.Aa D.TaAaT.D.aaT.Aa D.TaAaT.D.aaT.Aa D..DD...D..attTT' },
      { v: .6, p: .2, n: x('................', 4) + x(' ....C.......C...', 3) + ' C..CC...C.......' + x(' ....C.......C..c', 4) + x(' ....C.......C...', 3) + ' C..CC...C.......' }, { v: .4, p: .5, n: x('x.X.x.X.x.X.x.X.', 16) }] },

    sport: { bpm: 126, bars: 16, g: .52, tracks: [
      { i: 'brass', v: .7, p: -.15, e: .1, g: .85, n: (() => { const D = 'D4+F#4+A4', C = 'C4+E4+G4', r = `${D}:2! -:1 ${D}:1 -:2 ${C}:2! -:2 ${D}:3! -:3`, q = `${r} | -:16 | ${r} | -:8 ${C}:2 C#4+F4+G#4:2 ${D}:3! -:1`; return `${q} | ${q} | G4+B4+D5:6! -:2 G4+B4+D5:2 -:2 A4+C5+E5:3 -:1 | F#4+A4+D5:6! -:10 | C4+E4+G4:6! -:2 C4+E4+G4:2 -:2 D4+F#4+A4:3 -:1 | A3+C#4+E4+G4:10! -:6 | -:16 | -:16 | ${r} | -:4 A3+C#4+G4:2 -:2 A3+C#4+G4:2 -:2 A3+C#4+G4:3! -:1`; })() },
      { i: 'brasu', v: .5, p: .25, e: .16, g: .9, n: (() => { const a = '-:4 A4:1 B4:1 C5:1 B4:1 A4:2! F#4:2 D4:3 -:1', b = '-:2 A4:1 C5:1 D5:3! C5:1 A4:4 -:4'; return `-:16 | ${a} | -:16 | ${b} | -:16 | ${a} | -:16 | -:2 D5:1 E5:1 F#5:3! E5:1 D5:4 -:4 | -:8 B4:2 D5:2 G5:3! -:1 | F#5:2 E5:1 D5:1 A4:4 -:8 | -:8 G4:2 C5:2 E5:3! -:1 | C#5:1 D5:1 E5:8! -:6 | -:16 | -:8 A4:1 A4:1 B4:1 B4:1 C5:1 C5:1 C#5:2! | -:16 | -:16`; })() },
      { i: 'bass', v: .75, g: .75, n: (() => { const d = 'D3:2! -:1 D3:1 -:2 C3:2 -:1 A2:1 C3:1 C#3:1 D3:2 A2:2'; return `${x(d + ' |', 8)} G2:2! -:1 G2:1 -:2 G2:2 B2:2 D3:2 G2:2 F#2:2 | D3:2! -:1 D3:1 -:2 D3:2 F#2:2 A2:2 D3:2 -:2 | C3:2! -:1 C3:1 -:2 C3:2 E2:2 G2:2 C3:2 C#3:2 | A2:2! -:1 A2:1 -:2 A2:2 C#3:2 E3:2 G3:2 E3:2 | -:16 | -:16 | ${d} | A2:2! -:2 A2:2! -:2 A2:2! -:2 A2:1 B2:1 C3:1 C#3:1`; })() },
      { v: .8, n: `Z............... ${x('................', 7)} Z............... ${x('................', 5)} Z............... ................`.replace(/Z/g, 'z') },
      { v: .9, n: `${x('K..kS..k.kK.S...', 7)} K..kS.SsS.SsSSSS ${x('K..kS..k.kK.S..k', 3)} K..kS..kK.S.SsSS K..KK..KK..KK.K. K..KK..KK.S.SsSS K..kS..k.kK.S... K...K...K...SSSS` },
      { v: .7, p: .3, n: `${x('................', 4)} ${x('....C.......C...', 4)} ${x('....C.......C...', 4)} C.C..C.C..C.C.C. C.C..C.C..CCC.C. ....C.......C... ....C...C...C...` }, { v: .5, p: -.4, n: `${x('................', 12)} o.oOo.oOo.oOo.oO o.oOo.oOo.oOO.O. ................ ................` }, { v: .5, p: .45, n: x('H.h.H.h.H.h.H.hh', 16) }] },

    action: { bpm: 150, bars: 16, g: .44, tracks: [
      { i: 'bagu', v: .62, p: .22, e: .16, g: 1.2, n: (() => { const a = 'E4:1! E4:1 F4:1 E4:1 G#4:1! F4:1 E4:2 B4:1! A4:1 G#4:1 F4:1 E4:2 -:2', b = 'E4:1! E4:1 F4:1 E4:1 G#4:1! F4:1 E4:2 D4:1 E4:1 F4:1 G#4:1 A4:2! G#4:2', c = 'A4:1! A4:1 B4:1 A4:1 C5:1! B4:1 A4:2 E5:1! D5:1 C5:1 B4:1 A4:2 -:2', d = 'B4:1! C5:1 B4:1 A4:1 G#4:1! A4:1 G#4:1 F4:1 E4:2! E4:2 E4:2! -:2'; return `${a} | ${b} | ${a} | ${d} | ${a} | ${b} | ${c} | ${d} | ${c} | F4:1! F4:1 G4:1 F4:1 A4:1! G4:1 F4:2 C5:1! Bb4:1 A4:1 G4:1 F4:2 -:2 | ${c} | ${d} | -:16 | -:16 | ${a} | E4:1! F4:1 G#4:1 A4:1 B4:1! C5:1 D5:1 E5:1 F5:2! E5:2 E5:2! -:2`; })() },
      { i: 'brass', v: .7, p: -.2, e: .12, g: .8, n: `${x('-:16 |', 3)} -:8 E4+B4:2! E4+B4:2 E4+B4:2! -:2 | E4+B4:3! -:13 | -:8 D4+A4:2 -:2 E4+B4:3! -:1 | -:16 | -:8 E4+B4:2! E4+B4:2 E4+B4:2! -:2 | A3+E4+A4:6! -:2 C4+G4:4 E4+B4:3 -:1 | F4+C5:6! -:2 A4+C5:4 F4+C5:3 -:1 | A3+E4+A4:6! -:2 C4+G4:4 E4+B4:3 -:1 | G#4+B4:6! -:2 E4+G#4+B4:2! E4+G#4+B4:2 E4+G#4+B4:2! -:2 | E3+B3:3! -:5 F3+C4:3! -:5 | E3+B3:3! -:1 G#3+E4:3 -:1 A3+F4:3! -:1 B3+G#4:3! -:1 | -:16 | -:8 F4+C5:2! E4+B4:2 E4+B4:2! -:2` },
      { i: 'bass', v: .85, g: .7, n: (() => { const e = 'E2:2! E2:2 E3:1 E2:1 F2:2 E2:2! E2:2 G#2:2 F2:2', a = 'A2:2! A2:2 A3:1 A2:1 B2:2 C3:2! C3:2 E3:2 D3:2', f = 'F2:2! F2:2 F3:1 F2:1 G2:2 A2:2! A2:2 C3:2 Bb2:2', z = 'E2:2! E2:2 F2:2 G#2:2 E2:2! E2:2 E2:2! -:2'; return `${e} | ${e} | ${e} | ${z} | ${e} | ${e} | ${a} | ${z} | ${a} | ${f} | ${a} | ${z} | ${x('E2:1! E2:1', 8)} | ${x('E2:1! E2:1', 8)} | ${e} | ${z}`; })() },
      { v: .85, n: `${x('K...K...K...K...', 3)} K...K...K.K.K.SS ${x('K...S..kK...S...', 3)} K...S..kK.S.S.SS ${x('K...S..kK...S..k', 3)} K...S..kK.S.S.SS K...K...K...K... K.K.K.K.S.S.SSSS K...S..kK...S... K...S..kK.S.S.SS` },
      { v: .75, p: -.2, n: x('D.TatATaDaTAtATa', 12) + ' D.TTD.TTD.TTD.TT DATADATADTDTDTDT D.TatATaDaTAtATa D.TatATaDTDTT.T.' }, { v: .5, p: .4, n: x('h.H.h.H.h.H.h.H.', 16) }, { v: .5, n: `${x('................', 4)} z............... ${x('................', 3)} z............... ${x('................', 5)} z............... ................` }] },

    calm: { bpm: 86, bars: 12, g: .62, tracks: [
      { i: 'mar', v: .55, p: -.2, e: .3, g: 2, n: (() => { const m = (...n) => n.map((q, i) => `${q}:2${i % 4 ? ',' : ''}`).join(' '), C = m('C4', 'G4', 'E5', 'G4', 'D5', 'G4', 'E5', 'C5'), A = m('A3', 'E4', 'C5', 'E4', 'B4', 'E4', 'C5', 'G4'), F = m('F3', 'C4', 'A4', 'E4', 'G4', 'C4', 'A4', 'C5'), G = m('G3', 'D4', 'B4', 'D4', 'A4', 'D4', 'B4', 'D5'), D = m('D4', 'A4', 'F5', 'A4', 'E5', 'A4', 'F5', 'C5'); return [C, A, F, G, C, A, D, G, F, G, A, G].join(' | '); })() },
      { i: 'flut', v: .42, p: .2, e: .35, g: 1, n: 'E5:6 G5:2 D5:4 C5:4 | -:4 C5:2 D5:2 E5:6 -:2 | A4:6 C5:2 D5:4 A4:4 | G4:8 -:8 | E5:6 G5:2 A5:4 G5:4 | -:4 E5:2 D5:2 C5:6 -:2 | D5:4 F5:4 E5:4 D5:4 | D5:10 -:6 | A5:4 G5:2 E5:2 G5:6 -:2 | D5:4 E5:2 G5:2 D5:6 -:2 | C5:4 D5:2 E5:2 C5:4 A4:4 | B4:4 D5:4 G4:4 -:4' },
      { i: 'pad', v: .34, p: .1, g: 1.02, n: 'E4+G4+B4:16 | E4+G4+C5:16 | E4+A4+C5:16 | D4+G4+B4:16 | E4+G4+B4:16 | E4+G4+C5:16 | F4+A4+C5:16 | D4+G4+B4:16 | E4+A4+C5:16 | D4+G4+B4:16 | E4+G4+C5:16 | D4+F4+B4:16' },
      { i: 'bass', v: .4, g: .95, n: ['C3', 'A2', 'F2', 'G2', 'C3', 'A2', 'D3', 'G2', 'F2', 'G2', 'A2', 'G2'].map((b) => `${b}:7 -:1 ${b}:3, ${b}:3, -:2`).join(' | ') },
      { v: .35, p: .4, n: x('x.x.X.x.x.x.X.xx', 12) }, { v: .22, p: -.3, n: x('d.......d..a....', 12) }] }
  };
  /* stands on its own, so it can also run beside the game on the second processor core */
  Ses.mix = function* (S, kit, rate) {
    /* where each instrument was recorded */
    const DRUM = { K: 'kick', S: 'snare', H: 'hat', C: 'clap', D: 'dum', T: 'tek', A: 'ka', X: 'shake', O: 'tom', Z: 'crash' };
    const ROOT = { bass: 45, bag: 57, bagu: 69, klar: 69, brass: 62, mar: 67, brasu: 69, flut: 72, pad: 60 }, TONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const key = (s) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return TONE[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + 12 * (+m[3] + 1); };
    const step = 15 / S.bpm * rate, n = Math.round(S.bars * 16 * step), L = new Float32Array(n), R = new Float32Array(n), send = new Float32Array(n); let sd = 7; const luck = () => ((sd = (sd * 16807) % 2147483647) / 2147483647) * 2 - 1;
    let p = 0, i = 0;
    /* one stretch of one note. Kept plain and short, because nearly all the work happens here */
    function run(s, k, to, len, rel, end, r0, dr, slide, r1, l, r, e) { for (; k < to && p < end; k++) { const q = p | 0; let v = s[q] + (s[q + 1] - s[q]) * (p - q); if (k > len) v *= 1 - (k - len) / rel; L[i] += v * l; R[i] += v * r; send[i] += v * e; p += k < slide ? r0 + dr * k : r1; if (++i === n) i = 0; } }
    function* put(s, at, len, r0, r1, g, pan, echo) {
      if (!s) return; const l = g * Math.sqrt((1 - pan) / 2) * 1.2, r = g * Math.sqrt((1 + pan) / 2) * 1.2, rel = Math.round(.045 * rate), end = s.length - 2, slide = r0 === r1 ? 0 : .07 * rate, last = Math.min(len + rel, end / Math.min(r0, r1) + 1); p = 0; i = ((Math.round(at) % n) + n) % n;
      for (let k = 0; k < last && p < end; k += 4096) { run(s, k, Math.min(last, k + 4096), len, rel, end, r0, slide ? (r1 - r0) / slide : 0, slide, r1, l, r, g * echo); yield; }
    }
    for (const t of S.tracks) {
      let at = 0;
      if (!t.i) for (const c of t.n.replace(/[\s|]/g, '')) { const s = kit[DRUM[c.toUpperCase()]]; if (s) { yield* put(s, at + luck() * .003 * rate, 1e9, 1, 1, t.v * (c < 'a' ? 1 : .5) * (1 + luck() * .08), t.p || 0, 0); } at += step; }
      else for (const w of t.n.split(/[\s|]+/)) {
        if (!w) continue; const m = /^([^:]+):(\d+)([!,]?)$/.exec(w), d = +m[2] * step;
        if (m[1] !== '-') { const all = m[1].split('+'); for (const q of all) { const [a, from] = q.split('/'), r1 = 2 ** ((key(a) - ROOT[t.i]) / 12), r0 = from ? 2 ** ((key(from) - ROOT[t.i]) / 12) : r1; yield* put(kit[t.i], at + (luck() + .3) * .004 * rate, d * (t.g || .95), r0, r1, t.v * (m[3] === '!' ? 1.2 : m[3] ? .7 : 1) * (1 + luck() * .05) / Math.sqrt(all.length), t.p || 0, t.e || 0); } }
        at += d;
      }
      if (Math.abs(at - n) > step / 2) throw Error('Track length is ' + at / step / 16 + ' bars, not ' + S.bars);
    }
    /* echo from side to side, in time with the beat; it runs over the seam, so the loop has no hole */
    const D = Math.round(3 * step); let lo = 0; const back = new Float32Array(n);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { const j = i < D ? i - D + n : i - D; lo += (send[j] + back[j] * .42 - lo) * .45; back[i] = lo; if (i % 6000 === 0) yield; }
    const half = Math.round(1.5 * step), g = S.g || 1, lid = (v) => (v > .7 ? .7 + .28 * Math.tanh((v - .7) / .28) : v < -.7 ? -.7 + .28 * Math.tanh((v + .7) / .28) : v);
    for (let i = 0; i < n; i++) { L[i] = lid((L[i] + back[i] * .8) * g); R[i] = lid((R[i] + back[i < half ? i - half + n : i - half] * .8) * g); if (i % 6000 === 0) yield; }
    return [L, R];
  };
})();
