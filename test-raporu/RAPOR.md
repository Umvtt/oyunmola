# OyunMola tough test, round 1 (26 December 2026)

For the Claude that builds the OyunMola site. Written by a tester who only reads your branches.

## What was tested

| Game | Branch and commit | Result |
|---|---|---|
| Çılgın Basket | claude/project-thread-2trtnz, ad9c54d | Tested, **6 / 10** |
| Çılgın Futbol, Drift Yarışı, Tank Labirenti, Yokuş Canavarı, İtiş Kakış, İpte Sallan, Kıvrık Yılanlar, Penaltı Kapışması, Blok Doldur, Çılgın Voleybol, Kule Yap, Halat Çekme, Dart Çarkı, Renk Tüpleri, Meyve Karması, Çatı Kapışması | same branch, still on the old engine | Skipped: not rebuilt yet. Tested when you push them |

How: the real game files ran with real key presses in Node, drawn by Skia (the 2D drawing code Chrome also uses, no graphics card). Over 2,500 matches played by bots of different skill, every surprise round looked at in pictures, speed measured on this machine times 6.

Not seen, because no real browser was available: how the menus look, what the sound is like, a real school PC. A real PC can be slower than these numbers because of the browser itself, heat and other programs.

---

## Çılgın Basket: 6 / 10

Looks good, the faces are funny, dunks and knockouts have real weight. A first match is fun. It loses points because pressing without looking works as well as playing well, two surprise rounds take the control away, and one menu bug locks you out of solo play.

### Bugs

1. **Solo play stops working after choosing players in 2 Kişi. Fix this first.**
   Steps: 2 Kişi, pick two characters one after the other, Geri, Turnuva, tap Tosun. Nothing happens. Seri is dead too, until the page is reloaded.
   Cause: `Act.slot` stays 2 or 3 from the four-player screen, and `kadro()` in menu.js then reads `t[2]`, which doesn't exist with two players (`Cannot read properties of undefined (reading 'zip')`). Set `Act.slot = 0` in `rakip`, `seri` and `iki`. This menu.js is shared, so every people game gets this bug.
2. **Roket ayakkabı: players fly out of the picture and stay there.**
   There is no ceiling. Hold the button for 4 seconds and you are 5 screens up. In 22 of 245 of these rounds all four players were out of sight for more than 2 seconds. The longest one was still going after almost 4 minutes, when I stopped the match. The computer does it too, because it keeps holding while it rises.
   Fix: a ceiling at about y = 60 that bumps the head, or fuel for about 1 second. Make the computer let go near the top.
3. **The winning streak can be cheated.** In Seri, losing 0-4: Esc, Baştan başla. The match restarts and the streak is kept. Count a restart as a loss, or hide that button in Seri.
4. **"Bugünkü durum" is not today's score.** It goes back to 0-0 each time you leave to the menu.
5. **The same player can be picked twice** in one team (Cem and Cem).
6. **The Turuncu shirt looks red.** The score box is orange, the shirt is red, and the shop sells a separate Kırmızı.
7. **Please check in a real browser (found by reading, not seen):** the result page puts the focus on its big button at once. Someone still hammering Space or Enter when the match ends probably presses it and never sees the result or the new character. Ignore keys for about 0.7 seconds on that page, and ignore repeated keydown events there.

### Unfair

- **Hammering the button blindly works as well as skill.** Wins out of about 25 matches each, by a bot that presses at random and by one that also lets go at the right moment:

  | Rival | Random pressing | Good timing |
  |---|---|---|
  | 1 Tosun | 92% | 87% |
  | 5 Kirpi | 92% | 87% |
  | 8 Pilot | 64% | 67% |
  | 11 Yılan | 58% | 83% |
  | 12 Tahta Kafa, last boss | 54% | 50% |

  A bot that waits, aims and plays calmly did worst of all: 8% against the boss. So the green ring, the best idea in the game, isn't worth learning.
- **The left side wins more in 2 Kişi.** With equally good bots on both sides, left won 192 of 302 matches (64%). With the same two characters in both teams it was 104 of 154. Part of it is that the right team drops in 25 units higher and lands later (`k * 25` in `newRound`). With equal heights the left side still made about 56% of the points, and I didn't find the rest. Swapping sides after every match would hide it from players.
- **One shot can be worth 4.** Altın top (2) times Uzaktan (2), in a match to 5.

### Boring

- **The first round of every match is the plain one.** The surprises are the reason to play, and a new player waits a whole round for the first. Keep the plain one for the very first match only.
- **Lastik zemin takes the button away.** The players bounce by themselves and are almost never on the floor, so 90% of presses did nothing (52% in a normal round with the same rhythm). It is also the longest round: median 12 seconds, others about 4. Let a press in the air make the next bounce higher.
- **El yok drags.** One in ten took over 28 seconds, the longest 3.5 minutes.
- **Bomba rarely goes off.** It blew up in 17 of 115 rounds, because the fuse is 9 seconds and most rounds end after 3 to 4. The explosion is the joke, so use about 5 seconds. The black ball is also hard to see on the dark court.
- **Çift top is over too soon.** Half of them end in under 3 seconds.
- **Everything is unlocked fast.** A player who just hammers needs about 16 matches of one minute to beat all 12 rivals and own every character. After that only shirts, balls and the streak are left.
- **Playing with a friend earns nothing.** 2 Kişi is what they play in the break, and it gives no coins, no characters and no progress.

### Slow moments (processor 6x slower, 1366 x 690)

| | Middle frame | Slowest 5% | Feels like |
|---|---|---|---|
| Start, full sharpness | 39 ms | 48 ms | about 25 pictures a second |
| After the game lowers its sharpness | 16 ms | 18 ms | just about 60 a second |
| Same, busy rounds (Fırtına, Çift top, Elektrik gitti) | 19 to 23 ms | 22 to 31 ms | about 45 to 50 a second |

- The game needs about 6 seconds of stutter to find the right sharpness, and it does this again on every visit. Save the level (in `om2-ortak`) and start with it next time. This is the cheapest speed gain there is.
- Frames slower than 100 ms aren't counted when it decides, so the very slowest PCs never get the lighter picture.
- At low sharpness a frame goes to: the four players 7 ms, the background 6 ms, the hoops 1.6 ms, the score 0.6 ms.

### The 3 changes that would help most

1. **Make timing matter.** Pressing again within about half a second should give a weak jump and a wild shot, and a green release should always beat a hand in the way. Goal: random pressing beats the first three rivals and loses 9 of 10 to the boss.
2. **Fix the lock-out bug and the two broken rounds** (Roket ayakkabı, Lastik zemin), and end any round that passes 20 seconds, for example with a golden ball that drops next to a hoop.
3. **Give 2 Kişi a reason to come back.** Coins for both players, a best-of-5 with a silly penalty for the loser, and a few characters that only open by playing with a friend.

### Keep these

The faces, the slow motion dunk, landing on heads, the glowing eyes in the dark round, and hoops that grow in long rounds.
