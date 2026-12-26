// The pump track: a tarmac line running down the mountain. The board moves with the same engine as the skis; pumping, board flips and boost pads are added here. No graphics.
import { Ski, Bot } from '../../ski/js/ride.js';
import { Slope, clamp } from '../../ski/js/slope.js';
import { FLIPS, GRABS } from './tricks.js';
const K = (z, L, H, tab, lan, x = 0, w = 40) => ({ k: 'kick', z, x, w, L, H, tab, lan }), wave = (z, n, L = 13, H = 1) => Array.from({ length: n }, (_, i) => ({ k: 'roll', z: z + i * L, L, H })), rail = (z, x, L, h = .36) => ({ k: 'rail', z, x, L, h, up: 0 }), pad = (z, x = 0) => ({ k: 'pad', z, x });
export const FLOWS = [
  { id: 'pines', len: 1260, w: 4.8, g: .23, berm: 40, bend: [[17, 46, 0], [6, 24, 1]], sky: 'day', gold: 71, f: [...wave(48, 4), pad(118), K(150, 9, 1.7, 15, 24), ...wave(224, 3, 14, 1.1), rail(322, 2.4, 18), pad(300, -2.2), K(345, 10, 2.1, 20, 30), ...wave(430, 5), pad(512), K(536, 10, 2.3, 23, 34), rail(622, -2.4, 18), ...wave(672, 4, 14, 1.2), pad(745, 2), K(775, 9, 1.8, 16, 26), K(842, 10, 2.2, 21, 32), ...wave(930, 5, 13, 1.1), rail(1024, 0, 18), pad(1046), K(1075, 12, 2.9, 30, 42), ...wave(1180, 4)] },
  { id: 'ridge', len: 1480, w: 4.6, g: .26, berm: 44, bend: [[21, 48, 1], [6, 22, 0]], sky: 'dusk', gold: 84, f: [...wave(44, 5), pad(120), K(142, 10, 2.1, 20, 30), rail(200, -2.3, 18), rail(200, 2.3, 18), ...wave(260, 4, 14, 1.2), pad(326), K(346, 11, 2.5, 26, 36), ...wave(440, 6), K(540, 9, 1.8, 16, 24), K(602, 10, 2.2, 21, 30), pad(682, -2), rail(922, 0, 20), ...wave(745, 4, 14, 1.3), pad(822), K(850, 12, 2.9, 32, 42), ...wave(960, 5, 13, 1.1), K(1045, 10, 2.2, 22, 32), rail(1354, 0, 18), ...wave(1170, 5, 14, 1.2), pad(1254), K(1284, 13, 3.3, 37, 48), ...wave(1402, 4)] },
];
export class Flow extends Slope {
  constructor(D) { super(D); this.flow = true; this.rails = []; this.pads = D.f.filter(f => f.k === 'pad'); }
  at(x, z, o = {}) { o.y = this.h(x, z); return o; }
  // the slope under the wheels, compared with the slope of the whole hill: below zero is the back of a bump
  bump(x, z) { return (this.h(x, z + .8) - this.h(x, z - .8)) / 1.6 + this.D.g; }
}
export class Roller extends Ski {
  constructor(T, o) { super(T, o); this.board = { speed: 1, pop: 1, grip: 1, ...o.board }; this.pumped = 0; this.wave = 0; }
  get f() { return [Math.sin(this.a), 0, Math.cos(this.a)]; }
  get dist() { return this.p[2]; }
  get hot() { return this.boost > 0; }
  step(dt, I) {
    const { p, v, T, mode } = this; this.pumping = 0;
    if (mode === 'snow') {
      const b = T.bump(p[0], p[2]); if (I.jump && b < -.07 && this.speed < 34) { const k = Math.min(1, -b * 4) * 9 * dt / Math.max(4, this.speed); for (let i = 0; i < 3; i++) v[i] *= 1 + k; this.flow = Math.min(1, this.flow + dt * .42); this.pumping = 1; this.pumped += dt; } else if (this.pumped > .12) { this.emit('pump'); this.pumped = 0; } else this.pumped = 0;
      for (const q of T.pads) if (Math.abs(p[2] - q.z) < 1.8 && Math.abs(p[0] - T.fx(q)) < 1.7 && this.hitPad !== q) { this.hitPad = q; this.boost = Math.max(this.boost, 1.1); this.emit('pad'); }
    }
    if (mode === 'air' && I.flip && !this.flip && !this.pose) { this.flip = { k: I.flip, t: 0, d: FLIPS[I.flip].d }; this.emit('flip'); }
    if (this.flip) { this.flip.t += dt; if (this.flip.t >= this.flip.d) { const F = FLIPS[this.flip.k]; this.flip = null; if (this.mode === 'air') { this.add(F.n, F.pts * 1.6); this.emit('flipped'); } } }
    super.step(dt, { ...I, k: (I.k || 1) * 2.5 / this.board.speed, pose: this.flip ? null : I.pose }); if (this.mode === 'snow') { const s = this.speed, m = this.boost > 0 ? 25 : 21; if (s > m) { const k = 1 - Math.min(.5, (s - m) * .22 * dt); for (let i = 0; i < 3; i++) v[i] *= k; } } /* wheels and wind hold a board back more than skis */ if (this.mode !== 'air') this.flip = null;
  }
  hop(I, dt) { const u = super.hop(I, dt); return u ? u * this.board.pop * 1.12 : 0; }
  letGo() { const g = this.pose; this.pose = null; if (g && g.t > .2) this.add(GRABS[g.k].n, 100 + g.t * 280); }
  add(n, p) { super.add(n === 'Rail Slide' ? 'Boardslide' : n, p); }
}
export class Rival extends Bot { think(dt) { const I = super.think(dt), r = this.r, T = r.T, z = r.p[2], la = 6 + r.speed * .42, lane = clamp(this.lane, -T.w * .55, T.w * .55), want = Math.atan2(T.cx(z + la) + lane - r.p[0], la); if (r.mode === 'snow') { I.x = clamp(-(want - r.a) * 4.2, -1, 1); if (Math.abs(I.x) < .1) I.x = 0; I.up = Math.abs(I.x) < .5; I.k = 1.5 - this.k * .42; } I.flip = r.mode === 'air' && r.air > .15 && r.kick > 3 && !this.trick && !r.flip && r.list.length < 1 ? 'kick' : null; I.jump = false; return I; } }
export { clamp };
