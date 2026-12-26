// Cars with real proportions: an extruded body, a dark glass house, wheels and lamps. Invented models, no brand.
import * as THREE from 'three';
import { merge } from '../../moto/js/world.js';
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, h, n = 18) => new THREE.CylinderGeometry(a, a, h, n).rotateZ(Math.PI / 2);
// side views, metres: x forward, y up
const B = [
  { L: 4.3, W: 1.76, body: [[-2.1, .32], [-2.14, .78], [-2.02, .95], [-1.1, .98], [1.0, .93], [1.9, .8], [2.12, .62], [2.12, .32]], cab: [[-1.75, .95], [-1.15, 1.4], [.1, 1.43], [.98, .92]], w: [-1.3, 1.32, .32] },
  { L: 3.9, W: 1.72, body: [[-1.92, .32], [-1.96, .8], [-1.88, 1.0], [.9, .96], [1.7, .82], [1.92, .6], [1.92, .32]], cab: [[-1.86, .98], [-1.62, 1.44], [.05, 1.48], [.88, .95]], w: [-1.22, 1.2, .31] },
  { L: 4.4, W: 1.84, body: [[-2.15, .42], [-2.2, .9], [-2.1, 1.1], [1.0, 1.06], [2.0, .96], [2.18, .7], [2.18, .42]], cab: [[-2.05, 1.08], [-1.8, 1.62], [.2, 1.66], [1.0, 1.05]], w: [-1.36, 1.34, .37] },
  { L: 7.4, W: 2.2, body: [[-3.65, .5], [-3.65, 2.85], [2.0, 2.85], [2.0, 1.2], [3.55, 1.15], [3.66, .5]], cab: [[1.98, 1.15], [1.98, 2.35], [2.75, 2.3], [3.42, 1.15]], w: [-2.3, 2.4, .46] },
];
const PAINT = ['#d9dcdf', '#20242a', '#8d949b', '#9c1f22', '#23456b', '#e8e6df', '#5b6a5a', '#c7a24a', '#3c4048'].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .38, metalness: .25, clearcoat: 1, clearcoatRoughness: .12 }));
const GLASS = new THREE.MeshStandardMaterial({ color: '#0d1318', roughness: .1, metalness: .2 }), DARK = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .2 }), LAMP = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), LAMPN = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, color: new THREE.Color(3.4, 3.4, 3.4) }), C = [];
const ext = (pts, w, b, soft) => { const s = new THREE.Shape((soft ? [pts[0], ...new THREE.CatmullRomCurve3(pts.slice(1, -1).map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal').getPoints(26).map(p => [p.x, p.y]), pts[pts.length - 1]] : pts).map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: w - b * 2, bevelEnabled: true, bevelSize: b * .6, bevelThickness: b, bevelSegments: 3, curveSegments: 4 }); g.translate(0, 0, -(w - b * 2) / 2); g.rotateY(-Math.PI / 2); return g; }; // forward becomes +z
function parts(i) {
  if (C[i]) return C[i]; const b = B[i], [z0, z1, r] = b.w, hw = b.W / 2, top = b.cab[1][1], front = Math.max(...b.body.map(p => p[0])), back = Math.min(...b.body.map(p => p[0])), y = b.body[0][1], D = [];
  for (const z of [z0, z1]) for (const s of [-1, 1]) { D.push([cyl(r, .22), '#15171a', [s * (hw - .1), r, z]], [cyl(r * .62, .235), '#aeb5ba', [s * (hw - .1), r, z]], [cyl(r * .18, .25), '#3a3f44', [s * (hw - .1), r, z]], [cyl(r + .07, .1), '#0b0c0e', [s * (hw - .04), r + .02, z]]); }
  D.push([box(b.W * .94, .16, .1), '#1a1d20', [0, y + .1, front + .02]], [box(b.W * .94, .16, .1), '#1a1d20', [0, y + .1, back - .02]], [box(b.W * .5, .14, .06), '#0f1113', [0, y + .34, front + .02]], [box(.46, .1, .03), '#f2f2ee', [0, y + .13, front + .08]], [box(.46, .1, .03), '#f2f2ee', [0, y + .3, back - .06]]);
  for (const s of [-1, 1]) D.push([box(.16, .11, .1), '#22262a', [s * (hw + .07), top - .46, b.cab[3][0] - .28]]); if (i < 3) for (const s of [-1, 1]) D.push([box(.014, .5, .02), '#15181b', [s * (hw + .004), .72, -.35]], [box(.03, .025, .14), '#c6ccd0', [s * (hw + .01), .83, -.55]]);
  const lamp = []; for (const s of [-1, 1]) lamp.push([box(.34, .13, .06), '#fff6de', [s * (hw - .28), y + .36, front - .02]], [box(.3, .13, .06), '#d3202a', [s * (hw - .24), y + .46, back + .01]]);
  const roof = i < 3 ? ext([[b.cab[1][0] - .05, top - .03], [b.cab[1][0] + .06, top + .075], [(b.cab[1][0] + b.cab[2][0]) / 2, top + .13], [b.cab[2][0] - .08, top + .085], [b.cab[2][0] + .08, top - .01]], b.W - .24, .05) : null;
  return C[i] = { body: ext(b.body, b.W, .1, i < 3), cab: ext(i < 3 ? [b.cab[0], ...new THREE.CatmullRomCurve3([b.cab[0], b.cab[1], [(b.cab[1][0] + b.cab[2][0]) / 2, top + .05], b.cab[2], b.cab[3]].map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal').getPoints(22).slice(1, -1).map(p => [p.x, p.y]), b.cab[3]] : b.cab, b.W - (i < 3 ? .22 : .1), .08), roof, det: merge(D), lamp: merge(lamp) };
}
export function makeAuto(i, hue, night) { const g = new THREE.Group(), q = parts(i), m = PAINT[hue * PAINT.length | 0], a = (geo, mat) => { const o = new THREE.Mesh(geo, mat); o.castShadow = mat !== LAMP && mat !== LAMPN; o.receiveShadow = true; g.add(o); }; a(q.body, m); a(q.cab, GLASS); if (q.roof) a(q.roof, m); a(q.det, DARK); a(q.lamp, night ? LAMPN : LAMP); return g; }
// a stretch of parked cars, drawn together. L: [body, hue, matrix]
export function parkAutos(L) {
  const g = new THREE.Group(), by = {}; for (const q of L) (by[q[0]] ??= []).push(q); const c = new THREE.Color();
  for (const i in by) { const q = parts(+i), A = by[i]; for (const [geo, m, paint] of [[q.body, PARKED, 1], [q.cab, GLASS], [q.roof, PARKED, 1], [q.det, DARK], [q.lamp, LAMP]]) { if (!geo) continue; const o = new THREE.InstancedMesh(geo, m, A.length); A.forEach((a, k) => { o.setMatrixAt(k, a[2]); if (paint) o.setColorAt(k, c.copy(PAINT[a[1] * PAINT.length | 0].color)); }); o.castShadow = geo === q.body || geo === q.cab; o.receiveShadow = true; o.computeBoundingSphere(); g.add(o); } }
  return g;
}
const PARKED = new THREE.MeshStandardMaterial({ roughness: .32, metalness: .25 });
