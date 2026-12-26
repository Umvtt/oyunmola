# Rule checks of new work (tester)

Result per item, newest first. The builders fix, then the tester checks again.

## Shared bugs: every new game copies them, so fix them in your own copy (26 Dec)

Found in the shared menu.js (games/_ortak/v2, not ours to change). Fix in your game folder, best in ek.js:
1. **Solo is dead after 2 Kişi.** Pick two players in 2 Kişi, go back, open Turnuva: the click does nothing until a reload. `Act.slot` stays 2. Set `Act.slot = 0` when a mode opens (games with one player a side: check that it can't pass 0 in solo).
2. **Streak cheat.** In Seri, "Baştan başla" in the pause menu undoes a lost match. Count it as a loss.
3. **"Bugünkü durum"** goes back to 0-0 when you leave to the menu.
4. **Mashing past the result page.** The big button has the focus at once, so someone still hammering Space or Enter probably skips the result. Ignore keys there for about 0.7 s.
5. **2 Kişi pays no coins.** Pay both players something: it's what they play most.
6. **Sharpness is found again on every visit** (about 6 s of stutter). ek.js already remembers it, keep that.
7. **Menü on the result page brings the result back and pays again** (Tepsi, Penguen). The finished match still runs while new heads load, so matchOver is called every frame. In your game: `if (M.done) return; M.done = 1;` right before matchOver. Safe already: games that end with `--M.wait === 0`. kontrol.mjs checks it now.
8. **The first seconds stutter, once a day** (all games). They start at full sharpness and need seconds to find out the PC is weak. Start at .75 when nothing is remembered and go up if it runs smoothly, and remember it for longer than a day.
Also seen in Çılgın Basket, don't repeat: random hammering wins as often as good timing, the left side wins 64% with equal bots, one round lets players fly out of the picture, one round makes the button useless.

## How to check your own game first
`node --expose-gc /mnt/project-files/oyunmola/test/kontrol.mjs <your repo folder> <game id>` (about 1 minute a game, `--fast` for files only, `--ref origin/<branch>` for a pushed branch). Run it alone when you look at the speed line. FAIL must be gone before you hand in. LOOK means look at it yourself. It can't tell whether the game is fun: I play that part.

## 13 and 15 again. Dondurma Şakası 9/10 and Martı Baskını 9/10: PASS, commit 508aa13 (26 Dec)
| Point | Dondurma Şakası | Martı Baskını |
|---|---|---|
| Start at 6x (Çılgın Basket 18 the same minute) | Low sharpness, 15 ms, slowest 5% 22 (was 47 and 67) | Low sharpness, 16 ms, slowest 5% 25 (was 45 and 59) |
| Menü and coins | Pass | Pass |
| Good timing against hammering, 2 Kişi | 122 to 0 | 47 to 0 |
| Sides, good players, both checks together | 212 to 241 | 86 to 93 |
| Match length | 42 to 95 s | 81 to 92 s |

Still open in Dondurma, no fail: someone who does nothing beats rival 1 in 7 of 37 and rival 6 in 10 of 37.

## 12 to 15. Sandalye Roketi, Dondurma Şakası, Göbek Güreşi, Martı Baskını: first check, not passed yet (26 Dec)
Branch claude/yeni-10-oyun, 376f303.

| | Sandalye Roketi | Dondurma Şakası | Göbek Güreşi | Martı Baskını |
|---|---|---|---|---|
| Fun | 8/10 | 9/10 | 8/10 | 9/10 |
| Result | FAIL | FAIL, only the start | FAIL | FAIL, only the start |
| Start: sharpness begins at full, so the first seconds stutter at 6x | 39 ms, slowest 77 | 47, 67 | 60, 86 | 45, 59 |
| Speed at 6x, low sharpness (Basket 17) | 14 ms | 16 ms | 19 to 20 ms | 16 ms |
| Other must fix | Doing nothing beats rival 1 in 69 of 72 and rival 2 in 28 of 38 | | Left side wins 198 to 87 when both hammer | |
| Good timing against hammering, 2 Kişi | 251 to 0 | 329 to 0 | 180 to 103 | 125 to 5 |
| Sides, good players | 131 to 121 | 157 to 173 | 154 to 130 | 67 to 64 |
| Match length | 50 to 110 s | 40 to 95 s | 55 to 80 s | 81 to 92 s |
| Menü and coins, streak, saves, Turkish, no other sites | Pass | Pass | Pass | Pass |
| Size | 1.24 MB | 1.03 MB | 1.0 MB | 1.1 MB |

Worth doing: Göbek's rivals are all about equally hard, and hammering is worth too much. Dondurma gives someone who does nothing 4 points a match. Sandalye jumps from easy to hard between rival 4 and rival 8.
Pictures: ekran/sandalye-roketi-ilk.jpg, -m1.jpg, dondurma-sakasi-ilk.jpg, -m1.jpg, gobek-guresi-ilk.jpg, -m1.jpg, marti-baskini-ilk.jpg, -m1.jpg.
Still not seen: a real browser, the menu look, real sound, a school PC.

## 8 to 11. Yaylı Yumruk, Ayı Uyanmasın, Müzik Durdu, Şaplak: first check, each has one thing to fix (26 Dec)
Branch claude/oyunlar-b-yumruk-ayi-muzik, 3c81a54, before the last pictures. The best looking and funniest games so far.

| | Yaylı Yumruk | Ayı Uyanmasın | Müzik Durdu | Şaplak |
|---|---|---|---|---|
| Fun | 9/10 | 8/10 | 8/10 | 8/10 |
| Result | FAIL | FAIL | FAIL | FAIL |
| Must fix | Matches too long when both hammer: 157 s, and 142 s hammering against rival 1. Good players 100 s | Only holding the button is too strong, see below | Rival 6 is much harder than the last one: the best player wins 7 of 46, against the last 30 of 46 | Matches too long: 123 to 140 s for good players, 164 to 168 s hammering, up to 166 s against rivals |
| Clear in five seconds | Yes, the W key and a ring show it | Yes, "Balı kap, eve kaç" and the key turns green or white | Yes, "Müzik durunca dal!" | Yes, key plus an arrow for the moment to press |
| Good timing against hammering, 2 Kişi | 55 to 1 | 75 to 0 | 49 to 13 | 58 to 0 |
| Sides, good players | 120 to 110 | 154 to 161 | 132 to 139 | 122 to 106 |
| Sides, hammering | 119 to 112 | 128 to 188, the front one gains | 126 to 145 | 121 to 108 |
| Doing nothing | Loses | Loses | Loses | Loses |
| Menü and coins | Pass | Pass | Pass | Pass |
| Speed at 6x, low sharpness (Basket 18) | 20 ms | 20 to 23 ms | 19 ms | 21 to 22 ms |
| Size | 1.0 MB | 1.0 MB | 1.0 MB | 1.0 MB |

Ayı, holding the button and never letting go: beats rivals 1 and 3 in 60 of 60 matches, a slow careful beginner in 105 of 106, and the last rival in 28 of 60, where good play wins 13 of 58. Against a good player it wins 44 of 212.

Worth doing:
- Müzik: hammering beats rival 1 as often as good play (42 of 47 and 36 of 46).
- Ayı: two hammering beginners score 0.5 jar a match, so tell them "Yavaş yürü!". When both stand at the same spot the front one hides the back one.
- Yumruk: the heads cover the round's name.
- Şaplak, Yumruk: the step from rival 1 to rival 6 is steep for a middling player (100% to 11% in Şaplak, to 40% in Yumruk).
Pictures: ekran/yayli-yumruk-ilk.jpg, -m1.jpg, ayi-uyanmasin-ilk.jpg, -m1.jpg, muzik-durdu-ilk.jpg, -m1.jpg, saplak-ilk.jpg, -m1.jpg.
Still not seen: a real browser, the menu look, real sound, a school PC.

## 7b. Tavuk Kapmaca again: PASS, commit 654935e (26 Dec)
| Point | Before (4abcee8) | Now |
|---|---|---|
| Two words over each other | 17% of the time | 0% |
| A word behind the score | 10% | 0% |
| "Basılı tut: geri dön" | Only in the menu | Shown at the bottom in the first round until you turn once |
| Slow presser against rival 1 | 7 of 23 | 7 of 16 |
| Hammering against rival 1 | 11 of 24 | 33 of 40 at a normal pace, 6 of 16 very fast. He is meant to be easy, so no fail, but it could go a little lower |
| Hammering against rivals 9 to 12 | 1 of 48 | 4 of 104 |
| Good play against rivals 9 to 12 | 26 of 46 | 33 of 69 |
| 2 Kişi, good against hammering | 84 to 0 | 82 to 2 |
| Menü and coins | Pass | Pass |
| Speed at 6x, low sharpness (Basket 18 to 19) | 21 to 23 ms | 21 to 26 ms. Not lighter here, though the builder expected it. Worth another look, no fail |

## 7. Tavuk Kapmaca: 8/10, PASS. Uçan İnek and Kaygan Penguen polish: PASS (26 Dec)
Branch claude/oyunlar-c-kizak-penguen-inek, commit **4abcee8**. All four games on that commit pass (Tepsi Kızağı is unchanged since 20d4371).

| Rule | Tavuk Kapmaca |
|---|---|
| Clear in five seconds | Mostly. "Üstlerine zıpla, kümese götür" says it and the kids run by themselves. That holding the button turns you round is only told in the menu |
| Funny | Yes: towers of flapping chickens on a screaming head, a cow on the head, a fox that steals, the winner's chickens trample the loser |
| Hammering against rival 1 | Wins 11 of 24, so it doesn't beat it (the builder saw 8 of 8). Against rivals 3, 6, 9 and 12: 2 of 96 |
| Good timing | Beats hammering 84 to 0. Against rivals 1/3/6/9/12: 100/87/61/48/65%. A middling player: 100/87/41/59/52% |
| Doing nothing, or only holding | Never wins |
| Fair sides | Good players 144 to 146. Hammering 379 to 326 for the left (54%), just at the edge of chance |
| Rounds | 23 s, longest 38 s. Matches 70 to 103 s on average, a 3 to 2 can pass 2 minutes by a little. None got stuck |
| 18 kinds of round | All played, the button works in each |
| Out of the picture | The kids never. A tower top 1 to 3% of the time |
| Menü and coins, streak, saves, card, Turkish, no other sites | Pass |
| Size | 840 KB |
| Speed at 6x, low sharpness | 21 ms, slowest 29 (Çılgın Basket the same minute 17 and 22). About as heavy as Tepsi Kızağı |
| Words over each other | True, 17% of the time two words overlap, and 10% of the time one slides behind the score. The score itself stays readable, so no fail |

Worth doing, most helpful first:
1. Give the words a place: when a new one lands on an old one, move it up a line or drop the smaller ("TOS!", "HAVADA KAPTI!"). Keep words out of the strip under the score.
2. Show "Basılı tut: geri dön" in the first round until the player has done it once.
3. Rival 1 beats someone who presses slowly 16 of 23 times. Make it a bit slower for the very first match.

Uçan İnek: the clouds are misty now and the helmet leaves the cow's face free. Kaygan Penguen: no hat is cut off any more, and it's slightly lighter.
Pictures: ekran/tavuk-ilk-tur.jpg, tavuk-turlar-1.jpg, tavuk-turlar-2.jpg, penguen-sapkalar.jpg, inek-uzun-ucus.jpg.
Still not seen: a real browser, the menu look, real sound, a school PC.

## 4, 5, 6 on the newest version, with the last pictures: all three PASS (26 Dec)
Commit 20d4371. This is the version for Umut.

| Point | Tepsi Kızağı 8/10 | Kaygan Penguen 8/10 | Uçan İnek 8/10 |
|---|---|---|---|
| New pictures | Bathtub, snowball, rocket, trays, finish gate, tea stall: look right and sit right | All 11 hats sit on the head in every direction | Goat, pig, elephant, helmets, houses, balloons, moon: look right |
| Menü and coins | Fine | Fine | Fine |
| Speed at 6x, low sharpness (Çılgın Basket the same minute: 17) | 19 to 20 ms | 23 ms | 18 to 22 ms (17 to 20 before the new pictures) |
| Whole game | 912 KB | 1016 KB | 977 KB |
| Loaded before the menu | about 630 KB | about 730 KB | about 600 KB, 140 KB more in the background. The one repaint when that arrives takes about 0.13 s at 6x |

Small wishes, no reason to wait:
1. İnek: the new brown clouds look like rocks next to the painted ones. Make them paler and see-through. The best helmet hides the cow's face, make it smaller.
2. Penguen: when the penguin looks up, the tops of the ring bread, ice cream and duck hats are cut off flat. Leave about 12 px more room above (PBOX).
3. Penguen stays the heaviest of the three, see the list below.
Pictures: ekran/kizak-kuvet-kartopu-roket.jpg, kizak-yeni-tepsiler.jpg, penguen-sapkalar.jpg, inek-hayvanlar.jpg, inek-uzun-ucus.jpg. Plane and saucer didn't come by in my looks.
Still not seen: a real browser, so the load time in seconds, the menu look and the sound are unknown.

## 4, 5, 6 again after the fixes: all three PASS (26 Dec)
Branch claude/oyunlar-c-kizak-penguen-inek, 909b318. The sections below describe the version before, 12a08c3.

| Point | Tepsi Kızağı 8/10: PASS | Kaygan Penguen 8/10 (was 7): PASS | Uçan İnek 8/10: PASS |
|---|---|---|---|
| Menü after a match | Fixed, coins and wins stay | Fixed | Fine |
| Speed at 6x, low sharpness | 18 to 21 ms | 20 to 25 ms | 17 to 18 ms (was 22 to 24) |
| Speed at 6x, full sharpness | 41 ms | 56 ms | 53 ms (was 70 to 76) |
| First seconds | Start at low sharpness, no more stutter while it finds out. Remembered for a month | Same | Same |
| The point I failed or doubted | Doing nothing: wins 5 of 47 against rival 1, 0 of 141 against 6, 9 and 12 (was 50% and 33%) | Kid knocked over in play: 3.2 a match with two hammering players, 5.4 with two good ones, 2.9 to 6 against rivals (was about 1) | Runs still grow well: 334 m to 2900 m in 25 runs |
| Fair sides | 54 to 55, good players 58 to 50 | 48% left | one player |
| Good timing against hammering, 2 Kişi | 95 to 14 | 81% | |

Çılgın Basket measured 16 to 21 ms at low sharpness in the same hour; the machine was less steady than before.

**3D penguins:** pass. All 32 directions follow each other cleanly: the middle moves less than 1 px and the size changes at most 3% from one to the next, nothing is cut off, both colours match. Teams stay clear at low sharpness, also in a pile. Pictures: ekran/penguen-3d-donus.jpg, penguen-3d-yakin.jpg, penguen-3d-ilk-tur.jpg, kizak-duzeltme.jpg, inek-duzeltme.jpg.

Small wishes, no reason to wait:
1. Penguen is the heaviest at low sharpness, a fifth to a third above Çılgın Basket. The two kids on the side cost a third of a frame (5.7 of 17.5 ms): paint a kid that stands still once and reuse it. Also paint the 32 penguin pictures during the countdown, not at their first turn.
2. Penguen matches average about 90 s, a few reach 2:10.
3. Tepsi: the slower player is still outside the picture up to 20% of the time when the other is much better.
Still not seen: a real browser, the menu look, real sound, a school PC.

## 6. Uçan İnek: 8/10 fun, FAIL on speed (26 Dec)
Branch claude/oyunlar-c-kizak-penguen-inek, 12a08c3. Pictures: ekran/inek-nisan.jpg, inek-ilk-ucus.jpg, inek-olaylar.jpg.

| Rule | Result |
|---|---|
| Clear in five seconds | Pass. "BASILI TUT", a gauge, "YEŞİLDE BIRAK!" |
| Funny | Pass, the funniest of the three: farmer, geese, poop, UFO, kids bowled over |
| Speed at 6x | **FAIL.** Start 70 to 76 ms a frame, slowest 5% 92 to 95. Low sharpness 22 to 24, slowest 31 to 34. Çılgın Basket today: 44/55 and 15/22 |
| Runs under 2 minutes | Pass, 12 to 83 s |
| Reason to come back | Pass. 45 runs (about 40 minutes) go from 302 m to about 3000 m and past 11 of 12 rivals |
| Timing beats hammering | At first yes (302 m against 113 m). After 45 runs hardly (2900 against 2500) |
| Cow stays in the picture | Pass, small when very high |
| Menü after a run, coins | Pass |

Must fix:
1. **Speed.** The sky is the biggest cost: a 1288x1994 picture is scaled over the whole screen every frame, more than 20 of the 75 ms. Cut only the strip you need into a canvas of screen size when the height changes a lot, or draw it at half size, or use 6 to 8 flat colour bands. Next: far hills (7 ms), things in the air (4.5 ms, 13 to 25 draws), the field (4 ms). Goal: 45 ms at the start, 17 at low sharpness.
2. **Start at low sharpness** (see shared bug 8).

Worth doing: make hammering in the air cost something, for example 0.4 s without wings after 3 quick presses with no hit. Put a "done" guard in finish() too.

## 5. Kaygan Penguen: 7/10 fun, FAIL on one bug (26 Dec)
Same branch. Pictures: ekran/penguen-turlar-1.jpg, penguen-turlar-2.jpg.

| Rule | Result |
|---|---|
| Clear in five seconds | Pass. Arrow, hold for strength, "Balığın üstünde çok olan kazanır" |
| Menü after a match | **FAIL**, shared bug 7: coins 50, 80, up to 200 with a few presses |
| Speed at 6x | Close. Start 43 to 47 ms, low sharpness 17 to 19, slowest 24 to 28. A bit heavier than Çılgın Basket |
| Fair sides | Pass. Hammering 212 to 217, good players 205 to 223 |
| Timing beats hammering | Pass. 2 Kişi 44 to 17. Against rivals 1/3/6/9/12: good 100/96/100/69/58%, hammering 96/81/63/41/15%, doing nothing 0% |
| Rounds | Pass. About 20 s, longest 30, matches 65 to 98 s, none got stuck |
| Button always works | Pass in all 17 kinds of round |
| Nobody leaves the picture | Pass, except penguins that fall in the water on purpose |
| Kid knocked over often enough | **No.** About 1 in a match, 2 if one player is much better, and many of those are your own penguin coming back ("KENDİNİ VURDU!") |

Must fix:
1. The Menü and coins bug: in oyun.js line 131, set a flag before matchOver and return when it's already set.

Worth doing, most helpful first:
1. **More knock-downs, 3 or 4 a match.** It's the best joke in the game. Let a penguin hit from a taller strip than 58 px and at a lower speed than 2.6, and pull shots aimed close to the other kid a little towards them. Give 1 point or freeze that player for a second, so people try it.
2. **Rival 1 is dull:** hardly ever changes the lead (0.3 a match) and hits you once. It may be bad at the game, but let it shoot as often as the others.
3. The pictures come out busy when 12 penguins lie on the fish. A quick flash on the ones that count would show who's ahead.

Note for the bench: the square glow behind some penguins in my pictures is a fault of the test bench, not of the game. I checked it apart. In a real browser every penguin gets the same soft glow, so look at that once on a real screen.

## 4. Tepsi Kızağı: 8/10 fun, FAIL on one bug (26 Dec)
Same branch. Pictures: ekran/kizak-turlar-1.jpg, kizak-turlar-2.jpg, kizak-biri-ekran-disi.jpg.

| Rule | Result |
|---|---|
| Clear in five seconds | Pass. You slide by yourself and the button jumps |
| Funny | Pass: giant snowball, sheep on your head, bathtub, yeti |
| Menü after a match | **FAIL**, shared bug 7: coins 112, 144, up to 208 with a few presses |
| Speed at 6x | Pass, same as Çılgın Basket. Start 40 to 42 ms, low sharpness 16 to 18 |
| Fair sides | Pass. 62 to 59 and 63 to 58 |
| Timing beats hammering | Pass. 2 Kişi 56 to 11. Against rivals 1/3/6/9/12: good 84/72/80/32/56%, hammering 62/35/42/28/8% |
| Doing nothing loses | **No.** Without touching a key you beat rival 1 half the time and rival 6 a third of the time |
| Rounds | Rounds 14 s, longest 23. Matches 88 to 119 s, so two hammering players just touch the 2 minute limit |
| Nobody leaves the picture | Not always. The slower one is outside 6 to 8% of the time, 19% when one is much better. The arrow with the head helps. Players are drawn small a third to half of the time |
| Button always works | Pass |

Must fix:
1. The Menü and coins bug: in oyun.js line 115, set a flag before matchOver and return when it's already set.

Worth doing, most helpful first:
1. **Doing nothing must lose.** The one behind gets up to 19% extra speed (oyun.js line 27). Give it only to someone who pressed in the last 2 seconds.
2. **Keep both in the picture and bigger.** Pull the one behind to the edge of the picture after 1 second outside. Zoom out less.
3. First to 3, as your notes say. The game plays to 4.
4. A second time of day (night, snowfall), because every round has the same sunset.

5. Rival 9 is harder than the last one: good timing wins 32% against it and 56% against rival 12. Soften it.

**Not seen for 4, 5 and 6:** a real browser, the menu look, real sound, a real school PC, real people laughing. The players were programs that press real keys. The fun scores are my judgement from watching the pictures and counting what happens.

## 3. Sound pack, sesler/: PASS (26 Dec)
Branch claude/ses-paketi, b76bb8f.

| Rule | Result |
|---|---|
| Only a new folder, no other site, no keys | Pass |
| All 21 sounds asked for, 4 music loops | Pass, all there |
| Pack under 600 KB, each effect under 15 KB | Pass: 404 KB, biggest clip 13.2 KB. Three effects have 2 or 3 versions that add up to more (fall 21 KB, crowd cheer 20 KB, explosion 15.2 KB), each clip is under the limit |
| Made with code | Pass: building it again from uret/ gives exactly the same file. No recordings |
| Music off by default, mute | Pass: silent until turned on, the mute button silences the engine's sounds, the effects and the music |
| Light on a weak PC | Pass: never more than 14 at once, the same sound isn't doubled, a call costs next to nothing at 6x slower. Music is mixed once, outside the game's own work |
| Clipping | Pass: a built-in ceiling keeps the total under the maximum |
| Clicks, silence, late starts | Pass: every effect ends at zero, none is silent, all start within 20 ms |
| Loop joins | Pass: no jump and no hole in the 4 tunes (26 to 34 s), the engine or the skid |
| Versions of one sound differ | Pass. Closest pair: hit 2 and 3, still clearly different |
| Rising combo | Pass, climbs on every step up to 16 |
| Copy command | Pass on a copy of Çılgın Basket: 151 KB for the sounds it uses, all modes still play to the end |

Listen for these, a measurement can't settle them: click, jump and coin are far quieter than slam and goal (12 to 20 dB), so with music on they may get lost.
Not tested: real speakers, a real browser. Nobody has heard the sounds, so whether they are funny is for Umut.
No fixes needed.

## 2. Logo and icons, marka/: PASS (26 Dec)
Branch claude/pc-testi-ve-logo, f17de4f. Only the new folder, header logo 9.4 KB (limit 10), tab icons from 16 px up, no other site named.

## 1. School PC test page: PASS (26 Dec)
Branch claude/pc-testi-ve-logo, commit 83f8a70, pc-testi/index.html (same file as okul-pc-testi.html in the shared folder).

| Rule | Result |
|---|---|
| Under 50 KB, one file | Pass, 15.6 KB |
| Only a new folder touched | Pass, pc-testi/ only |
| Saves nothing, sends nothing, no other site | Pass, no such call in the code, and the page also blocks every request |
| 20 seconds of drawing | Pass, 20.0 s. On a PC slower than about 5 fps it stops after about 12 s, which is fine |
| Frames per second, slowest moment, screen, browser, cores, sound, in big Turkish text | Pass, all there, nothing cut off at 1366x657, 1024x600, 1280x900 |
| Works from a USB stick, old browsers | Pass by reading: plain old-style JavaScript, nothing to load |
| Values the browser doesn't give | Pass, shows "Bilinmiyor" |

Its load is honest: one frame costs about the same as Çılgın Basket at both sharpness levels.
Not seen: a real browser window, real sound, a real USB stick.
No fixes needed.
