// Root Fighter: every number of the game. All durations are frames at 60 per second.
// Boxes are [x, y, width, height]: x forward from the middle of the fighter, y up from the floor.
//
//  s startup    frames before the first active one        oh / ob  frame advantage on hit / on block
//  a active     frames during which the box can hit       push     slide given to the other fighter
//  r recovery   frames before the fighter is free again   lvl      'mid' | 'low' (crouch guard) | 'high' (standing guard)
//  d damage     hs hitstop                                kd       knocks down; launch [vx, vy] sends flying
export const HP = 1000, METER = 100, TIME = 99;
export const BTN = { lp: 1, mp: 2, hp: 4, lk: 8, mk: 16, hk: 32, sp: 64, su: 128, th: 256 };
export const NORMALS = ['lp', 'mp', 'hp', 'lk', 'mk', 'hk'];

const n = (s, a, r, d, hs, oh, ob, push, box, an, o) => ({ s, a, r, d, hs, oh, ob, push, box, an, lvl: 'mid', cancel: true, ...o });
const j = (s, a, d, hs, hit, blk, box, an) => ({ s, a, r: 20, d, hs, hit, blk, push: 4, box, an, lvl: 'high', air: true });
const BASE = {
  slp: n(4, 3, 8, 30, 8, 5, 2, 2.6, [10, 64, 44, 14], 'jab'),
  smp: n(6, 4, 13, 60, 10, 4, 0, 3.4, [10, 62, 54, 16], 'straight'),
  shp: n(9, 4, 20, 90, 13, 2, -4, 5, [12, 58, 64, 22], 'hook', { go: [[3, 9, 1.4]] }),
  slk: n(5, 3, 10, 32, 8, 3, 0, 3.4, [10, 30, 52, 16], 'kick'),
  smk: n(8, 4, 15, 64, 10, 3, -2, 4.4, [12, 46, 64, 18], 'kick'),
  shk: n(11, 5, 22, 100, 13, 1, -6, 6, [12, 62, 70, 24], 'high', { cancel: false }),
  clp: n(4, 3, 8, 28, 8, 4, 1, 3.2, [10, 36, 44, 12], 'cjab'),
  cmp: n(6, 4, 14, 56, 10, 4, 0, 4, [10, 34, 52, 14], 'cjab'),
  chp: n(8, 6, 25, 88, 13, 0, -10, 3.4, [6, 40, 42, 72], 'upper', { go: [[2, 8, 2.4]], launch: [1.6, 8.4] }),
  clk: n(4, 3, 10, 26, 8, 3, 0, 3.2, [10, 0, 48, 12], 'low', { lvl: 'low' }),
  cmk: n(7, 4, 16, 54, 10, 2, -3, 4.2, [10, 0, 62, 13], 'low', { lvl: 'low' }),
  chk: n(9, 4, 25, 84, 12, 0, -11, 5, [10, 0, 70, 15], 'sweep', { lvl: 'low', kd: true, launch: [2.2, 4], cancel: false }),
  jlp: j(4, 16, 36, 8, 14, 10, [4, 26, 36, 22], 'air'), jmp: j(6, 9, 62, 10, 18, 13, [6, 26, 44, 26], 'air'), jhp: j(7, 8, 86, 12, 21, 16, [6, 10, 46, 38], 'airslam'),
  jlk: j(4, 16, 36, 8, 14, 10, [-4, 8, 42, 20], 'airk'), jmk: j(6, 10, 60, 10, 18, 13, [-22, 2, 58, 22], 'airk'), jhk: j(8, 8, 90, 12, 21, 16, [6, 10, 58, 26], 'airk'),
};

const at = (p, ...v) => v[Math.min(p, v.length - 1)]; // value for the light, medium or heavy version
// a special: motion m ('qcf' ↓↘→, 'qcb' ↓↙←, 'dp' →↓↘, 'cbf' hold ← then →, 'cdu' hold ↓ then ↑), family b ('P' or 'K'), use = what the computer keeps it for
const sp = (name, m, b, use, make) => ({ name, m, b, use, make });
const S = (s, a, r, d, o) => ({ s, a, r, d, hs: 12, oh: 0, ob: -8, push: 5, lvl: 'mid', chip: .14, an: 'straight', ...o });

export const FIGHTERS = [
  {
    id: 'root', name: 'Root', color: '#ffc93c', color2: '#8f1d3f', hp: 1070, walk: 2.05, back: 1.6, jump: [2.7, 9.9], dash: 5.2, w: 19, pow: 1.08, reach: 1.08, slow: 1, stage: 'server',
    title: { fr: 'Le super-utilisateur', en: 'The superuser' }, stats: [9, 3, 6, 9],
    bio: { fr: 'uid 0, ego 100. Il ne demande jamais la permission : il la donne. Lent, mais chaque coup est irréversible.', en: 'uid 0, ego 100. Never asks for permission, grants it. Slow, but every hit is irreversible.' },
    normals: { fr: ['whoami', 'passwd', 'mount /poing', 'touch', 'chown', 'halt'], en: ['whoami', 'passwd', 'mount /fist', 'touch', 'chown', 'halt'] },
    win: { fr: ['Permission accordée... de dormir.', 'Tu n’es pas dans le fichier sudoers. Cet incident sera signalé.'], en: ['Permission granted... to sleep.', 'You are not in the sudoers file. This incident will be reported.'] },
    specials: [
      sp('sudo', 'qcf', 'P', 'rush', p => S(at(p, 13, 16, 20), 5, 21, at(p, 100, 120, 142), { an: 'hook', box: [8, 50, 60, 34], go: [[5, at(p, 13, 16, 20), at(p, 4.2, 5, 6)]], armor: [4, at(p, 13, 16, 20)], kd: true, launch: [4, 5.5], ob: -7, fx: 'gold' })),
      sp('chmod 777', 'qcb', 'P', 'aa', p => S(at(p, 8, 10, 12), 15, 22, at(p, 38, 44, 50), { an: 'slam', box: [2, 34, 58, 78], hits: 3, every: 5, launch: [1.6, 7], hs: 9, go: [[3, 20, at(p, 1, 1.8, 2.6)]], ob: -9, text: '7', fx: 'gold' })),
      sp('rm -rf', 'qcb', 'K', 'grab', p => ({ s: 6, a: 3, r: 32, d: at(p, 165, 185, 210), hs: 0, grab: at(p, 60, 54, 48), an: 'grab', kd: true, launch: [3.4, 7.5], text: 'rm', fx: 'gold' })),
    ],
    super: { name: '# rm -rf /', make: () => S(9, 40, 34, 48, { an: 'rush', box: [4, 10, 72, 96], hits: 8, every: 5, hs: 6, go: [[6, 34, 4.4]], armor: [0, 20], inv: [0, 9, 'all'], launch: [2, 5.5], last: { launch: [5, 9], d: 90, hs: 20 }, ob: -18, fx: 'gold', text: 'rm' }) },
  },
  {
    id: 'kernel', name: 'Kernel', color: '#4f8a4b', color2: '#e8d9a0', hp: 1080, walk: 2.5, back: 2.1, jump: [2.9, 10], dash: 5.6, w: 17, pow: 1.08, reach: 1.03, slow: 0, stage: 'data',
    title: { fr: 'Le colonel du noyau', en: 'The colonel of the core' }, stats: [7, 5, 5, 7],
    bio: { fr: 'Trente ans d’uptime, moustache comprise. Il attend ton erreur et répond par une trace complète.', en: 'Thirty years of uptime, moustache included. Waits for your mistake and answers with a full trace.' },
    normals: { fr: ['Interruption', 'Module', 'make -j8', 'Signal', 'Ordonnanceur', 'Oops'], en: ['Interrupt', 'Module', 'make -j8', 'Signal', 'Scheduler', 'Oops'] },
    win: { fr: ['Fin de l’espace utilisateur.', 'Recompile-toi, soldat.'], en: ['End of user space.', 'Recompile yourself, soldier.'] },
    specials: [
      sp({ fr: 'Oups', en: 'Oops' }, 'qcf', 'P', 'proj', p => S(13, 2, 27, 0, { an: 'cast', proj: [{ f: 13, x: 30, y: 26, vx: at(p, 2.6, 3.6, 4.7), w: 30, h: 44, d: at(p, 62, 68, 74), life: at(p, 46, 38, 32), kind: 'wave' }], text: 'oops' })),
      sp({ fr: 'Segfault uppercut', en: 'Segfault uppercut' }, 'dp', 'P', 'aa', p => S(4, at(p, 9, 11, 13), 20, at(p, 104, 122, 138), { an: 'upper', box: [2, 40, 40, 74], up: [4, at(p, 6.6, 8, 9.4), at(p, 1, 1.4, 1.9)], inv: [0, at(p, 5, 6, 8), 'all'], lr: 17, kd: true, launch: [2.4, 8.4], ob: -24, text: '0x0' })),
      sp('Kernel panic', 'qcb', 'P', 'counter', p => ({ s: 3, a: at(p, 16, 22, 28), r: 18, d: 0, hs: 0, an: 'counter', counter: [3, 3 + at(p, 16, 22, 28)], then: 'panic' })),
    ],
    extra: { panic: () => S(6, 5, 22, 150, { an: 'slam', box: [-6, 10, 82, 90], inv: [0, 14, 'all'], kd: true, launch: [3.4, 8.8], hs: 16, text: 'PANIC' }) },
    super: { name: { fr: 'Panique noyau', en: 'Kernel panic: not syncing' }, make: () => S(7, 36, 36, 52, { an: 'quake', box: [-86, 0, 172, 78], hits: 6, every: 6, hs: 8, inv: [0, 12, 'all'], launch: [.4, 6], last: { launch: [4, 9.6], d: 90, hs: 20 }, ob: -20, text: 'PANIC', fx: 'zap' }) },
  },
  {
    id: 'daemon', name: 'Daemon', color: '#8a4bd8', color2: '#ff5a6e', hp: 980, walk: 3.35, back: 2.8, jump: [3.7, 10.2], dash: 7.4, w: 14, pow: 1, reach: 1, slow: 0, stage: 'data', night: true, size: .9,
    title: { fr: 'Le processus de l’ombre', en: 'The background process' }, stats: [4, 10, 4, 4],
    bio: { fr: 'Détaché du terminal depuis 1984. Personne ne l’a lancé, personne ne sait l’arrêter.', en: 'Detached from its terminal since 1984. Nobody started it, nobody knows how to stop it.' },
    normals: { fr: ['nice', 'cron', 'at 23:59', 'ping', 'traceroute', 'reboot'], en: ['nice', 'cron', 'at 23:59', 'ping', 'traceroute', 'reboot'] },
    win: { fr: ['Je n’étais même pas au premier plan.', 'PID terminé.'], en: ['I was not even in the foreground.', 'PID terminated.'] },
    specials: [
      sp('fork()', 'qcf', 'P', 'proj', p => S(11, 2, 25, 0, { an: 'cast', proj: [{ f: 11, x: 24, y: 56, vx: at(p, 3.4, 4.2, 5), vy: 0, w: 20, h: 16, d: 42, life: 80, kind: 'fork' }, { f: 11, x: 24, y: 56, vx: at(p, 3.1, 3.8, 4.5), vy: 3, g: .14, w: 20, h: 16, d: 42, life: 90, kind: 'fork' }] })),
      sp('kill -9', 'dp', 'P', 'aa', p => S(3, at(p, 12, 12, 16), 18, at(p, 34, 40, 38), { an: 'spin', box: [-8, 24, 46, 74], hits: at(p, 3, 3, 4), every: 4, up: [4, at(p, 6, 7.4, 8.6), at(p, 1.6, 2.2, 2.8)], inv: [0, at(p, 5, 5, 7), 'all'], lr: 15, hs: 7, launch: [1.8, 6.2], ob: -24, text: '-9', fx: 'zap' })),
      sp('nohup', 'qcb', 'K', 'tp', p => ({ s: 16, a: 1, r: at(p, 11, 13, 15), d: 0, hs: 0, an: 'vanish', inv: [3, 17, 'all'], tp: { f: 14, to: at(p, 'front', 'behind', 'air') } })),
    ],
    super: { name: ':(){ :|:& };:', make: () => S(6, 50, 26, 34, { an: 'rush', box: [0, 6, 66, 92], hits: 10, every: 5, hs: 5, go: [[4, 40, 6]], inv: [0, 10, 'all'], launch: [1.8, 5], last: { launch: [4.4, 9], d: 80, hs: 18 }, ob: -16, clones: 3, text: ':|:&', fx: 'zap' }) },
  },
  {
    id: 'firewall', name: 'Firewall', color: '#c9502e', color2: '#ffb02e', hp: 1080, walk: 1.95, back: 1.9, jump: [2.5, 9.7], dash: 4.8, w: 21, pow: 1.03, reach: 1.12, slow: 1, stage: 'server', night: true,
    title: { fr: 'Port fermé, porte fermée', en: 'Port closed, door closed' }, stats: [7, 2, 9, 9],
    bio: { fr: 'Un mur de briques avec une politique : tout refuser. Même les compliments.', en: 'A brick wall with one policy: deny all. Compliments included.' },
    normals: { fr: ['SYN', 'ACK', 'RST', 'Port 22', 'Port 80', 'Port 443'], en: ['SYN', 'ACK', 'RST', 'Port 22', 'Port 80', 'Port 443'] },
    win: { fr: ['Connexion refusée.', 'Règle 1 : personne ne passe. Il n’y a pas de règle 2.'], en: ['Connection refused.', 'Rule 1: nobody gets in. There is no rule 2.'] },
    specials: [
      sp('iptables', 'cbf', 'P', 'proj', p => S(14, 2, 25, 0, { an: 'cast', limit: 1, proj: [{ f: 14, x: at(p, 48, 84, 124), y: 0, vx: .25, w: 28, h: 84, d: 72, life: 60, kind: 'pillar', push: 7 }] })),
      sp('REJECT', 'qcb', 'P', 'reflect', p => S(6, 14, 17, at(p, 70, 80, 90), { an: 'shield', box: [6, 8, 42, 92], reflect: [2, 20], push: 10, kd: p > 0, launch: p > 0 ? [5.5, 5] : 0, ob: -4, text: '403', fx: 'fire' })),
      sp('DROP', 'cdu', 'K', 'aa', p => S(12, 2, 26, 0, { an: 'raise', limit: 1, proj: [0, 1, 2].map(i => ({ f: 10 + i * 5, x: at(p, 46, 92, 144) + (i - 1) * 24, y: 190, vx: 0, vy: -4, g: .3, w: 26, h: 18, d: 40, life: 70, kind: 'brick', lvl: 'high', launch: i === 2 ? [1.6, 4.6] : 0 })) })),
    ],
    super: { name: { fr: 'Zone démilitarisée', en: 'Demilitarized zone' }, make: () => S(8, 4, 44, 0, { an: 'raise', inv: [0, 14, 'all'], proj: [0, 1, 2, 3, 4].map(i => ({ f: 8 + i * 7, x: 40 + i * 46, y: 0, vx: .4, w: 36, h: 120, d: 58, hits: 2, every: 10, life: 44, kind: 'pillar', launch: [1, 6.4], chip: .2 })) }) },
  },
  {
    id: 'balancer', name: 'Load Balancer', short: 'Balancer', color: '#1fb6a6', color2: '#ff8a3d', hp: 980, walk: 2.6, back: 2.3, jump: [3.1, 10], dash: 6, w: 16, pow: .98, reach: 1.02, slow: 0, stage: 'noc',
    title: { fr: 'Une claque pour chacun', en: 'A slap for everyone' }, stats: [6, 6, 8, 6],
    bio: { fr: 'Répartit équitablement les coups entre ta joue gauche et ta joue droite. Haute disponibilité garantie.', en: 'Splits the blows fairly between your left and right cheeks. High availability guaranteed.' },
    normals: { fr: ['Nœud A', 'Nœud B', 'Poids 100', 'Sticky', 'Failover', 'Timeout'], en: ['Node A', 'Node B', 'Weight 100', 'Sticky', 'Failover', 'Timeout'] },
    win: { fr: ['503 : adversaire indisponible.', 'Charge redirigée vers l’infirmerie.'], en: ['503: opponent unavailable.', 'Load redirected to the sick bay.'] },
    specials: [
      sp('Round robin', 'qcf', 'P', 'proj', p => S(12, 2, 27, 0, { an: 'cast', robin: true, limit: 1, proj: [{ f: 12, x: 28, y: 54, vx: at(p, 3.8, 4.6, 5.4), w: 24, h: 20, d: 66, life: 130, kind: 'packet' }] })),
      sp({ fr: 'Montée en charge', en: 'Scale up' }, 'dp', 'P', 'aa', p => S(5, at(p, 8, 10, 12), 20, at(p, 96, 112, 128), { an: 'spin', box: [-12, 36, 54, 70], up: [5, at(p, 6.4, 7.8, 9.2), at(p, .8, 1.2, 1.6)], inv: [0, at(p, 6, 6, 7), 'all'], lr: 17, kd: true, launch: [2.2, 8], ob: -24, text: '+1' })),
      sp('Health check', 'qcb', 'K', 'rush', p => S(at(p, 12, 14, 17), 4, 19, at(p, 72, 84, 96), { an: 'kick', box: [8, 34, 64, 26], go: [[5, at(p, 12, 14, 17), at(p, 3.6, 4.6, 5.6)]], heal: at(p, 25, 32, 40), oh: 2, ob: -5, text: '200 OK' })),
    ],
    super: { name: { fr: 'Bascule', en: 'Failover' }, make: () => S(10, 40, 26, 44, { an: 'spin', box: [-50, 6, 116, 96], hits: 8, every: 5, hs: 6, swap: 8, inv: [0, 14, 'all'], launch: [.3, 5.4], last: { launch: [4, 9], d: 86, hs: 18 }, ob: -16, clones: 1, text: '302' }) },
  },
  {
    id: 'sysadmin', name: 'Sysadmin', color: '#3a7bd5', color2: '#e9e4d8', hp: 1000, walk: 2.65, back: 2.25, jump: [3.1, 10.1], dash: 6.1, w: 16, pow: 1, reach: 1, slow: 0, stage: 'server',
    title: { fr: 'D’astreinte depuis 2009', en: 'On call since 2009' }, stats: [7, 7, 7, 7],
    bio: { fr: 'Une clé de 12, un café froid et zéro vacance. As-tu essayé de l’éteindre et de le rallumer ?', en: 'A 12 mm wrench, cold coffee and no holidays. Have you tried turning it off and on again?' },
    normals: { fr: ['F5', 'Ctrl-C', 'Clé de 12', 'Câble RJ45', 'Tiroir de baie', 'Débranchage'], en: ['F5', 'Ctrl-C', '12 mm wrench', 'RJ45 cable', 'Rack drawer', 'Unplug'] },
    win: { fr: ['Ticket résolu. Bon week-end.', 'Ça marchait très bien sur ma machine.'], en: ['Ticket closed. Have a nice weekend.', 'It worked fine on my machine.'] },
    specials: [
      sp({ fr: 'Ticket urgent', en: 'Urgent ticket' }, 'qcf', 'P', 'proj', p => S(12, 2, 28, 0, { an: 'cast', limit: 1, proj: [{ f: 12, x: 30, y: 54, vx: at(p, 3.6, 4.5, 5.4), w: 24, h: 20, d: at(p, 66, 70, 74), life: 140, kind: 'ticket' }] })),
      sp({ fr: 'Clé de 12', en: '12 mm wrench' }, 'dp', 'P', 'aa', p => S(4, at(p, 9, 11, 13), 20, at(p, 100, 118, 136), { an: 'upper', box: [2, 40, 42, 74], up: [4, at(p, 6.6, 8, 9.4), at(p, 1, 1.4, 1.9)], inv: [0, at(p, 5, 6, 8), 'all'], lr: 17, kd: true, launch: [2.4, 8.4], ob: -24, text: '12' })),
      sp({ fr: 'Café', en: 'Coffee' }, 'qcb', 'P', 'rush', p => S(at(p, 10, 12, 15), 7, 17, at(p, 74, 86, 98), { an: 'straight', box: [12, 44, at(p, 56, 66, 78), 34], go: [[3, 10, at(p, 1, 2, 3)]], oh: 4, ob: -3, fx: 'coffee' })),
    ],
    super: { name: { fr: 'Journée de garde', en: 'On-call day' }, make: () => S(6, 45, 28, 38, { an: 'rush', box: [4, 14, 70, 84], hits: 9, every: 5, hs: 6, go: [[4, 38, 4.8]], inv: [0, 11, 'all'], launch: [1.8, 5], last: { launch: [4.4, 9.4], d: 94, hs: 20 }, ob: -18, text: 'BIP', fx: 'coffee' }) },
  },
  {
    id: 'stack', name: 'Stack Overflow', short: 'Stack', color: '#f48024', color2: '#fff1dc', hp: 920, walk: 2.4, back: 2.35, jump: [2.9, 10], dash: 5.6, w: 16, pow: .9, reach: 1, slow: 0, stage: 'noc', night: true,
    title: { fr: 'Marqué comme doublon', en: 'Marked as duplicate' }, stats: [5, 5, 10, 5],
    bio: { fr: 'Une pile de réponses de 2011 qui tient debout par miracle. Il a déjà vu ton coup, et il l’a fermé.', en: 'A pile of answers from 2011, standing by sheer luck. It has seen your move before, and closed it.' },
    normals: { fr: ['+1', 'Réponse', 'Accepté', '-1', 'Commentaire', 'Hors sujet'], en: ['+1', 'Answer', 'Accepted', '-1', 'Comment', 'Off topic'] },
    win: { fr: ['Cette question a déjà une réponse : moi.', 'Fermé, faute de détails.'], en: ['This question already has an answer: me.', 'Closed: needs more detail.'] },
    specials: [
      sp({ fr: 'Copier-coller', en: 'Copy-paste' }, 'qcf', 'P', 'proj', p => S(14, 2, 38, 0, { an: 'cast', limit: 1, proj: [0, 1].map(i => ({ f: 12 + i * 12, x: 28, y: i ? 28 : 58, vx: at(p, 3.4, 4.3, 5.2), w: 24, h: 18, d: 31, life: 130, kind: 'code' })) })),
      sp({ fr: 'Question fermée', en: 'Question closed' }, 'dp', 'P', 'aa', p => S(at(p, 5, 6, 7), 6, 27, at(p, 92, 108, 124), { an: 'slam', box: [-4, 48, at(p, 50, 58, 66), 74], inv: [0, 9, 'all'], kd: true, launch: [2.6, 6.4], ob: -16, text: { fr: 'FERMÉ', en: 'CLOSED' } })),
      sp('Stack trace', 'qcb', 'K', 'rush', p => S(at(p, 11, 13, 15), 14, 20, at(p, 74, 84, 94), { an: 'slide', box: [4, 0, 56, 22], lvl: 'low', go: [[6, at(p, 24, 28, 32), at(p, 4.4, 5, 5.6)]], kd: true, launch: [2.2, 4.4], ob: -13, low: true, text: 'at line 1' })),
    ],
    super: { name: { fr: 'Doublon', en: 'Duplicate' }, copy: true, make: () => S(8, 4, 52, 0, { an: 'raise', inv: [0, 14, 'all'], proj: [0, 1, 2, 3, 4, 5, 6].map(i => ({ f: 8 + i * 6, x: 30, y: [58, 28, 76][i % 3], vx: 6.4, w: 28, h: 22, d: 46, life: 110, kind: 'code', launch: i === 6 ? [4, 8] : 0, chip: .2 })) }) },
  },
  {
    id: 'windows', name: 'Windows', color: '#1f7fe0', color2: '#e8eef6', hp: 1000, walk: 2.15, back: 1.8, jump: [2.8, 9.8], dash: 5.2, w: 19, pow: 1.02, reach: 1.05, slow: 1, stage: 'noc', blue: true, boss: true,
    title: { fr: 'Le mauvais de service', en: 'The usual villain' }, stats: [8, 3, 7, 6],
    bio: { fr: 'Redémarrage requis tous les quatre coups spéciaux. Ne cliquez sur rien, il réfléchit.', en: 'Restart required after every four specials. Do not click anything, it is thinking.' },
    normals: { fr: ['Clic', 'Double-clic', 'Clic droit', 'Assistant', 'Pilote', 'Défragmentation'], en: ['Click', 'Double click', 'Right click', 'Wizard', 'Driver', 'Defragment'] },
    win: { fr: ['Votre défaite est importante pour nous. Voulez-vous envoyer un rapport ?', 'Vous avez perdu. [OK] [OK]'], en: ['Your defeat matters to us. Send a report?', 'You lost. [OK] [OK]'] },
    specials: [
      sp('BSOD', 'cbf', 'P', 'proj', p => S(15, 2, 27, 0, { an: 'cast', limit: 1, proj: [{ f: 15, x: 34, y: 34, vx: at(p, 2.6, 3.4, 4.4), w: 38, h: 40, d: at(p, 78, 82, 88), life: 170, kind: 'bsod' }] })),
      sp({ fr: 'Ctrl-Alt-Suppr', en: 'Ctrl-Alt-Del' }, 'cbf', 'K', 'rush', p => S(at(p, 10, 12, 14), 27, 22, at(p, 36, 42, 48), { an: 'rush', box: [8, 30, 56, 50], hits: 3, every: 9, hs: 8, go: [[4, 36, at(p, 2.6, 3.3, 4)]], last: { kd: true, launch: [4, 6.5] }, oh: 8, ob: -12, text: ['Ctrl', 'Alt', { fr: 'Suppr', en: 'Del' }] })),
      sp({ fr: 'Mise à jour forcée', en: 'Forced update' }, 'qcb', 'P', 'grab', p => ({ s: 7, a: 3, r: 34, d: at(p, 150, 168, 188), hs: 0, grab: at(p, 58, 52, 47), an: 'grab', kd: true, launch: [3.2, 7], text: '99 %', fx: 'zap' })),
    ],
    super: { name: { fr: 'Écran bleu', en: 'Blue screen' }, make: () => S(14, 30, 40, 62, { an: 'raise', box: [-600, 0, 1200, 240], hits: 5, every: 6, hs: 7, inv: [0, 16, 'all'], launch: [.6, 5.6], last: { launch: [4, 8.6], d: 80, hs: 18 }, chip: .22, ob: -22, screen: true, text: ':(', fx: 'zap' }) },
  },
];

// turns the tables above into ready moves: slp, smp ... jhk, s0l s0m s0h (special 0, light medium heavy), super
for (const f of FIGHTERS) {
  f.moves = {}; f.short ??= f.name;
  for (const k in BASE) {
    const m = { ...BASE[k], ...f.over?.[k], key: k, kind: 'normal', rank: 'lmh'.indexOf(k[1]), name: f.normals };
    m.box = [m.box[0], m.box[1], Math.round(m.box[2] * f.reach), m.box[3]]; m.d = Math.round(m.d * f.pow); if (f.slow && m.rank) { m.s += f.slow; m.r += f.slow; }
    m.meter = [2, 4, 6][m.rank]; m.stun = [5, 9, 14][m.rank]; m.ni = NORMALS.indexOf(k.slice(1)); f.moves[k] = m;
  }
  f.specials.forEach((s, i) => ['l', 'm', 'h'].forEach((q, p) => { f.moves[`s${i}${q}`] = { ...s.make(p), key: `s${i}${q}`, kind: 'special', sp: i, use: s.use, name: s.name, meter: 7, stun: 16, p }; }));
  for (const k in f.extra) f.moves[k] = { ...f.extra[k](), key: k, kind: 'special', sp: 2, name: f.specials[2].name, meter: 8, stun: 24, p: 1 };
  f.moves.super = { ...f.super.make(), key: 'super', kind: 'super', name: f.super.name, copy: f.super.copy, meter: 0, stun: 0, p: 2 };
  f.moves.throw = { s: 4, a: 2, r: 22, d: Math.round(110 * f.pow), hs: 0, grab: 42 + f.w * .4, an: 'grab', kd: true, launch: [3.6, 6], key: 'throw', kind: 'throw', meter: 8, stun: 10, name: { fr: 'Projection', en: 'Throw' }, tech: true };
  for (const k in f.moves) { // stun given to the victim, from the advantage written in the table
    const m = f.moves[k]; if (m.air || m.grab || m.counter) continue; m.hits ??= 1; m.every ??= m.a;
    const left = (m.up ? 26 : m.a - 1 - (m.hits - 1) * m.every + m.r); m.hit = Math.max(8, m.hits > 1 ? 20 : 0, left + (m.oh ?? 0)); m.blk = Math.max(6, m.hits > 1 ? 14 : 0, left + (m.ob ?? 0)); if (m.up) { m.blk = 16; m.hit = 24; }
    for (const p of m.proj || []) { p.hits ??= 1; p.every ??= 12; Object.assign(p, { hs: 9, hit: 24, blk: 17, push: p.push ?? 4.6, lvl: p.lvl || 'mid', chip: p.chip ?? .14, stun: m.kind === 'super' ? 0 : 11, meter: m.kind === 'super' ? 0 : 5, d: Math.round(p.d * (m.kind === 'super' ? 1 : f.pow)), kind2: m.kind, isProj: true, name: m.name, key: m.key }); }
  }
}
export const byId = id => FIGHTERS.find(f => f.id === id);
export const total = m => m.s + m.a + m.r;
