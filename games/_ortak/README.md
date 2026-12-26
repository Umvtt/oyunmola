# Shared game files

Our own games share these files. Each game folder has its own copy, so a game loads only what is inside its folder.

- `motor.js`: the engine (timing, keys, touch buttons, menus, sound, particles)
- `adam.js`: the wobbly players and the places they play in
- `stil.css`: menus and buttons

Change a file here, then run `node games/_ortak/kopyala.mjs` to copy it into the games. The code of one game is in `games/<id>/oyun.js`.

Add `#demo` to a game's address to watch it play by itself.
