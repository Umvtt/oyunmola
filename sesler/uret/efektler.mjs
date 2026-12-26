// The effects. Each entry: level = how loud in the game (dB on small speakers), j = random pitch, m = how many at once, p = importance, k = the versions.
import { SR, TAU, luck, rnd, buf, fill, add, mul, note, hit, line, bend, hold, osc, noise, modes, filt, sat, norm, voice, room, mono, pluck } from './sentez.mjs';

/* ---------- building blocks ---------- */
const thud = (from, to, tau, d = tau * 5, drive = 2.5) => sat(osc(d, bend([0, from], [.03, (from + to) / 2.4], [.12, to]), hit(tau, .001)), drive);
const crack = (d, f, q = .8, tau = d / 4) => filt(noise(d, hit(tau, .0005)), 'bp', f, q);
const ease = (x, d = .04) => { const n = Math.min(x.length, Math.round(d * SR)); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return x; };
const small = (x, wet = .12, tail = .12) => mono(room(ease(x), { size: .5, tail, wet, extra: tail * .8 }));
/* jaw harp spring: a low buzzing string whose mouth opens and closes while it calms down */
function spring(d, f0, { wob = 11, mouth = [420, 1500], tau = .2, deep = .1, slow = .3 } = {}) {
  const ph = (t) => wob * (t + slow * t * t) * TAU, w = (t) => Math.exp(-t / (tau * 1.9)), src = osc(d, (t) => f0(t) * (1 + deep * Math.sin(ph(t)) * w(t)), 1, 'saw');
  const mid = Math.sqrt(mouth[0] * mouth[1]), half = Math.log(mouth[1] / mouth[0]) / 2, fc = (t) => mid * Math.exp(half * Math.sin(ph(t) + .6) * (.35 + .65 * w(t)));
  const o = filt(src, 'bp', fc, 4.5); add(o, filt(src, 'bp', (t) => fc(t) * 2.1, 6), 0, .4); add(o, osc(d, (t) => f0(t) * (1 + deep * Math.sin(ph(t)) * w(t)), .28)); return mul(o, hit(tau, .003));
}
/* a crowd of school kids shouting one word. say(i) gives the pitch curve and the mouth of one kid */
function crowd(d, n, spread, contour, mouth, { hoarse = .05, wide = 1, low = 190, high = 340, end = .3 } = {}) {
  const L = buf(d), R = buf(d);
  for (let i = 0; i < n; i++) {
    const at = Math.abs(rnd(-1, 1) * rnd()) * spread, len = d - at - rnd(0, end), base = low * (high / low) ** rnd(), st = rnd(.92, 1.1), g = rnd(.5, 1), pan = rnd(-wide, wide), near = rnd() < .2 ? 1.5 : 1;
    const v = voice(len, (t) => base * contour(t / st), mouth.map(([t, m]) => [t * st, m]), { size: rnd(1.02, 1.3), rough: rnd(.02, hoarse), air: rnd(.05, .22), vib: rnd(.005, .02) }); mul(v, hold(len, rnd(.03, .07), rnd(.18, .4)));
    add(L, v, at, g * near * Math.sqrt((1 - pan) / 2)); add(R, v, at, g * near * Math.sqrt((1 + pan) / 2));
  } return [L, R];
}
function claps(LR, n, from, to, g = 1) { for (let i = 0; i < n; i++) { const at = from + (to - from) * Math.sqrt(rnd()) * rnd(.6, 1), f = rnd(900, 2300), c = filt(noise(.05, (t) => (hit(.007, .0004)(t) + .7 * (t > .009 ? hit(.012, .0004)(t - .009) : 0))), 'bp', f, 1.3), a = g * rnd(.25, 1), p = rnd(); add(LR[0], c, at, a * Math.sqrt(1 - p)); add(LR[1], c, at, a * Math.sqrt(p)); } return LR; }
const fingers = (d, a, b, c) => { const o = osc(d, bend([0, a], [d * .3, b], [d * .55, b * .97], [d, c]), hold(d, .02, .06)); return add(o, filt(noise(d, hold(d, .02, .06)), 'bp', b, 6), 0, .5); };
const both = (LR, x, at, g, pan = 0) => { add(LR[0], x, at, g * Math.sqrt((1 - pan) / 2)); add(LR[1], x, at, g * Math.sqrt((1 + pan) / 2)); return LR; };
const glue = (LR, k) => { const m = Math.max(...LR.map((x) => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); return p; })); LR.forEach((x) => { for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] / m * k) / Math.tanh(k); }); return LR; };
/* brass: three slightly different horns, brighter when louder */
export function brass(d, f, { bite = 1, scoop = .04, a = .018, r = .07, vib = 0 } = {}) {
  const o = buf(d), e = (t) => Math.min(1, t / a) * (.72 + .28 * Math.exp(-t / .09)) * Math.min(1, Math.max(0, (d - t) / r));
  for (const c of [-.004, .001, .0045]) add(o, osc(d, (t) => val(f, t) * (1 + c - scoop * Math.exp(-t / .018) + vib * Math.sin(t * 5.6 * TAU) * Math.min(1, t * 2.5)), 1, 'saw', rnd()));
  const y = filt(filt(o, 'lp', (t) => 500 + 4200 * bite * e(t) ** 1.5, .8), 'pk', 1250, 1.2, 5); return mul(y, e);
}
const val = (v, t) => (typeof v === 'function' ? v(t) : v);
/* a pan or a wooden head */
const bonk = (f, d = .28, tau = .06) => add(modes(d, f, [[1, 1, tau], [2.42, .55, tau * .55], [4.1, .3, tau * .35], [1.51, .3, tau * .8]]), crack(.02, f * 5, 1), 0, .35);
const bar = (d, f, tau, glass = .2) => add(modes(d, f, [[1, 1, tau], [3.93, .28, tau * .32], [9.3, .1, tau * .12], [2, .12, tau * .6]]), modes(d, f * 2, [[1, glass, tau * 1.3], [2.76, glass * .5, tau * .6]]));
/* rubber lips: a raspberry */
function raspberry(d, f, loud = 1) { let g = 1, last = 0; const src = osc(d, (t) => f(t) * g, 1, 'pw.22'), o = fill(d, (t, i) => { const v = src[i]; if (v > 0 && last <= 0) g = rnd(.86, 1.14); last = v; return v; }); return mul(add(filt(o, 'bp', 480, 1.1), filt(o, 'bp', 1250, 2), 0, .6), (t) => loud * hold(d, .012, .09)(t)); }

/* ---------- the sounds ---------- */
const S = {};
S.jump = { level: -19, j: .05, m: 3, p: 2, k: [0, 1, 2].map((v) => () => {
  luck(11 + v); const f = bend([0, [230, 270, 200][v]], [.05, [330, 420, 260][v]], [.13, [640, 760, 560][v]], [.2, [590, 660, 600][v]]), d = .24, e = (t) => Math.min(1, t / .006) * Math.exp(-Math.max(0, t - .07) / .05);
  const s = add(osc(d, f, 1, 'tri'), osc(d, f, .35, 'saw')), o = add(filt(s, 'bp', bend([0, 420], [.13, 1700], [.2, 1300]), 2.2), s, 0, .4); mul(o, e);
  return small(add(o, filt(noise(d, line([0, 0], [.03, .5], [.16, 0])), 'bp', bend([0, 700], [.15, 3200]), 1.5), 0, .5), .1);
}) };
S.bounce = { level: -16, j: .06, m: 3, p: 3, k: [
  () => { luck(21); return small(add(add(buf(.62), spring(.6, bend([0, 210], [.05, 150], [.4, 138], [.6, 132]), { wob: 10.5, tau: .15 }), .006), thud(260, 95, .03), 0, .5)); },
  () => { luck(22); const f = bend([0, 135], [.09, 430], [.17, 300], [.24, 375], [.31, 310], [.38, 345], [.5, 318]), o = osc(.5, f, hit(.13, .004), 'tri'); add(o, filt(osc(.5, f, hit(.12, .004), 'saw'), 'bp', (t) => f(t) * 3.2, 3), 0, .7); return small(add(o, thud(240, 110, .025), 0, .5)); },
  () => { luck(23); const o = buf(.75); add(o, spring(.72, bend([0, 135], [.07, 92], [.7, 78]), { wob: 7.2, mouth: [330, 1250], tau: .19, deep: .16, slow: .5 }), .012); add(o, crack(.09, 1150, .7, .014), 0, .9); add(o, thud(210, 80, .06), 0, .6); return small(o); }
] };
S.hit = { level: -14.5, j: .08, m: 4, p: 3, k: [
  () => { luck(31); const o = buf(.2); add(o, crack(.12, 1500, .7, .016)); add(o, filt(noise(.03, hit(.004, .0003)), 'hp', 3800), 0, .6); add(o, thud(330, 150, .035), 0, .75); return small(sat(norm(o), 1.8), .14); },
  () => { luck(32); const o = buf(.24); add(o, bonk(430, .22, .035), 0, .8); add(o, thud(240, 105, .045), 0, .8); add(o, crack(.06, 2300, .8, .008), 0, .7); return small(sat(norm(o), 1.6), .12); },
  () => { luck(33); const o = buf(.24); add(o, filt(noise(.18, hit(.028, .0008)), 'lp', bend([0, 4200], [.09, 500]), .9)); add(o, thud(260, 88, .055), 0, .95); add(o, crack(.03, 900, 1.4, .009), 0, 1.2); return small(sat(norm(o), 2.2), .14); }
] };
S.slam = { level: -10, j: .06, m: 3, p: 6, d: .35, k: [0, 1, 2].map((v) => () => {
  luck(41 + v); const o = buf(.62); add(o, thud([330, 280, 380][v], [62, 54, 70][v], .15, .6, 5)); add(o, filt(noise(.5, hit(.085, .0008)), 'lp', bend([0, 7500], [.05, 2200], [.3, 260]), .8), 0, 1.25); add(o, filt(noise(.05, hit(.006, .0003)), 'bp', 2700, .7), 0, 1.3);
  if (v === 0) add(o, bonk(305, .5, .13), .002, .55); if (v === 1) [.15, .215, .265, .3, .325].forEach((at, i) => add(o, bonk(rnd(420, 760), .12, .02), at, .42 * .8 ** i)); if (v === 2) add(o, spring(.55, bend([0, 160], [.5, 118]), { wob: 13, tau: .12 }), .03, .9);
  return mono(room(ease(sat(norm(o), 2.6), .12), { size: .9, tail: .3, wet: .2, extra: .22 }));
}) };
S.fall = { level: -14.5, j: .04, m: 2, p: 5, k: [
  () => { luck(51); const d = .82, f = (t) => bend([0, 1250], [.12, 1420], [.8, 330])(t) * (1 + (.012 + .05 * t) * Math.sin(TAU * (7 * t + 3 * t * t))), o = buf(1.5), e = hold(d, .025, .03); add(o, osc(d, f, e)); add(o, osc(d, (t) => f(t) * 2, .16)); add(o, osc(d, (t) => f(t) * 3, .1)); mul(o, (t) => (t < d ? .6 : 0)); add(o, filt(noise(d, e), 'bp', f, 5), 0, .4);
    add(o, S.hit.k[2](), .87, 1.5); add(o, S.bounce.k[0](), .93, 1.3); return small(o); },
  () => { luck(52); const o = buf(1.45); [[0, 760], [.15, 640], [.285, 700], [.405, 510], [.51, 400], [.6, 300]].forEach(([at, f], i) => { add(o, bonk(f, .2, .045), at, .75 + i * .05); add(o, thud(f * .55, 100, .03), at, .4); }); add(o, S.slam.k[1](), .72, 1.1); add(o, raspberry(.3, bend([0, 125], [.3, 70])), 1.1, .55); return small(o); },
  () => { luck(53); const o = buf(1.5), d = .78, f = (t) => bend([0, 430], [.1, 610], [.35, 520], [.78, 210])(t) * (1 + .035 * Math.sin(TAU * 8 * t)), v = mul(voice(d, f, [[0, 'u'], [.09, 'a'], [.5, 'a'], [.78, 'o']], { size: 1.32, rough: .02, air: .08, vib: 0 }), hold(d, .03, .05)); add(o, norm(v), 0, .95); add(o, S.hit.k[2](), .84, 1.5);
    const q = bend([0, 700], [.05, 1500], [.12, 1150], [.17, 620]); add(o, filt(osc(.18, q, hold(.18, .008, .05), 'pw.3'), 'bp', (t) => q(t) * 1.6, 2), 1.02, .6); add(o, filt(osc(.13, (t) => q(t * 1.3) * .9, hold(.13, .008, .04), 'pw.3'), 'bp', 2000, 2), 1.24, .4); return small(o); }
] };
const pea = (d, shape) => { let w = 0; const j = fill(d, () => (w = w * .998 + rnd(-1, 1) * .002 * 12)), tr = (t) => Math.sin(TAU * (36 * t + 2 * t * t)), o = buf(d); let i = 0; add(o, osc(d, (t) => 2380 * (1 + .028 * tr(t) + .006 * j[Math.min(j.length - 1, i++)]), (t) => shape(t) * (.66 + .34 * tr(t)))); add(o, osc(d, (t) => 2790 * (1 + .024 * tr(t + .004)), (t) => .5 * shape(t) * (.62 - .38 * tr(t)))); add(o, filt(noise(d, shape), 'bp', 2600, 2.5), 0, .55); return sat(norm(o), 1.5); };
S.whistle = { level: -17, j: .015, m: 2, p: 6, k: [
  () => { luck(61); const o = buf(.75); add(o, pea(.13, hold(.13, .012, .03))); add(o, pea(.5, (t) => hold(.5, .015, .09)(t) * line([0, .8], [.2, 1], [.5, .85])(t)), .19); return small(o, .16, .25); },
] };
S.goal = { level: -11.5, j: 0, m: 1, p: 9, d: .55, st: 1, k: [
  () => { luck(71); const d = 2.15, LR = crowd(d, 46, .22, line([0, .82], [.18, 1.12], [.8, 1.2], [1.6, 1.02], [2, .9]), [[0, 'u'], [.09, 'o'], [1, 'o'], [1.35, 'l'], [2, 'l']], { hoarse: .08, high: 370 }); glue(LR, 1.2); const horn = buf(d);
    for (const n of ['F3', 'A3', 'C4', 'F4']) add(horn, brass(1.15, note(n), { bite: .9, a: .03, r: .18 }), .02, .5); both(LR, sat(norm(horn), 1.6), 0, .95); claps(LR, 60, .7, 2.0, .75); [[.95, .5, 1500, 2500, 1900, -.6], [1.3, .55, 1300, 2900, 2100, .5]].forEach(([at, l, a, b, c, p]) => both(LR, fingers(l, a, b, c), at, .28, p)); both(LR, thud(240, 60, .16, .6, 4), 0, .8); return glue(LR.map((x) => mul(x, line([0, 1], [1.45, 1], [2.14, 0]))), 1.3); },
] };
S.cheer = { level: -14, j: .03, m: 2, p: 5, st: 1, k: [
  () => { luck(81); const d = 1.95, LR = crowd(d, 40, .35, line([0, .85], [.2, 1.2], [.7, 1.12], [1.8, .85]), [[0, 'e'], [.35, 'e'], [.9, 'a'], [1.8, 'e']], { hoarse: .08, high: 380 }); glue(LR, 1.1); claps(LR, 80, .25, 1.75, .8); [[.3, .45, 1500, 2700, 2000, .6], [.75, .6, 1200, 2400, 1700, -.7]].forEach(([at, l, a, b, c, p]) => both(LR, fingers(l, a, b, c), at, .3, p)); return glue(LR.map((x) => mul(x, line([0, 1], [1.05, 1], [1.94, 0]))), 1.2); },
  () => { luck(82); const d = 1.6, LR = crowd(d, 34, .2, line([0, .8], [.16, 1], [.45, 1.3], [1.5, .95]), [[0, 'i'], [.14, 'a'], [.8, 'a'], [1.5, 'e']], { hoarse: .06, high: 400 }); glue(LR, 1.1); claps(LR, 60, .3, 1.45, .8); both(LR, fingers(.5, 1700, 3000, 2400), .5, .25, .3); return glue(LR.map((x) => mul(x, line([0, 1], [.85, 1], [1.59, 0]))), 1.2); }
] };
S.ooh = { level: -14.5, j: .03, m: 1, p: 5, st: 1, k: [
  () => { luck(91); const d = 1.35, LR = crowd(d, 34, .09, line([0, .78], [.12, .85], [.42, 1.32], [.6, 1.36], [1.25, .74]), [[0, 'u'], [.3, 'o'], [.6, 'o'], [1.25, 'u']], { hoarse: .025, end: .15 }); return glue(LR.map((x) => mul(x, line([0, 1], [.75, 1], [1.34, 0]))), 1.1); },
  () => { luck(92); const d = 1.05, LR = crowd(d, 34, .06, line([0, 1.25], [.08, 1.42], [.3, 1.2], [1, .66]), [[0, 'a'], [.14, 'o'], [.55, 'o'], [1, 'u']], { hoarse: .04, end: .15 }); return glue(LR.map((x) => mul(x, line([0, 1], [.5, 1], [1.04, 0]))), 1.1); }
] };
S.coin = { level: -18, j: 0, m: 3, p: 3, k: [
  () => { luck(101); const o = buf(.5), c = (f, tau) => modes(.45, f, [[1, 1, tau], [2.003, .35, tau * .7], [2.74, .4, tau * .45], [5.2, .16, tau * .2], [1.006, .5, tau * .9]]); add(o, crack(.02, 5200, 1, .003), 0, .5); add(o, c(note('G6'), .05), 0, .8); add(o, c(note('B6'), .055), .055, .8); add(o, c(note('D7'), .13), .11); return o; },
] };
S.unlock = { b: 32, level: -16, j: 0, m: 1, p: 7, d: .4, k: [
  () => { luck(111); const o = buf(1.55), cl = (f) => add(bonk(f, .09, .012), crack(.03, 3200, 1, .005), 0, 1); add(o, cl(900), 0, .55); add(o, cl(640), .085, .75); ['C5', 'G5', 'C6', 'E6', 'G6', 'D7'].forEach((n, i) => add(o, bar(.8, note(n), .2, .3), .19 + i * .052, .55 + i * .03)); ['C6', 'E6', 'G6', 'C7'].forEach((n) => add(o, mul(bar(1, note(n), .33, .35), (t) => .8 + .2 * Math.sin(TAU * 13 * t)), .53, .42)); for (const n of ['C4', 'G4', 'E5']) add(o, brass(.7, note(n), { bite: .5, a: .03, r: .4 }), .53, .17); add(o, filt(noise(.9, line([0, 0], [.35, .4], [.9, 0])), 'bp', bend([0, 5000], [.9, 9500]), 1.6), .2, .28); return small(o, .2, .3); },
] };
S.click = { level: -25, j: .03, m: 2, p: 1, k: [() => { luck(121); return add(add(buf(.07), osc(.06, bend([0, 1150], [.02, 620]), hit(.009, .0006), 'tri')), crack(.015, 3400, 1.2, .002), 0, .5); }] };
S.count = { level: -18, j: 0, m: 1, p: 7, k: [() => { luck(131); const f = note('A4'), o = add(bar(.34, f, .075, .25), osc(.34, f, (t) => .3 * hold(.3, .003, .2)(t) * Math.exp(-t / .1), 'pw.5')); return small(add(o, crack(.015, 2500, 1, .003), 0, .5), .12); }] };
S.go = { level: -15, j: 0, m: 1, p: 7, k: [() => { luck(132); const o = buf(.8); for (const n of ['D4', 'A4', 'D5', 'F#5']) add(o, brass(.55, note(n), { bite: 1.1, r: .3 }), 0, .3); for (const n of ['D5', 'A5', 'D6']) add(o, bar(.7, note(n), .16, .3), 0, .4); add(o, filt(noise(.5, hit(.12, .001)), 'hp', 6000), 0, .22); add(o, thud(240, 80, .06), 0, .5); return small(o, .16, .2); }] };
S.win = { b: 42, level: -14, j: 0, m: 1, p: 9, d: .7, st: 1, k: [
  () => { luck(141); const d = 2.25, LR = [buf(d), buf(d)], T = [['G4', 0, .11], ['A4', .12, .09], ['C5', .22, .17], ['A4', .42, .09], ['C5', .52, .09], ['D5', .62, .1], ['G5', .84, 1.05]]; T.forEach(([n, at, l], i) => { const last = i === 6; both(LR, brass(l, note(n), { vib: last ? .008 : 0, r: last ? .4 : .035 }), at, .62, -.15); if (!last) both(LR, brass(l, note(n) * .7492, { bite: .7, r: .035 }), at, .3, .3); both(LR, bar(.5, note(n) * 2, .15, .3), at, .28, .4); });
    for (const [n, p] of [['C3', 0], ['C4', -.4], ['E4', .4], ['G4', -.2], ['E5', .2]]) both(LR, brass(1.1, note(n), { bite: .75, r: .45 }), .84, .34, p); for (let i = 0; i < 9; i++) both(LR, filt(noise(.09, hit(.02, .0008)), 'bp', 2100, .6), .38 + i * .052, .1 + i * .035, .1); both(LR, thud(230, 66, .16, .7, 3), .84, .9); both(LR, filt(noise(1.3, hit(.33, .002)), 'hp', 5200), .84, .3, .2); ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => both(LR, bar(.7, note(n), .22, .3), .95 + i * .075, .26, i % 2 ? .5 : -.5)); claps(LR, 26, .9, 2.1, .5);
    return glue(LR.map((x) => mul(x, line([0, 1], [1.7, 1], [2.24, 0]))), 1.3); },
] };
/* a sad trombone with a wobbling mute */
const wah = (d, f, n) => { const e = hold(d, .035, .07), s = buf(d); for (const c of [-.003, .003]) add(s, osc(d, (t) => f(t) * (1 + c), .5, 'saw')); return mul(filt(filt(s, 'lp', (t) => 420 + 1900 * Math.abs(Math.sin(Math.PI * Math.min(1, t / d) ** .8 * n)), 2.6), 'pk', 900, 1.5, 5), e); };
S.lose = { b: 30, level: -15, j: 0, m: 1, p: 8, d: .6, k: [
  () => { luck(151); const o = buf(2.35), sc = (n) => bend([0, note(n) * .94], [.05, note(n)], [.3, note(n) * .985]); add(o, wah(.27, sc('A#3'), 1), 0); add(o, wah(.27, sc('A3'), 1), .32); add(o, wah(.27, sc('G#3'), 1), .64); const l = bend([0, note('G3') * .95], [.06, note('G3')], [.55, note('G3') * .97], [.95, note('C#3')]); add(o, wah(.95, (t) => l(t) * (1 + .035 * Math.sin(TAU * 5.5 * t)), 4.5), .96, 1.15); add(o, raspberry(.34, bend([0, 92], [.12, 120], [.34, 58])), 1.96, .75); return small(o, .2, .3); },
] };
S.boom = { level: -9.5, j: .06, m: 2, p: 8, d: .6, st: 1, k: [0, 1].map((v) => () => {
  luck(161 + v); const d = 1.5, body = buf(d); add(body, thud(v ? 260 : 210, v ? 40 : 34, .34, 1.4, 6), 0, .9); add(body, filt(noise(d, (t) => hit(.2, .002)(t) + .35 * hit(.5, .05)(t)), 'lp', bend([0, 9000], [.05, 3200], [.3, 900], [1.3, 180]), .9), 0, 2); add(body, filt(noise(.05, hit(.008, .0003)), 'hp', 2200), 0, 1); sat(norm(body), 4);
  const LR = room(body, { size: 1.7, tail: .7, wet: .3, extra: 0 }); for (let i = 0; i < 26; i++) { const at = .12 + rnd() ** 1.6 * 1, g = .5 * (1.15 - at); both(LR, rnd() < .55 ? crack(.06, rnd(700, 3800), 1.6, rnd(.004, .012)) : bonk(rnd(260, 900), .1, .014), at, g * rnd(.4, 1), rnd(-.8, .8)); } return glue(LR.map((x) => mul(x, line([0, 1], [.9, 1], [1.49, 0]))), 1.6);
}) };
const drop = (f, d = .07) => osc(d, bend([0, f], [d, f * rnd(1.35, 1.9)]), hit(d / 4, .003));
S.splash = { level: -15, j: .07, m: 3, p: 4, k: [
  () => { luck(171); const o = buf(1.05); add(o, filt(noise(.12, hit(.02, .0008)), 'bp', 850, .6), 0, 1.5); add(o, thud(210, 85, .06), 0, .5); add(o, filt(noise(.95, line([0, .15], [.05, 1], [.16, .62], [.5, .2], [.95, 0])), 'bp', bend([0, 900], [.12, 3000], [.5, 4200], [.9, 2600]), .65), .02, 1.1); for (let i = 0; i < 34; i++) add(o, drop(rnd(420, 1700), rnd(.03, .09)), .07 + rnd() ** 1.4 * .82, rnd(.12, .5)); return small(o, .14, .2); },
  () => { luck(172); const o = buf(.62); add(o, osc(.13, bend([0, 250], [.03, 215], [.12, 780]), hold(.13, .004, .05)), .01, 1.1); add(o, filt(noise(.3, line([0, 0], [.02, .8], [.09, .3], [.3, 0])), 'bp', bend([0, 1100], [.2, 3400]), .8), 0, .8); for (let i = 0; i < 9; i++) add(o, drop(rnd(600, 1500), rnd(.03, .06)), .13 + rnd() * .36, rnd(.15, .4)); return small(o, .14, .2); }
] };
/* engine: a small putt-putt motor. 24 beats, so the loop is exact; lead = the same motor just before, so any player loops it cleanly */
S.engine = { b: 30, level: -22, j: 0, m: 4, p: 4, loop: [.12, 1.32], k: [
  () => { luck(181); const N = 24, L = 1.2, gap = L / N, o = buf(L), n = o.length, ring = Array.from({ length: N }, (_, i) => ({ g: (i % 2 ? .74 : 1) * rnd(.86, 1.08), at: i * gap + rnd(-.0014, .0014), f: (i % 2 ? 108 : 121) * rnd(.97, 1.03), h: rnd(.7, 1.2) }));
    for (const b of ring) { const p = buf(.17); add(p, osc(.17, bend([0, b.f * 1.7], [.02, b.f], [.17, b.f * .85]), hit(.03, .0015)), 0, 1); add(p, modes(.17, b.f * 2.6, [[1, .55, .02], [2.1, .35, .012], [3.7, .22, .007]])); add(p, filt(noise(.06, hit(.009, .001)), 'bp', 1300 * b.h, .8), 0, .9); add(p, crack(.012, 3000, 1, .002), 0, .3); for (let i = 0; i < p.length; i++) o[(Math.round(b.at * SR) + i + n) % n] += p[i] * b.g; }
    sat(norm(o), 2.4); const pad = Math.round(.12 * SR), out = new Float64Array(n + pad * 2); for (let i = 0; i < out.length; i++) out[i] = o[(i - pad + n * 2) % n]; return out; },
] };
/* skid: rubber singing on the road. The middle half second also loops */
S.skid = { level: -19, j: .05, m: 3, p: 4, loop: [.2, .8], k: [
  () => { luck(191); const L = .6, n = Math.round(L * SR), pad = Math.round(.2 * SR), w = [3, 5, 8, 13].map((k) => [k, rnd(0, 6)]), wig = (t) => w.reduce((s, [k, p]) => s + Math.sin(TAU * k * t / L + p) / k ** .5, 0) / 2.2;
    const base = buf(L * 2); for (const [cyc, g, h] of [[552, 1, 1], [829, .62, .8], [1236, .45, 1.2], [1658, .25, .6]]) { let p = 0; add(base, fill(L * 2, (t) => { const f = cyc / L * (1 + .065 * h * wig(t)); p += f / SR; return Math.sin(TAU * p) * (.75 + .25 * wig(t + .1 * h)); }), 0, g); } sat(norm(base), 2.2);
    const raw = filt(noise(L * 2.2), 'bp', 2700, .9), x = Math.round(.08 * SR); const hiss = new Float64Array(n); for (let i = 0; i < n; i++) hiss[i] = i < x ? raw[i + n + 4800] * Math.sqrt(1 - i / x) + raw[i + 4800] * Math.sqrt(i / x) : raw[i + 4800];
    /* tones: the wiggle fits the loop; blend the last 80 ms so the wave meets itself too */
    const tone = new Float64Array(n); for (let i = 0; i < n; i++) tone[i] = i < x ? base[i + n] * Math.sqrt(1 - i / x) + base[i] * Math.sqrt(i / x) : base[i];
    const out = new Float64Array(n + pad * 2); for (let i = 0; i < out.length; i++) { const k = (i - pad + n * 2) % n; out[i] = tone[k] * .8 + hiss[k] * .9; } return mul(out, line([0, 0], [.035, 1], [.82, 1], [.999, 0])); },
] };
S.pop = { level: -17, j: .1, m: 4, p: 2, k: [
  () => { luck(201); const o = buf(.12); add(o, osc(.1, bend([0, 380], [.045, 1350]), hit(.02, .0015))); add(o, crack(.01, 2600, 1, .0018), 0, .45); return small(o, .08); },
  () => { luck(202); const o = buf(.14); add(o, osc(.12, bend([0, 620], [.012, 430], [.05, 900]), hit(.022, .001), 'tri')); add(o, modes(.1, 1150, [[1, .4, .012], [1.7, .25, .008]])); add(o, crack(.02, 1500, .8, .004), 0, .7); return small(o, .1); },
  () => { luck(203); const o = buf(.12); add(o, osc(.09, bend([0, 520], [.03, 1900]), hit(.014, .001))); add(o, crack(.008, 4200, 1, .0015), 0, .4); return small(o, .08); }
] };
S.combo = { level: -19, j: 0, m: 5, p: 4, k: ['C5', 'C6'].map((n, v) => () => { luck(211 + v); const f = note(n), o = bar(.5, f, .13, .38); add(o, osc(.4, f, (t) => .22 * hit(.06, .002)(t), 'pw.25')); add(o, osc(.4, f * 2, (t) => .12 * hit(.09, .002)(t), 'tri')); add(o, crack(.012, f * 4, 1, .002), 0, .4); return small(o, .14, .18); }) };
export default S;
export { bonk, bar, crack, thud, raspberry };
