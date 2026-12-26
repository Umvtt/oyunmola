'use strict';
/* Extras for the second set of games: pictures with stand-ins, round banner, score bar, surprise bag, item locker, one-player menu.
   Load order: cekirdek.js, kukla.js, menu.js, ek.js, then the game. */

/* ---------- pictures: the real one if resim/<name>.webp exists, otherwise the stand-in from paint(c) ---------- */
const has = (name) => !!(IMG[name] && IMG[name].width);
/* The picture is fitted inside w x h (stage units) without stretching. at: 0.5 = centre, 1 = stands on the bottom edge. Use: const chair = pic('sandalye', 80, 90, (c) => {...}); then c.drawImage(chair(), x, y, 80, 90) */
function pic(name, w, h, paint, at = .5) { return cache(() => stamp(w, h, (c) => { const i = IMG[name]; if (!has(name)) return paint && paint(c); const k = Math.min(w / i.width, h / i.height), a = i.width * k, b = i.height * k; c.drawImage(i, (w - a) / 2, (h - b) * at, a, b); })); }
/* full screen backdrop, covers the stage */
function backdrop(name, paint) { load([name]).then(() => background((c) => { const i = IMG[name]; if (has(name)) { const k = Math.max(W / i.width, H / i.height); c.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); } else if (paint) paint(c); })); }
/* a character's head as a picture of height h, looks right. Load 'o-<kim>' first. Returns a function, picture has .w and .h */
const headPic = (kim, h) => { const s = KISI[kim], w = s.w * h / s.h; return cache(() => cut(IMG['o-' + kim], 0, 0, Math.round(s.w * 2), s.h * 2, w, h)); };
/* draw a picture centred at x, y, turned by a, scaled by kx, ky (use -1 to mirror) */
function put(c, p, x, y, a = 0, kx = 1, ky = kx < 0 ? -kx : kx) { c.save(); c.translate(x, y); if (a) c.rotate(a); if (kx !== 1 || ky !== 1) c.scale(kx, ky); c.drawImage(p, -p.w / 2, -p.h / 2, p.w, p.h); c.restore(); }
/* picture for a menu button */
const iconOf = (p) => `<img src="${p.toDataURL()}" alt="" style="height:46px;max-width:74px;object-fit:contain">`;

/* ---------- simple glossy shapes for stand-ins (paint them inside pic or stamp, never every frame) ---------- */
function shade(col, k) { const n = parseInt(col.slice(1), 16), f = (v) => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function gBall(c, x, y, r, col, ry = r) { const g = c.createRadialGradient(x - r * .35, y - ry * .4, r * .1, x, y, Math.max(r, ry) * 1.05); g.addColorStop(0, shade(col, .55)); g.addColorStop(.45, col); g.addColorStop(1, shade(col, -.5)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fill(); }
function gBox(c, x, y, w, h, r, col) { const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, shade(col, .35)); g.addColorStop(.3, col); g.addColorStop(1, shade(col, -.45)); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.roundRect(x + r * .5, y + h * .08, w - r, h * .16, r * .4); c.fill(); }
function gEyes(c, x, y, r, gap, look = .3) { for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + s * gap, y, r * .85, r, 0, 0, TAU); c.fill(); c.fillStyle = '#1b0d06'; c.beginPath(); c.arc(x + s * gap + r * look, y + r * .1, r * .48, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + s * gap + r * look - r * .15, y - r * .12, r * .16, 0, TAU); c.fill(); } }
function softShadow(c, x, y, rx, ry = rx * .25, o = .36) { c.globalAlpha = o; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }

/* ---------- rounds ---------- */
/* surprise bag: every rule comes once before any comes again, and never twice in a row. RULES[0] is the plain first round */
function Bag(rules) { let b = [], last = null; return (first) => { if (first) return rules.find((r) => r.id === first) || rules[0]; if (!b.length) b = rules.slice(1).sort(() => Math.random() - .5); if (b.length > 1 && b[b.length - 1] === last) b.unshift(b.pop()); return (last = b.pop()); }; }
const Banner = { a: null, b: null, t: 999, show(ad, alt) { this.a = textStamp(ad, 56, '#fff', '#7a2c06'); this.b = alt ? textStamp(alt, 24, '#ffd23e') : null; this.t = 0; },
  /* call in draw, after drawFx */
  draw(c, y = 130) { if (this.t > 100 || !this.a) return; const t = Loop.on ? this.t++ : this.t, k = t < 9 ? t / 9 : 1, z = t > 84 ? (100 - t) / 16 : 1, s = k < 1 ? 1.7 - .7 * k : 1, a = this.a, b = this.b; c.globalAlpha = clamp(Math.min(k, z), 0, 1); c.drawImage(a, W / 2 - (a.w * s) / 2, y - (a.h * s) / 2, a.w * s, a.h * s); if (b) c.drawImage(b, W / 2 - b.w / 2, y + 34, b.w, b.h); c.globalAlpha = 1; } };
const KITCOL = { turuncu: '#ff7a2b', turkuaz: '#25b5bd', mavi: '#2f78e0', kirmizi: '#e02a2a', yesil: '#2fa04f', pembe: '#f06bb0', mor: '#8a4fd6', siyah: '#4a4d5c', altin: '#f0b52a' };
/* score bar at the top. teams = [{kim: ['samet'], kit, ad}, ...], sc = [0, 0] (numbers or short text). Painted again only when something changes */
const Bar = { p: null, key: '', draw(c, teams, sc) {
  const key = sc.join() + sizeNo + teams.map((t) => t.kim[0] + t.kit + t.ad).join(); if (key !== this.key) { this.key = key; this.p = stamp(380, 66, (c) => { for (const k of [0, 1]) { const x = k ? 194 : 0; c.fillStyle = 'rgba(18,9,5,.78)'; c.beginPath(); c.roundRect(x + 3, 8, 180, 50, 14); c.fill(); c.fillStyle = KITCOL[teams[k].kit]; c.beginPath(); c.roundRect(k ? x + 3 : x + 127, 8, 56, 50, 14); c.fill(); text(c, sc[k], k ? x + 31 : x + 155, 35, String(sc[k]).length > 2 ? 24 : 34, '#fff', 'center', '#0006'); const kim = teams[k].kim[0], s = KISI[kim], i = IMG['o-' + kim]; if (s && i && i.width) { const q = 44 / Math.max(s.w, s.h); c.drawImage(i, 0, 0, Math.round(s.w * 2), s.h * 2, (k ? 354 : 26) - s.w * q / 2, 33 - s.h * q / 2, s.w * q, s.h * q); } text(c, teams[k].ad, k ? x + 66 : x + 120, 34, 15, '#fff', k ? 'left' : 'right', null); } }); }
  c.drawImage(this.p, W / 2 - 190, 2, 380, 66); } };

/* ---------- locker with the game's own things ----------
   In the menu data: balls: { id: ['Name', price], ... }, ballsName: 'Sandalyeler', icon: (id) => html (for example iconOf(picture)), noKits: true to hide the shirts.
   The chosen one is Mine.ball. For a second kind, extra: [{ name, list, icon }] saved in Mine['x' + index]. */
V.dolap = () => {
  const s = Mine.stat, row = (o, list, now, act, icon) => Object.keys(o).map((k) => `<button data-a="${act}:${k}" class="${now === k ? 'secili' : ''}">${icon(k)}<b>${o[k][0]}</b>${list.includes(k) ? `<small>${now === k ? 'Takılı' : 'Seç'}</small>` : coinTag(o[k][1])}</button>`).join('');
  return `<div class="kutu"><h2>Dolap ${coinTag(Common.coin)}</h2>${Def.noKits ? '' : `<h3>Formalar</h3><div class="esya">${row(KITS, Common.kits, Common.kit, 'kit', (k) => `<i class="forma"><img src="resim/f-${k}.webp" alt=""></i>`)}</div>`}${Def.balls ? `<h3>${Def.ballsName || 'Toplar'}</h3><div class="esya">${row(Def.balls, Mine.balls, Mine.ball, 'top', Def.icon || ((k) => `<i class="top" style="background-position:${-Def.ballX(k) / 2}px 0"></i>`))}</div>` : ''}${(Def.extra || []).map((x, i) => `<h3>${x.name}</h3><div class="esya">${row(x.list, extraBox(i).have, extraBox(i).now, 'ekstra:' + i, x.icon)}</div>`).join('')}<h3>Rekorlar</h3><div class="rekor">${Def.solo ? '' : `<span>Galibiyet<b>${Mine.wins}</b></span><span>En iyi seri<b>${Mine.best}</b></span>`}${Def.stats.map(([k, n]) => `<span>${n}<b>${s[k] || 0}</b></span>`).join('')}</div><div class="alt"><button data-a="ana" class="sade">Geri</button></div></div>`;
};
const extraBox = (i) => (Mine['x' + i] ||= { have: [Object.keys(Def.extra[i].list)[0]], now: Object.keys(Def.extra[i].list)[0] });
Act.ekstra = (i, k) => { const b = extraBox(+i), price = Def.extra[+i].list[k][1]; if (!b.have.includes(k)) { if (Common.coin < price) return Snd.sad(); Common.coin -= price; b.have.push(k); Snd.coin(); } b.now = k; Common.write(); Mine.write(); show('dolap'); };

/* ---------- menu for one-player games ----------
   Solo({ id, title, logo, keys, daily, stats, unit: 'm', small: () => text under the play button, balls..., idle(), start(match) })
   At the end of a run call soloOver(score, coins, [['Takla', 3], ...]). The record is Mine.best. extraButtons: [['action', 'Name', 'small text']] with the action in act. */
function Solo(def) {
  def.solo = 1; def.team = 1; def.rivals = []; def.act ||= {}; next = { mode: 'solo' };
  V.ana = () => { const t = dayTask(); return `<div class="ana"><h1>${def.logo}</h1><div class="iri"><button data-a="basla"><b>Oyna</b><small>${def.small ? def.small() : `Rekor: ${Mine.best} ${def.unit || ''}`}</small></button>${(def.extraButtons || []).map(([a, b, s]) => `<button data-a="${a}"><b>${b}</b><small>${typeof s === 'function' ? s() : s}</small></button>`).join('')}<button data-a="dolap"><b>Dolap</b><small>${coinTag(Common.coin)}</small></button></div><div class="alt"><span class="gorev${Mine.dayOk ? ' ok' : ''}">Günün görevi: ${t[2]} <b>${Mine.dayOk ? 'Tamam' : `${Mine.dayN}/${t[1]}`}</b></span></div><p class="tus">${def.keys}</p></div>`; };
  V.solo = (r) => `<div class="kutu kucuk sonuc ${r.best ? 'iyi' : ''}"><h2>${r.best ? 'Yeni rekor!' : r.title || 'Bitti'}</h2><p class="skor">${r.score} ${def.unit || ''}</p>${r.best ? '' : `<p>Rekor: ${Mine.best} ${def.unit || ''}</p>`}${r.lines.length ? `<div class="rekor">${r.lines.map(([a, b]) => `<span>${a}<b>${b}</b></span>`).join('')}</div>` : ''}<p>${coinTag('+' + r.coins)}</p><div class="alt"><button data-a="basla" class="git">Tekrar</button><button data-a="dolap">Dolap</button><button data-a="ana" class="sade">Menü</button></div></div>`;
  const ana = Act.ana; Act.ana = () => { if (screenNow === 'solo') def.idle(); ana(); };
  Act.basla = def.act.basla || (() => { screenNow = 'oyun'; UI.innerHTML = ''; document.body.className = 'oyunda'; humans = 1; def.start({ mode: 'solo', humans: 1 }); play(); cv.focus(); });
  Menu(def);
}
function soloOver(score, coins, lines = [], title = '') { const best = score > Mine.best; if (best) Mine.best = score; Common.coin += coins; Common.write(); Mine.write(); stop(); show('solo', { score, coins, lines, title, best }); if (best) Snd.fanfare(); else Snd.coin(); }

/* ---------- start sharpness: what this PC could manage today is remembered, so the next game starts smooth ---------- */
try { const v = JSON.parse(localStorage.getItem('om2-hiz')); if (v && v[1] === today()) cap = v[0]; } catch (e) { /* no storage */ }
{ const f = fit; let was = cap; fit = function () { f(); if (cap !== was) { was = cap; try { localStorage.setItem('om2-hiz', JSON.stringify([cap, today()])); } catch (e) { /* no storage */ } } }; }

/* ---------- games counted in points (for example 340 - 280): pays, stars and shows the real points. st = 1 to 3 stars for a win ---------- */
function pointsOver(points, coins, st = 1) { const won = points[0] > points[1], gap = won ? [0, 1, 2, 4][st] : 1; matchOver(won ? [gap, 0] : [0, gap], coins); UI.innerHTML = UI.innerHTML.replace(/(<p class="skor">)[^<]*/, `$1${points[0]} - ${points[1]}`); const b = UI.querySelector('.git'); if (b) b.focus({ preventScroll: true }); }


/* ---------- fixes for the shared menu ---------- */
{ const { rakip, seri, basla } = Act, over = matchOver, showOld = show, LOCK = { to: 0, max: 0 };
  // a mode always opens with the first player of the team picked
  Act.rakip = (i) => { Act.slot = 0; rakip(i); }; Act.seri = () => { Act.slot = 0; seri(); };
  // the score of the day between two friends stays when they visit the menu
  Act.iki = () => { Act.slot = 0; next = { mode: 'iki' }; if (Mine.gun && Mine.gun[0] === today()) series = Mine.gun.slice(1); show('kadro'); };
  // starting again in the middle of a streak match counts as a loss
  Act.basla = () => { if (screenNow === 'dur' && next.mode === 'seri') next.n = 0; basla(); };
  // two friends earn coins too
  matchOver = (sc, coins) => { over(sc, coins); if (next.mode !== 'iki') return; Mine.gun = [today(), ...series]; Mine.write(); Common.coin += 15; Common.write(); const t = UI.querySelector('.alt'); if (t && t.insertAdjacentHTML) t.insertAdjacentHTML('beforebegin', `<p>${coinTag('+15')}</p>`); };
  // somebody still hammering a key must not skip the result: buttons sleep for 0.7 seconds, and as long as the hammering goes on
  show = (name, arg) => { showOld(name, arg); if (name === 'sonuc' || name === 'solo') { LOCK.to = performance.now() + 700; LOCK.max = LOCK.to + 2500; } };
  addEventListener('keydown', () => { const t = performance.now(); if (t < LOCK.to) LOCK.to = Math.min(LOCK.max, Math.max(LOCK.to, t + 400)); }, true);
  addEventListener('click', (e) => { if (performance.now() < LOCK.to && e.target.closest && e.target.closest('#ui')) { e.stopPropagation(); e.preventDefault(); } }, true);
}

/* ---------- soft particles: snow, splinters and dust are small round dots, painted once per colour and used again ---------- */
{ const DOT = new Map();
  const dot = (col, soft) => { const key = soft + col; let p = DOT.get(key); if (p) return p; if (DOT.size > 90) DOT.clear(); const z = soft ? 28 : 16; p = document.createElement('canvas'); p.width = p.height = z; const c = p.getContext('2d'), r = z / 2; c.fillStyle = col; c.beginPath(); c.arc(r, r, r, 0, TAU); c.fill(); c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, '#000'); g.addColorStop(soft ? .35 : .62, soft ? 'rgba(0,0,0,.8)' : '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, z, z); DOT.set(key, p); return p; };
  drawFx = function (c) {
    for (const p of FX) { const k = p.t / p.m;
      if (p.k === 0) { const r = p.s * (.6 + k) * 1.15; c.globalAlpha = 1 - k; c.drawImage(dot(p.c, 1), p.x - r, p.y - r, r * 2, r * 2); }
      else if (p.k === 1) { c.globalAlpha = 1 - k; c.strokeStyle = p.c; c.lineWidth = p.s; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2); c.stroke(); }
      else if (p.k === 2) { const w = p.s * (.55 + .45 * Math.abs(Math.cos(p.a))) + 1, h = p.s + 1; c.globalAlpha = k > .75 ? (1 - k) * 4 : 1; c.drawImage(dot(p.c, 0), p.x - w / 2, p.y - h / 2, w, h); }
      else if (p.k === 3) { const r = p.s * (1 - k * .8) * 1.2; c.globalAlpha = .9 * (1 - k); c.drawImage(dot(k < .3 ? '#fff0a0' : k < .6 ? '#ffb02e' : '#ff5a1f', 1), p.x - r, p.y - r, r * 2, r * 2); }
      else { c.globalAlpha = 1 - k; c.strokeStyle = p.c; c.lineWidth = 7 * (1 - k) + 1; c.beginPath(); c.arc(p.x, p.y, p.s * (.25 + .75 * Math.sqrt(k)), 0, TAU); c.stroke(); } }
    for (const w of WORDS) { const k = w.t < 7 ? .5 + w.t / 10 + (w.t < 5 ? .15 : 0) : 1, o = w.t > w.m - 10 ? (w.m - w.t) / 10 : 1; c.globalAlpha = o; c.drawImage(w.img, w.x - w.img.w * k / 2, w.y - w.t * .35 - w.img.h * k / 2, w.img.w * k, w.img.h * k); }
    c.globalAlpha = 1;
  };
}

/* ---------- a finished match counts once: the old match keeps moving behind the menu until the next one is there ---------- */
{ const m = matchOver, s = soloOver; matchOver = (...a) => { if (screenNow === 'oyun') m(...a); }; soloOver = (...a) => { if (screenNow === 'oyun') s(...a); }; }

/* ---------- start sharpness: a new PC starts at the lowest and gets sharper in the menu while it runs smoothly. What it can do is remembered for a month ---------- */
{ let known = null; try { known = JSON.parse(localStorage.getItem('om2-hiz')); } catch (e) { /* no storage */ }
  let probing = !(known && known[0] && today() - known[1] < 31), n = 0, t0 = 0, top = cap = probing ? .75 : known[0]; const p0 = paint;
  const keep = () => { try { localStorage.setItem('om2-hiz', JSON.stringify([cap, today()])); } catch (e) { /* no storage */ } };
  paint = function () { p0(); if (!probing) return; if (!Loop.on || typeof screenNow === 'undefined' || screenNow !== 'ana') { n = 0; return; }
    const t = performance.now(); if (!n++) { t0 = t; return; } if (n < 80) return; const each = (t - t0) / (n - 1); n = 0;
    if (cap < top) { probing = false; keep(); } else if (each < 18.5 && cap < 1.5) { cap = top = cap < 1 ? 1 : 1.5; fit(); } else { probing = false; keep(); } }; }
