// The computer player. It only sees the match a few frames late, holds the same pad as everybody else (direction and
// buttons) and names its special moves directly, after paying the time their motion or their charge would take.
//   level 0 easy, 1 normal, 2 hard; the arcade ladder uses values in between
import { METER } from './data.js';
import { rng } from './sim.js';
const mix = (l, a, b, c) => l < 1 ? a + (b - a) * l : b + (c - b) * Math.min(1, l - 1), OPEN = new Set(['idle', 'walk', 'back', 'crouch', 'guard']);
export class Brain {
  constructor(level = 1, seed = 7) {
    this.r = rng(seed); this.seen = []; this.plan = { x: 0, y: 0, t: 0 }; this.cool = 0; this.judge = {}; this.queue = []; const l = level; this.level = l;
    Object.assign(this, { late: Math.round(mix(l, 26, 17, 11)), block: mix(l, .3, .62, .88), wise: mix(l, .35, .7, .95), anti: mix(l, .12, .45, .85), follow: mix(l, .2, .62, .95), punish: mix(l, .15, .55, .95), act: mix(l, .028, .055, .085), tech: mix(l, .05, .3, .6), rest: mix(l, 34, 16, 7) });
  }
  once(key, p) { return this.judge.k === key ? this.judge.v : (this.judge = { k: key, v: this.r() < p }).v; } // one decision per event, not one per frame
  step(S, i) {
    const f = S.f[i], o = S.f[1 - i], R = this.r, out = { x: 0, y: 0, b: 0 }, now = { st: o.st, x: o.x, y: o.y, vx: o.vx, vy: o.vy, mv: o.mv, mf: o.mf, id2: o.id2, shots: S.shots.filter(s => s.own !== i).map(s => ({ id: s.id, x: s.x, y: s.y, vx: s.vx, m: s.m })) };
    this.seen.push(now); if (this.seen.length > this.late + 1) this.seen.shift(); if (S.phase !== 'fight') { this.queue.length = 0; return out; } const e = this.seen[0], dir = Math.sign(o.x - f.x) || f.face, d = Math.abs(o.x - f.x), M = f.c.moves; if (this.cool > 0) this.cool--;
    const go = (key, wait = 0) => { this.cool = this.rest + wait + R() * this.rest | 0; return { ...out, cmd: key }; }, low = key => ({ ...out, y: -1, cmd: key }), specials = use => f.c.specials.map((s, k) => [s, k]).filter(([s]) => s.use === use).map(([, k]) => k), sk = (k, p) => `s${k}${'lmh'[p ?? (R() * 3 | 0)]}`;
    if (f.st === 'dizzy') return { x: S.frame % 8 < 4 ? 1 : -1, y: 0, b: S.frame % 6 < 3 ? 1 : 0 };
    if (f.st === 'thrown') return f.t === 4 && R() < this.tech ? { ...out, cmd: 'throw' } : out;

    // 1. a blow has landed: carry on with the combo, end it with a special or the super
    if (f.st === 'attack' && f.contact && f.stop <= 3 && f.mv.kind !== 'super') {
      const m = f.mv; if (this.combo?.id !== f.id2) this.combo = { id: f.id2, ok: R() < (f.contact === 2 ? this.follow : this.follow * .4) }; if (!this.combo.ok) return out; this.combo.ok = false;
      if (f.contact === 2 && f.meter >= METER && !m.grab && m.cancel !== false && R() < .35 + this.level * .3) return { ...out, cmd: 'super' };
      if (m.kind === 'normal') { const rush = [...specials('rush'), ...specials('proj'), ...specials('aa')]; if (m.rank === 0) return R() < .5 ? low('mp') : { ...out, cmd: R() < .5 ? 'mp' : 'mk' }; if (m.rank === 1 && R() < .55) return low(d < 60 ? 'hp' : 'hk'); if (m.key === 'chp' && f.contact === 2) { const a = specials('aa'); if (a.length) return { ...out, cmd: sk(a[0], 1) }; } if (f.contact === 2 && rush.length) return { ...out, cmd: sk(rush[R() * rush.length | 0], 1) }; }
      return out;
    }
    if (f.st === 'jump') { if (f.vy < 1 && !f.airUsed && Math.abs(o.x - f.x) < 78 && f.y < 74 && f.y > 26 && R() < .3 + this.level * .15) return { ...out, cmd: ['hk', 'hp', 'mk'][R() * 3 | 0] }; return out; }

    // 2. defence, from what was seen a moment ago
    const shot = e.shots.filter(s => (s.x - f.x) * s.vx <= 0 || Math.abs(s.x - f.x) < 50).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0], eta = shot ? Math.abs(shot.x - f.x) / Math.max(1, Math.abs(shot.vx)) : 99, danger = e.st === 'attack' && e.mv && (e.mv.box || e.mv.grab) && e.mf < e.mv.s + e.mv.a + 2 && d < (e.mv.box ? e.mv.box[0] + e.mv.box[2] : e.mv.grab) + 46 + (e.mv.go ? 70 : 0), hold = f.st === 'block' || danger;
    if (OPEN.has(f.st) || f.st === 'block') {
      if (danger && e.mv.grab && !e.mv.tech && this.once('g' + e.id2, this.block * .6)) return { ...out, y: 1, x: -dir };
      if (hold && this.once('b' + e.id2, this.block)) { const m = o.st === 'attack' && this.r() < this.wise ? o.mv : e.mv; if (danger && f.st !== 'block') { const c = specials('counter')[0], rf = specials('reflect')[0]; if (c !== undefined && R() < .03 + .04 * this.level && !this.cool) return go(sk(c, 1), 40); void rf; } return { x: -dir, y: (e.y > 0 || o.y > 0 || m?.lvl === 'high') && m?.lvl !== 'low' ? 0 : -1, b: 0 }; }
      if (f.st === 'block' && this.once('b' + f.stT + S.frame % 40, this.block)) return { x: -dir, y: o.y > 0 ? 0 : -1, b: 0 };
      if (shot && eta < 30) { const p = shot.m.lvl === 'high' ? 0 : -1, rf = specials('reflect')[0], pj = specials('proj')[0]; if (!this.cool && rf !== undefined && eta < 16 && this.once('r' + shot.id, this.wise * .7)) return go(sk(rf, 0)); if (eta < 25 && eta > 15 && shot.m.h < 50 && !shot.m.g && this.once('j' + shot.id, .2 + this.level * .16)) return { x: d > 90 ? dir : 0, y: 1, b: 0 }; if (!this.cool && pj !== undefined && d > 200 && S.ready(f, `s${pj}l`) && R() < .03 * this.level) return go(sk(pj)); if (eta < 14) return this.once('p' + shot.id, this.block + .08) ? { x: -dir, y: p, b: 0 } : out; }
      if (e.st === 'jump' && e.vy < 3 && Math.abs(e.x + (e.vx || 0) * 12 - f.x) < 72 && !this.cool) { if (this.once('a' + S.f[1 - i].t, 1) && R() < this.anti * .3) { const a = specials('aa'); return a.length && R() < .7 ? go(sk(a[0], R() < .5 ? 1 : 2), 20) : (this.cool = 20, low('hp')); } if (d < 80 && R() < this.block * .5) return { x: -dir, y: 0, b: 0 }; }
      // 3. the other one has just missed something: make them pay
      const over = e.st === 'attack' && e.mv && e.mf > e.mv.s + e.mv.a && o.st === 'attack', stuck = over ? e.mv.s + e.mv.a + e.mv.r - e.mf - this.late : o.st === 'dizzy' ? 40 : 0;
      if (stuck > 3 && !this.cool && this.once('u' + e.id2 + o.st, this.punish)) { if (d < 62) { const g = specials('grab')[0]; return f.meter >= METER && R() < .5 ? go('super') : g !== undefined && R() < .5 && d < 52 ? go(sk(g, 0)) : stuck > 8 ? go('hp') : go('mp'); } const ru = specials('rush')[0]; if (d < 125 && stuck > 13 && ru !== undefined) return go(sk(ru, 1)); if (d < 100 && stuck > 7) return low('hk'); return { x: dir, y: 0, b: 0 }; }
    }

    // 4. nothing urgent: space, poke, throw, jump in, or use a projectile from afar
    if (!OPEN.has(f.st)) return out; const down = ['down', 'rise'].includes(o.st), P = this.plan;
    if (!this.cool && !down && R() < this.act * (d < 90 ? 1.6 : 1)) {
      const q = R(), ps = specials('proj').filter(k => S.ready(f, `s${k}l`)), any = u => { const a = specials(u); return a.length ? a[R() * a.length | 0] : undefined; }, zone = f.c.stats[2] / 10;
      if (f.meter >= METER && this.level > .5 && d < 120 && q < .08 * this.level) return go('super');
      if (d > 170) { if (ps.length && q < .25 + zone * .55) return go(sk(ps[0]), 10); const tp = any('tp'); if (tp !== undefined && q > .85) return go(sk(tp)); const c = f.c.id === 'firewall' && q > .8 ? any('aa') : undefined; if (c !== undefined) return go(sk(c)); }
      else if (d > 98) { if (q < .2) { this.cool = 14; return { x: dir, y: 1, b: 0 }; } if (q < .2 + zone * .22 && ps.length) return go(sk(ps[0]), 12); if (q < .55) { const ru = any('rush'); if (ru !== undefined) return go(sk(ru)); } if (q < .7) return low('hk'); if (q < .8) { const tp = any('tp'); if (tp !== undefined) return go(sk(tp)); } if (q < .92) return go('hk'); }
      else if (d > 60) { const k = q < .2 ? 'mk' : q < .38 ? 'mp' : q < .48 ? 'hp' : q < .54 ? 'hk' : ''; if (k) return go(k); if (q < .74) { this.cool = this.rest * .6 | 0; return low(q < .66 ? 'mk' : 'hk'); } if (q < .8) return { x: dir, y: 1, b: 0 }; const ru = any('rush'); if (ru !== undefined && q < .9) return go(sk(ru, 0)); }
      else { const g = any('grab'); if (g !== undefined && q < .22) return go(sk(g)); if (q < .3 && !this.danger) return go('throw'); this.cool = this.rest * .6 | 0; return q < .55 ? low('lk') : q < .75 ? { ...out, cmd: 'lp' } : q < .9 ? low('mp') : { ...out, cmd: 'mk' }; }
    }
    if (--P.t <= 0) { const far = d > 150, q = R(), want = { root: .62, daemon: .62, kernel: .5, firewall: .36, stack: .36, windows: .52 }[f.id] ?? .52, w = want + (far ? .12 : 0) + (f.hp < o.hp ? .08 : 0) + (S.time < 1500 && f.hp < o.hp ? .3 : 0); P.x = d < 40 ? (q < .5 ? -1 : 0) : q < w ? 1 : q < w + .22 ? -1 : 0; P.y = !P.x && R() < .4 ? -1 : 0; P.t = 10 + R() * 26 | 0; }
    return { x: P.x * dir, y: P.y, b: 0 };
  }
}
