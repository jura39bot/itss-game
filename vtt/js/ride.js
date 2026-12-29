// One rider: speed, corners, jumps, flips, whips and falls, on the unrolled street. No graphics, so it can run in tests.
import { clamp, G } from './course.js';
const PI = Math.PI, near = (v, m) => v - Math.round(v / m) * m;
// held with the first button, chosen with an arrow
export const HOLD = { nofoot: ['No Foot', 1], cancan: ['Can-Can', 1.1], superman: ['Superman', 1.5], nohand: ['No Hander', 1.2], tuck: ['Tuck No Hander', 1.35] };
// done once with the second button: seconds, points
export const ONCE = { whip: ['Tailwhip', .66, 420], bar: ['Barspin', .5, 300], barl: ['Barspin', .5, 300], table: ['Tabletop', .72, 260], xup: ['X-Up', .55, 220] };
export class Bike {
  constructor(T, { st = [7, 7, 7, 7, 7, 7], d = 0, z = 2 } = {}) { Object.assign(this, { T, st: st.map(v => v / 10), z, d, y: T.h(d, z), u: 0, vd: 0, vy: 0, a: 0, mode: 'road', x: 0, sp: 0, fl: 0, spv: 0, flv: 0, ch: 0, air: 0, hi: 0, score: 0, best: 0, jumps: 0, falls: 0, safe: 1, flow: .3, boost: 0, top: 0, list: [], used: {}, ev: [], pose: null, once: null, crouch: 0, roll: 0, pedal: 0, rough: 0, wallT: 0, slope: 0, tilt: 0, lipT: 9, long: 0, ride: 0 }); }
  get speed() { return this.mode === 'air' ? Math.hypot(this.u, this.vy) : this.u; }
  emit(k, o) { this.ev.push({ k, ...o }); }
  step(dt, I) { const n = Math.max(1, Math.round(dt * 120)); for (let i = 0; i < n; i++) { this.tick(dt / n, I); I.tap = null; } }
  tick(dt, I) { this.safe = Math.max(0, this.safe - dt); this.crouch = Math.max(0, this.crouch - dt * 2.6); this.x += ((I.x || 0) - this.x) * Math.min(1, dt * 10); this[this.mode === 'air' ? 'fly' : this.mode](dt, I); this.top = Math.max(this.top, this.u); }
  hop(I, dt) { if (I.jump) { this.ch = Math.min(1, this.ch + dt * 2.6); return 0; } if (this.ch > 0) { const c = this.ch; this.ch = 0; return 2.5 + 2.1 * c * (.75 + this.st[2] * .4); } return 0; }
  // one step along the street. A tighter line in a corner is a shorter line
  go(dt, k) { this.z += this.u * dt * clamp(1 / (1 - k * this.d), .72, 1.4); this.d += this.vd * dt; }
  road(dt, I) {
    const { T, st } = this, k = T.k(this.z), y0 = T.h(this.d, this.z), b = clamp((y0 - T.h(this.d, this.z - .2)) / .2, -1.2, .9), c = Math.hypot(1, b), up = !!I.up, brake = !!I.down; this.slope = b; let u = this.u;
    // the street pulls, the wind holds back, the legs help up to a certain speed
    u -= G * b / c * dt * .95; const wind = (I.k || 1) * (up ? .0072 : .009) * (1.17 - st[0] * .22); u -= (wind * u * u + .35) * dt; const legs = up ? 4.4 : 2.2; if (!brake && u < 17) u += legs * (1 - u / 17) * dt + (u < 7 ? 4 * dt : 0); this.pedal = !brake && (u < 12.5 || up && u < 19) && Math.abs(this.x) < .7 ? 1 : 0;
    if (brake) u -= (u > 6 ? 13 : 5) * dt; if (I.boost && this.flow > .02) { this.flow = Math.max(0, this.flow - dt * .27); this.boost = Math.max(this.boost, .12); this.burn = 1; } else this.burn = 0; if (this.boost > 0) { this.boost -= dt; u += (11 + st[0] * 3) * dt * Math.max(0, 1 - u / 34); } u = Math.max(brake ? 1.5 : 3, u); this.u = u;
    // across: the bars pull one way, the corner pushes to the outside, the banked wall pushes back
    const e = .15, tl = this.tilt = clamp((T.h(this.d + e, this.z) - T.h(this.d - e, this.z)) / (2 * e), -1.6, 1.6), push = -k * u * u * .6 - G * tl * .92, want = -(I.x || 0) * (4.7 + st[1] * 2.4) * Math.min(1, u / 8) * (brake ? 1.12 : 1); this.vd += (want - this.vd) * Math.min(1, dt * (7 + st[1] * 3)) + push * dt; this.g = push;
    this.rough = T.ST[Math.min(T.n - 1, this.z / .5 | 0)]; const bk = Math.abs(T.at(T.B, this.z)); this.high = bk > .3 && tl * this.d > 0 && Math.abs(tl) > .62; if (this.high && u > 10) { this.flow = Math.min(1, this.flow + dt * .14); this.ride += dt; } else { if (this.ride > .55) this.emit('wall', { t: this.ride }); this.ride = 0; }
    const pop = this.hop(I, dt), cu = 1 / c; let vy = u * b * cu; this.lipT += dt; this.u = u * cu; const py = this.y, pz = this.z; this.go(dt, k); this.u = u; this.side(k); const y = T.h(this.d, this.z), kick = T.kicks.find(q => pz <= q.z + q.L && this.z > q.z + q.L && Math.abs(this.d - q.d) < q.w / 2 + .2);
    if (pop) { const lip = T.kicks.some(q => q.z + q.L - this.z < 3.6 && q.z + q.L > this.z - .5); vy += lip ? pop * .62 : pop; this.u = u * cu; this.takeoff(vy, py); if (lip) { this.emit('perfect'); this.boost = Math.max(this.boost, .35); } this.emit('pop'); return; }
    if (kick) { this.u = u * cu; this.takeoff(vy, py); return; }
    const need = (y - py) / dt; if ((vy - need) / dt > 40 && py + vy * dt > y + .02) { this.u = u * cu; this.takeoff(vy, py); return; } // rolls over the edge of the stairs, unless it comes fast
    this.y = y; this.vy = vy;
  }
  side(k) { const { T } = this; for (const s of [1, -1]) { const w = T.wide(this.z, s) - .34, o = this.d * s - w; if (o > 0) { this.d = s * w; const v = this.vd * s; if (v > 0) { const soft = T.at(T.B, this.z) * s > .25; if (!soft && v > 1.6 && this.wallT <= 0) { this.u *= 1 - Math.min(.16, v * .022); this.emit('scrape', { v, s }); this.wallT = .25; } this.vd = soft ? 0 : -v * .3 * s; } } } this.wallT -= .008; void k; }
  takeoff(vy, y) { this.mode = 'air'; this.vy = vy; this.y = y; this.air = 0; this.hi = 0; this.sp = this.fl = this.spv = this.flv = 0; this.pose = this.once = null; this.list = []; this.kick = vy; this.long = this.ground(3.4); }
  ground(m) { const { T } = this; for (let t = .05; t < m; t += .07) if (this.y + this.vy * t - G * t * t / 2 <= T.base(this.z + this.u * t) + (T.hole(this.z + this.u * t) ? -9 : 0)) return t; return m; }
  fly(dt, I) {
    const { T, st } = this, tt = this.ground(.62), small = this.long < .72, help = tt < .5 && !small && this.air > .22 && Math.abs(near(this.fl, 2 * PI)) < 2.3, x = small || help ? 0 : I.x || 0, y = !help && !small && this.air > .08 ? (I.up ? 1 : 0) - (I.down ? 1 : 0) : 0, hold = I.pose && this.pose, free = !I.pose, pw = 5.3 + st[2] * 2.4; this.air += dt; this.ch = 0; const left = this.y - T.h(this.d, this.z);
    // over a long jump the arrows turn the bike, and the street keeps it in its middle
    const want = small ? -(I.x || 0) * 4.5 : -this.d * .9; this.vd += (want - this.vd) * Math.min(1, dt * (small ? 5 : 2.4));
    if (help) { const e = near(this.sp, 2 * PI), g = near(this.fl, 2 * PI), k = Math.min(1, dt * (3 + 2.6 / Math.max(tt, .06))); this.sp -= e * k; this.fl -= g * k; this.spv *= 1 - k; this.flv *= 1 - k; if (tt < .16) this.letGo(); } // the last half second straightens the bike by itself
    else if (free && Math.abs(x) > .3) this.spv += (-Math.sign(x) * pw * 1.12 - this.spv) * Math.min(1, dt * 7); else { const o = Math.sign(this.spv || this.sp), w = 2 * PI * o * Math.floor(Math.abs(this.sp) / (2 * PI)), r = Math.abs(this.sp) % (2 * PI), e = r > 2.5 ? this.sp - w - 2 * PI * o : this.sp - w; this.spv += (clamp(-e * 8, -pw, pw) - this.spv) * Math.min(1, dt * 8); }
    if (help) ; else if (y && free) this.flv += (y * pw - this.flv) * Math.min(1, dt * 6); else { const o = Math.sign(this.flv || this.fl), w = 2 * PI * o * Math.floor(Math.abs(this.fl) / (2 * PI)), r = Math.abs(this.fl) % (2 * PI), e = r > 1.7 ? this.fl - w - 2 * PI * o : this.fl - w; this.flv += (clamp(-e * 7, -pw, pw) - this.flv) * Math.min(1, dt * 8); } // let go past a third of the turn: it goes on round
    this.sp += this.spv * dt; this.fl += this.flv * dt; void hold;
    if (I.pose && this.air > .08 && tt > .2 && !this.once) { if (this.pose?.k !== I.pose) { this.letGo(); this.pose = { k: I.pose, t: 0 }; } this.pose.t += dt; } else if (this.pose) this.letGo();
    if (I.tap && this.air > .05 && !this.once && !small) { this.letGo(); this.once = { k: I.tap, t: 0, d: ONCE[I.tap][1] / (.85 + st[4] * .2) }; this.emit('once'); } if (this.once) { const o = this.once; o.t += dt; if (help && tt < .3) o.t += dt * .8; if (o.t >= o.d) { this.once = null; this.add(ONCE[o.k][0], ONCE[o.k][2]); this.emit('did'); } }
    this.vy -= G * dt; this.y += this.vy * dt; this.go(dt, T.k(this.z)); for (const s of [1, -1]) { const w = T.wide(this.z, s) - .4; if (this.d * s > w) { this.d = s * w; this.vd = 0; } } const h = T.h(this.d, this.z), q = T.hole(this.z); this.hi = Math.max(this.hi, this.y - T.base(this.z)); if (q && this.y < T.base(this.z) - .9) { this.hole = q; return this.fall('hole', 1); } if (this.y <= h) this.land(h); void left;
  }
  letGo() { const g = this.pose; this.pose = null; if (g && g.t > .2) this.add(HOLD[g.k][0], (100 + g.t * 300) * HOLD[g.k][1]); }
  add(n, p) { const q = this.list.find(q => q.n === n); if (q && ONCE[Object.keys(ONCE).find(k => ONCE[k][0] === n)]) { q.x = (q.x || 1) + 1; q.p += Math.round(p * 1.3 / 10) * 10; } else this.list.push({ n, p: Math.round(p / 10) * 10 }); }
  land(h) {
    const { T } = this, b = clamp((T.h(this.d, this.z + .3) - h) / .3, -1, .5), vn = this.vy - this.u * b, ef = Math.abs(near(this.fl, 2 * PI)), es = Math.abs(near(this.sp, 2 * PI)), t = this.air; this.y = h; this.letGo(); if (this.once) { const o = this.once; if (o.t > o.d * .62) this.add(ONCE[o.k][0], ONCE[o.k][2] * .8); this.once = null; }
    if (ef > 1.95) return this.fall('flip'); const hs = Math.round(Math.abs(this.sp) / (2 * PI)), fs = Math.round(Math.abs(this.fl) / (2 * PI)), c = hs && fs; if (fs) this.add((fs > 1 ? ['', '', 'Double ', 'Triple '][Math.min(3, fs)] : '') + (c ? 'Flip 360' : this.fl > 0 ? 'Front Flip' : 'Back Flip'), 340 * fs * (1 + (fs - 1) * .5) + (c ? 280 * hs : 0)); else if (hs) this.add(hs * 360 + '', 300 * hs * (1 + (hs - 1) * .4)); if (t > 1.15) this.add('Big Air', (t - .9) * 240);
    const clean = ef < .6 && es < .6; this.crouch = clamp(-vn / 13, 0, 1); this.mode = 'road'; this.sp = this.fl = 0; this.u = Math.max(this.u * (clean ? 1 : .93), Math.hypot(this.u, 0) * .9); this.emit('land', { t, vn, clean }); this.bank(clean, t);
  }
  bank(clean, t) { const L = this.list; this.list = []; if (!L.length) return; let s = 0; for (const q of L) { const u = this.used[q.n] = (this.used[q.n] || 0) + 1; s += q.p * [1, 1, .8, .65, .5][Math.min(4, u)]; } const m = 1 + (L.length - 1) * .4, p = Math.round(s * m * (clean ? 1.2 : .85) * (.85 + this.st[4] * .2) / 10) * 10; this.score += p; this.flow = Math.min(1, this.flow + p / 2300); if (clean && t > .8) this.boost = Math.max(this.boost, .55); this.best = Math.max(this.best, p); this.jumps++; this.emit('bank', { p, L, m, clean }); }
  fall(why, force) { if (this.mode === 'bail') return; if (this.safe > 0 && !force) { if (this.mode === 'air' && why === 'flip') { this.mode = 'road'; this.sp = this.fl = 0; } return; } const L = this.list; this.mode = 'bail'; this.bt = 0; this.pose = this.once = null; this.list = []; this.ch = 0; this.falls++; this.vy = Math.max(this.vy, 2.4); this.emit('bail', { why, L }); }
  bail(dt) { const { T } = this; this.bt += dt; const H = this.hole; this.vy -= G * dt; this.y += this.vy * dt; this.u *= 1 - Math.min(1, dt * (H ? 4 : 1.9)); this.go(dt, 0); if (H) this.z = Math.min(this.z, H.b - .5); for (const s of [1, -1]) { const w = T.wide(this.z, s) - .4; if (this.d * s > w) { this.d = s * w; this.vd = 0; } } this.vd *= 1 - Math.min(1, dt * 3); const h = T.h(this.d, this.z); if (this.y < h) { this.y = h; this.vy = Math.max(0, -this.vy * .2); } if (this.bt > 1.25 - this.st[5] * .5) { if (H) { this.z = H.b + 1; this.hole = null; } this.mode = 'road'; this.y = T.h(this.d * .5, this.z); this.d *= .5; this.sp = this.fl = 0; this.vd = 0; this.u = 9; this.safe = 1.4; this.emit('up'); } }
}
// the other riders: hold a line, dodge, do a trick now and then
export class Brain {
  constructor(r, k = .6, i = 0) { Object.assign(this, { r, k, lane: 0, t: i * .4, I: {}, i }); }
  think(dt, rnd = Math.random) {
    const { r, I, k } = this, { T } = r; this.t -= dt; if (this.t < 0) { this.t = 1.2 + rnd() * 2; this.lane = rnd() * 1.4 - .7; this.plan = rnd() < .35 + k * .3 ? ['flip', 'back', 'spin', 'hold', 'whip'][rnd() * 5 | 0] : ''; } I.pose = I.tap = null; I.jump = false; I.k = 1.4 - k * .36;
    if (r.mode === 'air') { const L = r.long, go = this.plan && L > 1.05 && r.air < L * .5; I.x = go && this.plan === 'spin' ? this.lane < 0 ? -1 : 1 : 0; I.up = go && this.plan === 'flip'; I.down = go && this.plan === 'back'; if (this.plan === 'hold' && L > .9 && r.air < L * .55) I.pose = ['superman', 'nofoot', 'cancan', 'tuck'][this.i % 4]; if (this.plan === 'whip' && L > .95 && r.air > .1 && !r.once && !r.list.length) I.tap = this.lane < 0 ? 'whip' : 'bar'; return I; }
    const la = 5 + r.u * .55, z = r.z + la, w = T.at(T.W, z), K = T.k(z); let to = clamp(this.lane * w + Math.sign(K) * Math.min(1, Math.abs(K) * 16) * w * .35, -w + .7, w - .7); for (let q = r.z; q < r.z + 26; q += 20) T.things(q, o => { if (o.k === 'cog' || o.gone || o.soft) return; const a = o.z - r.z; if (a > 0 && a < 24 && Math.abs(o.d - to) < o.r + .75) to = o.d - Math.sign(o.d || 1) * (o.r + 1); });
    I.x = clamp(-(to - r.d) * 1.1 + (r.g || 0) * -.02, -1, 1); if (Math.abs(I.x) < .1) I.x = 0; I.up = true; I.down = false; I.boost = r.flow > .5 || I.boost && r.flow > .08; return I;
  }
}
