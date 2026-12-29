// The streets, as numbers only. A course is a ribbon: z runs down along the street, d goes across it (left is +d), y is the height.
// The riding is worked out on the unrolled ribbon; world() lays it out in the town, with its hairpins and corners.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
// GA: gravity in the air. LS: how far a looping shifts sideways between going in and coming out, LW: half its width
export const DS = .5, BANK = 3, RIM = 1.7, GA = 21, LS = 1.9, LW = 1.5; export const TUB = 3.2; const PI = Math.PI;
// side: what stands along the street: house, open1 / open-1 (nothing on that side: the view), roof (we ride over the roofs), pass (a covered passage), square
class Plan {
  constructor({ w = 7, g = .22, seed = 5 }) { Object.assign(this, { w, g, seed }); this.S = []; this.f = []; this.o = []; this.mv = []; this.zones = []; this.z = 0; this.th = 0; this.r = rng(this.seed); }
  road(L, o = {}) { const z = this.z; this.S.push({ z, L, g: this.g, w: this.w, turn: 0, side: 'house', ...o }); this.z += L; return z; }
  // a sweeping corner. The street may never point back up the hill, so the side is turned over when needed
  bend(deg, m, R = 52, o = {}) { let a = deg * m; if (Math.abs(this.th + a) > 104) a = -a; this.th += a; const L = Math.abs(a) * PI / 180 * R / .72; this.road(L, { turn: a * PI / 180, bank: deg > 30 ? Math.min(1, .6 + deg / 250) : 0, g: Math.min(this.g, .2), ...o }); return Math.sign(a); }
  stairs(n, L = 22, o = {}) { for (let i = 0; i < n; i++) { this.road(L, { g: .44, st: 1, ...o }); if (i < n - 1) this.road(9, { g: .12, ...o }); } }
  // a ramp over the whole street, a table to fly over, a long steep landing. k: size. o.gap: a road crosses below
  jump(k = 1, o = {}) { const L = 10 + k, H = 1.2 + k * .5, s = o.s || {}; this.road(26, { g: this.g * .8, ...s }); const z = this.road(L, { g: .12, ...s }); this.f.push({ k: 'kick', z, L, H, d: 0, w: 60, ...o }); this.road(22 + k * 4, { g: .24, ...s }); this.road(28 + k * 14, { g: .4, ...s }); this.f.push({ k: 'ring', z: z + L + 18 + k * 4, d: 0, x: 18 + k * 4, lip: z + L, H, L }); return z; }
  side(z, d, k = 1, w = 4) { this.f.push({ k: 'kick', z, L: 8 + k, H: .9 + k * .4, d, w }); }
  // a rail to slide along, beside the stairs: hop on
  rail(z, L, d) { this.f.push({ k: 'rail', z, L, d, H: .55 }); this.gold(z + 5, Math.max(2, Math.min(5, L / 6 | 0)), d, d, 5.5); }
  // a short jump of earth and its landing, made to be taken in a row
  hop(s, k = 1) { this.road(12, { ...s, g: this.g * .8 }); const z = this.road(8, { ...s, g: .14 }); this.f.push({ k: 'kick', z, L: 8, H: .95 * k, d: 0, w: 60, earth: 1 }); this.gold(z + 20, 2, 0, 0, 4); this.road(38, { ...s, g: .38 }); }
  // arrows on the ground that throw the bike forward
  pad(z, d = 0, w = 2.6) { this.f.push({ k: 'pad', z, L: 5, d, w }); }
  // a wooden gangway above one side of the street: up a ramp, and off its end into the air
  deck(z, L, d, w, H = 2.2) { this.f.push({ k: 'deck', z, L, d, w, H }); this.f.push({ k: 'kick', z: z + L - 7, L: 7, H: .8, d, w, on: H }); }
  loop(z, R = 5) { this.f.push({ k: 'loop', z, L: 1, R }); }
  // what moves by itself: cars on the avenue, barrels down the hill. It starts when the player comes near
  move(k, z0, z1, d, v, near, o = {}) { this.mv.push({ k, z0, z1, d, v, near, a: 0, c: this.r(), ...(k === 'car' ? { hl: 2.2, hw: .92, h: 1.4 } : { hl: .42, hw: .5, h: .85 }), ...o }); }
  roll(z, n, L = 22, H = 1) { for (let i = 0; i < n; i++) this.f.push({ k: 'roll', z: z + i * L, L, H }); }
  drop(H) { this.f.push({ k: 'drop', z: this.z, H }); }
  gold(z, n = 5, a = 0, b = 0, gap = 7) { for (let i = 0; i < n; i++) this.o.push({ k: 'cog', z: z + i * gap, d: lerp(a, b, n > 1 ? i / (n - 1) : 0), r: 1.35, h: 2.6 }); }
  put(k, z, d, o = {}) { const Q = { box: [.62, 1.1], pot: [.42, .8], scoot: [.5, 1.05], table: [.55, .8], cone: [.3, .6], bin: [.42, 1.1], stall: [1.15, 2.2], barrel: [.42, .95] }[k]; this.o.push({ k, z, d, r: Q[0], h: Q[1], soft: k === 'box' || k === 'cone', a: this.r() * 6.28, v: this.r(), ...o }); }
  // things left along the walls: always on one side only, so there is a way through
  clutter(z, L, m, list = ['pot', 'box', 'scoot', 'bin', 'table'], o = {}) { let q = z + 6 + this.r() * 6; while (q < z + L - 5) { const k = list[this.r() * list.length | 0]; if (k === 'box') for (let i = 0; i < 3; i++) this.put('box', q + i * .3, m * ((o.w || this.w) - .75 - i * .85), { up: 0 }); else this.put(k, q, m * ((o.w || this.w) - (k === 'pot' ? .42 : .6))); q += 16 + this.r() * 18; if (this.r() < .55) m = -m; } }
  zone(id) { this.zones.push({ z: this.z, id }); }
}
const PART = {
  start(p, m) { p.road(14, { g: .03, side: 'square', w: 7 }); p.road(18, { g: .42, side: 'square', w: 7 }); p.road(34); p.gold(44, 4, -2, 2); p.jump(.2); p.bend(50, m, 58); },
  // the one place left where two bikes hardly fit side by side
  alley(p, m) { const s = { w: 3.3 }; p.road(16); let z = p.road(44, s); p.clutter(z, 44, m, undefined, s); p.gold(z + 10, 4, -1.5 * m, 1.5 * m); m = p.bend(44, m, 46, { w: 3.8 }); z = p.road(48, { ...s, g: .3 }); p.clutter(z, 48, -m, ['pot', 'box', 'table'], s); p.pad(z + 26); p.road(18); p.bend(54, -m, 48); },
  stairs(p, m) { p.road(16); let z = p.z; p.stairs(3); p.rail(z + 6, 74, m * 3.4); p.rail(z + 38, 42, -m * 4.6); p.road(20, { g: .14 }); m = p.bend(76, m, 46); p.road(10); z = p.z; p.stairs(2, 26); p.rail(z + 5, 50, -m * 2.6); p.pad(z + 62, m * 3); p.road(24, { g: .16 }); p.bend(60, -m, 50); },
  pins(p, m) { p.road(20); m = p.bend(92, m, 38); let z = p.road(26); p.gold(z + 4, 3, -3 * m, 3 * m); m = p.bend(150, -m, 33); z = p.road(40); p.side(z + 10, 2 * m, 1); p.side(z + 10, -3.5 * m, .4, 3); m = p.bend(120, -m, 36); p.road(14); },
  roofs(p, m) { p.road(14); p.drop(1.8); const s = { side: 'roof', w: 5 }; const z = p.road(36, { ...s, g: .16 }); p.gold(z + 8, 4, -2, 2); p.jump(.6, { s, gap: 'roof' }); p.bend(46, m, 62, { ...s, bank: .6 }); p.jump(1, { s, gap: 'roof' }); p.road(12, s); p.drop(2.4); p.road(36, { g: .34 }); p.bend(58, -m, 52); },
  market(p, m) { p.road(14); const z = p.road(96, { side: 'square', w: 9.5, g: .15 }); for (const [a, d] of [[10, 7.6], [14, 1], [28, -7.6], [34, -3.4], [46, 7.6], [52, 4], [62, -7.6], [70, 0], [80, 7.6]]) p.put('stall', z + a, d * m, { a: 0 }); for (const [a, d] of [[24, 3], [24.3, 3.9], [24.1, 2.1], [44, -1], [44.2, -1.9], [60, 2.6], [60.3, 3.5]]) p.put('box', z + a, d * m); p.gold(z + 6, 4, -2 * m, -2.4 * m); p.gold(z + 40, 5, 0, 3.6 * m); p.pad(z + 84, -3 * m); p.jump(1); p.bend(66, m, 50); },
  pass(p, m) { p.road(16); const s = { side: 'pass', w: 5.6 }; let z = p.road(26, s); p.gold(z + 5, 3, -3 * m, -3.6 * m); m = p.bend(56, m, 56, { ...s, bank: .9 }); z = p.road(50, s); p.roll(z + 3, 2); p.bend(56, -m, 56, { ...s, bank: .9 }); z = p.road(22, s); p.pad(z + 8); p.road(12, { g: .34 }); p.bend(50, m, 52); },
  cross(p, m) { p.road(16); p.gold(p.z + 4, 4, -2, 2); p.jump(1.2, { gap: 'cars' }); m = p.bend(64, m, 52); p.road(16); p.jump(.7, { gap: 'cars' }); p.bend(56, -m, 52); },
  walls(p, m) { p.road(16); for (let i = 0; i < 3; i++) { const e = i % 2 ? -m : m, z = p.road(44, { wall: e, w: 6 }); p.gold(z + 14, 3, e * 6, e * 6, 6); p.road(10); } p.jump(.6); p.bend(74, m, 50); },
  view(p, m) { m = p.bend(72, m, 50); const s = { side: 'open' + m, w: 6.4 }; let z = p.road(56, s); p.clutter(z, 30, -m, ['table', 'pot', 'bin'], s); p.gold(z + 8, 4, 2 * m, 4 * m); p.roll(z + 32, 1); p.jump(.9, { s }); m = p.bend(130, -m, 44, { side: 'open' + m, w: 6.4 }); p.road(20); p.bend(56, -m, 52); },
  waves(p, m) { p.road(14); let z = p.road(94, { w: 6.2 }); p.roll(z + 3, 4); p.gold(z + 14, 4, 0, 0, 22); m = p.bend(72, m, 50); p.jump(.8); p.bend(64, -m, 50); },
  park(p, m) { p.road(12); const s = { side: 'park', w: 6.4, dirt: 1 }; let z = p.road(26, s); p.gold(z + 5, 3, -3 * m, 3 * m); m = p.bend(56, m, 50, { ...s, bank: .8 }); p.hop(s, .9); p.hop(s, 1); p.hop(s, 1.15); m = p.bend(70, -m, 48, { ...s, bank: .9 }); z = p.road(50, s); p.roll(z + 3, 2, 21, .9); p.bend(44, -m, 52, { ...s, bank: .7 }); p.road(12, s); },
  canal(p, m) { p.road(14); const s = { side: 'canal', w: 7.4, pipe: 1, g: .23 }; let z = p.road(36, s); p.pad(z + 6); p.gold(z + 18, 3, 0, 5 * m, 6); m = p.bend(40, m, 85, { ...s, bank: 0 }); z = p.road(84, s); for (let i = 0; i < 4; i++) p.gold(z + 4 + i * 21, 2, (i % 2 ? 5.4 : -5.4) * m, (i % 2 ? 5.8 : -5.8) * m, 5); p.bend(54, -m, 85, { ...s, bank: 0 }); z = p.road(30, s); p.pad(z + 10); p.road(16); },
  loop(p, m) { p.road(12); let z = p.road(44, { side: 'square', w: 3.4, g: .26 }); p.pad(z + 6, 0, 3.6); p.pad(z + 26, 0, 3.6); p.gold(z + 14, 2); z = p.road(40, { side: 'square', w: 9, g: .04 }); p.loop(z + 13); p.road(16); p.jump(.5); p.bend(64, m, 52); },
  avenue(p, m) { p.road(14); const s = { w: 8, tar: 1, g: .2 }, z = p.road(210, s); p.pad(z + 8, 0, 4); for (const [a, e, d, v, near] of [[46, 196, -5.6, 11, 44], [190, 40, 5.4, 9, 150], [70, 200, -2, 12, 50], [198, 70, 2, 9, 120], [104, 204, -5.6, 10, 56], [206, 110, 5.5, 9, 90], [130, 204, -1.8, 12, 60]]) p.move('car', z + a, z + e, d * m, v, near); p.side(z + 84, 3.8 * m, 1.3); p.side(z + 150, -3.8 * m, 1); p.gold(z + 26, 4, 0, 1.6 * m); p.gold(z + 120, 4, .4 * m, -3.6 * m); p.bend(74, m, 56, { w: 7.2 }); },
  bridge(p, m) { p.road(14); const s = { side: 'bridge', w: 3.8 }; let z = p.road(22, s); p.gold(z + 3, 3, -1, 1); m = p.bend(40, m, 62, { ...s, bank: .5 }); z = p.road(72, s); p.roll(z + 3, 3); p.gold(z + 14, 3, 0, 0, 22); m = p.bend(60, -m, 54, { ...s, bank: .7 }); z = p.road(16, s); p.pad(z + 5, 0, 5); p.jump(.8, { s, gap: 'roof' }); p.bend(50, -m, 54); },
  rampart(p, m) { p.road(14); const s = { side: 'rampart', w: 5.4 }; let z = p.road(36, s); p.put('barrel', z + 18, -4.4 * m); p.put('barrel', z + 19, -3.4 * m); p.put('barrel', z + 28, 4 * m); p.gold(z + 6, 4, 2 * m, 0); p.jump(.6, { s, gap: 'roof' }); m = p.bend(48, m, 60, { ...s, bank: .6 }); z = p.road(44, s); for (const [a, d] of [[12, 4.4], [13, 3.4], [14, 2.4], [30, -4.4], [31, -3.4]]) p.put('barrel', z + a, d * m); p.gold(z + 12, 4, -2 * m, 2.5 * m, 6); p.jump(1, { s, gap: 'roof' }); p.bend(54, -m, 54, { ...s, bank: .7 }); p.road(12); },
  // two ways down: a wooden road in the air, or the street with what stands on it
  deck(p, m) { p.road(14); const s = { w: 8 }, z = p.road(112, s); p.deck(z + 12, 90, 5 * m, 3.8); p.gold(z + 28, 6, 5 * m, 5 * m, 9); p.pad(z + 78, 5 * m); for (const [k, a, d] of [['table', 34, -3], ['scoot', 48, .6], ['scoot', 49.5, 1.6], ['pot', 60, -5], ['table', 66, -1.4], ['stall', 82, -5.6], ['box', 92, 0], ['box', 92.3, .9], ['box', 92.1, -.9]]) p.put(k, z + a, d * m, k === 'stall' ? { a: 0 } : {}); p.pad(z + 52, -3 * m); p.road(48, { ...s, g: .36 }); p.bend(58, -m, 52); },
  barrels(p, m) { p.road(14); const z = p.road(170, { w: 7, g: .27 }); for (const [a, d, q] of [[34, -3.6, 1.6], [48, 2.8, 2], [50, -1, 1], [70, .4, 3], [88, -4, 1.4], [90, 3.6, 1.4], [108, 0, 3.4], [122, -2, 2], [124, 4, 1]]) p.move('barrel', z + a, z + 164, d * m, 13, 42, { a: q }); for (const [a, e] of [[16, 1], [17, 1], [44, -1], [76, 1], [104, -1]]) p.put('barrel', z + a, e * m * 6.5); p.gold(z + 40, 4, 2 * m, -2 * m); p.gold(z + 110, 4, -3 * m, 3 * m); p.bend(72, m, 50); },
  end(p, m) { p.bend(Math.min(100, Math.abs(p.th)) || 30, p.th > 0 ? -1 : 1, 56); p.road(16); const z = p.z; p.stairs(3, 24, { w: 7.4 }); p.rail(z + 6, 82, 3.6); p.rail(z + 6, 82, -3.6); p.road(24, { w: 7.4 }); p.jump(1.8, { s: { w: 8 } }); void m; p.road(40, { w: 8.5, side: 'square', g: .12 }); p.len = p.z; p.road(130, { w: 9.5, side: 'square', g: .03 }); },
};
const TOWNS = [
  { id: 'costa', way: 'addcdaddab', w: 7, g: .23, seed: 11, sky: 'day', parts: 'start alley stairs market loop park deck view canal end' },
  { id: 'fort', way: 'adacadaddc', w: 6.8, g: .23, seed: 23, sky: 'mist', parts: 'start stairs barrels rampart pass park cross view loop end' },
  { id: 'cerro', way: 'addddaacac', w: 6.8, g: .24, seed: 37, sky: 'dusk', parts: 'start avenue bridge pins walls deck canal roofs barrels end' },
  { id: 'shell', way: 'abadcaaddda', w: 7, g: .23, seed: 53, sky: 'night', parts: 'start avenue cross canal stairs roofs loop bridge pass alley end' },
];
// way: one letter a part, found by a search that keeps the street from crossing itself. a b: first corner to the left or the right; c d: the same after turning back down the hill
export const plan = (o, way = o.way || '', all = 1) => { const p = new Plan(o), L = o.parts.split(' '); for (let i = 0; i < (all ? L.length : way.length); i++) { const c = 'abcd'.indexOf(way[i] || 'a'); if (c > 1 && Math.abs(p.th) > 25) p.bend(Math.abs(p.th), -Math.sign(p.th), 52); p.zone(L[i]); PART[L[i]](p, c % 2 ? -1 : 1); } return p; };
export const COURSES = TOWNS;
export class Course {
  constructor(D) {
    this.D = D; const p = plan(D); this.len = p.len; this.zones = p.zones; this.S = p.S; this.f = p.f; this.movers = p.mv.map((q, i) => ({ ...q, id: i })); this.o = p.o.map((q, i) => ({ ...q, id: i })); const n = this.n = Math.ceil(p.z / DS) + 2, F = () => new Float32Array(n), raw = F(), w0 = F(), bk = F(), pp = F(); this.end = p.z - 6;
    const K = this.K = F(), Y = this.Y = F(), W = this.W = F(), B = this.B = F(), th = this.th = F(), X = this.X = F(), Z = this.Z = F(); this.ST = new Uint8Array(n); let s = 0; const S = p.S;
    for (let i = 0; i < n; i++) { const z = i * DS; while (s < S.length - 1 && z >= S[s].z + S[s].L) s++; const q = S[s], u = clamp((z - q.z) / q.L, 0, 1); raw[i] = q.g; w0[i] = q.w; this.ST[i] = q.st ? 1 : 0; pp[i] = q.pipe || 0; const e = Math.min(1, Math.min(u, 1 - u) / .28); K[i] = q.turn / q.L / .72 * e * e * (3 - 2 * e) / 1; bk[i] = q.turn ? -Math.sign(q.turn) * (q.bank || 0) * ss(0, .24, u) * ss(1, .76, u) : q.wall ? q.wall * .95 * ss(0, .3, u) * ss(1, .7, u) : 0; }
    // an old street is never flat: long swells to float over and shorter ones that press the bike down. Not on stairs, squares and around ramps
    const wave = z => { const q = this.S[Math.min(this.S.length - 1, Math.max(0, S.findIndex(q => z < q.z + q.L)))]; if (z < 60 || z > p.len - 50 || !q || q.st || q.side === 'square' || ['roof', 'bridge', 'rampart', 'canal'].includes(q.side) || this.f.some(k => k.k !== 'rail' && k.k !== 'ring' && z > k.z - 9 && z < k.z + (k.L || 0) + (k.k === 'kick' ? 60 : 6))) return 0; const a = D.seed, c = q.turn ? .55 : 1; return c * (.05 * Math.cos(z * .17 + a) + .035 * Math.cos(z * .31 + a * 2.3)); }; for (let i = 0; i < n; i++) raw[i] += wave(i * DS);
    const blur = (a, m) => { const b = F(); for (let i = 0; i < n; i++) { let t = 0, c = 0; for (let j = Math.max(0, i - m); j <= Math.min(n - 1, i + m); j++) { t += a[j]; c++; } b[i] = t / c; } return b; }, g = blur(raw, 3), w1 = blur(blur(w0, 8), 6), b1 = blur(bk, 3); this.g = g; this.PP = blur(blur(pp, 6), 4);
    for (let i = 0; i < n; i++) { W[i] = w1[i]; B[i] = b1[i]; if (!i) continue; Y[i] = Y[i - 1] - (g[i] + g[i - 1]) / 2 * DS; th[i] = th[i - 1] + K[i] * DS; const a = (th[i] + th[i - 1]) / 2; X[i] = X[i - 1] + Math.sin(a) * DS; Z[i] = Z[i - 1] + Math.cos(a) * DS; }
    this.rails = this.f.filter(q => q.k === 'rail'); this.drops = this.f.filter(q => q.k === 'drop'); this.kicks = this.f.filter(q => q.k === 'kick'); this.pads = this.f.filter(q => q.k === 'pad'); this.decks = this.f.filter(q => q.k === 'deck'); this.loops = this.f.filter(q => q.k === 'loop'); this.gaps = this.kicks.filter(q => q.gap).map(q => ({ ...q, a: q.z + q.L + 1.6, b: q.z + q.L + (q.gap === 'cars' ? 14.6 : 12.6), H: q.gap === 'cars' ? 3.4 : 2.6 })); this.rings = this.f.filter(q => q.k === 'ring'); 
    // puddles, where the stones are slippery
    this.wet = []; { const r = rng(D.seed * 7 + 1); for (let z = 85 + r() * 40; z < p.len - 60; z += 42 + r() * 50) { const L = 2.2 + r() * 1.8, q = this.seg(z), bad = [-5, 0, 5].some(e => { const s = this.seg(z + e); return s.st || ['roof', 'pass', 'bridge', 'rampart', 'canal'].includes(s.side); }) || Math.abs(this.at(this.B, z)) > .02 || Math.abs(this.at(this.B, z + 4)) > .02 || this.f.some(k => k.k !== 'ring' && z > k.z - 7 && z < k.z + (k.L || 0) + 12); if (!bad) this.wet.push({ z, L, d: (r() * 2 - 1) * (q.w - 1.3), w: 1.1 + r() * .7, s: r() * 9 }); } }
    const cells = this.cells = []; const add = (k, q, a, b) => { for (let i = Math.max(0, Math.floor(a / 20)); i <= Math.floor(b / 20); i++) (cells[i] ??= { f: [], o: [] })[k].push(q); }; for (const q of this.f) if (q.k === 'kick' || q.k === 'roll' || q.k === 'deck') add('f', q, q.z, q.z + q.L); for (const q of this.o) add('o', q, q.z - 3, q.z + 3); for (const r of this.rings) { const u = 27, t = r.x / u, vy = (1.75 * r.H / r.L - .12) * u; r.y = Math.max(this.base(r.z) + 2, this.base(r.lip) + r.H + vy * t - GA * t * t / 2 + 1); }
  }
  at(a, z) { const i = clamp(z / DS, 0, this.n - 1.001), k = i | 0, u = i - k; return a[k] + (a[k + 1] - a[k]) * u; }
  k(z) { return this.at(this.K, z); }
  seg(z) { let a = 0, b = this.S.length - 1; while (a < b) { const m = a + b + 1 >> 1; this.S[m].z <= z ? a = m : b = m - 1; } return this.S[a]; }
  // how far the street goes on the left (+1) or right (-1). Beside a banked corner it is wider: the wood climbs the wall
  wide(z, side) { const b = this.at(this.B, z), w = this.at(this.W, z); return w + (b * side > 0 ? RIM * Math.abs(b) : 0); }
  base(z) { let y = this.at(this.Y, z); for (const q of this.drops) if (z > q.z) y -= q.H; return y; }
  // the round sides of the canal
  tub(d, z) { const p = this.at(this.PP, z); if (p < .02) return 0; const w = this.at(this.W, z), q = clamp((Math.abs(d) - w * .26) / (w * .74), 0, 1); return p * TUB * q * q; }
  // the top of the gangway
  deckY(q, z) { return q.H * ss(0, 14, z - q.z); }
  onDeck(z, a = 0) { return this.decks.find(q => z > q.z - a && z < q.z + q.L); }
  bank(d, z) { const b = this.at(this.B, z), a = Math.abs(b); if (a < .01) return 0; const w = this.at(this.W, z), q = clamp((Math.sign(b) * d + w * .3) / (w * 1.3 + RIM * a), 0, 1); return a * BANK * q * q; }
  h(d, z) { let y = this.base(z) + this.bank(d, z) + this.tub(d, z); const c = this.cells[Math.max(0, Math.floor(z / 20))]; if (c) for (const q of c.f) { const u = z - q.z; if (u < 0 || u > q.L) continue; if (q.k === 'kick') { const a = Math.abs(d - q.d) - q.w / 2; if (a < .3) y += q.H * (u / q.L) ** 1.75 * (1 - Math.max(0, a) / .3); } else if (q.k === 'deck') { if (Math.abs(d - q.d) < q.w / 2) y += this.deckY(q, z); } else y += q.H * Math.sin(PI * u / q.L) ** 2; } for (const q of this.gaps) if (z > q.a && z < q.b) y -= q.H; return y; }
  puddle(d, z) { for (const q of this.wet) if (Math.abs(z - q.z) < q.L && ((z - q.z) / q.L) ** 2 + ((d - q.d) / q.w) ** 2 < 1) return q; return null; }
  // what a wheel feels under it, on top of h(): the joints of the stones, the edges of the steps, the planks
  micro(d, z) { const i = Math.min(this.n - 1, Math.max(0, z / DS | 0)); if (this.ST[i]) return -.085 * Math.abs(Math.sin(z * PI)); if (Math.abs(this.bank(d, z)) > .15) return .008 * Math.sin(z * 5.1); { const s = this.seg(z); if (s.dirt) return .03 * Math.sin(z * 1.9 + d) + .014 * Math.sin(z * 4.7 - d * 2) - (Math.sin(z * .83) > .95 ? .05 : 0); if (s.side === 'bridge' || this.onDeck(z) && Math.abs(d - this.onDeck(z).d) < 1.1) return -.03 * Math.abs(Math.sin(z * PI / .9)); if (s.pipe || s.tar) return .006 * Math.sin(z * 3.1); } return .016 * Math.sin(z * 3.7 + d * 2.1) + .013 * Math.sin(z * 6.3 - d * 3.7) + (Math.sin(z * 1.31 + d * .9) > .93 ? -.035 : 0); }
  hole(z) { return this.gaps.find(q => z > q.a - .1 && z < q.b); }
  things(z, f) { const c = this.cells[Math.max(0, Math.floor(z / 20))]; if (c) for (const q of c.o) f(q); }
  // from the ribbon to the town
  world(d, z, o = []) { const t = this.at(this.th, z); o[0] = this.at(this.X, z) + Math.cos(t) * d; o[1] = t; o[2] = this.at(this.Z, z) - Math.sin(t) * d; return o; }
}
