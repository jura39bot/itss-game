// The ski jump: in-run, take-off, flight with balance and wind, landing, five marks. z = 0 at the lip, y = 0 at the lip. Metres and seconds.
import { clamp } from './slope.js';
const g = 9.81;
export const HILLS = [
  { id: 'k90', K: 90, lf: .0046, sky: 'day', wind: 1.2 }, { id: 'k120', K: 120, lf: .004, sky: 'dusk', wind: 1.8 }, { id: 'k185', K: 185, lf: .0042, sky: 'night', wind: 2.5 },
];
export class Hill {
  constructor(D) { this.D = D; const K = this.K = D.K, n = this.n = K * .866, h = K * .5; this.s0 = 2 + K * .008; this.t1 = .68; const b = this.b = (this.t1 * n - (h - this.s0)) / (n * n); this.m0 = this.t1 - 2 * b * n; this.n2 = n * 1.16; this.y2 = this.poly(n) - this.t1 * (this.n2 - n); this.R = this.n2 + K * .72; this.end = this.R + 120; this.arc = [0]; this.G = .62; this.L = 40 + K * .47; this.flat = 11; this.lf = D.lf; this.v0 = (K / 120) ** .56 * 25.4 * (K > 150 ? .975 : 1); }
  poly(z) { return -this.s0 - this.m0 * z - this.b * z * z; }
  y(z) { if (z < 0) return -this.s0 - 1.5 + z * -.36; if (z < this.n) return this.poly(z); if (z < this.n2) return this.poly(this.n) - this.t1 * (z - this.n); const l = this.R - this.n2, u = Math.min(1, (z - this.n2) / l); return this.y2 - this.t1 * l * (u - u * u / 2) + Math.max(0, z - this.R) * .03; }
  slope(z) { return (this.y(z + .3) - this.y(z - .3)) / .6; }
  // in-run: straight, a curve, then the table at -10.5 degrees. z from -L to 0
  run(z) { const t = .185, a = this.flat, c = 16, u = -z; if (u < a) return u * t; if (u < a + c) { const q = u - a; return a * t + q * t + (this.G - t) * q * q / (2 * c); } return a * t + c * t + (this.G - t) * c / 2 + this.G * (u - a - c); }
  metres(z) { const i = Math.max(0, Math.floor(z)); while (this.arc.length <= i + 1) { const k = this.arc.length; this.arc.push(this.arc[k - 1] + Math.hypot(1, this.y(k) - this.y(k - 1))); } return this.arc[i] + (this.arc[i + 1] - this.arc[i]) * (z - i); }
}
// st as in cast.js. level 0..2. I: { x, y (+1 forward), jump (pressed now), tuck }
export class Jump {
  constructor(H, st, level = 0, wind) { this.H = H; this.st = st.map(v => v / 10); this.level = level; this.wind = wind ?? (Math.random() * 1.7 - .7) * H.D.wind; this.z = -H.L; this.y = H.run(this.z); this.x = 0; this.v = 0; this.mode = 'gate'; this.t = 0; this.fw = 0; this.fv = 0; this.ro = 0; this.rv = 0; this.ev = []; this.wob = 0; this.wt = 0; this.ph = Math.random() * 9; this.q = 0; this.vy = this.vz = 0; this.pitch = 0; }
  emit(k, o) { this.ev.push({ k, ...o }); }
  step(dt, I) {
    const { H, st } = this; this.t += dt;
    if (this.mode === 'gate') { if (I.jump) { this.mode = 'run'; this.t = 0; this.emit('go'); } return; }
    if (this.mode === 'run') { const s = (H.run(this.z + .1) - H.run(this.z - .1)) / .2, a = -s / Math.hypot(1, s); if (I.x) this.wt += dt * .5; const top = H.v0 * (.985 + st[0] * .03) * (1 - Math.min(.02, this.wt * .02)); this.v += (g * a * 1.8) * dt; this.v = Math.min(this.v, top * Math.sqrt(clamp((this.z + H.L) / (H.L * .8), .001, 1))); this.v = Math.max(this.v, 1.5); this.z += this.v * dt / Math.hypot(1, s); this.y = H.run(this.z);
      if (I.jump && this.z > -26) { const d = -this.z / this.v; this.q = clamp(1 - Math.max(0, d - .02) / .34, 0, 1); this.early = d; return this.off(); } if (this.z >= 0) { this.q = .12; this.early = 0; this.late = 1; this.off(); } return; }
    if (this.mode === 'air') {
      this.at += dt; const k = [1, 1.35, 1.75][this.level] * (1.35 - st[3] * .5), w = this.wind, G1 = Math.sin(this.t * 1.7 + this.ph) + .6 * Math.sin(this.t * 3.1 + this.ph * 2), G2 = Math.sin(this.t * 1.35 + this.ph * 3) + .5 * Math.sin(this.t * 2.6 + this.ph);
      this.fv += (this.fw * 1.1 * k + G1 * .55 * k + (I.y || 0) * 3.4) * dt; this.rv += (this.ro * 1.1 * k + G2 * .55 * k + (I.x || 0) * 3.4) * dt; this.fv *= 1 - dt * 1.3; this.rv *= 1 - dt * 1.3; this.fw += this.fv * dt; this.ro += this.rv * dt; const bad = Math.hypot(this.fw, this.ro); this.wob += Math.max(0, bad - .22) * dt;
      const vr = Math.hypot(this.vz - w, this.vy), form = 1 - Math.min(1, bad * bad * .85), sc = 120 / H.K, fade = 1 - .5 * clamp((this.z / H.n - .45) / .75, 0, 1), lift = (H.lf * form + .0012) * fade * (.94 + st[2] * .08) * sc, dr = (.0019 + bad * bad * .0022) * sc, ux = (this.vz - w) / vr, uy = this.vy / vr; this.vz += (-dr * ux - lift * uy) * vr * vr * dt; this.vy += (-g - dr * uy * vr * vr + lift * ux * vr * vr) * dt; this.z += this.vz * dt; this.y += this.vy * dt; this.x += this.ro * dt * -1.3; const h = this.y - H.y(this.z); this.high = h;
      if (I.jump && !this.tele && h < 9) { this.tele = 1; this.th = h; this.emit('tele'); } if (this.tele) { this.tt = (this.tt || 0) + dt; this.vz -= this.vz * .06 * dt; this.vy -= 2 * dt; } if (bad > 1.15) return this.crash('air'); if (h <= 0) this.land(); return;
    }
    if (this.mode === 'out' || this.mode === 'down') { const s = H.slope(this.z), a = -s / Math.hypot(1, s), f = this.mode === 'down' ? 7 : this.z > H.R ? 5.5 : .8; this.v = Math.max(0, this.v + (g * a - f) * dt); this.z += this.v * dt / Math.hypot(1, s); this.y = H.y(this.z); this.ot += dt; if (this.ot > 2.6) this.done = true; }
  }
  off() { const { H } = this, s = -.185, l = Math.hypot(1, s), up = (1.1 + 1.9 * this.q * (.8 + this.st[2] * .25)) * Math.sqrt(H.K / 120); this.y = Math.max(this.y, H.run(Math.min(0, this.z))); this.vz = this.v / l; this.vy = this.v * s / l + up; this.fw = (1 - this.q) * .3 * (this.late ? -1 : 1); this.mode = 'air'; this.at = 0; this.emit('off', { q: this.q }); }
  crash(why) { this.fell = 1; this.why = why; if (this.mode === 'air') { this.spin = 1; const n = Math.min(this.z, this.H.end - 5); this.z = n; } if (this.y > this.H.y(this.z) + .3) { this.mode = 'air'; this.fw = this.ro = 0; this.tumble = 1; this.emit('tumble'); this.step = this.drop; return; } this.finish(); }
  drop(dt) { this.t += dt; this.vy -= g * dt; this.z += this.vz * dt; this.y += this.vy * dt; if (this.y <= this.H.y(this.z)) { delete this.step; this.finish(); } }
  land() { const bad = Math.hypot(this.fw, this.ro), s = this.H.slope(this.z), sink = Math.abs(this.vz * s - this.vy) / Math.hypot(1, s); this.sink = sink; this.ok = this.tele && this.tt > .16 && this.tt < .95; if (bad > .8 || (sink > 9.5 && !this.ok) || this.tele && this.tt < .07 && bad > .45) this.fell = 1; this.finish(); }
  finish() { const { H } = this; this.y = H.y(this.z); this.v = Math.hypot(this.vz, this.vy) * .93; this.mode = this.fell ? 'down' : 'out'; this.ot = 0; this.dist = Math.max(0, Math.round(H.metres(this.z) * 2) / 2); // half metres, as on a real hill
    const style = this.fell ? 10.5 : 19.4 + this.st[4] * .5 - Math.min(5, this.wob * 3.4) - (this.ok ? 0 : this.tele ? 1.5 : 2.5) - (1 - this.q) * .7; this.marks = [0, 1, 2, 3, 4].map(i => Math.round(clamp(style + Math.sin(this.ph * 7 + i * 2.4) * .55, 5, 20) * 2) / 2); const m = [...this.marks].sort((a, b) => a - b).slice(1, 4); this.style = m.reduce((a, b) => a + b, 0); this.pts = Math.max(0, Math.round((60 + (this.dist - H.K) * (H.K > 150 ? 1.2 : H.K > 100 ? 1.8 : 2) + this.style) * 10) / 10); this.emit('land', { fell: this.fell, ok: this.ok }); }
}
export const rivalJump = (K, k) => { const d = Math.round((K * (.84 + k * .2) + (Math.random() - .5) * K * .1) * 2) / 2, s = 48 + k * 7 + Math.random() * 3; return { dist: d, pts: Math.max(0, Math.round((60 + (d - K) * (K > 150 ? 1.2 : K > 100 ? 1.8 : 2) + s) * 10) / 10) }; };

