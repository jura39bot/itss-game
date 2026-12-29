// The rules: who starts, who is first, what is picked up, knocked over or pushed. No graphics.
import { Bike, Brain } from './ride.js';
import { clamp } from './course.js';
export class Race {
  constructor(T, who, { mode = 'race', level = 1, auto = false, rnd = Math.random } = {}) {
    Object.assign(this, { T, mode, level, auto, rnd, t: 0, count: auto ? 0 : 3.4, state: auto ? 'run' : 'grid', done: [], ev: [], cogs: 0, zone: 0, split: [] }); this.gone = new Map();
    const L = mode === 'race' ? who : who.slice(0, 1), n = L.length; this.all = L.map((c, i) => { const slot = n > 1 ? (i + 2) % n : 0, r = new Bike(T, { st: c.st, z: 6.2 - (slot / 3 | 0) * 2.6, d: n > 1 ? (slot % 3 - 1) * 2.1 : 0 }); Object.assign(r, { c, i, cd: 0, sh: 0 }); if (i || auto) r.brain = new Brain(r, auto && !i ? .8 : [.3, .62, .9][level] + i * .075, i); return r; }); this.me = this.all[0]; this.me.me = 1;
  }
  emit(k, r, o) { this.ev.push({ k, r, ...o }); }
  rank() { return this.all.slice().sort((a, b) => (a.place || 99) - (b.place || 99) || b.z - a.z); }
  step(dt, I = {}) {
    if (this.state === 'grid') { const a = Math.ceil(this.count); this.count -= dt; if (Math.ceil(this.count) !== a) this.emit('count', null, { n: Math.ceil(this.count) }); if (this.count <= 0) { this.state = 'run'; this.emit('go'); if (I.up) { this.me.boost = .7; this.me.u = 5; } } return; }
    this.t += dt; const { me, T } = this; for (const r of this.all) { let J = I; if (r.end) J = { x: clamp(r.d * .4, -1, 1), down: r.u > 2 || r.z > T.end - 30, k: 2 }; else if (r.brain) { J = r.brain.think(dt, this.rnd); if (r !== me && !this.auto) { const q = r.z - me.z; J.k *= 1 + clamp((q - [2, 8, 16][this.level]) / [45, 65, 90][this.level], -[.14, .23, .27][this.level], [1.3, 1, .7][this.level]); if (q > [12, 28, 45][this.level]) J.boost = false; } } if (r.z > T.end) { r.z = T.end; r.u = 0; continue; } r.step(dt, J); for (const e of r.ev.splice(0)) this.emit(e.k, r, e); if (!r.end && r.z >= T.len) { r.end = this.t; this.done.push(r); r.place = this.done.length; this.emit('finish', r, { p: this.done.length }); } }
    this.hits(dt); while (this.zone < T.zones.length - 1 && me.z >= T.zones[this.zone + 1].z) { this.zone++; this.split[this.zone] = this.t; this.emit('zone', me, { n: this.zone, id: T.zones[this.zone].id }); }
  }
  hits(dt) {
    const { T, all, me } = this; for (const r of all) { r.cd = Math.max(0, r.cd - dt); r.sh = Math.max(0, r.sh - dt); if (r.end) continue; const z = r.z, y = r.y - T.h(r.d, r.z), lz = r.lz ?? z; r.lz = z;
      T.things(z, o => { if (this.gone.has(o.id)) return; const dz = o.z - z, dx = o.d - r.d; if (Math.abs(dz) > 3) return; const pass = lz < o.z && z >= o.z; if (o.k === 'cog') { if (r.me && (Math.abs(dz) < .9 || pass) && Math.abs(dx) < o.r + .2 && y < 2.4) { this.gone.set(o.id, 1); this.cogs++; r.flow = Math.min(1, r.flow + .055); r.score += 50; this.emit('cog', r, { o }); } return; }
        if (r.mode === 'bail' || !(Math.abs(dz) < o.r * .7 || pass)) return; const a = Math.abs(dx); if (a > o.r + .3) { if (pass && r.me && a < o.r + .75 && r.u > 11 && !o.soft && y < 1.5) { r.flow = Math.min(1, r.flow + .09); this.emit('close', r, { o }); } return; } if (y > o.h) return; if (o.soft) { this.gone.set(o.id, 1); this.emit('smash', r, { o }); if (r.me) { r.score += 30; r.flow = Math.min(1, r.flow + .03); } return; } if (r.safe > 0) { r.d -= Math.sign(dx || 1) * .04; return; }
        if (a > o.r - .05) { r.vd = -Math.sign(dx) * 3.4; r.u *= .88; r.safe = .35; this.emit('bump', r, { o }); return; } r.vd = -Math.sign(dx || 1) * 2; r.u *= .45; r.fall(o.k); for (const e of r.ev.splice(0)) this.emit(e.k, r, e); }); // brushing past only knocks the rider aside
      if (r.me) for (const q of T.rings) if (lz < q.z && z >= q.z && Math.abs(r.y + 1 - q.y) < 2.3 && Math.abs(r.d - q.d) < 2.2 && r.mode === 'air') { r.score += 250; r.flow = Math.min(1, r.flow + .16); this.emit('ring', r, { q }); } }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dz = b.z - a.z, dx = b.d - a.d; if (Math.abs(dz) > 1.3 || Math.abs(dx) > .72 || Math.abs(a.y - b.y) > 1.3 || a.mode === 'bail' || b.mode === 'bail') continue; const s = Math.sign(dx) || (a.i & 1 ? 1 : -1), p = (.72 - Math.abs(dx)) * .5; a.d -= s * p; b.d += s * p; a.vd -= s * 10 * dt; b.vd += s * 10 * dt; }
    if (this.mode === 'race' && this.state === 'run') for (const r of all) { if (r.brain && !r.cd && !this.auto && r.mode === 'road' && this.rnd() < dt * .16 * (1 + this.level)) r.want = 1; if (!r.want) continue; r.want = 0; if (r.cd || r.mode !== 'road') continue; r.cd = .8; r.sh = .32; let q = null; for (const o of all) if (o !== r && o.mode === 'road' && Math.abs(o.z - r.z) < 1.9 && Math.abs(o.d - r.d) < 2) q = o; r.shs = q ? Math.sign(q.d - r.d) || 1 : r.x > 0 ? -1 : 1; if (r.me) this.emit('swing', r); if (!q) continue; q.vd += r.shs * (5.5 + r.st[5] * 3); q.u *= .93; this.emit('shove', r, { q }); if (r.me) r.flow = Math.min(1, r.flow + .14); if (q.safe <= 0 && this.rnd() < (q.me ? .05 : .3)) { q.fall('shove'); for (const e of q.ev.splice(0)) this.emit(e.k, q, e); } }
    void me;
  }
}
