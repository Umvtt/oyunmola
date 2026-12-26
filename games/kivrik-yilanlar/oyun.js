// Four snakes leave trails. Do not touch any trail. Points for every snake that crashes before you.
let sn, sc, tc, segs, map, wait, cnt; const GOAL = 12, S = 3, MW = W / S, MH = H / S;
const seg = (c, s) => { c.strokeStyle = COL[s[0]]; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(s[1], s[2]); c.lineTo(s[3], s[4]); c.stroke(); };
function round() { map = new Uint16Array(MW * MH); segs = []; bgDirty = true; wait = 0; cnt = 60; sn = [0, 1, 2, 3].map(i => { const a = rnd(0, TAU); return { i, x: [230, W - 230, W / 2, W / 2][i] + rnd(-60, 60), y: [H / 2, H / 2, 150, H - 130][i] + rnd(-40, 40), a, dead: 0, gap: rnd(80, 200), tail: [] }; }); }
const busy = (x, y, n) => { if (x < 12 || y < 12 || x > W - 12 || y > H - 12) return true; const m = map[(y / S | 0) * MW + (x / S | 0)]; return m && !(m >> 13 === n + 1 && ((tick & 8191) - (m & 8191) + 8192) % 8192 < 14); };
Game({
  title: 'Kıvrık Yılanlar', pads: ['l', 'r'], help: '<div>Turuncu: <b>A</b> <b>D</b></div><div>Mavi: <b>←</b> <b>→</b></div><div>İzlere çarpma, son kalan ol!</div>',
  reset() { sc = [0, 0, 0, 0]; round(); },
  think(s) { const see = d => { let k = 0; const a = s.a + d; for (; k < 130; k += 5) if (busy(s.x + Math.cos(a) * (k + 6), s.y + Math.sin(a) * (k + 6), s.i)) break; return k; }; const f = see(0), l = Math.max(see(-.5), see(-1.1) * .9), r = Math.max(see(.5), see(1.1) * .9); if (f > 100) return (tick + s.i * 40) % 160 < 14 ? (s.i % 2 ? 1 : -1) : 0; return l > r ? -1 : 1; },
  bot(p, i) { const s = sn[p]; if (s && !s.dead) { const t = G.think(s); if (t < 0) i.l = 1; if (t > 0) i.r = 1; } },
  step() {
    if (cnt > 0) { cnt--; return; }
    tc = null; for (const s of sn) { if (s.dead) continue; const t = s.i < 2 ? P[s.i].r - P[s.i].l : G.think(s); s.a += t * .056; const ox = s.x, oy = s.y; s.x += Math.cos(s.a) * 2.5; s.y += Math.sin(s.a) * 2.5; const hole = --s.gap < 0; if (s.gap < -13) s.gap = rnd(110, 220);
      let hit = false; for (const d of [-.7, 0, .7]) if (busy(s.x + Math.cos(s.a + d) * 6, s.y + Math.sin(s.a + d) * 6, s.i)) hit = true;
      if (!hole) { segs.push([s.i, ox, oy, s.x, s.y]); tc = tc || onBg(); seg(tc, segs[segs.length - 1]); const v = (s.i + 1) << 13 | (tick & 8191); for (let y = -3; y <= 3; y += 3) for (let x = -3; x <= 3; x += 3) { const q = ((s.y + y) / S | 0) * MW + ((s.x + x) / S | 0); if (q >= 0 && q < map.length) map[q] = v; } }
      if (hit) { s.dead = 1; Snd.boom(); shake = 7; burst(s.x, s.y, 24, [COL[s.i], '#fff'], 6, .05); for (const o of sn) if (!o.dead) sc[o.i]++; } }
    if (!wait && sn.filter(s => !s.dead).length < 2) { wait = 75; const w = sc.indexOf(Math.max(...sc)), l = sn.find(s => !s.dead); if (l) toast(NAMES[l.i] + '!'); Snd.score(); if (sc[w] >= GOAL) finish(mode === 1 ? (w ? 'Kaybettin' : 'Kazandın!') : NAMES[w] + ' kazandı!', sc.join(' - ')); }
    if (wait && --wait === 0 && !overT) round();
  },
  background(c) { c.fillStyle = '#2a1a3d'; c.fillRect(0, 0, W, H); c.fillStyle = '#33214a'; for (let y = 0; y < 14; y++) for (let x = y % 2; x < 24; x += 2) c.fillRect(x * 40, y * 40, 40, 40); c.strokeStyle = '#ffd23e'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12); for (const s of segs) seg(c, s); },
  draw(c) { for (const s of sn) { if (!s.dead) { circ(c, s.x, s.y, 9, COL[s.i], DARK, 3); for (const d of [-.6, .6]) { const x = s.x + Math.cos(s.a + d) * 6, y = s.y + Math.sin(s.a + d) * 6; circ(c, x, y, 3.6, '#fff'); circ(c, x + Math.cos(s.a), y + Math.sin(s.a), 1.8, DARK); } if (cnt > 0) { const x = s.x + Math.cos(s.a) * 34, y = s.y + Math.sin(s.a) * 34; limb(c, [s.x + Math.cos(s.a) * 16, s.y + Math.sin(s.a) * 16, x, y], 5, '#fff'); } } } for (let i = 0; i < 4; i++) { box(c, W / 2 - 142 + i * 72, 16, 64, 34, 10, COL[i], DARK, 4); txt(c, sc[i], W / 2 - 110 + i * 72, 34, 23); } }
});
