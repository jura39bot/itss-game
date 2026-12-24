// Pinball table: 2D physics, elevated ramps and rules, no rendering. x to the right, y up the table. The plunger lane is x 5..6.
const V = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const R = .27, G = 15, TOP = 15, FL = { len: 2.05, r: .24, rest: -.5, up: .52, y: 2.85, x: 2.66 };
export const BUMPERS = [{ x: -1.95, y: 14.5, n: 'BTC' }, { x: 1.95, y: 14.5, n: 'SQN' }, { x: 0, y: 13.2, n: 'CHF' }], BR = .8, HOLE = { x: 3.46, y: 9.5, r: .5 };
export const UNIX = [-1.17, -.39, .39, 1.17].map(x => ({ x, y: 8.9, h: .36 })), STAND = [-1, 1].flatMap(s => [0, 1, 2].map(i => ({ x: s * 4.88, y: 6.45 + i * .72, h: .31, s }))), LANES = [-1.7, 0, 1.7].map(x => ({ x, y: 17 })), SPIN = { x: -4.52, y: 10.4 }, SERVER_Y = 9.6;
const arch = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * Math.PI; return [.5 + Math.cos(a) * 5.5, TOP + Math.sin(a) * 5.5]; });
const line = (...p) => p.slice(1).map((q, i) => ({ a: p[i], b: q })), S2 = f => [-1, 1].flatMap(f);
export const WALLS = [...line([-5, TOP], [-5, -2]), ...line([6, TOP], [6, -2]), ...line([5, TOP], [5, 1], [5, -2]), ...line(...arch), ...S2(s => line([s * 4.12, 6], [s * 4.12, 4.1], [s * 2.9, 3.28])), ...[-2.55, -.85, .85, 2.55].flatMap(x => line([x, 16.35], [x, 17.55])),
  ...S2(s => line([s * 4.05, s < 0 ? 9.7 : 10.1], [s * 4.05, 13.4])), ...S2(s => line([s * 1.72, 9.15], [s * 1.72, 10.9])), ...S2(s => line([s * 2.9, 9.15], [s * 2.9, 10.6], [0, 11.5]))];
export const SLINGS = [-1, 1].map(s => ({ s, p: [[s * 3.3, 6.5], [s * 3.3, 5.05], [s * 2.6, 4.45]] })); for (const g of SLINGS) WALLS.push(...line(...g.p));
for (const w of WALLS) Object.assign(w, { x0: Math.min(w.a[0], w.b[0]) - .4, x1: Math.max(w.a[0], w.b[0]) + .4, y0: Math.min(w.a[1], w.b[1]) - .4, y1: Math.max(w.a[1], w.b[1]) + .4 });
const AIM = [[-4.5, 9.4], [4.5, 9.6], [-2.31, 9.4], [2.31, 9.4], [3.46, 9.3], [0, 8.9]]; // a small pull towards the shots of the table
const GATE = { a: [5, TOP], b: [5.88, TOP + 1.9] };
// a ramp is a smooth 3D path [x, y, height]; a ball on it only has a position and a speed along it
const spline = P => { const out = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1]]; for (let j = 0; j < 14; j++) { const t = j / 14; out.push([0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } out.push(P[P.length - 1]); return out; };
export const RAMPS = [-1, 1].map(s => { const p = spline([[2.31, 9.4, .05], [2.31, 10.6, .75], [2.36, 12.4, 1.65], [2.75, 14.5, 2.05], [3.7, 15.4, 2.1], [4.5, 14.3, 2], [4.55, 11.5, 1.75], [4.55, 8.6, 1.45], [4.2, 6.9, 1.1], [3.68, 5.8, .3]].map(([x, y, h]) => [s * x, y, h])), L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + V(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2])); return { s, p, L, len: L[L.length - 1] }; });
export const at = (r, s) => { let i = 1; while (i < r.L.length - 1 && r.L[i] < s) i++; const a = r.p[i - 1], b = r.p[i], l = r.L[i] - r.L[i - 1], t = clamp((s - r.L[i - 1]) / l, 0, 1); return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, h: a[2] + (b[2] - a[2]) * t, ty: (b[1] - a[1]) / l, th: (b[2] - a[2]) / l }; };
// missions: what counts, how many, seconds
export const MISSIONS = [{ k: 'kill', on: 'bumper', n: 12, t: 45 }, { k: 'apt', on: 'ramp', n: 2, t: 50 }, { k: 'ddos', on: 'unix', n: 5, t: 50 }, { k: 'bull', on: 'spin', n: 30, t: 50 }, { k: 'tar', on: 'stand', n: 4, t: 45 }];
export class Pinball {
  constructor({ rnd = Math.random, balls = 3, bull = false } = {}) { Object.assign(this, { rnd, left: balls, bull, score: 0, ball: 0, balls: [], events: [], t: 0, fl: [{ s: -1, a: FL.rest, w: 0 }, { s: 1, a: FL.rest, w: 0 }], phase: 'play', shake: { x: 0, y: 0 }, mult: 1, extras: 0, done: MISSIONS.map(() => false), crashes: 0, hp: 3, shp: 3, wizards: 0, spin: { a: 0, v: 0, n: 0 }, jacks: 0, stats: { ramps: 0, orbits: 0, crashes: 0, missions: 0, jackpots: 0 } }); this.serve(true); }
  emit(type, o = {}) { this.events.push({ type, ...o }); }
  add(n) { if (this.tilted) return 0; const v = Math.round(n * (this.dbl > 0 ? 2 : 1) * (this.wiz > 0 ? 2 : 1) / 10) * 10; this.score += v; const goal = [3000000, 12000000][this.extras]; if (goal && this.score >= goal) { this.extras++; this.left++; this.emit('extra'); } return v; }
  serve(fresh) {
    if (fresh) { this.ball++; Object.assign(this, { unix: [0, 0, 0, 0], stand: [0, 0, 0, 0, 0, 0], lanes: [0, 0, 0], mult: 1, meter: 0, tilted: false, multi: false, dbl: 0, wiz: 0, bonus: 0, kbs: 0, kick: true, save: 0, first: true, mission: null, combo: 0, ct: 0, skill: this.rnd() * 3 | 0 }); }
    this.balls.push({ x: 5.5, y: 1.4, vx: 0, vy: 0, still: 0 }); this.pull = 0; this.emit('serve', { fresh });
  }
  get open() { return this.unix.every(Boolean); }
  waiting() { return this.balls.find(b => !b.r && b.x > 5 && b.y < 2.2 && Math.abs(b.vy) < 1.5); }
  nudge(d = this.rnd() < .5 ? -1 : 1) {
    if (this.tilted || this.phase !== 'play') return; this.meter += 1; this.shake = { x: d * .22, y: .12 }; for (const b of this.balls) if (b.x < 5 && !b.r) { b.vx += d * (2.2 + this.rnd()); b.vy += 1.8 + this.rnd() * 1.2; } this.emit('nudge');
    if (this.meter > 3.2) { this.tilted = true; this.save = 0; this.mission = null; this.emit('tilt'); } else if (this.meter > 1.9) this.emit('warn');
  }
  count(on, n = 1) { // progress of the running mission
    const m = this.mission; if (!m || this.tilted || MISSIONS[m.i].on !== on) return; m.n -= n; this.add(2000); if (m.n > 0) { this.emit('missionHit', { i: m.i, left: Math.ceil(m.n) }); return; }
    this.mission = null; this.done[m.i] = true; this.stats.missions++; const p = this.add(100000 + 25000 * this.done.filter(Boolean).length); this.bonus += 10000; this.emit('missionDone', { i: m.i, p }); if (this.done.every(Boolean)) this.emit('wizardReady');
  }
  jackpot(n) { this.jacks++; this.stats.jackpots++; this.emit('jackpot', { p: this.add(n), sup: n > 60000 }); }
  shot(k) { // ramps and orbits
    this.combo = this.ct > 0 ? this.combo + 1 : 1; this.ct = 6; if (this.combo > 1) this.emit('combo', { n: this.combo, p: this.add(10000 * this.combo) }); if (this.multi) this.jackpot(50000); this.count(k === 'orbit' ? 'spin' : 'ramp', k === 'orbit' ? 8 : 1); this.bonus += 1500;
  }
  step(dt, I = {}) {
    if (this.phase === 'over') return; this.t += dt; this.meter = Math.max(0, this.meter - dt * .42); this.save -= dt; this.ct -= dt; const live = this.balls.some(b => !(b.hold > 0) && !(b.x > 5));
    if (this.dbl > 0 && live) { this.dbl -= dt; if (this.dbl <= 0) this.emit('dblEnd'); } if (this.wiz > 0) { this.wiz -= dt; if (this.wiz <= 0) this.emit('wizardEnd'); } if (this.mission && live) { this.mission.t -= dt; if (this.mission.t <= 0) { this.emit('missionFail', { i: this.mission.i }); this.mission = null; } }
    this.shake.x *= Math.exp(-dt * 14); this.shake.y *= Math.exp(-dt * 14); if (I.nudge) this.nudge(I.dir); const sp = this.spin; sp.a += sp.v * dt; sp.n += Math.abs(sp.v) * dt / Math.PI; sp.v *= Math.exp(-dt * 1.3); if (Math.abs(sp.v) < 1.2) sp.v = 0; while (sp.n >= 1) { sp.n--; this.add(250); this.emit('spin'); this.count('spin'); }
    const w = this.waiting(); if (w && I.pull) this.pull = Math.min(1, this.pull + dt * 1.1); else if (this.pull > 0) { if (w) { w.vy = 15.5 + this.pull * 11 + this.rnd() * .6; this.emit('launch', { p: this.pull }); if (this.first) { this.save = 14; this.first = false; } } this.pull = 0; }
    const n = Math.ceil(dt * 600); for (let i = 0; i < n; i++) this.sub(dt / n, I); for (const b of [...this.balls]) this.fate(b, dt);
    if (!this.balls.length && this.phase === 'play') { const c = this.tilted ? 0 : this.bonus * this.mult; this.score += c; this.emit('drain', { bonus: c, base: this.bonus, mult: this.mult }); if (--this.left <= 0) { this.phase = 'over'; this.emit('over'); } else this.serve(true); } else if (this.multi && this.balls.length < 2) { this.multi = false; this.wiz = 0; this.emit('multiEnd'); }
  }
  sub(dt, I) {
    for (const f of this.fl) { const on = !this.tilted && !!(f.s < 0 ? I.l : I.r), a0 = f.a; f.a = clamp(f.a + (on ? 22 : -13) * dt, FL.rest, FL.up); f.w = (f.a - a0) / dt; if (on && !f.on) { this.emit('flip', { s: f.s }); const L = this.lanes; f.s < 0 ? L.push(L.shift()) : L.unshift(L.pop()); } f.on = on; } // flipping also moves the lit lanes
    for (const b of this.balls) {
      if (b.hold > 0) { b.hold -= dt; if (b.hold <= 0) { b.vx = -3.4 - this.rnd() * 1.6; b.vy = -4 - this.rnd() * 2; b.no = .8; this.emit('eject'); } continue; } b.no -= dt; if (b.r) { this.ride(b, dt); continue; }
      b.vy -= G * dt; const sp = V(b.vx, b.vy); if (sp > 30) { b.vx *= 30 / sp; b.vy *= 30 / sp; } const py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      for (const s of WALLS) if (b.x > s.x0 && b.x < s.x1 && b.y > s.y0 && b.y < s.y1) this.seg(b, s.a, s.b, .05, .5); if (b.vy < 2 && b.y < TOP + 2.5 && b.x < 6 && b.y > TOP - .4 && !(b.x > 5 && b.vy > 0)) this.seg(b, GATE.a, GATE.b, .05, .4);
      if (b.y < 7) for (const g of SLINGS) { const v = this.seg(b, g.p[0], g.p[2], .08, .5); if (v > 2.2 && !this.tilted) { b.vx += -g.s * 7.5; b.vy += 3.2; this.add(110); this.emit('sling', { s: g.s }); } }
      if (b.y > 11) BUMPERS.forEach((q, i) => { const dx = b.x - q.x, dy = b.y - q.y, d = V(dx, dy); if (d < BR + R) { const nx = dx / d, ny = dy / d; b.x = q.x + nx * (BR + R); b.y = q.y + ny * (BR + R); const vn = b.vx * nx + b.vy * ny; if (vn < 0) { const k = this.tilted ? 1.5 : 2; b.vx -= k * vn * nx; b.vy -= k * vn * ny; if (!this.tilted) { const nv = b.vx * nx + b.vy * ny; if (nv < 9.5) { b.vx += (9.5 - nv) * nx; b.vy += (9.5 - nv) * ny; } this.add(500 * (this.bull && i === 0 ? 2 : 1)); this.bonus += 50; this.emit('bumper', { i }); this.count('bumper'); } } } });
      if (b.y > 8 && b.y < 10.2 && Math.abs(b.x) < 1.75) { // drop targets, then the server behind them
        UNIX.forEach((q, i) => { if (this.unix[i] || b.y > q.y) return; const v = this.seg(b, [q.x - q.h, q.y], [q.x + q.h, q.y], .08, .45); if (v > .8 && !this.tilted) { this.unix[i] = 1; this.add(2000); this.bonus += 200; this.emit('unix', { i }); this.count('unix'); if (this.open) { this.add(15000); this.emit('open'); } } });
        const v = this.seg(b, [-1.6, SERVER_Y], [1.6, SERVER_Y], .05, .45); if (v > 1.5 && this.open && !this.tilted && !(b.no > 0)) { b.no = .15; this.count('unix'); if (this.multi) this.jackpot(100000); else { this.add(10000); this.emit('server', { hp: --this.hp }); if (this.hp <= 0) this.crash(); } }
      }
      if (Math.abs(b.x) > 4.3 && b.y > 6 && b.y < 9 && b.x < 5) STAND.forEach((q, i) => { const v = this.seg(b, [q.x, q.y - q.h], [q.x, q.y + q.h], .1, .5); if (v > .8 && !this.tilted) { this.add(1000); this.emit('stand', { i }); this.count('stand'); if (!this.stand[i]) { this.stand[i] = 1; const o = q.s < 0 ? 0 : 3; if (this.stand.slice(o, o + 3).every(Boolean)) { this.stand.fill(0, o, o + 3); this.add(15000); if (q.s < 0) { if (this.kbs < 2) { this.kbs++; this.kick = true; this.emit('backup'); } } else { this.dbl = 25; this.emit('dbl'); } } } } });
      LANES.forEach((l, i) => { if (Math.abs(b.x - l.x) < .7 && (py - l.y) * (b.y - l.y) < 0) { this.add(300); if (this.skill !== null) { if (this.skill === i) this.emit('skill', { p: this.add(50000) }); this.skill = null; } if (!this.lanes[i]) { this.lanes[i] = 1; this.emit('lane', { i }); if (this.lanes.every(Boolean)) { this.lanes = [0, 0, 0]; this.mult = Math.min(8, this.mult + 1); this.add(5000); this.emit('mult'); } } } });
      if (b.x < -4.05 && (py - SPIN.y) * (b.y - SPIN.y) < 0) this.spin.v = clamp(this.spin.v + b.vy * 2.6, -75, 75);
      const side = b.x < -4.05 ? -1 : b.x > 4.05 && b.x < 5 ? 1 : 0; if (side && py < 13 && b.y >= 13 && b.vy > 4 && !(b.orb > this.t)) { b.orb = this.t + 2; this.stats.orbits++; this.emit('orbit', { s: side, p: this.add(8000) }); this.shot('orbit'); }
      for (const r of RAMPS) if (py < 9.4 && b.y >= 9.4 && Math.abs(b.x - r.s * 2.31) < .59) { b.r = r; b.s = 0; b.v = b.vy; b.top = false; this.emit('rampIn', { s: r.s }); break; } if (b.r) continue;
      const hx = HOLE.x - b.x, hy = HOLE.y - b.y; if (!(b.no > 0) && !this.tilted && V(hx, hy) < HOLE.r && V(b.vx, b.vy) < 19) this.scoop(b); if (b.y < 5) for (const f of this.fl) this.flip(b, f);
    }
    for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) { const a = this.balls[i], b = this.balls[j]; if (a.r || b.r) continue; const dx = b.x - a.x, dy = b.y - a.y, d = V(dx, dy); if (d < 2 * R && d > 0) { const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * .95; a.vy += v * ny * .95; b.vx -= v * nx * .95; b.vy -= v * ny * .95; } } }
  }
  ride(b, dt) {
    const r = b.r, q = at(r, b.s); b.v -= (G * q.ty + 17 * q.th + b.v * .12) * dt; if (b.top) b.v = clamp(b.v, 5, 14); b.s += b.v * dt; const p = at(r, b.s); Object.assign(b, { x: p.x, y: p.y, h: p.h, vx: 0, vy: b.v * p.ty }); if (!b.top && p.y > 14.6 && b.v > 0) { b.top = true; this.stats.ramps++; this.emit('ramp', { s: r.s, p: this.add(10000) }); this.shot('ramp'); }
    if (b.s <= 0) Object.assign(b, { r: null, h: 0, y: 9.36, vx: (this.rnd() - .5) * 1.5, vy: Math.min(-1, b.v) }); else if (b.s >= r.len) Object.assign(b, { r: null, h: 0, vx: 0, vy: -5 });
  }
  crash() { this.crashes++; this.stats.crashes++; this.emit('crash', { p: this.add(75000) }); this.hp = this.shp = Math.min(6, 3 + this.crashes); this.unix = [0, 0, 0, 0]; this.start(2, 'multi'); }
  start(n, ev) { this.multi = true; this.save = 14; for (let i = 0; i < n; i++) this.balls.push({ x: -.5 + i * .5, y: 16, vx: (i % 2 ? 1 : -1) * (2 + this.rnd() * 2), vy: 1 + i, still: 0 }); this.emit(ev); }
  scoop(b) {
    Object.assign(b, { x: HOLE.x, y: HOLE.y, vx: 0, vy: 0, hold: 1.3 }); if (this.done.every(Boolean)) { this.done.fill(false); this.wizards++; this.wiz = 60; this.mission = null; b.hold = 2.4; this.add(250000); this.start(3, 'wizard'); return; }
    if (this.multi) { this.jackpot(50000); return; } if (this.mission) { this.mission.t += 10; this.emit('null', { p: this.add(10000), more: true }); return; }
    if (this.last !== undefined && this.t - this.last < 6) { this.emit('null', { p: this.add(5000) }); return; } this.last = this.t; const T = MISSIONS.map((m, i) => i).filter(i => !this.done[i]), i = T[(this.ball + this.done.filter(Boolean).length + (this.tries = (this.tries || 0) + 1)) % T.length], m = MISSIONS[i]; this.mission = { i, n: m.n, t: m.t }; b.hold = 2; this.emit('mission', { i });
  }
  seg(b, p, q, r, e) { const ex = q[0] - p[0], ey = q[1] - p[1], k = clamp(((b.x - p[0]) * ex + (b.y - p[1]) * ey) / (ex * ex + ey * ey), 0, 1), dx = b.x - p[0] - ex * k, dy = b.y - p[1] - ey * k, d = V(dx, dy); if (d >= R + r || d === 0) return 0; const nx = dx / d, ny = dy / d; b.x += nx * (R + r - d); b.y += ny * (R + r - d); const v = b.vx * nx + b.vy * ny; if (v < 0) { const j = -(1 + (v < -1 ? e : 0)) * v; b.vx += j * nx; b.vy += j * ny; if (v < -5) this.emit('wall', { v: -v }); return -v; } return 0; }
  flip(b, f) { if (b.fl > this.t) return;
    const px = f.s * FL.x, ang = f.a, cx = -f.s * Math.cos(ang), cy = Math.sin(ang), k = clamp((b.x - px) * cx + (b.y - FL.y) * cy, 0, FL.len), dx = b.x - px - cx * k, dy = b.y - FL.y - cy * k, d = V(dx, dy), r = FL.r * (1 - k / FL.len * .35); if (d >= R + r || d === 0) return;
    // a rising flipper aims: struck near its base the ball goes to the same side, at the tip it crosses the table
    if (f.w > 1 && cy < .47 && k > .3 && dy > 0) { if (b.fl > this.t) return; const u = clamp((k - .35) / (FL.len - .35), 0, 1), sp = 17 + 12.5 * Math.min(1, .35 + u * .9) + clamp(b.vx * -f.s, -3, 3) * .25; let th = (.07 + u * .615) * -f.s; let o = .085; for (const [x, y] of AIM) { const q = Math.atan2(x - b.x, y - b.y) - th; if (x * f.s <= 0 && Math.abs(q) < Math.abs(o)) o = q; } if (o !== .085) th += o * .75; b.vx = Math.sin(th) * sp; b.vy = Math.cos(th) * sp; b.fl = this.t + .12; this.emit('shot', { v: sp }); return; } const nx = dx / d, ny = dy / d; b.x += nx * (R + r - d); b.y += ny * (R + r - d);
    const w = f.w * -f.s, vx = -cy * k * w, vy = cx * k * w, v = (b.vx - vx) * nx + (b.vy - vy) * ny; if (v < 0) { const e = Math.abs(f.w) > 1 ? .4 : .22, j = -(1 + e) * v; b.vx += j * nx; b.vy += j * ny; if (f.w > 1) this.emit('shot', { v: j }); }
  }
  fate(b, dt) {
    if (b.r) return; const out = Math.abs(b.x) > 4.12 && b.x < 5 && b.y < 3; if (out && this.kick && !this.tilted && b.vy < 0) { this.kick = false; b.x = Math.sign(b.x) * 4.56; b.vx = 0; b.vy = 21; this.emit('kickback'); return; }
    b.still = V(b.vx, b.vy) < .5 && !(b.hold > 0) && !(b.x > 5) && !this.fl.some(f => f.on) ? b.still + dt : 0; if (b.still > 2.5) { b.vx += (this.rnd() - .5) * 8; b.vy += 6; b.still = 0; }
    if (b.x > 5 && b.y < 1.3) { b.y = 1.3; b.vy = Math.max(0, -b.vy * .2); b.vx *= .5; } if (!isFinite(b.x + b.y) || b.x < -5.6 || b.x > 6.6 || b.y > 21.2) { Object.assign(b, { x: 0, y: 16, vx: 0, vy: 0 }); this.emit('lost'); }
    if (b.y < -.6 && b.x < 5) { this.balls = this.balls.filter(q => q !== b); if (this.save > 0 && !this.tilted) { this.balls.push({ x: 5.5, y: 1.4, vx: 0, vy: 23, still: 0 }); this.emit('saved'); } else if (this.balls.length) this.emit('one'); }
  }
}
// Autopilot for the balance tool and the title screen: flips when a ball is on the outer half of a flipper.
export function bot(P) { const I = { l: false, r: false, pull: !!P.waiting() && P.pull < .62 }; for (const b of P.balls) { const near = !b.r && b.y < 4 && b.vy < 3 && Math.abs(b.x) < 2.6; if (!near) { b.miss = undefined; continue; } b.miss ??= P.rnd() < .14; b.late ??= 0; if (b.late < P.t - 2) { b.late = P.t; b.lim = 1.05 + P.rnd() * .75; } if (!b.miss && b.y < 3.5 && b.y > 1.6 && Math.abs(b.x) < b.lim) I[b.x < 0 ? 'l' : 'r'] = true; } return I; }
