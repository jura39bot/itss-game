// Small modelling kit: bent shapes, closed tubes through rings, rounded boxes and pipes.
import * as THREE from 'three';
export const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// moves every point of a shape and smooths it again
export function bend(g, f) { const p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { f(v.fromBufferAttribute(p, i)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
// closed tube through rings [y, rx, rz, cx, cz]; k is the squareness (2 is round). Rings are shared, so there is no seam.
export function loft(rings, seg = 18, k = 2) {
  const P = [], I = [], n = rings.length; for (const [y, a, b = a, x = 0, z = 0] of rings) for (let i = 0; i < seg; i++) { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), q = (Math.abs(c) ** k + Math.abs(s) ** k) ** (-1 / k); P.push(x + a * c * q, y, z + b * s * q); }
  const up = rings[0][0] < rings[n - 1][0]; for (let r = 0; r < n - 1; r++) for (let i = 0; i < seg; i++) { const a = r * seg + i, b = r * seg + (i + 1) % seg, c = a + seg, d = b + seg; up ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
  for (const [r, f] of [[0, !up], [n - 1, up]]) { const [y, , , x = 0, z = 0] = rings[r], c = P.length / 3; P.push(x, y, z); for (let i = 0; i < seg; i++) { const a = r * seg + i, b = r * seg + (i + 1) % seg; f ? I.push(c, b, a) : I.push(c, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.userData = { rings: n, seg }; return g;
}
// the same tube lying along z: rings [z, half width, half height, y]
export const hull = (rings, seg = 20, k = 2.6) => loft(rings.map(([z, a, b, y = 0]) => [z, a, b, 0, -y]), seg, k).rotateX(Math.PI / 2);
export function rbox(x, y, z, r = .06, n = 2) { r = Math.min(r, x / 2, y / 2, z / 2); const g = new THREE.BoxGeometry(x, y, z, n * 2, n * 2, n * 2), p = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), q = new THREE.Vector3(), h = [x / 2 - r, y / 2 - r, z / 2 - r], e = [x / 2, y / 2, z / 2]; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [j, a] of ['x', 'y', 'z'].entries()) { const t = v[a] / e[j]; v[a] = Math.sign(t) * (Math.abs(t) > .99 ? e[j] : Math.abs(t) < .01 ? 0 : h[j] + r * (Math.abs(t) * n - (n - 1)) * .7 - (n - 1 - Math.floor(Math.abs(t) * n + .01)) * h[j] / n); } q.set(THREE.MathUtils.clamp(v.x, -h[0], h[0]), THREE.MathUtils.clamp(v.y, -h[1], h[1]), THREE.MathUtils.clamp(v.z, -h[2], h[2])); v.sub(q); if (v.lengthSq() < 1e-9) v.fromBufferAttribute(N, i); v.normalize(); N.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z); } return g; }
export const pipe = (pts, r = .05, n = 16, seg = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, seg);
export const turn = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg);
