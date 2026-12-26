// The street: a road that runs down the town, with kerbs, ledges, rails, stairs, ramps, traffic and rivals. No rendering here. z is downhill, right is -x. Nobody hits anybody.
import { clamp, smooth, profile, along } from './terrain.js';
export const ROAD = 5.3, WALK = 10.2, LANE = 2.6, MID = 1.45; // cars keep to LANE on either side; everything to skate on the road stands within MID of the centre line, so no car can ever drive through it
// // half width of the road, and where the house fronts start
export const STREETS = [
  { id: 'coast', len: 2100, seed: 5, slope: .108, bend: 1, night: false, sea: true, cars: 5, gold: 66 },
  { id: 'old', len: 2300, seed: 17, slope: .122, bend: 1.35, night: false, cars: 5, gold: 70 },
  { id: 'centre', len: 2500, seed: 29, slope: .115, bend: .8, night: false, cars: 8, gold: 82 },
  { id: 'neon', len: 2800, seed: 41, slope: .13, bend: 1.1, night: true, cars: 9, gold: 88 },
];
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// what stands in the street. P: profile along the slope, W: width, rails: [offset, height]
const KIT = {
  ledge: r => { const L = 5 + r() * 5; return { P: [[L, 'l', .42]], y0: .42, W: .55, rails: [[-.27, .42], [.27, .42]], c: 'ledge' }; },
  bench: () => ({ P: [[2.6, 'l', .46]], y0: .46, W: .5, rails: [[0, .47]], c: 'bench' }),
  rail: r => ({ P: null, L: 6 + r() * 7, W: .1, rails: [[0, .44]], c: 'rail' }),
  pad: r => ({ P: [[6 + r() * 3, 'l', .2]], y0: .2, W: 2.6, rails: [[-1.3, .2], [1.3, .2]], c: 'pad' }),
  ramp: () => ({ P: [[5.6, 'l', 1.25]], y0: 0, W: 2.8, rails: [], c: 'ramp' }),
  fun: () => ({ P: [[6, 'l', 1.15], [5, 'l', 1.15], [9, 'l', 0]], y0: 0, W: 2.8, rails: [[-1.35, 1.15, 6, 11], [1.35, 1.15, 6, 11]], c: 'ramp' }),
  stairs: r => { const n = 4 + (r() * 4 | 0), H = n * .17; return { P: [[5.5, 'l', H], [4.5, 'l', H], [n * .36, 's', 0]], y0: 0, W: 3.6, n, H, rails: [[0, H + .5, 9.2, 10.2 + n * .36, .5]], c: 'stairs' }; },
};
export class Street {
  constructor(D) {
    this.D = D; this.road = true; this.len = D.len; this.L = D.len; this.w = this.d = 1e9; const r = rng(D.seed * 7919), a = [r() * 6, r() * 6, r() * 6]; this.a = a;
    const N = this.N = Math.ceil(D.len + 260); this.H = new Float32Array(N + 2); let y = 0; for (let i = 0; i <= N + 1; i++) { this.H[i] = y; const z = i - 60, flat = .5 + .5 * Math.sin(z / 47 + a[2]), k = D.slope * (.45 + 1.15 * smooth(.12, .75, flat)); y -= k * (1 - .85 * smooth(D.len, D.len + 60, z)) * smooth(-30, 8, z + 20); }
    this.solid = []; this.lines = []; this.cells = new Map(); this.rails = []; let z = 46, last = '', side = 1; const add = (k, d, z0, o = KIT[k](r)) => { const e = { k: o.c, kind: k, d, z: z0, W: o.W, L: o.L ?? 0, rails: [], n: o.n, H: o.H, y0: o.y0 }; if (o.P) { e.P = profile(o.P, o.y0); e.L = e.P.len; } const x0 = this.cx(z0) + d, x1 = this.cx(z0 + e.L) + d; e.x0 = x0; e.m = (x1 - x0) / (e.L || 1); for (const [s, h, u0 = 0, u1 = e.L, drop = 0] of o.rails) { const A = this.pt(e, u0, s, h), B = this.pt(e, u1, s, drop ? .5 : h), l = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const q = { a: A, dir: [(B[0] - A[0]) / l, (B[1] - A[1]) / l, (B[2] - A[2]) / l], L: l, kind: k === 'rail' || k === 'stairs' ? 1 : 0, e }; e.rails.push(q); this.rails.push(q); } this.solid.push(e); for (let c = Math.floor((z0 - 1) / 20); c <= Math.floor((z0 + e.L + 1) / 20); c++) { if (!this.cells.has(c)) this.cells.set(c, []); this.cells.get(c).push(e); } return e; };
    // the way down is a string of small spots, each with a line to skate
    const SPOT = { ledges: s => { add('ledge', s * 7.6, z); add('ledge', s * 7.6, z + 14); add('rail', s * -7.4, z + 6); return 26; }, bank: s => { add('fun', 0, z); add('rail', s * 7.3, z + 4); return 66; }, stairs: s => { const e = add('stairs', s * 7.6, z); add('bench', s * -7.8, z + 3); add('ledge', s * 7.6, z + e.L + 9); return e.L + 20; }, jump: s => { add('ramp', 0, z); add('ramp', s * -7.3, z + 5); return 72; }, plaza: s => { add('pad', s * 7.2, z); add('rail', s * 7.2, z + 15); add('bench', s * -7.9, z + 2); add('ledge', s * -7.6, z + 12); return 30; }, median: s => { add('rail', 0, z); add('pad', 0, z + 30); add('ledge', s * 7.7, z + 14); return 44; } };
    while (z < D.len - 50) { let k; do k = Object.keys(SPOT)[r() * 6 | 0]; while (k === last); last = k; side = r() < .5 ? -1 : 1; z += SPOT[k](side) + 26 + r() * 18; }
    // parked cars and street furniture that must be avoided, kept away from the spots
    this.parked = []; for (let q = 20; q < D.len + 70; q += 6.4) for (const s of [-1, 1]) { if (r() < .46 || this.solid.some(e => e.z < q + 9 && e.z + e.L > q - 9 && e.d * s > 1.5 && e.d * s < 6.4) || this.crossing(q)) continue; if (D.sea && s > 0 && r() < .5) continue; const e = { k: 'car', kind: 'car', d: s * 4.55, z: q - 2.1, L: 4.2, W: 1.72, y0: 1.15, P: profile([[4.2, 'l', 1.15]], 1.15), rails: [], hue: r(), body: r() * 3 | 0, s }; e.x0 = this.cx(e.z) + e.d; e.m = (this.cx(e.z + 4.2) + e.d - e.x0) / 4.2; this.parked.push(e); this.solid.push(e); for (let c = Math.floor((e.z - 1) / 20); c <= Math.floor((e.z + 5.2) / 20); c++) { if (!this.cells.has(c)) this.cells.set(c, []); this.cells.get(c).push(e); } }
    this.solid.sort((p, q) => p.z - q.z);
  }
  crossing(z) { const c = Math.round(z / 240) * 240; return c > 100 && c < this.len - 60 && Math.abs(z - c) < 10; } // side streets
  cx(z) { const { a, D } = this; return D.bend * (15 * Math.sin(z / 118 + a[0]) + 6 * Math.sin(z / 53 + a[1]) - 15 * Math.sin(a[0]) - 6 * Math.sin(a[1])) * smooth(-10, 70, z); }
  hd(z) { return Math.atan2(this.cx(z + .8) - this.cx(z - .8), 1.6); }
  base(z) { const f = clamp(z + 60, 0, this.N), i = f | 0, t = f - i, H = this.H; return H[i] + (H[i + 1] - H[i]) * t; }
  slope(z) { return (this.base(z + 1.2) - this.base(z - 1.2)) / 2.4; }
  pt(e, u, s, h) { const z = e.z + u; return [e.x0 + e.m * u + s, this.base(z) + .13 * (Math.abs(e.d) > ROAD ? 1 : 0) + h, z]; }
  at(x, z, o) {
    const d = x - this.cx(z), q = Math.abs(d), k = smooth(ROAD, ROAD + .34, q), kerb = .13 * k, t = (q - ROAD) / .34; let y = 0, m = 0; o.f = null; const A = this.cells.get(Math.floor(z / 20)); if (A) for (const e of A) { if (!e.P) continue; const u = z - e.z; if (u < 0 || u > e.L || Math.abs(x - e.x0 - e.m * u) > e.W / 2) continue; along(e.P, u, T0); if (T0.y > y) { y = T0.y; m = T0.m; o.f = e; } }
    const gk = t > 0 && t < 1 && !o.f ? .13 * 6 * t * (1 - t) / .34 * Math.sign(d) : 0, gz = this.slope(z) + m - gk * (this.cx(z + .5) - this.cx(z - .5)); o.y = this.base(z) + kerb + y; const n = 1 / Math.hypot(1, gk, gz); o.nx = -gk * n; o.nz = -gz * n; o.ny = n; o.lip = 0; o.off = 0; o.d = d; return o;
  }
  railsNear(p) { return this.rails.filter(r => r.a[2] < p[2] + 2 && r.a[2] + r.L > p[2] - 2); }
}
const T0 = {};
// ===== traffic and the race
export class Traffic {
  constructor(T, rides, rnd = Math.random) { this.T = T; this.rides = rides; this.rnd = rnd; this.cars = []; this.id = 0; this.next = 70; this.ev = []; }
  spawn(z, dir) { const c = { id: ++this.id, z, v: dir * (11 + this.rnd() * 5), d: dir > 0 ? -LANE : LANE, hue: this.rnd(), body: this.rnd() < .14 ? 3 : this.rnd() * 3 | 0, len: 4.3, h: 1.4, brake: 0, seen: new Set() }; if (c.body === 3) { c.len = 7.4; c.h = 2.8; } this.cars.push(c); return c; }
  step(dt, me) {
    const { T, cars } = this, z = me.p[2]; if (cars.length < T.D.cars + 2 && z < T.len - 150 && this.next-- < 0) { this.next = 12 + this.rnd() * 30; const dir = this.rnd() < .5 ? 1 : -1, q = z + (dir > 0 ? 130 : 250) + this.rnd() * 60; if (!cars.some(c => Math.abs(c.z - q) < 22 && c.v * dir > 0)) this.spawn(q, dir); }
    for (const c of cars) { const v = c.brake > 0 ? 0 : c.v; c.brake = Math.max(0, c.brake - dt); c.now = (c.now ?? c.v) + clamp(v - (c.now ?? c.v), -14 * dt, 14 * dt); const f = cars.find(o => o !== c && o.d === c.d && (o.z - c.z) * Math.sign(c.v) > 0 && Math.abs(o.z - c.z) < 11); if (f) c.now = Math.sign(c.v) * Math.min(Math.abs(c.now), Math.abs(f.now ?? 0)); c.z += c.now * dt;
      for (const r of this.rides) { const dz = r.p[2] - c.z, dx = r.p[0] - T.cx(r.p[2]) - c.d; if (Math.abs(dz) > c.len / 2 + .45 || r.mode === 'bail') { continue; } const h = r.p[1] - T.base(r.p[2]); if (Math.abs(dx) < 1.18) { if (h > c.h - .15) { if (!c.seen.has(r)) { c.seen.add(r); r.trick('over', 500); this.ev.push({ k: 'over', r }); } } else if (!(r.safeT > 0)) { r.v[2] = r.v[2] * .25 + c.now * .5; { const o = Math.sign(dx || 1); r.p[0] += o * (1.55 - Math.abs(dx)); r.v[0] += o * 3.4; } /* thrown to the side, never under the car */ c.brake = 2.2; r.fall('car'); this.ev.push({ k: 'car', r }); } } else if (Math.abs(dx) < 1.95 && !c.seen.has(r) && r.speed > 9) { c.seen.add(r); this.ev.push({ k: 'near', r }); if (r.me) r.near(); } } }
    this.cars = cars.filter(c => c.z > z - 45 && c.z < z + 360 && c.z > -40 && c.z < T.len + 90);
    for (let i = 0; i < this.rides.length; i++) for (let j = 0; j < i; j++) { const a = this.rides[i], b = this.rides[j]; if (a.mode === 'bail' || b.mode === 'bail' || a.mode === 'grind' || b.mode === 'grind') continue; const dx = a.p[0] - b.p[0], dz = a.p[2] - b.p[2]; if (Math.abs(dz) < 1.1 && Math.abs(dx) < .8 && Math.abs(a.p[1] - b.p[1]) < 1) { const k = (.8 - Math.abs(dx)) * 5 * dt * (Math.sign(dx) || 1); a.p[0] += k; b.p[0] -= k; } }
    for (const r of this.rides) { r.draft = 0; for (const o of this.rides) { const dz = o.p[2] - r.p[2]; if (o !== r && dz > 1 && dz < 9 && Math.abs(o.p[0] - r.p[0]) < 1.3) r.draft = 1; } }
  }
}
// a rival: picks a clear line, grinds what is on the way, jumps
export class Racer {
  constructor(r, k, TR) { this.r = r; this.k = k; this.TR = TR; this.I = { x: 0 }; this.lane = r.p[0]; this.t = r.rnd(); this.goal = null; r.bot = true; }
  free(d, z, v) { const T = this.r.T, far = 7 + v * 1.7; let m = far; for (const e of T.solid) { if (e.z > z + far) break; if (!e.P || e.z + e.L < z - 1 || e.k === 'ramp' || e.k === 'stairs' || e === this.goal?.e) continue; if (Math.abs(e.d - d) < e.W / 2 + .75) m = Math.min(m, Math.max(0, e.z - z)); } for (const c of this.TR.cars) { const dz = c.z - z, cl = v - c.now; if (dz > -3 && Math.abs(c.d - d) < 1.5) { const tt = dz / Math.max(.5, cl); if (dz < 6 || tt < 2.6 && cl > 0) m = Math.min(m, Math.max(0, tt * v * .8)); } } return m; }
  think(dt) {
    const r = this.r, I = this.I, T = r.T, p = r.p, v = Math.max(5, r.speed), d = p[0] - T.cx(p[2]); I.flip = null; I.tap = false; I.jump = I.down = I.grind = false; I.grab = null; I.up = I.tuck = true; I.x = 0;
    if (r.mode === 'grind' || r.mode === 'bail') { this.goal = null; return I; } if (r.mode === 'air') { r.wantGrind = !!this.goal; if (!this.goal && !this.done && r.air > .06 && r.v[1] > 1.2 + T.slope(p[2]) * v) { this.done = 1; if (r.rnd() < .8) I.flip = ['kick', 'heel', 'shove', 'tre'][r.rnd() * 3.4 | 0]; } return I; } this.done = 0;
    this.t -= dt; if (this.goal && this.goal.a[2] < p[2]) this.goal = null; if (!this.goal && this.t < .1 && r.rnd() < .012) { const q = T.rails.find(q => q.a[2] > p[2] + v * .9 && q.a[2] < p[2] + v * 2.2 && q.dir[1] < .1 && Math.abs(q.e.d - d) < 4 && q.e.k !== 'stairs' && q.e.k !== 'ramp'); if (q && this.free(q.a[0] - T.cx(q.a[2]), p[2], v) > q.a[2] - p[2] - 2) this.goal = q; }
    if (this.goal) { this.lane = this.goal.a[0] - T.cx(this.goal.a[2]); const dz = this.goal.a[2] - p[2]; if (dz < v * .3 && Math.abs(this.lane - d) < .45) { I.tap = true; r.ch = .75; } else if (dz < v * .12) this.goal = null; }
    else if (this.t < 0) { this.t = .16 + r.rnd() * .1; let b = -1, w = this.lane; for (let q = -8.4; q <= 8.41; q += 1.2) { const f = this.free(q, p[2], v) - Math.abs(q - d) * 1.1 - Math.abs(q - this.lane) * .5 - (Math.abs(q) > 5 ? 1.5 : 0); if (f > b) { b = f; w = q; } } this.lane = w; }
    const e = this.lane - d; I.x = clamp(-e * .9, -1, 1); I.down = this.free(d, p[2], v) < v * .28 && !this.goal; if (I.down && r.speed > 5) { const s = T.solid.find(s => s.P && s.z > p[2] && s.z < p[2] + v * .3 && Math.abs(s.d - d) < s.W / 2 + .4 && s.y0 < .6 && s.y0 > 0); if (s) { I.down = false; r.ch = .9; I.tap = true; } } else if (r.rnd() < dt * .12 && r.speed > 9) { r.ch = .6; I.tap = true; } return I;
  }
}
