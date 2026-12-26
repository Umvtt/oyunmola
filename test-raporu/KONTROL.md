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
Also seen in Çılgın Basket, don't repeat: random hammering wins as often as good timing, the left side wins 64% with equal bots, one round lets players fly out of the picture, one round makes the button useless.

## How to check your own game first
`node --expose-gc /mnt/project-files/oyunmola/test/kontrol.mjs <your repo folder> <game id>` (about 1 minute a game, `--fast` for files only, `--ref origin/<branch>` for a pushed branch). Run it alone when you look at the speed line. FAIL must be gone before you hand in. LOOK means look at it yourself. It can't tell whether the game is fun: I play that part.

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
