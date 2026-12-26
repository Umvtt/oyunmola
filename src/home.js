// Search, categories and the random button. The cards are already in the page, this only hides them.
const $ = (s) => [...document.querySelectorAll(s)];
const cards = $("#all li");
const tabs = $("nav button");
const box = document.querySelector("input");
const none = document.getElementById("none");
const title = document.getElementById("title");
const extra = $(".top,.duo"); // only shown on the plain home page
// "yilan" also finds "Yılan"
const fold = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const names = cards.map((c) => fold(c.textContent));
let tab = tabs[0];
function show() {
  const q = fold(box.value.trim());
  const cat = tab.dataset.c;
  let left = 0;
  cards.forEach((c, i) => {
    const ok = (!cat || c.dataset.c.split(" ").includes(cat)) && names[i].includes(q);
    c.hidden = !ok;
    left += ok;
  });
  none.hidden = left > 0;
  for (const e of extra) e.hidden = !!(q || cat);
  title.textContent = cat ? tab.textContent : "Tüm oyunlar";
}
function pick(t) {
  tab = t;
  for (const o of tabs) o.setAttribute("aria-pressed", o === t);
  show();
  scrollTo(0, 0);
}
for (const t of tabs) t.onclick = () => pick(t);
const more = document.querySelector(".duo>button");
if (more) more.onclick = () => pick(tabs.find((t) => t.dataset.c === "2-kisilik"));
box.oninput = show;
if (box.value) show(); // the browser may put back an old search
document.querySelector("footer button").onclick = () => {
  const open = cards.filter((c) => !c.hidden);
  const from = open.length ? open : cards;
  if (from.length) location.href = from[(Math.random() * from.length) | 0].querySelector("a").href;
};
