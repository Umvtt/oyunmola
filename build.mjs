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

// The dim picture behind the home page.
const bg = readFileSync(join(root, "src/bg.webp"));
const bgPath = `/k/bg-${sha(bg).slice(0, 10)}.webp`;
writeFileSync(join(out, bgPath), bg);

const hashes = new Set();
function page(file, title, style, body, script) {
  const code = script && js(src(script));
  if (code) hashes.add(`'sha256-${sha(code, "base64")}'`);
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><link rel="icon" href="/favicon.svg"><style>${css(src("base.css") + src(style)).replace("BG", bgPath)}</style></head><body>${body}${code ? `<script type="module">${code}</script>` : ""}</body></html>`;
  writeFileSync(join(out, file), html);
  return Buffer.byteLength(html);
}

const icon = (inner) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const lens = icon('<circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.8 12.8L18 18"/>');
const back = icon('<path d="M12 3L5 10l7 7"/>');
const fullIcon = icon('<path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5"/>');
const arrow = icon('<path d="M3 10h14M11 4l6 6-6 6"/>');
const dice = icon('<rect x="2" y="2" width="16" height="16" rx="4"/><path d="M6.5 6.5h.01M13.5 6.5h.01M10 10h.01M6.5 13.5h.01M13.5 13.5h.01"/>');
const play = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11a.8.8 0 0 0 1.2.7l8.6-5.5a.8.8 0 0 0 0-1.4L4.2.8A.8.8 0 0 0 3 1.5z" fill="currentColor"/></svg>';
const TAB_ICONS = {
  "": icon('<path d="M2 9.5L10 3l8 6.5M4.5 8v9h11V8"/>'),
  "2-kisilik": icon('<circle cx="7" cy="6" r="3"/><path d="M1.5 17c0-3.5 2.5-5 5.5-5s5.5 1.5 5.5 5M13 3.3a3 3 0 0 1 0 5.4M15 12.3c2.2.6 3.5 2.2 3.5 4.7"/>'),
  yaris: icon('<path d="M4 18V3M4 3.5c4-2 7 2 12 0v8c-5 2-8-2-12 0"/>'),
  spor: icon('<circle cx="10" cy="10" r="8"/><path d="M10 2v16M2 10h16M4.5 4.5c3 3 3 8 0 11M15.5 4.5c-3 3-3 8 0 11"/>'),
  bulmaca: icon('<path d="M3 6h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H3z"/>'),
  aksiyon: icon('<path d="M11 1.5L4 11h5l-1 7.5L16 8h-5.5z"/>'),
};

// The first line of the list is the big card. The last two lines are the newest games.
const tabs = [["", "Ana sayfa"], ...Object.entries(CATS).filter(([c]) => list.some((g) => g.cat.includes(c)))];
const img = (g, lazy = true) => `<img src="${g.pic}" width="480" height="360" alt=""${lazy ? ' loading="lazy"' : ""} decoding="async">`;
const card = (g, lazy) => `<a class="card" href="/oyun/${g.id}">${img(g, lazy)}<span class="name"><b>${esc(g.name)}</b><span class="go">${play}</span></span></a>`;
const big = (g) => `<a class="card big" href="/oyun/${g.id}">${img(g, false)}<div><b>${esc(g.name)}</b><span class="play">${play}Oyna</span></div></a>`;
const newest = list.slice(1).slice(-2).reverse();
const duo = list.filter((g) => g.cat.includes("2-kisilik")).slice(0, 8);
const top = list.length > 2 ? `<section class="top"><h2>Öne çıkan</h2><h2>Yeni</h2>${big(list[0])}${newest.map((g) => card(g, false)).join("")}</section>` : "";
const strip = duo.length > 2 ? `<section class="duo"><h2>2 kişilik</h2><button type="button" aria-label="Tüm 2 kişilik oyunlar">${arrow}</button><ul>${duo.map((g) => `<li><a href="/oyun/${g.id}">${img(g)}<span>${esc(g.name)}</span></a></li>`).join("")}</ul></section>` : "";
const logo = `<a class="logo" href="/">${src("logo.svg").trim()}</a>`;
const home = page("index.html", "OyunMola", "home.css",
  `<header>${logo}<nav>${tabs.map(([c, n], i) => `<button type="button" data-c="${c}" aria-pressed="${!i}">${TAB_ICONS[c]}${n}</button>`).join("")}</nav><label class="find">${lens}<input type="search" placeholder="Oyun ara" aria-label="Oyun ara"></label></header><main>${top}${strip}<h2 id="title">Tüm oyunlar</h2><ul id="all">${list.map((g) => `<li data-c="${g.cat.join(" ")}">${card(g)}</li>`).join("")}</ul><p id="none" hidden>Oyun bulunamadı</p></main><footer><button type="button">${dice}Rastgele</button></footer>`,
  "home.js") + bg.length;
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
page("404.html", "OyunMola", "home.css", `<header>${logo}</header><p id="none">Sayfa bulunamadı</p>`);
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
