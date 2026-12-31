// The rules: countdown, clock, splits, notes of the co-driver, ghost of the best run, rivals' times, duel.
import { Car, Pilot, makeWorld, carBy } from './car.js';
import { rng, clamp } from './stage.js';
const { min, max, abs, round, floor } = Math, HZ = 1 / 60;
// time of a very good run on each stage, in seconds; the rivals are measured against it
export const PAR = { jura: 128, sud: 136, pins: 137, nuit: 132, leman: 169 }, LEVEL = { easy: [1.24, .034, .74], normal: [1.11, .028, .86], hard: [1.0, .022, .99] };
// duel: how much faster the rival may drive to come back, and where it likes to be (metres ahead of you)
const DUEL = { easy: [1.12, -14], normal: [1.2, 0], hard: [1.12, 25] };
export const RIVALS = [['Ada Virage', 'fr'], ['Grace Glisse', 'us'], ['Ken Kernel', 'us'], ['Séb Segfault', 'fr'], ['Dæmon Dérape', 'se'], ['Root Rautinen', 'fi'], ['Pipo Pipeline', 'it']];
export const rivals = (id, level, seed) => { const [a, b] = LEVEL[level], r = rng(seed * 31 + id.length * 977 + id.charCodeAt(0) * 53); return RIVALS.map(([n], i) => { const f = a + b * i + (r() - .5) * .07, t = PAR[id] * f; return { n, t: +t.toFixed(2), sp: [.25, .5, .75].map(q => t * (q + (r() - .5) * .012)) }; }); };
export class Race {
  constructor(R, T, { car, mode = 'single', level = 'normal', ghost = null, O2, demo = false, seed = 1 }) { Object.assign(this, { R, T, mode, level, ghost, demo, O2 }); this.w = makeWorld(R, T); this.spec = carBy(car); this.me = new Car(R, this.w, T, this.spec, { level, ai: demo ? 1 : 0 }); this.ev = this.me.ev; this.pilot = new Pilot(this.me, demo ? .94 : 1); this.list = mode === 'rally' ? rivals(T.id, level, seed) : null;
    if (mode === 'duel' && !demo) { const o = ['shadow', 'vanguard', 'kodiak', 'bantam', 'c15', 'wr'].filter(c => c !== car); this.foeSpec = carBy(o[seed % o.length]); this.foe = new Car(R, this.w, T, this.foeSpec, { O: O2, ai: 1 }); this.fp = new Pilot(this.foe, LEVEL[level][2], -.9); this.near = DUEL[level]; }
    this.start(); }
  start() { const { T } = this, d = this.foe ? 2.3 : 0; this.me.set(T.start, d); this.foe?.set(T.start, -d); Object.assign(this, { t: 0, state: this.demo ? 'run' : 'count', cd: 3.6, acc: 0, k: 1, nt: 0, notes: [], split: 0, splits: [], best: 0, far: T.start, rec: [], done: 0, resets: 0, topV: 0, air: 0, cut: 0, froze: 0, foeT: 0, lead: 0 }); this.ev.length = 0; }
  // the ghost: ten positions a second, whole numbers
  shot() { const p = this.me.b.translation(), r = this.me.b.rotation(); this.rec.push(round(p.x * 50), round(p.y * 50), round(p.z * 50), round(r.x * 1e3), round(r.y * 1e3), round(r.z * 1e3), round(r.w * 1e3)); }
  ghostAt(t) { const g = this.ghost?.d; if (!g) return null; const i = min(g.length / 7 - 2, floor(t * 10)), f = clamp(t * 10 - i, 0, 1); if (i < 0) return null; const a = i * 7, L = j => g[a + j] + (g[a + 7 + j] - g[a + j]) * f, s = g[a + 3] * g[a + 10] + g[a + 4] * g[a + 11] + g[a + 5] * g[a + 12] + g[a + 6] * g[a + 13] < 0 ? -1 : 1, q = [3, 4, 5, 6].map(j => g[a + j] * (1 - f) + s * g[a + 7 + j] * f), l = Math.hypot(...q) || 1, v = Math.hypot(g[a + 7] - g[a], g[a + 9] - g[a + 2]) / 5; return { p: [L(0) / 50, L(1) / 50, L(2) / 50], q: q.map(e => e / l), v }; }
  // easy level: a light hand on the wheel, towards the road
  aid(st) { const w = this.pilot.think().st; return clamp(st + w * (st * w < 0 ? .3 : .45), -1, 1); }
  reset() { if (this.state !== 'run') return; const c = this.me; c.set(clamp(min(c.i, this.far), this.T.start, this.T.goal - 6), 0, 3); this.resets++; this.ev.push(['back', 0]); }
  rank() { if (!this.list) return this.foe ? (this.me.i + (this.me.done || 0) >= this.foe.i ? 1 : 2) : 0; return 1 + this.list.filter(r => r.t < this.t).length; }
  update(dt, I) { this.acc = min(.1, this.acc + dt); while (this.acc >= HZ) { this.acc -= HZ; this.step(I); I.up = I.dn = 0; } this.k = this.acc / HZ; }
  step(I) { const { T, me, foe } = this, go = this.state === 'run', done = this.state === 'done'; if (this.state === 'count') { const a = this.cd; this.cd -= HZ; for (const n of [3, 2, 1]) if (a > n && this.cd <= n) this.ev.push(['count', n]); if (this.cd <= 0) { this.state = 'run'; this.ev.push(['go']); } }
    const inp = done ? { st: me.v > 2 ? this.pilot.think().st : 0, thr: 0, brk: me.v > 1 ? .75 : 0, hb: me.v < 3 } : this.demo || I.auto ? { ...this.pilot.think(), up: 0, dn: 0 } : this.level === 'easy' && !I.hb && me.v > 6 ? { ...I, st: this.aid(I.st || 0) } : I; if (!me.B) me.mark(); me.step(HZ, inp, this.state === 'count' && !this.demo || !!I.park); if (foe) { if (!foe.B) foe.mark(); const gap = foe.i - me.i; this.fp.c = foe; { const beside = gap > -3 && gap < 14, want = beside ? (me.lat > foe.lat ? -1.9 : 1.9) : -.6; this.fp.lane += clamp(want - this.fp.lane, -HZ * 1.6, HZ * 1.6); } this.fp.m = clamp(1 - (gap - this.near[1]) * .007, .86, this.near[0]); const pw = clamp(1 - gap * .004, .8, 1.16), J = this.fp.think(); if (foe.i > T.goal) { J.thr = 0; J.brk = foe.v > 1 ? .6 : 0; } foe.step(HZ, { ...J, pw }, this.state === 'count'); for (const [e] of foe.ev.splice(0)) if (e === 'reset' && foe.i < T.goal) foe.set(clamp(foe.i, T.start, T.goal - 5), -1, 6); if (!this.foeT && foe.i >= T.goal) this.foeT = this.t; }
    this.w.step(); me.mark(); foe?.mark();
    for (let i = this.ev.length - 1; i >= 0; i--) if (this.ev[i][0] === 'reset') { this.ev.splice(i, 1); if (go) this.reset(); else if (!done) me.set(T.start); break; }
    if (!go) return; this.t += HZ; if (!this.demo) { if (round(this.t * 60) % 6 === 1 && this.rec.length < 7 * 6000) this.shot(); }
    if (me.i > this.far + 140) { me.set(this.far, 0, 3); this.ev.push(['back', 1]); } else this.far = max(this.far, me.i); this.topV = max(this.topV, me.v); if (me.air) this.air = max(this.air, me.airT);
    if (this.split < 3 && me.i >= T.splits[this.split]) { const n = this.split++; this.splits.push(+this.t.toFixed(2)); const ref = this.list ? min(...this.list.map(r => r.sp[n])) : this.foe ? null : this.ghost?.sp?.[n]; this.ev.push(['split', { n, t: this.t, d: ref ? this.t - ref : null }]); }
    // the notes come early enough to brake
    while (this.nt < T.notes.length && T.notes[this.nt].s < me.i + 22 + me.v * 2.5) { const n = T.notes[this.nt++]; if (n.e < me.i - 5) continue; this.notes.push(n); this.ev.push(['note', n]); } if (this.notes.length && this.notes[0].e < me.i - 3) this.notes.shift();
    if (me.i >= T.goal) { this.state = 'done'; this.final = +this.t.toFixed(2); this.shot(); if (this.list) this.place = this.rank(); else if (this.foe) this.place = this.foeT ? 2 : 1; this.ev.push(['finish', this.final]); } }
  free() { this.w.free(); }
}
void abs;
