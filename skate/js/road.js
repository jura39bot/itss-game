// Street race: the brawl engine of the motorbike game with skateboards. Slower, driven by the slopes, with ollies over what is in the way.
import { TRACKS as T0, BIKES as B0 } from '../../moto/js/data.js';
import { Race, HALF, EDGE, G } from '../../moto/js/sim.js';
import { CAST, COP } from './cast.js';
import { BOARDS } from './data.js';
export { HALF };
// this page has its own copy of the tables, so the motorbike game keeps its roads and bikes
T0.splice(0, T0.length,
  { id: 'coast', len: 1500, seed: 5, curve: .9, hill: 1.1, sky: ['#2f9bea', '#bfeaff'], ground: '#e8cf8d', grass: '#7cc25a', fog: '#c4ebf7', sun: '#fff3d0', props: ['palm', 'palm', 'rock', 'hut'], sea: true },
  { id: 'forest', len: 1750, seed: 17, curve: 1.15, hill: 1.5, sky: ['#3f86c9', '#dcefe9'], ground: '#4f9a46', grass: '#5fae4d', fog: '#cfe6dc', sun: '#fff6dd', props: ['pine', 'pine', 'pine', 'rock'] },
  { id: 'desert', len: 1950, seed: 29, curve: 1.05, hill: 1.35, sky: ['#d9603b', '#ffd08a'], ground: '#d98f52', grass: '#c97a43', fog: '#ffc58a', sun: '#ffc27a', props: ['cactus', 'cactus', 'mesa', 'rock'] },
  { id: 'city', len: 2200, seed: 41, curve: 1.1, hill: 1, sky: ['#141a3c', '#c2527f'], ground: '#2b3350', grass: '#38426a', fog: '#5a3f6c', sun: '#ffb3c8', props: ['tower', 'tower', 'lamp', 'tower'], night: true });
B0.splice(0, B0.length, ...BOARDS);
export const ROADS = T0, PRIZES = [500, 320, 200, 120];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), stats = c => { const [sp, pop, bal, spin, hit, tough] = c.st; return { top: sp, accel: (sp + pop) / 2, grip: (bal + spin) / 2, punch: hit, tough, chaos: 5 }; };
let mine = 'nina', order = [], next = 0;
export class Street extends Race {
  static make(o) { mine = o.who; order = CAST.filter(c => c.id !== mine).sort(() => Math.random() - .5); next = 0; const r = new Street({ track: o.track, rider: 'ubuntu', bike: o.board, level: o.level }); r.riders = r.riders.slice(-8); r.riders.forEach((q, i) => { q.s = 22 - (i >> 1) * 4; q.Y = r.road.elev(q.s); q.trk = null; }); return r; }
  rider(id, s, x, B) { const c = id === 'cop' ? COP : id === 'ubuntu' ? CAST.find(c => c.id === mine) : order[next++ % order.length]; if (id === 'cop') B = { top: 31, accel: 12, grip: 1.2, tough: 1.5 }; const r = super.rider(id, s, x, B); r.id = c.id; r.S = stats(c); r.c = c; r.push = 0; return r; }
  top(r) { return r.B.top * (.88 + r.S.top * .015) * (.85 + .15 * r.bk / 100); }
  drive(r, dt, gas, steer, brake) {
    const top = this.top(r) * (r.boost ? 1.26 : 1), off = Math.abs(r.x) > HALF + .4, R = this.road, k = R.curv(r.s), sl = R.slope(r.s), ground = r.air <= 0;
    if (ground) { const lim = off ? 9 : top; if (r.v < lim) r.v += r.B.accel * (.8 + r.S.accel * .045) * (r.boost ? 1.9 : 1) * gas * Math.max(.1, 1 - (r.v / top) ** 1.6) * dt; else r.v -= (off ? 15 : 5) * dt; r.v -= (brake * 15 + (gas > 0 ? 0 : 1.2) + sl * 11) * dt; r.push = gas > 0 && r.v < top * .55 && !r.boost ? (r.push + dt * 1.6) % 1 : 0; }
    r.v = Math.max(0, r.v); r.s += r.v * dt; const want = steer * (5 + r.S.grip * .34) * r.B.grip * Math.min(1, r.v / 7) * (r.stag > 0 ? .1 : 1); r.vx += (want - r.vx) * Math.min(1, dt * (ground ? 7 : 1.4)); r.sh *= Math.exp(-dt * 2.8); if (Math.abs(r.sh) < .2) r.sh = 0; r.x += (r.vx + r.sh - (ground ? k * r.v * r.v * .28 : 0)) * dt; r.lean += (clamp((r.vx + r.sh) * .08 + k * r.v * 1.6, -.6, .6) - r.lean) * Math.min(1, dt * 8);
    const g = R.elev(r.s), gv = R.slope(r.s) * r.v; r.Y += r.vy * dt; r.vy -= G * dt; if (r.trk) { r.trk.t += dt; if (r.trk.t >= r.trk.d && !r.trk.ok) { r.trk.ok = 1; if (r.me) { this.cash += 25; r.nitro = Math.min(1, r.nitro + .22); this.emit('bonus', { k: 'flip', n: 25, name: r.trk.k }); } } }
    if (r.Y <= g + .02 || (r.air <= 0 && r.vy + G * dt - gv < 1.7)) { if (r.air > .3) { this.emit('land', { r, t: r.air }); if (r.me && r.air > 1.2) { this.cash += 20; this.emit('bonus', { k: 'jump', n: 20 }); } if (r.trk && !r.trk.ok) { r.stag = .7; r.v *= .75; } } r.trk = null; r.Y = g; r.vy = gv; r.air = 0; r.over = null; } else r.air += dt;
    r.off = off; if (Math.abs(r.x) > EDGE) { r.x = Math.sign(r.x) * EDGE; if (r.v > 9) this.crash(r, 'scenery'); else r.v *= .9; }
  }
  jump(r) { if (r.air > 0 || r.state !== 'ride') return; r.vy = this.road.slope(r.s) * r.v + 7.3 + (r.c.st[1] - 7) * .12; r.air = .01; r.Y += .03; this.emit('ollie', { r }); }
  human(r, I, dt) { super.human(r, { ...I, wheel: false }, dt); if (I.jump) this.jump(r); if (I.flip && r.air > 0 && !r.trk) { r.trk = { k: I.flip, t: 0, d: .5 }; this.emit('flip', { r }); } if (r.air > 0) for (const c of this.cars) if (r.over !== c.id && Math.abs(c.s - r.s) < 2 && Math.abs(c.x - r.x) < 1.2 && r.Y - this.road.elev(r.s) > 1.4) { r.over = c.id; this.cash += 60; r.nitro = 1; this.emit('bonus', { k: 'over', n: 60 }); } }
  ai(r, dt) { super.ai(r, dt); if (r.state !== 'ride' || r.air > 0) return; for (const g of this.gnus) { const d = g.s - r.s; if (d > 2 && d < r.v * .42 && Math.abs(g.x - r.x) < 1.8 && this.rnd() < .5) return this.jump(r); } if (this.rnd() < dt * .05) { this.jump(r); r.trk = { k: this.rnd() < .5 ? 'kick' : 'heel', t: 0, d: .5 }; } }
  traffic(dt) { super.traffic(dt); for (const c of this.cars) if (!c.slow) { c.slow = 1; c.v *= c.v < 0 ? .62 : .5; } }
}
