// Plays many AI matches without a browser to check pace, balance and stability.
import { Match, L, W } from '../js/sim.js'; import { ROSTER } from '../js/roster.js';
const N = +process.argv[2] || 60, R = {}; let goals = 0, shots = 0, tackles = 0, saves = 0, crashes = 0, bad = 0, golden = 0, sim = 0, maxgap = 0, booms = 0, X = {}; const w = [0, 0];
for (let n = 0; n < N; n++) {
  const ids = ROSTER.map(r => r.id).sort(() => Math.random() - .5), m = new Match({ home: ids.slice(0, 5), away: ids.slice(5, 10), humans: [false, false], difficulty: +(process.argv[3] ?? 1) }); let k = 0, gap = 0;
  while (m.phase !== 'end' && k++ < 60 * 600) { m.step(1 / 60); gap += 1 / 60; for (const e of m.events) if (['card', 'nofoul', 'ko', 'crunch', 'steal', 'pass', 'post'].includes(e.type) || (e.type === 'goal' && e.golazo) || (e.type === 'shoot' && e.far)) { const k = e.type + (e.red ? '-red' : '') + (e.part ? '-' + e.part : ''); X[k] = (X[k] || 0) + 1; }
    for (const e of m.events) if (e.type === 'goal') { maxgap = Math.max(maxgap, gap); gap = 0; } m.events.length = 0;
    for (const o of [...m.players, m.ball]) if (!isFinite(o.x + o.y + o.z) || Math.abs(o.x) > L + 2 || Math.abs(o.z) > W + .1) bad++; }
  if (m.phase !== 'end') { bad++; console.log('never ended', m.score); continue; }
  sim += k / 60; goals += m.score[0] + m.score[1]; golden += m.golden; w[m.winner]++; booms += m.booms;
  for (const p of m.all) { const r = R[p.id] ??= { win: 0, goals: 0, crash: 0, saves: 0 }; r.win += p.team === m.winner; r.goals += p.goals; r.crash += p.crashes; r.saves += p.saves; tackles += p.tackles; saves += p.saves; crashes += p.crashes; } shots += m.teams[0].shots + m.teams[1].shots;
}
const f = x => (x / N).toFixed(2); console.log({ N, goals: f(goals), shots: f(shots), tackles: f(tackles), saves: f(saves), crashes: f(crashes), booms: f(booms), golden: f(golden), home: f(w[0]), secs: f(sim), maxgap: maxgap | 0, bad }); console.log('per match', Object.fromEntries(Object.entries(X).map(([k, v]) => [k, f(v)])));
for (const [k, r] of Object.entries(R).sort((a, b) => b[1].win - a[1].win)) console.log(k.padEnd(8), 'win', f(r.win), 'goals', f(r.goals), 'crash', f(r.crash), 'saves', f(r.saves));
