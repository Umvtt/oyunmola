'use strict';
/* Every sound of the game in one place. Ses = the sound pack, Snd = sounds made here.
   The pack holds only what fits under 1 MB: node kopyala.mjs games/ayi-uyanmasin hit slam fall click count go pop menu */
const TUNE = [392, 466, 523, 392, 587, 523, 466, 370, 392, 311, 349, 294]; // one note a step: the thieves play the tiptoe song themselves
const pan = (x) => clamp((x - W / 2) / 620, -.7, .7);
const Cal = {
  /* the match */
  start() { Snd.whistle(); }, act() { [[392, 0], [523, .08], [659, .16]].forEach(([f, at]) => Snd.tone(f, f, .14, 'triangle', .12, at)); }, lightsOut() { Snd.tone(300, 60, .4, 'square', .08); }, last5(n) { if (n < 4) Ses.count(n); else Snd.tick(); }, bell() { Snd.buzzer(); Snd.aww(); },
  finish() { Snd.buzzer(); Snd.cheer(1.2); }, music(n) { Ses.music(n); },
  /* thieves */
  step(p, v, tiny) {
    p.note = ((p.note || 0) + 1) % 12; const f = TUNE[p.note] * (p.team ? .75 : 1.5) * tiny, soft = v < 2.9; Snd.tone(f, f * .99, .13, 'triangle', soft ? .075 : .05); if (soft) return;
    Snd.tone(120, 60, .07, 'sine', .1 + v * .03); Snd.noise(.04, .05 + v * .012, 700); if (p.jars.length) Snd.noise(.03, .03 * p.jars.length, 5200, 4000, 'bandpass', 4);
  },
  stop(team) { Snd.tone(1250 + team * 240, 1180 + team * 240, .12, 'triangle', .05); }, dance(i) { const f = TUNE[i % 12] * 1.5; Snd.tone(f, f, .15, 'square', .05); },
  take(n) { Snd.tone(300 + n * 90, 340 + n * 100, .1, 'triangle', .2); Snd.noise(.03, .12, 3000); }, gold() { Snd.coin(); }, home(n) { Snd.tone(780 + (n % 6) * 110, 1000 + (n % 6) * 130, .12, 'square', .06); }, bigHome() { Snd.cheer(.5); Snd.coin(.8); },
  smash(x) { Snd.splat(); Snd.noise(.12, .22, 6000, 3500, 'highpass'); Ses.pop(.5, .8, pan(x)); }, fooled() { Snd.tone(660, 990, .12, 'triangle', .1); }, steal() { Snd.grab(); Snd.tone(500, 1200, .14, 'triangle', .14); }, throwIt() { Snd.throw(); }, onNose() { Ses.hit(.8, 1.3); Snd.bonk(); }, tag() { Snd.boing(); },
  /* the bear */
  breathIn(d) { Snd.noise(.95 * mix(.7, 1, d), .24 * mix(.5, 1, d), 150, 420, 'bandpass', 2.2, 0, .5); for (let i = 0; i < 6; i++) Snd.tone(62 + i, 56 + i, .1, 'sawtooth', .05 * mix(.5, 1, d), i * .13); },
  breathOut() { Snd.noise(.8, .13, 900, 300, 'bandpass', 1.5, 0, .25); Snd.tone(180, 90, .6, 'sine', .035); },
  /* the warning: always at least half a second before the eye opens. Two rising notes that nothing else in the game uses */
  alarm() { Snd.noise(.22, .34, 300, 1300, 'bandpass', 2.5); Snd.tone(140, 260, .16, 'sawtooth', .1); Snd.tone(620, 640, .09, 'square', .09, .04); Snd.tone(930, 960, .16, 'square', .09, .15); },
  eye() { Snd.tone(220, 880, .1, 'square', .1); Snd.tone(880, 860, .25, 'triangle', .12, .09); }, again() { Snd.tone(620, 640, .08, 'square', .08); Snd.tone(930, 960, .12, 'square', .08, .09); }, eyeShut() { Snd.tone(500, 160, .14, 'sine', .1); },
  scratch() { Snd.noise(.05, .1, 2600, 1800); }, giggle(t) { Snd.tone(210 - t, 170 - t, .08, 'sawtooth', .1); }, mumble() { for (let i = 0; i < 4; i++) Snd.tone(rnd(110, 160), rnd(90, 140), .11, 'sawtooth', .08, i * .13); }, nod() { Snd.tone(80, 40, .2, 'sine', .3); },
  roar() { Snd.tone(180, 90, .5, 'sawtooth', .22); Snd.noise(.5, .4, 500, 200, 'bandpass', 1.2); Snd.tone(1200, 1900, .1, 'square', .08); },
  swat(x) { Ses.slam(1, 1, pan(x)); Ses.fall(.9, 1, pan(x)); }, flat(x) { Ses.slam(1.1, .85, pan(x)); Snd.splat(); }, grab() { Snd.grab(); Snd.boing(); }, squeeze() { Snd.tone(300, 500, .1, 'sine', .12); Ses.pop(.6, 1.4); }, toss() { Snd.throw(); Ses.fall(.8, 1.1); },
  toGlass() { Snd.throw(); }, glass() { Ses.slam(1, 1.2); Snd.noise(.2, .4, 5000, 2500, 'highpass'); Snd.splat(); }, slide(t) { Snd.tone(500 - t * 2, 700 - t * 2, .12, 'sine', .07); }, paper() { Snd.noise(.08, .06, 1800, 900); }, popUp() { Ses.pop(1); Snd.boing(); }, land(x) { Snd.land(1); Ses.hit(.5, .8, pan(x)); },
  /* surprises */
  quack() { Snd.tone(900, 520, .1, 'sawtooth', .16); Snd.tone(980, 480, .14, 'square', .1, .09); }, stomp() { Ses.slam(.45, .8); Snd.tone(70, 34, .25, 'sine', .5); }, cub() { Snd.tone(620, 900, .09, 'sine', .07); Snd.tone(700, 980, .09, 'sine', .06, .1); }, buzz(s) { Snd.tone(210 + s, 190 + s, .1, 'sawtooth', .014); }, sting() { Snd.tone(500, 1500, .16, 'sawtooth', .1); Ses.hit(.6, 1.4); },
  beat(n) { Snd.tone(95, 45, .18, 'sine', .4); Snd.noise(.05, .1, 5000, 3000, 'highpass'); const f = [262, 311, 349, 415][n]; Snd.tone(f, f, .16, 'square', .045); Snd.tone(f * 1.5, f * 1.5, .12, 'square', .035, .14); if (n) Ses.count(4 - n, .7); }, offBeat() { Snd.noise(.07, .1, 2200, 1500, 'bandpass'); }, dontMove() { Snd.whistle(); Ses.count(0, .8); },
  rumble() { Snd.tone(70, 130, .3, 'sawtooth', .1); Snd.tone(120, 60, .35, 'sawtooth', .09, .3); }, fart() { for (let i = 0; i < 7; i++) Snd.tone(118 - i * 7 + rnd(-8, 8), 70 - i * 3, .1, 'sawtooth', .2, i * .075); Snd.noise(.6, .22, 400, 140, 'lowpass', 2); }, stink() { Snd.noise(.2, .2, 700, 300); },
  shrink() { Snd.tone(900, 300, .3, 'sine', .15); }, potTalk() { const f = rnd(700, 1100); Snd.tone(f, f * 1.4, .08, 'square', .05); Snd.tone(f * 1.3, f * .8, .12, 'square', .05, .09); }, suck() { Snd.noise(1.4, .3, 180, 900, 'bandpass', 1.4, 0, .9); }, blow() { Snd.noise(1.5, .34, 1000, 160, 'bandpass', 1.1, 0, .2); }
};
