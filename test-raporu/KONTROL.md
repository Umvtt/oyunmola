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
