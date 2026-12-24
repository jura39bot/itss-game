// Races a simple autopilot on every road and level. Usage: node tools/moto-balance.mjs [races per case]
globalThis.navigator ??= { language: 'fr' };
const { Race, VEH } = await import('../moto/js/sim.js'), { WEAPONS } = await import('../moto/js/data.js');
const N = +(process.argv[2] ?? 6); let bad = 0;
for (const level of [0, 1, 2]) for (const track of [0, 1, 2, 3, 4]) {
  const A = { place: 0, time: 0, kos: 0, cash: 0, crash: 0, falls: 0, busted: 0, wreck: 0, top4: 0, jumps: 0, steals: 0, mates: 0, rams: 0, gap: 0 };
  for (let n = 0; n < N; n++) {
    const r = new Race({ track, level, rider: 'ubuntu', bike: Math.min(3, Math.floor(track * .7)) }), me = r.me; let k = 0, lane = 3, why = '';
    while (r.phase !== 'end' && k++ < 60 * 400) {
      if (k % 40 === 0) lane = 1 + Math.random() * 5; const foe = r.nearest(me, 6), x = r.dodge(me, foe ? foe.x + (me.x < foe.x ? -1.6 : 1.6) : lane), near = foe && Math.abs(foe.s - me.s) < 1.8 && Math.abs(foe.x - me.x) < 2.4;
      r.step(1 / 60, { gas: 1, brake: 0, x: r.steerTo(me, Math.max(-6, Math.min(6, x))), arm: near && Math.random() < .06, fist: near && Math.random() < .04, nitro: Math.random() < .3 });
      if (k % 60 === 0 && me.state === 'ride') { A.gap++; A.near = (A.near || 0) + r.riders.filter(q => q !== me && Math.abs(q.s - me.s) < 12).length; }
      for (const e of r.events.splice(0)) { if (e.type === 'crash') { if (e.r === me) A.falls++; else A.crash++; } if (e.type === 'end') why = e.why; if (e.type === 'land' && e.r === me) A.jumps++; if (e.type === 'steal') A.steals++; if (e.type === 'bonus' && e.k === 'ram') A.rams++; }
      for (const q of r.riders) if (!isFinite(q.s + q.x + q.Y + q.v) || Math.abs(q.x) > 14.5) bad++;
    }
    if (r.phase !== 'end') { bad++; console.log('never ended', track, level, me.s | 0, me.state); continue; }
    const p = r.place(); A.place += p; A.time += r.t; A.kos += r.kos; A.cash += r.cash; if (why === 'finish' && p <= 4) A.top4++; if (why === 'busted') A.busted++; if (why === 'wreck') A.wreck++;
  }
  A.mates = (A.near || 0) / A.gap * N; delete A.near;
  console.log(`L${level} T${track}`, Object.entries(A).filter(([k]) => k !== 'gap').map(([k, v]) => `${k} ${(v / N).toFixed(1)}`).join('  '));
}
console.log('bad', bad); process.exit(bad ? 1 : 0);
