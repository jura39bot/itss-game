// Every weapon. R: crater, dmg: at the centre, push: speed given, n: ammunition at the start (-1 endless). kind tells how it is used.
export const ARMS = {
  bazooka: { kind: 'shot', n: -1, R: 3.5, dmg: 46, push: 17, wind: 1, v: 47, hit: 1 },
  bsod: { kind: 'shot', n: -1, R: 2.3, dmg: 24, push: 9, wind: 1.6, v: 40, hit: 1, wob: .13 }, // the only thing Windows can run
  grenade: { kind: 'shot', n: -1, R: 3.6, dmg: 46, push: 17, v: 42, fuse: 3, hop: .52 },
  fork: { kind: 'shot', n: 3, R: 2.6, dmg: 26, push: 11, v: 42, fuse: 3, hop: .45, split: 5 },
  hdd: { kind: 'shot', n: 3, R: 4.3, dmg: 58, push: 20, v: 40, hit: 1, dig: 3.4, g: 1.35 },
  tcp: { kind: 'shot', n: 2, R: 3.6, dmg: 48, push: 17, v: 34, hit: 1, home: 1, aim: 1 },
  pump: { kind: 'gun', n: -1, shots: 2, dmg: 25, push: 9, R: 1.0 },
  ping: { kind: 'burst', n: 3, dmg: 6, push: 3.2, R: .62, k: 12 },
  bat: { kind: 'melee', n: 3, dmg: 30, push: 31, len: 3 },
  pack: { kind: 'drop', n: 2, R: 6, dmg: 78, push: 26, fuse: 4.6 },
  bug: { kind: 'drop', n: 3, R: 3.4, dmg: 42, push: 17 },
  vac: { kind: 'robot', n: 2, R: 4.5, dmg: 58, push: 21 },
  drone: { kind: 'strike', n: 2, R: 2.9, dmg: 30, push: 13, k: 5, aim: 1 },
  crash: { kind: 'strike', n: 1, R: 3.6, dmg: 34, push: 15, k: 9, aim: 1 },
  drill: { kind: 'dig', n: 3, dmg: 14 },
  vpn: { kind: 'dig', n: 3, dmg: 14, side: 1 },
  rope: { kind: 'tool', n: 5 }, jet: { kind: 'tool', n: 2 }, ssh: { kind: 'spot', n: 2, aim: 1 }, rack: { kind: 'spot', n: 3, aim: 1 },
  forks: { kind: 'shot', n: -1, R: 2.3, dmg: 21, push: 10, v: 46, hit: 1, fan: 3, wind: .4 }, // the boss and his cutlery
  dinner: { kind: 'strike', n: 3, R: 2.6, dmg: 27, push: 12, k: 8, aim: 1 }, poke: { kind: 'melee', n: -1, dmg: 38, push: 27, len: 4.2 },
};
export const BAR = ['bazooka', 'grenade', 'fork', 'hdd', 'tcp', 'pump', 'ping', 'bat', 'pack', 'bug', 'vac', 'drone', 'crash', 'drill', 'vpn', 'rope', 'jet', 'ssh', 'rack'];
export const kitOf = (os, k = 1) => { const L = os === 'windows' ? ['bsod'] : os === 'sparc' ? ['forks', 'poke', 'dinner', 'grenade', 'hdd', 'pack', 'ssh', 'drill'] : BAR; return Object.fromEntries(L.map(w => [w, ARMS[w].n < 0 ? -1 : Math.max(1, Math.round(ARMS[w].n * k))])); };
