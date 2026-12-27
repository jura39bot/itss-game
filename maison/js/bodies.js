// Who can live in the house: looks and size.
import { byId } from '../../skate/js/cast.js';
// all modelled by us, with hips, knees and ankles of their own. k: size
const P0 = (id, name, k, o) => ({ id, name, k, body: { id: 'home_' + id, dress: 1, plain: 1, deck: ['#222', '#222'], ...o } });
export const PEOPLE = [
  P0('marc', 'Marc', 1.02, { f: 0, wide: 1, skin: '#e6b48f', hair: '#5a3a22', cut: 'short', top: 'jacket', c1: '#26324a', leg: '#26324a', tie2: '#8f2f3c', shoe: '#2a1a12' }), P0('sofia', 'Sofia', .95, { f: 1, skin: '#d99f78', hair: '#3a2417', cut: 'pony', top: 'shirt', c1: '#f0787f', leg: '#2b3358', shoe: '#f4f2ee', smile: 1 }), P0('theo', 'Théo', 1, { f: 0, wide: 1, skin: '#eab694', hair: '#5a4030', cut: 'short', top: 'hoodie', c1: '#2f62b8', leg: '#5f82ad', shoe: '#f1efe8', hat: 'beanie', hc: '#3b3f45' }), P0('emma', 'Emma', .96, { f: 1, skin: '#eebf9d', hair: '#6b3a20', cut: 'long', top: 'tee', c1: '#25262b', leg: '#8d8f96', shoe: '#1b1c1f', smile: 1 }),
  P0('hugo', 'Hugo', .99, { f: 0, wide: 1, skin: '#c98d63', hair: '#1d1512', cut: 'short', beard: 1, top: 'hoodie', c1: '#6a4636', leg: '#4a4d52', shoe: '#5a3a22' }), P0('lea', 'Léa', .94, { f: 1, skin: '#f3cba9', hair: '#b5562a', cut: 'bob', top: 'shirt', c1: '#8fc0de', leg: '#25262c', shoe: '#7a78b8', smile: 1 }), P0('julien', 'Julien', 1.03, { f: 0, wide: 1, skin: '#f0bd9c', hair: '#6b4a30', cut: 'short', top: 'jacket', c1: '#54575c', leg: '#3d4045', shoe: '#17181a', shirt: '#dfe6ee' }), P0('clara', 'Clara', .96, { f: 1, skin: '#7a4a2e', hair: '#17110e', cut: 'long', top: 'jacket', c1: '#7c3f36', leg: '#33456b', shoe: '#8a3a30', smile: 1 }),
  P0('maeva', 'Maeva', .95, { f: 1, skin: '#eebf9d', hair: '#4a2a1a', cut: 'long', top: 'hoodie', c1: '#ff5a7a', leg: '#5b83b5', shoe: '#ffffff', smile: 1 }), { id: 'margaux', name: 'Margaux', k: .92, body: { ...byId('margaux'), id: 'home_margaux', dress: 1 } },
];
export const BODIES = PEOPLE.map(p => p.body);
