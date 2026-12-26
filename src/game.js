const game = document.querySelector("iframe");
const full = document.querySelector("button");
const go = game.requestFullscreen || game.webkitRequestFullscreen;
if (!go) full.hidden = true; // iPhones have no fullscreen for pages
else
  full.onclick = () => {
    go.call(game);
    game.focus();
  };
game.onload = () => game.focus(); // keys go to the game right away
// Leaving the page removes the game, so nothing of it stays in memory.
addEventListener("pagehide", () => game.remove());
addEventListener("pageshow", (e) => e.persisted && location.reload());
