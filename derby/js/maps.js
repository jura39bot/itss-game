// Where it happens: seven race tracks (several cross themselves on the level), four arenas, three towns. Geometry and walls, no graphics.
import { circuit, rng } from '../../turbo/js/road.js';
const { sin, cos, abs, min, max, hypot, floor, sqrt, PI, sign } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const R = (id, fr, en, th, hour, half, hill, laps, p) => ({ id, kind: 'race', fr, en, th, hour, half, hill, laps, p: p.map(q => [q[0], q[1], 0]) });
export const RACES = [
  R('ferme', 'Ferme de serveurs', 'Server Farm', 'farm', 'day', 9, 3.2, 5, [[0, 0], [0, 120], [20, 230], [110, 285], [205, 240], [225, 140], [205, 40], [225, -70], [160, -145], [60, -140], [5, -80]]),
  R('huit', 'Le Croisement', 'The Crossover', 'dirt', 'day', 9, 1.6, 5, [[0, 0], [0, 95], [45, 185], [150, 205], [215, 130], [160, 45], [50, 20], [-70, 5], [-160, -45], [-165, -145], [-80, -190], [-10, -130]]),
  R('craie', 'Canyon de craie', 'Chalk Canyon', 'canyon', 'dusk', 8.5, 6, 4, [[0, 0], [0, 140], [-45, 260], [30, 360], [150, 345], [190, 240], [130, 150], [190, 60], [310, 50], [370, -50], [310, -150], [180, -140], [110, -200], [20, -140]]),
  R('neige', 'Allée gelée', 'Frozen Aisle', 'snow', 'day', 9, 4, 4, [[0, 0], [0, 130], [60, 230], [180, 250], [250, 170], [200, 80], [90, 65], [-60, 60], [-170, 90], [-250, 10], [-210, -100], [-90, -130], [-10, -90]]),
  R('port', 'Port 443', 'Port 443', 'dock', 'dusk', 8.5, 0, 4, [[0, 0], [0, 180], [70, 240], [150, 190], [150, 80], [215, 10], [330, 40], [400, -50], [340, -150], [220, -140], [130, -210], [30, -170], [0, -90]]),
  R('ville', 'Ville Zéro', 'Zero City', 'city', 'night', 8.5, 0, 4, [[0, 0], [0, 150], [60, 215], [170, 200], [230, 110], [190, 0], [80, -45], [-60, -50], [-150, 20], [-250, 0], [-280, -110], [-190, -190], [-60, -200], [0, -120]]),
  R('final', 'Destruction finale', 'Final Destruction', 'dirt', 'night', 10, 2.4, 6, [[0, 0], [0, 100], [50, 170], [140, 150], [165, 60], [110, -20], [0, -60], [-110, -20], [-190, 50], [-250, -40], [-215, -140], [-110, -180], [-20, -120]]),
];
const A = (id, fr, en, th, hour, o) => ({ id, kind: 'arena', fr, en, th, hour, ...o });
export const ARENAS = [
  A('bol', 'Le Bol de la mort', 'The Dead Bowl', 'dirt', 'day', { shape: 'round', r: 56, bowl: 1 }),
  A('colisee', 'Le Colisée', 'The Coliseum', 'canyon', 'dusk', { shape: 'round', r: 62, pillars: [[24, 0], [-24, 0], [0, 24], [0, -24], [17, 17], [-17, 17], [17, -17], [-17, -17]].map(([x, z], i) => ({ x, z, r: i < 4 ? 2.4 : 1.6 })).slice(0, 4) }),
  A('fosse', 'La Fosse', 'The Pit', 'dock', 'night', { shape: 'drop', r: 47 }),
  A('hangar', 'Hangar 42', 'Hangar 42', 'dock', 'day', { shape: 'box', w: 62, d: 46, crates: [[-22, 14], [22, -14], [-22, -14], [22, 14], [0, 0]] }),
];
const T = (id, fr, en, th, hour, o) => ({ id, kind: 'town', fr, en, th, hour, ...o });
export const TOWNS = [
  T('zombie', 'Centre-ville zombie', 'Zombie Downtown', 'city', 'dusk', { n: 6, block: 46, street: 20, seed: 11, tall: 1, zeds: 170 }),
  T('ghost', 'Village fantôme', 'Ghost Village', 'canyon', 'day', { n: 6, block: 44, street: 26, seed: 29, tall: .25, zeds: 150 }),
  T('dc', 'Datacenter maudit', 'Cursed Datacenter', 'data', 'night', { n: 6, block: 40, street: 20, seed: 53, tall: .5, zeds: 200, racks: 1 }),
];
export const mapById = id => [...RACES, ...ARENAS, ...TOWNS].find(m => m.id === id);
const hills = (a, s) => a ? (x, z) => a * (sin(x / 58 + s) * cos(z / 66 + s * 2) + .45 * sin((x + z) / 37 + s * 3)) : () => 0;
const near = (T, x, z) => { let b = 0, d = 1e9; for (let i = 0; i < T.n; i++) { const e = (T.x[i] - x) ** 2 + (T.z[i] - z) ** 2; if (e < d) { d = e; b = i; } } return b; };
const done = {}; export const build = m => done[m.id] ??= make(m);
function make(m) { const o = { m, solids: [], ramps: [] };
  if (m.kind === 'race') { const T = o.T = circuit({ p: m.p, th: m.th, hour: m.hour, id: m.id, tun: [], soft: 16 }), n = T.n, W = m.half + 1.8; o.h = hills(m.hill, m.p.length); o.half = m.half; o.open = new Uint8Array(n); o.wl = new Float32Array(n).fill(W); o.wr = new Float32Array(n).fill(W); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = min(abs(i - j), n - abs(i - j)); if (q > 16 && hypot(T.x[i] - T.x[j], T.z[i] - T.z[j]) < W + 2.5) { o.open[i] = 1; break; } }
    // the pits: a lane on the right, just before the line
    let a = n - 38; const free = q => { for (let i = q - 7; i < q + 37; i++) { const e = (i + n) % n; for (let j = 0; j < n; j++) if (min(abs(e - j), n - abs(e - j)) > 40 && hypot(T.x[e] - T.x[j], T.z[e] - T.z[j]) < W * 2 + 14) return false; if (abs(T.k[e]) > .02) return false; } return true; }; for (let q = n - 38; q > 34; q -= 2) if (free(q)) { a = q; break; } const b = a + 30; o.pit = [a, b]; for (let i = a - 5; i <= b + 5; i++) { const t = clamp(min(i - a + 5, b + 5 - i) / 5, 0, 1); o.wr[(i + n) % n] = W + 9 * t; }
    const lim = o.lim = new Float32Array(n); for (let i = 0; i < n; i++) lim[i] = sqrt(18.5 / max(abs(T.k[i]), 1e-3)); for (let r = 0; r < 2; r++) for (let i = n - 1; i >= 0; i--) lim[i] = min(lim[i], sqrt(lim[(i + 1) % n] ** 2 + 2 * 4 * 10)); o.nearest = (x, z) => near(T, x, z);
    o.frame = i => { const a = T.a[i]; return [T.x[i], T.z[i], sin(a), cos(a)]; }; // forward (s, c), right (-c, s)
    o.lat = (i, x, z) => { const a = T.a[i]; return (x - T.x[i]) * -cos(a) + (z - T.z[i]) * sin(a); }; }
  if (m.kind === 'arena') { const r = m.r; if (m.bowl) o.h = (x, z) => { const d = max(0, hypot(x, z) - 26); return d * d * .0105; }; else if (m.shape === 'drop') o.h = (x, z) => hypot(x, z) < r ? 0 : -16; else o.h = () => 0; for (const p of m.pillars || []) o.solids.push({ x: p.x, z: p.z, r: p.r }); for (const [x, z] of m.crates || []) o.solids.push({ x0: x - 3.1, x1: x + 3.1, z0: z - 1.3, z1: z + 1.3, h: 2.6 });
    o.edge = m.shape === 'round' ? (x, z) => { const d = hypot(x, z); return d > r ? [d - r, -x / d, -z / d] : null; } : m.shape === 'drop' ? (x, z) => { const d = hypot(x, z); return d > r + 24 ? [d - r - 24, -x / d, -z / d] : null; } : (x, z) => abs(x) > m.w ? [abs(x) - m.w, -sign(x), 0] : abs(z) > m.d ? [abs(z) - m.d, 0, -sign(z)] : null; o.size = r ?? m.w; }
  if (m.kind === 'town') { const { n, block: B, street: S, seed } = m, P = B + S, H = n * P / 2, rnd = rng(seed); o.P = P; o.H = H; o.node = (i, j) => [-H + i * P, -H + j * P]; o.h = () => 0; o.blocks = []; o.trees = []; o.size = H + S;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const cx = -H + (i + .5) * P, cz = -H + (j + .5) * P, q = rnd(), k = q < .17 ? 'park' : q < .3 ? 'plaza' : 'build'; o.blocks.push({ x: cx, z: cz, k, s: B / 2 });
      if (k === 'build') { if (m.racks) for (let r = 0; r < 4; r++) { const z = cz - B / 2 + 5 + r * (B - 10) / 3; o.solids.push({ x0: cx - B / 2 + 3, x1: cx + B / 2 - 3, z0: z - 1.8, z1: z + 1.8, h: 5 + rnd() * 3, rack: 1 }); } else for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (rnd() < .12) continue; const w = B / 4 - 1 - rnd() * 1.5, d = B / 4 - 1 - rnd() * 1.5, x = cx + sx * (B / 2 - 3 - w), z = cz + sz * (B / 2 - 3 - d); o.solids.push({ x0: x - w, x1: x + w, z0: z - d, z1: z + d, h: (7 + rnd() ** 2 * 34) * m.tall + 4, hue: rnd() }); } }
      else { for (let t = 0; t < (k === 'park' ? 9 : 3); t++) { const x = cx + (rnd() - .5) * (B - 10), z = cz + (rnd() - .5) * (B - 10); if (abs(x - cx) > 5 || k === 'park') { o.solids.push({ x, z, r: .45, tree: 1 }); } } if (k === 'plaza') o.ramps.push({ x: cx, z: cz, a: floor(rnd() * 4) * PI / 2, w: 4, len: 11, up: 2.6 }); } }
    const E = H + S / 2 + 1; o.edge = (x, z) => abs(x) > E ? [abs(x) - E, -sign(x), 0] : abs(z) > E ? [abs(z) - E, 0, -sign(z)] : null; o.E = E;
    const c = n; o.gates = [[1, 0], [c - 1, 0], [c, 2], [c - 2, 3], [c, c - 1], [c - 2, c], [2, c], [0, c - 2], [2, 3], [0, 1]].map(([i, j]) => ({ i, j, x: o.node(i, j)[0], z: o.node(i, j)[1] })); o.spots = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) if ((i * 7 + j * 3) % 4 === 1) { const [x, z] = o.node(i, j); o.spots.push([x + (i < n ? P / 2 : -P / 2), z]); } }
  const base = o.base = o.h; if (o.ramps.length) o.h = (x, z) => { let y = base(x, z); for (const r of o.ramps) { const dx = x - r.x, dz = z - r.z, f = dx * sin(r.a) + dz * cos(r.a) + r.len / 2, l = dx * cos(r.a) - dz * sin(r.a); if (f > 0 && f < r.len && abs(l) < r.w) y = max(y, r.up * f / r.len); } return y; };
  // solids by cells of 16 m
  const G = new Map(), key = (i, j) => i * 4096 + j; for (const s of o.solids) { const a = s.r ? [s.x - s.r, s.x + s.r, s.z - s.r, s.z + s.r] : [s.x0, s.x1, s.z0, s.z1]; for (let i = floor((a[0] - 4) / 16); i <= floor((a[1] + 4) / 16); i++) for (let j = floor((a[2] - 4) / 16); j <= floor((a[3] + 4) / 16); j++) { const k = key(i, j); (G.get(k) || G.set(k, []).get(k)).push(s); } } const none = []; o.around = (x, z) => G.get(key(floor(x / 16), floor(z / 16))) || none; return o; }
