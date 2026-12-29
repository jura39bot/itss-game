// The sky: a graded dome with a sun, soft clouds or stars, and hills on the horizon. The light reflected in the windows is taken from it.
import * as THREE from 'three';
const C = c => new THREE.Color(c);
export const SKIES = {
  day: { top: '#2a78d6', mid: '#86bdf0', hor: '#dcebf2', low: '#7fb9cf', hill: '#8fb0c4', hillH: .055, sun: '#fff1d2', at: [-.55, .95, .28], si: 3.5, hemi: ['#dcebff', '#d9b892', 1.75], fog: '#cfe2ee', far: 1500, env: .55, cloud: .75, exp: 1.0 },
  mist: { top: '#6f93b4', mid: '#c0d2de', hor: '#f4e6d2', low: '#cfd6d6', hill: '#93a5b2', hillH: .16, sun: '#ffe2b8', at: [.62, .72, .35], si: 2.9, hemi: ['#e4ecf6', '#b8ab96', 1.95], fog: '#dcdfdd', far: 900, env: .6, cloud: .5, exp: 1.0 },
  dusk: { top: '#3a4a98', mid: '#e07f80', hor: '#ffc27a', low: '#e79a6c', hill: '#7a4f78', hillH: .13, sun: '#ffb46a', at: [-.7, .52, .5], si: 3.6, hemi: ['#e6c4e0', '#d08a68', 1.7], fog: '#eaa584', far: 1100, env: .55, cloud: .85, exp: 1.02 },
  night: { top: '#050818', mid: '#131a42', hor: '#4a3476', low: '#232052', hill: '#10122c', hillH: .1, sun: '#a9bcff', at: [.5, .85, .3], si: 1.6, hemi: ['#a9b3f4', '#8a6a9a', 1.9], fog: '#251f4c', far: 900, env: .5, cloud: .35, stars: 1, exp: 1.12 },
};
export function dome(K) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { top: { value: C(K.top) }, mid: { value: C(K.mid) }, hor: { value: C(K.hor) }, low: { value: C(K.low) }, hill: { value: C(K.hill) }, sun: { value: C(K.sun) }, sd: { value: new THREE.Vector3(...K.at).normalize() }, hh: { value: K.hillH }, cl: { value: K.cloud }, st: { value: K.stars || 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: `varying vec3 v; uniform vec3 top, mid, hor, low, hill, sun, sd; uniform float hh, cl, st, t; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float N(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); } float F(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * N(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main(){ vec3 d = normalize(v); float y = d.y; vec3 c = y > 0. ? mix(hor, mid, smoothstep(0., .22, y)) : low; c = mix(c, top, smoothstep(.12, .75, y)); float s = max(dot(d, sd), 0.); c += sun * (pow(s, 7.) * .16 + pow(s, 90.) * .4); c += sun * smoothstep(.9994, .9997, s) * (st > .5 ? 1.6 : 6.);
      if (st > .5 && y > .02) { vec2 q = vec2(atan(d.x, d.z) * 90., y * 130.); vec2 i = floor(q), f = fract(q) - .5; float r = h(i); c += step(.965, r) * smoothstep(.22, .0, length(f + (vec2(h(i + 3.), h(i + 9.)) - .5) * .5)) * (.4 + .6 * sin(t * 2. + r * 90.) * .5 + .3) * smoothstep(.02, .3, y); }
      if (y > .015) { vec2 p = d.xz / (y + .16) * 1.5 + t * .006; float n = F(p), k = smoothstep(.5, .78, n) * cl * smoothstep(.015, .16, y), lit = clamp(.55 + (F(p + sd.xz * .22) - n) * -2.2, 0., 1.); c = mix(c, mix(mix(mid, hor, .4) * .82, mix(vec3(1.), sun, .5) * (st > .5 ? .28 : 1.12), lit), k * .9); }
      if (y > -.02 && y < hh * 1.6) { float a = atan(d.x, d.z), h1 = hh * (.45 + .75 * F(vec2(a * 2.2 + 3., 1.)) + .22 * F(vec2(a * 9., 4.))), h2 = hh * .62 * (.35 + .9 * F(vec2(a * 3.1 + 20., 2.)) + .2 * F(vec2(a * 14., 9.)));  c = mix(c, mix(hor, hill, .55), smoothstep(h1 + .002, h1 - .002, y)); c = mix(c, mix(hor, hill, .95), smoothstep(h2 + .002, h2 - .002, y)); }
      gl_FragColor = vec4(c, 1.); }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), m); o.renderOrder = 5; /* last: only where the sky shows, it is dear to compute */ o.frustumCulled = false; return o;
}
export function envOf(R, K) { const s = new THREE.Scene(), d = dome(K); d.scale.setScalar(.1); s.add(d); const g = new THREE.PMREMGenerator(R), t = g.fromScene(s, .02, 1, 200).texture; d.geometry.dispose(); d.material.dispose(); g.dispose(); return t; }
