/* Wobbly one-button sports person, shared by basketball, football and volleyball. */
const SHIRTS = ['govde-turuncu', 'govde-mavi'];
class Man {
  constructor(x, team, o = {}) { Object.assign(this, { x, y: 0, a: rnd(-.2, .2), va: 0, vx: 0, vy: 0, team, dir: team ? -1 : 1, arm: .2, leg: 0, ground: false, ph: rnd(0, TAU), h: 74, headR: 19, armL: 40, bias: 0, mood: 0, home: x }, o); }
  at(u, side = 0) { const s = Math.sin(this.a), k = Math.cos(this.a); return [this.x + s * u + k * side, this.y - k * u + s * side]; }
  hand() { const [sx, sy] = this.at(this.h * .74), t = this.arm * this.dir, a = this.a; const lx = Math.sin(t) * this.armL, ly = Math.cos(t) * this.armL; return [sx + lx * Math.cos(a) - ly * Math.sin(a), sy + lx * Math.sin(a) + ly * Math.cos(a)]; }
  headPos() { return this.at(this.h + this.headR * .7); }
  foot() { const [hx, hy] = this.at(this.h * .36), t = this.leg * this.dir; const L = this.h * .4; return [hx + Math.sin(t - this.a) * L, hy + Math.cos(t - this.a) * L]; }
  step(inp, w) {
    const lean = Math.sin(tick * .045 + this.ph) * .3 + this.bias * .24;
    if (this.ground) {
      this.va += (lean - this.a) * .035; this.va *= .86; this.vx *= w.ice ? .992 : .82;
      if (inp.hit.b) { const J = w.jump || 10.6; this.vx += Math.sin(this.a) * J * 1.15; this.vy = -Math.cos(this.a) * J; this.va += this.a * .03 + rnd(-.012, .012); this.ground = false; this.y -= 2; Snd.jump(); }
    } else { this.vy += w.g; this.va += -this.a * .003; this.va *= .985; }
    this.x += this.vx; this.y += this.vy; this.a += this.va;
    if (this.y >= w.floor) { if (!this.ground && this.vy > 6) { burst(this.x, w.floor, 5, '#fff8', 2, .05, 5, 18); } this.y = w.floor; this.vy = 0; this.ground = true; if (Math.abs(this.a) > 1.3) this.va *= .5; }
    this.a = clamp(this.a, -1.5, 1.5);
    const lo = w.lo ? w.lo[this.team] : 30, hi = w.hi ? w.hi[this.team] : W - 30; if (this.x < lo) { this.x = lo; this.vx = Math.abs(this.vx) * .5; } if (this.x > hi) { this.x = hi; this.vx = -Math.abs(this.vx) * .5; }
    this.arm = inp.b ? Math.min(3.05, this.arm + .13) : Math.max(.25, this.arm - .2);
    this.leg = inp.b ? Math.min(1.75, this.leg + .3) : Math.max(0, this.leg - .12);
  }
  draw(c, kick) {
    const col = COL[this.team], s = this.at.bind(this), sh = s(this.h * .74), hip = s(this.h * .36), run = this.ground ? Math.sin(tick * .09 + this.ph) * 5 : 9;
    const f1 = kick ? this.foot() : s(0, 7 + run * .3), f2 = s(this.ground ? 0 : 6, -8 - run * .3), hd = this.headPos(), ha = this.hand();
    if ((this.fl || 0) < H) { c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(this.x, (this.fl || World.floor) + 3, 26, 6, 0, 0, TAU); c.fill(); }
    const bh = [sh[0] - this.dir * 16 + this.va * 60, sh[1] + 26]; limb(c, [sh[0], sh[1], bh[0], bh[1]], 8, '#ffbd86');
    limb(c, [hip[0], hip[1], f2[0], f2[1]], 10, '#3b2b52'); limb(c, [hip[0], hip[1], f1[0], f1[1]], 10, '#4a3766');
    circ(c, f1[0] + this.dir * 3, f1[1] - 2, 7, '#fff', DARK, 3); circ(c, f2[0] + this.dir * 3, f2[1] - 2, 7, '#fff', DARK, 3);
    if (!pic(c, SHIRTS[this.team], (hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2, (this.h * .38 + 28) / 2, this.a, this.dir)) limb(c, [hip[0], hip[1], sh[0], sh[1]], 22, col); limb(c, [sh[0], sh[1], ha[0], ha[1]], 9, '#ffd2a1'); circ(c, ha[0], ha[1], 7, '#ffd2a1', DARK, 3);
    head(c, hd[0], hd[1], this.headR, this.a, this.dir, col, this.mood);
  }
}
let World = { g: .42, floor: 470 };
const separate = m => { for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const d = m[j].x - m[i].x; if (Math.abs(d) < 34 && Math.abs(m[i].y - m[j].y) < 70) { const p = (34 - Math.abs(d)) * .12 * (d < 0 ? -1 : 1); m[i].x -= p; m[j].x += p; } } };
/* ball against a man: head circle + body capsule. Returns true on touch */
function ballMan(b, m, e = .75) {
  const h = m.headPos(), t = m.at(m.h * .7), q = m.at(m.h * .1); let nx = b.x - h[0], ny = b.y - h[1], d = hyp(nx, ny), R = b.r + m.headR;
  if (d >= R) { const ex = t[0] - q[0], ey = t[1] - q[1], u = clamp(((b.x - q[0]) * ex + (b.y - q[1]) * ey) / (ex * ex + ey * ey), 0, 1); nx = b.x - q[0] - ex * u; ny = b.y - q[1] - ey * u; d = hyp(nx, ny); R = b.r + 12; if (d >= R) return false; }
  d = d || 1; nx /= d; ny /= d; b.x += nx * (R - d); b.y += ny * (R - d); const v = (b.vx - m.vx) * nx + (b.vy - m.vy) * ny; if (v < 0) { b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; b.spin = (b.vx - m.vx) * .03; if (v < -2) Snd.bounce(-v / 9); } return true;
}
function clouds(c, col, list) { c.fillStyle = col; for (const [x, y, s] of list) { c.beginPath(); c.arc(x, y, 22 * s, 0, TAU); c.arc(x + 24 * s, y - 10 * s, 28 * s, 0, TAU); c.arc(x + 54 * s, y, 22 * s, 0, TAU); c.rect(x, y, 54 * s, 22 * s); c.fill(); } }
function crowd(c, y, n, cols) { for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const x = (i + (r % 2) * .5) * W / n + 8, yy = y + r * 24 + Math.sin(i * 7.3 + r) * 4; c.fillStyle = cols[(i * 7 + r * 3) % cols.length]; c.beginPath(); c.roundRect(x - 13, yy + 8, 26, 30, 9); c.fill(); c.fillStyle = ['#ffd2a1', '#e8a877', '#c98554'][(i * 5 + r) % 3]; c.beginPath(); c.arc(x, yy, 10, 0, TAU); c.fill(); } }
/* four places, picked each round */
const PLACES = [
  { ad: 'Gündüz', sky: '#6fd0ff', far: '#8fe08a', floor: '#e8a45c', line: '#fff', deco(c) { clouds(c, '#fff', [[90, 90, 1], [420, 60, 1.2], [760, 110, .9]]); c.fillStyle = '#5fbf6a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(i * 125, 392, 80, Math.PI, 0); c.fill(); } } },
  { ad: 'Salon', sky: '#3a2440', far: '#5b3560', floor: '#d98a4a', line: '#fff', deco(c) { crowd(c, 270, 26, ['#ff7a1a', '#27a5ff', '#ffd23e', '#ff5d8f', '#4cd964']); box(c, -10, 372, W + 20, 30, 0, '#8d3f2a'); for (let i = 0; i < 5; i++) { c.fillStyle = '#ffe9a8'; c.fillRect(90 + i * 185, 0, 40, 12); } } },
  { ad: 'Kar', sky: '#a7d8f5', far: '#d8efff', floor: '#f1f9ff', line: '#8cc6e8', deco(c) { for (let i = 0; i < 7; i++) { const x = i * 160 + 20; poly(c, [x - 90, 400, x, 190 + (i % 3) * 45, x + 90, 400], '#8fb9d8'); poly(c, [x - 26, 247 + (i % 3) * 38, x, 190 + (i % 3) * 45, x + 26, 247 + (i % 3) * 38], '#fff'); } } },
  { ad: 'Plaj', sky: '#ffb35c', far: '#ff8a5c', floor: '#ffdf9e', line: '#d98a4a', deco(c) { circ(c, 690, 300, 90, '#fff0b8'); c.fillStyle = '#2f8fc4'; c.fillRect(0, 320, W, 84); c.fillStyle = '#7cc9ea'; for (let i = 0; i < 9; i++) c.fillRect(i * 113 + (i % 2) * 30, 336 + (i % 3) * 18, 60, 4); } }];
function drawPlace(c, p, y) { c.fillStyle = p.sky; c.fillRect(0, 0, W, H); p.deco(c); c.fillStyle = p.floor; c.fillRect(0, y - 70, W, H); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, y - 70, W, 6); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, y + 28, W, H); c.strokeStyle = p.line; c.lineWidth = 5; c.beginPath(); c.moveTo(0, y - 40); c.lineTo(W, y - 40); c.moveTo(W / 2, y - 40); c.lineTo(W / 2, y + 28); c.stroke(); }
