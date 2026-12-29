// The streets, as numbers only. A course is a ribbon: z runs down along the street, d goes across it (left is +d), y is the height.
// The riding is worked out on the unrolled ribbon; world() lays it out in the town, with its hairpins and corners.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
export const DS = .5, BANK = 2.7, RIM = 1.7, G = 12.5, GU = 20, GD = 31; const PI = Math.PI;
// Flight. A plain parabola floats, so the bike comes down harder than it went up. v0: how fast the street itself goes down below it
export const fly = (y, vy, v0, t) => { const a = Math.max(0, vy - v0) / GU; if (t < a) return y + vy * t - GU * t * t / 2; const s = t - a; return y + vy * a - GU * a * a / 2 + (vy > v0 ? v0 : vy) * s - GD * s * s / 2; };
// how hard a ramp of height H throws the bike up (over the slope of the street) for a flight of T seconds
export const throwFor = (H, T) => { let a = 0, b = 24; for (let i = 0; i < 22; i++) { const v = (a + b) / 2; v / GU + Math.sqrt(2 * (H + v * v / 2 / GU) / GD) < T ? a = v : b = v; } return a; };
// side: what stands along the street: house, open1 / open-1 (nothing on that side: the view), roof (we ride over the roofs), pass (a covered passage), square
class Plan {
  constructor({ w = 2.7, g = .27, seed = 5 }) { Object.assign(this, { w, g, seed }); this.S = []; this.f = []; this.o = []; this.zones = []; this.z = 0; this.th = 0; this.r = rng(this.seed); }
  road(L, o = {}) { const z = this.z; this.S.push({ z, L, g: this.g, w: this.w, turn: 0, side: 'house', ...o }); this.z += L; return z; }
  // a corner. The street may never point back up the hill, so the side is turned over when needed
  bend(deg, m, R = 14, o = {}) { let a = deg * m; if (Math.abs(this.th + a) > 104) a = -a; this.th += a; const L = Math.abs(a) * PI / 180 * R / .72; this.road(L, { turn: a * PI / 180, bank: deg > 38 ? Math.min(1, .55 + deg / 200) : 0, g: Math.min(this.g, .29), ...o }); return Math.sign(a); }
  stairs(n, L = 9, o = {}) { for (let i = 0; i < n; i++) { this.road(L, { g: .66, st: 1, ...o }); if (i < n - 1) this.road(5.5, { g: .14, ...o }); } }
  // a ramp over the whole street, a table to fly over, a steep landing. k: size. o.gap: a road crosses below
  jump(k = 1, o = {}) { const L = 4.8 + k * 1.3, H = .8 + k * .5, s = o.s || {}; this.road(16, { g: this.g * .8, ...s }); const z = this.road(L, { g: .2, ...s }); this.f.push({ k: 'kick', z, L, H, T: .76 + k * .2, d: 0, w: 30, ...o }); this.road(12 + k * 9, { g: .3, ...s }); this.road(16 + k * 10, { g: .47, ...s }); this.f.push({ k: 'ring', z: z + L + 9 + k * 4, d: 0, x: 9 + k * 4, lip: z + L, H, a: 1.75 * H / L }); return z; }
  side(z, d, k = 1, w = 2.2) { const L = 4 + k, H = .6 + k * .4; this.f.push({ k: 'kick', z, L, H, T: .6 + k * .14, d, w }); }
  // a rail to slide along, beside the stairs: hop on
  rail(z, L, d) { this.f.push({ k: 'rail', z, L, d, H: .55 }); this.gold(z + 5, Math.max(2, Math.min(5, L / 6 | 0)), d, d, 5.5); }
  roll(z, n, L = 9, H = .72) { for (let i = 0; i < n; i++) this.f.push({ k: 'roll', z: z + i * L, L, H }); }
  drop(H) { this.f.push({ k: 'drop', z: this.z, H }); }
  gold(z, n = 5, a = 0, b = 0, gap = 5) { for (let i = 0; i < n; i++) this.o.push({ k: 'cog', z: z + i * gap, d: lerp(a, b, n > 1 ? i / (n - 1) : 0), r: 1.05, h: 2.2 }); }
  put(k, z, d, o = {}) { const Q = { box: [.62, 1.1], pot: [.42, .8], scoot: [.5, 1.05], table: [.55, .8], cone: [.3, .6], bin: [.42, 1.1], stall: [1.15, 2.2], barrel: [.42, .95] }[k]; this.o.push({ k, z, d, r: Q[0], h: Q[1], soft: k === 'box' || k === 'cone', a: this.r() * 6.28, v: this.r(), ...o }); }
  // things left along the walls: always on one side only, so there is a way through
  clutter(z, L, m, list = ['pot', 'box', 'scoot', 'bin', 'table']) { let q = z + 6 + this.r() * 6; while (q < z + L - 5) { const k = list[this.r() * list.length | 0]; if (k === 'box') for (let i = 0; i < 3; i++) this.put('box', q + i * .3, m * (this.w - .75 - i * .85), { up: 0 }); else this.put(k, q, m * (this.w - (k === 'pot' ? .42 : .6))); q += 13 + this.r() * 15; if (this.r() < .55) m = -m; } }
  zone(id) { this.zones.push({ z: this.z, id }); }
}
const PART = {
  start(p, m) { p.road(9, { g: .03, side: 'square', w: 4.4 }); p.road(12, { g: .5, side: 'square', w: 4.2 }); p.road(26, { w: 3.6 }); p.gold(30, 4); p.jump(.35); p.bend(55, m, 17); },
  alley(p, m) { let z = p.road(20); p.clutter(z, 22, m); m = p.bend(48, m, 13); z = p.road(26); p.gold(z + 4, 4, -1.2 * m, 1.2 * m); p.clutter(z, 26, -m, ['pot', 'box', 'table']); m = p.bend(62, -m, 13); z = p.road(20); p.side(z + 8, 0, .6, 3); p.road(22, { g: .36 }); p.bend(40, -m, 16); },
  stairs(p, m) { p.road(10); let z = p.z; p.stairs(3); p.rail(z + 5, 29, m * (p.w - .85)); p.road(8, { g: .16 }); m = p.bend(82, m, 13); z = p.road(8); { const a = p.z; p.stairs(4, 8); p.rail(a + 4, 18, -m * (p.w - .85)); p.rail(a + 28, 17, m * (p.w - .85)); } p.road(9, { g: .16 }); p.bend(74, -m, 14); },
  pins(p, m) { p.road(14); m = p.bend(95, m, 14); for (let i = 0; i < 3; i++) { const z = p.road(i === 1 ? 30 : 20); if (i === 1) { p.side(z + 9, 0, .8, 3.2); p.gold(z + 17, 3, 0, 0, 3); } else p.gold(z + 4, 3, -m, m); m = p.bend(172, -m, 15.5); } p.road(12); p.bend(84, -m, 15); },
  roofs(p, m) { p.road(10); p.drop(1.6); const s = { side: 'roof', w: 2.5 }; let z = p.road(24, { ...s, g: .2 }); p.gold(z + 6, 4); p.jump(.7, { s, gap: 'roof' }); p.bend(46, m, 20, { ...s, bank: .5 }); p.jump(.95, { s, gap: 'roof' }); p.road(10, s); p.drop(2.4); p.road(26, { g: .42 }); p.bend(60, -m, 15); },
  market(p, m) { p.road(10); const z = p.road(44, { side: 'square', w: 5.6, g: .17 }); for (const [a, d] of [[7, 4.3], [15, -4.3], [23, 4.3], [31, -4.3]]) p.put('stall', z + a, d * m, { a: 0 }); p.put('box', z + 18, 0); p.put('box', z + 18.2, .8); p.put('box', z + 26, -1.4); p.gold(z + 8, 6, 2 * m, -2 * m, 5); p.jump(1.05, { over: 'stall' }); p.bend(70, m, 15); },
  pass(p, m) { p.road(12); const s = { side: 'pass', w: 3 }; let z = p.road(18, { ...s, g: .3 }); p.gold(z + 5, 3, -1.5 * m, -1.8 * m); p.bend(50, m, 17, { ...s, bank: .85 }); z = p.road(22, { ...s, g: .3 }); p.roll(z + 2, 2); p.bend(50, -m, 17, { ...s, bank: .85 }); p.road(12, s); p.road(8, { g: .4 }); p.bend(56, m, 15); },
  cross(p, m) { p.road(14); p.gold(p.z + 3, 4); p.jump(1.3, { gap: 'cars' }); m = p.bend(66, m, 15); p.road(12); p.jump(.75, { gap: 'cars' }); p.bend(56, -m, 15); },
  walls(p, m) { p.road(10); for (let i = 0; i < 4; i++) { const z = p.road(20, { wall: i % 2 ? -m : m, w: 2.5 }); p.gold(z + 6, 3, (i % 2 ? -m : m) * 2.6, (i % 2 ? -m : m) * 2.6, 4); p.road(6); } p.jump(.6); p.bend(78, m, 14); },
  view(p, m) { m = p.bend(80, m, 16); const s = { side: 'open' + m, w: 3.1 }; let z = p.road(30, s); p.clutter(z, 30, -m, ['table', 'pot', 'bin']); p.roll(z + 12, 2); p.jump(.85, { s }); z = p.road(16, s); p.gold(z + 2, 4, 1, -1, 4); m = p.bend(150, -m, 16, { side: 'open' + m }); p.road(18); p.bend(60, -m, 15); },
  waves(p, m) { p.road(8); let z = p.road(48, { w: 3.1 }); p.roll(z + 2, 5); p.gold(z + 6.5, 5, 0, 0, 9); m = p.bend(76, m, 14); z = p.road(30, { w: 3 }); p.roll(z + 2, 3); p.jump(.8); p.bend(68, -m, 14); },
  end(p, m) { p.bend(Math.min(100, Math.abs(p.th)) || 30, p.th > 0 ? -1 : 1, 18); p.road(10); let z = p.z; p.stairs(5, 9, { w: 3.6 }); p.rail(z + 5, 26, 2.3); p.rail(z + 37, 26, -2.3); p.road(14, { w: 3.6 }); p.jump(1.65, { s: { w: 4.4 } }); void m; p.road(26, { w: 5, side: 'square', g: .15 }); p.len = p.z; p.road(90, { w: 7, side: 'square', g: .03 }); },
};
const TOWNS = [
  { id: 'costa', way: 'addcdadcabcda', w: 2.7, g: .35, seed: 11, sky: 'day', gold: 100, parts: 'start alley stairs market pins roofs cross view alley waves stairs walls end' },
  { id: 'fort', way: 'adacadaddcaaab', w: 2.6, g: .36, seed: 23, sky: 'mist', gold: 110, parts: 'start stairs pass pins alley cross walls market roofs stairs view pass waves end' },
  { id: 'cerro', way: 'addddaddacdccb', w: 2.55, g: .38, seed: 37, sky: 'dusk', gold: 115, parts: 'start walls alley roofs pins stairs waves cross alley view roofs pins market end' },
  { id: 'shell', way: 'abadcadbcdaddac', w: 2.6, g: .37, seed: 53, sky: 'night', gold: 120, parts: 'start alley cross pass walls stairs roofs pins market waves pass roofs cross stairs end' },
];
// way: one letter a part, found by a search that keeps the street from crossing itself. a b: first corner to the left or the right; c d: the same after turning back down the hill
export const plan = (o, way = o.way || '', all = 1) => { const p = new Plan(o), L = o.parts.split(' '); for (let i = 0; i < (all ? L.length : way.length); i++) { const c = 'abcd'.indexOf(way[i] || 'a'); if (c > 1 && Math.abs(p.th) > 25) p.bend(Math.abs(p.th), -Math.sign(p.th), 15); p.zone(L[i]); PART[L[i]](p, c % 2 ? -1 : 1); } return p; };
export const COURSES = TOWNS;
export class Course {
  constructor(D) {
    this.D = D; const p = plan(D); this.len = p.len; this.zones = p.zones; this.S = p.S; this.f = p.f; this.o = p.o.map((q, i) => ({ ...q, id: i })); const n = this.n = Math.ceil(p.z / DS) + 2, F = () => new Float32Array(n), raw = F(), w0 = F(), bk = F(); this.end = p.z - 6;
    const K = this.K = F(), Y = this.Y = F(), W = this.W = F(), B = this.B = F(), th = this.th = F(), X = this.X = F(), Z = this.Z = F(); this.ST = new Uint8Array(n); let s = 0; const S = p.S;
    for (let i = 0; i < n; i++) { const z = i * DS; while (s < S.length - 1 && z >= S[s].z + S[s].L) s++; const q = S[s], u = clamp((z - q.z) / q.L, 0, 1); raw[i] = q.g; w0[i] = q.w; this.ST[i] = q.st ? 1 : 0; const e = Math.min(1, Math.min(u, 1 - u) / .28); K[i] = q.turn / q.L / .72 * e * e * (3 - 2 * e) / 1; bk[i] = q.turn ? -Math.sign(q.turn) * (q.bank || 0) * ss(0, .24, u) * ss(1, .76, u) : q.wall ? q.wall * .95 * ss(0, .3, u) * ss(1, .7, u) : 0; }
    // an old street is never flat: long swells to float over and shorter ones that press the bike down. Not on stairs, squares and around ramps
    const wave = z => { const q = this.S[Math.min(this.S.length - 1, Math.max(0, S.findIndex(q => z < q.z + q.L)))]; if (z < 45 || z > p.len - 30 || !q || q.st || q.side === 'square' || q.side === 'roof' || this.f.some(k => k.k !== 'rail' && k.k !== 'ring' && z > k.z - 9 && z < k.z + (k.L || 0) + (k.k === 'kick' ? 26 : 6))) return 0; const a = D.seed, c = q.turn ? .55 : 1; return c * (.085 * Math.cos(z * .335 + a) + .062 * Math.cos(z * .59 + a * 2.3)); }; for (let i = 0; i < n; i++) raw[i] += wave(i * DS);
    const blur = (a, m) => { const b = F(); for (let i = 0; i < n; i++) { let t = 0, c = 0; for (let j = Math.max(0, i - m); j <= Math.min(n - 1, i + m); j++) { t += a[j]; c++; } b[i] = t / c; } return b; }, g = blur(raw, 3), w1 = blur(blur(w0, 8), 6), b1 = blur(bk, 3); this.g = g;
    for (let i = 0; i < n; i++) { W[i] = w1[i]; B[i] = b1[i]; if (!i) continue; Y[i] = Y[i - 1] - (g[i] + g[i - 1]) / 2 * DS; th[i] = th[i - 1] + K[i] * DS; const a = (th[i] + th[i - 1]) / 2; X[i] = X[i - 1] + Math.sin(a) * DS; Z[i] = Z[i - 1] + Math.cos(a) * DS; }
    this.rails = this.f.filter(q => q.k === 'rail'); this.drops = this.f.filter(q => q.k === 'drop'); this.kicks = this.f.filter(q => q.k === 'kick'); this.gaps = this.kicks.filter(q => q.gap).map(q => ({ ...q, a: q.z + q.L + 1.6, b: q.z + q.L + (q.gap === 'cars' ? 9.6 : 8.6), H: q.gap === 'cars' ? 3.4 : 2.6 })); this.rings = this.f.filter(q => q.k === 'ring'); 
    // puddles, where the stones are slippery
    this.wet = []; { const r = rng(D.seed * 7 + 1); for (let z = 85 + r() * 40; z < p.len - 60; z += 42 + r() * 50) { const L = 1.7 + r() * 1.3, q = this.seg(z), bad = [-5, 0, 5].some(e => { const s = this.seg(z + e); return s.st || s.side === 'roof' || s.side === 'pass'; }) || Math.abs(this.at(this.B, z)) > .02 || Math.abs(this.at(this.B, z + 4)) > .02 || this.f.some(k => k.k !== 'ring' && z > k.z - 7 && z < k.z + (k.L || 0) + 12); if (!bad) this.wet.push({ z, L, d: (r() * 2 - 1) * (q.w - 1.3), w: .75 + r() * .4, s: r() * 9 }); } }
    const cells = this.cells = []; const add = (k, q, a, b) => { for (let i = Math.max(0, Math.floor(a / 20)); i <= Math.floor(b / 20); i++) (cells[i] ??= { f: [], o: [] })[k].push(q); }; for (const q of this.f) if (q.k === 'kick' || q.k === 'roll') add('f', q, q.z, q.z + q.L); for (const q of this.o) add('o', q, q.z - 3, q.z + 3); for (const r of this.rings) { const q = this.kicks.find(q => Math.abs(q.z + q.L - r.lip) < .1), [vy, v0] = this.launch(q, 18); r.y = Math.max(this.base(r.z) + 2, fly(this.base(r.lip) + q.H, vy, v0, r.x / 18) + .9); }
  }
  // speed upwards at the edge of a ramp. m: 1 rolling off, more with a good push. A road below is always cleared, unless you come really slowly
  launch(q, u, m = 1) { const z = q.z + q.L, v0 = (this.base(z + 9) - this.base(z)) / 9 * u; let T = q.T * m * clamp(u / 16, .6, 1.08); if (q.gap && u > 8.6) T = Math.max(T, 11.4 / u); return [v0 + throwFor(q.H, T), v0]; }
  at(a, z) { const i = clamp(z / DS, 0, this.n - 1.001), k = i | 0, u = i - k; return a[k] + (a[k + 1] - a[k]) * u; }
  k(z) { return this.at(this.K, z); }
  seg(z) { let a = 0, b = this.S.length - 1; while (a < b) { const m = a + b + 1 >> 1; this.S[m].z <= z ? a = m : b = m - 1; } return this.S[a]; }
  // how far the street goes on the left (+1) or right (-1). Beside a banked corner it is wider: the wood climbs the wall
  wide(z, side) { const b = this.at(this.B, z), w = this.at(this.W, z); return w + (b * side > 0 ? RIM * Math.abs(b) : 0); }
  base(z) { let y = this.at(this.Y, z); for (const q of this.drops) if (z > q.z) y -= q.H; return y; }
  bank(d, z) { const b = this.at(this.B, z), a = Math.abs(b); if (a < .01) return 0; const w = this.at(this.W, z), q = clamp((Math.sign(b) * d + w * .3) / (w * 1.3 + RIM * a), 0, 1); return a * BANK * q * q; }
  h(d, z) { let y = this.base(z) + this.bank(d, z); const c = this.cells[Math.max(0, Math.floor(z / 20))]; if (c) for (const q of c.f) { const u = z - q.z; if (u < 0 || u > q.L) continue; if (q.k === 'kick') { const a = Math.abs(d - q.d) - q.w / 2; if (a < .3) y += q.H * (u / q.L) ** 1.75 * (1 - Math.max(0, a) / .3); } else y += q.H * Math.sin(PI * u / q.L) ** 2; } for (const q of this.gaps) if (z > q.a && z < q.b) y -= q.H; return y; }
  puddle(d, z) { for (const q of this.wet) if (Math.abs(z - q.z) < q.L && ((z - q.z) / q.L) ** 2 + ((d - q.d) / q.w) ** 2 < 1) return q; return null; }
  // what a wheel feels under it, on top of h(): the joints of the stones, the edges of the steps, the planks
  micro(d, z) { const i = Math.min(this.n - 1, Math.max(0, z / DS | 0)); if (this.ST[i]) return -.085 * Math.abs(Math.sin(z * PI)); if (Math.abs(this.bank(d, z)) > .15) return .008 * Math.sin(z * 5.1); return .016 * Math.sin(z * 3.7 + d * 2.1) + .013 * Math.sin(z * 6.3 - d * 3.7) + (Math.sin(z * 1.31 + d * .9) > .93 ? -.035 : 0); }
  hole(z) { return this.gaps.find(q => z > q.a - .1 && z < q.b); }
  things(z, f) { const c = this.cells[Math.max(0, Math.floor(z / 20))]; if (c) for (const q of c.o) f(q); }
  // from the ribbon to the town
  world(d, z, o = []) { const t = this.at(this.th, z); o[0] = this.at(this.X, z) + Math.cos(t) * d; o[1] = t; o[2] = this.at(this.Z, z) - Math.sin(t) * d; return o; }
}
