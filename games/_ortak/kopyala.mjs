// Copies the shared files into every game that uses them.
// Run after changing motor.js, adam.js or stil.css: node games/_ortak/kopyala.mjs
import { copyFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const shared = fileURLToPath(new URL(".", import.meta.url));
const games = fileURLToPath(new URL("..", import.meta.url));
for (const id of readdirSync(games))
  for (const file of ["motor.js", "adam.js", "stil.css"])
    if (id !== "_ortak" && existsSync(`${games}/${id}/${file}`)) copyFileSync(`${shared}/${file}`, `${games}/${id}/${file}`);
