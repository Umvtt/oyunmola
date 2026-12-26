/* OyunMola sound pack: player and sounds in one file. Made by uret/yap.mjs, change it there. How to use it: OKU.md */
'use strict';
var Ses = (() => {
  const SAVE = 'om2-ses', SHARED = 'om2-ortak', MAX = 14, GAP = .04, NOTHING = { vol() { return this; }, speed() { return this; }, stop() {} };
  const old = typeof Snd !== 'undefined' ? Snd : null, demo = /demo/.test(location.hash + location.search);
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const keep = (k, d) => { try { localStorage.setItem(k, JSON.stringify({ ...read(k), ...d })); } catch (e) { /* storage is off */ } };
  const pref = { music: false, volume: 1, ...read(SAVE) }, clamp01 = (v) => (v > 0 ? Math.min(1, v) : 0);
  let ac = null, dead = demo, touched = false, bus, tune, out, soundOn = read(SHARED).snd !== false, wokeAt = 0;
  if (old) soundOn = old.on !== false && soundOn;

  /* ---------- the sound system: made at the first key or click, never before ---------- */
  function wake() {
    if (dead || !soundOn) return;
    if (!ac) try {
      if (old && old.wake) { if (!old.ac) old.wake(); ac = old.ac; }
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = pref.volume; out.connect(ac.destination);
      /* soft ceiling: quiet sounds pass untouched, a pile of loud ones can never crackle */
      const curve = new Float32Array(2049), lid = ac.createWaveShaper();
      for (let i = 0; i < 2049; i++) curve[i] = lidCurve(i / 1024 - 1);
      lid.curve = curve; lid.connect(out); bus = ac.createGain(); bus.gain.value = .5; bus.connect(lid);
      tune = ac.createGain(); tune.gain.value = 1; tune.connect(bus);
      wokeAt = Date.now();
    } catch (e) { dead = true; ac = out = null; return; }
    if (ac.state === 'suspended') { wokeAt = Date.now(); const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
    waiting.forEach((l) => l.go()); applyMusic();
  }
  function lidCurve(x) { const v = Math.abs(x * 2), s = v < .6 ? v : .6 + .36 * Math.tanh((v - .6) / .36); return x < 0 ? -s : s; }
  for (const n of ['pointerdown', 'keydown', 'touchend']) addEventListener(n, (e) => { touched = true; if (!e.repeat) wake(); }, true);
  document.addEventListener('visibilitychange', () => { if (!ac) return; const p = document.hidden ? ac.suspend && ac.suspend() : ac.resume(); if (p && p.catch) p.catch(() => {}); });

  /* ---------- clips: unpacked one by one in the background after the page has loaded ---------- */
  const clips = {}, queue = [], OWN = ['count', 'go', 'combo', 'engine']; let busy = false;
  function unpack(b64, rate, done) {
    try {
      const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
      const p = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, rate).decodeAudioData(u.buffer, done, () => done(null)); if (p && p.catch) p.catch(() => {});
    } catch (e) { done(null); }
  }
  function next() {
    if (busy || !queue.length) return; busy = true; const c = queue.shift();
    unpack(c.b64, 48000, (buf) => { c.b64 = ''; c.buf = buf; busy = false; if (buf) { c.then.forEach((f) => f()); waiting.forEach((l) => l.go()); } c.then.length = 0; setTimeout(next, 12); });
  }
  function data(all) {
    for (const n in all) { const d = all[n]; clips[n] = { ...d, last: 0, prev: -1, k: d.k.map((b64) => ({ b64, buf: null, then: [] })) }; queue.push(...clips[n].k); if (!OWN.includes(n)) api[n] = (v, p, x) => play(n, v, p, x); }
    if (all.skid) api.skid.loop = (v = 1) => loop('skid', v, (x) => .9 + .2 * x, () => 1, .5);
    const go = () => setTimeout(next, 150); document.readyState === 'complete' ? go() : addEventListener('load', go); bridge();
  }
  const ready = (n) => !dead && !!(clips[n] && clips[n].k.some((c) => c.buf || c.b64));

  /* ---------- playing ---------- */
  const voices = [];
  const drop = (v) => { const i = voices.indexOf(v); if (i >= 0) voices.splice(i, 1); };
  function fade(v, s = .03) { drop(v); try { v.g.gain.setTargetAtTime(0, ac.currentTime, s / 3); v.src.stop(ac.currentTime + s * 2); } catch (e) { /* already over */ } }
  function voice(buf, vol, rate, pan) {
    const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buf; src.playbackRate.value = rate; g.gain.value = vol; src.connect(g);
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(bus); } else g.connect(bus);
    return { src, g };
  }
  function play(n, vol = 1, pitch = 1, pan = 0, which = -1) {
    const c = clips[n]; if (!c || !ac || dead || !soundOn || !(vol > .01) || document.hidden) return NOTHING;
    if (ac.state !== 'running' && Date.now() - wokeAt > 600) return NOTHING;
    const now = ac.currentTime; if (now - c.last < GAP && c.last && which < 0) return NOTHING;
    let i = which; if (i < 0) { i = (Math.random() * c.k.length) | 0; if (i === c.prev && c.k.length > 1) i = (i + 1) % c.k.length; }
    const k = c.k[i % c.k.length];
    if (!k.buf) { if (k.b64) { const at = Date.now(), q = queue.indexOf(k); if (q > 0) queue.unshift(queue.splice(q, 1)[0]); k.then.push(() => { if (Date.now() - at < 180) play(n, vol, pitch, pan, i); }); next(); } return NOTHING; }
    const same = voices.filter((v) => v.n === n); if (same.length >= c.m) fade(same[0]);
    if (voices.length >= MAX) { const low = voices.reduce((a, b) => (b.p < a.p ? b : a)); if (low.p > c.p) return NOTHING; fade(low); }
    c.last = now; c.prev = i;
    const v = voice(k.buf, c.v * Math.min(1.5, vol), Math.max(.25, Math.min(4, pitch * (1 + (Math.random() * 2 - 1) * c.j))), pan); v.n = n; v.p = c.p;
    v.src.onended = () => drop(v); voices.push(v); v.src.start();
    if (c.d) { const t = tune.gain; t.cancelScheduledValues(now); t.setTargetAtTime(1 - c.d, now, .02); t.setTargetAtTime(1, now + k.buf.duration * .5, .3); }
    return { vol(x) { v.g.gain.setTargetAtTime(c.v * x, ac.currentTime, .03); return this; }, speed() { return this; }, stop() { if (voices.includes(v)) fade(v, .06); } };
  }
  /* long sounds: a car engine, a long skid. They start by themselves once sound is allowed. */
  const waiting = new Set();
  function loop(n, vol, rateOf, volOf, start) {
    if (!clips[n] || dead) return NOTHING; const c = clips[n], tune = 1 + (Math.random() - .5) * .08; let x = start, v = null, w = vol;
    const me = {
      go() { const b = c.k[0].buf; if (!ac || !b || v) return; waiting.delete(me); v = voice(b, 0, rateOf(x) * tune, 0); v.src.loop = true; v.src.loopStart = c.l[0]; v.src.loopEnd = c.l[1]; v.src.start(0, c.l[0]); me.set(); },
      set() { if (v) { v.g.gain.setTargetAtTime(c.v * w * volOf(x), ac.currentTime, .04); v.src.playbackRate.setTargetAtTime(rateOf(x) * tune, ac.currentTime, .06); } },
      speed(s) { s = clamp01(s); if (Math.abs(s - x) > .01) { x = s; me.set(); } return me; }, vol(s) { s = clamp01(s); if (Math.abs(s - w) > .01) { w = s; me.set(); } return me; },
      stop() { waiting.delete(me); if (v) fade(v, .12); v = null; w = 0; }
    };
    waiting.add(me); me.go(); return me;
  }

  /* ---------- on, off, volume ---------- */
  function setOn(on) { soundOn = !!on; if (out) out.gain.setTargetAtTime(on ? pref.volume : 0, ac.currentTime, .015); if (on && touched) wake(); if (ac) applyMusic(); }
  if (old) try { Object.defineProperty(old, 'on', { get: () => soundOn, set: setOn, configurable: true, enumerable: true }); } catch (e) { /* keep the old one */ }

  /* ---------- music: notes mixed once into one loop, in small steps, only when it is turned on ---------- */
  let want = null, cur = null, job = 0, kit = null, kitJobs = null; const mixed = new Map(), M_RATE = 32000, M_VOL = .5;
  function applyMusic() {
    const n = ac && soundOn && pref.music && !dead && api.score && api.score[want] ? want : null;
    if (cur && cur.n !== n) { fade(cur, .5); cur = null; } if (!n || cur) return;
    if (mixed.has(n)) { cur = voiceOf(mixed.get(n)); cur.n = n; cur.g.gain.setTargetAtTime(M_VOL, ac.currentTime, .15); return; }
    const id = ++job; withKit(() => {
      if (id !== job || want !== n) return;
      const done = ([a, b]) => { if (id !== job) return; try { const buf = ac.createBuffer(2, a.length, M_RATE); buf.getChannelData(0).set(a); buf.getChannelData(1).set(b); if (mixed.size > 1) mixed.delete(mixed.keys().next().value); mixed.set(n, buf); applyMusic(); } catch (e) { /* no memory: no music */ } };
      /* best: on the other processor core. If that is not allowed: here, 4 ms at a time */
      const here = () => { const steps = api.mix(api.score[n], kit, M_RATE), turn = () => { if (id !== job) return; const end = performance.now() + 4; let r; do r = steps.next(); while (!r.done && performance.now() < end); r.done ? done(r.value) : setTimeout(turn, 12); }; turn(); };
      try {
        const url = URL.createObjectURL(new Blob([`const mix=${api.mix};onmessage=(e)=>{const s=mix(...e.data);let r;do r=s.next();while(!r.done);postMessage(r.value,r.value.map((x)=>x.buffer))}`], { type: 'text/javascript' })), w = new Worker(url); let over = false;
        const end = (f) => { if (over) return; over = true; w.terminate(); URL.revokeObjectURL(url); f(); };
        w.onmessage = (e) => end(() => done(e.data)); w.onerror = (e) => { if (e.preventDefault) e.preventDefault(); end(here); }; w.postMessage([api.score[n], kit, M_RATE]);
      } catch (e) { here(); }
    });
  }
  function voiceOf(buf) { const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buf; src.loop = true; g.gain.value = 0; src.connect(g); g.connect(tune); src.start(ac.currentTime + .02); return { src, g }; }
  function withKit(done) {
    if (kit) return done(); if (!api.kit) return; if (kitJobs) return void kitJobs.push(done); kitJobs = [done]; const names = Object.keys(api.kit), k = {};
    const step = () => { const n = names.shift(); if (!n) { kit = k; api.kit = null; kitJobs.forEach((f) => f()); return; } unpack(api.kit[n], M_RATE, (b) => { if (b) k[n] = b.getChannelData(0); setTimeout(step, 8); }); }; step();
  }
  const label = (b) => { b.textContent = pref.music ? 'Müzik açık' : 'Müzik kapalı'; };
  function button(box = document.querySelector('#ust')) {
    if (!box || !api.score || dead) return null; let b = box.querySelector && box.querySelector('[data-a=muzik]'); if (b) return b;
    b = document.createElement('button'); b.dataset.a = 'muzik'; label(b); b.addEventListener('click', (e) => { e.stopPropagation(); api.click && api.click(); api.musicOn(!pref.music); const c = document.querySelector('canvas'); if (c) c.focus(); }); box.prepend(b); return b;
  }

  /* ---------- what a game uses ---------- */
  let step = 0, stepAt = 0;
  const SCALE = [0, 2, 4, 7, 9], api = {
    data, play, ready, wake, button, SCALE,
    count(n = 1, vol = 1) { return n > 0 ? play('count', vol, 2 ** ((3 - Math.min(3, n)) * 2 / 12), 0, 0) : play('go', vol); },
    combo(n, vol = 1) { const t = Date.now(); if (!n) n = t - stepAt < 2000 ? step + 1 : 1; step = n; stepAt = t; const i = Math.min(n, 16) - 1, c = clips.combo, two = c && c.k.length > 1 && i >= 5, s = SCALE[i % 5] + 12 * ((i / 5) | 0) - (two ? 12 : 0); if (n > 16) n % 2 && play('coin', vol * .6, 1.2); return play('combo', vol, 2 ** (s / 12), 0, two ? 1 : 0); },
    engine: (x = 0) => loop('engine', 1, (v) => .65 + 1.95 * v, (v) => .55 + .45 * v, x),
    music(n) { if (n === want) return; want = n || null; button(); if (ac) applyMusic(); },
    musicOn(on) { pref.music = !!on; keep(SAVE, { music: pref.music }); wake(); applyMusic(); const b = document.querySelector('[data-a=muzik]'); if (b) label(b); },
    on(v) { setOn(v); keep(SHARED, { snd: soundOn }); if (typeof Common !== 'undefined' && Common) Common.snd = soundOn; wake(); },
    volume(v) { pref.volume = clamp01(v); keep(SAVE, { volume: pref.volume }); if (out && soundOn) out.gain.setTargetAtTime(pref.volume, ac.currentTime, .02); },
    get state() { return { on: soundOn, music: pref.music, volume: pref.volume, playing: voices.length, track: want, running: !!ac && ac.state === 'running' }; }
  };
  /* the engine's own sound calls play the new sounds. If a clip can't be unpacked, the old sound still plays. */
  function bridge() {
    if (!old) return; const map = { jump: ['jump'], hit: ['hit'], punch: ['hit', 1.1, .82], slam: ['slam'], boom: ['boom'], boing: ['bounce'], whistle: ['whistle'], click: ['click'], coin: ['coin'], fanfare: ['win'], win: ['win'], sad: ['lose'], lose: ['lose'], cheer: ['cheer'], aww: ['ooh'] };
    for (const n in map) { const [to, v = 1, p = 1] = map[n], was = old[n]; if (clips[to] && was) old[n] = function (x = 1) { if (ready(to)) play(to, v * (+x || 0), p); else was.apply(old, arguments); }; }
  }
  /* a game may call a sound it did not copy: that must never stop the game */
  for (const n of ['jump', 'bounce', 'hit', 'slam', 'fall', 'whistle', 'goal', 'cheer', 'ooh', 'coin', 'unlock', 'click', 'win', 'lose', 'boom', 'splash', 'skid', 'pop']) api[n] = () => NOTHING;
  api.skid.loop = () => NOTHING;
  return api;
})();
