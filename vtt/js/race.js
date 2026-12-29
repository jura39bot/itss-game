// The rules: who starts, who is first, what is picked up, knocked over or pushed. No graphics.
import { Bike, Brain } from './ride.js';
import { clamp } from './course.js';
export class Race {
  constructor(T, who, { mode = 'race', level = 1, auto = false, rnd = Math.random } = {}) {
    Object.assign(this, { T, mode, level, auto, rnd, t: 0, count: auto ? 0 : 3.4, state: auto ? 'run' : 'grid', done: [], ev: [], cogs: 0, zone: 0, split: [] }); this.gone = new Map();
    const L = mode === 'race' ? who : who.slice(0, 1), n = L.length; this.all = L.map((c, i) => { const slot = n > 1 ? (i + 2) % n : 0, r = new Bike(T, { st: c.st, z: 6.2 - (slot / 3 | 0) * 2.6, d: n > 1 ? (slot % 3 - 1) * 2.1 : 0, as: i || auto ? .5 : [.4, .3, .22][level] }); Object.assign(r, { c, i, cd: 0, sh: 0 }); if (i || auto) r.brain = new Brain(r, auto && !i ? .8 : [.3, .62, .9][level] + i * .075, i); return r; }); this.me = this.all[0]; this.me.me = 1;
  }
  emit(k, r, o) { this.ev.push({ k, r, ...o }); }
  rank() { return this.all.slice().sort((a, b) => (a.place || 99) - (b.place || 99) || b.z - a.z); }
  step(dt, I = {}) {
    if (this.state === 'grid') { const a = Math.ceil(this.count); this.count -= dt; if (Math.ceil(this.count) !== a) this.emit('count', null, { n: Math.ceil(this.count) }); if (this.count <= 0) { this.state = 'run'; this.emit('go'); if (I.up) { this.me.boost = .7; this.me.u = 5; } } return; }
    this.t += dt; const { me, T, all } = this; for (const r of this.all) { let J = I; if (r.end) J = { x: clamp(r.d * .4, -1, 1), down: r.u > 2 || r.z > T.end - 30, k: 2 }; else if (r.brain) { J = r.brain.think(dt, this.rnd); if (r !== me && !this.auto) { const q = r.z - me.z; J.k *= 1 + clamp((q - [2, 8, 16][this.level]) / [45, 65, 90][this.level], -[.14, .23, .27][this.level], [1.3, 1, .7][this.level]); if (q > [12, 28, 45][this.level]) J.boost = false; } } if (r.z > T.end) { r.z = T.end; r.u = 0; continue; } r.step(dt, J); this.drain(r); if (!r.end && r.z >= T.len) { r.end = this.t; this.done.push(r); r.place = this.done.length; this.emit('finish', r, { p: this.done.length }); } }
    // tucked in behind a rival: pulled along
    if (me.mode === 'road' && !me.end) { const q = all.find(o => o !== me && o.z - me.z > 1.4 && o.z - me.z < 8 && Math.abs(o.d - me.d) < .85); me.dr = q ? Math.min(1, (me.dr || 0) + dt * 1.6) : Math.max(0, (me.dr || 0) - dt * 2.5); if (q) { me.u += 2.4 * me.dr * dt; me.flow = Math.min(1, me.flow + dt * .1 * me.dr); if (me.dr === 1 && !(this.drT > this.t)) { this.drT = this.t + 5; this.emit('draft', me); } } }
    this.hits(dt); while (this.zone < T.zones.length - 1 && me.z >= T.zones[this.zone + 1].z) { this.zone++; this.split[this.zone] = this.t; this.emit('zone', me, { n: this.zone, id: T.zones[this.zone].id }); }
  }
  hits(dt) {
    const { T, all, me } = this; for (const r of all) { r.cd = Math.max(0, r.cd - dt); r.sh = Math.max(0, r.sh - dt); if (r.end) continue; const z = r.z, y = r.y - T.h(r.d, r.z), lz = r.lz ?? z; r.lz = z;
      T.things(z, o => { if (this.gone.has(o.id)) return; const dz = o.z - z, dx = o.d - r.d; if (Math.abs(dz) > 3) return; const pass = lz < o.z && z >= o.z; if (o.k === 'cog') { if (r.me && (Math.abs(dz) < .9 || pass) && Math.abs(dx) < o.r + .2 && y < 2.4) { this.gone.set(o.id, 1); this.cogs++; r.flow = Math.min(1, r.flow + .055); r.score += 50; r.hp = Math.min(1, r.hp + .06); this.emit('cog', r, { o }); } return; }
        if (r.mode === 'bail' || !(Math.abs(dz) < o.r * .7 || pass)) return; const a = Math.abs(dx); if (a > o.r + .3) { if (pass && r.me && a < o.r + .75 && r.u > 11 && !o.soft && y < 1.5) { r.flow = Math.min(1, r.flow + .09); this.emit('close', r, { o }); } return; } if (y > o.h) return; if (o.soft) { this.gone.set(o.id, 1); this.emit('smash', r, { o }); if (r.me) { r.score += 30; r.flow = Math.min(1, r.flow + .03); } return; } if (r.safe > 0) { r.d -= Math.sign(dx || 1) * .04; return; }
        if (a > o.r - .05) { r.vd = -Math.sign(dx) * 3.4; r.u *= .88; r.safe = .35; r.hp = Math.max(.05, r.hp - .14); r.wob = .8; this.emit('bump', r, { o }); return; } r.vd = -Math.sign(dx || 1) * 2; r.u *= .45; r.fall(o.k); this.drain(r); }); // brushing past only knocks the rider aside
      if (r.me) for (const q of T.rings) if (lz < q.z && z >= q.z && Math.abs(r.y + 1 - q.y) < 2.3 && Math.abs(r.d - q.d) < 2.2 && r.mode === 'air') { r.score += 250; r.flow = Math.min(1, r.flow + .16); this.emit('ring', r, { q }); } }
    if (this.auto) return; this.touch(dt); if (this.mode === 'race' && this.state === 'run') this.fight(dt);
  }
  // p: what it costs the bike. At zero the rider goes down, and whoever did it is paid for it
  hurt(o, p, by) { if (o.mode === 'bail' || o.safe > 0 || o.end) return; if (o.me) p *= [.3, .42, .55][this.level]; o.hp -= p; o.wob = Math.min(1, o.wob + .35 + p); o.hitT = .9; o.by = by; this.emit('hit', o, { p, by }); if (o.hp <= 0) { o.fall('shove'); this.drain(o); } }
  drain(r) { for (const e of r.ev.splice(0)) { this.emit(e.k, r, e); if (e.k === 'bail' && r.by && r.by !== r && (e.why === 'shove' || e.why === 'wall')) { const b = r.by; b.downs = (b.downs || 0) + 1; b.flow = Math.min(1, b.flow + .4); b.boost = Math.max(b.boost, .8); b.score += 400; b.hp = Math.min(1, b.hp + .25); this.emit('down', b, { q: r }); r.by = null; } } if (!r.hitT) r.by = null; }
  // two bikes in the same place: weight against weight. Speed goes across, both shake, the bikes suffer
  touch(dt) {
    const { all } = this; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dz = b.z - a.z, dx = b.d - a.d; if (Math.abs(dz) > 1.5 || Math.abs(dx) > .74 || Math.abs(a.y - b.y) > 1.2 || a.mode === 'bail' || b.mode === 'bail' || a.end || b.end) continue;
      const s = Math.sign(dx) || (a.i & 1 ? 1 : -1), P = this.pair ??= new Map(), key = i * 9 + j, fresh = !(P.get(key) > this.t), va = (a.vd - b.vd) * s, back = Math.abs(dx) < .42 && Math.abs(dz) > .8, f = dz > 0 ? a : b, g = dz > 0 ? b : a, du = f.u - g.u; P.set(key, this.t + .28);
      if (back) { if (du > 0) { if (du > 1.2 && fresh) { f.u -= du * .75; g.u += du * .35; this.hurt(g, Math.min(.4, du * .045), f); this.hurt(f, Math.min(.2, du * .02), g); this.emit('clash', f, { q: g, v: du }); } else f.u = Math.min(f.u, g.u + .6); } f.vd -= Math.sign((g.d - f.d) || 1) * 9 * dt; continue; }
      const p = (.74 - Math.abs(dx)) * .5; a.d -= s * p; b.d += s * p; if (va > 0) { const wa = .8 + a.st[5] * .5, wb = .8 + b.st[5] * .5, J = va * 1.45 / (1 / wa + 1 / wb); a.vd -= s * J / wa; b.vd += s * J / wb; for (const r of [a, b]) r.hd = clamp(r.vd / Math.max(8, r.u), -.45, .45); if (fresh && va > 1.1) { const q = Math.min(.3, va * .034); this.hurt(a, q * wb * .85, b); this.hurt(b, q * wa * .85, a); a.u *= .97; b.u *= .97; this.emit('clash', a, { q: b, v: va }); } } else { a.vd -= s * 6 * dt; b.vd += s * 6 * dt; } }
  }
  fight(dt) {
    const { all, me, level } = this; for (const r of all) { const nr = r.brain && r.mode === 'road' && me.mode === 'road' && !me.end; r.foe = nr && Math.abs(r.z - me.z) < 3.2 && !r.cd && (r.i + level) % 3 && Math.abs(me.d) < 1.9 ? me.d : null;
      if (nr && !r.cd && Math.abs(r.z - me.z) < 1.7 && Math.abs(r.d - me.d) < 1.6 && this.rnd() < dt * (.5 + level * .6)) r.want = 1; else if (r.brain && !r.cd && this.rnd() < dt * .05) r.want = 1;
      if (!r.want) continue; r.want = 0; if (r.cd || r.mode !== 'road') continue; let q = null, best = 9; for (const o of all) { const e = Math.abs(o.z - r.z) + Math.abs(o.d - r.d) * .6; if (o !== r && o.mode === 'road' && !o.end && Math.abs(o.z - r.z) < 2.2 && Math.abs(o.d - r.d) < 1.9 && e < best) { best = e; q = o; } } if (r.brain && !q) continue;
      r.cd = r.me ? .55 : 2.6 - level * .5; r.sh = .32; r.shs = q ? Math.sign(q.d - r.d) || 1 : r.x > 0 ? -1 : 1; r.vd += r.shs * 1.6; if (r.me) this.emit('swing', r); if (!q) continue;
      q.vd = r.shs * (5 + r.st[5] * 3); q.hd = clamp(q.vd / Math.max(8, q.u), -.45, .45); q.u *= .94; this.emit('shove', r, { q }); if (r.me) r.flow = Math.min(1, r.flow + .08); (this.pair ??= new Map()).set(Math.min(q.i, r.i) * 9 + Math.max(q.i, r.i), this.t + .5); this.hurt(q, r.me ? .34 + r.st[5] * .16 : q.me ? .12 + level * .05 : .22, r); }
  }
}
