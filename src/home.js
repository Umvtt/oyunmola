// Search and categories. The cards are already in the page, this only hides them.
const cards = [...document.querySelectorAll("li")];
const tabs = [...document.querySelectorAll("nav button")];
const box = document.querySelector("input");
const none = document.getElementById("none");
// "yilan" also finds "Yılan"
const fold = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const names = cards.map((c) => fold(c.textContent));
let cat = "";
function show() {
  const q = fold(box.value.trim());
  let left = 0;
  cards.forEach((c, i) => {
    const ok = (!cat || c.dataset.c.split(" ").includes(cat)) && names[i].includes(q);
    c.hidden = !ok;
    left += ok;
  });
  none.hidden = left > 0;
}
for (const t of tabs)
  t.onclick = () => {
    cat = t.dataset.c;
    for (const o of tabs) o.setAttribute("aria-pressed", o === t);
    show();
  };
box.oninput = show;
if (box.value) show(); // the browser may put back an old search
