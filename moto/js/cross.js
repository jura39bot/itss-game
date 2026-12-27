// Motocross: dirt circuits, their jumps and berms, the bikes, and the tricks done in the air. No graphics here.
import { circuit, rng } from '../../turbo/js/road.js';
const { abs, min, max, floor, sign, PI, hypot } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const MXB = [
  { id: 'mx125', name: 'Kernel 125', file: 'mx', mx: 1, price: 0, top: 27, acc: 13, grip: .84, f: 'Légère et nerveuse. Parfaite pour apprendre à voler.', e: 'Light and lively. Perfect for learning to fly.' },
  { id: 'mx250', name: 'Daemon 250', file: 'mx', mx: 1, kit: 1, price: 1500, top: 29, acc: 14.5, grip: .87, f: 'Le bon équilibre : elle saute loin et tourne court.', e: 'Well balanced: jumps far, turns tight.' },
  { id: 'mx450', name: 'Panic 450', file: 'mx', mx: 1, kit: 2, price: 5000, top: 31, acc: 16, grip: .9, f: 'Un monstre. Elle lève la roue toute seule.', e: 'A monster. It wheelies all by itself.' },
];
const T = (id, fr, en, th, hour, seed, p, k = 1) => ({ id, fr, en, th, hour, seed, laps: 3, tun: [], cross: 1, soft: 4, p: p.map(([x, z, y]) => [x * k, z * k, y]) });
export const CROSS = [
  T('risoux', 'Forêt du Risoux', 'Risoux Forest', 'alps', 'day', 3, [[0, 0, 0], [0, 170, 2], [0, 340, 6], [55, 420, 9], [130, 380, 10], [145, 250, 8], [205, 190, 6], [280, 240, 9], [290, 380, 13], [360, 440, 14], [440, 380, 11], [440, 210, 6], [420, 40, 2], [340, -40, 0], [230, -30, 1], [140, -80, 1], [50, -90, 0]]),
  T('dune', 'Dunes de Marseillan', 'Marseillan Dunes', 'coast', 'day', 11, [[0, 0, 0], [0, 180, 3], [-10, 350, 6], [50, 430, 8], [150, 420, 7], [210, 330, 4], [310, 310, 5], [380, 380, 8], [470, 360, 7], [500, 260, 4], [430, 180, 2], [420, 80, 3], [470, -20, 5], [410, -110, 3], [260, -120, 1], [110, -130, 0], [30, -90, 0]]),
  T('canyonx', 'Canyon Segfault', 'Segfault Canyon', 'desert', 'dusk', 5, [[0, 0, 0], [0, 190, 5], [10, 360, 12], [90, 430, 16], [170, 360, 14], [160, 230, 9], [230, 150, 7], [330, 190, 11], [360, 340, 17], [450, 400, 19], [540, 330, 15], [550, 170, 9], [500, 30, 4], [390, -30, 3], [300, -120, 4], [160, -130, 2], [40, -110, 0]]),
  T('automne', 'Boue d’automne', 'Autumn Mud', 'forest', 'day', 23, [[0, 0, 0], [0, 160, 3], [-30, 310, 8], [20, 400, 11], [120, 400, 12], [180, 310, 9], [170, 180, 5], [240, 110, 5], [330, 160, 8], [340, 300, 13], [410, 380, 15], [500, 330, 12], [510, 180, 7], [460, 50, 3], [340, 0, 1], [220, -60, 1], [90, -100, 0], [20, -80, 0]]),
  T('stade', 'Stade Kernel Panic', 'Kernel Panic Stadium', 'arena', 'night', 41, [[0, 0, 0], [0, 150, 0], [0, 310, 0], [45, 375, 0], [100, 330, 0], [105, 180, 0], [150, 120, 0], [200, 170, 0], [205, 320, 0], [260, 380, 0], [320, 320, 0], [320, 150, 0], [310, 0, 0], [250, -70, 0], [150, -60, 0], [60, -85, 0]]),
];
// ---- the arcade park: loops, bends banked over their whole width, and jumps that forgive
const F = (id, fr, en, th, hour, seed, loops, p) => ({ ...T(id, fr, en, th, hour, seed, p), fun: 1, laps: 2, loops });
export const FUN = [
  F('comte', 'Boucles du Comté', 'Comté Loops', 'alps', 'day', 7, 4, [[0, 0, 0], [0, 120, 0], [0, 240, 0], [0, 350, 2], [45, 430, 6], [120, 430, 8], [165, 350, 6], [165, 230, 4], [165, 120, 4], [210, 45, 4], [285, 45, 4], [330, 120, 5], [330, 240, 8], [330, 350, 8], [375, 430, 6], [450, 430, 5], [495, 350, 3], [495, 220, 2], [495, 90, 2], [480, -40, 1], [400, -110, 0], [280, -115, 0], [160, -110, 0], [50, -90, 0]]),
  F('plage', 'Plage du Looping', 'Loop Beach', 'coast', 'day', 19, 3, [[0, 0, 0], [0, 130, 0], [0, 260, 0], [30, 370, 1], [110, 430, 3], [210, 400, 5], [240, 310, 5], [180, 230, 3], [185, 140, 2], [270, 90, 2], [380, 95, 2], [490, 100, 2], [570, 60, 3], [590, -30, 4], [520, -100, 3], [400, -110, 1], [280, -110, 0], [160, -110, 0], [50, -95, 0]]),
  F('huit', 'Grand Huit Kernel', 'Kernel Coaster', 'arena', 'night', 31, 5, [[0, 0, 0], [0, 130, 0], [0, 260, 0], [0, 370, 0], [50, 440, 0], [130, 440, 0], [180, 370, 0], [180, 250, 0], [180, 130, 0], [230, 60, 0], [310, 60, 0], [360, 130, 0], [360, 250, 0], [360, 370, 0], [410, 440, 0], [490, 440, 0], [540, 370, 0], [540, 240, 0], [540, 110, 0], [540, -20, 0], [480, -100, 0], [360, -110, 0], [240, -110, 0], [120, -110, 0], [30, -80, 0]]),
];
// a loop, by angle a: metres forward, height, metres of track for one radian. It starts on the left of the track and ends on the right
export const LOOP = { f: a => 8.5 * Math.sin(a) + a + Math.sin(2 * a) / 2, h: a => 8.5 * (1 - Math.cos(a)) + Math.sin(a) ** 2, dl: a => 8.5 + 2 * Math.cos(a), lat: a => -4.6 + 9.2 * ss(.35, 2 * PI - .35, a), w: 3.5, before: 48, after: 26 };
// ---- jumps. d: metres from the foot of the jump. len: how much track it takes, need: flat straight it asks for
const up = (d, a, h) => h * (d / a) ** 1.55, hill = (d, a, b, c, h) => d < b ? h * ss(a, b, d) : h * (1 - ss(b, c, d));
export const JUMP = {
  mega: { len: 104, need: 150, at: d => d < 17 ? up(d, 17, 4.9) : d < 44 ? 0 : hill(d, 44, 58, 104, 3.7) },
  table: { len: 66, need: 100, at: d => d < 13 ? up(d, 13, 3.2) : d < 34 ? 3.2 : 3.2 * (1 - ss(34, 66, d)) },
  double: { len: 48, need: 78, at: d => d < 10 ? up(d, 10, 2.2) : d < 19 ? 0 : hill(d, 19, 27, 48, 1.9) },
  wave: { len: 66, need: 72, at: d => 1.5 * Math.sin(d / 66 * PI * 3) ** 2 },
  roll: { len: 54, need: 62, at: d => .62 * Math.sin(d / 54 * PI * 6) ** 2 },
};
const made = {}; export const dirt = (k, fun = false) => made[(fun ? 'f' : '') + k] ??= (() => { const c = (fun ? FUN : CROSS)[k], T = Object.assign(circuit(c), { name: 'PENGUIN CROSS' }), n = T.n, L = T.len, N = floor(L * 2), H = new Float32Array(N + 1), J = [], R = rng(1000 + c.seed), order = fun ? ['mega', 'table', 'double', 'wave'] : ['mega', 'table', 'double', 'roll'];
  // loops: the straightest and flattest places, far from one another
  T.loops = []; for (let q = 0; q < (c.loops || 0); q++) { let b = 0, v = .012; for (let s = 84; s < L - 90; s += 4) { if (T.loops.some(j => abs(j.s - s) < 190)) continue; let e = 0; for (let d = -LOOP.before; d <= LOOP.after; d += 4) { const i = T.at(s + d); e = max(e, abs(T.k[i]) + abs(T.sl[i]) * .12); } if (e < v - 1e-4) { v = e; b = s; } } if (b) T.loops.push({ s: b }); } const busy = (s, l) => T.loops.find(j => s < j.s + LOOP.after && s + l > j.s - LOOP.before);
  // the jumps go where the track is straight enough, never twice the same in a row
  const calm = (s, m, k) => { for (let q = 0; q < m; q += 4) if (abs(T.k[T.at(s + q)]) > k) return false; return true; }; let last = ''; for (let s = 62; s < L - 40;) { const z = busy(s, 0); if (z) { s = z.s + LOOP.after; continue; } const C = order.filter(j => j !== last && s + JUMP[j].len < L - 12 && !busy(s, JUMP[j].len + 6) && calm(s, min(j === 'mega' ? JUMP[j].need : JUMP[j].len + 8, L - s), j === 'mega' ? .0095 : .017)); if (!C.length) { s += 6; continue; } const j = C.includes('mega') && R() < .75 ? 'mega' : C[floor(R() * C.length)]; J.push({ k: j, s, len: JUMP[j].len }); last = j; s += JUMP[j].len + (fun ? 22 : 16) + R() * 10; }
  for (const j of J) for (let i = Math.ceil(j.s * 2); i < (j.s + j.len) * 2 && i <= N; i++) H[i] = max(0, JUMP[j.k].at(i / 2 - j.s)); T.J = J;
  // berms: the outside of every bend is banked up, and holds the bike
  const B = new Float32Array(n), raw = new Float32Array(n); for (let i = 0; i < n; i++) raw[i] = sign(T.k[i]) * (fun ? 5.6 * ss(.004, .014, abs(T.k[i])) : 1.9 * ss(.009, .024, abs(T.k[i]))); for (let i = 0; i < n; i++) { let q = 0; for (let j = -4; j <= 4; j++) q += raw[T.i(i + j)]; B[i] = q / 9; }
  const lin = (A, f, m) => { const i = floor(f), q = f - i; return A[i % m] + (A[(i + 1) % m] - A[i % m]) * q; };
  T.berm = B; T.hump = (s, lat) => { s = (s % L + L) % L; const a = abs(lat), h = lin(H, s * 2, N) * (1 - ss(8.7, 11.4, a)), b = lin(B, s / 4, n), o = -lat * sign(b); return h + (fun ? abs(b) * ss(-7.5, 9.6, o) * (1 - ss(10, 11.8, o)) : o > 3.4 ? abs(b) * ss(3.4, 9.4, o) * (1 - ss(9.8, 11.7, o)) : 0); }; T.jumps = s => { s = (s % L + L) % L; return J.some(j => s >= j.s - 1 && s <= j.s + j.len); }; T.fun = fun; T.dirt = 1; return T; })();
// ===== tricks. Down: back flip, up again: front flip, sides: whip, and ten figures to hold
export const FIG = { superman: 'Superman', cancan: 'Can-Can', nacnac: 'Nac-Nac', heel: 'Heel Clicker', cliff: 'Cliffhanger', nohand: 'No Hander', lazy: 'Lazy Boy', cordova: 'Cordova', dead: 'Dead Body', tsunami: 'Tsunami' }, SETS = [['superman', 'cancan', 'nacnac', 'cliff', 'heel'], ['nohand', 'lazy', 'cordova', 'tsunami', 'dead']], WORTH = { superman: 1.15, cancan: .9, nacnac: 1, heel: 1.05, cliff: 1.2, nohand: .95, lazy: 1.05, cordova: 1.1, dead: 1.2, tsunami: 1.3 };
export const near = (v, m = 2 * PI) => v - Math.round(v / m) * m;
const add = (r, n, p) => r.list.push({ n, p: Math.round(p / 10) * 10 });
export function takeoff(r, long) { r.long = long; r.fl = r.flv = 0; r.wp = r.wt = 0; r.pose = null; r.list = []; r.re = 0; r.hi = 0; r.plan = null; }
export function letGo(r) { const g = r.pose; r.pose = null; if (g && g.t > .2) add(r, FIG[g.k], (110 + g.t * 300) * WORTH[g.k]); }
// one step in the air for the player. tt: seconds before the ground
export function fly(r, inp, dt, tt) { const st = clamp(inp.st || 0, -1, 1); if (!inp.thr) r.re = 1; if (r.long < .62) { r.fresh = 0; return; }
  const help = tt < (r.easy ? .62 : .45) && abs(near(r.fl)) < 2.1, y = help || r.air < .08 ? 0 : (inp.fwd || inp.thr && r.re ? 1 : 0) - (inp.brk || inp.back ? 1 : 0), power = 6.1 * (r.pose ? .8 : 1);
  if (help) { const e = near(r.fl), k = min(1, dt * (3 + 2.4 / max(tt, .05))); r.fl -= e * k; r.flv *= 1 - k; if (tt < .16) letGo(r); }
  else if (y) r.flv += (y * power - r.flv) * min(1, dt * 7); else { const d = sign(r.flv || r.fl), whole = 2 * PI * d * floor(abs(r.fl) / (2 * PI)), rest = abs(r.fl) % (2 * PI), e = rest > 1.7 ? r.fl - whole - 2 * PI * d : r.fl - whole; r.flv += (clamp(-e * 7, -power, power) - r.flv) * min(1, dt * 9); } // let go past a third of the turn: it goes round by itself
  r.fl += r.flv * dt; const w = help || abs(st) < .45 ? 0 : st; r.wp += (w - r.wp) * min(1, dt * (w ? 5 : 8)); if (abs(r.wp) > .5) r.wt += dt;
  const a = inp.slide && !r.was || r.pose?.g === 0 && inp.slide, b = inp.hit && !r.hw || r.pose?.g === 1 && inp.hit; if ((a || b) && !help) { if (!r.pose) { const q = st < -.4 ? 1 : st > .4 ? 2 : y > 0 ? 3 : y < 0 ? 4 : 0, g = a ? 0 : 1; r.pose = { k: SETS[g][q], g, t: 0 }; r.said = 1; } r.pose.t += dt; } else if (r.pose) letGo(r); }
// touching down: names what was done. Gives null for a crash
export function land(r) { letGo(r); const f = Math.round(abs(r.fl) / (2 * PI)), ef = abs(near(r.fl)), t = r.air; if (ef > 1.45) return null; const back = r.fl < 0; if (f) add(r, (f > 1 ? ['', '', 'Double ', 'Triple ', 'Quad '][min(4, f)] : '') + (r.wt > .3 ? 'Flip Whip' : back ? 'Back Flip' : 'Front Flip'), 380 * f * (1 + (f - 1) * .5) * (back ? 1 : 1.15) + (r.wt > .3 ? 160 : 0)); else if (r.wt > .28) add(r, r.wt > .8 ? 'Mega Whip' : 'Whip', 80 + r.wt * 240); if (t > 1.7) add(r, 'Big Air', (t - 1.2) * 220);
  const L = r.list, clean = ef < .5; r.fl = r.flv = r.wp = 0; r.list = []; if (!L.length) return { p: 0, L, clean }; let s = 0; for (const q of L) { const u = (r.used ??= {})[q.n] = (r.used[q.n] || 0) + 1; s += q.p * [1, 1, .75, .6, .45][min(4, u)]; } return { p: Math.round(s * (1 + (L.length - 1) * .35) * (clean ? 1.2 : .85) / 10) * 10, L, clean }; }
// the others: a figure prepared at the lip, done in time or nearly
export function plan(r, rnd, wit) { if (r.long < .8 || rnd() > .06 + wit * .6) return; const f = r.long > 1.25 && rnd() < .5 ? rnd() < .75 ? -1 : 1 : 0, all = SETS.flat(); r.plan = { f, k: !f || rnd() < .25 ? all[floor(rnd() * all.length)] : null, w: rnd() < .4 ? rnd() < .5 ? 1 : -1 : 0, bad: rnd() > .955 + wit * .03 }; }
export function follow(r, dt) { const p = r.plan; if (!p) return; const q = clamp(r.air / max(.3, r.long * .86), 0, 1); r.fl = p.f * 2 * PI * ss(.06, p.bad ? 1.5 : 1, q); r.wp += ((!p.f && q > .1 && q < .75 ? p.w * .9 : 0) - r.wp) * min(1, dt * 6); if (abs(r.wp) > .5) r.wt += dt; if (p.k && q > .15 && q < .75) { r.pose ??= { k: p.k, g: 0, t: 0 }; r.pose.t += dt; } else if (r.pose) letGo(r); }
void hypot;
