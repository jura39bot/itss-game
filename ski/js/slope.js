// The shape of the snow. One height function per slope: the picture and the physics both read it. z runs downhill, right is -x.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const S = Math.sin, PI = Math.PI, CELL = 40, rng = s => () => { s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
// kick: ramp L long, H high, then a table and a landing. roll: a wave across the slope. mog: field of bumps. rail: at height h above the snow.
// drop: a cliff, H lower from there on. can: rock walls on both sides, w wide. trees: a wood on the run itself.
const K = (z, x, w, L, H, tab, lan) => ({ k: 'kick', z, x, w, L, H, tab, lan }), roll = (z, L, H) => ({ k: 'roll', z, L, H }), mog = (z, L, A) => ({ k: 'mog', z, L, A }), rail = (z, x, L, h, up = 0) => ({ k: 'rail', z, x, L, h, up }), drop = (z, H) => ({ k: 'drop', z, H }), can = (z, L, w, H = 13) => ({ k: 'can', z, L, w, H });
const F = (z, x, dx = 0, y = 0) => ({ k: 'fish', z, x, dx, y }), all = 40;
export const RUNS = {
  down: [
    { id: 'peak', len: 2450, w: 15, pow: 30, g: .47, berm: 5, open: 3, bend: [[34, 135, 0], [9, 58, 2]], sky: 'day', gold: 74, f: [K(130, 0, 11, 13, 2.5, 34, 44), F(200, -4, 1.6), roll(330, 26, 1.7), roll(358, 26, 1.9), can(430, 260, 9.5), F(480, -5, 2.4), K(585, 0, 9, 13, 2.7, 34, 46), drop(790, 8), F(870, 3, -1.5), K(980, -6, 8, 13, 2.3, 32, 44), K(980, 6, 8, 14, 3, 40, 52), F(1120, 0, 1), drop(1340, 11), roll(1460, 28, 2), roll(1490, 28, 2), K(1590, 0, all, 14, 2.8, 38, 52), can(1700, 300, 8.5, 17), F(1760, 4, -2), K(1880, 0, 8, 13, 2.6, 34, 48), F(2060, -3, 1.4), K(2140, 0, all, 15, 3.4, 48, 60)], wood: [[1120, 1320, 2]] },
    { id: 'valley', len: 2700, w: 14, pow: 28, g: .52, berm: 6, open: 2, bend: [[44, 150, 1], [11, 60, 0]], sky: 'dusk', gold: 79, f: [K(120, 0, 11, 13, 2.4, 32, 44), can(230, 330, 8.5, 18), F(300, 5, -2.4), roll(440, 26, 2), roll(468, 26, 2), drop(660, 10), F(740, -4, 2), K(860, 0, all, 14, 2.8, 40, 52), F(1000, 0, 1.4), drop(1290, 9), K(1420, -6, 8, 13, 2.4, 32, 46), K(1420, 6, 8, 14, 3.1, 42, 54), can(1560, 260, 9, 15), F(1620, -4, 2), drop(1920, 12), F(2010, 2, -1.2), roll(2120, 28, 2.2), roll(2150, 28, 2.2), roll(2180, 28, 2.2), K(2360, 0, all, 15, 3.5, 50, 64)], wood: [[1040, 1240, 3]] },
  ],
  free: [
    { id: 'sudo', len: 1080, w: 14, pow: 16, g: .33, bend: [[8, 120, 0]], sky: 'day', f: [K(100, 0, 8, 12, 2.3, 24, 34), rail(196, 4, 20, .55), rail(196, -4, 20, .55), K(268, 0, 9, 12, 2.6, 28, 38), mog(368, 50, .4), K(462, 5, 7, 13, 2.9, 32, 42), K(462, -5, 7, 12, 2.2, 24, 36), rail(570, 0, 26, .7), K(650, 0, 9, 14, 3.2, 36, 46), rail(768, 5, 20, .5), rail(768, -5, 24, .8), K(850, 0, 10, 15, 3.8, 42, 54)] },
    { id: 'night', len: 1200, w: 15, pow: 16, g: .34, bend: [[12, 140, 1]], sky: 'night', f: [K(100, 0, 9, 12, 2.6, 26, 36), rail(198, 0, 24, .6), K(272, 5.5, 7, 13, 2.8, 32, 42), K(272, -5.5, 7, 13, 3.1, 34, 44), rail(396, 4.5, 22, .7), rail(396, -4.5, 22, .7), K(476, 0, 9, 14, 3.3, 38, 48), mog(602, 50, .45), K(704, 0, 9, 14, 3.5, 40, 50), rail(828, 0, 28, .8), K(926, 0, 11, 16, 4.3, 48, 62)] },
  ],
  cross: [
    { id: 'fjord', len: 1500, w: 10, g: .37, berm: 10, bend: [[30, 100, 0], [9, 50, 2]], sky: 'day', gold: 51, f: [roll(100, 18, 1.1), roll(120, 18, 1.2), roll(140, 18, 1.3), K(240, 0, all, 11, 1.8, 22, 34), roll(370, 22, 1.5), roll(396, 22, 1.5), K(520, 0, all, 12, 2.2, 28, 40), F(660, 3, -1.4), mog(740, 40, .26), K(850, 0, all, 11, 1.9, 24, 36), roll(970, 20, 1.5), roll(992, 20, 1.5), roll(1014, 20, 1.5), K(1130, 0, all, 13, 2.6, 34, 46), F(1240, -3, 1.4), K(1350, 0, all, 12, 2.3, 30, 42)] },
    { id: 'dusk', len: 1650, w: 9.5, g: .39, berm: 11, bend: [[38, 98, 1], [10, 46, 0]], sky: 'dusk', gold: 54, f: [K(110, 0, all, 11, 1.7, 20, 32), roll(230, 20, 1.5), roll(252, 20, 1.5), K(350, 0, all, 12, 2.3, 28, 40), F(460, 3, -1.4), K(550, 0, all, 11, 1.8, 22, 34), roll(660, 24, 1.8), roll(688, 24, 1.8), roll(716, 24, 1.8), K(850, 0, all, 13, 2.7, 34, 46), mog(990, 40, .28), F(1060, -3, 1.4), K(1140, 0, all, 11, 1.9, 24, 36), roll(1270, 22, 1.7), roll(1296, 22, 1.7), K(1460, 0, all, 14, 3, 40, 52)] },
  ],
  ava: [
    { id: 'white', len: 1e9, w: 18, g: .35, bend: [[22, 120, 0], [7, 52, 1]], sky: 'day', wild: 1, seed: 11 },
    { id: 'storm', len: 1e9, w: 17, g: .37, bend: [[30, 112, 2], [8, 46, 0]], sky: 'storm', wild: 1.35, seed: 47 },
  ],
};
export class Slope {
  constructor(D) { this.D = D; this.w = D.w; this.pow = D.pow || 0; this.len = D.len; this.cells = new Map(); this.drops = (D.f || []).filter(f => f.k === 'drop'); this.cans = (D.f || []).filter(f => f.k === 'can'); this.ph = D.bend.reduce((s, [a, , p]) => s + a * S(p), 0); }
  cx(z) { let x = -this.ph; for (const [a, l, p] of this.D.bend) x += a * S(z / l + p); return x * ss(10, 90, z); }
  wide(z) { let w = this.w; for (const f of this.cans) { const u = z - f.z; if (u > 0 && u < f.L) w += (f.w - w) * ss(0, 30, u) * (1 - ss(f.L - 30, f.L, u)); } return w; }
  cell(i) { let c = this.cells.get(i); if (c) return c; const D = this.D; c = { f: [], o: [] }; if (D.f) c.f = D.f.filter(f => Math.floor(f.z / CELL) === i); this.cells.set(i, c); this.dress(i, c); if (this.cells.size > 60) for (const k of this.cells.keys()) if (k < i - 12) this.cells.delete(k); return c; }
  // trees beyond the edge of every run; on the avalanche run also things to avoid, jump over or pick up
  dress(i, c) {
    const D = this.D, r = rng(i * 7919 + (D.seed || D.len | 0)), z0 = i * CELL, add = (k, d, z, r0, h, o) => c.o.push({ k, x: this.cx(z) + d, z, r: r0, h, id: `${i}:${c.o.length}`, a: r() * 6.28, s: .8 + r() * .55, ...o });
    const open = D.open || 0; for (let n = 0; n < 40; n++) { const s = n % 2 ? 1 : -1, z = z0 + r() * CELL, u = r(), P = this.pow, d = P && u < .2 ? this.w + 7 + u * 5 * (P - 7) : this.w + 4 + open + P + u ** 1.5 * 62, q = r(), a = r(); if (P && d < this.w + P && Math.abs(d - this.w - P * (.5 + .3 * S(z / 41 + s))) < 4.5) continue; /* a free line always runs through the powder */ if (this.wide(z) < this.w - 1.5 && d < this.w + 9) continue; if (S(z * .021 + s * 2) + S(z * .057) * .6 < -.75 && d < this.w + 22) continue; add(q < .93 ? 'tree' : 'rock', s * d, z, .5, 6, { v: a }); }
    for (const f of D.f || []) if (f.k === 'fish' && Math.floor(f.z / CELL) === i) for (let n = 0; n < 5; n++) add('fish', f.x + (f.dx || 0) * n, f.z + n * 7, 1.2, 9, { y: f.y || 0 }); if (D.wood && i > 4 && i * CELL < D.len - 90) for (const [a, b, n] of D.wood) if (z0 >= a && z0 < b) for (let q = 0; q < n; q++) { const z = z0 + r() * CELL, d = (r() * 2 - 1) * this.w; if (Math.abs(d - S(z / 38) * this.w * .45) > 4.4) add('tree', d, z, .5, 6); }
    if (!D.wild || i < 4) return; const k = Math.min(1, i / 28) * D.wild, lane = (r() - .5) * this.w * 1.2, far = d => Math.abs(d - lane) > 4;
    for (let n = 0; n < 1.6 + k * 4.2; n++) { const d = (r() * 2 - 1) * this.w * .95; if (far(d)) add(r() < .66 ? 'tree' : 'rock', d, z0 + r() * CELL, .5, r() < .5 ? 4 : 1); }
    if (r() < .5) add('log', lane, z0 + 12 + r() * 12, 2.2, .75, { a: 0, s: 1 }); else if (r() < .62) c.f.push({ ...K(z0 + 8, this.cx(z0 + 14) + lane, 7, 10, 1.7 + r() * .9, 22, 30), abs: 1 }); if (r() < .3 + k * .3) add('pen', (r() - .5) * this.w, z0 + r() * CELL, .6, .9, { v: (r() < .5 ? -1 : 1) * (2 + r() * 3) }); for (let n = 0; n < 3; n++) add('fish', lane + S(n) * .6, z0 + 26 + n * 4, 1.2, 9);
  }
  near(z, f) { const i = Math.floor(z / CELL); for (let k = i - 3; k <= i; k++) if (k >= 0) for (const q of this.cell(k).f) f(q); }
  things(z, f) { const i = Math.floor(z / CELL); for (let k = i - 1; k <= i + 1; k++) if (k >= 0) for (const q of this.cell(k).o) f(q); }
  fx(f) { return f.abs ? f.x : this.cx(f.z + (f.L || 0)) + f.x; }
  h(x, z) {
    const D = this.D, c = this.cx(z), d = x - c, W = this.wide(z), off = Math.abs(d) - W; let y = -D.g * z + S(z / 47) * 1.1 * ss(20, 80, z) + (z < 0 ? D.g * z * .75 : 0); const e = z - D.len; if (e > 0) y += D.g * (e < 50 ? e * e / 100 : e - 25);
    for (const f of this.drops) if (z > f.z) y -= f.H * Math.min(1, (z - f.z) / 3) - (z - f.z < 1 ? 0 : 0); for (const f of this.cans) { const u = z - f.z; if (u > 0 && u < f.L && off > 0) y += f.H * ss(0, 30, u) * (1 - ss(f.L - 30, f.L, u)) * (Math.min(1, off / 8) ** 1.7); }
    if (off > 0 && this.pow) { const q = Math.max(0, off - this.pow); y += ss(0, 9, off) * (.35 + off * .045 + (S(z / 19 + d * .13) * .55 + S(z / 7.3 - d * .31) * .16) * ss(2, 12, off)) + (q < 10 ? q * q * .05 : 5 + (q - 10)) * (.08 + .5 * S(z / 210 + (d > 0 ? 1.2 : 4))); } // past the powder the mountain climbs, or falls away into the valley
    else if (off > 0) y += off < 10 ? off * off * .035 : 3.5 + (off - 10) * .5 - Math.max(0, off - 30) * .3;
    if (D.berm) { const k = (this.cx(z + 6) - 2 * c + this.cx(z - 6)) / 36; y -= clamp(k * D.berm * d, -1.9, 1.9) * ss(0, this.w, Math.abs(d)); }
    const i = Math.floor(z / CELL); for (let k = i - 3; k <= i; k++) if (k >= 0) for (const f of this.cell(k).f) { const u = z - f.z; if (u < 0) continue;
      if (f.k === 'kick') { const T = f.L + f.tab + f.lan; if (u >= T) continue; const a = Math.abs(x - this.fx(f)); if (u < f.L) y += f.H * (u / f.L) ** 2 * (1 - ss(f.w / 2, f.w / 2 + .5, a)); else y += f.H * .55 * (1 - ss(f.L + f.tab, T, u)) * (1 - ss(f.w / 2 + .5, f.w / 2 + 4, a)); }
      else if (f.k === 'roll') { if (u < f.L) y += f.H * S(PI * u / f.L) ** 2; } else if (f.k === 'mog') { if (u < f.L) y += f.A * S(x * 1.45) * S(u * .82) * ss(0, 6, u) * ss(0, 6, f.L - u) * (1 - ss(W - 3, W, Math.abs(d))); } }
    return y;
  }
  // looks back uphill only: seen from the lip, the drop behind a jump is not part of the ramp
  n(x, z, o) { const e = .22, a = (this.h(x + e, z) - this.h(x - e, z)) / (2 * e), b = (this.h(x, z) - this.h(x, z - e)) / e, l = Math.hypot(a, b, 1); o[0] = -a / l; o[1] = 1 / l; o[2] = -b / l; return o; }
  rail(f) { return f.r ??= (() => { const x = this.fx(f), y0 = this.h(x, f.z) + f.h, y1 = this.h(x, f.z + f.L) + f.h; return { x, z0: f.z, z1: f.z + f.L, y0, y1, k: (y1 - y0) / f.L }; })(); }
}
