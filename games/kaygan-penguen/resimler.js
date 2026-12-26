'use strict';
/* Pictures of Kaygan Penguen. Everything comes from resim/. A hat whose picture isn't there yet simply isn't in the shop:
   sapka-boynuz, sapka-pervane, sapka-disko, sapka-tac are still to come. Put the file in resim/ and add its name to READY. */
const READY = ['a-buz', 'hedef', 'kardan-adam', 'penguen-turuncu', 'penguen-mavi', 'fok-duz', 'balik-bomba', 'sapka-hasir', 'sapka-simit', 'sapka-koni', 'sapka-leke', 'sapka-fes', 'sapka-ordek', 'sapka-peruk'];

/* ---------- penguins: 32 square pictures in rows of 8. Picture 0 looks right, each next one is turned a bit clockwise ----------
   PS = size of the square on the ice, PG = the spot in it that stands on the ground, PBOX = the part that is never empty: only that is kept, which is quicker to paint */
const PS = 126, PG = [63, 78.4], PBOX = [2, -5, 122, 120], FRAMES = 32;
function turner(name, gold) {
  let pics = {}, no = -1; const [bx, by, bw, bh] = PBOX, glow = /mavi/.test(name) ? '#2ff0ff' : '#ff8a1f'; // a rim of light in the team colour
  return (a, hat = 'yok') => {
    if (no !== sizeNo) { pics = {}; no = sizeNo; } const n = ((Math.round(a / TAU * FRAMES) % FRAMES) + FRAMES) % FRAMES;
    return (pics[n + hat] ||= stamp(bw, bh, (c) => {
      const i = IMG[name]; if (!has(name)) return; const h = i.width / 8, t = n / FRAMES * TAU; c.translate(-bx, -by); if (gold) c.drawImage(i, (n % 8) * h, ((n / 8) | 0) * h, h, h, 0, 0, PS, PS);
      if (gold) { const tint = (how, col) => { c.globalCompositeOperation = how; c.fillStyle = col; c.fillRect(0, 0, PS, PS); }; tint('color', '#ffb818'); tint('screen', '#7a4c00'); tint('soft-light', '#fff0a0'); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, (n % 8) * h, ((n / 8) | 0) * h, h, h, 0, 0, PS, PS); c.globalCompositeOperation = 'source-over'; const k = document.createElement('canvas'); k.width = c.canvas.width; k.height = c.canvas.height; k.getContext('2d').drawImage(c.canvas, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.shadowColor = glow; c.shadowBlur = 4 * scale; c.drawImage(k, 0, 0); c.drawImage(k, 0, 0); c.restore(); }
      else { c.shadowColor = glow; c.shadowBlur = 4 * scale; for (let q = 3; q--;) c.drawImage(i, (n % 8) * h, ((n / 8) | 0) * h, h, h, 0, 0, PS, PS); c.shadowBlur = 0; c.shadowColor = 'transparent'; }
      if (hat !== 'yok') { const [w, up, lean] = HATFIT[hat], p = hatPic[hat](), k = w / 60; c.translate(PG[0] + Math.cos(t) * 28, PG[1] - 30 + Math.sin(t) * 20 - up); c.rotate(Math.cos(t) * lean); c.drawImage(p, -30 * k, -60 * k, 60 * k, 60 * k); }
    }));
  };
}
const PENG = ['penguen-turuncu', 'penguen-mavi'].map((n) => turner(n)), GOLD = ['penguen-turuncu', 'penguen-mavi'].map((n) => turner(n, 1));
/* the seal only ever crosses straight up or down */
const sealPic = [0, 1].map((up) => cache(() => stamp(170, 190, (c) => { const i = IMG['fok-duz']; if (!has('fok-duz')) return; const h = 160 * i.height / i.width; c.translate(85, 95); if (up) c.rotate(PI); c.drawImage(i, -80, -h / 2, 160, h); })));

/* ---------- things on the ice ---------- */
const PLATE = 82, platePic = pic('hedef', PLATE * 2, PLATE * 2), bombPic = pic('balik-bomba', 84, 64), snowPic = pic('kardan-adam', 74, 96, null, 1);

/* ---------- hats. HATFIT = width, how far up, how much it leans when the penguin looks sideways ---------- */
const HATS = { yok: ['Bere', 0], hasir: ['Hasır', 30], simit: ['Simit', 50], koni: ['Külah', 70], fes: ['Fes', 90], leke: ['Dondurma', 110], boynuz: ['Boynuz', 130], ordek: ['Ördek', 150], pervane: ['Pervane', 170], peruk: ['Peruk', 190], disko: ['Disko', 220], tac: ['Taç', 250] };
const HATFIT = { hasir: [66, -16, .22], simit: [46, -12, .2], koni: [44, -8, .25], fes: [44, -8, .25], leke: [54, -14, .2], boynuz: [58, -8, .2], ordek: [42, -6, .15], pervane: [52, -8, .2], peruk: [58, -22, .15], disko: [44, -8, 0], tac: [46, -8, .2] };
const hatPic = Object.fromEntries(Object.keys(HATS).map((k) => [k, pic('sapka-' + k, 60, 60, null, 1)]));
const hatIcon = (k) => iconOf(k === 'yok' ? PENG[0](PI / 2) : hatPic[k]());

/* shadow with a coloured disc, tells the teams apart; the bright one is for penguins on the fish */
const disc = [0, 1].map((t) => [.55, .95].map((o) => cache(() => stamp(56, 46, (c) => { c.fillStyle = 'rgba(10,42,64,.3)'; c.beginPath(); c.ellipse(29, 25, 24, 18.5, 0, 0, TAU); c.fill(); c.globalAlpha = o; c.fillStyle = t ? '#19c4d8' : '#ff7a1f'; c.beginPath(); c.ellipse(26, 21, 23, 18, 0, 0, TAU); c.fill(); }))));
/* the plate as it lies on the ice, for rounds in which it does not turn */
const flatPlate = cache(() => stamp(PLATE * 2 + 12, (PLATE * 2 + 12) * .8, (c) => { c.scale(1, .8); c.fillStyle = 'rgba(20,50,70,.4)'; c.beginPath(); c.arc(PLATE + 6, PLATE + 10, PLATE + 2, 0, TAU); c.fill(); c.drawImage(platePic(), 6, 0, PLATE * 2, PLATE * 2); }));
/* water closing round a swimmer */
const ripple = cache(() => stamp(96, 30, (c) => { for (const [r, o] of [[46, .35], [36, .6]]) { c.strokeStyle = `rgba(217,244,255,${o})`; c.lineWidth = 3.5; c.beginPath(); c.ellipse(48, 15, r, r * .28, 0, 0, TAU); c.stroke(); } c.fillStyle = 'rgba(38,110,145,.85)'; c.beginPath(); c.ellipse(48, 17, 33, 8, 0, 0, PI); c.fill(); }));
/* the ring round the plate, in the colour of the team that is ahead */
const leadRing = [0, 1].map((t) => cache(() => stamp(PLATE * 2 + 30, (PLATE * 2 + 30) * .8, (c) => { c.scale(1, .8); c.strokeStyle = t ? '#19c4d8' : '#ff7a1f'; c.lineWidth = 11; c.beginPath(); c.arc(PLATE + 15, PLATE + 15, PLATE + 7, 0, TAU); c.stroke(); })));
