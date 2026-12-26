// Turns src/ and games/ into dist/, the folder that is uploaded.
// Needs only Node. Run: npm run build
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const CATS = { "2-kisilik": "2 Kişilik", yaris: "Yarış", spor: "Spor", bulmaca: "Bulmaca", aksiyon: "Aksiyon" };
const MAX_GAME = 5 * 1024 * 1024;
const MAX_PIC = 15 * 1024;
const MAX_HOME = 100 * 1024;

const root = fileURLToPath(new URL(".", import.meta.url));
const gamesDir = process.env.GAMES_DIR || join(root, "games");
const out = process.env.OUT_DIR || join(root, "dist");
const src = (f) => readFileSync(join(root, "src", f), "utf8");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const sha = (b, enc = "hex") => createHash("sha256").update(b).digest(enc);
const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(d, e.name)) : join(d, e.name))).sort();
const css = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n/g, "");
const js = (s) => s.replace(/^\s*\/\/.*\n/gm, "").trim();

// ---- check the games ----
const list = JSON.parse(readFileSync(join(gamesDir, "list.json"), "utf8"));
const problems = [];
const seen = new Set();
for (const g of list) {
  const bad = (m) => problems.push(`${g.id || "?"}: ${m}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.id || "")) { bad("id must be small letters, numbers and dashes"); continue; }
  if (seen.has(g.id)) bad("is in the list twice");
  seen.add(g.id);
  if (!g.name) bad("has no name");
  if (!g.cat?.length) bad("has no category");
  for (const c of g.cat || []) if (!CATS[c]) bad(`unknown category "${c}" (use: ${Object.keys(CATS).join(", ")})`);
  if (g.source && !/^https:\/\//.test(g.source)) bad("source must start with https://");
  const dir = join(gamesDir, g.id);
  if (!existsSync(dir)) { bad("has no folder"); continue; }
  for (const f of ["index.html", "kapak.webp", "LICENSE.txt"]) if (!existsSync(join(dir, f))) bad(`${f} is missing`);
  const all = files(dir).map((f) => [relative(dir, f).replaceAll("\\", "/"), readFileSync(f)]);
  g.size = all.reduce((n, [, b]) => n + b.length, 0);
  if (g.size > MAX_GAME) bad(`is ${(g.size / 1048576).toFixed(1)} MB, the limit is 5 MB`);
  const pic = all.find(([f]) => f === "kapak.webp")?.[1];
  if (pic?.length > MAX_PIC) bad(`kapak.webp is ${(pic.length / 1024).toFixed(1)} KB, the limit is 15 KB`);
  for (const [f, b] of all)
    if (/\.html?$/i.test(f) && /<(script|link|img|iframe|audio|source)\b[^>]*\b(src|href)\s*=\s*["']?(https?:)?\/\//i.test(b)) bad(`${f} loads something from another site, which is blocked`);
  g.pic = pic && `/k/${g.id}-${sha(pic).slice(0, 10)}.webp`;
  // The folder name changes when any file changes, so files can be cached forever.
  g.path = `/g/${g.id}-${sha(all.map(([f, b]) => f + sha(b)).join()).slice(0, 10)}/`;
}
if (problems.length) { console.error("Fix these first:\n  " + problems.join("\n  ")); process.exit(1); }

// ---- write the site ----
rmSync(out, { recursive: true, force: true });
for (const d of ["", "k", "g", "oyun"]) mkdirSync(join(out, d), { recursive: true });

const hashes = new Set();
function page(file, title, style, body, script) {
  const code = script && js(src(script));
  if (code) hashes.add(`'sha256-${sha(code, "base64")}'`);
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><link rel="icon" href="/favicon.svg"><style>${css(src("base.css") + src(style))}</style></head><body>${body}${code ? `<script type="module">${code}</script>` : ""}</body></html>`;
  writeFileSync(join(out, file), html);
  return Buffer.byteLength(html);
}

const lens = '<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.8 12.8L18 18"/></g></svg>';
const back = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 3L5 10l7 7" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
const fullIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';

const tabs = [["", "Tümü"], ...Object.entries(CATS).filter(([c]) => list.some((g) => g.cat.includes(c)))];
const cards = list.map((g) => `<li data-c="${g.cat.join(" ")}"><a class="card" href="/oyun/${g.id}"><span class="pic"><img src="${g.pic}" width="480" height="360" alt="" loading="lazy" decoding="async"></span><span class="name">${esc(g.name)}</span></a></li>`).join("");
const home = page("index.html", "OyunMola", "home.css",
  `<header><a class="logo" href="/">${src("logo.svg").trim()}</a><nav>${tabs.map(([c, n], i) => `<button type="button" data-c="${c}" aria-pressed="${!i}">${n}</button>`).join("")}</nav><label class="find">${lens}<input type="search" placeholder="Oyun ara" aria-label="Oyun ara"></label></header><main><ul>${cards}</ul><p id="none" hidden>Oyun bulunamadı</p></main>`,
  "home.js");
if (home > MAX_HOME) { console.error(`Home page is ${home} bytes, the limit is 100 KB`); process.exit(1); }

for (const g of list) {
  const by = [g.by, g.license].filter(Boolean).map(esc).join(", ");
  const credit = by && `<span class="by"><a href="${g.path}LICENSE.txt" target="_blank">${by}</a></span>`;
  page(`oyun/${g.id}.html`, `${g.name} - OyunMola`, "game.css",
    `<header><a href="/" aria-label="Geri">${back}<span>Geri</span></a><h1>${esc(g.name)}</h1>${credit || ""}<button type="button" aria-label="Tam ekran">${fullIcon}<span>Tam ekran</span></button></header><iframe src="${g.path}" title="${esc(g.name)}" allow="fullscreen; autoplay; gamepad" sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-modals"></iframe>`,
    "game.js");
  cpSync(join(gamesDir, g.id), join(out, g.path), { recursive: true });
  rmSync(join(out, g.path, "kapak.webp"));
  cpSync(join(gamesDir, g.id, "kapak.webp"), join(out, g.pic));
}
page("404.html", "OyunMola", "home.css", `<header><a class="logo" href="/">${src("logo.svg").trim()}</a></header><p id="none">Sayfa bulunamadı</p>`);
cpSync(join(root, "src/favicon.svg"), join(out, "favicon.svg"));

// ---- caching and safety rules ----
const site = `default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src ${[...hashes].join(" ")}; frame-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
// Games may only load their own files: no ads, no tracking, no outside servers.
const inGame = "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob:; form-action 'none'; frame-ancestors 'self'";
const pageRules = `  Cache-Control: public, max-age=600\n  Content-Security-Policy: ${site}\n`;
const forever = "  Cache-Control: public, max-age=31536000, immutable\n";
writeFileSync(join(out, "_headers"),
  `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n/\n${pageRules}/oyun/*\n${pageRules}/k/*\n${forever}/g/*\n${forever}  Content-Security-Policy: ${inGame}\n/favicon.svg\n  Cache-Control: public, max-age=604800\n`);

console.log(`Home page: ${(home / 1024).toFixed(1)} KB, ${list.length} games`);
for (const g of list) console.log(`  ${g.name}: ${(g.size / 1024).toFixed(0)} KB, picture ${(statSync(join(out, g.pic)).size / 1024).toFixed(1)} KB`);
