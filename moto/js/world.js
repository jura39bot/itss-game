// Roads, scenery, traffic and bikes, all modelled in code.
import * as THREE from 'three';
import { lang } from '../../js/i18n.js';
import { makeRoad } from './sim.js';
const V3 = THREE.Vector3, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), box = (x = 1, y = 1, z = 1) => new THREE.BoxGeometry(x, y, z), ball = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), tor = (r, q, a = 8, b = 24, arc) => new THREE.TorusGeometry(r, q, a, b, arc);
// parts: [geometry, colour, position, rotation, scale]; everything becomes one vertex-coloured geometry
export function merge(parts) {
  const P = [], N = [], C = [], c = new THREE.Color();
  for (const [g0, col, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]] of parts) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(M4.compose(new V3(...p), Q.setFromEuler(E.set(...r)), new V3(...s))); c.set(col); for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); for (let i = g.attributes.position.count; i--;) C.push(c.r, c.g, c.b); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o;
}
const LIT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), FLAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, flatShading: true }), GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), SHINY = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .6 });
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

const LEDS = ['#3dff8b', '#ffd23f', '#38c6ff', '#ff7a5a'];
const PROPS = {
  palm: () => { const a = []; for (let i = 0; i < 6; i++) a.push([cyl(.2 - i * .015, .26 - i * .015, 1.3, 7), i % 2 ? '#a9794a' : '#8f6238', [i * i * .055, .6 + i * 1.15, 0], [0, 0, -i * .06]]); for (let i = 0; i < 8; i++) { const q = i * .785; a.push([cone(.5, 3.3, 4), i % 2 ? '#3fa34d' : '#2f8a43', [1.6 + Math.cos(q) * 1.45, 6.9, Math.sin(q) * 1.45], [Math.sin(q) * 1.85, 0, -Math.cos(q) * 1.85], [1, 1, .3]]); } a.push([ball(.24), '#6b4526', [1.45, 6.6, .3]], [ball(.24), '#6b4526', [1.7, 6.55, -.2]]); return a; },
  pine: (c = ['#1f6b43', '#27804d', '#319658'], top) => [[cyl(.28, .36, 1.6, 7), '#6e4a2c', [0, .8, 0]], ...c.map((k, i) => [cone(2.2 - i * .5, 2.9, 8), k, [0, 2.6 + i * 1.6, 0]]), ...(top ? c.map((k, i) => [cone(1.5 - i * .36, 1.5, 8), '#ffffff', [0, 3.36 + i * 1.62, 0]]) : [])],
  snowpine: () => PROPS.pine(['#2f6f6a', '#387d76', '#418b83'], true),
  cactus: () => [[cyl(.42, .48, 4.2, 9), '#3f8f4c', [0, 2.1, 0]], [ball(.42, 9, 6), '#3f8f4c', [0, 4.2, 0]], ...[[-1, 1.9, 1.5], [1, 2.5, 1.2]].flatMap(([s, y, h]) => [[cyl(.26, .26, 1.1, 8), '#4aa058', [s * .75, y, 0], [0, 0, Math.PI / 2]], [cyl(.27, .27, h, 8), '#4aa058', [s * 1.25, y + h / 2, 0]], [ball(.27, 8, 6), '#4aa058', [s * 1.25, y + h, 0]]]), [ball(.2, 7, 5), '#ff5f8a', [0, 4.65, 0]]],
  rock: () => [[ico(1.5), '#8d8f94', [0, .6, 0], [.3, .8, 0], [1.2, .8, 1]], [ico(.8), '#a3a5aa', [1.5, .3, .5], [1, .3, 0]]],
  mesa: () => [[cyl(8, 11, 13, 9), '#b9572f', [0, 6, 0]], [cyl(8.3, 8.3, 1.6, 9), '#e08a4e', [0, 9, 0]], [cyl(7.4, 7.9, 3, 9), '#a34a28', [0, 13.6, 0]]],
  hut: () => [[box(2.6, 4.2, 2.2), '#24343c', [0, 2.1, 0]], [box(3.4, .3, 3), '#e8b04a', [0, 4.4, 0]], ...[0, 1, 2, 3, 4].map(i => [box(2.3, .5, 2.3), '#33474f', [0, .7 + i * .75, 0]])],
  igloo: () => [[new THREE.SphereGeometry(2.4, 14, 8, 0, 7, 0, 1.571), '#f4faff', [0, 0, 0]], [cyl(1.1, 1.1, 2, 12), '#dcebf5', [0, .2, 2.2], [Math.PI / 2, 0, 0]], [cyl(.75, .75, 2.05, 12), '#274055', [0, .2, 2.24], [Math.PI / 2, 0, 0]]],
  tower: () => [[box(8, 26, 8), '#1c2547', [0, 12, 0]], [box(8.6, 1, 8.6), '#2d3a6b', [0, 25, 0]], [cyl(.1, .1, 6, 5), '#56659c', [1, 28, 1]]],
  lamp: () => [[cyl(.1, .14, 6.4, 7), '#58648f', [0, 3.2, 0]], [box(1.6, .14, .3), '#58648f', [.7, 6.4, 0]]],
};
const PGLOW = {
  hut: () => [0, 1, 2, 3, 4].flatMap(i => [0, 1, 2].flatMap(j => [1, -1].map(s => [box(.16, .1, .05), LEDS[(i + j) % 4], [-.7 + j * .5, .7 + i * .75, s * 1.17]]))),
  tower: () => { const a = []; for (let y = 2; y < 24; y += 2) for (let x = -3; x <= 3; x += 1.5) for (const s of [-1, 1]) { const k = (y * 7 + x * 13 + s * 5 + 100) % 5; if (k > 1.4) { a.push([box(.8, .5, .1), LEDS[k * 3 % 4 | 0], [x, y, s * 4.02]]); a.push([box(.1, .5, .8), LEDS[k * 5 % 4 | 0], [s * 4.02, y, x]]); } } a.push([ball(.3, 6, 5), '#ff4a4a', [1, 31, 1]]); return a; },
  lamp: () => [[box(.9, .1, .36), '#ffe9a8', [1.1, 6.3, 0]]],
};
const geoCache = {}, geo = (k, set) => set[k] && (geoCache[k + (set === PGLOW)] ??= merge(set[k]()));

const SIGNS = { fr: ['sudo rm -rf virages', '404 : virage introuvable', 'Ralentir : mise à jour', 'Prochain ping : 12 km', 'Café, 3 km', 'Ici, tout tourne sous cron', 'Fibre optique : ne pas mordre', 'Attention aux gnous'], en: ['sudo rm -rf bends', '404: bend not found', 'Slow down: updating', 'Next ping: 12 km', 'Coffee, 3 km', 'Everything here runs on cron', 'Fibre: do not bite', 'Beware of the gnu'] };
export class World {
  constructor(scene, k) {
    const R = this.R = makeRoad(k), T = R.T, g = this.g = new THREE.Group(), S0 = this.S0 = -60, S1 = this.S1 = T.len + 420, N = Math.ceil(S1 - S0); let sd = T.seed * 9973; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const X = this.X = new Float32Array(N + 1), Z = this.Z = new Float32Array(N + 1); for (let i = 1; i <= N; i++) { const h = -R.head(S0 + i - .5); X[i] = X[i - 1] + Math.sin(h); Z[i] = Z[i - 1] + Math.cos(h); }
    let low = 1e9; for (let s = 0; s < T.len; s += 5) low = Math.min(low, R.elev(s)); this.low = low; this.track = k;
    const v = new V3(), col = new THREE.Color(), GA = new THREE.Color(T.ground), GB = new THREE.Color(T.grass), far = T.sea ? -1 : 0;
    const road = canvasTex(512, 512, (c, w, h) => { c.fillStyle = T.night ? '#30344a' : T.id === 'snow' ? '#7b8793' : '#575c66'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } const m = w / 12.2, x0 = w / 2; c.fillStyle = '#ffd23f'; for (const d of [-.22, .1]) c.fillRect(x0 + d * m, 0, .13 * m, h); c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.fillRect(x0 + s * 2.8 * m - .08 * m, 0, .16 * m, h * .45); c.fillRect(x0 + s * 5.6 * m - .1 * m, 0, .2 * m, h); } }); road.wrapT = THREE.RepeatWrapping;
    const rm = new THREE.MeshStandardMaterial({ map: road, roughness: .85 }), tm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true });
    const cols = [-88, -52, -30, -18, -6, 6, 18, 30, 52, 88], noise = (s, x) => Math.sin(s * .043 + x * .11 + T.seed) * Math.cos(s * .021 - x * .07) + .5 * Math.sin(s * .11 + x * .23);
    const height = this.height = (s, x) => { const a = Math.abs(x), e = R.elev(s); if (a < 6.5) return e; if (a < 19) return e - .12; if (T.sea && x < 0) return Math.min(e - (a - 18) * .5, low - 3 + (a < 40 ? 1.2 : -4)); return e - .1 + (noise(s, x) + 1.1) * (a - 18) * .085 * T.hill; };
    for (let a = S0; a < S1 - 1; a += 120) {
      const b = Math.min(S1 - 1, a + 120), n = Math.round((b - a) / 2), rp = [], rn = [], ru = [], ri = [], tp = [], tc = [], ti = [];
      for (let i = 0; i <= n; i++) {
        const s = a + (b - a) * i / n, sl = R.slope(s), h = -R.head(s), y = R.elev(s); for (const x of [-6.1, 6.1]) { this.at(s, x, y, v); rp.push(v.x, v.y, v.z); rn.push(-Math.sin(h) * sl, 1, -Math.cos(h) * sl); ru.push(x < 0 ? 0 : 1, s / 12); }
        for (const x of cols) { this.at(s, x, height(s, x) - (Math.abs(x) < 6.5 ? .06 : 0), v); tp.push(v.x, v.y, v.z); col.copy(GA).lerp(GB, Math.abs(x) < 9 ? .15 : .5 + .5 * noise(s * 1.7, x * 3)).multiplyScalar(.92 + rnd() * .12); tc.push(col.r, col.g, col.b); }
        if (i < n) { const q = i * 2; ri.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); const c = cols.length; for (let j = 0; j < c - 1; j++) { if (j === 4) continue; const p = i * c + j; ti.push(p, p + 1, p + c, p + 1, p + c + 1, p + c); } }
      }
      const mk = (p, i, o) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); for (const k in o) q.setAttribute(k, new THREE.Float32BufferAttribute(...o[k])); q.setIndex(i); return q; };
      const r1 = new THREE.Mesh(mk(rp, ri, { normal: [rn, 3], uv: [ru, 2] }), rm), tg = mk(tp, ti, { color: [tc, 3] }); tg.computeVertexNormals(); const t1 = new THREE.Mesh(tg, tm); r1.receiveShadow = t1.receiveShadow = true; r1.name = 'road'; g.add(r1, t1);
    }
    // roadside props, grouped in 240 m blocks so that off-screen ones are culled
    const put = {}, O = new THREE.Object3D(), add = (k, s, x, sc, ry) => { this.at(s, x, height(s, x) - .15, O.position); O.rotation.set(0, ry, 0); O.scale.setScalar(sc); O.updateMatrix(); (put[k + '|' + (s / 240 | 0)] ??= []).push(O.matrix.clone()); };
    for (let s = -20; s < S1 - 20; s += T.night ? 11 : 6.5) for (const d of [-1, 1]) { if (T.sea && d < 0) { if (rnd() < .3) add('rock', s, -17 - rnd() * 3, .4 + rnd() * .5, rnd() * 6); if (rnd() < .22) add('palm', s, -16.5, .9 + rnd() * .3, rnd() * 6); continue; } if (rnd() < .22) continue; let k = T.props[rnd() * T.props.length | 0]; const ry = rnd() * 6.28; if (k === 'mesa') { if (rnd() < .22) add(k, s, d * (62 + rnd() * 18), .7 + rnd() * .8, ry); continue; } if (k === 'lamp') continue; const big = k === 'tower', x = big ? 25 + rnd() * 42 : 16.5 + rnd() ** 1.6 * 50; add(k, s, d * x, big ? .7 + rnd() * .75 : .75 + rnd() * .6, big ? -R.head(s) : ry); }
    if (T.night) for (let s = 34; s < S1 - 20; s += 34) { add('lamp', s, 7.6, 1, -R.head(s)); add('lamp', s + 17, -7.6, 1, -R.head(s) + Math.PI); }
    for (const id in put) { const k = id.split('|')[0], L = put[id]; for (const [set, m] of [[PROPS, k === 'palm' || k === 'cactus' ? LIT : FLAT], [PGLOW, GLOW]]) { const q = geo(k, set); if (!q) continue; const im = new THREE.InstancedMesh(q, m, L.length); L.forEach((x, i) => im.setMatrixAt(i, x)); im.computeBoundingSphere(); g.add(im); } }
    // signs, start and finish gates
    const post = new THREE.MeshStandardMaterial({ color: '#dfe6e8', roughness: .5 }), board = (txt, w, h, bg, fg, size) => new THREE.MeshBasicMaterial({ map: canvasTex(1024, Math.round(1024 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(16, 16, W - 32, H - 32); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = size; do c.font = `${f}px "Lilita One", sans-serif`; while (c.measureText(txt).width > W - 90 && (f -= 6)); c.fillText(txt, W / 2, H / 2 + 6); }), side: THREE.DoubleSide, toneMapped: false });
    const put2 = (o, s, x) => { this.at(s, x, R.elev(s), o.position); o.rotation.y = -R.head(s) + Math.PI; g.add(o); return o; };
    let n = T.seed; for (let s = 330; s < T.len - 100; s += 390) { const o = new THREE.Group(), p = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.3), board(SIGNS[lang][n++ % 8], 7.6, 2.3, '#14505c', '#ffffff', 130)); p.position.y = 4.6; o.add(p); for (const x of [-3, 3]) { const q = new THREE.Mesh(cyl(.12, .12, 5.6), post); q.position.set(x, 2.8, -.1); o.add(q); } put2(o, s, n % 2 && !T.sea ? -17.5 : 17.5); }
    for (const [s, txt, bg, fg] of [[34, lang === 'fr' ? 'DÉPART' : 'START', '#ffd23f', '#0c2429'], [T.len, lang === 'fr' ? 'ARRIVÉE' : 'FINISH', '#0c2429', '#ffffff']]) { const o = new THREE.Group(), p = new THREE.Mesh(new THREE.PlaneGeometry(18, 2.6), board(txt, 18, 2.6, bg, fg, 130)); p.position.y = 7.6; o.add(p); for (const x of [-9.2, 9.2]) { const q = new THREE.Mesh(box(.7, 9, .7), post); q.position.set(x, 4.5, -.1); q.castShadow = true; o.add(q); } const ln = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshBasicMaterial({ map: canvasTex(448, 64, (c, w, h) => { for (let x = 0; x < 14; x++) for (let y = 0; y < 2; y++) { c.fillStyle = (x + y) % 2 ? '#fff' : '#14181c'; c.fillRect(x * 32, y * 32, 32, 32); } }) })); ln.rotation.x = -Math.PI / 2; ln.position.y = .05; o.add(ln); put2(o, s, 0); }
    // things that travel with the camera: sky, far hills, sea or plain
    this.sky = new THREE.Group(); const sk = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false, map: canvasTex(4, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, T.sky[0]); q.addColorStop(.3, T.sky[0]); q.addColorStop(.5, T.sky[1]); q.addColorStop(1, T.fog); c.fillStyle = q; c.fillRect(0, 0, w, h); }) })); sk.renderOrder = -3; this.sky.add(sk);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(T.night ? 26 : 34, 40), new THREE.MeshBasicMaterial({ color: T.sun, fog: false, toneMapped: false, depthWrite: false })); disc.position.set(150, T.id === 'desert' ? 70 : 170, 480); disc.lookAt(0, 0, 0); disc.renderOrder = -2; this.sky.add(disc);
    if (T.night) { const p = []; for (let i = 0; i < 500; i++) { const a = rnd() * 6.283, h = .15 + rnd() * .8; p.push(Math.cos(a) * 560 * Math.sqrt(1 - h * h), h * 560, Math.sin(a) * 560 * Math.sqrt(1 - h * h)); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); this.sky.add(new THREE.Points(q, new THREE.PointsMaterial({ color: '#fff', size: 2.4, sizeAttenuation: false, fog: false }))); }
    else { const cm = new THREE.SpriteMaterial({ map: canvasTex(256, 128, c => { for (const [x, y, r] of [[70, 78, 34], [118, 60, 46], [170, 74, 38], [205, 86, 24], [44, 88, 22]]) { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }), fog: false, depthWrite: false, opacity: .9, transparent: true, toneMapped: false }); for (let i = 0; i < 14; i++) { const q = new THREE.Sprite(cm), a = rnd() * 6.283, w = 70 + rnd() * 90; q.position.set(Math.cos(a) * 540, 90 + rnd() * 170, Math.sin(a) * 540); q.scale.set(w, w * .45, 1); q.renderOrder = -2; this.sky.add(q); } }
    for (const [r, hh, mixv] of [[520, 62, .72], [470, 36, .5]]) { const p = [], ix = [], n = 180; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, h = T.night ? hh * (.35 + ((i >> 1) * 7919 % 13) / 13) : hh * (.55 + .28 * Math.sin(a * 9 + r) + .17 * Math.sin(a * 23 + 1) + .1 * Math.sin(a * 41)); p.push(Math.cos(a) * r, -60, Math.sin(a) * r, Math.cos(a) * r, h, Math.sin(a) * r); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: new THREE.Color(T.ground).multiplyScalar(.8).lerp(new THREE.Color(T.fog), mixv), fog: false, side: THREE.DoubleSide, toneMapped: false })); m.renderOrder = -1; if (T.sea) m.scale.y = .45; this.sky.add(m); }
    this.base = new THREE.Mesh(new THREE.CircleGeometry(560, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: T.sea ? '#1f9fc4' : T.ground, roughness: T.sea ? .55 : 1 })); this.base.position.y = low - (T.sea ? 3.4 : 9); this.scene = scene; scene.add(g, this.sky, this.base);
  }
  at(s, x, y, out) { const f = Math.max(0, Math.min(this.X.length - 2, s - this.S0)), i = f | 0, k = f - i, h = -this.R.head(s); out.set(this.X[i] + (this.X[i + 1] - this.X[i]) * k - Math.cos(h) * x, y, this.Z[i] + (this.Z[i + 1] - this.Z[i]) * k + Math.sin(h) * x); return out; }
  yaw(s) { return -this.R.head(s); }
  follow(p) { this.sky.position.set(p.x, p.y - 10, p.z); this.base.position.x = p.x; this.base.position.z = p.z; }
  dispose() { for (const r of [this.g, this.sky, this.base]) { this.scene.remove(r); r.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.geometry && !o.isSprite) o.geometry.dispose(); const m = o.material; if (m && ![LIT, FLAT, GLOW].includes(m)) { m.map?.dispose(); m.dispose(); } }); } }
}

// ---- bikes: nose towards +z, wheels on the ground at y = 0
const wheelG = merge([[tor(.35, .11, 10, 26), '#16181c', [0, 0, 0], [0, Math.PI / 2, 0]], [tor(.25, .035, 6, 22), '#c9d3d6', [0, 0, 0], [0, Math.PI / 2, 0]], ...[0, 1, 2].map(i => [box(.05, .5, .06), '#c9d3d6', [0, 0, 0], [i * 1.047, 0, 0]]), [cyl(.08, .08, .2, 10), '#8d979b', [0, 0, 0], [0, 0, Math.PI / 2]]]);
const frameG = merge([[box(.3, .34, .56), '#3a4046', [0, .56, .02]], ...[0, 1, 2, 3].map(i => [box(.4, .03, .5), '#9aa5aa', [0, .46 + i * .08, .04]]), [box(.34, .13, .74), '#22262b', [0, .95, -.42], [.08, 0, 0]], [cyl(.045, .045, .9, 8), '#c9d3d6', [.14, .72, .72], [-.42, 0, 0]], [cyl(.045, .045, .9, 8), '#c9d3d6', [-.14, .72, .72], [-.42, 0, 0]], [cyl(.035, .035, .95, 8), '#22262b', [0, 1.16, .5], [0, 0, Math.PI / 2]], [cyl(.075, .1, 1.05, 10), '#c9d3d6', [.26, .42, -.45], [1.42, 0, 0]], [cyl(.075, .1, 1.05, 10), '#c9d3d6', [-.26, .42, -.45], [1.42, 0, 0]], [box(.08, .1, .7), '#5b656a', [.14, .4, -.42]], [box(.08, .1, .7), '#5b656a', [-.14, .4, -.42]], [box(.7, .05, .12), '#5b656a', [0, .42, -.05]]]);
const glowG = merge([[ball(.13), '#fff7cf', [0, .98, .86], [0, 0, 0], [1.1, .9, .5]], [box(.26, .08, .05), '#ff2f2f', [0, 1.0, -.86]]]);
const PAINT = [
  [[ball(.3), '#fff', [0, .92, .14], [0, 0, 0], [.72, .62, 1.05]], [box(.24, .05, .5), '#fff', [0, .84, .78], [.12, 0, 0]], [box(.26, .09, .34), '#fff', [0, .92, -.78], [.4, 0, 0]]],
  [[ball(.33), '#fff', [0, .93, .14], [0, 0, 0], [.75, .66, 1.05]], [cone(.27, .62, 5), '#fff', [0, .98, .72], [1.35, 0, 0], [1.1, 1, .85]], [box(.28, .12, .5), '#fff', [0, 1.0, -.74], [.35, 0, 0]], [box(.44, .22, .5), '#fff', [0, .38, .2]]],
  [[ball(.35), '#fff', [0, .95, .14], [0, 0, 0], [.8, .7, 1.05]], [cone(.34, .82, 6), '#fff', [0, .96, .72], [1.4, 0, 0], [1.1, 1, 1]], [cone(.2, .72, 4), '#fff', [0, 1.08, -.72], [-1.25, 0, 0]], [box(.5, .34, .8), '#fff', [0, .42, .14]]],
  [[ball(.36), '#fff', [0, .96, .14], [0, 0, 0], [.85, .72, 1.1]], [cone(.4, 1.05, 7), '#fff', [0, .92, .76], [1.45, 0, 0], [1.1, 1, 1.1]], [cone(.22, .85, 4), '#fff', [.12, 1.12, -.76], [-1.2, 0, 0]], [cone(.22, .85, 4), '#fff', [-.12, 1.12, -.76], [-1.2, 0, 0]], [box(.56, .42, 1), '#fff', [0, .44, .1]], [box(.86, .04, .22), '#fff', [0, 1.36, -.98]]],
].map(merge);
const beaconG = [merge([[ball(.12), '#2f6bff', [.2, 1.12, -.86]]]), merge([[ball(.12), '#ff2f3f', [-.2, 1.12, -.86]]])];
export function makeBike(tier, color, cop) {
  const g = new THREE.Group(), add = (q, m) => { const o = new THREE.Mesh(q, m); o.castShadow = true; g.add(o); return o; };
  add(frameG, SHINY); add(glowG, GLOW).castShadow = false; add(PAINT[tier], new THREE.MeshPhysicalMaterial({ color, roughness: .25, clearcoat: 1, clearcoatRoughness: .1, metalness: .1 }));
  const wf = add(wheelG, SHINY), wb = add(wheelG, SHINY); wf.position.set(0, .46, .93); wb.position.set(0, .46, -.78); g.userData = { wf, wb }; if (cop) g.userData.be = beaconG.map(q => add(q, GLOW)); return g;
}

// ---- hand weapons: the grip is at the origin and the weapon points down (-y)
const WG = {
  bat: () => [[cyl(.05, .1, 1.25, 10), '#c98a4b', [0, -.6, 0], [Math.PI, 0, 0]], [cyl(.055, .055, .28, 8), '#3a2a1e', [0, -.08, 0]], [ball(.1, 10, 6), '#c98a4b', [0, -1.22, 0]]],
  bar: () => [[cyl(.05, .05, 1.35, 7), '#d8343b', [0, -.62, 0]], [tor(.13, .05, 6, 10, 3.2), '#d8343b', [.13, -1.28, 0], [0, 0, Math.PI]], [box(.12, .22, .04), '#e6ebed', [.26, -1.2, 0]]],
  cable: () => [...Array.from({ length: 9 }, (_, i) => [cyl(.035, .035, .24, 6), '#38c6ff', [Math.sin(i * .9) * .08, -.1 - i * .2, 0], [0, 0, Math.cos(i * .9) * .35]]), [box(.13, .2, .1), '#f3fbfa', [0, -1.95, 0]]],
  keyboard: () => [[box(.5, 1.15, .07), '#2a3238', [0, -.6, 0]], ...Array.from({ length: 24 }, (_, i) => [box(.1, .1, .05), i % 7 ? '#eef3f4' : '#ffd23f', [-.17 + (i % 4) * .115, -.15 - (i / 4 | 0) * .175, .05]])],
  baton: () => [[cyl(.05, .06, 1.05, 9), '#15181d', [0, -.5, 0]], [cyl(.04, .04, .25, 8), '#15181d', [.12, -.2, 0], [0, 0, Math.PI / 2]]],
};
const wg = {}; export const makeWeapon = k => { const o = new THREE.Mesh(wg[k] ??= merge(WG[k]()), SHINY); o.castShadow = true; return o; };

const WH = (w, l, r = .42) => [-1, 1].flatMap(a => l.map(z => [cyl(r, r, .3, 14), '#16181c', [a * (w / 2 - .12), r, z], [0, 0, Math.PI / 2]]));
const lights = (w, y, l) => [-1, 1].flatMap(a => [[box(.36, .2, .06), '#fff7cf', [a * (w / 2 - .32), y, l / 2 + .02]], [box(.36, .18, .06), '#ff2f2f', [a * (w / 2 - .32), y, -l / 2 - .02]]]);
const CAR = {
  car: { paint: [[box(1.95, .62, 4.3), '#fff', [0, .72, 0]], [box(1.6, .1, 1.7), '#fff', [0, 1.52, -.25]]], det: [[box(1.66, .5, 2.1), '#1d2a33', [0, 1.24, -.25]], [box(1.98, .16, 4.4), '#2a3238', [0, .42, 0]], ...WH(1.95, [1.35, -1.35])], glow: lights(1.95, .78, 4.3) },
  van: { paint: [[box(2.2, 1.7, 5.4), '#fff', [0, 1.5, -.05]], [box(2.1, .5, .5), '#fff', [0, .85, 2.7]]], det: [[box(2.0, .7, .1), '#1d2a33', [0, 1.85, 2.66]], [box(2.24, .5, 1), '#1d2a33', [0, 1.85, 1.7]], [box(2.24, .16, 5.5), '#2a3238', [0, .6, 0]], ...WH(2.2, [1.7, -1.7])], glow: lights(2.2, .95, 5.5) },
  truck: { paint: [[box(2.5, 2.3, 2.2), '#fff', [0, 1.75, 3.8]], [box(2.65, .22, 7.4), '#fff', [0, .95, -1.2]]], det: [[box(2.66, 2.6, 7.2), '#eef3f4', [0, 2.35, -1.3]], [box(2.2, .8, .1), '#1d2a33', [0, 2.2, 4.9]], [box(2.5, .2, 9.6), '#2a3238', [0, .66, 0]], ...WH(2.6, [3.7, -1.6, -2.8, -4], .5)], glow: lights(2.5, 1, 9.9) },
};
const cg = {}, paints = ['#e23b3b', '#2f8fe8', '#ffd23f', '#2fae66', '#f3fbfa', '#ff7a2f', '#8a5cf0', '#2a3238'].map(color => new THREE.MeshPhysicalMaterial({ color, roughness: .3, clearcoat: 1 })); let sides;
export function makeCar(kind, hue) {
  const G = cg[kind] ??= Object.fromEntries(Object.entries(CAR[kind]).map(([k, p]) => [k, merge(p)])), g = new THREE.Group(); for (const [q, m] of [[G.paint, paints[hue * paints.length | 0]], [G.det, LIT], [G.glow, GLOW]]) { const o = new THREE.Mesh(q, m); o.castShadow = m !== GLOW; g.add(o); }
  if (kind === 'truck') { sides ??= ['FIBRE EXPRESS', 'rm -rf TRANSPORT', 'KERNEL PANIC & CO', '127.0.0.1 LOGISTICS'].map((s, i) => new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(1024, 320, (c, w, h) => { c.fillStyle = ['#14505c', '#7a3df0', '#d8232a', '#ff7a2f'][i]; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 150; do c.font = `${f}px "Lilita One", sans-serif`; while (c.measureText(s).width > w - 80 && (f -= 6)); c.fillText(s, w / 2, h / 2); }) })); const m = sides[hue * 977 % 4 | 0]; for (const a of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.1), m); p.position.set(a * 1.35, 2.4, -1.3); p.rotation.y = a * Math.PI / 2; g.add(p); } const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .76), m); p.position.set(0, 2.6, -4.93); p.rotation.y = Math.PI; g.add(p); }
  return g;
}
let gnuG; export function makeGnu() { // body faces +z
  gnuG ??= [merge([[ball(.62), '#7a5a43', [0, 1.25, -.1], [0, 0, 0], [.8, .85, 1.45]], [ball(.5), '#6a4c38', [0, 1.5, .62], [0, 0, 0], [.85, .95, .9]], [ball(.32), '#5b402f', [0, 1.5, 1.25], [.5, 0, 0], [.75, .75, 1.4]], [ball(.2), '#d9b18c', [0, 1.28, 1.58]], [cone(.2, .6, 7), '#e8dcc4', [0, .95, 1.4], [Math.PI, 0, 0]], ...[-1, 1].flatMap(s => [[tor(.26, .06, 7, 12, 3.6), '#efe3c0', [s * .36, 1.95, 1.0], [0, s * .3, s > 0 ? -.6 : .5]], [ball(.09, 8, 6), '#fff', [s * .2, 1.66, 1.4]], [ball(.045, 6, 5), '#111', [s * .21, 1.67, 1.48]]]), [cyl(.04, .02, .8, 5), '#4a3325', [0, 1.1, -1.05], [.4, 0, 0]]]), merge([[cyl(.1, .08, .95, 7), '#5b402f', [0, -.42, 0]], [cyl(.1, .1, .12, 7), '#22262b', [0, -.86, 0]]])];
  const g = new THREE.Group(), b = new THREE.Mesh(gnuG[0], LIT); b.castShadow = true; g.add(b); g.userData.legs = [[-.3, .55], [.3, .55], [-.3, -.6], [.3, -.6]].map(([x, z]) => { const l = new THREE.Mesh(gnuG[1], LIT); l.position.set(x, .92, z); g.add(l); return l; }); return g;
}
const IT = { cash: () => [[cyl(.55, .55, .14, 26), '#ffd23f', [0, 0, 0], [Math.PI / 2, 0, 0]], [cyl(.42, .42, .17, 26), '#ffb020', [0, 0, 0], [Math.PI / 2, 0, 0]], [box(.12, .5, .22), '#fff6c9']], nitro: () => [[cyl(.28, .28, .9, 14), '#2f8fe8'], [ball(.28), '#2f8fe8', [0, .45, 0]], [cyl(.09, .09, .3, 8), '#c9d3d6', [0, .8, 0]], [cyl(.29, .29, .22, 14), '#fff']], coffee: () => [[cyl(.42, .32, .7, 18), '#fff'], [cyl(.36, .36, .04, 18), '#5a3520', [0, .35, 0]], [tor(.2, .06, 7, 14), '#fff', [.48, 0, 0]]], wrench: () => [[box(.18, 1, .12), '#c9d3d6'], [tor(.24, .1, 6, 12, 4.4), '#c9d3d6', [0, .66, 0], [0, 0, -.65]], [tor(.17, .09, 6, 12), '#c9d3d6', [0, -.6, 0]]] };
const PO = {
  barrel: () => [[cyl(.55, .55, 1.4, 16), '#ff7a2f', [0, .7, 0]], [cyl(.57, .57, .25, 16), '#fff', [0, .45, 0]], [cyl(.57, .57, .25, 16), '#fff', [0, .98, 0]]],
  rack: () => [[box(1, 2, 1), '#24343c', [0, 1, 0]], ...[0, 1, 2, 3].map(i => [box(1.04, .3, 1.04), '#3b525c', [0, .35 + i * .45, 0]]), [box(.2, .1, 1.1), '#3dff8b', [-.25, 1.25, 0]], [box(.2, .1, 1.1), '#ffd23f', [.2, .8, 0]]],
  rock: () => [[ico(1), '#8d8f94', [0, .5, 0], [.3, .8, 0], [1, .9, 1]], [ico(.5), '#a8aaaf', [.8, .2, .3]]],
  stump: () => [[cyl(.6, .75, 1, 10), '#6e4a2c', [0, .5, 0]], [cyl(.55, .55, .05, 10), '#e0b780', [0, 1.02, 0]]],
  sign: () => [[cyl(.09, .09, 2.2, 7), '#c9d3d6', [0, 1.1, 0]], [cyl(.62, .62, .08, 3), '#e23b3b', [0, 2.2, 0], [Math.PI / 2, 0, 0]], [cyl(.4, .4, .1, 3), '#fff', [0, 2.2, 0], [Math.PI / 2, 0, 0]]],
  snowman: () => [[ball(.75), '#fff', [0, .6, 0]], [ball(.52), '#fff', [0, 1.55, 0]], [ball(.36), '#fff', [0, 2.25, 0]], [cone(.09, .5, 6), '#ff9b1a', [0, 2.25, -.5], [-Math.PI / 2, 0, 0]], [cyl(.28, .28, .4, 12), '#22262b', [0, 2.7, 0]]],
};
export const makePost = k => { const o = new THREE.Mesh(wg['p' + k] ??= merge(PO[k]()), LIT); o.castShadow = true; return o; };
const haloM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), haloG = new THREE.RingGeometry(.8, 1.05, 30).rotateX(-Math.PI / 2);
export function makeItem(k) { const g = new THREE.Group(); let o; if (IT[k]) o = new THREE.Mesh(wg['i' + k] ??= merge(IT[k]()), SHINY); else { o = makeWeapon(k); o.geometry = wg['i' + k] ??= o.geometry.clone().translate(0, .6, 0); o.rotation.z = .6; } o.position.y = 1.2; const h = new THREE.Mesh(haloG, haloM); h.position.y = .06; g.add(o, h); g.userData.o = o; return g; }
