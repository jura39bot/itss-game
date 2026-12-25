// Riders, bikes, weapons, tracks and texts of Penguin Rash.
import { extend } from '../../js/i18n.js';

export const AXES = ['top', 'accel', 'grip', 'punch', 'tough', 'chaos'];
const st = (...v) => Object.fromEntries(AXES.map((a, i) => [a, v[i]]));
export const STATS = {
  ubuntu: st(7, 7, 8, 6, 7, 5), debian: st(6, 5, 8, 7, 10, 2), solaris: st(8, 6, 7, 7, 7, 4), aix: st(6, 5, 5, 10, 9, 3), hpux: st(7, 3, 5, 9, 9, 5),
  suse: st(8, 8, 9, 5, 6, 5), redhat: st(7, 7, 7, 8, 8, 3), arch: st(10, 9, 7, 5, 3, 8), freebsd: st(7, 7, 7, 9, 7, 7), windows: st(3, 3, 2, 3, 2, 10), sparc: st(8, 7, 7, 8, 7, 9),
};
export const BIO = {
  fr: { ubuntu: 'Roule cool, partage son essence, cogne quand même.', debian: 'Ne tombe jamais. Arrive quand il est prêt.', solaris: 'Lunettes noires, moteur des années 90, toujours là.', aix: 'Un poing, une facture.', hpux: 'Met trois jours à démarrer. Personne ne le double ensuite.', suse: 'Se faufile partout, même entre deux camions.', redhat: 'Chapeau vissé, coups certifiés.', arch: 'A compilé son moteur lui-même. Il en parle au feu rouge.', freebsd: 'Un vrai petit diable, surtout avec une barre à mine.', windows: 'Cale au démarrage, tombe tout seul, accuse le pilote.', sparc: 'Deux fourchettes devant les yeux : il ne voit rien, il double quand même.' },
  en: { ubuntu: 'Rides easy, shares his fuel, still hits you.', debian: 'Never falls. Arrives when ready.', solaris: 'Dark shades, a 90s engine, still around.', aix: 'One punch, one invoice.', hpux: 'Takes three days to start. Nobody overtakes after that.', suse: 'Slips through anything, even between two trucks.', redhat: 'Hat on tight, certified blows.', arch: 'Compiled the engine from source. Tells you at red lights.', freebsd: 'A real little devil, above all with a crowbar.', windows: 'Stalls at the start, falls off alone, blames the driver.', sparc: 'Two forks over his eyes: sees nothing, overtakes anyway.' },
};
export const BIKES = [
  { id: 'floppy', name: 'Floppy 125', price: 0, top: 50, accel: 13, grip: 1, tough: 1, color: '#8b9aa3' },
  { id: 'ssd', name: 'SSD 600', price: 1500, top: 56, accel: 16, grip: 1.08, tough: 1.1, color: '#38c6ff' },
  { id: 'xeon', name: 'Xeon 900', price: 4000, top: 62, accel: 18, grip: 1.12, tough: 1.35, color: '#a66bff' },
  { id: 'quantum', name: 'Quantum 1300', price: 9000, top: 70, accel: 22, grip: 1.25, tough: 1.5, color: '#ffd23f' },
];
// range is lateral reach in metres, wind is the time before the blow lands
export const WEAPONS = {
  fist: { dmg: 9, range: 2.3, wind: .1, cd: .4, push: 13 }, kick: { dmg: 6, range: 2.7, wind: .14, cd: .7, push: 25 },
  bat: { dmg: 20, range: 2.7, wind: .2, cd: .7, push: 13, uses: 12 }, bar: { dmg: 30, range: 2.6, wind: .3, cd: 1.05, push: 15, uses: 9 },
  cable: { dmg: 14, range: 3.7, wind: .17, cd: .6, push: 5, uses: 14 }, keyboard: { dmg: 24, range: 2.4, wind: .18, cd: .65, push: 9, uses: 4 }, baton: { dmg: 12, range: 2.6, wind: .2, cd: .9, push: 6, uses: 99 },
};
export const ARMS = ['bat', 'bar', 'cable', 'keyboard'];
export const TRACKS = [
  { id: 'coast', len: 2600, seed: 3, curve: .8, hill: .6, sky: ['#2f9bea', '#bfeaff'], ground: '#e8cf8d', grass: '#7cc25a', fog: '#c4ebf7', sun: '#fff3d0', props: ['palm', 'palm', 'rock', 'hut'], sea: true },
  { id: 'forest', len: 3000, seed: 11, curve: 1, hill: 1.2, sky: ['#3f86c9', '#dcefe9'], ground: '#4f9a46', grass: '#5fae4d', fog: '#cfe6dc', sun: '#fff6dd', props: ['pine', 'pine', 'pine', 'rock'] },
  { id: 'desert', len: 3300, seed: 23, curve: .9, hill: .9, sky: ['#d9603b', '#ffd08a'], ground: '#d98f52', grass: '#c97a43', fog: '#ffc58a', sun: '#ffc27a', props: ['cactus', 'cactus', 'mesa', 'rock'] },
  { id: 'snow', len: 3500, seed: 37, curve: 1.1, hill: 1.3, sky: ['#6fa9d8', '#f2f8ff'], ground: '#eef5fb', grass: '#dbe8f2', fog: '#e8f2fa', sun: '#ffffff', props: ['snowpine', 'snowpine', 'rock', 'igloo'] },
  { id: 'city', len: 3900, seed: 53, curve: 1.05, hill: .7, sky: ['#141a3c', '#c2527f'], ground: '#2b3350', grass: '#38426a', fog: '#5a3f6c', sun: '#ffb3c8', props: ['tower', 'tower', 'lamp', 'tower'], night: true },
];
export const PRIZES = [1000, 650, 420, 250];

extend({
  fr: {
    m_tag: 'Onze pingouins, une route, aucune assurance.', m_ride: 'Rouler', m_foot: 'Jeu de foot', m_garage: 'Garage', m_pilot: 'Pilote', m_track: 'Route', m_go: 'Démarrer', m_buy: 'Acheter', m_cash: 'Argent', m_locked: 'Finis dans les 4 premiers de la route précédente', m_lockedS: 'Fermée',
    top: 'Vitesse', accel: 'Accélération', grip: 'Tenue', punch: 'Cogne', tough: 'Solidité', chaos: 'Chaos',
    coast: 'Côte Fibre', forest: 'Col du Cloud', desert: 'Désert Legacy', snow: 'Allée Froide', city: 'Data City',
    fist: 'Poing', kick: 'Pied', bat: 'Batte de baseball', bar: 'Barre à mine', cable: 'Câble réseau', keyboard: 'Clavier mécanique', baton: 'Matraque', noarm: 'Pas d\'arme',
    kFist: 'Poing', kKick: 'Pied', kArm: 'Arme', kNitro: 'Nitro', kSwapArm: 'Changer d\'arme', kInsult: 'Insulte', kWheel: 'Wheeling', ram: 'Dans le décor !', wheel: 'Wheeling', kGas: 'Gaz, frein, direction',
    mtip1: 'Mets-toi à côté d\'un adversaire et frappe. Le coup part tout seul du bon côté.', mtip2: 'Un coup de poing au moment où il frappe lui vole son arme.', mtip3: 'Poing et pied poussent l\'autre sur le côté : vise une voiture ou un obstacle du bas-côté, ça paie. Le wheeling rapporte aussi, mais tu tournes mal et un coup te déporte plus.',
    pilotHp: 'Pilote', bikeHp: 'Moto', nitro: 'Nitro', wrong: 'Hors piste !', runback: 'Cours vers ta moto !', cops: 'La police arrive !', steal: 'VOLÉ !', near: 'Frôlé', jump: 'Saut', golive: 'GO !',
    busted: 'Arrêté !', bustedS: 'La police garde {a} $.', wreck: 'Moto détruite', wreckS: 'Réparation : {a} $.', finish: 'Arrivée', place: 'Place', qualified: 'Qualifié, route suivante ouverte !', notq: 'Il faut finir dans les 4 premiers.', kos: 'Pilotes éjectés', earned: 'Gagné', time: 'Temps', again: 'Recommencer', next: 'Route suivante', champion: 'Champion du réseau !', champS: 'Tu as terminé les cinq routes.',
    m_touch: 'La moto accélère toute seule. Glisse le pouce gauche sur ◀ ▶ pour tourner, frappe avec le pouce droit.', m_pad: 'Manette : RT gaz, LT frein, X poing, A pied, B arme, Y nitro, LB changer d\'arme, RB wheeling.', bGas: 'Gaz', bBrake: 'Frein',
  },
  en: {
    m_tag: 'Eleven penguins, one road, no insurance.', m_ride: 'Ride', m_foot: 'Football game', m_garage: 'Garage', m_pilot: 'Rider', m_track: 'Road', m_go: 'Start', m_buy: 'Buy', m_cash: 'Cash', m_locked: 'Finish in the top 4 of the previous road', m_lockedS: 'Closed',
    top: 'Speed', accel: 'Acceleration', grip: 'Handling', punch: 'Punch', tough: 'Toughness', chaos: 'Chaos',
    coast: 'Fibre Coast', forest: 'Cloud Pass', desert: 'Legacy Desert', snow: 'Cold Aisle', city: 'Data City',
    fist: 'Fist', kick: 'Kick', bat: 'Baseball bat', bar: 'Crowbar', cable: 'Network cable', keyboard: 'Mechanical keyboard', baton: 'Baton', noarm: 'No weapon',
    kFist: 'Punch', kKick: 'Kick', kArm: 'Weapon', kNitro: 'Nitro', kSwapArm: 'Next weapon', kInsult: 'Insult', kWheel: 'Wheelie', ram: 'Off you go!', wheel: 'Wheelie', kGas: 'Gas, brake, steer',
    mtip1: 'Ride beside an opponent and strike. The blow goes to the right side by itself.', mtip2: 'Punch them while they swing to steal their weapon.', mtip3: 'Punches and kicks shove them sideways: aim for a car or a roadside obstacle, it pays. Wheelies pay too, but you steer badly and a blow shoves you further.',
    pilotHp: 'Rider', bikeHp: 'Bike', nitro: 'Nitro', wrong: 'Off road!', runback: 'Run to your bike!', cops: 'Here come the cops!', steal: 'STOLEN!', near: 'Near miss', jump: 'Jump', golive: 'GO!',
    busted: 'Busted!', bustedS: 'The police keep ${a}.', wreck: 'Bike destroyed', wreckS: 'Repairs: ${a}.', finish: 'Finish', place: 'Place', qualified: 'Qualified, next road open!', notq: 'You need a top 4 finish.', kos: 'Riders thrown off', earned: 'Earned', time: 'Time', again: 'Try again', next: 'Next road', champion: 'Champion of the network!', champS: 'You finished all five roads.',
    m_touch: 'The bike accelerates by itself. Slide your left thumb on ◀ ▶ to steer, strike with your right thumb.', m_pad: 'Gamepad: RT gas, LT brake, X punch, A kick, B weapon, Y nitro, LB next weapon, RB wheelie.', bGas: 'Gas', bBrake: 'Brake',
  },
});
