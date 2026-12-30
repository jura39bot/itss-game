// Root Fighter: the rules, with no display at all. One step() is one frame at 60 per second. Everything the screen
// or the speakers need comes out as events. The same seed and the same inputs always give the same match.
//
// An input is { x: -1|0|1, y: -1 (down)|0|1 (up), b: buttons held, a sum of BTN }, plus cmd: a move key, for the computer.
import { BTN, HP, METER, TIME, NORMALS, byId } from './data.js';
export const STAGE = 900, SPREAD = 400, GRAV = .5, WALL = 24, CHARGE = 42, BUFFER = 8, INTRO = 120;
const FREE = new Set(['idle', 'walk', 'back', 'crouch', 'guard']), sign = Math.sign, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const NONE = { x: 0, y: 0, b: 0 }, KO_END = 190;
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hitTest = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const to0 = (s, f) => s.set(f, !s.judged ? 'idle' : s.roundWinner === f.i ? 'win' : 'lose');
const place = (f, b) => [f.face > 0 ? f.x + b[0] : f.x - b[0] - b[2], f.y + b[1], b[2], b[3]];
const inside = (w, t) => w && t >= w[0] && t < w[1];

export class Fight {
  constructor({ a = 'sysadmin', b = 'root', seed = 1, training = false, need = 2, hp = [1, 1], time = TIME } = {}) {
    Object.assign(this, { training, need, limit: time, rand: rng(seed), events: [], frame: 0, round: 0, wins: [0, 0], uid: 1, winner: null, log: [], hpMul: hp });
    this.f = [a, b].map((id, i) => ({ i, id, c: byId(id), meter: 0, dealt: 0, perfect: 0, maxCombo: 0, specials: 0, robin: 0, prev: 0 })); this.newRound();
  }
  emit(type, o) { this.events.push({ type, ...o }); }
  newRound() {
    this.round++; this.phase = 'intro'; this.pt = 0; this.time = this.limit * 60; this.shots = []; this.freeze = 0; this.dark = 0; this.last = null; this.measure = null;
    for (const f of this.f) Object.assign(f, { x: STAGE / 2 + (f.i ? 85 : -85), y: 0, vx: 0, vy: 0, face: f.i ? -1 : 1, st: 'idle', t: 0, mv: null, mf: 0, hp: this.max(f), stop: 0, slide: 0, combo: 0, comboD: 0, jug: 0, stun: 0, stunT: 0, dizzyN: 0, hist: [{ x: 0, y: 0, n: 30 }], cb: 0, cbT: -99, cd: 0, cdT: -99, buf: null, inp: NONE, low: false, hitBy: '', seg: -1, contact: 0, chain: 0, tinv: 0, armorOn: 0, airUsed: false, white: this.max(f) });
    this.emit('round', { n: this.round });
  }
  max(f) { return Math.round(f.c.hp * this.hpMul[f.i]); }
  foe(f) { return this.f[1 - f.i]; }
  free(f) { return FREE.has(f.st); }
  grounded(f) { return f.y <= 0; }
  set(f, st, t = 0) { f.st = st; f.t = t; if (st !== 'attack') { f.mv = null; f.mf = 0; } }

  // ---- one frame
  step(ia = NONE, ib = NONE) {
    this.frame++; this.pt++; const play = this.phase === 'fight', I = play ? [ia, ib] : [NONE, NONE];
    this.f.forEach((f, i) => this.read(f, I[i] || NONE));
    if (this.phase === 'over') return;
    if (this.phase === 'intro' && this.pt >= INTRO) { this.phase = 'fight'; this.pt = 0; this.emit('fight'); }
    if (this.dark > 0) this.dark--;
    if (this.freeze > 0) { this.freeze--; return; }
    for (const f of this.f) { if (f.stop > 0) f.stop--; else this.move(f); }
    this.bodies(); this.missiles(); this.strikes(); this.timers();
  }
  read(f, i) { // direction history, charges, and the command found when a button goes down
    f.inp = i; const h = f.hist, l = h[h.length - 1]; if (l.x === i.x && l.y === i.y) l.n++; else { h.push({ x: i.x, y: i.y, n: 1 }); if (h.length > 22) h.shift(); }
    const back = i.x === -f.face; f.cb = back ? f.cb + 1 : 0; if (f.cb >= CHARGE) f.cbT = this.frame; f.cd = i.y < 0 ? f.cd + 1 : 0; if (f.cd >= CHARGE) f.cdT = this.frame;
    const down = i.b & ~f.prev; f.prev = i.b; if (f.buf && !f.stop && !this.freeze && --f.buf.t <= 0) f.buf = null;
    if (this.phase !== 'fight') { f.buf = null; return; }
    const cmd = i.cmd ? { key: i.cmd } : down ? this.command(f, down, i) : null; if (!cmd) return;
    const rank = k => k === 'super' ? 3 : k === 'throw' ? 2 : /^s\d/.test(k) ? 2 : 1; if (f.buf && rank(f.buf.key) > rank(cmd.key) && f.buf.t > BUFFER - 4) return;
    f.buf = { ...cmd, t: BUFFER, low: i.y < 0, x: i.x };
  }
  dirs(f) { let ago = 0; const o = []; for (let k = f.hist.length - 1; k >= 0 && ago < 56; k--) { const h = f.hist[k]; o.push({ d: 5 + h.x * f.face + h.y * 3, ago, n: h.n }); ago += h.n; } return o; } // keypad notation, most recent first
  seq(D, want, max) { // want is read backwards; the last direction must be fresh, the whole motion must fit in max frames
    let k = 0; for (let i = want.length - 1; i >= 0; i--) { while (k < D.length && D[k].d !== want[i]) { if (i === want.length - 1 && D[k].ago + D[k].n > 9) return false; k++; } if (k >= D.length || D[k].ago > max) return false; k++; } return true;
  }
  motion(f, m) {
    const D = this.dirs(f), now = D[0].d, any = (max, ...w) => w.some(q => this.seq(D, q, max));
    if (m === 'super') return any(50, [2, 3, 6, 2, 3, 6], [2, 6, 2, 6], [2, 3, 2, 3, 6], [2, 3, 6, 2, 6]);
    if (m === 'dp') return now !== 6 ? any(24, [6, 2, 3], [3, 2, 3]) : any(18, [6, 3, 6]) && !any(18, [2, 6]);
    if (m === 'qcf') return any(24, [2, 3, 6]) || any(9, [2, 6]); if (m === 'qcb') return any(24, [2, 1, 4]) || any(9, [2, 4]);
    if (m === 'cbf') return f.inp.x === f.face && this.frame - f.cbT < 14; if (m === 'cdu') return f.inp.y > 0 && this.frame - f.cdT < 14; return false;
  }
  command(f, down, i) {
    const c = f.c; if (down & BTN.su) return f.meter >= METER ? { key: 'super' } : null; if (down & BTN.th) return { key: 'throw' };
    if (down & BTN.sp) return { key: `s${i.x === f.face ? 1 : i.y < 0 || i.x === -f.face ? 2 : 0}m`, easy: true };
    const k = [2, 1, 0].find(q => down & (1 << q)) ?? -1, l = [2, 1, 0].find(q => down & (8 << q)) ?? -1;
    if (k >= 0 && f.meter >= METER && this.motion(f, 'super')) return { key: 'super' };
    for (const m of ['dp', 'cbf', 'cdu', 'qcf', 'qcb']) for (const [q, s] of c.specials.entries()) { const p = s.b === 'P' ? k : l; if (s.m === m && p >= 0 && this.ready(f, `s${q}l`) && this.motion(f, m)) return { key: `s${q}${'lmh'[p]}` }; }
    if ((down & 9) && (i.b & 9) === 9) return { key: 'throw' };
    const n = k >= 0 && k >= l ? NORMALS[k] : NORMALS[3 + l]; return { key: n, normal: true };
  }
  ready(f, key) { const m = f.c.moves[key]; return !m?.limit || this.shots.filter(s => s.own === f.i && s.m.key[1] === key[1] && s.m.kind2 !== 'super').length < m.limit; }

  // ---- starting and cancelling moves
  tryBuffer(f) {
    const b = f.buf; if (!b) return false; let key = b.key; const o = this.foe(f), air = !this.grounded(f);
    if (NORMALS.includes(key)) { // a heavy punch with a direction, right next to a standing opponent, is a throw
      if (key === 'hp' && !air && b.x && !b.low && this.free(f) && this.canGrab(f, o, f.c.moves.throw.grab)) key = 'throw'; else key = (air ? 'j' : b.low ? 'c' : 's') + key;
    }
    let m = f.c.moves[key]; if (!m) { f.buf = null; return false; }
    if (key === 'super') { if (f.meter < METER) { f.buf = null; return false; } if (m.copy && o.id !== f.id) m = { ...o.c.moves.super, copied: true, name: f.c.super.name }; }
    if (!m.air && air || m.air && !air) return false; if (m.kind === 'special' && !this.ready(f, key)) { f.buf = null; return false; }
    let ok = false;
    if (air) ok = f.st === 'jump' && !f.airUsed;
    else if (this.free(f)) ok = true;
    else if (f.st === 'land') ok = f.t >= 2 && (f.lag || 3) < 9;
    else if (f.st === 'pre') ok = m.kind !== 'normal' && m.kind !== 'throw'; // the first frames of a jump still belong to a motion that ends upwards
    else if (f.st === 'attack') { const q = f.mv; if (key === 'throw') ok = q.kind === 'normal' && q.rank === 0 && f.mf <= 3 && !f.contact; else if (f.contact && f.y <= 0) { if (m.kind === 'normal') ok = q.kind === 'normal' && q.cancel && (m.rank > q.rank || m.rank === 0 && q.rank === 0 && f.chain < 3) && f.mf < q.s + q.a + 12; else if (m.kind === 'special') ok = q.kind === 'normal' && q.cancel && f.mf < q.s + q.a + 12; else ok = (q.kind === 'normal' && q.cancel || q.kind === 'special' && !q.grab && !q.counter) && f.mf < q.s + q.a + 14; } }
    if (!ok) return false; f.buf = null; if (f.st === 'attack' && f.contact) f.chain++; else f.chain = 1; this.begin(f, m, b); return true;
  }
  begin(f, m, b = {}) {
    const o = this.foe(f); if (!m.air) { if (o.x !== f.x) f.face = sign(o.x - f.x); f.vx = 0; } else f.airUsed = true;
    f.st = 'attack'; f.t = 0; f.mv = m; f.mf = 0; f.seg = -1; f.contact = 0; f.low = m.key[0] === 'c' || !!m.low; f.easy = !!b.easy; f.armorOn = m.armor ? 1 : 0; f.id2 = this.uid++; f.shot = 0;
    if (m.kind === 'super') { f.meter = 0; this.freeze = 46; this.dark = 46 + m.s + m.a; this.emit('super', { i: f.i, name: m.name, copied: m.copied }); } else if (m.kind === 'special') { f.specials++; this.emit('special', { i: f.i, name: m.name, key: m.key }); f.meter = Math.min(METER, f.meter + 1.5); } this.last = { i: f.i, m };
  }

  // ---- movement and states
  move(f) {
    const o = this.foe(f), i = f.inp; f.t++; if (f.tinv > 0) f.tinv--; if (f.stunT > 0) f.stunT--; else if (f.stun > 0 && f.st !== 'dizzy') f.stun = Math.max(0, f.stun - .22);
    if (f.slide) { f.x += f.slide; f.slide *= .8; if (Math.abs(f.slide) < .12) f.slide = 0; }
    switch (f.st) {
      case 'idle': case 'walk': case 'back': case 'crouch': case 'guard': this.neutral(f, o, i); break;
      case 'pre': if (this.tryBuffer(f)) break; if (f.t >= 4) { const d = f.jd; f.st = 'jump'; f.t = 0; f.airUsed = false; f.vy = f.c.jump[1]; f.vx = d * f.c.jump[0]; f.y = .01; this.emit('jump', { i: f.i, x: f.x }); } break;
      case 'jump': if (!this.tryBuffer(f)) this.fly(f); break;
      case 'land': if (!this.tryBuffer(f) && f.t >= (f.lag || 3)) { f.lag = 0; this.set(f, 'idle'); this.neutral(f, o, i); } break;
      case 'dash': f.x += f.face * f.c.dash * (f.t < 12 ? 1 : .4); if (f.t >= 16) this.set(f, 'idle'); break;
      case 'bdash': f.x -= f.face * f.c.dash * (f.t < 11 ? .82 : .25); if (f.t >= 21) this.set(f, 'idle'); break;
      case 'attack': this.attack(f, o); break;
      case 'hit': case 'block': if (f.t >= f.stT) { if (f.st === 'hit' && f.stun >= 100) this.dizzy(f); else { this.set(f, 'idle'); this.neutral(f, o, i); } } break;
      case 'launch': f.x += f.vx; f.y += f.vy; f.vy -= GRAV * .86; if (f.y <= 0) { f.y = 0; if (f.reset && f.hp > 0) { f.reset = false; f.jug = 0; f.combo = 0; this.set(f, 'land'); f.lag = 6; f.tinv = 8; } else { f.vx = 0; this.set(f, 'down'); this.emit('down', { i: f.i, x: f.x }); } } break;
      case 'down': if (f.t < 10) f.x += -f.face * (10 - f.t) * .12; if (f.hp <= 0) break; if (f.t >= 26) this.set(f, 'rise'); break;
      case 'rise': if (f.t >= 18) { f.jug = 0; f.combo = 0; f.tinv = 10; if (f.stun >= 100) this.dizzy(f); else { this.set(f, 'idle'); this.neutral(f, o, i); } } break;
      case 'dizzy': if (i.b & ~f.dzPrev) f.t += 4; if (i.x && i.x !== f.dzX) { f.t += 3; f.dzX = i.x; } f.dzPrev = i.b; if (f.t >= 130) { f.stun = 0; this.set(f, 'idle'); } break;
      case 'throw': this.throwing(f, o); break;
    }
    if (this.free(f) && f.combo) { f.combo = 0; f.jug = 0; }
  }
  dizzy(f) { f.stun = 0; f.dizzyN++; f.combo = 0; f.jug = 0; f.dzPrev = f.prev; f.dzX = 0; this.set(f, 'dizzy'); this.emit('dizzy', { i: f.i, x: f.x }); }
  neutral(f, o, i) {
    if (Math.abs(o.x - f.x) > 3 && o.st !== 'thrown') f.face = sign(o.x - f.x); if (this.phase === 'ko') { to0(this, f); return; } if (this.tryBuffer(f)) return; const to = (s) => { if (f.st !== s) this.set(f, s); }, rel = i.x * f.face, h = f.hist, n = h.length;
    if (i.y > 0) { this.set(f, 'pre'); f.jd = i.x; return; }
    if (rel && !i.y && n > 2 && h[n - 1].n === 1 && h[n - 2].x === 0 && !h[n - 2].y && h[n - 2].n <= 10 && h[n - 3].x === i.x && !h[n - 3].y && h[n - 3].n <= 10) { this.set(f, rel > 0 ? 'dash' : 'bdash'); this.emit('dash', { i: f.i, x: f.x }); return; }
    if (rel < 0 && this.threat(f, o)) { f.low = i.y < 0; to('guard'); return; } // an attack is coming: brace instead of walking back
    if (i.y < 0) { f.low = true; to('crouch'); return; } f.low = false; if (rel > 0) { to('walk'); f.x += f.face * f.c.walk; } else if (rel < 0) { to('back'); f.x -= f.face * f.c.back; } else to('idle');
  }
  threat(f, o) { const m = o.mv; if (o.st === 'attack' && m && o.mf < m.s + m.a && m.box && Math.abs(o.x - f.x) < m.box[0] + m.box[2] + 60) return true; return this.shots.some(s => s.own !== f.i && Math.abs(s.x - f.x) < 110 && (sign(s.vx) === sign(f.x - s.x) || Math.abs(s.x - f.x) < 50)); }
  fly(f) { f.x += f.vx; f.y += f.vy; f.vy -= GRAV; if (f.y <= 0) { f.y = 0; const m = f.mv; f.vx = f.vy = 0; this.set(f, 'land'); f.lag = m ? m.lr || 5 : 3; this.emit('land', { i: f.i, x: f.x }); return true; } return false; }
  attack(f, o) {
    const m = f.mv, t = f.mf; if (this.tryBuffer(f)) return; for (const [a, b, v] of m.go || []) if (t >= a && t < b && !(f.contact && m.hits === 1)) f.x += f.face * v;
    if (m.up && t === m.up[0]) { f.vy = m.up[1]; f.vx = f.face * m.up[2]; f.y = .01; } if (t === m.s && !m.grab && m.box) this.emit('swing', { i: f.i, m });
    if (m.tp && t === m.tp.f) { const s = sign(o.x - f.x) || f.face, d = m.tp.to; this.emit('warp', { i: f.i, x: f.x, y: f.y }); if (d === 'front') f.x = o.x - s * 62; else if (d === 'behind') f.x = o.x + s * 52; else { f.x = o.x - s * 34; f.y = 96; f.vy = 0; f.vx = s * 1.4; } f.x = clamp(f.x, WALL, STAGE - WALL); f.face = sign(o.x - f.x) || f.face; if (f.y > 0) { this.set(f, 'jump'); f.airUsed = false; return; } }
    if (m.swap && t === m.swap && Math.abs(o.x - f.x) < 330 && this.grounded(o)) { const x = clamp(o.x + sign(o.x - f.x) * 40, WALL, STAGE - WALL); this.emit('warp', { i: f.i, x: f.x, y: f.y }); f.x = x; f.face = sign(o.x - f.x) || -f.face; }
    for (const p of m.proj || []) if (t === p.f) this.shoot(f, p, m);
    if (m.grab && t >= m.s && t < m.s + m.a && this.canGrab(f, o, m.grab)) { this.grab(f, o, m); return; }
    f.mf++;
    if (f.y > 0) { if (this.fly(f)) return; if (!m.air && !m.up && f.mf >= m.s + m.a + m.r) { this.set(f, 'jump'); f.airUsed = true; } }
    else if (f.mf >= m.s + m.a + m.r) { if (f.id === 'windows' && m.kind === 'special' && f.specials % 4 === 0 && !f.booted) { f.booted = true; this.set(f, 'land'); f.lag = 26; f.reboot = this.frame + 26; this.emit('reboot', { i: f.i, x: f.x }); } else { if (m.kind === 'special') f.booted = false; this.set(f, 'idle'); this.neutral(f, o, f.inp); } }
  }
  shoot(f, p, m) {
    let q = p; if (m.robin) { const k = f.robin++ % 3; q = { ...p, vx: p.vx * [1, .68, 1.35][k], y: [54, 30, 66][k], d: p.d + [0, 8, -8][k], robin: k }; }
    this.shots.push({ id: this.uid++, own: f.i, m: q, x: f.x + f.face * q.x, y: q.y, vx: f.face * q.vx, vy: q.vy || 0, t: 0, left: q.hits, wait: 0, stop: 0, face: f.face, easy: f.easy }); this.emit('shot', { i: f.i, kind: q.kind, x: f.x + f.face * q.x, y: q.y });
  }

  // ---- throws
  canGrab(f, o, range) { return this.grounded(o) && this.grounded(f) && (FREE.has(o.st) || o.st === 'attack' || o.st === 'land' || o.st === 'dash' || o.st === 'dizzy') && !o.tinv && !(o.mv && inside(o.mv.inv, o.mf)) && Math.abs(o.x - f.x) <= range + o.c.w * .5 && (o.x - f.x) * f.face >= 0; }
  grab(f, o, m) {
    const back = f.inp.x === -f.face; this.set(f, 'throw'); f.thr = m; f.away = back && m.tech ? -1 : 1; if (o.st === 'dizzy') o.stun = 0; this.set(o, 'thrown'); o.vx = o.vy = 0; o.slide = f.slide = 0; o.buf = null; o.face = -f.face; f.gx = f.x; this.emit('grab', { i: f.i, x: (f.x + o.x) / 2, y: 60, m });
  }
  throwing(f, o) {
    const m = f.thr, t = f.t, end = m.tech ? 30 : 48; if (o.st !== 'thrown') { this.set(f, 'idle'); return; }
    if (m.tech && t <= 9 && o.buf?.key === 'throw') { o.buf = null; for (const [q, s] of [[f, -f.face], [o, f.face]]) { this.set(q, 'block'); q.stT = 16; q.slide = s * 6; } this.emit('tech', { x: (f.x + o.x) / 2, y: 64 }); return; }
    const k = clamp((t - 8) / (end - 8), 0, 1), dir = f.face; o.x = f.x + dir * (34 - (f.away < 0 ? 68 * k : 0)); o.y = Math.sin(k * Math.PI * .8) * (m.tech ? 46 : 70); o.t = t;
    if (!m.tech && t > 12 && t < end - 6 && t % 8 === 0) this.emit('crush', { i: f.i, x: o.x, y: o.y + 50, m });
    if (t >= end) { const s = dir * f.away; this.set(f, 'land'); f.lag = 14; f.face = s; o.y = Math.max(o.y, 14); o.combo = 0; this.hurt(f, o, m, { x: o.x, y: 40 }, s, false); }
  }

  // ---- bodies never overlap, nobody leaves the picture
  bodies() {
    const [a, b] = this.f, held = a.st === 'thrown' || b.st === 'thrown', solid = f => !['down', 'rise', 'launch'].includes(f.st) && !(f.mv?.tp) && f.hp > 0;
    const lim = f => { const x = clamp(f.x, WALL, STAGE - WALL), d = f.x - x; f.x = x; return d; }; const over = [lim(a), lim(b)];
    this.f.forEach((f, i) => { const o = this.f[1 - i]; if (over[i] && f.slide && f.by === 'body' && this.grounded(o) && o.st !== 'thrown') o.x -= over[i]; }); // cornered: the attacker slides instead
    if (!held && solid(a) && solid(b)) { const w = a.c.w + b.c.w, d = b.x - a.x, tall = Math.abs(a.y - b.y) < 62; if (tall && Math.abs(d) < w) { const s = d ? sign(d) : a.face, p = (w - Math.abs(d)) / 2; a.x -= s * p; b.x += s * p; const da = lim(a), db = lim(b); if (da) b.x -= da; if (db) a.x -= db; } }
    if (Math.abs(a.x - b.x) > SPREAD) { const s = sign(b.x - a.x), e = Math.abs(a.x - b.x) - SPREAD, move = f => f.st === 'launch' || f.st === 'back' || f.st === 'bdash' || f.st === 'jump'; if (move(a) && !move(b)) a.x += s * e; else if (move(b) && !move(a)) b.x -= s * e; else { a.x += s * e / 2; b.x -= s * e / 2; } }
    lim(a); lim(b);
  }
  hurtbox(f) { // what can be hit; an extended limb can be hit too
    if (['down', 'rise', 'thrown', 'throw', 'win', 'lose'].includes(f.st) || f.st === 'launch' && (f.jug >= 4 || f.hp <= 0) || f.st === 'bdash' && f.t < 7) return []; const w = f.c.w, h = 98 * (f.c.size || 1), air = f.y > 0;
    const B = [f.st === 'launch' ? [-26, 4, 52, 46] : air ? [-w, 14, w * 2, h - 18] : f.low ? [-w - 2, 0, w * 2 + 4, h * .62] : [-w, 0, w * 2, h]]; const m = f.mv; if (m?.box && !m.screen && f.mf >= m.s - 1 && f.mf < m.s + m.a + m.r * .5 && !(m.up && f.mf < m.s + m.a)) B.push([m.box[0], m.box[1] + 2, m.box[2] * .74, m.box[3] - 4]); return B.map(b => place(f, b));
  }
  hitbox(f) { const m = f.mv; return f.st === 'attack' && m.box && f.mf > m.s && f.mf <= m.s + m.a ? place(f, m.box) : null; } // mf has already moved on: s + 1 is the first active frame
  shotbox(s) { const m = s.m; return [s.x - m.w / 2, s.y - (m.kind === 'pillar' ? 0 : m.h / 2), m.w, m.h]; }

  // ---- projectiles
  missiles() {
    for (const s of this.shots) { if (s.stop > 0) { s.stop--; continue; } s.t++; s.x += s.vx; s.y += s.vy; if (s.m.g) s.vy -= s.m.g; if (s.wait > 0) s.wait--; if (s.t > s.m.life || s.x < -40 || s.x > STAGE + 40 || s.y < 4 && s.m.g) this.pop(s); }
    for (const s of this.shots) for (const q of this.shots) if (s.own < q.own && !s.dead && !q.dead && s.left > 0 && q.left > 0 && !s.wait && !q.wait && hitTest(this.shotbox(s), this.shotbox(q))) { for (const z of [s, q]) { z.left--; z.wait = 10; if (z.left <= 0) this.pop(z, true); } this.emit('clash', { x: (s.x + q.x) / 2, y: (s.y + q.y) / 2 }); }
    for (const s of this.shots) { if (s.dead || s.wait || s.left <= 0) continue; const v = this.f[1 - s.own], box = this.shotbox(s), m = v.mv; if (v.st === 'attack' && m.reflect && inside(m.reflect, v.mf) && hitTest(box, place(v, [-10, 0, 66, 110]))) { s.own = v.i; s.vx = -s.vx * 1.15; s.face = -s.face; s.t = 0; v.meter = Math.min(METER, v.meter + 6); this.emit('absorb', { i: v.i, x: s.x, y: s.y }); continue; }
      if (this.hurtbox(v).some(b => hitTest(b, box)) && !(v.st === 'attack' && inside(v.mv.inv, v.mf))) { const f = this.f[s.own]; s.left--; s.wait = s.m.every; s.stop = 6; this.land(f, v, s.m, { x: (s.x + v.x) / 2, y: clamp(s.y, 20, v.y + 90), dir: sign(s.vx) || s.face, shot: s }); if (s.left <= 0) this.pop(s, true); } }
    this.shots = this.shots.filter(s => !s.dead);
  }
  pop(s, hit) { if (s.dead) return; s.dead = true; this.emit('pop', { x: s.x, y: s.y, kind: s.m.kind, hit: !!hit }); }

  // ---- hits: both sides are looked at first, then applied, so two blows on the same frame trade
  strikes() {
    const H = []; for (const f of this.f) { const box = this.hitbox(f); if (!box || f.stop > 0) continue; const m = f.mv, seg = Math.floor((f.mf - m.s - 1) / (m.every || m.a)); if (seg >= (m.hits || 1) || seg === f.seg || m.hits === undefined && f.seg >= 0) continue; const v = this.foe(f); if (v.st === 'attack' && inside(v.mv.inv, v.mf - 1)) continue; const hb = this.hurtbox(v).find(b => hitTest(b, box)); if (!hb) continue; H.push([f, v, m, seg, { x: clamp((Math.max(box[0], hb[0]) + Math.min(box[0] + box[2], hb[0] + hb[2])) / 2, v.x - 24, v.x + 24), y: (Math.max(box[1], hb[1]) + Math.min(box[1] + box[3], hb[1] + hb[3])) / 2, dir: sign(v.x - f.x) || f.face }]); }
    for (const [f, v, m, seg, at] of H) { f.seg = seg; const last = m.last && seg === m.hits - 1; this.land(f, v, last ? { ...m, ...m.last } : m, at); }
  }
  guards(f, v, m) { if (!this.grounded(v) || !(FREE.has(v.st) || v.st === 'block')) return false; const away = v.inp.x && v.inp.x === sign(v.x - f.x), low = v.inp.y < 0; if (v.st !== 'block' && !away) return false; return m.lvl === 'mid' || (m.lvl === 'low') === low; }
  land(f, v, m, at) {
    const shot = at.shot, vm = v.mv; if (this.phase === 'over' || this.judged) return;
    if (vm && !shot && v.st === 'attack' && vm.counter && inside(vm.counter, v.mf) && m.kind !== 'super') { this.emit('counter', { i: v.i, x: v.x, y: 70 }); f.stop = 26; v.stop = 10; f.contact = 1; this.begin(v, v.c.moves[vm.then]); v.contact = 0; return; }
    if (vm && v.st === 'attack' && v.armorOn > 0 && inside(vm.armor, v.mf)) { v.armorOn--; v.hp = Math.max(1, v.hp - Math.round(m.d * .6)); v.stop = f.stop = 9; if (!shot) f.contact = 1; this.emit('armor', { i: v.i, x: at.x, y: at.y }); return; }
    if (this.guards(f, v, m)) {
      const chip = m.chip ? Math.round(m.d * m.chip) : 0; v.hp = Math.max(this.training ? 1 : 0, v.hp - chip); v.low = v.inp.y < 0; this.set(v, 'block'); v.stT = m.blk; v.slide = at.dir * m.push * 1.25; v.by = shot ? 'shot' : 'body'; v.stop = m.hs - 2; if (!shot) { f.stop = m.hs - 2; f.contact = 1; f.hitOk = false; } v.meter = Math.min(METER, v.meter + 1.5); f.meter = Math.min(METER, f.meter + m.meter * .5); this.emit('block', { i: v.i, x: at.x, y: at.y, m, chip }); this.note(f, m, shot); if (v.hp <= 0) this.ko(f, v, at.dir); return;
    }
    if (!shot) { f.stop = m.hs; f.contact = 2; f.hitOk = true; } v.stop = m.hs; this.hurt(f, v, m, at, at.dir, shot); this.note(f, m, shot);
  }
  hurt(f, v, m, at, dir, shot) {
    const counter = v.st === 'attack' && v.mf < v.mv.s + v.mv.a && !m.grab, stunned = ['hit', 'launch'].includes(v.st); if (!stunned || !v.combo) { v.combo = 0; v.comboD = 0; if (v.st !== 'launch') v.jug = 0; } v.combo++; const n = v.combo, scale = Math.max(m.kind === 'super' || m.kind2 === 'super' ? .45 : .3, n < 3 ? 1 : 1 - (n - 2) * .1), easy = (shot ? shot.easy : f.easy && m.kind === 'special') ? .8 : 1;
    const d = Math.max(1, Math.round(m.d * scale * easy * (counter ? 1.2 : 1))); v.comboD += d; f.dealt += d; f.maxCombo = Math.max(f.maxCombo, n); v.hp = this.training ? Math.max(1, v.hp - d) : Math.max(0, v.hp - d); f.meter = Math.min(METER, f.meter + (m.meter || 0)); v.meter = Math.min(METER, v.meter + d * .045); if (v.st === 'dizzy') v.stun = 0; else v.stun += (m.stun || 0) * (n < 4 ? 1 : .5) * (v.dizzyN ? .55 : 1); v.stunT = 70; if (m.heal) f.hp = Math.min(this.max(f), f.hp + m.heal);
    this.emit('hit', { i: v.i, x: at.x, y: at.y, m, d, n, counter, dir, total: v.comboD, big: m.rank === 2 || m.kind !== 'normal' && m.d > 60 }); const air = !this.grounded(v) || v.st === 'launch', low = v.low && this.grounded(v); v.face = -dir; v.buf = null; v.by = shot ? 'shot' : 'body';
    if (v.hp <= 0) { this.ko(f, v, dir); return; }
    if (air || m.launch) { const again = v.jug, L = m.launch || [2.4, 5]; v.jug += m.kind === 'super' || m.kind2 === 'super' || m.hits > 1 ? .3 : 1; v.reset = air && !m.launch && !again && m.kind === 'normal'; if (v.reset) v.jug = 4; this.set(v, 'launch'); v.y = Math.max(v.y, 1); v.vx = dir * L[0]; v.vy = Math.max(2.4, L[1] - again * .9); v.slide = 0; if (!shot && Math.min(v.x - WALL, STAGE - WALL - v.x) < 4 && this.grounded(f) && !m.go) f.slide = -dir * 2.6; }
    else { v.reset = false; this.set(v, 'hit'); v.low = low; v.stT = m.hit + (counter ? 3 : 0); v.slide = dir * m.push; v.at = at.y > 58 ? 'head' : at.y < 26 ? 'leg' : 'gut'; }
  }
  note(f, m, shot) { this.measure = { i: f.i, m, shot: !!shot, a: null, v: null }; }
  ko(f, v, dir) { if (this.judged) return; this.set(v, 'launch'); v.hp = 0; v.reset = false; v.y = Math.max(v.y, 1); v.vx = dir * 3.4; v.vy = 7.6; v.slide = 0; v.stop = 14; f.stop = 14; if (this.phase === 'fight') { this.phase = 'ko'; this.pt = 0; this.down = 'ko'; } }

  // ---- clock, end of the round, frame advantage shown in training
  timers() {
    const [a, b] = this.f; for (const f of this.f) { if (f.st !== 'hit' && f.st !== 'launch') f.white += (f.hp - f.white) * .08; if (this.training && this.phase === 'fight' && this.free(f) && f.st !== 'guard') { if (++f.rest > 40) { f.hp = this.max(f); f.meter = METER; f.stun = 0; } } else f.rest = 0; }
    const q = this.measure; if (q && q.a === null | q.v === null) { const A = this.f[q.i], V = this.foe(A), ok = f => this.free(f) || f.st === 'dizzy' || f.st === 'jump' || f.st === 'pre'; if (q.a === null && (ok(A) || A.mv && A.mv !== q.m && !q.shot)) q.a = this.frame; if (q.v === null && ok(V)) q.v = this.frame; if (q.a !== null && q.v !== null) q.adv = q.v - q.a; }
    if (this.phase === 'fight' && !this.training && --this.time <= 0) { this.phase = 'ko'; this.pt = 0; this.down = 'time'; this.emit('time'); }
    if (this.phase === 'ko' && !this.judged && (this.down === 'time' || this.pt > 2)) { // read a little later: two fighters can fall together
      this.judged = true; const pa = a.hp / this.max(a), pb = b.hp / this.max(b), w = a.hp <= 0 && b.hp <= 0 || pa === pb ? -1 : pa > pb ? 0 : 1; this.roundWinner = w; if (w < 0) { this.wins[0]++; this.wins[1]++; } else { this.wins[w]++; if (this.f[w].hp >= this.max(this.f[w])) { this.f[w].perfect++; this.perfect = true; } }
      this.emit('ko', { w, how: this.down, perfect: this.perfect, x: w < 0 ? a.x : this.f[1 - w].x }); }
    if (this.phase === 'ko' && this.pt >= KO_END) { this.judged = this.perfect = false; const [x, y] = this.wins; if (x >= this.need || y >= this.need) { this.phase = 'over'; this.pt = 0; this.winner = x === y ? -1 : x > y ? 0 : 1; this.emit('over', { w: this.winner }); } else this.newRound(); }
  }
}
