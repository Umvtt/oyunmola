// Copies the shared files and pictures into every game that uses them.
// Run after changing anything in games/_ortak: node games/_ortak/kopyala.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const shared = fileURLToPath(new URL("./", import.meta.url));
const games = fileURLToPath(new URL("../", import.meta.url));
const sprites = JSON.parse(readFileSync(shared + "sprites.json", "utf8"));
const missing = sprites.filter((s) => !existsSync(`${shared}resim/${s.id}.webp`));

for (const id of readdirSync(games)) {
  const dir = `${games}${id}/`;
  if (id === "_ortak") continue;
  // rebuilt games use the files in v2
  if (existsSync(dir + "cekirdek.js")) {
    for (const file of ["cekirdek.js", "kukla.js", "menu.js", "stil.css"]) if (existsSync(dir + file)) copyFileSync(`${shared}v2/${file}`, dir + file);
    continue;
  }
  if (!existsSync(dir + "motor.js")) continue;
  for (const file of ["motor.js", "adam.js", "stil.css"]) if (existsSync(dir + file)) copyFileSync(shared + file, dir + file);

  if (!sprites.some((s) => s.games.includes(id))) continue;
  const mine = sprites.filter((s) => s.games.includes(id) && !missing.includes(s)).map((s) => s.id);
  rmSync(dir + "resim", { recursive: true, force: true });
  if (mine.length) mkdirSync(dir + "resim");
  for (const s of mine) copyFileSync(`${shared}resim/${s}.webp`, `${dir}resim/${s}.webp`);
  writeFileSync(dir + "resim.js", `window.RESIM = ${JSON.stringify(mine)};\n`);
}
console.log(`${sprites.length - missing.length} of ${sprites.length} pictures are ready.`);
