// The shape of the snow. One height function per slope: the picture and the physics both read it. z runs downhill, right is -x.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const S = Math.sin, PI = Math.PI, CELL = 40, rng = s => () => { s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
// kick: ramp L long, H high, then a table and a landing. roll: a wave across the slope. mog: field of bumps. rail: at height h above the snow.
const K = (z, x, w, L, H, tab, lan) => ({ k: 'kick', z, x, w, L, H: H * 1.38, tab: tab * 1.1, lan: lan * 1.25 }), roll = (z, L, H) => ({ k: 'roll', z, L, H }), mog = (z, L, A) => ({ k: 'mog', z, L, A }), rail = (z, x, L, h, up = 0) => ({ k: 'rail', z, x, L, h, up });
export const RUNS = {
  free: [
    { id: 'sudo', len: 610, w: 13, g: .27, bend: [[5, 70, 0]], sky: 'day', f: [K(62, 0, 6, 9, 1.7, 9, 13), rail(112, 3.6, 12, .55), rail(112, -3.6, 12, .55), mog(142, 40, .42), K(208, 4, 5, 10, 2.2, 12, 15), K(208, -4, 5, 9, 1.6, 9, 14), rail(268, 0, 16, .7), K(312, 0, 7, 11, 2.6, 14, 18), rail(382, 4, 12, .5), rail(382, -4, 14, .8), K(424, 0, 6, 10, 2.1, 11, 16), K(498, 0, 8, 13, 3.4, 18, 22)] },
    { id: 'night', len: 690, w: 14, g: .29, bend: [[8, 80, 1]], sky: 'night', f: [K(58, 0, 7, 10, 2.1, 11, 15), rail(110, 0, 15, .6), K(150, 4.5, 5, 10, 2.4, 13, 16), K(150, -4.5, 5, 10, 2.4, 13, 16), rail(214, 4, 13, .7), rail(214, -4, 13, .7), K(262, 0, 7, 12, 2.9, 16, 20), mog(326, 44, .5), rail(384, 0, 18, .8), K(436, 0, 7, 12, 3.1, 17, 20), K(520, 0, 8, 14, 3.9, 21, 25)] },
  ],
  cross: [
    { id: 'fjord', len: 900, w: 9, g: .25, berm: 9, bend: [[20, 62, 0], [6, 31, 2]], sky: 'day', gold: 47, f: [roll(50, 12, 1), roll(64, 12, 1.1), roll(78, 12, 1.2), K(150, 0, 18, 9, 1.7, 9, 14), roll(230, 14, 1.4), roll(248, 14, 1.4), K(330, 0, 18, 10, 2.2, 12, 16), mog(420, 34, .3), K(500, 0, 18, 9, 1.8, 10, 14), roll(570, 13, 1.3), roll(585, 13, 1.3), roll(600, 13, 1.3), K(690, 0, 18, 11, 2.6, 14, 18), K(815, 0, 18, 10, 2.2, 13, 18)] },
    { id: 'dusk', len: 1050, w: 8.5, g: .28, berm: 10, bend: [[26, 58, 1], [7, 27, 0]], sky: 'dusk', gold: 52, f: [K(60, 0, 18, 9, 1.6, 8, 13), roll(130, 12, 1.4), roll(143, 12, 1.4), K(215, 0, 18, 10, 2.3, 13, 17), K(330, 0, 18, 8, 1.6, 8, 13), roll(400, 15, 1.7), roll(418, 15, 1.7), roll(436, 15, 1.7), K(530, 0, 18, 11, 2.7, 15, 19), mog(620, 36, .34), K(720, 0, 18, 9, 1.9, 10, 15), roll(800, 14, 1.6), roll(817, 14, 1.6), K(940, 0, 18, 12, 3, 17, 21)] },
  ],
  ava: [
    { id: 'white', len: 1e9, w: 17, g: .3, bend: [[13, 75, 0], [5, 33, 1]], sky: 'day', wild: 1, seed: 11 },
    { id: 'storm', len: 1e9, w: 16, g: .33, bend: [[18, 70, 2], [6, 29, 0]], sky: 'storm', wild: 1.35, seed: 47 },
  ],
};
export class Slope {
  constructor(D) { this.D = D; this.w = D.w; this.len = D.len; this.cells = new Map(); this.ph = D.bend.reduce((s, [a, , p]) => s + a * S(p), 0); }
  cx(z) { let x = -this.ph; for (const [a, l, p] of this.D.bend) x += a * S(z / l + p); return x * ss(10, 90, z); }
  cell(i) { let c = this.cells.get(i); if (c) return c; const D = this.D; c = { f: [], o: [] }; if (D.f) c.f = D.f.filter(f => Math.floor(f.z / CELL) === i); this.cells.set(i, c); this.dress(i, c); if (this.cells.size > 60) for (const k of this.cells.keys()) if (k < i - 12) this.cells.delete(k); return c; }
  // trees beyond the edge of every run; on the avalanche run also things to avoid, jump over or pick up
  dress(i, c) {
    const D = this.D, r = rng(i * 7919 + (D.seed || D.len | 0)), z0 = i * CELL, add = (k, d, z, r0, h, o) => c.o.push({ k, x: this.cx(z) + d, z, r: r0, h, id: `${i}:${c.o.length}`, a: r() * 6.28, s: .8 + r() * .55, ...o });
    for (let n = 0; n < 15; n++) { const s = n % 2 ? 1 : -1, z = z0 + r() * CELL, d = this.w + 3.5 + r() * r() * 34; add(r() < .88 ? 'tree' : 'rock', s * d, z, .55, 5); }
    if (!D.wild || i < 2) return; const k = Math.min(1, i / 28) * D.wild, lane = (r() - .5) * this.w * 1.2, far = d => Math.abs(d - lane) > 3.2;
    for (let n = 0; n < 2 + k * 6; n++) { const d = (r() * 2 - 1) * this.w * .95; if (far(d)) add(r() < .66 ? 'tree' : 'rock', d, z0 + r() * CELL, .5, r() < .5 ? 4 : 1); }
    if (r() < .5) add('log', lane, z0 + 12 + r() * 12, 2.2, .75, { a: 0, s: 1 }); else if (r() < .62) c.f.push({ ...K(z0 + 10, this.cx(z0 + 14) + lane, 5, 8, 1.5 + r() * .8, 7, 13), abs: 1 }); if (r() < .3 + k * .3) add('pen', (r() - .5) * this.w, z0 + r() * CELL, .6, .9, { v: (r() < .5 ? -1 : 1) * (2 + r() * 3) }); for (let n = 0; n < 3; n++) add('fish', lane + S(n) * .6, z0 + 26 + n * 4, 1.2, 9);
  }
  near(z, f) { const i = Math.floor(z / CELL); for (let k = i - 1; k <= i; k++) if (k >= 0) for (const q of this.cell(k).f) f(q); }
  things(z, f) { const i = Math.floor(z / CELL); for (let k = i - 1; k <= i + 1; k++) if (k >= 0) for (const q of this.cell(k).o) f(q); }
  fx(f) { return f.abs ? f.x : this.cx(f.z + (f.L || 0)) + f.x; }
  h(x, z) {
    const D = this.D, c = this.cx(z), d = x - c, off = Math.abs(d) - this.w; let y = -D.g * z + S(z / 47) * 1.1 * ss(20, 80, z) + (z < 0 ? D.g * z * .75 : 0); const e = z - D.len; if (e > 0) y += D.g * (e < 50 ? e * e / 100 : e - 25);
    if (off > 0) y += off < 10 ? off * off * .035 : 3.5 + (off - 10) * .5 - Math.max(0, off - 30) * .3;
    if (D.berm) { const k = (this.cx(z + 6) - 2 * c + this.cx(z - 6)) / 36; y -= clamp(k * D.berm * d, -1.9, 1.9) * ss(0, this.w, Math.abs(d)); }
    const i = Math.floor(z / CELL); for (let k = i - 1; k <= i; k++) if (k >= 0) for (const f of this.cell(k).f) { const u = z - f.z; if (u < 0) continue;
      if (f.k === 'kick') { const T = f.L + f.tab + f.lan; if (u >= T) continue; const a = Math.abs(x - this.fx(f)); if (u < f.L) y += f.H * (u / f.L) ** 2 * (1 - ss(f.w / 2, f.w / 2 + .5, a)); else y += f.H * .55 * (1 - ss(f.L + f.tab, T, u)) * (1 - ss(f.w / 2 + .5, f.w / 2 + 4, a)); }
      else if (f.k === 'roll') { if (u < f.L) y += f.H * S(PI * u / f.L) ** 2; } else if (f.k === 'mog') { if (u < f.L) y += f.A * S(x * 1.45) * S(u * .82) * ss(0, 6, u) * ss(0, 6, f.L - u) * (1 - ss(this.w - 3, this.w, Math.abs(d))); } }
    return y;
  }
  // looks back uphill only: seen from the lip, the drop behind a jump is not part of the ramp
  n(x, z, o) { const e = .22, a = (this.h(x + e, z) - this.h(x - e, z)) / (2 * e), b = (this.h(x, z) - this.h(x, z - e)) / e, l = Math.hypot(a, b, 1); o[0] = -a / l; o[1] = 1 / l; o[2] = -b / l; return o; }
  rail(f) { return f.r ??= (() => { const x = this.fx(f), y0 = this.h(x, f.z) + f.h, y1 = this.h(x, f.z + f.L) + f.h; return { x, z0: f.z, z1: f.z + f.L, y0, y1, k: (y1 - y0) / f.L }; })(); }
}
