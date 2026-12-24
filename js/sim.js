// Pure match simulation: no rendering, no DOM. The view reads the state and drains `events`.
import { byId, ROLES } from './roster.js';
export const L = 40, W = 24, GOAL = 5, GOALH = 3.3, BR = 0.48;
export const SWEET = [.74, .92]; // the green zone of the shot gauge
export const ITEMS = ['rmrf', 'kill9', 'fork', 'coffee', 'ddos'];
const FORM = [[-38.4, 0], [-22, -3], [-11, 6], [-3.5, -12], [-3.5, 11]];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hyp = Math.hypot;
const DIFF = [{ sp: .8, err: 1.9, tk: .3, pow: .15 }, { sp: .95, err: 1, tk: 1, pow: .6 }, { sp: 1.04, err: .55, tk: 1.8, pow: 1.4 }];

export class Match {
  constructor({ home, away, humans = [true, false], difficulty = 1, duration = 120, rnd = Math.random }) {
    Object.assign(this, { humans, difficulty, duration, rnd });
    this.players = [];
    [home, away].forEach((ids, team) => ids.forEach((id, i) => {
      const d = byId(id);
      this.players.push({ key: team * 5 + i, id, d, s: d.stats, team, i, role: ROLES[i], x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, fx: team ? -1 : 1, fz: 0,
        stun: 0, stunKind: '', kickCd: 0, tackleT: 0, tackleCd: 0, charge: 0, kickAnim: 0, hold: 0, saveId: -1, think: 0, wx: 0, wz: 0,
        eff: { speed: 0, giant: 0, cloak: 0, slow: 0, fire: 0 }, scale: 1, hp: 100, yellow: 0, out: false, nasty: false, recv: 0, poke: 0, pokeCd: 0, sprint: false, winded: false, stam: 1, rage: 0, goo: 0, mouthCd: 0, goals: 0, tackles: 0, saves: 0, crashes: 0, fouls: 0 });
    }));
    this.all = [...this.players]; // `players` loses the ones who are sent off
    this.ball = { x: 0, z: 0, y: BR, vx: 0, vz: 0, vy: 0, owner: null, last: null, prev: null, shotId: 0, fire: 0 };
    this.score = [0, 0]; this.time = duration; this.golden = false;
    this.teams = [0, 1].map(() => ({ power: .35, item: null, ctrl: null, switchCd: 0, shots: 0, tackles: 0, poss: 0, held: false, aim: null, yellow: 0, red: 0, hurt: 0 }));
    this.crates = []; this.shots = []; this.fakes = []; this.crateT = 5; this.booms = 0; this.uid = 0; this.events = []; this.t = 0;
    this.kickoff(0);
  }
  emit(type, o = {}) { this.events.push({ type, ...o }); }
  dir(team) { return team ? -1 : 1; }
  mates(team) { return this.players.filter(p => p.team === team); }
  kickoff(team) {
    this.phase = 'kickoff'; this.pt = 2.4; this.count = 3; this.starter = team;
    for (const p of this.players) {
      const [x, z] = FORM[p.i], d = this.dir(p.team);
      Object.assign(p, { x: x * d, z: z * d, y: 0, vx: 0, vz: 0, vy: 0, fx: d, fz: 0, stun: 0, stunKind: '', tackleT: 0, recv: 0, poke: 0, nasty: false, charge: 0, hold: 0, kickCd: 0, hp: Math.min(100, p.hp + 15) });
      for (const k in p.eff) p.eff[k] = 0;
    }
    const front = i => this.players.find(p => p.team === i && p.i === 3) || this.players.find(p => p.team === i && p.role !== 'gk'), s = front(team); s.x = -this.dir(team) * .9; s.z = 0;
    Object.assign(this.ball, { x: 0, z: 0, y: BR, vx: 0, vz: 0, vy: 0, owner: null, fire: 0, last: null, prev: null });
    this.shots = []; this.fakes = [];
    this.teams[team].ctrl = s; this.teams[1 - team].ctrl = front(1 - team);
  }
  step(dt, inputs = []) {
    this.t += dt;
    if (this.phase === 'end') return;
    if (this.phase === 'kickoff') {
      this.pt -= dt; const c = Math.ceil(this.pt / .8);
      if (c !== this.count) { this.count = c; if (c > 0) this.emit('count', { n: c }); }
      if (this.pt <= 0) { this.phase = 'play'; this.emit('start'); }
      return;
    }
    if (this.phase === 'card') { // the referee stops play, then the fouled team gets the ball
      this.pt -= dt; for (const p of this.players) this.timers(p, dt); this.physics(dt);
      if (this.pt <= 0) this.freeKick();
      return;
    }
    if (this.phase === 'goal') {
      this.pt -= dt; this.physics(dt);
      if (this.pt <= 0) {
        if (this.golden || (this.time <= 0 && this.score[0] !== this.score[1])) return this.finish();
        this.kickoff(1 - this.scorer);
      }
      return;
    }
    this.time = Math.max(0, this.time - dt);
    if (this.time <= 0 && !this.golden) {
      if (this.score[0] !== this.score[1]) return this.finish();
      this.golden = true; this.emit('golden');
    }
    const o = this.ball.owner;
    this.teams.forEach((T, i) => { T.power = Math.min(1, T.power + dt / 17); T.switchCd -= dt; if (o && o.team === i) T.poss += dt; });
    for (const p of this.players) this.timers(p, dt);
    this.teams.forEach((T, team) => this.humans[team] ? this.human(team, inputs[team] || {}, dt) : null);
    for (const p of this.players) if (!(this.humans[p.team] && this.teams[p.team].ctrl === p)) this.ai(p, dt);
    this.crate(dt); this.projectiles(dt); this.physics(dt);
  }
  finish() { this.phase = 'end'; this.winner = this.score[0] > this.score[1] ? 0 : 1; this.emit('end'); }
  timers(p, dt) {
    p.kickCd -= dt; p.tackleCd -= dt; p.tackleT -= dt; p.kickAnim -= dt; p.rage -= dt; p.goo -= dt; p.mouthCd -= dt; p.recv -= dt; p.poke -= dt; p.pokeCd -= dt; if (p.tackleT > 0) { const f = Math.exp(-dt * 1.3); p.vx *= f; p.vz *= f; }
    if (p.sprint && !p.winded && hyp(p.vx, p.vz) > 3) { p.stam -= dt / 3.2; if (p.stam <= 0) { p.stam = 0; p.winded = true; } } else { p.stam = Math.min(1, p.stam + dt / 6); if (p.stam > .3) p.winded = false; }
    for (const k in p.eff) if (p.eff[k] > 0) p.eff[k] -= dt;
    p.scale += ((p.eff.giant > 0 ? 1.75 : 1) - p.scale) * Math.min(1, dt * 6);
    if (p.stun > 0) { p.stun -= dt; if (p.stun <= 0) { if (p.stunKind === 'ko') p.hp = 55; p.stun = 0; p.stunKind = ''; this.emit('up', { p }); } }
    // Unstable systems crash on their own while they are on the ball.
    else if (this.ball.owner === p && this.rnd() < Math.max(0, 4 - p.s.uptime) * .055 * dt) this.crash(p, 2.6);
  }
  crash(p, d) { p.crashes++; this.stun(p, d, 'bsod', true); this.emit('crash', { p }); }
  hurt(p, d, by) {
    if (p.eff.giant > 0 || p.stunKind === 'ko') return; p.hp -= d; this.teams[1 - p.team].hurt += d; this.emit('blood', { p, n: d });
    if (p.hp <= 0) { p.hp = 0; this.stun(p, 6.5, 'ko', true); this.emit('ko', { p, by }); }
  }
  foul(p, q, onBall) {
    p.fouls++; if (this.phase !== 'play') return;
    if (this.rnd() < .22) return this.emit('nofoul', { p, q });
    this.sanction(p, q, q.stunKind === 'ko' || (!onBall && this.rnd() < .22));
  }
  sanction(p, q, straight) {
    if (this.phase !== 'play') return; const T = this.teams[p.team], red = this.mates(p.team).length > 3 && (p.yellow > 0 || straight);
    this.phase = 'card'; this.pt = 2.3; this.fk = { team: q.team, x: clamp(q.x, -L + 4, L - 4), z: clamp(q.z, -W + 2, W - 2) }; this.ball.owner = null; Object.assign(this.ball, { vx: 0, vz: 0, fire: 0 });
    if (red) { T.red++; p.yellow = 2; p.leaving = true; } else { T.yellow++; p.yellow = 1; } this.emit('card', { p, q, red });
  }
  freeKick() {
    const p = this.players.find(q => q.leaving);
    if (p) {
      p.leaving = false; p.out = true; this.players = this.players.filter(q => q !== p);
      if (p.role === 'gk') { const g = this.mates(p.team).sort((a, b) => b.s.defense - a.s.defense)[0]; g.role = 'gk'; g.i = 0; }
      if (this.teams[p.team].ctrl === p) this.teams[p.team].ctrl = null;
    }
    const f = this.fk, k = this.mates(f.team).filter(q => q.role !== 'gk').sort((a, b) => (a.stun > 0) - (b.stun > 0) || hyp(a.x - f.x, a.z - f.z) - hyp(b.x - f.x, b.z - f.z))[0], d = this.dir(f.team);
    if (k) { Object.assign(k, { x: f.x, z: f.z, y: 0, vx: 0, vz: 0, vy: 0, fx: d, fz: 0, stun: 0, stunKind: '', kickCd: 0, hold: 0 }); k.hp = Math.max(k.hp, 20); Object.assign(this.ball, { x: f.x + d, z: f.z, y: BR, vx: 0, vz: 0, vy: 0, owner: k, last: k }); this.teams[f.team].ctrl = k; }
    for (const q of this.players) if (q.team !== f.team && q.role !== 'gk') { const ex = q.x - f.x, ez = q.z - f.z, m = hyp(ex, ez) || 1; if (m < 6) { q.x = clamp(f.x + ex / m * 6, -L + 1, L - 1); q.z = clamp(f.z + ez / m * 6, -W + 1, W - 1); } q.tackleT = 0; }
    this.phase = 'play'; this.emit('start', { fk: true });
  }
  stun(p, d, kind, force) {
    if (!force && (p.eff.giant > 0 || p.eff.cloak > 0)) return false;
    p.stun = Math.max(p.stun, d); p.stunKind = kind; p.charge = 0; p.tackleT = 0;
    if (this.ball.owner === p) { this.ball.owner = null; this.ball.vx += p.vx * .4; this.ball.vz += p.vz * .4; p.kickCd = .4; }
    return true;
  }
  maxSpeed(p) {
    let v = (7.6 + p.s.speed * .37) * (.68 + .32 * p.hp / 100); // the wounded limp
    if (!this.humans[p.team]) v *= DIFF[this.difficulty].sp;
    if (p.eff.speed > 0) v *= 1.4; if (p.sprint && !p.winded) v *= 1.38; if (p.eff.slow > 0) v *= .42; if (this.ball.owner === p) v *= .9; if (p.charge > 0) v *= .6;
    return v;
  }
  move(p, x, z, dt) {
    const m = hyp(x, z); if (m > 1) { x /= m; z /= m; }
    if (p.tackleT > 0) return;
    const v = this.maxSpeed(p), k = Math.min(1, dt * (p.y > .1 ? 1 : 9));
    p.vx += (x * v - p.vx) * k; p.vz += (z * v - p.vz) * k;
    if (m > .15) { const q = Math.min(1, dt * 12); p.fx += (x / (m > 1 ? 1 : m) - p.fx) * q; p.fz += (z / (m > 1 ? 1 : m) - p.fz) * q; const n = hyp(p.fx, p.fz) || 1; p.fx /= n; p.fz /= n; }
  }
  human(team, I, dt) {
    const T = this.teams[team], b = this.ball;
    if (b.owner && b.owner.team === team) T.ctrl = b.owner;
    else if (T.switchCd <= 0 || !T.ctrl || T.ctrl.stun > 0) {
      const near = this.mates(team).filter(p => p.role !== 'gk' && p.stun <= 0).sort((a, c) => this.toBall(a) - this.toBall(c))[0];
      if (near && (!T.ctrl || T.ctrl.stun > 0 || T.ctrl.role === 'gk' || this.toBall(near) < this.toBall(T.ctrl) - 4)) { T.ctrl = near; T.switchCd = 1; }
    }
    const p = T.ctrl; if (!p) return;
    p.sprint = !!I.sprint; if (p.stun > 0) { T.held = !!I.shoot; return; }
    if (p.recv > 0 && !b.owner && !I.x && !I.z) { const ex = b.x + b.vx * .25 - p.x, ez = b.z + b.vz * .25 - p.z, m = hyp(ex, ez) || 1; this.move(p, ex / m, ez / m, dt); } // the receiver meets the pass
    else this.move(p, I.x || 0, I.z || 0, dt);
    const own = b.owner === p; T.aim = own ? this.target(p, I.x || p.fx, I.z || p.fz) : null;
    if (own) {
      if (I.shoot && (T.held !== true || p.charge > 0)) p.charge = Math.min(1, p.charge + dt / .85);
      else if (p.charge > 0) { const c = p.charge, good = c >= SWEET[0] && c <= SWEET[1]; if (good) this.emit('perfect', { p }); this.shoot(p, c, I.x || 0, I.z || 0, good ? .25 : c > SWEET[1] ? 1.9 : .75); }
    } else { p.charge = 0; if (I.tackle) this.tackle(p, p.sprint && !p.winded); }
    if (I.insult) this.insult(p); if (I.spit) this.spit(p);
    T.held = !!I.shoot;
    if (I.pass) { if (own) this.pass(p, I.x || p.fx, I.z || p.fz); else if (p.pokeCd <= 0) { p.poke = .35; p.pokeCd = .7; this.emit('poke', { p }); } }
    if (p.poke > 0 && !own) this.steal(p, this.difficulty === 0 ? .2 : .08);
    if (I.swap && !own) { const c = this.mates(team).filter(q => q !== p && q.role !== 'gk' && q.stun <= 0).sort((a, d) => this.toBall(a) - this.toBall(d))[0]; if (c) { T.ctrl = c; T.switchCd = 1.8; this.emit('switch', { p: c }); } }
    if (I.special) this.special(p);
    if (I.item) this.useItem(p);
  }
  insult(p) {
    if (p.mouthCd > 0 || p.stun > 0) return; p.mouthCd = 2.5; const q = this.foes(p).sort((a, c) => hyp(a.x - p.x, a.z - p.z) - hyp(c.x - p.x, c.z - p.z))[0], near = q && hyp(q.x - p.x, q.z - p.z) < 10;
    this.emit('insult', { p, q: near ? q : null }); if (!near) return;
    q.rage = 6; const A = this.teams[p.team], B = this.teams[q.team]; A.power = Math.min(1, A.power + .12); B.power = Math.max(0, B.power - .12); // hurt feelings
    if (this.rnd() < .08) this.sanction(p, q, false);
  }
  spit(p) {
    if (p.mouthCd > 0 || p.stun > 0) return; p.mouthCd = 2; const q = this.foes(p).filter(f => f.goo <= 0).sort((a, c) => hyp(a.x - p.x, a.z - p.z) - hyp(c.x - p.x, c.z - p.z))[0]; let x = p.fx, z = p.fz;
    if (q) { const ex = q.x + q.vx * .3 - p.x, ez = q.z + q.vz * .3 - p.z, r = hyp(ex, ez) || 1; if (r < 9) { x = ex / r; z = ez / r; } }
    this.shots.push({ id: ++this.uid, kind: 'spit', x: p.x + x * .8, z: p.z + z * .8, y: 1.7, vx: x * 15, vz: z * 15, vy: 3.4, t: 1.2, team: p.team, by: p }); this.emit('spit', { p });
  }
  steal(p, bonus = 0) { // clean standing challenge: no injury, no foul, the ball simply changes feet
    const b = this.ball, o = b.owner; if (p.stun > 0 || hyp(b.x - p.x, b.z - p.z) > 2.5 || b.y > 1.6) return false; if (o && (o.team === p.team || o.eff.giant > 0 || o.eff.cloak > 0)) return false;
    p.poke = 0; if (o && this.rnd() > .5 + bonus + (p.s.defense - o.s.uptime * .5) * .05) { this.emit('dodge', { p, q: o }); return false; }
    if (o) { o.kickCd = .9; o.charge = 0; this.teams[p.team].power = Math.min(1, this.teams[p.team].power + .08); this.emit('steal', { p, q: o, clean: true }); }
    b.owner = p; b.last = p; b.fire = 0; b.far = false; p.kickCd = 0; p.hold = 0; return true;
  }
  target(p, ix, iz) {
    const m = hyp(ix, iz) || 1, foes = this.foes(p); let best = null, bs = -1e9;
    for (const q of this.mates(p.team)) {
      if (q === p || q.role === 'gk' || q.stun > 0) continue;
      const ex = q.x - p.x, ez = q.z - p.z, r = hyp(ex, ez) || 1; let open = 6, lane = 4;
      for (const f of foes) { if (f.stun > 0) continue; open = Math.min(open, hyp(f.x - q.x, f.z - q.z)); const k = clamp(((f.x - p.x) * ex + (f.z - p.z) * ez) / r / r, 0, 1); lane = Math.min(lane, hyp(p.x + ex * k - f.x, p.z + ez * k - f.z)); }
      const s = (ex * ix + ez * iz) / r / m * 9 + open * .5 + lane * .8 - Math.abs(r - 15) * .08; if (s > bs) { bs = s; best = q; }
    }
    return best;
  }
  toBall(p) { return hyp(p.x - this.ball.x - this.ball.vx * .25, p.z - this.ball.z - this.ball.vz * .25); }
  foes(p) { return this.players.filter(q => q.team !== p.team); }
  ai(p, dt) {
    p.sprint = false; if (p.stun > 0) return;
    const b = this.ball, d = this.dir(p.team), D = this.humans[p.team] ? DIFF[1] : DIFF[this.difficulty], gx = d * L, T = this.teams[p.team];
    const go = (x, z, slack = .3) => { const ex = x - p.x, ez = z - p.z, m = hyp(ex, ez); m < slack ? this.move(p, 0, 0, dt) : this.move(p, ex / m * Math.min(1, m), ez / m * Math.min(1, m), dt); };
    const foes = this.foes(p);
    if (p.mouthCd <= 0 && this.rnd() < dt * p.s.chaos * .0035) { const near = foes.some(q => hyp(q.x - p.x, q.z - p.z) < 5); if (near) this.rnd() < .5 ? this.insult(p) : this.spit(p); if (this.phase !== 'play') return; }
    if (b.owner === p) {
      p.hold += dt; const press = foes.reduce((a, q) => q.stun > 0 ? a : Math.min(a, hyp(q.x - p.x, q.z - p.z)), 99), dist = hyp(gx - p.x, p.z);
      if (p.role === 'gk') { this.move(p, d * .3, 0, dt); if (p.hold > .8) this.pass(p, d, (this.rnd() - .5) * 1.4); return; }
      p.sprint = p.stam > .25 && press > 3.5 && dist > 14;
      if (dist < 19 && p.hold > .3 && this.rnd() < dt * (dist < 13 ? 7 : 2.4)) return this.shoot(p, .35 + this.rnd() * .6, 0, 0, D.err);
      if (dist >= 19 && dist < 31 && p.hold > .4 && this.rnd() < dt * .05 * p.s.shot) return this.shoot(p, .85 + this.rnd() * .15, 0, 0, D.err);
      if ((press < 3 && p.hold > .3 && this.rnd() < dt * 3.4) || (p.hold > 1.2 && dist > 24 && this.rnd() < dt * .35)) return this.pass(p, d * 1.5, (this.rnd() - .5) * 1.2);
      if (!this.humans[p.team] && T.power >= 1 && this.rnd() < dt * D.pow) this.special(p);
      p.think -= dt; if (p.think <= 0) { p.think = .35 + this.rnd() * .4; p.wz = clamp(p.z * .4 + (this.rnd() - .5) * 18, -W + 4, W - 4); }
      let x = gx - p.x, z = p.wz - p.z; const m = hyp(x, z) || 1; x /= m; z /= m;
      for (const q of foes) { const ex = p.x - q.x, ez = p.z - q.z, r = hyp(ex, ez); if (r < 3.6 && q.stun <= 0) { x += ex / r * (3.6 - r) * .3; z += ez / r * (3.6 - r) * .55; } }
      return this.move(p, x, z, dt);
    }
    p.hold = 0; if (p.recv > 0 && !b.owner && p.role !== 'gk') return go(b.x + b.vx * .3, b.z + b.vz * .3, .1);
    if (p.role === 'gk') {
      const own = -d * L, near = hyp(b.x - own, b.z);
      if (near < 6 && !b.owner && b.y < 1.5 && hyp(b.vx, b.vz) < 9) return go(b.x, b.z, .1);
      const tm = Math.abs(b.vx) > 6 && Math.sign(b.vx) === -d ? clamp(Math.abs((own - b.x) / b.vx), 0, .7) : 0;
      return go(own + d * (near < 13 ? 1.7 : 1.1), clamp((b.z + b.vz * tm) * (near < 13 ? .72 : .35), -GOAL + .3, GOAL - .3), .12);
    }
    const mates = this.mates(p.team).filter(q => q.role !== 'gk' && q.stun <= 0 && !(this.humans[p.team] && T.ctrl === q));
    const chaser = mates.sort((a, c) => this.toBall(a) - this.toBall(c))[0];
    const mine = b.owner && b.owner.team === p.team, humanNear = this.humans[p.team] && T.ctrl && this.toBall(T.ctrl) < 5;
    const crate = this.crates.find(c => c.y < .8 && hyp(c.x - p.x, c.z - p.z) < 6);
    if (crate && chaser !== p) return go(crate.x, crate.z, .1);
    if (chaser === p && !mine && !humanNear) {
      const r = this.toBall(p), lead = clamp(r / 11, 0, .7); p.sprint = r > 5 && p.stam > .2;
      if (b.owner) {
        const q = b.owner; go(q.x + q.vx * lead - this.dir(q.team) * -.6, q.z + q.vz * lead, .1);
        const near = hyp(q.x - p.x, q.z - p.z); const calm = q.charge > 0 ? .3 : 1; // leave the shooter a fair chance
        if (near < 2.3 && p.pokeCd <= 0 && this.rnd() < dt * D.tk * 2.2 * calm) { p.pokeCd = .8; this.steal(p); }
        else if (near < 3.6 && this.rnd() < dt * D.tk * .5 * calm) this.tackle(p);
        else if (near < 3.6 && this.rnd() < dt * calm * (.05 + p.s.chaos * .022) * (p.rage > 0 ? 7 : 1) * (p.yellow ? .35 : 1) * (this.humans[p.team] || this.difficulty === 0 ? .4 : 1)) this.tackle(p, true);
      } else go(b.x + b.vx * lead, b.z + b.vz * lead, .1);
      if (!this.humans[p.team]) { if (T.item && this.rnd() < dt * D.pow) this.useItem(p); if (T.power >= 1 && this.rnd() < dt * D.pow * .5) this.special(p); }
      return;
    }
    const [hx, hz] = FORM[p.i], push = mine ? 27 : 3;
    p.think -= dt; if (p.think <= 0) { p.think = 1 + this.rnd(); p.wx = (this.rnd() - .5) * 7; p.wz = (this.rnd() - .5) * 7; }
    go(clamp(hx * d + d * push + b.x * .45 + p.wx, -L + 2.5, L - 2.5), clamp(hz * d + b.z * .3 + p.wz, -W + 1.2, W - 1.2), .8);
  }
  shoot(p, c, ix, iz, err = .75) {
    const b = this.ball, d = this.dir(p.team), gx = d * L, fire = p.eff.fire > 0;
    let tx = gx - p.x, tz = clamp(iz * GOAL * .82 || (this.rnd() < .5 ? -1 : 1) * GOAL * (.35 + this.rnd() * .45), -GOAL, GOAL) - p.z;
    const far = Math.abs(gx - p.x) > 14 && c > .7 && ix * d > -.4; // a charged long shot goes for the top corner
    if (far) tz = (Math.sign(iz) || (this.rnd() < .5 ? -1 : 1)) * GOAL * .8 - p.z;
    if (ix * d < -.4) { tx = ix; tz = iz; }
    const a = Math.atan2(tz, tx) + (this.rnd() - .5) * (11 - p.s.shot) * (far ? .022 : .05) * err, v = (18 + p.s.shot * 1.3) * (.62 + c * .5) * (fire ? 1.35 : 1) * (.85 + .15 * p.hp / 100);
    let vy = 1.2 + c * 4.2 * (.6 + this.rnd() * .5);
    if (far) { const T = hyp(tx, tz) / v, ty = 2.55 + (err > 1.8 ? .7 : 0) + (this.rnd() - .5) * (.7 + (11 - p.s.shot) * .16) * (err + .35); vy = (ty - BR - .1 + 9.5 * T * T) / T; }
    this.release(p, Math.cos(a) * v, Math.sin(a) * v, vy); Object.assign(b, { from: hyp(gx - p.x, p.z), far, bar: 0 });
    b.fire = fire ? 2 : 0; if (fire) p.eff.fire = 0; b.shotId++; this.teams[p.team].shots++; this.emit('shoot', { p, c, fire, far });
  }
  release(p, vx, vz, vy) {
    const b = this.ball; Object.assign(b, { owner: null, vx, vz, vy, prev: b.last === p ? b.prev : b.last, last: p }); b.y = Math.max(b.y, BR + .1);
    p.kickCd = .4; p.charge = 0; p.hold = 0; p.kickAnim = .28; const m = hyp(vx, vz) || 1; p.fx = vx / m; p.fz = vz / m;
  }
  pass(p, ix, iz) {
    const m = hyp(ix, iz) || 1, best = this.target(p, ix, iz); let ex = ix / m * 14, ez = iz / m * 14;
    if (best) { const t = clamp(hyp(best.x - p.x, best.z - p.z) / 24, .2, 1.1); ex = clamp(best.x + best.vx * t, -L + 1, L - 1) - p.x; ez = clamp(best.z + best.vz * t, -W + 1, W - 1) - p.z; }
    const r = hyp(ex, ez), a = Math.atan2(ez, ex) + (this.rnd() - .5) * (11 - p.s.pass) * (this.humans[p.team] ? .02 : .035), v = clamp(11 + r * .95, 13, 40);
    this.release(p, Math.cos(a) * v, Math.sin(a) * v, r > 16 ? 5 : 1); if (best) best.recv = 2; this.ball.fire = 0; this.emit('pass', { p });
    if (best && this.humans[p.team]) { this.teams[p.team].ctrl = best; this.teams[p.team].switchCd = 1.6; }
  }
  tackle(p, nasty = false) {
    if (p.tackleCd > 0 || p.stun > 0) return; p.nasty = nasty; p.tackleCd = nasty ? 2 : 1.4; p.tackleT = nasty ? .55 : .6;
    // A clean tackle goes for the ball, a nasty one goes for the nearest opponent.
    const v0 = nasty && this.foes(p).filter(q => q.stun <= 0).sort((a, c) => hyp(a.x - p.x, a.z - p.z) - hyp(c.x - p.x, c.z - p.z))[0], b = v0 || this.ball, ex = b.x + (v0 ? b.vx * .15 : 0) - p.x, ez = b.z + (v0 ? b.vz * .15 : 0) - p.z, r = hyp(ex, ez);
    if (r < 6 && r > .1) { p.fx = ex / r; p.fz = ez / r; }
    const v = (nasty ? 18 : 15) + p.s.defense * .35; p.vx = p.fx * v; p.vz = p.fz * v; this.emit('slide', { p, nasty });
  }
  special(p) {
    const T = this.teams[p.team]; if (T.power < 1 || p.stun > 0) return; T.power = 0;
    const s = p.d.special, near = this.foes(p).sort((a, c) => hyp(a.x - p.x, a.z - p.z) - hyp(c.x - p.x, c.z - p.z));
    this.emit('special', { p, s });
    switch (s.id) {
      case 'turbo': for (const q of this.mates(p.team)) q.eff.speed = 5; break;
      case 'stable': case 'bigblue': p.eff.giant = 6; if (s.id === 'bigblue') p.eff.speed = 6; break;
      case 'flare': for (const q of near) if (hyp(q.x - p.x, q.z - p.z) < 9) this.stun(q, 2.4, 'dazed'); break;
      case 'itanium': for (const q of near.slice(0, 3)) this.shots.push({ id: ++this.uid, kind: 'itanium', x: q.x + q.vx * .4, z: q.z + q.vz * .4, y: 16 + this.rnd() * 5, vx: 0, vz: 0, vy: -2, t: 9, team: p.team }); break;
      case 'cloak': p.eff.cloak = 6; p.eff.speed = 6; break;
      case 'support': for (const q of this.mates(p.team)) { q.stun = 0; q.stunKind = ''; } if (this.ball.owner && this.ball.owner.role === 'gk') break; this.ball.owner = p; p.kickCd = 0; Object.assign(this.ball, { y: BR, last: p, fire: 0 }); break;
      case 'fire': p.eff.fire = 12; break;
      case 'jail': for (const q of near.slice(0, 2)) this.stun(q, 3.5, 'jail', true); break;
      case 'update': if (this.rnd() < .3) for (const q of this.players) { if (q !== p) this.stun(q, 2.5, 'bsod', true); } else this.crash(p, 3); break;
    }
  }
  useItem(p) {
    const T = this.teams[p.team], it = T.item; if (!it || p.stun > 0) return; T.item = null; this.emit('item', { p, it });
    if (it === 'rmrf') this.shots.push({ id: ++this.uid, kind: 'rmrf', x: p.x + p.fx, z: p.z + p.fz, y: 2, vx: p.fx * 11, vz: p.fz * 11, vy: 6, t: 1.5, team: p.team });
    if (it === 'kill9') { const o = this.ball.owner, q = o && o.team !== p.team ? o : this.foes(p).filter(f => f.role !== 'gk').sort((a, c) => this.toBall(a) - this.toBall(c))[0]; this.shots.push({ id: ++this.uid, kind: 'kill9', x: p.x, z: p.z, y: 2.6, vx: p.fx * 8, vz: p.fz * 8, vy: 0, t: 4, team: p.team, target: q }); }
    if (it === 'fork') for (let i = 0; i < 7; i++) { const a = this.rnd() * 6.28; this.fakes.push({ id: ++this.uid, x: this.ball.x, z: this.ball.z, y: 1, vx: Math.cos(a) * 11, vz: Math.sin(a) * 11, vy: 5 + this.rnd() * 4, t: 6 + this.rnd() * 2 }); }
    if (it === 'coffee') p.eff.speed = 8;
    if (it === 'ddos') for (const q of this.foes(p)) if (q.eff.giant <= 0) q.eff.slow = 4.5;
  }
  crate(dt) {
    this.crateT -= dt;
    if (this.crateT <= 0 && this.crates.length < 3) { this.crateT = 7 + this.rnd() * 5; this.crates.push({ id: ++this.uid, x: (this.rnd() - .5) * L * 1.4, z: (this.rnd() - .5) * W * 1.5, y: 14, it: ITEMS[this.rnd() * ITEMS.length | 0], t: 22 }); this.emit('crate'); }
    this.crates = this.crates.filter(c => {
      c.y = Math.max(0, c.y - dt * 4.2); c.t -= dt; if (c.t <= 0) return false;
      const p = c.y < 1 && this.players.find(q => q.stun <= 0 && hyp(q.x - c.x, q.z - c.z) < 1.5 * q.scale); if (!p) return true;
      this.teams[p.team].item = c.it; this.emit('pick', { p, it: c.it }); return false;
    });
  }
  projectiles(dt) {
    this.shots = this.shots.filter(s => {
      s.t -= dt;
      if (s.kind === 'kill9') {
        const q = s.target, ex = q.x - s.x, ez = q.z - s.z, r = hyp(ex, ez) || 1, k = Math.min(1, dt * 4);
        s.vx += (ex / r * 14 - s.vx) * k; s.vz += (ez / r * 14 - s.vz) * k; s.x += s.vx * dt; s.z += s.vz * dt; s.y += (1.2 - s.y) * dt * 2;
        if (r < 1.1 || s.t <= 0) { this.boom(s.x, s.z, 3, s.team); return false; } return true;
      }
      if (s.kind === 'spit') {
        s.vy -= 9 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const q = this.players.find(f => f.team !== s.team && hyp(f.x - s.x, f.z - s.z) < 1 * f.scale && s.y < 2.6 * f.scale);
        if (q) { this.emit('splat', { p: s.by, q }); q.goo = 5; if (q.eff.giant <= 0) q.eff.slow = Math.max(q.eff.slow, 2.2); q.rage = 5; if (this.rnd() < .18 && !s.by.out) this.sanction(s.by, q, false); return false; }
        return s.y > 0 && s.t > 0;
      }
      s.vy -= 20 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      if (Math.abs(s.x) > L - .3) { s.x = clamp(s.x, -L + .3, L - .3); s.vx *= -.6; } if (Math.abs(s.z) > W - .3) { s.z = clamp(s.z, -W + .3, W - .3); s.vz *= -.6; }
      if (s.y < .4) { s.y = .4; if (s.kind === 'itanium') { this.boom(s.x, s.z, 2.8, s.team); return false; } s.vy *= -.45; s.vx *= .7; s.vz *= .7; }
      if (s.t <= 0) { this.boom(s.x, s.z, 4.4, -1); return false; } return true;
    });
    this.fakes = this.fakes.filter(f => { f.t -= dt; this.fly(f, dt, true); return f.t > 0; });
  }
  boom(x, z, r, team) {
    this.booms++; this.emit('boom', { x, z, r });
    for (const p of this.players) {
      if (p.team === team) continue; const ex = p.x - x, ez = p.z - z, d = hyp(ex, ez);
      if (d < r && this.stun(p, 1.9, 'boom')) { this.hurt(p, 20); const k = 1.15 - d / r; p.vx = ex / (d || 1) * 13 * k; p.vz = ez / (d || 1) * 13 * k; p.vy = 7 + 6 * k; }
    }
    const b = this.ball, ex = b.x - x, ez = b.z - z, d = hyp(ex, ez); if (d < r && !b.owner) { b.vx += ex / (d || 1) * 15; b.vz += ez / (d || 1) * 15; b.vy = 7; }
  }
  fly(b, dt, fake) {
    b.vy -= 19 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (b.y < BR) { b.y = BR; const hit = -b.vy; b.vy = hit > 1.6 ? hit * .58 : 0; const f = Math.exp(-dt * (b.vy ? 1.2 : .85)); b.vx *= f; b.vz *= f; if (hit > 4 && !fake) this.emit('bounce', { v: hit }); }
    if (Math.abs(b.z) > W - BR) { b.z = Math.sign(b.z) * (W - BR); b.vz *= -.78; if (!fake) this.emit('wall', { v: Math.abs(b.vz) }); }
    if (!fake && this.frame(b)) return false;
    if (Math.abs(b.x) > L - BR) {
      if (!fake && Math.abs(b.z) < GOAL && b.y < GOALH) return Math.abs(b.x) > L + BR * .5;
      b.x = Math.sign(b.x) * (L - BR); b.vx *= -.78; if (!fake) this.emit('wall', { v: Math.abs(b.vx) });
    }
    return false;
  }
  frame(b) { // round posts and crossbar: the ball can come back out or go in off the woodwork
    const s = Math.sign(b.x), R = BR + .17, px = s * (L + .15), ex = b.x - px; if (Math.abs(ex) > R) return false;
    const hit = (ey, k, part) => { const m = hyp(ex, ey) || .01; if (m >= R) return false; const nx = ex / m, ny = ey / m, vn = b.vx * nx + b[k] * ny; b.x = px + nx * R; b[k === 'vy' ? 'y' : 'z'] += ny * (R - m); if (vn >= 0) return false; b.vx -= 1.8 * vn * nx; b[k] -= 1.8 * vn * ny; if (vn < -3) { b.bar = 1; this.emit('post', { part, side: s, v: -vn }); } return true; };
    if (Math.abs(b.z) < GOAL + .3 && hit(b.y - (GOALH + .15), 'vy', 'bar')) return true;
    return b.y < GOALH + .3 && hit(b.z - Math.sign(b.z) * (GOAL + .15), 'vz', 'post');
  }
  goal(side) {
    const b = this.ball, team = side > 0 ? 0 : 1; let p = b.last; const own = p && p.team !== team; this.score[team]++; this.scorer = team;
    if (p && !own) p.goals++; this.phase = 'goal'; this.pt = 3.6; b.owner = null; const golazo = !own && b.from > 15 && !!b.far && b.y > 1.6; if (golazo) this.pt = 5; this.emit('goal', { team, p, own, golazo, side, bar: !!b.bar });
  }
  physics(dt) {
    const P = this.players, b = this.ball, live = this.phase === 'play';
    for (const p of P) {
      if (p.stun > 0 || !live) { const f = Math.exp(-dt * (p.y > .05 ? .4 : 5)); p.vx *= f; p.vz *= f; }
      p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; if (p.y > 0) p.vy -= 22 * dt; else { p.y = 0; if (p.vy < -6) { p.vy *= -.35; this.emit('thud', { p }); } else p.vy = Math.max(0, p.vy); }
      const r = .7 * p.scale; if (Math.abs(p.x) > L - r) { p.x = Math.sign(p.x) * (L - r); if (p.stun > 0) p.vx *= -.6; } if (Math.abs(p.z) > W - r) { p.z = Math.sign(p.z) * (W - r); if (p.stun > 0) p.vz *= -.6; }
    }
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], c = P[j]; if (a.y > 1.5 || c.y > 1.5) continue; const ex = c.x - a.x, ez = c.z - a.z, d = hyp(ex, ez) || .01, min = .72 * (a.scale + c.scale); if (d >= min) continue;
      const k = (min - d) / d / 2; a.x -= ex * k; a.z -= ez * k; c.x += ex * k; c.z += ez * k; if (!live || a.team === c.team) continue;
      for (const [u, v] of [[a, c], [c, a]]) {
        const bull = u.eff.giant > 0 && u.d.special.id === 'bigblue';
        if ((u.tackleT > 0 || bull) && v.stun <= 0 && u.stun <= 0 && (b.owner === v || bull || u.nasty)) {
          if (u.nasty && u.tackleT > 0) {
            const onBall = b.owner === v; u.tackleT = 0; if (!this.stun(v, 2.1, 'boom')) continue; v.vx = u.vx * .85; v.vz = u.vz * .85; v.vy = 8.5; u.tackles++; this.teams[u.team].tackles++;
            this.emit('crunch', { p: u, q: v }); this.hurt(v, 34 + u.s.chaos * 1.5 + this.rnd() * 14, u); this.foul(u, v, onBall); if (this.phase !== 'play') return; continue; // play may have been stopped by the referee
          }
          if (this.rnd() < .55 + u.s.defense * .05 - v.s.uptime * .015 - (v.charge > 0 ? .3 : 0) || bull) { if (this.stun(v, .9 + (10 - v.s.uptime) * .07, 'tackle')) { v.vx = u.vx * .7; v.vz = u.vz * .7; v.vy = 4; this.hurt(v, 7, u); u.tackles++; this.teams[u.team].tackles++; this.teams[u.team].power = Math.min(1, this.teams[u.team].power + .12); this.emit('tackle', { p: u, q: v }); } }
          u.tackleT = 0;
        }
      }
      if (b.owner && b.owner.kickCd < -.5) { const o = b.owner, u = o === a ? c : o === c ? a : null; if (u && u.stun <= 0 && o.eff.giant <= 0 && o.eff.cloak <= 0 && o.charge <= 0 && this.rnd() < dt * (this.humans[u.team] ? 1 : DIFF[this.difficulty].tk) * (.35 + (u.s.defense - o.s.uptime * .5) * .09)) { b.owner = u; b.last = u; u.kickCd = 0; o.kickCd = .7; this.emit('steal', { p: u, q: o }); } }
    }
    if (b.fire > 0) b.fire -= dt;
    if (b.owner) {
      const p = b.owner, k = Math.min(1, dt * 20), r = .72 * p.scale + BR; b.x += (p.x + p.fx * r - b.x) * k; b.z += (p.z + p.fz * r - b.z) * k; b.y = BR; b.vx = p.vx; b.vz = p.vz; b.vy = 0;
      b.x = clamp(b.x, -L + BR, L - BR); b.z = clamp(b.z, -W + BR, W - BR); return;
    }
    if (live) {
      if (this.fly(b, dt)) return this.goal(Math.sign(b.x));
    } else { // the ball rolls in the net during the celebration
      b.vy -= 19 * dt; b.x += b.vx * dt * .5; b.z += b.vz * dt * .5; b.y = Math.max(BR, b.y + b.vy * dt); b.vx *= .94; b.vz *= .94; b.x = clamp(b.x, -L - 1.6, L + 1.6); if (Math.abs(b.x) > L) b.z = clamp(b.z, -GOAL + BR, GOAL - BR); return;
    }
    const sp = hyp(b.vx, b.vz); let win = null, wd = 9;
    for (const p of P) {
      if (p.stun > 0 || p.kickCd > 0) continue; const d = hyp(p.x - b.x, p.z - b.z), gk = p.role === 'gk' && b.last?.team !== p.team && Math.abs(p.x) > L - 5;
      const reach = (gk ? 1.35 + p.s.defense * .06 : 1.05) * p.scale; if (d > reach || b.y > (gk ? 2.9 : 1.9) * p.scale) continue;
      if (b.fire > 0 && b.last?.team !== p.team) { if (this.stun(p, 1.6, 'boom')) { p.vx = b.vx * .5; p.vz = b.vz * .5; p.vy = 7; this.hurt(p, 18); this.emit('burn', { p }); } if (gk && this.rnd() < .25) b.vx *= -.5; continue; }
      if (gk && sp > 11) {
        if (p.saveId === b.shotId) continue; p.saveId = b.shotId;
        const c = (.42 + p.s.defense * .045 - (sp - 18) * .02) * (b.far && b.y > 1.7 ? .5 : 1); if (this.rnd() > c) continue;
        p.saves++; this.emit('save', { p }); if (this.rnd() < .5) { b.vx *= -.35; b.vz = (this.rnd() - .5) * 14; b.vy = 4; b.last = p; p.kickCd = .3; return; }
      } else if (!gk && sp > 24 && b.last?.team !== p.team) { if (this.rnd() < dt * 9) { b.vx *= -.3; b.vz += (this.rnd() - .5) * 8; b.vy = 3; this.emit('bounce', { v: 9 }); } continue; }
      if (d < wd) { wd = d; win = p; }
    }
    if (win) { b.far = false; b.from = 0; b.bar = 0; if (b.last !== win) b.prev = b.last; b.owner = win; b.last = win; win.hold = 0; win.kickCd = 0; b.fire = 0; this.emit('trap', { p: win }); }
  }
}
