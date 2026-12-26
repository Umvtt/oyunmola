# Shared code, second version

Used by the rebuilt games. Copy what you need into your game folder (`node games/_ortak/kopyala.mjs` refreshes the copies of files a game already has). Load order: `cekirdek.js`, `kukla.js` (people games), `menu.js` (tournament menus), then the game.

## cekirdek.js (core, works alone)
- Stage is 960 x 540. `Loop.step = fn` runs 60 times a second, `Loop.draw = fn(c)` paints. `play()`, `stop()`, `fit()` once at the start. `background(fn(c))` paints the still backdrop once.
- Feel: `freeze(ticks)` hit pause (2 to 7), `slow(ticks, 0.35)` slow motion, `quake(4 to 20)` screen shake, `sparks`, `bits` (confetti), `puff` (dust), `flame`, `ring`, `word('SMAÇ!', x, y, size, colour)`. Call `drawFx(c)` last in draw.
- Speed: `cache(() => stamp(w, h, paint))` paints something once at screen size. Use it for every picture and all text that stays the same. `cut(img, sx, sy, sw, sh, w, h)` does it for part of a picture. `load(['name'])` loads `resim/name.webp` into `IMG.name`.
- Input: `BTN[0]`, `BTN[1]` with `.d` (down), `.hit`, `.up`. Set `humans` to 0, 1 or 2, and `robot = (player, wasDown) => pressed` for the computer. Games that need more keys can read the `down` and `tapped` sets.
- Sound: `Snd.punch() slam() boom() splat() boing() rim() swish() cheer() coin() fanfare() sad() whistle() ...`, or `Snd.tone(from, to, seconds, type, volume)` and `Snd.noise(...)`.

## Saving
- `Save(id, startValues)` returns an object. Change it, then call `.write()`. Key in localStorage: `om2-<game id>`. Never save names or anything personal.
- `om2-ortak` is shared by all games: `{open: [characters], me: [picked], kit, kits: [shirts], coin, snd}`. Coins and characters are shared, so coins won in one game buy things in another. Stars, best streak and records are per game: `{stars: {rival index: 1..3}, best, wins, stat: {}, day, dayN, dayOk}`.
- Pay out about 10 to 40 coins for a good match of 1 to 3 minutes. The daily task pays 60.

## menu.js
`Menu({...})` gives the title page, tournament ladder, winning streak, two players, character choice, locker, pause and results. See the end of `games/cilgin-basket/oyun.js` for a full example. The game supplies `start(match)` and calls `matchOver([mine, theirs], coins)` at the end and `count('dunk')` for records and the daily task. Games without people can use `Save` and the look in `stil.css` with their own menu.

## kukla.js, the wobbly player
`new Kukla({kim: 'samet', kit: 'turuncu', x, y, dir: 1, s: .85, team: 0})`, then each tick `p.step(button, world)` with `world = {g: .4, floor: 492, jump: 9.3}`, and in draw `p.shadow(c, floor); p.back(c); p.front(c)`. `p.want` (-1 to 1) walks, `p.knock(vx, vy, ticks)` throws them over, `p.head()` and `p.chest()` give circles to hit, `p.hands[0]` and `p.feet[0]` positions. `KISI` lists the 16 characters.

## Pictures, resim/ (2 pixels per stage unit, see-through WebP)
- `o-<character>.webp`: head at 0,0 (w*2 by h*2 from `KISI`), neck and shoulder skin to its right, below: forearm with hand (150 x 64) and upper arm (92 x 42). All face right.
- `f-<colour>.webp`: shirt (124 x 132), shorts below it, shoe at x 128.
- `toplar.webp`: nine balls, 84 px each, every 86 px. `a-salon`, `a-cati`, `a-stadyum`: backdrops.
