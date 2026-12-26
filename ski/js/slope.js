// The shape of the snow. One height function per slope: the picture and the physics both read it. z runs downhill, right is -x.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const S = Math.sin, PI = Math.PI, CELL = 40, rng = s => () => { s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
// kick: ramp L long, H high, then a table and a landing. roll: a wave across the slope. mog: field of bumps. rail: at height h above the snow.
// drop: a cliff, H lower from there on. can: rock walls on both sides, w wide. trees: a wood on the run itself.
const K = (z, x, w, L, H, tab, lan) => ({ k: 'kick', z, x, w, L, H, tab, lan }), roll = (z, L, H) => ({ k: 'roll', z, L, H }), mog = (z, L, A) => ({ k: 'mog', z, L, A }), rail = (z, x, L, h, up = 0) => ({ k: 'rail', z, x, L, h, up }), drop = (z, H) => ({ k: 'drop', z, H }), can = (z, L, w, H = 13) => ({ k: 'can', z, L, w, H });
const F = (z, x, dx = 0, y = 0) => ({ k: 'fish', z, x, dx, y }), all = 40;
export const RUNS = {
  down: [], // written below, chapter by chapter
  free: [
    { id: 'sudo', len: 1080, w: 14, pow: 16, g: .33, bend: [[8, 120, 0]], sky: 'day', f: [K(100, 0, 8, 12, 2.3, 24, 34), rail(196, 4, 20, .55), rail(196, -4, 20, .55), K(268, 0, 9, 12, 2.6, 28, 38), mog(368, 50, .4), K(462, 5, 7, 13, 2.9, 32, 42), K(462, -5, 7, 12, 2.2, 24, 36), rail(570, 0, 26, .7), K(650, 0, 9, 14, 3.2, 36, 46), rail(768, 5, 20, .5), rail(768, -5, 24, .8), K(850, 0, 10, 15, 3.8, 42, 54)] },
    { id: 'night', len: 1200, w: 15, pow: 16, g: .34, bend: [[12, 140, 1]], sky: 'night', f: [K(100, 0, 9, 12, 2.6, 26, 36), rail(198, 0, 24, .6), K(272, 5.5, 7, 13, 2.8, 32, 42), K(272, -5.5, 7, 13, 3.1, 34, 44), rail(396, 4.5, 22, .7), rail(396, -4.5, 22, .7), K(476, 0, 9, 14, 3.3, 38, 48), mog(602, 50, .45), K(704, 0, 9, 14, 3.5, 40, 50), rail(828, 0, 28, .8), K(926, 0, 11, 16, 4.3, 48, 62)] },
  ],
  cross: [],
  ava: [
    { id: 'white', len: 1e9, w: 18, g: .35, bend: [[22, 120, 0], [7, 52, 1]], sky: 'day', wild: 1, seed: 11 },
    { id: 'storm', len: 1e9, w: 17, g: .37, bend: [[30, 112, 2], [8, 46, 0]], sky: 'storm', wild: 1.35, seed: 47 },
  ],
};
// ===== the long runs: chapters one after the other. Each gets the run D, the height it starts at and a side m (1 or -1), and gives back its length.
// zones: names shown on the way. acts: animals and surprises, played by wild.js. ice: slippery blue snow. cave: a canyon with a roof.
const jump = (D, z, x = 0, big = 1, ring = 1) => { const X = D.cross, L = X ? 12 : 13.5, H = (X ? 2.05 : 2.75) * big, q = K(z, x, X ? all : x ? 8 : 11, L, H, (X ? 27 : 36) * big, (X ? 40 : 48) * big); D.f.push(q); if (ring) D.f.push({ k: 'ring', z: z + L + 14, x, y: H + 28 * H / L - 1.6 }); }, act = (D, k, z, side, o) => D.acts.push({ k, z, side, ...o }), waves = (D, z, n, L = 27, H = 1.8) => { for (let i = 0; i < n; i++) D.f.push(roll(z + i * L, L - 1, D.cross ? H * .85 : H)); };
const PART = {
  open(D, z, m) { jump(D, z + 130); D.f.push(F(z + 250, -4 * m, 1.6)); waves(D, z + 320, 2); act(D, 'chamois', z + 210, m, { n: 4 }); act(D, 'marmot', z + 60, -m); act(D, 'marmot', z + 74, m); jump(D, z + 450, 0, .95); act(D, 'balloon', z + 420, -m); return 600; },
  wood(D, z, m) { D.wood.push([z + 60, z + 420, D.cross ? 1 : 2]); D.f.push(F(z + 150, 0, 1 * m), F(z + 330, -2 * m, 1)); act(D, 'stag', z + 90, m, { n: 3 }); act(D, 'hare', z + 210, -m); act(D, 'hare', z + 300, m); act(D, 'fox', z + 360, -m); act(D, 'bernard', z + 440, m); jump(D, z + 500); return 640; },
  cave(D, z, m) { waves(D, z + 25, 2, 25, 1.4); D.f.push({ ...can(z + 110, 320, D.cross ? 8 : 9, 17), cave: 1, tone: D.zones.length % 2 }, F(z + 190, -4 * m, 2), F(z + 330, 4 * m, -2)); act(D, 'bats', z + 165, m); act(D, 'bear', z + 455, m); jump(D, z + 570); return 710; },
  canyon(D, z, m) { D.f.push(can(z + 40, 320, D.cross ? 8 : 8.8, 18), F(z + 120, 4 * m, -2), F(z + 260, -4 * m, 2)); waves(D, z + 190, 2, 24, 1.3); act(D, 'eagle', z + 60, m); act(D, 'chamois', z + 380, -m, { n: 3 }); jump(D, z + 420, 0, 1.05); return 570; },
  village(D, z, m) { D.town.push([z + 30, z + 340]); act(D, 'bernard', z + 60, -m); jump(D, z + 110); D.f.push(F(z + 215, 3 * m, -1.4)); act(D, 'cow', z + 40, m, { n: 3 }); act(D, 'cow', z + 230, -m, { n: 2 }); jump(D, z + 270, 0, .95); act(D, 'balloon', z + 160, m); return 430; },
  cliffs(D, z, m) { D.f.push(drop(z + 60, D.cross ? 5 : 9), F(z + 130, 3 * m, -1.5), drop(z + 230, D.cross ? 6 : 11), drop(z + 400, D.cross ? 5 : 8)); act(D, 'chamois', z + 20, -m, { n: 5 }); act(D, 'eagle', z + 180, -m); act(D, 'marmot', z + 330, m); act(D, 'marmot', z + 345, -m); return 520; },
  ice(D, z, m) { D.f.push({ k: 'ice', z: z + 30, L: 330 }, F(z + 90, -4 * m, 2), F(z + 230, 4 * m, -2)); D.pens.push([z + 60, z + 350]); act(D, 'balloon', z + 200, m); act(D, 'bernard', z + 375, m); jump(D, z + 400, 0, 1.1); return 570; },
  yeti(D, z, m) { for (const [i, q] of [130, 250, 370].entries()) act(D, 'yeti', z + q, i % 2 ? -m : m); D.f.push(F(z + 180, 0, 1 * m), F(z + 300, 0, -1 * m)); waves(D, z + 410, 2); return 520; },
  park(D, z, m) { if (D.cross) { waves(D, z + 20, 3, 21, 1.5); jump(D, z + 120); D.f.push(mog(z + 260, 40, .27)); jump(D, z + 330, 0, 1.2); } else { jump(D, z + 40, -6, .9); jump(D, z + 40, 6, 1.1); jump(D, z + 220, 0, 1.25); waves(D, z + 390, 3); } act(D, 'fox', z + 200, m); act(D, 'stag', z + 330, -m, { n: 4 }); return 500; },
  end(D, z, m) { waves(D, z + 20, 3); D.f.push(F(z + 120, 0, 1 * m)); act(D, 'eagle', z + 60, m); jump(D, z + 220, 0, 1.3); return 420; },
};
const chain = (o, list) => { const D = { f: [], wood: [], town: [], pens: [], acts: [], zones: [], jura: 1, ...o }; let z = 0; list.split(' ').forEach((k, i) => { D.zones.push({ z, id: k }); z += PART[k](D, z, i % 2 ? -1 : 1); }); D.len = z; return D; };
RUNS.down = [
  chain({ id: 'peak', w: 15, pow: 30, g: .47, berm: 5, open: 3, bend: [[34, 135, 0], [9, 58, 2], [60, 610, 1]], sky: 'day', gold: 240 }, 'open wood cave cliffs village canyon yeti park ice cave wood cliffs park canyon end'),
  chain({ id: 'valley', w: 14, pow: 28, g: .52, berm: 6, open: 2, bend: [[44, 150, 1], [11, 60, 0], [70, 720, 2]], sky: 'dusk', gold: 255 }, 'open canyon village cliffs cave wood ice yeti cliffs park cave village canyon wood cliffs end'),
];
RUNS.cross = [
  chain({ id: 'fjord', cross: 1, w: 10, g: .37, berm: 10, bend: [[30, 100, 0], [9, 50, 2], [50, 560, 1]], sky: 'day', gold: 190 }, 'park cave cliffs open ice canyon village yeti park cave end'),
  chain({ id: 'dusk', cross: 1, w: 9.5, g: .39, berm: 11, bend: [[38, 98, 1], [10, 46, 0], [55, 640, 2]], sky: 'dusk', gold: 205 }, 'open cave park village cliffs yeti canyon wood ice cave park end'),
];
export class Slope {
  constructor(D) { this.D = D; this.w = D.w; this.pow = D.pow || 0; this.len = D.len; this.cells = new Map(); this.drops = (D.f || []).filter(f => f.k === 'drop'); this.cans = (D.f || []).filter(f => f.k === 'can'); this.caves = this.cans.filter(f => f.cave); this.ices = (D.f || []).filter(f => f.k === 'ice'); this.ph = D.bend.reduce((s, [a, , p]) => s + a * S(p), 0); }
  cx(z) { let x = -this.ph; for (const [a, l, p] of this.D.bend) x += a * S(z / l + p); return x * ss(10, 90, z); }
  wide(z) { let w = this.w; for (const f of this.cans) { const u = z - f.z; if (u > 0 && u < f.L) w += (f.w - w) * ss(0, 30, u) * (1 - ss(f.L - 30, f.L, u)); } return w; }
  // 0 in the open, 1 deep inside a cave
  inside(z) { for (const f of this.caves) { const u = z - f.z; if (u > 10 && u < f.L - 10) return ss(10, 40, u) * (1 - ss(f.L - 40, f.L - 10, u)); } return 0; }
  cave(z) { return this.caves.find(f => z > f.z + 14 && z < f.z + f.L - 14); }
  icy(z) { return this.ices.some(f => z > f.z && z < f.z + f.L); }
  // how far from the middle one may go. d: where the skier is now; whoever is above a cave stays above it
  lim(z, d) { const f = this.caves.length && this.cave(z); if (f && Math.abs(d) < this.wide(z) + 9) return this.wide(z) + 4.5; return this.pow ? this.w + this.pow + 5 : this.wide(z) + 13; }
  cell(i) { let c = this.cells.get(i); if (c) return c; const D = this.D; c = { f: [], o: [] }; if (D.f) c.f = D.f.filter(f => Math.floor(f.z / CELL) === i); this.cells.set(i, c); this.dress(i, c); if (this.cells.size > 60) for (const k of this.cells.keys()) if (k < i - 12) this.cells.delete(k); return c; }
  // trees beyond the edge of every run; on the avalanche run also things to avoid, jump over or pick up
  dress(i, c) {
    const D = this.D, r = rng(i * 7919 + (D.seed || D.len | 0)), z0 = i * CELL, add = (k, d, z, r0, h, o) => c.o.push({ k, x: this.cx(z) + d, z, r: r0, h, id: `${i}:${c.o.length}`, a: r() * 6.28, s: .8 + r() * .55, ...o });
    const open = D.open || 0; for (let n = 0; n < 40; n++) { const s = n % 2 ? 1 : -1, z = z0 + r() * CELL, u = r(), P = this.pow, d = P && u < .2 ? this.w + 7 + u * 5 * (P - 7) : this.w + 4 + open + P + u ** 1.5 * 62, q = r(), a = r(); if (P && d < this.w + P && Math.abs(d - this.w - P * (.5 + .3 * S(z / 41 + s))) < 4.5) continue; /* a free line always runs through the powder */ if (this.wide(z) < this.w - 1.5 && d < this.w + 9) continue; if (D.jura && s > 0 && z < 100 && d > this.w + 4) continue; /* the summit buildings */ if (D.town?.some(([a, b]) => z > a - 12 && z < b + 12) && d < this.w + 24) continue; if (S(z * .021 + s * 2) + S(z * .057) * .6 < -.75 && d < this.w + 22) continue; add(q < .93 ? 'tree' : 'rock', s * d, z, .5, 6, { v: a }); }
    for (const f of D.f || []) if (f.k === 'fish' && Math.floor(f.z / CELL) === i) for (let n = 0; n < 5; n++) add('fish', f.x + (f.dx || 0) * n, f.z + n * 7, 1.2, 9, { y: f.y || 0 }); if (D.wood && i > 4 && i * CELL < D.len - 90) for (const [a, b, n] of D.wood) if (z0 >= a && z0 < b) for (let q = 0; q < n; q++) { const z = z0 + r() * CELL, d = (r() * 2 - 1) * this.w; if (Math.abs(d - S(z / 38) * this.w * .45) > 4.4) add('tree', d, z, .5, 6); }
    for (const [a, b] of D.town || []) if (z0 + 20 > a && z0 + 20 < b) for (const s of [-1, 1]) { const o = this.pow ? 9 : 8; add('house', s * (this.w + o + r() * 3), z0 + 20 + r() * 5, 3.3, 7, { side: s, v: r() }); }
    for (const [a, b] of D.pens || []) if (z0 >= a && z0 < b) add('pen', (r() - .5) * this.w, z0 + r() * CELL, .6, .9, { v: (r() < .5 ? -1 : 1) * (2 + r() * 3) });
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
