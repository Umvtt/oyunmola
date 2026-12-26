# OyunMola sound pack

Open `dinle.html` to hear every sound.

## Use it in a game

1. `node sesler/kopyala.mjs games/<id>` writes `games/<id>/ses.js` with only the sounds that game uses. It finds them by reading the game's scripts. To choose them yourself: `node sesler/kopyala.mjs games/<id> jump slam cheer music`.
2. Add `<script src="ses.js"></script>` after `cekirdek.js` or `menu.js` and before the game's own script.

Games on the shared engine already sound better after these two steps: `Snd.jump punch slam boom boing whistle click coin fanfare sad cheer aww` now play the new sounds.

## Sounds

`Ses.name(volume, pitch, side)`, for example `Ses.slam()` or `Ses.hit(.6, 1.2, -.5)`. Volume 0 to 1.5, pitch 1 is normal, side -1 is left and 1 is right. All three can be left out.

| | |
|---|---|
| Moves | `jump` `bounce` `hit` (light) `slam` (heavy) `fall` (funny fall) `pop` `splash` `boom` |
| Match | `whistle` `goal` `cheer` `ooh` `win` `lose` |
| Rewards | `coin` `unlock` `click` |
| Countdown | `Ses.count(3)` `Ses.count(2)` `Ses.count(1)`, then `Ses.count(0)` for go |
| Combo | `Ses.combo(n)`, n = 1, 2, 3 ... climbs. `Ses.combo()` counts by itself and starts over after 2 quiet seconds |
| Engine | `const m = Ses.engine()`, `m.speed(0 to 1)`, `m.vol(0 to 1)`, `m.stop()`. One per car |
| Skid | `Ses.skid()`, or `const s = Ses.skid.loop()`, `s.vol(0 to 1)`, `s.stop()` |
| Music | `Ses.music('menu')` `'sport'` `'action'` `'calm'`, `Ses.music(null)` stops |

- Music is off until the player turns it on. `Ses.music(...)` adds a "Müzik kapalı" button to the top bar (`#ust`). Without that bar, make your own button that calls `Ses.musicOn(!Ses.state.music)`.
- Mute: `Ses.on(true or false)`. It is the same switch as the engine's "Ses açık" button. Volume: `Ses.volume(0 to 1)`.
- Choices are saved only in this browser (`om2-ses`, and `snd` in `om2-ortak`).
- At most 14 sounds play at once, less important ones give way, and the total never crackles. If sound is blocked, the game goes on in silence.

## Change it

`uret/` holds the recipes: `efektler.mjs` (effects), `calgilar.mjs` (instruments), `muzik.js` (tunes), `calar.js` (player), `sayfa.html` (page). `node sesler/uret/yap.mjs` makes `ses.js` and `dinle.html` again. It needs Node and ffmpeg.
Limits: whole folder under 600 KB, each effect under 15 KB.

## Sources

Every sound and tune was made for OyunMola with the code in `uret/`. No recordings, samples or tunes from anywhere else.
