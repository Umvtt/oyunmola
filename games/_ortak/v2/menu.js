/* Menus shared by the people games: tournament, winning streak, two players, team choice, locker, results.
   Players, shirts and coins are shared by all games. Everything is saved only in this browser. */
const KITS = { turuncu: ['Turuncu', 0], turkuaz: ['Turkuaz', 0], mavi: ['Mavi', 40], kirmizi: ['Kırmızı', 40], yesil: ['Yeşil', 60], pembe: ['Pembe', 60], mor: ['Mor', 90], siyah: ['Siyah', 120], altin: ['Altın', 250] };
/* shirts of one group look alike, so they never meet in a match */
const HUE = { turuncu: 'sicak', kirmizi: 'sicak', altin: 'sicak', turkuaz: 'mavi', mavi: 'mavi', yesil: 'yesil', pembe: 'mor', mor: 'mor', siyah: 'siyah' };
const Common = Save('ortak', { open: ['samet', 'kaan', 'cem', 'elif'], me: ['samet', 'kaan'], kit: 'turuncu', kits: ['turuncu', 'turkuaz'], coin: 0, snd: true });
let UI, Mine, Def, screenNow = '', series = [0, 0];
const headIcon = (kim, px, dark) => { const s = KISI[kim], k = px / Math.max(s.w, s.h); return `<i class="yuz${dark ? ' kara' : ''}" style="width:${s.w * k}px;height:${s.h * k}px"><img src="resim/o-${kim}.webp" alt="" style="transform:scale(${k / 2})"></i>`; };
const stars = (n) => `<span class="yildiz">${[1, 2, 3].map((i) => `<b${i <= n ? ' class="var"' : ''}>★</b>`).join('')}</span>`;
const coinTag = (n) => `<span class="para"><i></i>${n}</span>`;
function Menu(def) {
  Def = def; document.title = def.title; Mine = Save(def.id, { stars: {}, best: 0, wins: 0, stat: {}, ball: def.balls ? Object.keys(def.balls)[0] : '', balls: def.balls ? [Object.keys(def.balls)[0]] : [], day: 0, dayN: 0, dayOk: 0 });
  document.body.insertAdjacentHTML('beforeend', '<div id="ui"></div><div id="ust"><button data-a="ses" aria-label="Ses"></button><button data-a="dur" aria-label="Duraklat">II</button></div>');
  UI = $('#ui'); UI.onclick = $('#ust').onclick = (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; Snd.wake(); Snd.click(); const [a, ...r] = b.dataset.a.split(':'); (Act[a] || Def.act[a])(...r); };
  Snd.on = Common.snd; soundLabel(); if (Mine.day !== today()) { Mine.day = today(); Mine.dayN = 0; Mine.dayOk = 0; }
  onPause = (force) => { if (screenNow === 'oyun') show('dur'); else if (screenNow === 'dur' && !force) Act.devam(); else if (!force && screenNow && screenNow !== 'ana' && screenNow !== 'sonuc') Act.ana(); };
  Def.idle(); Act.ana();
}
const soundLabel = () => { $('#ust [data-a=ses]').textContent = Snd.on ? 'Ses açık' : 'Ses kapalı'; };
const dayTask = () => Def.daily[today() % Def.daily.length];
/* a game calls this when something worth counting happens */
function count(what, n = 1) {
  if (screenNow !== 'oyun') return; Mine.stat[what] = (Mine.stat[what] || 0) + n; const t = dayTask();
  if (t[0] === what && !Mine.dayOk && (Mine.dayN += n) >= t[1]) { Mine.dayOk = 1; Common.coin += 60; Common.write(); word('GÜNÜN GÖREVİ TAMAM! +60', W / 2, 120, 26, '#ffd23e', 110); Snd.coin(); }
}
let next = null;
const Act = {
  ses() { Snd.on = !Snd.on; Common.snd = Snd.on; Common.write(); Snd.set(Snd.on); soundLabel(); cv.focus(); },
  dur() { if (screenNow === 'oyun') show('dur'); else if (screenNow === 'dur') Act.devam(); },
  devam() { screenNow = 'oyun'; UI.innerHTML = ''; document.body.className = 'oyunda'; play(); cv.focus(); },
  ana() { if (screenNow === 'oyun' || screenNow === 'dur' || screenNow === 'sonuc') Def.idle(); show('ana'); if (!Loop.on) play(); },
  turnuva() { show('turnuva'); }, dolap() { show('dolap'); },
  rakip(i) { next = { mode: 'turnuva', i: +i }; show('kadro'); },
  seri() { next = { mode: 'seri', n: 0 }; show('kadro'); },
  iki() { next = { mode: 'iki' }; series = [0, 0]; show('kadro'); },
  sec(slot) { Act.slot = +slot; show('kadro'); },
  kisi(k) { const t = next.mode === 'iki' ? pickTwo() : Common.me; t[Act.slot || 0] = k; Common.write(); Act.slot = ((Act.slot || 0) + 1) % (next.mode === 'iki' ? Def.team * 2 : Def.team); show('kadro'); },
  basla() { startMatch(); },
  tekrar() { if (next.mode === 'seri' && !next.won) next.n = 0; startMatch(); },
  sonraki() { if (next.mode === 'turnuva') { next.i++; show('kadro'); } else startMatch(); },
  kit(k) { buy('kits', 'kit', k, KITS[k][1], Common); }, top(k) { buy('balls', 'ball', k, Def.balls[k][1], Mine); }
};
function buy(list, now, k, price, box) { if (!box[list].includes(k)) { if (Common.coin < price) return Snd.sad(); Common.coin -= price; box[list].push(k); Snd.coin(); } box[now] = k; Common.write(); Mine.write(); show('dolap'); }
let two = null; const pickTwo = () => two || (two = [Common.me[0], Common.me[1], 'cem', 'elif'].slice(0, Def.team * 2));
const beaten = (i) => !!Mine.stars[i], reachable = (i) => i === 0 || beaten(i - 1);
/* the rival's helper is never one of your own players */
const fresh = (list, n = Def.team) => list.slice(0, n).map((k, i) => (i && Common.me.includes(k) ? Object.keys(KISI).find((q) => !Common.me.includes(q) && !list.includes(q)) : k));
function startMatch() {
  const n = Def.team, m = { mode: next.mode, humans: 1, level: .5, place: null, rule: null }; const against = (k) => (HUE[k] === HUE[Common.kit] ? Object.keys(KITS).find((q) => HUE[q] === (HUE[k] === 'mavi' ? 'sicak' : 'mavi')) : k);
  if (next.mode === 'iki') { const t = pickTwo(); m.humans = 2; m.teams = [{ kim: t.slice(0, n), kit: 'turuncu', ad: 'Turuncu' }, { kim: t.slice(n), kit: 'turkuaz', ad: 'Turkuaz' }]; }
  else if (next.mode === 'turnuva') { const r = Def.rivals[next.i]; m.level = r.level; m.place = r.place; m.rule = r.rule; m.teams = [{ kim: Common.me.slice(0, n), kit: Common.kit, ad: 'Sen' }, { kim: fresh(r.kim), kit: against(r.kit), ad: KISI[r.kim[0]].ad }]; }
  else { const pool = Object.keys(KISI).filter((k) => !Common.me.includes(k)), a = pick(pool), b = pick(pool.filter((k) => k !== a)), kit = pick(Object.keys(KITS).filter((k) => HUE[k] !== HUE[Common.kit])); m.level = Math.min(1, .15 + next.n * .11); m.teams = [{ kim: Common.me.slice(0, n), kit: Common.kit, ad: 'Sen' }, { kim: [a, b].slice(0, n), kit, ad: KISI[a].ad }]; }
  screenNow = 'oyun'; UI.innerHTML = ''; document.body.className = 'oyunda'; humans = m.humans; load(m.teams.flatMap((t) => [...t.kim.map((k) => 'o-' + k), 'f-' + t.kit])).then(() => { Def.start(m); play(); cv.focus(); });
}
/* a game calls this at the end of a match: score of both sides and coins earned on the way */
function matchOver(sc, coins) {
  const won = sc[0] > sc[1], r = { sc, won, coins, st: 0, fresh: '', best: false };
  if (next.mode === 'iki') series[won ? 0 : 1]++;
  else {
    if (won) { Mine.wins++; r.coins += 10; }
    if (next.mode === 'turnuva' && won) { const gap = sc[0] - sc[1]; r.st = 1 + (gap >= 2 ? 1 : 0) + (gap >= 4 ? 1 : 0); if (!Mine.stars[next.i]) { r.coins += 20; const k = Def.rivals[next.i].kim[0]; if (!Common.open.includes(k)) { Common.open.push(k); r.fresh = k; } } Mine.stars[next.i] = Math.max(Mine.stars[next.i] || 0, r.st); }
    if (next.mode === 'seri') { next.won = won; if (won) { next.n++; r.coins += next.n * 3; if (next.n > Mine.best) { Mine.best = next.n; r.best = true; } } r.n = next.n; }
    Common.coin += r.coins;
  }
  Common.write(); Mine.write(); show('sonuc', r); if (next.mode === 'iki' || won) Snd.fanfare(); else Snd.sad();
}
const V = {
  ana() {
    const t = dayTask(), done = Def.rivals.filter((_, i) => beaten(i)).length;
    return `<div class="ana"><h1>${Def.logo}</h1><div class="iri"><button data-a="turnuva"><b>Turnuva</b><small>${done} / ${Def.rivals.length} rakip yenildi</small></button><button data-a="iki"><b>2 Kişi</b><small>Aynı klavyede kapışın</small></button><button data-a="seri"><b>Seri</b><small>En iyi: ${Mine.best} galibiyet</small></button></div>
    <div class="alt"><button data-a="dolap">Dolap</button>${coinTag(Common.coin)}<span class="gorev${Mine.dayOk ? ' ok' : ''}">Günün görevi: ${t[2]} <b>${Mine.dayOk ? 'Tamam' : `${Mine.dayN}/${t[1]}`}</b></span></div><p class="tus">${Def.keys}</p></div>`;
  },
  turnuva() { return `<div class="kutu"><h2>Turnuva</h2><div class="rakipler">${Def.rivals.map((r, i) => { const ok = reachable(i); return `<button data-a="rakip:${i}" ${ok ? '' : 'disabled'} class="${beaten(i) ? 'yendi' : ok ? 'sira' : ''}">${headIcon(r.kim[0], 64, !ok)}<b>${ok ? KISI[r.kim[0]].ad : '?'}</b>${beaten(i) ? stars(Mine.stars[i]) : `<small>${ok ? r.note : 'Kilitli'}</small>`}</button>`; }).join('')}</div><div class="alt"><button data-a="ana" class="sade">Geri</button></div></div>`; },
  kadro() {
    const pair = next.mode === 'iki', t = pair ? pickTwo() : Common.me, n = Def.team, slot = Act.slot || 0, S = (i) => `<button data-a="sec:${i}" class="yer${i === slot ? ' secili' : ''}">${headIcon(t[i], 74)}<b>${KISI[t[i]].ad}</b></button>`;
    const bars = (k) => { const s = KISI[k]; return [['Zıplama', s.zip], ['Hız', s.hiz], ['Güç', s.guc]].map(([a, v]) => `<span>${a}<i><u style="width:${v * 20}%"></u></i></span>`).join(''); }, r = next.mode === 'turnuva' && Def.rivals[next.i];
    return `<div class="kutu"><h2>${pair ? 'Takımları seç' : 'Takımını seç'}</h2><div class="takimlar"><div class="t0">${[...Array(n).keys()].map(S).join('')}</div><em>VS</em><div class="t1">${pair ? [...Array(n).keys()].map((i) => S(i + n)).join('') : r ? fresh(r.kim).map((k) => `<span class="yer">${headIcon(k, 74)}<b>${KISI[k].ad}</b></span>`).join('') : '<span class="yer soru">?</span>'.repeat(n)}</div></div>
    <div class="ozellik">${bars(t[slot])}</div><div class="kisiler">${Object.keys(KISI).map((k) => { const ok = Common.open.includes(k); return `<button data-a="kisi:${k}" ${ok ? '' : 'disabled'} class="${t.includes(k) ? 'secili' : ''}" aria-label="${ok ? KISI[k].ad : 'Kilitli'}">${headIcon(k, 46, !ok)}</button>`; }).join('')}</div><div class="alt"><button data-a="${next.mode === 'turnuva' ? 'turnuva' : 'ana'}" class="sade">Geri</button><button data-a="basla" class="git">Başla</button></div></div>`;
  },
  dolap() {
    const row = (o, list, now, act, pic) => Object.keys(o).map((k) => { const have = list.includes(k); return `<button data-a="${act}:${k}" class="${now === k ? 'secili' : ''}">${pic(k)}<b>${o[k][0]}</b>${have ? '<small>' + (now === k ? 'Takılı' : 'Seç') + '</small>' : coinTag(o[k][1])}</button>`; }).join(''), s = Mine.stat;
    return `<div class="kutu"><h2>Dolap ${coinTag(Common.coin)}</h2><h3>Formalar</h3><div class="esya">${row(KITS, Common.kits, Common.kit, 'kit', (k) => `<i class="forma"><img src="resim/f-${k}.webp" alt=""></i>`)}</div>${Def.balls ? `<h3>Toplar</h3><div class="esya">${row(Def.balls, Mine.balls, Mine.ball, 'top', (k) => `<i class="top" style="background-position:${-Def.ballX(k) / 2}px 0"></i>`)}</div>` : ''}<h3>Rekorlar</h3><div class="rekor"><span>Galibiyet<b>${Mine.wins}</b></span><span>En iyi seri<b>${Mine.best}</b></span>${Def.stats.map(([k, n]) => `<span>${n}<b>${s[k] || 0}</b></span>`).join('')}</div><div class="alt"><button data-a="ana" class="sade">Geri</button></div></div>`;
  },
  dur() { return `<div class="kutu kucuk"><h2>Mola</h2><div class="alt dik"><button data-a="devam" class="git">Devam</button><button data-a="basla">Baştan başla</button><button data-a="ana" class="sade">Menü</button></div><p class="tus">${Def.keys}</p></div>`; },
  sonuc(r) {
    const pair = next.mode === 'iki', t = pair ? pickTwo() : Common.me, n = Def.team, w = pair ? (r.won ? 0 : 1) : 0, last = next.mode === 'turnuva' && next.i === Def.rivals.length - 1, title = pair ? (r.won ? 'Turuncu kazandı!' : 'Turkuaz kazandı!') : last && r.won ? 'Şampiyon sensin!' : r.won ? 'Kazandın!' : 'Kaybettin';
    return `<div class="kutu kucuk sonuc ${r.won || pair ? 'iyi' : ''}"><div class="kahraman">${t.slice(w * n, w * n + n).map((k) => headIcon(k, 96)).join('')}</div><h2>${title}</h2><p class="skor">${r.sc[0]} - ${r.sc[1]}</p>${r.st ? stars(r.st) : ''}${r.fresh ? `<div class="yeni">${headIcon(r.fresh, 64)}<span>Yeni oyuncu açıldı:<b>${KISI[r.fresh].ad}</b></span></div>` : ''}${pair ? `<p>Bugünkü durum: Turuncu ${series[0]} - ${series[1]} Turkuaz</p>` : `<p>${next.mode === 'seri' ? `Seri: ${r.n} galibiyet${r.best ? ' <b>Yeni rekor!</b>' : ''} ` : ''}${coinTag('+' + r.coins)}</p>`}
    <div class="alt">${!pair && r.won && !last ? '<button data-a="sonraki" class="git">Sıradaki rakip</button>' : ''}<button data-a="tekrar" class="${pair || !r.won ? 'git' : ''}">${pair ? 'Rövanş' : 'Tekrar'}</button><button data-a="ana" class="sade">Menü</button></div></div>`;
  }
};
function show(name, arg) { if (name === 'dur' || name === 'sonuc') stop(); screenNow = name; if (name !== 'dur' && name !== 'sonuc' && name !== 'ana' && Loop.on) stop(); document.body.className = 'e-' + name; UI.innerHTML = V[name](arg); const b = UI.querySelector('.git') || UI.querySelector('.iri button') || UI.querySelector('.sira'); if (b) b.focus({ preventScroll: true }); }
