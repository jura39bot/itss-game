// Shared shell of the smaller games: renderer, particles, portraits, messages, links between games.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ROSTER } from './roster.js';
import { t, extend } from './i18n.js';
import { makePenguin, animate } from './penguin.js';
import { TOUCH } from './touch.js';
export { TOUCH };
export const $ = id => document.getElementById(id), CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, pick = a => a[Math.random() * a.length | 0], clamp = THREE.MathUtils.clamp;
export function gfx(fov, onResize) {
  let R; try { R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' }); } catch (e) { document.querySelector('#load p').textContent = t('webgl'); throw e; }
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = .95; const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .3, 400); scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5;
  const G = { R, scene, cam, dpr: Math.min(devicePixelRatio, TOUCH ? 1.5 : 2), n: 0, s: 0 }; G.resize = () => { R.setPixelRatio(G.dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); onResize?.(cam); }; addEventListener('resize', G.resize);
  G.pace = (real, on) => { G.s += real; if (++G.n === 90) { if (G.s / 90 > .0195 && G.dpr > .7 && on) { G.dpr = Math.max(.7, G.dpr * .8); setTimeout(G.resize); /* between two pictures: a resized canvas is empty */ } G.s = G.n = 0; } }; return G; // lowers the resolution on weak GPUs
}
export const bar = v => { $('loadbar').style.width = v + '%'; return new Promise(r => setTimeout(r)); };
export async function portraits(G, a = 25, b = 80) { const s = new THREE.Scene(), out = {}, k = new THREE.DirectionalLight('#fff', 2.6), c = new THREE.PerspectiveCamera(24, 1, .1, 30); s.environment = G.scene.environment; s.environmentIntensity = .7; k.position.set(2, 4, 5); s.add(k, new THREE.AmbientLight('#fff', .5)); c.position.set(1.1, 2.2, 7); c.lookAt(0, 1.32, 0); G.R.setPixelRatio(1); G.R.setSize(192, 192, false); G.R.setClearColor(0, 0); for (const [i, p] of ROSTER.entries()) { const g = makePenguin(p.id); s.add(g); animate(g, { t: .5, run: 0 }); G.R.render(s, c); out[p.id] = G.R.domElement.toDataURL('image/png'); s.remove(g); await bar(a + (b - a) * i / 10); } G.resize(); return out; }
export function particles(scene, N = 700) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), N), P = Array.from({ length: N }, () => ({ l: 0 })), O = new THREE.Object3D(), C = new THREE.Color(); let i = 0; m.frustumCulled = false; m.setColorAt(0, C); scene.add(m);
  return { clear() { P.forEach(p => { p.l = 0; }); }, spark(n, x, y, z, cols, { v = 5, size = .16, life = .7, up = 4, g = 14 } = {}) { while (n-- > 0) { const a = Math.random() * 6.283, s = v * (.3 + Math.random()); Object.assign(P[i], { x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: up * (.2 + Math.random()), l: life * (.6 + Math.random() * .6), m: life, s: size * (.5 + Math.random()), g }); m.setColorAt(i, C.set(pick(cols))); i = (i + 1) % N; } m.instanceColor.needsUpdate = true; },
    step(dt) { P.forEach((p, k) => { if (p.l > 0) { p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05 && p.g > 0) { p.y = .05; p.vx *= .8; p.vz *= .8; } O.position.set(p.x, p.y, p.z); O.rotation.set(p.l * 9, p.l * 7, 0); O.scale.setScalar(Math.max(.001, p.s * Math.min(1, p.l / p.m * 2))); } else O.scale.setScalar(0); O.updateMatrix(); m.setMatrixAt(k, O.matrix); }); m.instanceMatrix.needsUpdate = true; } };
}
let bt = 0; export function banner(h, d = 1.2) { const b = $('banner'); b.innerHTML = h; b.className = ''; clearTimeout(bt); if (h) { void b.offsetWidth; b.className = 'show'; bt = setTimeout(() => { b.innerHTML = ''; }, d * 1000); } }
export function say(txt, cls = '') { const e = document.createElement('div'); e.textContent = txt; e.className = cls; $('msgs').append(e); if ($('msgs').children.length > 3) $('msgs').firstChild.remove(); setTimeout(() => e.remove(), 1300); }
extend({ fr: { g_foot: 'Foot', g_moto: 'Moto', g_rage: 'Baston', g_tower: 'La Tour', g_flip: 'Flipper', g_ark: 'Casse-briques', g_home: 'Maison', g_car: 'Voitures', g_skate: 'Skate' }, en: { g_foot: 'Football', g_moto: 'Motorbikes', g_rage: 'Brawl', g_tower: 'The Tower', g_flip: 'Pinball', g_ark: 'Bricks', g_home: 'House', g_car: 'Cars', g_skate: 'Skate' } });
export function gamesNav(cur, root = '../') { const n = document.createElement('nav'); n.className = 'games'; n.innerHTML = [['foot', ''], ['moto', 'moto/'], ['rage', 'rage/'], ['tower', 'tower/'], ['flip', 'flipper/'], ['ark', 'arkanoid/'], ['home', 'maison/'], ['car', 'stunts/'], ['skate', 'skate/']].map(([k, u]) => k === cur ? `<b data-t="g_${k}"></b>` : `<a href="${root}${u}" data-t="g_${k}"></a>`).join(''); $('title').append(n); }
