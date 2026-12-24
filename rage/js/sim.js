// Street brawl simulation, no rendering. x runs along the street, z is depth (-D far, +D near), y is height.
export const D = 3.6, LEN = 96;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
export const LV = [{ dmg: .55, n: .8, atk: .55, lives: 5, hp: .85 }, { dmg: .85, n: 1, atk: .85, lives: 3, hp: 1 }, { dmg: 1.2, n: 1.35, atk: 1.2, lives: 2, hp: 1.15 }];
export const FOES = { // hp, speed, damage, reach, wind-up, score
  zombie: { hp: 34, sp: 2.3, dmg: 8, reach: 1.35, wind: .42, pts: 100 }, bug: { hp: 24, sp: 3.9, dmg: 6, reach: 1.3, wind: .3, pts: 150, leap: true },
  daemon: { hp: 40, sp: 3, dmg: 9, reach: 1.4, wind: .4, pts: 200, throws: true }, troll: { hp: 95, sp: 2, dmg: 17, reach: 1.7, wind: .6, pts: 400, big: 1.45 },
  spam: { hp: 210, sp: 2.7, dmg: 14, reach: 1.8, wind: .5, pts: 2000, big: 1.7, boss: true, summon: 'zombie' }, ransom: { hp: 270, sp: 2.4, dmg: 17, reach: 1.9, wind: .5, pts: 3000, big: 1.75, boss: true, throws: true }, bsod: { hp: 330, sp: 2.5, dmg: 18, reach: 2, wind: .5, pts: 4000, big: 1.8, boss: true, slam: true }, update: { hp: 420, sp: 2.8, dmg: 20, reach: 2.1, wind: .48, pts: 8000, big: 2, boss: true, slam: true, throws: true, summon: 'bug' },
};
export const ARMS = { knife: { dmg: 17, reach: 1.7, uses: 8, thr: 30 }, bar: { dmg: 27, reach: 2.1, uses: 10, thr: 34, heavy: true }, bat: { dmg: 22, reach: 2.2, uses: 12, thr: 24, heavy: true }, keyboard: { dmg: 24, reach: 1.9, uses: 5, thr: 26 } };
const PROPS = { bin: 1, crate: 14, vending: 40, rack: 45, lamp: 34, printer: 22, phone: 30 };
export const STAGES = [
  { id: 'street', foes: ['zombie', 'zombie', 'bug'], boss: 'spam', props: ['bin', 'bin', 'crate', 'phone', 'lamp'] }, { id: 'office', foes: ['zombie', 'bug', 'daemon'], boss: 'ransom', props: ['bin', 'printer', 'vending', 'crate'] },
  { id: 'server', foes: ['bug', 'daemon', 'troll', 'zombie'], boss: 'bsod', props: ['rack', 'rack', 'crate', 'bin'] }, { id: 'roof', foes: ['daemon', 'troll', 'bug', 'zombie'], boss: 'update', props: ['bin', 'crate', 'vending', 'lamp'] },
];
export class Rage {
  constructor({ stage = 0, heroes = ['ubuntu'], stats = [], level = 0, rnd = Math.random, carry }) {
    Object.assign(this, { stage, level, rnd, L: LV[level], S: STAGES[stage], t: 0, uid: 0, events: [], foes: [], shots: [], items: [], props: [], cam: 0, lock: false, wave: 0, queue: [], phase: 'play', et: 0 });
    this.heroes = heroes.map((id, i) => Object.assign(this.body(2 + i * 1.6, i ? 1.4 : -.4, 100), { hero: true, i, id, face: 1, lives: this.L.lives, sp: 1, score: 0, kos: 0, arm: null, q: { speed: 6, shot: 6, pass: 6, defense: 6, ...stats[i] }, combo: 0, ct: 0, safe: 1.5, ...(carry?.[i] || {}) }));
    this.waves = [10, 25, 40, 55, 70, 84]; const P = this.S.props; let bins = 0;
    for (let x = 6; x < LEN - 4; x += 3.2 + rnd() * 2.6) { const k = P[rnd() * P.length | 0], z = (rnd() < .7 ? -1 : 1) * (D - .3 - rnd() * .5); let drop = null; const u = rnd(); if (k === 'bin') drop = bins++ % 2 === 0 ? 'chicken' : u < .5 ? 'coffee' : u < .8 ? 'coin' : 'knife'; else if (k === 'vending') drop = 'coffee'; else drop = u < .22 ? 'knife' : u < .42 ? 'bar' : u < .56 ? 'bat' : u < .68 ? 'keyboard' : u < .82 ? 'coin' : u < .92 ? 'chicken' : null; this.props.push({ key: ++this.uid, k, x, z, hp: PROPS[k], drop, shake: 0 }); }
    this.drop('bar', 7, .8);
  }
  body(x, z, hp) { return { key: ++this.uid, x, z, y: 0, vx: 0, vz: 0, vy: 0, hp, max: hp, face: -1, st: 'idle', tt: 0, cd: 0, run: 0, safe: 0, atk: null, inv: 0 }; }
  emit(type, o = {}) { this.events.push({ type, ...o }); }
  drop(k, x, z, n) { const it = { key: ++this.uid, k, x: clamp(x, .5, LEN), z: clamp(z, -D + .3, D - .3), y: 1.2, vy: 5, n: n ?? ARMS[k]?.uses, t: 0 }; this.items.push(it); return it; }
  foe(k, x, z) { const F = FOES[k], alone = this.heroes.length === 1 ? 1 : 1.35, f = Object.assign(this.body(x, z, F.hp * this.L.hp * (F.boss ? alone : 1)), { k, F, cd: .8 + this.rnd(), side: this.rnd() < .5 ? -1 : 1, big: F.big || 1, sum: 6, knives: 3 }); this.foes.push(f); this.emit(F.boss ? 'boss' : 'spawn', { f }); return f; }
  alive() { return this.heroes.filter(h => h.st !== 'out'); }
  step(dt, In = []) {
    if (this.phase === 'over' || this.phase === 'done') return; this.t += dt; if (this.phase === 'clear' || this.phase === 'lost') { this.et -= dt; if (this.et <= 0) { this.phase = this.phase === 'clear' ? 'done' : 'over'; this.emit(this.phase); return; } }
    for (const h of this.heroes) this.hero(h, In[h.i] || {}, dt); for (const f of this.foes) this.brain(f, dt);
    this.foes = this.foes.filter(f => !(f.st === 'dead' && f.tt <= 0)); this.fly(dt); this.scroll(dt);
    for (const p of this.props) p.shake = Math.max(0, p.shake - dt * 4); for (const i of this.items) { i.t += dt; i.vy -= 20 * dt; i.y += i.vy * dt; if (i.y < 0) { i.y = 0; i.vy = i.vy < -3 ? -i.vy * .35 : 0; } }
    if (!this.alive().length && this.phase === 'play') { this.phase = 'lost'; this.et = 1.6; }
  }
  scroll(dt) {
    const A = this.alive(); if (!A.length) return; const mid = A.reduce((s, h) => s + h.x, 0) / A.length, W = 8.5;
    if (!this.lock) { const goal = Math.max(this.cam, mid - W + 1.5); this.cam += clamp(goal - this.cam, 0, 9 * dt); if (this.cam + W >= this.waves[this.wave] && this.wave < this.waves.length) { this.lock = true; const last = this.wave === this.waves.length - 1, n = last ? 2 : Math.round((2 + this.wave * .6 + this.stage * .5) * this.L.n * (A.length > 1 ? 1.45 : 1)); this.queue = Array.from({ length: n }, () => this.S.foes[this.rnd() * this.S.foes.length | 0]); if (last) this.queue.unshift(this.S.boss); this.gap = 0; this.wave++; this.emit('wave', { last }); } }
    else { this.gap -= dt; const max = 3 + this.level + (A.length > 1 ? 2 : 0); if (this.queue.length && this.gap <= 0 && this.foes.filter(f => f.hp > 0).length < max) { this.gap = .7; const k = this.queue.shift(), s = FOES[k].boss || this.rnd() < .65 ? 1 : -1; this.foe(k, this.cam + W + s * (W + 1.5), (this.rnd() - .5) * 2 * (D - .6)); } if (!this.queue.length && !this.foes.some(f => f.hp > 0)) { this.lock = false; if (this.wave >= this.waves.length) { this.phase = 'clear'; this.et = 3; this.emit('clear'); } else this.emit('go'); } }
    for (const h of A) h.x = clamp(h.x, this.cam + .6, Math.min(LEN, this.cam + 2 * W - .6));
  }
  // shared: knock-back, falling, getting up
  phys(b, dt) {
    b.tt -= dt; b.cd -= dt; b.safe -= dt; b.inv -= dt; b.x += b.vx * dt; b.z = clamp(b.z + b.vz * dt, -D, D); if (b.y > 0 || b.vy > 0) { b.vy -= 24 * dt; b.y += b.vy * dt; if (b.y <= 0) { b.y = 0; b.vy = 0; if (b.st === 'fall') { this.emit('thud', { b }); if (b.thrown) { this.hurt(b, 14, b.thrown, 0, 'throw'); b.thrown = null; } b.vx *= .3; b.tt = b.hp > 0 ? .8 : 1.1; b.st = b.hp > 0 ? 'down' : 'dead'; } if (b.st === 'jump') b.st = 'idle'; } }
    if (b.st !== 'fall' && b.st !== 'jump') { const f = Math.exp(-dt * 9); b.vx *= f; b.vz *= f; }
    if (b.thrown) for (const f of this.foes) if (f !== b && f.hp > 0 && f.st !== 'fall' && Math.abs(f.x - b.x) < 1.1 && Math.abs(f.z - b.z) < 1) this.hurt(f, 14, b.thrown, Math.sign(b.vx), 'throw', true);
    if (b.tt <= 0) { if (b.st === 'hit') b.st = 'idle'; else if (b.st === 'down') { b.st = 'idle'; b.safe = b.hero ? 1.4 : .5; } }
    return b.st === 'idle' || b.st === 'jump';
  }
  hurt(b, n, by, dir, kind, fall) {
    if (b.hp <= 0 || b.safe > 0 || b.st === 'down' || (b.st === 'fall' && kind !== 'throw')) return false; const boss = b.F?.boss; if (b.hero) n *= this.L.dmg * (1.24 - b.q.defense * .04); else if (by?.hero) n *= .82 + (['knife', 'bar', 'bat', 'keyboard', 'throw'].includes(kind) && by.atk?.k !== 'arm' ? by.q.pass : by.q.shot) * .03; b.hp -= n; b.atk = null; if (b.arm && fall && b.hero) { this.drop(b.arm.k, b.x + 1, b.z, b.arm.n); b.arm = null; }
    this.emit('hit', { b, by, n, kind }); if (by?.hero) by.score += Math.round(n); if (b.hp <= 0) { b.hp = 0; fall = true; if (by?.hero && !b.hero) { by.kos++; by.score += b.F.pts; } this.emit('ko', { b, by }); }
    b.poise = (b.poise || 0) + n; if (boss && b.hp > 0) { if (b.poise > 60) { b.poise = 0; fall = true; } else fall = false; }
    if (fall) { b.st = 'fall'; b.vy = 6.5; b.y = Math.max(b.y, .05); b.vx = dir * (boss ? 4 : 7.5); b.tt = 9; } else { if (!boss) b.st = 'hit'; b.tt = .34; b.vx = dir * (boss ? .8 : 3); } if (dir) b.face = -dir; return true;
  }
  strike(b, reach, dmg, kind, fall, foes) { // hits everything in front
    let n = 0; for (const f of foes) { const dx = (f.x - b.x) * b.face; if (f.hp > 0 && dx > -.5 && dx < reach + (f.big ? (f.big - 1) * .6 : 0) && Math.abs(f.z - b.z) < 1.05 && Math.abs(f.y - b.y) < 2 && this.hurt(f, dmg, b, b.face, kind, fall)) n++; }
    if (b.hero) for (const p of this.props) { const dx = (p.x - b.x) * b.face; if (p.hp > 0 && dx > -.6 && dx < reach + .5 && Math.abs(p.z - b.z) < 1.35) { this.smash(p, dmg, b); n++; } } return n;
  }
  smash(p, n, by) { p.hp -= n; p.shake = 1; this.emit('smash', { p, dead: p.hp <= 0 }); if (p.hp <= 0) { if (by?.hero) by.score += 50; if (p.drop) this.drop(p.drop, p.x, p.z + (p.z < 0 ? .9 : -.9)); this.props = this.props.filter(q => q !== p); } }
  hero(h, I, dt) {
    if (h.st === 'out') return; const free = this.phys(h, dt); h.ct -= dt; if (h.ct <= 0) h.combo = 0; if (h.hold && (h.st !== 'idle' || h.hold.hp <= 0)) h.hold = null;
    if (h.st === 'dead') { if (h.tt <= 0) { if (--h.lives > 0) { Object.assign(h, { hp: 100, st: 'idle', safe: 3, x: this.cam + 3, z: 0, y: 0, sp: Math.max(1, h.sp) }); this.emit('revive', { b: h }); for (const f of this.foes) if (Math.abs(f.x - h.x) < 5) this.hurt(f, 1, null, Math.sign(f.x - h.x) || 1, 'boom', true); } else { h.st = 'out'; this.emit('out', { b: h }); } } return; }
    const a = h.atk; if (a) { a.t += dt; if (!a.hit && a.t >= a.w) { a.hit = true; a.go(); } if (a.t > a.d) h.atk = null; }
    const busy = h.atk && h.st !== 'jump'; const x = I.x || 0, z = I.z || 0, m = hyp(x, z) || 1; h.run = 0;
    if (free && !busy) { const sp = (4.6 + h.q.speed * .13) * Math.min(1, m); h.x += x / m * sp * dt; h.z = clamp(h.z + z / m * sp * .8 * dt, -D, D); h.run = x || z ? 1 : 0; if (x && !h.atk) h.face = Math.sign(x); }
    if (!free) return; const E = this.foes, go = (k, w, d, f, o = {}) => { h.atk = { k, t: 0, w, d, go: f, ...o }; this.emit('swing', { b: h, k }); };
    if (h.st === 'jump') { if ((I.hit || I.kick) && !h.atk) go('fly', .05, .7, () => { }, {}); if (h.atk?.k === 'fly' && !h.atk.done && h.atk.t > .05 && this.strike(h, 1.6, 16, 'kick', true, E)) h.atk.done = true; return; }
    if (I.jump && !busy) { h.st = 'jump'; h.vy = 9.4; h.y = .01; h.atk = null; this.emit('jump', { b: h }); return; }
    if (I.special && !busy && h.sp > 0) { h.sp--; h.safe = 1.2; this.emit('special', { b: h }); go('special', .35, .9, () => { for (const f of [...E]) if (Math.abs(f.x - this.cam - 8.5) < 11) this.hurt(f, 55, h, Math.sign(f.x - h.x) || 1, 'boom', true); for (const p of [...this.props]) if (Math.abs(p.x - this.cam - 8.5) < 8) this.smash(p, 60, h); }); return; }
    if (busy) { if (I.hit) h.buf = .25; return; } if (h.buf > 0) { h.buf = 0; I = { ...I, hit: true }; }
    if (I.grab) {
      const it = this.items.filter(i => ARMS[i.k] && Math.abs(i.x - h.x) < 1.5 && Math.abs(i.z - h.z) < 1.2 && i.t > .3)[0];
      if (it && !h.arm) { h.arm = { k: it.k, n: it.n }; this.items = this.items.filter(i => i !== it); this.emit('pick', { b: h, k: it.k }); return; }
      if (h.arm) { const w = h.arm; h.arm = null; go('throw', .12, .34, () => { this.shots.push({ key: ++this.uid, k: w.k, n: w.n, x: h.x + h.face * .8, z: h.z, y: 1.2, vx: h.face * 17, by: h, dmg: ARMS[w.k].thr, t: 0 }); this.emit('throw', { b: h, k: w.k }); }); return; }
      const v = E.filter(f => f.hp > 0 && !f.F.boss && f.y <= 0 && ['idle', 'hit'].includes(f.st) && Math.abs(f.x - h.x) < 1.9 && Math.abs(f.z - h.z) < 1.1).sort((p, q) => Math.abs(p.x - h.x) - Math.abs(q.x - h.x))[0];
      if (v) { h.face = x ? Math.sign(x) : h.face; go('toss', .16, .42, () => { v.atk = null; v.safe = 0; v.st = 'fall'; v.thrown = h; v.x = h.x + h.face * .4; v.vx = h.face * 11 / (v.big > 1 ? 1.6 : 1); v.vy = 7; v.y = .8; v.tt = 9; this.emit('toss', { b: h, v }); }); } else go('toss', .16, .3, () => { });
      return;
    }
    if (I.kick) { go('kick', .15, .46, () => { this.strike(h, 1.95, 13, 'kick', true, E); }); return; }
    if (I.hit) {
      if (h.arm) { const A = ARMS[h.arm.k]; go('arm', .14, A.heavy ? .42 : .3, () => { if (h.arm && this.strike(h, A.reach, A.dmg, h.arm.k, !!A.heavy, E) && --h.arm.n <= 0) { this.emit('broke', { b: h, k: h.arm.k }); h.arm = null; } }); return; }
      const c = h.combo % 4; go(c === 3 ? 'upper' : c % 2 ? 'right' : 'left', .07, c === 3 ? .42 : .21, () => { if (this.strike(h, 1.55, c === 3 ? 16 : 8, 'fist', c === 3, E)) { h.combo++; h.ct = .9; } else h.combo = 0; });
    }
  }
  brain(f, dt) {
    const free = this.phys(f, dt); f.run = 0; if (f.hp <= 0 || !free) return; const F = f.F, A = this.alive().filter(h => h.hp > 0); if (!A.length) return; const h = A.reduce((p, q) => hyp(p.x - f.x, p.z - f.z) < hyp(q.x - f.x, q.z - f.z) ? p : q), dx = h.x - f.x, dz = h.z - f.z, ad = Math.abs(dx), K = this.L.atk;
    if (f.atk) { const a = f.atk; a.t += dt; if (a.k === 'leap' && a.t > a.w) { f.x += f.face * 9 * dt; } if (!a.hit && a.t >= a.w) { a.hit = true; a.go(); } if (a.t > a.d) { f.atk = null; f.cd = (F.boss ? .9 : 1.3) / K * (.7 + this.rnd() * .8); } return; }
    f.face = Math.sign(dx) || 1; const hot = this.foes.filter(q => q !== f && q.atk).length < 1 + this.level * .7 + (A.length > 1 ? 1 : 0) || F.boss, go = (k, w, d, g) => { f.atk = { k, t: 0, w, d, go: g }; this.emit('wind', { b: f, k }); };
    if (F.summon) { f.sum -= dt; if (f.sum <= 0 && this.foes.length < 5) { f.sum = 9; this.foe(F.summon, f.x + f.side * 1.5, clamp(f.z + 1, -D, D)); } }
    if (f.cd <= 0 && hot) {
      if (ad < F.reach && Math.abs(dz) < .7) { if (F.slam && this.rnd() < .35) go('slam', .75, 1.2, () => { this.emit('slam', { b: f }); for (const q of A) if (Math.abs(q.x - f.x) < 3.6 && q.y < .7) this.hurt(q, F.dmg, f, Math.sign(q.x - f.x) || 1, 'boom', true); }); else go('punch', F.wind, F.wind + .3, () => { this.strike(f, F.reach + .25, F.dmg, 'fist', f.big > 1, this.heroes); }); return; }
      if (F.leap && ad < 5 && ad > 2 && Math.abs(dz) < .6 && this.rnd() < dt * 2) { go('leap', .3, .65, () => { }); f.atk.go = () => { f.leapT = .4; }; return; }
      if (F.throws && ad > 3.4 && ad < 10 && Math.abs(dz) < .5 && this.rnd() < dt * 1.6 * K) { go('throw', .45, .75, () => { this.shots.push({ key: ++this.uid, k: f.k === 'ransom' ? 'lock' : 'fork', x: f.x + f.face * .8, z: f.z, y: 1.1, vx: f.face * 9, foe: true, by: f, dmg: F.dmg * .8, t: 0 }); }); return; }
    }
    // the ones not attacking circle around instead of queueing up
    const want = f.cd <= .25 && hot ? F.reach * .75 : 2.8 + (f.key % 3), side = ad < .4 ? f.side : -Math.sign(dx), tx = h.x + side * want, tz = hot && f.cd <= .25 ? h.z : clamp(h.z + ((f.key % 5) - 2) * .8, -D, D), ex = tx - f.x, ez = tz - f.z, m = hyp(ex, ez); if (m > .2) { const s = F.sp * (.85 + this.level * .1) * Math.min(1, m); f.x += ex / m * s * dt; f.z = clamp(f.z + ez / m * s * dt, -D, D); f.run = .8; }
    for (const q of this.foes) if (q !== f && q.hp > 0 && Math.abs(q.x - f.x) < .8 && Math.abs(q.z - f.z) < .6) { f.z = clamp(f.z + (f.z < q.z ? -1 : 1) * dt * 1.6, -D, D); f.x += (f.x < q.x ? -1 : 1) * dt; }
  }
  fly(dt) {
    for (const f of this.foes) if (f.leapT > 0) { f.leapT -= dt; if (this.strike(f, 1.1, f.F.dmg, 'fist', false, this.heroes)) f.leapT = 0; }
    this.shots = this.shots.filter(s => { s.t += dt; s.x += s.vx * dt; if (s.x < this.cam - 2 || s.x > this.cam + 19 || s.t > 2) return false; for (const b of s.foe ? this.heroes : this.foes) if (b.hp > 0 && Math.abs(b.x - s.x) < .7 * (b.big || 1) && Math.abs(b.z - s.z) < .95 && Math.abs(b.y + 1 - s.y) < 1.2 && this.hurt(b, s.dmg, s.by, Math.sign(s.vx), s.k, true)) { if (!s.foe && s.n > 1) this.drop(s.k, s.x, s.z, s.n - 1); return false; } if (!s.foe) for (const p of this.props) if (Math.abs(p.x - s.x) < .7 && Math.abs(p.z - s.z) < 1) { this.smash(p, s.dmg, s.by); this.drop(s.k, s.x, s.z, s.n); return false; } return true; });
    for (const h of this.alive()) if (h.hp > 0) this.items = this.items.filter(i => { if (ARMS[i.k] || i.t < .35 || Math.abs(i.x - h.x) > .95 || Math.abs(i.z - h.z) > .9 || h.y > 1.2) return true; if (i.k === 'coin') h.score += 500; else { if (h.hp >= 100) { if (i.t < 8) return true; } h.hp = Math.min(100, h.hp + (i.k === 'chicken' ? 65 : 25)); } this.emit('pick', { b: h, k: i.k }); return false; });
  }
}
// Simple autopilot, for the balance tool and the title screen.
export function bot(M, h) {
  const I = { x: 0, z: 0 }, E = M.foes.filter(f => f.hp > 0), hurtp = h.hp < 45 && M.items.find(i => ['chicken', 'coffee'].includes(i.k)), arm = !h.arm && M.items.find(i => ARMS[i.k] && Math.abs(i.x - h.x) < 5 && i.x > M.cam && i.x < M.cam + 16); let g = hurtp || E.sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0] || arm || M.props.find(p => p.x > h.x - 1 && p.x < h.x + 7 && p.x < M.cam + 16);
  if (!g) { I.x = 1; return I; } const foe = !!g.F || g.shake !== undefined, dx = g.x - h.x, dz = g.z - h.z, reach = foe ? 1.3 : .3; if (Math.abs(dx) > reach) I.x = Math.sign(dx); if (Math.abs(dz) > .4) I.z = Math.sign(dz); if (foe && Math.abs(dx) <= 1.5 && Math.abs(dz) < .9) { if (Math.abs(dx) > .25 && h.face !== Math.sign(dx)) I.x = Math.sign(dx); else { const u = M.rnd(); I.hit = u < .16; I.kick = u > .985; I.grab = u > .97 && u < .98; } } if (g === arm && Math.abs(dx) < 1.2 && Math.abs(dz) < 1) I.grab = true; if (E.length > 3 && h.hp < 35) I.special = true; return I;
}
