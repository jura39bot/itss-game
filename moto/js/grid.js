// Riders, bikes, objects and circuits. Plain data, no graphics.
import { circuit } from '../../turbo/js/road.js';
import { FUN, CROSS, MXB, dirt } from './cross.js';
// st: speed, acceleration, corners, weight, 1 to 10. t: the team they ride for
export const AXES = ['speed', 'accel', 'grip', 'weight'], RIDERS = [
  { id: 'nina', name: 'Nina', t: 'Ubuntu', f: 1, st: [6, 7, 8, 4], skin: '#eab694', hair: '#6b2f1c', cut: 'pony', c1: '#e95420', c2: '#ffffff', c3: '#2b1a24' },
  { id: 'malik', name: 'Malik', t: 'Arch', f: 0, st: [9, 6, 6, 6], skin: '#7a4a2e', hair: '#17110e', cut: 'dreads', c1: '#1793d1', c2: '#ffffff', c3: '#10202c' },
  { id: 'jade', name: 'Jade', t: 'SUSE', f: 1, st: [6, 8, 9, 3], skin: '#f3cba9', hair: '#17181f', cut: 'bob', c1: '#35b53a', c2: '#e9ffd8', c3: '#12301a' },
  { id: 'enzo', name: 'Enzo', t: 'Debian', f: 0, st: [7, 5, 8, 8], skin: '#dca27c', hair: '#3a2418', cut: 'short', beard: 1, c1: '#c9083f', c2: '#f4e9ec', c3: '#23121a' },
  { id: 'awa', name: 'Awa', t: 'Solaris', f: 1, st: [8, 7, 6, 5], skin: '#5d3722', hair: '#120d0b', cut: 'afro', c1: '#ffb21e', c2: '#e0441c', c3: '#1b1d22' },
  { id: 'tom', name: 'Tom', t: 'Red Hat', f: 0, st: [8, 5, 6, 9], skin: '#f0bd9c', hair: '#c9602a', cut: 'short', beard: 1, c1: '#cc0f16', c2: '#17191d', c3: '#17191d' },
  { id: 'yuna', name: 'Yuna', t: 'AIX', f: 1, st: [7, 9, 7, 3], skin: '#f2c8a0', hair: '#8b5cff', cut: 'long', c1: '#7a4df0', c2: '#ffd1f2', c3: '#1d1738' },
  { id: 'rocco', name: 'Rocco', t: 'FreeBSD', f: 0, st: [8, 4, 6, 10], skin: '#c98d63', hair: '#14110f', cut: 'mohawk', ink: 1, c1: '#23262b', c2: '#e0141c', c3: '#8c1016' },
  { id: 'lena', name: 'Léna', t: 'HP-UX', f: 1, st: [7, 7, 7, 5], skin: '#f4cdb2', hair: '#e2b65a', cut: 'pony', c1: '#f2f4f5', c2: '#0b8bd0', c3: '#0b3d63' },
  { id: 'sacha', name: 'Sacha', t: 'SPARC', f: 0, st: [9, 7, 5, 5], skin: '#e2b08c', hair: '#2a1d16', cut: 'short', c1: '#1f6f78', c2: '#ffd23f', c3: '#0d2b30' },
  { id: 'maeva', name: 'Maeva', t: 'Slackware', f: 1, st: [8, 8, 8, 4], skin: '#eebf9d', hair: '#4a2a1a', cut: 'long', c1: '#ff5a7a', c2: '#e6fffb', c3: '#14323a' },
  { id: 'margaux', name: 'Margaux', t: 'Gentoo', f: 1, st: [9, 6, 8, 5], kid: 1, skin: '#f1c6a4', hair: '#4b3226', cut: 'pony', c1: '#a8326a', c2: '#ffb36b', c3: '#33182a' },
], riderById = id => RIDERS.find(r => r.id === id) || RIDERS[0];
// top in m/s; the order is the one of the saved games
export const BIKES = [
  { id: 'floppy', name: 'Floppy 125', file: 'k66', price: 0, top: 88, acc: 30, grip: 1.02, f: 'Un scooter. Personne ne se méfie, et c’est ton arme secrète.', e: 'A scooter. Nobody sees it coming, and that is your secret weapon.' },
  { id: 'ssd', name: 'SSD 600', file: 's173', price: 1500, top: 93, acc: 32, grip: 1.05, f: 'Vraie sportive, vive et précise.', e: 'A real sports bike, lively and precise.' },
  { id: 'xeon', name: 'Xeon 900', file: 's173', price: 4000, top: 98, acc: 34, grip: 1.06, kit: 1, f: 'Plus de couple, freins de course.', e: 'More torque, racing brakes.' },
  { id: 'quantum', name: 'Quantum 1300', file: 's173', price: 9000, top: 104, acc: 37, grip: 1.09, kit: 2, f: 'Ailerons, deux échappements et aucune excuse.', e: 'Winglets, twin exhausts and no excuses.' },
];
// w: how likely at the front, in the middle, at the back of the race. n: uses
export const ITEMS = {
  banana: { w: [34, 12, 0], n: 1 }, banana3: { w: [12, 12, 2], n: 3 }, green: { w: [26, 14, 2], n: 1 }, green3: { w: [6, 14, 6], n: 3 }, red: { w: [0, 22, 10], n: 1 }, red3: { w: [0, 8, 14], n: 3 },
  shield: { w: [16, 6, 0], n: 1 }, bat: { w: [4, 12, 6], n: 5 }, bomb: { w: [0, 11, 6], n: 1 }, nitro: { w: [2, 14, 14], n: 1 }, nitro3: { w: [0, 5, 20], n: 3 }, bsod: { w: [0, 6, 8], n: 1 }, drone: { w: [0, 3, 8], n: 1 }, bolt: { w: [0, 0, 8], n: 1 }, root: { w: [0, 2, 16], n: 1 },
};
export const PRIZES = [1000, 650, 420, 250, 120, 80, 50, 40, 30, 20];
const T = (id, fr, en, th, hour, tun, p) => ({ id, fr, en, th, hour, laps: 3, tun, p: p.map(([x, z, y]) => [x * 1.25, z * 1.25, y * 1.3]), soft: 20 }); // wide bends: these bikes pass 400 km/h
export const TRACKS = [
  T('coast', 'Côte Fibre', 'Fibre Coast', 'coast', 'day', [], [[0, 0, 0], [0, 190, 0], [-20, 380, 3], [60, 530, 8], [220, 560, 12], [330, 460, 10], [450, 380, 6], [600, 420, 4], [710, 320, 3], [660, 170, 6], [520, 90, 9], [430, -40, 7], [300, -150, 3], [120, -170, 0]]),
  T('forest', 'Col du Cloud', 'Cloud Pass', 'forest', 'day', [[.56, .61]], [[0, 0, 0], [0, 200, 3], [-60, 370, 10], [-30, 540, 18], [130, 600, 24], [270, 520, 26], [300, 370, 20], [420, 270, 14], [570, 330, 16], [700, 250, 20], [690, 90, 14], [560, 10, 8], [430, -80, 5], [370, -220, 3], [210, -270, 0], [60, -180, 0]]),
  T('desert', 'Désert Legacy', 'Legacy Desert', 'desert', 'dusk', [], [[0, 0, 0], [0, 240, 2], [50, 420, 9], [210, 500, 17], [350, 420, 14], [390, 270, 6], [520, 190, 3], [680, 260, 10], [830, 210, 16], [870, 50, 12], [760, -70, 5], [600, -60, 2], [470, -150, 6], [330, -260, 9], [150, -240, 4], [30, -140, 0]]),
  T('snow', 'Allée Froide', 'Cold Aisle', 'snow', 'day', [[.33, .37]], [[0, 0, 0], [0, 210, 5], [70, 360, 14], [30, 520, 22], [120, 650, 28], [290, 640, 30], [390, 510, 25], [370, 350, 18], [470, 230, 14], [630, 250, 18], [740, 140, 15], [680, 0, 8], [530, -40, 5], [430, -160, 6], [270, -230, 2], [90, -170, 0]]),
  T('city', 'Data City', 'Data City', 'city', 'night', [[.42, .47]], [[0, 0, 0], [0, 220, 0], [0, 420, 0], [100, 540, 3], [260, 530, 7], [350, 410, 5], [340, 260, 1], [450, 170, 0], [610, 210, 3], [760, 160, 6], [800, 10, 4], [700, -100, 0], [550, -110, 0], [410, -200, 2], [230, -250, 0], [70, -170, 0]]),
  T('rack', 'Salle des serveurs', 'Server Room', 'data', 'night', [], [[0, 0, 0], [0, 230, 0], [40, 420, 5], [180, 520, 12], [320, 440, 16], [360, 290, 12], [270, 170, 6], [380, 60, 3], [540, 120, 8], [620, 270, 14], [780, 300, 12], [880, 170, 6], [830, 10, 2], [680, -80, 5], [540, -190, 9], [340, -240, 5], [140, -220, 0], [30, -130, 0]]),
];
const made = {}; export const road = (k, mode = 'road') => mode === 'road' ? made[k] ??= Object.assign(circuit(TRACKS[k]), { name: 'PENGUIN RASH', fast: 1 }) : dirt(k, mode === 'fun'), tracksOf = mode => mode === 'road' ? TRACKS : mode === 'fun' ? FUN : CROSS, bikesOf = mode => mode === 'road' ? BIKES : MXB;
