// What the refreshment stands serve, and who drank the most in the best time. No drawing here.
// g: which glass or plate (places.js), col: its button, hi: what the banner says, c: sparks. food: eaten, not drunk, no blurred view
export const ITEMS = {
  beer: { g: 0, col: '#f0a31c', hi: 'yb_cheers', c: ['#fffaf0', '#f0a31c', '#ffe9a8'] }, macvin: { g: 1, col: '#e08a4a', hi: 'yb_cheers2', c: ['#e09a3c', '#b8641a', '#ffd9a0'] }, ponta: { g: 2, col: '#f3f0a8', hi: 'yb_cheers3', c: ['#f3f0a8', '#ffffff', '#fffbd0'] },
  chouffe: { g: 3, col: '#ffcf5a', hi: 'yb_cheers', c: ['#fffaf0', '#e8b040', '#ffe9a8'] }, jaune: { g: 4, col: '#f5c518', hi: 'yb_jaune', c: ['#f5c518', '#ffe27a', '#fff3c0'] }, paille: { g: 5, col: '#e39a35', hi: 'yb_cheers2', c: ['#d98422', '#ffc56a', '#ffe2b0'] }, savagnin: { g: 6, col: '#f6e58a', hi: 'yb_cheers', c: ['#f0dc74', '#fff7cf', '#ffffff'] },
  fondue: { g: 7, col: '#ff9a7a', hi: 'yb_food', food: 1, c: ['#ffe08a', '#fff2c4', '#ffd25a'] }, morbi: { g: 8, col: '#ff9a7a', hi: 'yb_food', food: 1, c: ['#ffe9b8', '#e0a54a', '#ffffff'] }, assiette: { g: 9, col: '#ff9a7a', hi: 'yb_food', food: 1, c: ['#d86a5a', '#ffe08a', '#8fbf5a'] }, saucisse: { g: 10, col: '#ff9a7a', hi: 'yb_food', food: 1, c: ['#c8563c', '#cfe08a', '#ffffff'] } };
export const BASE = ['beer', 'macvin', 'ponta'], PLUS = ['chouffe', 'jaune', 'paille', 'savagnin'], DISH = ['fondue', 'morbi', 'assiette', 'saucisse'], GLASSES = 3, PLATES = 1, TIPSY = 10; // at one stand: so many glasses and plates; seconds of blurred view after a glass, never more
const ORDER = ['jura', 'sud', 'pins', 'nuit', 'leman'];
// i: the stand's place on the road. Two stands of one stage never have the same card
export const card = (id, i, cafe) => { if (cafe) return [...BASE, 'jaune', 'morbi']; const j = ORDER.indexOf(id) + 4; return [...BASE, PLUS[(i + j) % 4], DISH[(i * 3 + j + (i >> 2)) % 4]]; };
// what is left on the card for somebody who had h = [glasses, plates] here
export const open = (b, h = [0, 0]) => b.menu.filter(k => ITEMS[k].food ? h[1] < PLATES : h[0] < GLASSES);
// ---- the ranking of the stands: most glasses first, then the best time. d: glasses, f: plates. One line for each name, its best run
export const better = (a, b) => b.d - a.d || a.t - b.t;
const RIV = [['Ken Kernel', 9, 1.12], ['Root Rautinen', 7, 1.05], ['Pipo Pipeline', 6, 1.1], ['Séb Segfault', 4, 1.04], ['Ada Virage', 3, 1], ['Dæmon Dérape', 2, 1.06], ['Grace Glisse', 1, 1.02]];
export const rivals = par => RIV.map(([n, d, k], i) => ({ n, d, f: (i * 2 + 1) % 3, t: +(par * k * 1.08 + d * 5.4 + Math.ceil(d / 3) * 8).toFixed(2) }));
// adds a run to the player's own list L; name '' until one is given. Returns the new list and the line of this name
export const enter = (L, run) => { const old = L.find(q => q.n === run.n), top = !old || better(run, old) < 0, best = top ? run : old; return { L: [...L.filter(q => q.n !== run.n), best].sort(better).slice(0, 8), best, top }; };
export const board = (L, par) => [...L.map(q => ({ ...q, me: 1 })), ...rivals(par)].sort(better);
