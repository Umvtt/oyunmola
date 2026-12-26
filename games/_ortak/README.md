# Shared game files

Our own games share these files. Each game folder has its own copy, so a game loads only what is inside its folder.

- `motor.js`: the engine (timing, keys, touch buttons, menus, sound, particles, pictures)
- `adam.js`: the wobbly players and the places they play in
- `stil.css`: menus and buttons
- `sprites.json`: the pictures the games can use
- `resim/`: the pictures themselves

Change a file here, then run `node games/_ortak/kopyala.mjs` to copy it into the games. The code of one game is in `games/<id>/oyun.js`.

Add `#demo` to a game's address to watch it play by itself.

## Add a picture

1. Save it as `games/_ortak/resim/<id>.webp`, with the `id` from `sprites.json`. The background must be see-through and the picture cut to the edges of the object. Make it twice as big as `w` and `h`.
2. Run `node games/_ortak/kopyala.mjs`.

`facing` is the direction the object points in the picture. A game draws an object with code until its picture exists, so pictures can be added one at a time.
