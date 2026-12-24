// Pinball table: 2D physics and rules, no rendering. x to the right, y up the table. The plunger lane is x 5..6.
const V = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const R = .27, G = 15, TOP = 15, FL = { len: 2.0, r: .24, rest: -.5, up: .52, y: 2.85, x: 2.62 };
export const BUMPERS = [{ x: -1.75, y: 12.1, n: 'BTC' }, { x: 1.75, y: 12.1, n: 'SQN' }, { x: 0, y: 9.9, n: 'CHF' }], BR = .82, HOLE = { x: 3.55, y: 9.6, r: .42 };
export const UNIX = [0, 1, 2, 3].map(i => ({ x: -4.72, y: 7.6 + i * .95, h: .4 })), BANK = [0, 1, 2].map(i => ({ x: 4.72, y: 6.6 + i * .85, h: .36 })), LANES = [-1.7, 0, 1.7].map(x => ({ x, y: 15.4 }));
const arch = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI; return [.5 + Math.cos(a) * 5.5, TOP + Math.sin(a) * 5.5]; });
const line = (...p) => p.slice(1).map((q, i) => ({ a: p[i], b: q }));
export const WALLS = [...line([-5, TOP], [-5, -2]), ...line([6, TOP], [6, -2]), ...line([5, TOP], [5, 1], [5, -2]), ...line(...arch), ...line([-4.12, 6], [-4.12, 4.1], [-2.85, 3.25]), ...line([4.12, 6], [4.12, 4.1], [2.85, 3.25]), ...[-2.55, -.85, .85, 2.55].flatMap(x => line([x, 14.7], [x, 16.1]))];
export const SLINGS = [-1, 1].map(s => ({ s, p: [[s * 3.2, 6.3], [s * 3.2, 4.75], [s * 2.05, 4.0]] }));
for (const g of SLINGS) WALLS.push(...line(g.p[0], g.p[1], g.p[2]));
const GATE = { a: [5, TOP], b: [5.88, TOP + 1.9], one: true };
export class Pinball {
  constructor({ rnd = Math.random, balls = 3, bull = false } = {}) { Object.assign(this, { rnd, left: balls, bull, score: 0, ball: 0, balls: [], events: [], t: 0, fl: [{ s: -1, a: FL.rest, w: 0 }, { s: 1, a: FL.rest, w: 0 }], phase: 'play', shake: { x: 0, y: 0 }, mult: 1, extra: false }); this.serve(true); }
  emit(type, o = {}) { this.events.push({ type, ...o }); }
  add(n) { if (!this.tilted) this.score += Math.round(n * (this.hurry > 0 ? 2 : 1) / 10) * 10; if (this.score >= 750000 && !this.extra) { this.extra = true; this.left++; this.emit('extra'); } }
  serve(fresh) { if (fresh) { this.ball++; Object.assign(this, { unix: [0, 0, 0, 0], bank: [0, 0, 0], lanes: [0, 0, 0], mult: 1, meter: 0, tilted: false, lock: false, multi: false, hurry: 0, bonus: 0, kick: true, save: 0, first: true, warn: 0 }); } this.balls.push({ x: 5.5, y: 1.4, vx: 0, vy: 0, lane: true, still: 0 }); this.pull = 0; this.emit('serve', { fresh }); }
  waiting() { return this.balls.find(b => b.x > 5 && b.y < 2.2 && Math.abs(b.vy) < 1.5); }
  nudge(d = this.rnd() < .5 ? -1 : 1) {
    if (this.tilted || this.phase !== 'play') return; this.meter += 1; this.shake = { x: d * .22, y: .12 }; for (const b of this.balls) if (b.x < 5) { b.vx += d * (2.2 + this.rnd()); b.vy += 1.8 + this.rnd() * 1.2; } this.emit('nudge');
    if (this.meter > 3.2) { this.tilted = true; this.save = 0; this.emit('tilt'); } else if (this.meter > 1.9) this.emit('warn');
  }
  step(dt, I = {}) {
    if (this.phase === 'over') return; this.t += dt; this.meter = Math.max(0, this.meter - dt * .42); this.save -= dt; if (this.hurry > 0) { this.hurry -= dt; if (this.hurry <= 0) this.emit('hurryEnd'); } this.shake.x *= Math.exp(-dt * 14); this.shake.y *= Math.exp(-dt * 14); if (I.nudge) this.nudge(I.dir);
    const w = this.waiting(); if (w && I.pull) this.pull = Math.min(1, this.pull + dt * 1.1); else if (this.pull > 0) { if (w) { w.vy = 13 + this.pull * 12.5 + this.rnd() * .6; this.emit('launch', { p: this.pull }); if (this.first) { this.save = 14; this.first = false; } } this.pull = 0; }
    const n = Math.ceil(dt * 600); for (let i = 0; i < n; i++) this.sub(dt / n, I);
    for (const b of [...this.balls]) this.fate(b, dt);
    if (!this.balls.length && this.phase === 'play') { const c = this.tilted ? 0 : this.bonus * this.mult; if (c) { this.score += c; } this.emit('drain', { bonus: c }); if (--this.left <= 0) { this.phase = 'over'; this.emit('over'); } else this.serve(true); } else if (this.multi && this.balls.length < 2) { this.multi = false; this.emit('multiEnd'); }
  }
  sub(dt, I) {
    for (const f of this.fl) { const on = !this.tilted && (f.s < 0 ? I.l : I.r), a0 = f.a; f.a = clamp(f.a + (on ? 21 : -13) * dt, FL.rest, FL.up); f.w = (f.a - a0) / dt; if (on && !f.on) this.emit('flip', { s: f.s }); f.on = on; }
    for (const b of this.balls) {
      if (b.hold > 0) { b.hold -= dt; if (b.hold <= 0) { b.vx = -5 - this.rnd() * 2; b.vy = -3 + this.rnd() * 3; b.no = .5; this.emit('eject'); } continue; } b.no -= dt;
      b.vy -= G * dt; const sp = V(b.vx, b.vy); if (sp > 30) { b.vx *= 30 / sp; b.vy *= 30 / sp; } const py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      for (const s of WALLS) this.seg(b, s.a, s.b, .05, .52); if (b.vy < 2 && b.y < TOP + 2.5 && b.x < 6 && b.y > TOP - .4 && !(b.x > 5 && b.vy > 0)) this.seg(b, GATE.a, GATE.b, .05, .4);
      for (const g of SLINGS) { const v = this.seg(b, g.p[0], g.p[2], .08, .5); if (v > 2.2 && !this.tilted) { b.vx += -g.s * 7.5; b.vy += 3.2; this.add(110); this.emit('sling', { s: g.s }); } }
      BUMPERS.forEach((q, i) => { const dx = b.x - q.x, dy = b.y - q.y, d = V(dx, dy); if (d < BR + R) { const nx = dx / d, ny = dy / d; b.x = q.x + nx * (BR + R); b.y = q.y + ny * (BR + R); const vn = b.vx * nx + b.vy * ny; if (vn < 0) { const k = this.tilted ? 1.5 : 2; b.vx -= k * vn * nx; b.vy -= k * vn * ny; if (!this.tilted) { const nv = b.vx * nx + b.vy * ny; if (nv < 9.5) { b.vx += (9.5 - nv) * nx; b.vy += (9.5 - nv) * ny; } this.add(500 * (this.bull && i === 0 ? 2 : 1)); this.bonus += 50; this.emit('bumper', { i }); } } } });
      this.targets(b, UNIX, this.unix, 'unix'); this.targets(b, BANK, this.bank, 'bank');
      LANES.forEach((l, i) => { if (Math.abs(b.x - l.x) < .7 && (py - l.y) * (b.y - l.y) < 0) { this.add(300); if (!this.lanes[i]) { this.lanes[i] = 1; this.emit('lane', { i }); if (this.lanes.every(Boolean)) { this.lanes = [0, 0, 0]; this.mult = Math.min(6, this.mult + 1); this.add(5000); this.emit('mult'); } } } });
      const hx = HOLE.x - b.x, hy = HOLE.y - b.y; if (!(b.no > 0) && !this.tilted && V(hx, hy) < HOLE.r && V(b.vx, b.vy) < 17) this.hole(b);
      for (const f of this.fl) this.flip(b, f);
    }
    for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) { const a = this.balls[i], b = this.balls[j], dx = b.x - a.x, dy = b.y - a.y, d = V(dx, dy); if (d < 2 * R && d > 0) { const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * .95; a.vy += v * ny * .95; b.vx -= v * nx * .95; b.vy -= v * ny * .95; } } }
  }
  seg(b, p, q, r, e) { const ex = q[0] - p[0], ey = q[1] - p[1], k = clamp(((b.x - p[0]) * ex + (b.y - p[1]) * ey) / (ex * ex + ey * ey), 0, 1), dx = b.x - p[0] - ex * k, dy = b.y - p[1] - ey * k, d = V(dx, dy); if (d >= R + r || d === 0) return 0; const nx = dx / d, ny = dy / d; b.x += nx * (R + r - d); b.y += ny * (R + r - d); const v = b.vx * nx + b.vy * ny; if (v < 0) { const j = -(1 + (v < -1 ? e : 0)) * v; b.vx += j * nx; b.vy += j * ny; if (v < -5) this.emit('wall', { v: -v }); return -v; } return 0; }
  targets(b, L, on, k) { L.forEach((q, i) => { if (on[i]) return; const v = this.seg(b, [q.x, q.y - q.h], [q.x, q.y + q.h], .1, .5); if (v > .8 && !this.tilted) { on[i] = 1; this.add(1000); this.bonus += 200; this.emit(k, { i }); if (on.every(Boolean)) { on.fill(0); this.add(10000); if (k === 'unix') { this.lock = true; this.emit('unixAll'); } else if (this.multi) { this.add(50000); this.emit('jackpot'); } else { this.hurry = 20; this.emit('hurry'); } } } }); }
  hole(b) { Object.assign(b, { x: HOLE.x, y: HOLE.y, vx: 0, vy: 0, hold: 1.1 }); if (this.multi) { this.add(50000); this.emit('jackpot'); return; } if (this.lock) { this.lock = false; this.multi = true; this.save = 12; for (const d of [0, 1]) this.balls.push({ x: -.4 + d * .8, y: 13.6, vx: (d ? 1 : -1) * 3, vy: 1, still: 0 }); this.emit('multi'); return; } const u = this.rnd(), p = u < .4 ? 5000 : u < .7 ? 10000 : u < .9 ? 20000 : 40000; this.add(p); if (!this.kick && u > .6) this.kick = true; this.emit('null', { p }); }
  flip(b, f) {
    const px = f.s * FL.x, ang = f.a, cx = -f.s * Math.cos(ang), cy = Math.sin(ang), k = clamp((b.x - px) * cx + (b.y - FL.y) * cy, 0, FL.len), dx = b.x - px - cx * k, dy = b.y - FL.y - cy * k, d = V(dx, dy), r = FL.r * (1 - k / FL.len * .35); if (d >= R + r || d === 0) return; const nx = dx / d, ny = dy / d; b.x += nx * (R + r - d); b.y += ny * (R + r - d);
    const w = f.w * -f.s, vx = -cy * k * w, vy = cx * k * w, v = (b.vx - vx) * nx + (b.vy - vy) * ny; if (v < 0) { const e = Math.abs(f.w) > 1 ? .45 : .25, j = -(1 + e) * v; b.vx += j * nx; b.vy += j * ny; if (f.w > 1) this.emit('shot', { v: j }); }
  }
  fate(b, dt) {
    const out = Math.abs(b.x) > 4.12 && b.x < 5 && b.y < 3; if (out && this.kick && !this.tilted && b.vy < 0) { this.kick = false; b.x = Math.sign(b.x) * 4.56; b.vx = 0; b.vy = 21; this.emit('kickback'); return; }
    b.still = V(b.vx, b.vy) < .5 && !(b.hold > 0) && !(b.x > 5) && !this.fl.some(f => f.on) ? b.still + dt : 0; if (b.still > 2.5) { b.vx += (this.rnd() - .5) * 8; b.vy += 6; b.still = 0; }
    if (b.x > 5 && b.y < 1.3) { b.y = 1.3; b.vy = Math.max(0, -b.vy * .2); b.vx *= .5; } if (!isFinite(b.x + b.y) || b.x < -5.6 || b.x > 6.6 || b.y > 21.2) { Object.assign(b, { x: 0, y: 13, vx: 0, vy: 0 }); this.emit('lost'); }
    if (b.y < -.6 && b.x < 5) { this.balls = this.balls.filter(q => q !== b); if (this.save > 0 && !this.tilted && !(this.multi && this.balls.length > 1)) { this.serve(false); this.emit('saved'); const q = this.balls[this.balls.length - 1]; q.vy = 23; } else if (this.balls.length) this.emit('one'); }
  }
}
// Autopilot for the balance tool and the title screen: flips when a ball is on the outer half of a flipper.
export function bot(P) { const I = { l: false, r: false, pull: !!P.waiting() && P.pull < .8 }; for (const b of P.balls) if (b.y < 3.4 && b.y > 1.6 && b.vy < 3 && Math.abs(b.x) < 2.3) I[b.x < 0 ? 'l' : 'r'] = Math.abs(b.x) < 1.75; return I; }
