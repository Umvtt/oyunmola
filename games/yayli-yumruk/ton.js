/* Every sound of this game in one place. The menu's demo fight in the background stays silent. */
const twang = (p) => { for (let i = 0; i < 5; i++) Snd.tone(i % 2 ? 210 : 330, i % 2 ? 330 : 210, .06, 'triangle', (.05 + p * .07) * (1 - i * .17), .05 + i * .058); };
/* what each glove adds to a hit */
const VOICE = {
  terlik() { Snd.noise(.06, .6, 2600, 900, 'bandpass', 1.1); Snd.tone(420, 180, .07, 'square', .06); },
  ordek() { Snd.tone(700, 1250, .07, 'sawtooth', .1); Snd.tone(1200, 620, .12, 'sawtooth', .09, .07); },
  simit() { for (let i = 0; i < 4; i++) Snd.noise(.025, .3, 3800, 2200, 'bandpass', 2, i * .03); },
  karpuz() { Ses.splash(.6, 1.3); Snd.tone(170, 90, .12, 'sine', .4); },
  yastik(p) { const d = .28 + p * .3; Snd.tone(150, 74, d, 'sawtooth', .16); Snd.tone(96, 58, d, 'square', .09); Snd.noise(d, .12, 420, 200); },
  kaz() { for (const at of [0, .13]) { Snd.tone(520, 430, .1, 'sawtooth', .11, at); Snd.tone(790, 640, .1, 'square', .04, at); } },
  koyun() { for (let i = 0; i < 6; i++) Snd.tone(430 + (i % 2) * 50, 400 + (i % 2) * 40, .06, 'sawtooth', .08, i * .055); },
  pati() { Snd.tone(120, 55, .4, 'sawtooth', .2); Snd.noise(.3, .22, 700, 180); },
  altin() { Snd.tone(1560, 1540, .4, 'sine', .1); Snd.tone(2340, 2320, .3, 'sine', .05, .03); },
  balik() { Snd.noise(.07, .55, 2600, 900, 'bandpass', 1.1); Snd.tone(420, 180, .07, 'square', .06); },
  cekic() { Ses.slam(1); Snd.tone(900, 300, .16, 'square', .07); Snd.tone(300, 950, .14, 'square', .06, .14); },
  kulah() { Ses.splash(.9, 1.1); }
};
const Ton = {
  match() { Ses.whistle(); Snd.hall(true); Ses.music('sport'); }, end() { Snd.hall(false); }, beat(n) { if (!Ses.state.music) Snd.drum(n); },
  rattle() { Snd.tone(120, 90, .04, 'triangle', .1); }, out() { Ses.pop(1); Ses.bounce(.8, 1.1); Snd.tone(200, 900, .2, 'triangle', .15); },
  hide() { Snd.tone(420, 210, .09, 'triangle', .09); }, charge(n) { Snd.tone(240 + n * 7, 250 + n * 8, .04, 'square', .025); }, full() { Snd.tone(900, 1300, .1, 'triangle', .1); },
  fire(p, limp) { if (limp > .5) { Snd.noise(.22, .2, 900, 240, 'bandpass', 1.6); Snd.tone(240, 90, .22, 'triangle', .16); } else { Ses.bounce(.5 + p * .5, 1.25 - p * .4); Snd.throw(); } },
  miss() { Snd.tone(300, 120, .25, 'triangle', .12); }, back() { Snd.tone(180, 130, .05, 'triangle', .08); },
  hit(p, kind) { twang(p); if (kind !== 'cekic') { if (p > .72) Ses.slam(.85); else Ses.hit(.6 + p * .5, 1.15 - p * .3); } if (VOICE[kind]) VOICE[kind](p); if (p > .7) Snd.tone(75, 34, .35, 'sine', .4); },
  slap() { VOICE.balik(); }, counter() { Ses.combo(4); }, warn() { Snd.tone(200, 700, .3, 'sawtooth', .05); }, crowd(v = .6) { Ses.ooh(v); },
  clang() { Snd.rim(); Ses.hit(.8, 1.4); Snd.tone(1500, 1480, .5, 'triangle', .1); }, bonk(v = 1) { Snd.bonk(); if (v > .6) Ses.hit(v * .6); },
  ko() { Ses.slam(1.2); Snd.tone(90, 700, .16, 'sine', .4); }, away() { Ses.fall(.9); }, glass() { Snd.boom(); Snd.noise(.35, .4, 6000, 2500, 'highpass', .7); }, slide() { Snd.tone(900 + rnd(-80, 80), 700, .08, 'sine', .035); },
  point(last) { Ses.cheer(last ? 1.2 : .8); }, rope(v = 1) { Snd.tone(90, 240, .16, 'triangle', .3 * v); Snd.tone(240, 120, .2, 'sine', .15 * v, .1); }, land(v) { Snd.land(v); }, box() { Snd.board(); },
  hop() { Ses.bounce(.45, .8); }, swap() { Ses.bounce(); Snd.tone(200, 1100, .3, 'triangle', .15); }, swapSoon() { Snd.tone(300, 900, .5, 'triangle', .12); }, whirl() { Snd.noise(.09, .1, 900, 1700, 'bandpass', 2); }, soft() { Snd.tone(400, 120, .7, 'triangle', .14); }, rage() { Snd.tone(90, 300, .6, 'sawtooth', .12); }
};
for (const k in Ton) { const f = Ton[k]; Ton[k] = (...a) => { if (M && !M.idle || k === 'end') f(...a); }; }
