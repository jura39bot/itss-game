// Race simulation in road space: s = metres along the road, x = metres to the right of its centre. No rendering here.
import { ROSTER } from '../../js/roster.js';
import { STATS, BIKES, WEAPONS, ARMS, TRACKS } from './data.js';
export const HALF = 5.6, EDGE = 12.5, LANE = 2.8, G = 17;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LV = [{ ai: .82, hit: .4, dmg: .5, cars: 3, cops: 1 }, { ai: .92, hit: .8, dmg: .8, cars: 5, cops: 2 }, { ai: 1, hit: 1.2, dmg: 1.05, cars: 8, cops: 3 }];
export const VEH = { car: { len: 4.4, w: 2, h: 1.5 }, van: { len: 5.6, w: 2.3, h: 2.5 }, truck: { len: 10, w: 2.7, h: 3.6 } };

export function makeRoad(k) { // heading, height and their slopes, all smooth functions of s
  const T = TRACKS[k], p = T.seed, ease = s => Math.min(1, Math.max(0, (s - 60) / 200)), bumps = [];
  for (let s = 420 + p * 3; s < T.len - 200; s += 430 + (p * 37 + s) % 260) bumps.push(s);
  const head = s => ease(s) * T.curve * (.55 * Math.sin(s / 128 + p) + .2 * Math.sin(s / 53 + p * 2) - .55 * Math.sin(p) - .2 * Math.sin(p * 2));
  const elev = s => { let y = ease(s) * T.hill * (6 * Math.sin(s / 118 + p * 3) + 1.8 * Math.sin(s / 49 + p) - 6 * Math.sin(p * 3) - 1.8 * Math.sin(p)); for (const b of bumps) { const d = (s - b) / 15; if (d > -1 && d < 1) y += 1.7 * (1 + Math.cos(d * Math.PI)) / 2 * (d > 0 ? (1 - d) ** .8 : 1); } return y; };
  const d = (f, s, e = .5) => (f(s + e) - f(s - e)) / (2 * e);
  return { T, len: T.len, bumps, head, elev, curv: s => d(head, s), slope: s => d(elev, s) };
}

export const POSTS = { coast: ['barrel', 'rack', 'rock'], forest: ['rock', 'stump', 'barrel'], desert: ['rock', 'barrel', 'sign'], snow: ['snowman', 'rock', 'barrel'], city: ['barrel', 'rack', 'sign'] };
export class Race {
  constructor({ track = 0, rider = 'ubuntu', bike = 0, level = 0, rnd = Math.random }) {
    Object.assign(this, { track, level, rnd, road: makeRoad(track), L: LV[level], events: [], t: 0, phase: 'count', ct: 3.6, n: 4, uid: 0, cash: 0, kos: 0, order: [] });
    const B = BIKES[bike], ids = ROSTER.map(r => r.id).filter(i => i !== rider).sort(() => rnd() - .5); ids.push(rider);
    this.riders = ids.map((id, i) => this.rider(id, 24 - Math.floor(i / 2) * 5, i % 2 ? 2.6 : -2.6, id === rider ? B : BIKES[Math.min(3, Math.floor(track * .6 + (i % 3) * .4))]));
    this.me = this.riders[this.riders.length - 1]; this.me.me = true;
    this.riders.forEach(r => { if (r !== this.me && rnd() < .3 + track * .07) this.arm(r, ARMS[rnd() * ARMS.length | 0]); });
    this.arm(this.me, 'bat');
    this.cars = []; this.gnus = []; this.items = []; for (let s = 170; s < this.road.len - 120; s += 95 + rnd() * 70) this.items.push({ id: ++this.uid, s, x: (rnd() * 4 | 0) * LANE - 4.2, kind: ['cash', 'cash', 'nitro', 'coffee', 'wrench', 'bat', 'bar', 'cable', 'keyboard'][rnd() * 9 | 0] });
    this.posts = []; const T = TRACKS[track], KP = POSTS[T.id]; for (const d of [-1, 1]) for (let s = 90 + rnd() * 30; s < this.road.len - 40; s += 17 + rnd() * 26) this.posts.push({ id: ++this.uid, s, x: d * (7.3 + rnd() * 3.6), kind: KP[rnd() * KP.length | 0] });
    if (T.night) for (let s = 34; s < this.road.len; s += 34) this.posts.push({ s, x: 7.6, kind: 'lamp' }, { s: s + 17, x: -7.6, kind: 'lamp' });
    this.copAt = [.2, .5, .75].slice(0, this.L.cops).map(f => f * this.road.len); this.bust = 0; this.nextCar = 130; this.nextGnu = 500 + rnd() * 300;
  }
  rider(id, s, x, B) {
    const S = STATS[id] || st0;
    return { key: this.uid++, id, S, B, s, x, v: 0, vx: 0, Y: this.road.elev(s), vy: 0, air: 0, hp: 100, bk: 100, arms: [], state: 'ride', atk: null, cd: 0, lean: 0, stag: 0, nitro: 1, boost: false, lane: x, think: 0, mood: .3 + S.chaos * .06, foe: null, done: 0, t: 0, st: 0, near: 0, insultCd: 0, sh: 0, pt: 0, pb: null, wh: 0, wt: 0, slot: (this.rnd() - .5) * 20 };
  }
  emit(type, o = {}) { this.events.push({ type, ...o }); }
  arm(r, k) { const a = r.arms.find(w => w.k === k); if (a) a.n = WEAPONS[k].uses; else { r.arms.unshift({ k, n: WEAPONS[k].uses }); if (r.arms.length > 3) r.arms.pop(); } }
  top(r) { return r.B.top * (.9 + r.S.top * .013) * (.82 + .18 * r.bk / 100); }
  place(r = this.me) { return 1 + this.riders.filter(q => q !== r && !q.cop && (q.done ? !r.done || q.done < r.done : !r.done && q.s > r.s)).length; }
  step(dt, I = {}) {
    if (this.phase === 'end') return; this.t += dt;
    if (this.phase === 'count') { this.ct -= dt; const c = Math.ceil(this.ct / .9); if (c !== this.n) { this.n = c; this.emit(c > 0 ? 'count' : 'go', { n: c }); } if (this.ct <= 0) this.phase = 'race'; return; }
    for (const r of this.riders) {
      if (r.state === 'out') continue; r.t += dt; r.cd -= dt; r.stag -= dt; r.insultCd -= dt; r.pt -= dt; if (r.state === 'ride') r.hp = Math.min(100, r.hp + dt * (r.me ? 2.2 : 1.2));
      if (r.state !== 'ride') { this.tumble(r, dt); continue; }
      if (r.done) { this.drive(r, dt, .3, clamp((r.lane - r.x) * .5, -1, 1), 0); continue; }
      if (r.me && !this.auto) this.human(r, I, dt); else if (r.cop) this.cop(r, dt); else this.ai(r, dt);
      this.strike(r, dt);
    }
    this.contact(dt); this.traffic(dt); this.pick(); this.police(dt);
    for (const r of this.riders) if (!r.done && !r.cop && r.state === 'ride' && r.s >= this.road.len) { r.done = this.t; this.order.push(r); if (r.me) { this.emit('finish', { p: this.place() }); this.over('finish'); } }
    if (this.ending) { this.et -= dt; if (this.et <= 0) { this.phase = 'end'; this.emit('end', { why: this.ending }); } }
  }
  over(why) { if (!this.ending) { this.ending = why; this.et = why === 'finish' ? 2.6 : 2.2; } }
  drive(r, dt, gas, steer, brake) {
    const top = this.top(r) * (r.boost ? 1.24 : 1), off = Math.abs(r.x) > HALF + .4, R = this.road, k = R.curv(r.s), sl = R.slope(r.s), ground = r.air <= 0;
    if (ground) { const lim = off ? 24 : top; if (r.v < lim) r.v += r.B.accel * (.8 + r.S.accel * .05) * (r.boost ? 1.8 : 1) * gas * Math.max(.08, 1 - (r.v / top) ** 1.6) * dt; else r.v -= (off ? 26 : 9) * dt; r.v -= (brake * 32 + (gas > 0 ? 0 : 4) + sl * 9) * dt; }
    r.v = Math.max(0, r.v); r.s += r.v * dt;
    const want = steer * (6 + r.S.grip * .42) * r.B.grip * Math.min(1, r.v / 13) * (r.stag > 0 ? .3 : 1) * (1 - .45 * r.wh / .8); r.vx += (want - r.vx) * Math.min(1, dt * (ground ? 7 : 1.2));
    r.sh *= Math.exp(-dt * 2.6); if (Math.abs(r.sh) < .2) r.sh = 0; r.x += (r.vx + r.sh - (ground ? k * r.v * r.v * .15 : 0)) * dt; r.lean += (clamp((r.vx + r.sh) * .075 + k * r.v * .8, -.75, .75) - r.lean) * Math.min(1, dt * 8);
    const g = R.elev(r.s), gv = R.slope(r.s) * r.v; r.Y += r.vy * dt; r.vy -= G * dt;
    if (r.Y <= g + .02 || (r.air <= 0 && r.vy + G * dt - gv < 2.2)) { if (r.air > .35) { this.emit('land', { r, t: r.air }); if (r.me && r.air > .7) { this.cash += 20; this.emit('bonus', { k: 'jump', n: 20 }); } } r.Y = g; r.vy = gv; r.air = 0; } else r.air += dt;
    r.off = off; if (Math.abs(r.x) > EDGE) { r.x = Math.sign(r.x) * EDGE; if (r.v > 17) this.crash(r, 'scenery'); else r.v *= .9; }
  }
  human(r, I, dt) {
    r.boost = !!I.nitro && r.nitro > 0 && !r.spent; if (r.boost) { r.nitro -= dt / 2.6; if (r.nitro <= 0) { r.nitro = 0; r.spent = true; } } else { r.nitro = Math.min(1, r.nitro + dt / 14); if (r.nitro > .25) r.spent = false; }
    const up = I.wheel && r.v > 7 && r.air <= 0 && !r.off && !I.brake; r.wh = clamp(r.wh + (up ? 2.6 : -3.4) * dt, 0, .92); // wheelie: money and nitro, less steering
    if (r.wh > .4) { r.wt += dt; r.nitro = Math.min(1, r.nitro + dt * .1); } else if (r.wh <= 0 && r.wt) { if (r.wt > .8) { const n = Math.round(r.wt * 15); this.cash += n; this.emit('bonus', { k: 'wheel', n }); } r.wt = 0; this.emit('land', { r, t: .55 }); }
    this.drive(r, dt, Math.max(I.gas ?? 0, up ? .8 : 0), I.x || 0, I.brake || 0);
    if (I.fist) this.attack(r, 'fist'); if (I.kick) this.attack(r, 'kick'); if (I.arm) this.attack(r, r.arms[0]?.k || 'fist');
    if (I.swap && r.arms.length > 1) { r.arms.push(r.arms.shift()); this.emit('swap', { r }); }
    if (I.insult && r.insultCd <= 0) { r.insultCd = 2; const q = this.nearest(r, 25); if (q) { q.foe = r; q.mood = Math.min(1.5, q.mood + .4); } this.emit('insult', { r, q }); }
  }
  nearest(r, d, f = () => true) { let b = null, m = d; for (const q of this.riders) { if (q === r || q.state !== 'ride' || q.done || !f(q)) continue; const e = Math.abs(q.s - r.s) + Math.abs(q.x - r.x); if (e < m) { m = e; b = q; } } return b; }
  dodge(r, x) { // steer clear of what is ahead
    for (const c of this.cars) { const ds = c.s - r.s, rel = r.v - c.v, V = VEH[c.kind]; if (ds > -3 && ds < Math.max(14, rel * 1.5) && Math.abs(c.x - x) < V.w / 2 + 1.1) return clamp(c.x + (r.x > c.x || c.x < -3 ? 1 : -1) * (V.w / 2 + 1.5), -5.2, 5.2); }
    for (const g of this.gnus) if (g.s - r.s > 0 && g.s - r.s < 40 && Math.abs(g.x - x) < 2.2) return clamp(x + (g.vx > 0 ? -3.2 : 3.2), -5.2, 5.2);
    return x;
  }
  steerTo(r, x) { const k = this.road.curv(r.s) * r.v * r.v * .15, m = (6 + r.S.grip * .42) * r.B.grip; return clamp(((x - r.x) * 2.2 + k) / m, -1, 1); }
  ai(r, dt) {
    const me = this.me, L = this.L, gap = r.s - me.s; r.think -= dt;
    if (r.think <= 0) { r.think = .8 + this.rnd() * 1.6; r.lane = -1 + this.rnd() * 5.6; const mob = this.riders.filter(q => q.foe === me && q !== r).length; r.foe = me.state === 'ride' && Math.abs(gap) < 20 && mob < 2 + this.level * .5 && this.rnd() < .7 ? me : this.rnd() < r.mood ? this.nearest(r, 14, q => q !== me && (!q.cop || this.rnd() < .3)) : null; r.slot = (this.rnd() < .75 ? this.rnd() * 14 - 7 : this.rnd() * 34 - 17) + [-1.5, .5, 3][this.level] + (r.S.top - 7) * .7; }
    // the pack rides around the player: each rival keeps a slot a few metres ahead or behind, so there is always someone to hit
    let x = r.lane, foe = r.foe; const mt = this.top(me), cruise = me.state === 'ride' ? Math.max(me.v, mt * .5) : mt * .36;
    let want = clamp(cruise + (r.slot - (r.id === 'windows' ? 8 : 0) - gap) * .45, mt * .3, mt * (1.02 + .1 * L.ai + (gap < -120 ? .7 : gap < -30 ? .4 : gap < -12 ? .15 : 0)));
    if (foe && foe.state === 'ride' && Math.abs(foe.s - r.s) < 16) { x = foe.x + (r.x < foe.x ? -1.7 : 1.7); want = clamp(foe.v + (foe.s - r.s) * 1.8, 8, mt * 1.2); if (Math.abs(foe.s - r.s) < 1.7 && Math.abs(foe.x - r.x) < 2.8 && r.cd <= 0 && this.rnd() < dt * 2.2 * (foe.me ? L.hit : .5)) this.attack(r, r.arms[0] && this.rnd() < .6 ? r.arms[0].k : this.rnd() < .6 ? 'fist' : 'kick'); }
    x = this.dodge(r, clamp(x, -5, 5)); this.drive(r, dt, r.v < want ? (r.v > this.top(r) * .9 ? 0 : 1) : 0, this.steerTo(r, x), r.v > want + 4 ? .5 : 0); if (r.v < want && r.v > this.top(r) * .85 && !r.off && r.air <= 0) r.v = Math.min(want, r.v + (gap < -30 ? 30 : 14) * dt);
    if (r.v > this.top(r) * .5 && this.rnd() < Math.max(0, 4 - r.S.tough) * .006 * dt * 2) this.crash(r, 'bsod');
  }
  cop(r, dt) {
    const me = this.me; r.life -= dt; const chase = r.life > 0 && !this.ending, want = chase ? clamp((me.state === 'ride' ? me.v : 0) + (me.s - r.s) * .8, 0, 74) : 22, side = r.x < me.x ? -1.7 : 1.7;
    const x = this.dodge(r, clamp(chase ? me.x + side : 4.4, -5.1, 5.1)); this.drive(r, dt, r.v < want ? 1.4 : 0, this.steerTo(r, x), r.v > want + 3 ? .8 : 0);
    if (chase && Math.abs(me.s - r.s) < 1.7 && Math.abs(me.x - r.x) < 2.8 && r.cd <= 0 && this.rnd() < dt * 2 * this.L.hit) this.attack(r, 'baton');
  }
  attack(r, k) {
    if (r.cd > 0 || r.state !== 'ride' || r.stag > .25) return; const W = WEAPONS[k]; let side = r.lastSide || 1, m = 9;
    for (const q of this.riders) { if (q === r || q.state !== 'ride' || Math.abs(q.s - r.s) > 3.2) continue; const e = Math.abs(q.x - r.x); if (e < m) { m = e; side = q.x < r.x ? -1 : 1; } }
    r.lastSide = side; r.cd = W.cd; r.atk = { k, side, t: 0, hit: false, dur: W.wind + .22 }; this.emit('swing', { r, k });
  }
  strike(r, dt) {
    const a = r.atk; if (!a) return; a.t += dt; const W = WEAPONS[a.k]; if (a.t > a.dur) { r.atk = null; return; } if (a.hit || a.t < W.wind) return;
    for (const q of this.riders) {
      if (q === r || q.state !== 'ride' || q.done || Math.abs(q.s - r.s) > (r.me ? 3 : 2.1) || Math.abs(q.Y - r.Y) > 1.8) continue; const dx = (q.x - r.x) * a.side; if (dx < -.3 || dx > W.range + (r.me ? .5 : 0)) continue;
      a.hit = true; const swing = q.atk && !q.atk.hit && q.arms[0] && q.atk.k === q.arms[0].k;
      if (a.k === 'fist' && q.arms[0] && (swing || this.rnd() < (r.me ? .3 : .1))) { const w = q.arms.shift(); q.atk = null; this.arm(r, w.k === 'baton' ? 'bat' : w.k); this.emit('steal', { r, q, k: w.k }); }
      const own = r.arms[0]; if (own && own.k === a.k && --own.n <= 0) { r.arms.shift(); this.emit('broke', { r, k: a.k }); }
      q.sh = a.side * W.push * (1.25 - q.S.tough * .04) * (q.me ? [.45, .7, .9][this.level] : 1) * (q.wh > .3 ? 1.5 : 1); q.stag = a.k === 'kick' ? .75 : .5; q.pb = r; q.pt = 2.5; if (a.k === 'cable') q.v *= .82; q.foe = r; q.mood = Math.min(1.5, q.mood + .15);
      this.hurt(q, W.dmg * (.7 + r.S.punch * .06) * (q.me ? this.L.dmg : 1), r, a.k); break;
    }
  }
  hurt(q, n, by, k) {
    q.hp -= n * (1.2 - q.S.tough * .045); this.emit('hit', { q, r: by, k, n }); if (q.hp > 0) return; q.hp = 0;
    if (by?.me) { this.kos++; const c = q.cop ? 150 : 80; this.cash += c; this.emit('bonus', { k: 'ko', n: c }); } this.crash(q, 'ko');
  }
  crash(r, why) {
    if (r.state !== 'ride' || (r.me && this.ending)) return; const v = r.v; if (r.pt > 0 && r.pb?.me && why !== 'ko') { this.kos++; this.cash += 120; this.emit('bonus', { k: 'ram', n: 120 }); } r.pt = r.sh = r.wh = r.wt = 0; r.state = 'fly'; r.st = 0; r.atk = null; r.boost = false; r.bs = r.s; r.bx = r.x; r.bv = v * .55; r.bvx = r.vx * .5; r.sv = v * .75; r.x = clamp(r.x, -EDGE, EDGE); r.h = 1; r.hv = 5 + Math.min(6, v * .1);
    r.bk -= (6 + v * .28) * (r.me ? [.6, .9, 1.1][this.level] : 1) / r.B.tough; if (why === 'scenery') r.hp -= 10; this.emit('crash', { r, why, v });
    if (r.bk <= 0) { r.bk = 0; if (r.me) this.over('wreck'); this.emit('wreck', { r }); }
  }
  tumble(r, dt) {
    r.st += dt; if (r.bv > .2) { r.bs += r.bv * dt; r.bx = clamp(r.bx + r.bvx * dt, -EDGE, EDGE); r.bv = Math.max(0, r.bv - 20 * dt); }
    if (r.state === 'fly') { r.s += r.sv * dt; r.x = clamp(r.x + r.vx * .4 * dt, -EDGE, EDGE); r.h += r.hv * dt; r.hv -= 20 * dt; if (r.h < 0) { r.h = 0; if (r.hv < -4) this.emit('thud', { r }); r.hv *= -.35; r.sv *= .6; } if (r.h < .1) r.sv = Math.max(0, r.sv - 26 * dt); if (r.st > 1.1 && r.sv < 2) { if (r.bk <= 0) { r.state = 'out'; return; } r.state = 'run'; r.st = 0; r.h = 0; if (r.me) this.emit('run'); } }
    else if (r.state === 'run') { const ds = r.bs - r.s, dx = r.bx - r.x, m = Math.hypot(ds, dx), sp = Math.max(8, m / 2.2); if (m < .7 || r.st > 6) { Object.assign(r, { state: 'ride', s: r.bs, x: clamp(r.bx, -4.8, 4.8), v: 4, vx: 0, vy: 0, air: 0, stag: 0, hp: Math.max(r.hp, 65), Y: this.road.elev(r.bs), safe: 2 }); this.emit('mount', { r }); } else { r.s += ds / m * sp * dt; r.x += dx / m * sp * dt; r.dir = Math.sign(ds) || 1; } }
    r.Y = this.road.elev(r.s) + Math.max(0, r.h || 0);
  }
  contact(dt) {
    const R = this.riders; for (const r of R) if (r.safe > 0) r.safe -= dt;
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (a.state !== 'ride' || b.state !== 'ride') continue; const ds = b.s - a.s, dx = b.x - a.x; if (Math.abs(ds) > 2.1 || Math.abs(dx) > 1.05) continue; const p = (1.05 - Math.abs(dx)) * .5 * (dx < 0 ? -1 : 1); a.x -= p; b.x += p; if (Math.abs(ds) > 1.5) { const f = ds > 0 ? a : b, l = ds > 0 ? b : a; if (f.v > l.v) f.v += (l.v - f.v) * .2; } }
  }
  traffic(dt) {
    const me = this.me, hi = me.s + 430, n = this.L.cars + this.track * this.level * .5;
    this.cars = this.cars.filter(c => { c.s += c.v * dt; c.hit -= dt; return c.s > me.s - 70 && c.s < hi + 60; });
    if (this.cars.length < n && this.nextCar < me.s + 380 && this.nextCar < this.road.len - 60) { const on = this.rnd() < .45, u = this.rnd(), s = Math.max(this.nextCar, me.s + 260); this.cars.push({ id: ++this.uid, kind: u < .6 ? 'car' : u < .85 ? 'van' : 'truck', s: s + this.rnd() * 60, x: on ? (this.rnd() < .7 ? -4.2 : -1.4) : (this.rnd() < .7 ? 4.2 : 1.4), v: on ? -17 - this.rnd() * 6 : 17 + this.rnd() * 9, hue: this.rnd(), hit: 0 }); this.nextCar = s + 25 + this.rnd() * 420 / n; }
    if (me.s + 170 > this.nextGnu && this.nextGnu < this.road.len - 150) { const d = this.rnd() < .5 ? 1 : -1; this.gnus.push({ id: ++this.uid, s: this.nextGnu, x: -d * 12, vx: d * (2.4 + this.rnd() * 1.5) }); this.nextGnu += 450 + this.rnd() * 500; }
    this.gnus = this.gnus.filter(g => { g.x += g.vx * dt; return g.s > me.s - 40 && Math.abs(g.x) < 16; });
    for (let i = 0; i < this.cars.length; i++) for (let j = 0; j < this.cars.length; j++) { const a = this.cars[i], b = this.cars[j]; if (a !== b && a.v * b.v > 0 && Math.abs(a.x - b.x) < 2 && Math.sign(a.v) * (b.s - a.s) > 0 && Math.abs(b.s - a.s) < 13) a.v = Math.sign(a.v) * Math.min(Math.abs(a.v), Math.abs(b.v)); }
    for (const r of this.riders) {
      if (r.state !== 'ride' || r.safe > 0) continue; const h = r.Y - this.road.elev(r.s);
      for (const c of this.cars) {
        const V = VEH[c.kind], ds = c.s - r.s, dx = Math.abs(c.x - r.x), rel = Math.abs(r.v - c.v); if (Math.abs(ds) > V.len / 2 + 1.1 || h > V.h) continue;
        if (dx < V.w / 2 + .42) { if (rel > (r.me ? 15 - this.level * 2 : 17)) { c.hit = .5; this.crash(r, 'car'); } else if (ds > 0 && Math.abs(ds) > V.len / 2) { r.v = Math.max(0, Math.min(r.v, c.v - 1)); this.emit('bump', { r }); } else { r.x += (r.x < c.x ? -1 : 1) * dt * 9; } break; }
        if (r.me && dx < V.w / 2 + 1.15 && rel > 28 && c.near !== 1) { c.near = 1; this.cash += 10; r.nitro = Math.min(1, r.nitro + .12); this.emit('bonus', { k: 'near', n: 10 }); }
      }
      if (Math.abs(r.x) > 6.4 && h < 1.6) for (const p of this.posts) if (Math.abs(p.s - r.s) < 1.3 && Math.abs(p.x - r.x) < .95 && r.v > 8) { this.crash(r, 'post'); break; }
      for (const g of this.gnus) if (r.state === 'ride' && Math.abs(g.s - r.s) < 1.5 && Math.abs(g.x - r.x) < 1.2 && h < 1.4 && r.v > 9) { this.emit('gnu', { r }); this.crash(r, 'gnu'); }
    }
  }
  pick() { const r = this.me; if (r.state !== 'ride') return; this.items = this.items.filter(i => { if (i.s < r.s - 30) return false; if (Math.abs(i.s - r.s) > 1.9 || Math.abs(i.x - r.x) > 1.5) return true; const k = i.kind; if (k === 'cash') this.cash += 50; else if (k === 'nitro') { r.nitro = 1; r.spent = false; } else if (k === 'coffee') r.hp = Math.min(100, r.hp + 45); else if (k === 'wrench') r.bk = Math.min(100, r.bk + 35); else this.arm(r, k); this.emit('pick', { k }); return false; }); }
  police(dt) {
    const me = this.me; if (this.copAt.length && me.s > this.copAt[0] && !this.ending) { this.copAt.shift(); const c = this.rider('cop', Math.max(2, me.s - 45), 5, { top: 74, accel: 26, grip: 1.3, tough: 1.5 }); c.cop = true; c.v = me.v; c.life = 34; this.arm(c, 'baton'); this.riders.push(c); this.emit('cop'); }
    const C = this.riders.filter(r => r.cop && r.state === 'ride' && r.life > 0 && Math.abs(r.s - me.s) < 9);
    if (C.length && !this.ending && !me.done && (me.state === 'run' || (me.state === 'ride' && me.v < 5))) { this.bust += dt; if (this.bust > [3.2, 2.5, 2][this.level]) { this.over('busted'); this.emit('busted'); } } else this.bust = Math.max(0, this.bust - dt);
    this.riders = this.riders.filter(r => !r.cop || r.s > me.s - 160);
  }
}
const st0 = { top: 7, accel: 8, grip: 9, punch: 6, tough: 6, chaos: 3 };
