// The small band for the music: one or two notes of each instrument. root = the note that was recorded (none for drums).
import { SR, TAU, luck, rnd, buf, fill, add, mul, note, hit, line, bend, hold, osc, noise, modes, filt, sat, norm, room, mono, pluck } from './sentez.mjs';
import { brass, bar, crack, thud } from './efektler.mjs';
const air = (x, wet = .16, tail = .22) => mono(room(x, { size: .7, tail, wet, extra: tail * .7 }));
const cut = (x, d) => { const n = Math.min(x.length, Math.round(d * SR)), o = x.slice(0, n), f = Math.round(.05 * SR); for (let i = 0; i < f; i++) o[n - 1 - i] *= i / f; return o; };
const K = {};
K.kick = () => { luck(1); return cut(add(sat(osc(.28, bend([0, 210], [.03, 85], [.2, 50]), hit(.075, .001)), 2.6), crack(.02, 2600, .8, .003), 0, .35), .24); };
K.snare = () => { luck(2); const o = add(modes(.22, 190, [[1, .7, .045], [1.6, .4, .03]]), filt(noise(.22, hit(.05, .0006)), 'hp', 1500), 0, .8); return cut(air(sat(norm(o), 1.5), .12, .15), .24); };
K.hat = () => { luck(3); return cut(filt(noise(.09, hit(.016, .0005)), 'hp', 7000), .08); };
K.clap = () => { luck(4); const o = buf(.2); for (const at of [0, .011, .021, .033]) add(o, filt(noise(.14, hit(at > .03 ? .035 : .005, .0004)), 'bp', 1450, .9), at); return cut(air(norm(o), .2, .2), .24); };
K.dum = () => { luck(5); const o = add(osc(.4, bend([0, 165], [.03, 104], [.3, 92]), hit(.11, .0015)), modes(.3, 214, [[1, .35, .05], [1.71, .2, .03]])); add(o, crack(.03, 900, .8, .006), 0, .6); return cut(air(sat(norm(o), 1.6), .1, .2), .38); };
K.tek = () => { luck(6); const o = modes(.16, 830, [[1, .7, .022], [1.52, .55, .017], [2.34, .4, .011], [3.4, .25, .007]]); add(o, crack(.03, 4200, .8, .004), 0, 1); return cut(air(norm(o), .12, .15), .18); };
K.ka = () => { luck(7); const o = modes(.12, 640, [[1, .6, .016], [1.6, .45, .011], [2.5, .25, .007]]); add(o, crack(.03, 2600, .7, .006), 0, 1); return cut(norm(o), .11); };
K.shake = () => { luck(8); return cut(filt(noise(.12, line([0, 0], [.025, 1], [.06, .3], [.12, 0])), 'bp', 6500, .8), .11); };
K.tom = () => { luck(9); const o = add(osc(.4, bend([0, 190], [.05, 128], [.35, 108]), hit(.1, .001)), crack(.05, 1300, .7, .012), 0, .6); return cut(air(sat(norm(o), 2), .12, .2), .36); };
K.crash = () => { luck(10); const o = filt(noise(1.1, hit(.3, .001)), 'hp', 3800); add(o, modes(1.1, 3130, [[1, .1, .3], [1.34, .1, .25], [1.79, .08, .2], [2.3, .06, .2]])); return cut(o, 1); };
K.bass = () => { luck(11); const f = note('A2'), o = add(filt(osc(.8, f, 1, 'saw'), 'lp', (t) => 260 + 2300 * Math.exp(-t / .07), 1.6), osc(.8, f, .5)); mul(o, (t) => Math.min(1, t / .003) * (.55 * Math.exp(-t / .5) + .45 * Math.exp(-t / .09))); return cut(sat(norm(o), 2), .7); };
/* baglama: pairs of steel strings struck with a pick */
const baglama = (n, d) => () => { luck(12 + d * 10); const f = note(n), o = buf(d + .05); add(o, pluck(d, f, { bright: .8, decay: .9935, at: .12 })); add(o, pluck(d, f * 1.0035, { bright: .75, decay: .993, at: .14 }), .004, .85); add(o, pluck(d, f * 2.004, { bright: .9, decay: .988, at: .1 }), .007, .4); add(o, crack(.015, 3200, 1, .002), 0, .3);
  const y = filt(filt(norm(o), 'pk', 480, 1.4, 4), 'pk', 2400, 1, 4); return cut(air(y, .12, .2), d); };
K.bag = baglama('A3', .95); K.bagu = baglama('A4', .8);
/* clarinet: hollow tone, a breath and a late wobble */
K.klar = () => { luck(15); const d = 1.05, f0 = note('A4'), f = (t) => f0 * (1 - .035 * Math.exp(-t / .022) + .0075 * Math.sin(TAU * 5.4 * t) * Math.min(1, Math.max(0, (t - .16) * 5))), o = osc(d, f, 1, 'pw.5'); add(o, osc(d, f, .22, 'saw')); const y = filt(filt(o, 'lp', (t) => 700 + 1900 * Math.min(1, t / .05) - 500 * Math.min(1, t), .9), 'pk', 1500, 1.6, 5); add(y, filt(noise(d, line([0, .3], [.05, .08], [1, .05])), 'bp', 1900, .8)); return cut(air(mul(y, (t) => Math.min(1, t / .022) * (1 - .25 * Math.min(1, t))), .14, .25), 1.05); };
K.brass = () => { luck(16); return cut(air(brass(.62, note('D4'), { bite: 1.05, r: .12 }), .16, .25), .66); };
K.brasu = () => { luck(20); return cut(air(brass(.5, note('A4'), { bite: 1.05, r: .1, vib: .004 }), .16, .25), .56); };
K.mar = () => { luck(17); const f = note('G4'), o = bar(.75, f, .19, .07); return cut(air(o, .16, .25), .68); };
K.flut = () => { luck(18); const d = 1.35, f0 = note('C5'), f = (t) => f0 * (1 + .007 * Math.sin(TAU * 4.8 * t) * Math.min(1, t * 2)), o = osc(d, f); add(o, osc(d, (t) => 2 * f(t), .2)); add(o, osc(d, (t) => 3 * f(t), .07)); add(o, filt(noise(d, line([0, .5], [.06, .14], [1.3, .1])), 'bp', f0 * 2, 2)); return cut(air(mul(o, (t) => Math.min(1, t / .045) * (1 - .12 * Math.sin(TAU * 4.8 * t + 1) * Math.min(1, t * 2))), .24, .35), 1.35); };
K.pad = () => { luck(19); const d = 2.5, f = note('C4'), o = buf(d); for (const [r, a] of [[.997, .5], [1.003, .5], [2.001, .22], [1.5, .0]]) add(o, osc(d, f * r, a, 'tri', rnd())); const y = filt(o, 'lp', (t) => 700 + 700 * Math.min(1, t), .7); return cut(mul(y, (t) => Math.min(1, t / .22)), 2.5); };
export default K;
