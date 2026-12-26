'use strict';
/* Everything that is painted once and reused. The pictures come from resim/. An extra whose picture isn't there yet isn't in the game:
   kuvet (bathtub round), cay-ocagi (tea stall after the finish), tepsi-tava, tepsi-pizza, tepsi-karpuz, tepsi-simit, kartopu, bitis. Put the file in resim/ and add its name to PICS in oyun.js. */
/* trays: name, price, width, height, how much higher the kid sits */
const TRAYS = {
  kirmizi: ['Kırmızı', 0], mavi: ['Mavi', 30], yesil: ['Yeşil', 30], bakir: ['Bakır sini', 50], terlik: ['Baba terliği', 80, 108, 48, 3], tava: ['Tava', 100], pizza: ['Pizza', 110, 104, 40], karpuz: ['Karpuz', 120, 104, 48, 4],
  osuruk: ['Osuruk yastığı', 130, 104, 58, 11], simit: ['Simit', 140, 104, 48, 4], balik: ['Balık', 170, 122, 82, 15], altin: ['Altın', 250]
};
const trayPic = {}; for (const k in TRAYS) trayPic[k] = pic('tepsi-' + k, TRAYS[k][2] || 106, TRAYS[k][3] || 35, null, 1);
const tubPic = pic('kuvet', 132, 70, null, 1), sheepPic = pic('koyun', 100, 84, null, 1), snowmanPic = pic('kardan-adam', 80, 112, null, 1), yetiPic = pic('yeti', 170, 180, null, 1), treePic = pic('cam-agaci', 90, 130, null, 1), teaPic = pic('cay', 48, 44), trampPic = pic('trambolin', 130, 58, null, 1), stallPic = pic('cay-ocagi', 220, 190, null, 1), rocketPic = pic('roket', 72, 42);
const manHeadPic = cache(() => stamp(56, 60, (c) => { if (has('kardan-adam')) c.drawImage(IMG['kardan-adam'], 62, 0, 134, 144, 0, 0, 56, 60); }));
const teaGlow = cache(() => stamp(76, 76, (c) => { const g = c.createRadialGradient(38, 38, 4, 38, 38, 38); g.addColorStop(0, 'rgba(255,190,80,.75)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 76, 76); }));
const ballPic = cache(() => stamp(100, 100, (c) => { if (has('kartopu')) return c.drawImage(IMG.kartopu, 0, 0, 100, 100); gBall(c, 50, 50, 49, '#f0f5ff'); c.strokeStyle = 'rgba(110,130,180,.4)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(50, 50, 32, .4, 3.4); c.stroke(); c.beginPath(); c.arc(54, 50, 17, 2.6, 6); c.stroke(); }));
const lampPic = cache(() => stamp(330, 170, (c) => { const g = c.createRadialGradient(10, 85, 10, 10, 85, 320); g.addColorStop(0, 'rgba(255,225,150,.7)'); g.addColorStop(.5, 'rgba(255,200,110,.3)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 78); c.lineTo(330, 0); c.lineTo(330, 170); c.lineTo(0, 92); c.fill(); }));
const puffAt = (c, x, y, r, a = 0, k = 1) => { const i = IMG.kopuk; if (!has('kopuk')) return; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = k; c.drawImage(i, -r, -r, r * 2, r * 2); c.restore(); };
const lavPic = cache(() => stamp(340, 560, (c) => { c.fillStyle = '#e4ebfa'; c.beginPath(); c.moveTo(0, 50); c.lineTo(150, 60); c.quadraticCurveTo(250, 260, 215, 560); c.lineTo(0, 560); c.fill(); for (let i = 0; i < 34; i++) puffAt(c, 70 + ((i * 53) % 90) + (i % 34) * 1.4, 40 + ((i * 97) % 520), 62 + (i * 31) % 26, i * 1.7); for (let i = 0; i < 24; i++) { const y = 50 + ((i * 67) % 500); puffAt(c, 200 + y * .1 + Math.sin(i * 2.1) * 40, y, 44 + ((i * 31) % 30), i * 2.3); } }));
const heapPic = cache(() => stamp(100, 42, (c) => { for (const [x, y, r] of [[18, 34, 19], [82, 34, 19], [36, 26, 23], [66, 26, 23], [50, 30, 24]]) puffAt(c, x, y, r, x); c.clearRect(0, 41, 100, 2); }));
