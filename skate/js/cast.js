// Who skates. Plain data, no graphics.
// speed: rolling, pop: jump, bal: balance on rails, spin: turns in the air, grip: carving, tough: hard landings
export const AXES = ['speed', 'pop', 'bal', 'spin', 'grip', 'tough'], CAST = [
  { id: 'nina', name: 'Nina', f: 1, st: [7, 8, 8, 8, 6, 6], skin: '#eab694', hair: '#6b2f1c', cut: 'pony', top: 'hoodie', c1: '#ff4f86', leg: '#28344d', shoe: '#ffffff', hat: 'cap', hc: '#1c2330', deck: ['#ff4f86', '#ffd23f'] },
  { id: 'malik', name: 'Malik', f: 0, st: [8, 9, 6, 7, 8, 6], skin: '#7a4a2e', hair: '#17110e', cut: 'dreads', top: 'tee', c1: '#ffd23f', leg: '#3c4657', shoe: '#e3342f', deck: ['#38c6ff', '#12313a'] },
  { id: 'jade', name: 'Jade', f: 1, st: [9, 7, 7, 9, 5, 5], skin: '#f3cba9', hair: '#17181f', cut: 'bob', top: 'tee', c1: '#21c08b', leg: '#1d1f27', shoe: '#21c08b', hat: 'helmet', hc: '#f4f6f7', deck: ['#21c08b', '#ffffff'] },
  { id: 'enzo', name: 'Enzo', f: 0, st: [6, 7, 9, 6, 7, 8], skin: '#dca27c', hair: '#3a2418', cut: 'short', beard: 1, top: 'hoodie', c1: '#2f7de8', leg: '#8a7a5c', shoe: '#22262b', hat: 'beanie', hc: '#e2572b', deck: ['#e2572b', '#1c2330'] },
  { id: 'awa', name: 'Awa', f: 1, st: [8, 8, 7, 7, 8, 7], skin: '#5d3722', hair: '#120d0b', cut: 'afro', top: 'tank', c1: '#ff8a1f', leg: '#4d6a94', shoe: '#ffd23f', deck: ['#ff8a1f', '#7a3df0'] },
  { id: 'tom', name: 'Tom', f: 0, st: [7, 6, 6, 6, 9, 9], skin: '#f0bd9c', hair: '#c9602a', cut: 'short', beard: 1, top: 'shirt', c1: '#b32a33', leg: '#23324a', shoe: '#8a5a32', hat: 'cap', hc: '#23324a', deck: ['#b32a33', '#f3e6c8'] },
  { id: 'yuna', name: 'Yuna', f: 1, st: [7, 9, 9, 8, 4, 5], skin: '#f2c8a0', hair: '#8b5cff', cut: 'long', top: 'hoodie', c1: '#e9edf2', leg: '#2a2438', shoe: '#8b5cff', hat: 'beanie', hc: '#2a2438', deck: ['#8b5cff', '#ff9ad0'] },
  { id: 'rocco', name: 'Rocco', f: 0, st: [6, 6, 7, 5, 10, 10], skin: '#c98d63', hair: '#14110f', cut: 'mohawk', top: 'tank', c1: '#e9edf2', leg: '#31343b', shoe: '#e9edf2', ink: 1, deck: ['#a6e22e', '#14110f'] },
  { id: 'maeva', name: 'Maeva', f: 1, st: [8, 9, 7, 9, 5, 5], skin: '#eebf9d', hair: '#4a2a1a', cut: 'long', top: 'hoodie', c1: '#ff5a7a', leg: '#5b83b5', shoe: '#ffffff', deck: ['#ff5a7a', '#38e0d0'] },
  { id: 'margaux', name: 'Margaux', f: 1, st: [9, 7, 9, 6, 7, 5], skin: '#f6d2b8', hair: '#d9a55a', cut: 'pony', top: 'tee', c1: '#38c6ff', leg: '#f1efe8', shoe: '#ffd23f', hat: 'cap', hc: '#7a3df0', deck: ['#7a3df0', '#ffd23f'] },
], byId = id => CAST.find(c => c.id === id) || CAST[0];
