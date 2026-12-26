# OyunMola

A small, fast game site for school breaks. Plain HTML, CSS and JavaScript, served as files by a Cloudflare Worker named `oyunmola`.

## Add a game

1. Make a folder: `games/<id>/` (small letters, numbers and dashes, for example `games/yilan/`). Put in it:
   - `index.html` and the rest of the game's files (under 5 MB, nothing loaded from other sites)
   - `kapak.webp`, the card picture (480x360, under 15 KB)
   - `LICENSE.txt`, the game's license
2. Add one line to `games/list.json`:

   ```json
   {"id": "yilan", "name": "Yılan", "cat": ["aksiyon"], "by": "Author", "license": "MIT", "source": "https://..."}
   ```

   Categories: `2-kisilik`, `yaris`, `spor`, `bulmaca`, `aksiyon`. `by` and `license` are shown on the game page as the credit.
   The first line in the list is the big card on the home page. The last two lines are shown under "Yeni", so add new games at the end.
3. Run `npm run build`. It stops and tells you what to fix if a file is missing or too big.

## How it stays fast

- The home page is one ready-made file. Pictures load only when scrolled into view.
- A game loads only on its own page and is removed when you leave.
- Pictures and games are kept by the browser for a year. Their address changes when they change, so updates still arrive. Pages are kept for 10 minutes.
- Games cannot contact other sites, so they cannot show ads or track anyone.
- No code runs on the server. Cloudflare serves files for free with no request limit.

## Pictures

The card pictures are 3D scenes made with [Blender](https://www.blender.org) (free) as a Python package. It needs Python 3.13:

    pip install -r art/requirements.txt
    python art/scenes.py basket

`art/kit.py` has the building blocks (players, cars, balls, tanks), `art/scenes.py` has one function per picture. The result is in `art/out/`.

## Commands

- `npm run build` makes the site in `dist/`
- `npm run deploy` builds and publishes it (needs a Cloudflare sign-in)
