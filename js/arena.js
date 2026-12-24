import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { L, W, GOAL, GOALH } from './sim.js';
const tex = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// The pitch is a printed circuit board: copper traces under white silkscreen markings.
const pcb = logo => tex(3072, Math.round(3072 * W / L), (c, w, h) => { c.scale(1.5, 1.5); w /= 1.5; h /= 1.5;
  const k = w / (2 * L), X = x => (x + L) * k, Z = z => (z + W) * k;
  for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#1f9a50' : '#27aa5a'; c.fillRect(i * w / 15, 0, w / 15 + 1, h); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 130; i++) { let x = R() * w, y = R() * h; c.strokeStyle = i % 6 ? 'rgba(98,214,128,.5)' : 'rgba(255,196,84,.55)'; c.lineWidth = i % 6 ? 4 : 5; c.beginPath(); c.moveTo(x, y); const v = [[x, y]]; let a = (R() * 8 | 0) * Math.PI / 4; for (let j = 0; j < 4; j++) { const l = 40 + R() * 150; x += Math.cos(a) * l; y += Math.sin(a) * l; c.lineTo(x, y); a += (R() < .5 ? 1 : -1) * Math.PI / 4; } v.push([x, y]); c.stroke(); for (const [vx, vy] of v) { c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(vx, vy, 9, 0, 7); c.fill(); c.fillStyle = '#12633a'; c.beginPath(); c.arc(vx, vy, 4, 0, 7); c.fill(); } }
  c.strokeStyle = c.fillStyle = '#f7fff6'; c.lineWidth = 9; c.strokeRect(10, 10, w - 20, h - 20); c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w / 2, h - 10); c.stroke();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h / 2, 6.4 * k, 0, 7); c.fill(); c.strokeStyle = '#fa5b35'; c.lineWidth = 16; c.beginPath(); c.arc(w / 2, h / 2, 6.4 * k, 0, 7); c.stroke(); c.strokeStyle = '#f7fff6'; c.lineWidth = 9;
  { const lw = 8.8 * k, lh = lw * 35 / 177, r = .78 * k, x0 = w / 2 - (lw + r * 2 + .3 * k) / 2; c.fillStyle = '#fa5b35'; c.beginPath(); c.arc(x0 + r, h / 2, r, 0, 7); c.fill(); if (logo) c.drawImage(logo, x0 + r * 2 + .3 * k, h / 2 - lh * .42, lw, lh); c.fillStyle = '#f7fff6'; }
  for (const s of [-1, 1]) { c.strokeRect(Math.min(X(s * L), X(s * (L - 10))), Z(-11), 10 * k, 22 * k); c.beginPath(); c.arc(X(s * (L - 10)), Z(0), 3.4 * k, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); c.beginPath(); c.arc(X(s * (L - 7)), Z(0), 8, 0, 7); c.fill(); }
  c.font = '700 26px monospace'; c.fillStyle = 'rgba(247,255,246,.75)'; [['R42', 200, 70], ['U1  PENGUIN-CTRL', 560, 1180], ['C7', 1500, 70], ['ITSS REV 1.0', 1250, 1165], ['GND', 1880, 70], ['5V', 90, 1165]].forEach(v => c.fillText(...v));
});
const front = tint => tex(256, 768, (c, w, h) => {
  c.fillStyle = '#1b2126'; c.fillRect(0, 0, w, h); c.fillStyle = tint; c.fillRect(0, 0, w, 26);
  let y = 40; while (y < h - 50) { const u = [28, 28, 56, 84][R() * 4 | 0]; c.fillStyle = ['#39444b', '#2c353b', '#4a565e', '#232a2f'][R() * 4 | 0]; c.fillRect(16, y, w - 32, u - 5); c.fillStyle = 'rgba(0,0,0,.4)'; if (u > 50) for (let x = 30; x < w - 60; x += 26) c.fillRect(x, y + 7, 20, u - 19); else for (let x = 60; x < w - 70; x += 9) c.fillRect(x, y + 6, 4, u - 17); c.fillStyle = '#8b9aa3'; c.fillRect(19, y + 4, 5, u - 13); c.fillRect(w - 24, y + 4, 5, u - 13); y += u; }
});
export function buildArena(scene, logo) {
  const A = {}, box = new THREE.BoxGeometry(1, 1, 1), std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...o });
  const mesh = (g, m, p, s = [1, 1, 1], shadow) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.castShadow = !!shadow; o.receiveShadow = true; scene.add(o); return o; };
  const tiles = tex(256, 256, (c, w) => { c.fillStyle = '#b9ccd0'; c.fillRect(0, 0, w, w); c.fillStyle = '#a4bbc0'; for (let x = 20; x < w - 10; x += 24) for (let y = 20; y < w - 10; y += 24) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } c.strokeStyle = '#7f9aa0'; c.lineWidth = 7; c.strokeRect(0, 0, w, w); });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(66, 42);
  mesh(new THREE.PlaneGeometry(198, 126), std('#fff', { map: tiles }), [0, -.42, 0]).rotation.x = -Math.PI / 2;
  mesh(box, std('#17663c'), [0, -.22, 0], [2 * L + 1, .4, 2 * W + 1]);
  mesh(new THREE.PlaneGeometry(2 * L, 2 * W), std('#fff', { map: pcb(logo), roughness: .5 }), [0, 0, 0]).rotation.x = -Math.PI / 2;
  // Glass barrier with a light strip.
  const glass = new THREE.MeshStandardMaterial({ color: '#bff4ff', transparent: true, opacity: .16, roughness: .1, depthWrite: false }), strip = new THREE.MeshBasicMaterial({ color: '#ffe27a' });
  for (const s of [-1, 1]) {
    mesh(box, glass, [0, .55, s * (W + .3)], [2 * L + 1, 1.1, .12]); mesh(box, strip, [0, 1.13, s * (W + .3)], [2 * L + 1, .09, .16]);
    for (const q of [-1, 1]) { const z = (W + GOAL) / 2 + .1; mesh(box, glass, [s * (L + .3), .55, q * z], [.12, 1.1, W - GOAL]); mesh(box, strip, [s * (L + .3), 1.13, q * z], [.16, .09, W - GOAL]); }
  }
  // Goals: an open rack whose net is woven from patch cables.
  const net = tex(256, 256, (c, w) => { ['#ffd23f', '#ff7a2f', '#38c6ff', '#ffffff'].forEach((k, i) => { c.strokeStyle = k; c.lineWidth = 9; for (let x = i * 32; x < w * 2; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x - w, w); c.stroke(); c.beginPath(); c.moveTo(x - w, 0); c.lineTo(x, w); c.stroke(); } }); }); net.wrapS = net.wrapT = THREE.RepeatWrapping;
  const nm = (x, y) => { const t = net.clone(); t.repeat.set(x, y); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, alphaTest: .4, side: 2, roughness: .7 }); };
  const F = (i, o) => { o.userData.p = o.position.clone(); A.frames[i].push(o); return o; }, Nn = (i, o) => { A.nets[i].push(o.material); return F(i, o); };
  A.goalLights = []; A.frames = [[], []]; A.nets = [[], []]; A.jolt = [0, 0]; A.burn = [0, 0]; A.burnt = [0, 0];
  const soot = new THREE.Color('#2a211c'), clean = new THREE.Color('#fff'); A.fireLight = new THREE.PointLight('#ff7a2f', 0, 26, 1.4); A.fireLight.position.y = 2; scene.add(A.fireLight);
  for (const s of [-1, 1]) {
    const post = std('#f4f7f8', { metalness: .3, roughness: .3 }), x = s * (L + .15), D = 1.9, gi = s < 0 ? 0 : 1, gl = new THREE.MeshBasicMaterial({ color: s < 0 ? '#ffd23f' : '#a66bff' }); A.goalLights.push(gl);
    for (const q of [-1, 1]) { F(gi, mesh(box, post, [x, GOALH / 2, q * (GOAL + .15)], [.34, GOALH, .34], true)); mesh(box, gl, [x - s * .19, GOALH / 2, q * (GOAL + .15)], [.05, GOALH * .9, .1]); mesh(box, post, [x + s * D, GOALH / 2, q * (GOAL + .15)], [.18, GOALH, .18], true); Nn(gi, mesh(new THREE.PlaneGeometry(D, GOALH), nm(1.2, 2), [x + s * D / 2, GOALH / 2, q * (GOAL + .15)])); }
    F(gi, mesh(box, post, [x, GOALH + .15, 0], [.34, .34, GOAL * 2 + .64], true)); F(gi, mesh(box, gl, [x - s * .19, GOALH + .15, 0], [.05, .1, GOAL * 2]));
    const b = Nn(gi, mesh(new THREE.PlaneGeometry(GOAL * 2 + .3, GOALH), nm(4, 2), [x + s * D, GOALH / 2, 0])); b.rotation.y = Math.PI / 2; const r = Nn(gi, mesh(new THREE.PlaneGeometry(D, GOAL * 2 + .3), nm(1.2, 4), [x + s * D / 2, GOALH + .1, 0])); r.rotation.x = -Math.PI / 2;
  }
  // Blood stains, recycled oldest first.
  const splat = tex(128, 128, c => { c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const a = R() * 6.28, d = R() ** 1.6 * 48, q = 15 * (1 - d / 60) + 2; c.beginPath(); c.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, q, 0, 7); c.fill(); } c.beginPath(); c.arc(64, 64, 24, 0, 7); c.fill(); }), SN = 90;
  const stains = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: splat, color: '#b30d1a', transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), SN), so = new THREE.Object3D(); let si = 0; stains.frustumCulled = false; scene.add(stains);
  A.clearStains = () => { so.scale.setScalar(0); so.updateMatrix(); for (let i = 0; i < SN; i++) stains.setMatrixAt(i, so.matrix); stains.instanceMatrix.needsUpdate = true; }; A.clearStains();
  A.stain = (x, z, s) => { so.position.set(Math.max(-L + .5, Math.min(L - .5, x)), .015 + si * .0002, Math.max(-W + .5, Math.min(W - .5, z))); so.rotation.y = Math.random() * 6; so.scale.setScalar(s); so.updateMatrix(); stains.setMatrixAt(si, so.matrix); si = (si + 1) % SN; stains.instanceMatrix.needsUpdate = true; };
  // Stands made of server racks, LEDs and penguin fans.
  const racks = []; const row = (n, f) => { for (let i = 0; i < n; i++) racks.push(f(i)); };
  const nx = Math.ceil((2 * L + 12) / 1.62), nz = Math.ceil((2 * W + 3) / 1.62), at = (i, n) => (i - (n - 1) / 2) * 1.62;
  row(nx, i => ({ x: at(i, nx), y: -.4, z: -W - 3.2, r: 0 })); row(nx, i => ({ x: at(i, nx), y: 2.2, z: -W - 6.4, r: 0 })); row(nx + 4, i => ({ x: at(i, nx + 4), y: 4.8, z: -W - 9.8, r: 0 }));
  for (const s of [-1, 1]) { row(nz, i => ({ x: s * (L + 5.6), y: -.4, z: at(i, nz) - 1, r: -s * Math.PI / 2 })); row(nz + 2, i => ({ x: s * (L + 9), y: 2.2, z: at(i, nz + 2) - 1, r: -s * Math.PI / 2 })); }
  const H = 4.6, tints = ['#ffd23f', '#38c6ff', '#ff7a2f', '#a66bff'], o = new THREE.Object3D(), side = std('#242c32');
  tints.forEach((t, k) => { const mine = racks.filter((_, i) => i % 4 === k), im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.54, H, 1.7), [side, side, std('#323d44'), side, std('#fff', { map: front(t), roughness: .45 }), side], mine.length); mine.forEach((r, i) => { o.position.set(r.x, r.y + H / 2, r.z); o.rotation.set(0, r.r, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.receiveShadow = true; scene.add(im); });
  for (const [y, z] of [[2.2, 6.4], [4.8, 9.8]]) mesh(box, std('#5d767c'), [0, y - 1.5, -W - z], [(nx + 5) * 1.62, 3, 1.72]);
  const N = racks.length * 9; A.leds = new THREE.InstancedMesh(new THREE.PlaneGeometry(.13, .08), new THREE.MeshBasicMaterial({ toneMapped: false }), N); let n = 0;
  for (const r of racks) for (let j = 0; j < 9; j++) { const u = (R() - .5) * 1.1, sn = Math.sin(r.r), cs = Math.cos(r.r); o.position.set(r.x + u * cs + .88 * sn, r.y + .5 + R() * 3.7, r.z - u * sn + .88 * cs); o.rotation.set(0, r.r, 0); o.scale.setScalar(1); o.updateMatrix(); A.leds.setMatrixAt(n, o.matrix); A.leds.setColorAt(n++, new THREE.Color('#3dff8b')); } scene.add(A.leds);
  const paint = (g, c) => { const k = new THREE.Color(c), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set([k.r, k.g, k.b], i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }, E = (r, sx, sy, sz, x, y, z, c) => paint(new THREE.SphereGeometry(r, 12, 9).scale(sx, sy, sz).translate(x, y, z), c);
  const fan = mergeGeometries([E(.42, 1, 1.35, .9, 0, .5, 0, '#17191f'), E(.36, .85, 1.15, .7, 0, .42, .18, '#fbfaf4'), E(.34, 1, 1, 1, 0, 1.15, 0, '#17191f'), E(.1, 1, 1, .6, -.13, 1.22, .29, '#fff'), E(.1, 1, 1, .6, .13, 1.22, .29, '#fff'), E(.045, 1, 1, 1, -.12, 1.22, .36, '#000'), E(.045, 1, 1, 1, .12, 1.22, .36, '#000'), E(.12, 1, .5, 1.2, 0, 1.08, .36, '#ff9b1a'), paint(new THREE.TorusGeometry(.33, .09, 8, 16).rotateX(Math.PI / 2).translate(0, .9, 0), '#ffffff')]);
  const seats = racks.filter(() => R() < .42); A.fans = seats.map((r, i) => ({ x: r.x + (R() - .5) * .5, y: r.y + H, z: r.z + (r.r ? 0 : .2), r: r.r + (R() - .5) * .4, p: R() * 6, s: .85 + R() * .4, team: i % 2 }));
  A.crowd = new THREE.InstancedMesh(fan, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), A.fans.length); A.fans.forEach((f, i) => A.crowd.setColorAt(i, new THREE.Color(f.team ? '#e2d0ff' : '#fff0b8'))); A.crowd.frustumCulled = false; scene.add(A.crowd);
  // Cables, trays, fans and the big screen.
  ['#ff7a2f', '#38c6ff', '#ffd23f', '#ff7a2f', '#a66bff'].forEach((c, i) => { for (const s of [-1, 1]) { const p = [[s * (L + 3.5 + i * .25), -.3, W + 4], [s * (L + 3 + i * .3), -.3, 6 + i], [s * (L + 3.6), -.25, 0], [s * (L + 2.9 + i * .25), -.3, -7 - i * .5], [s * (L - 2 + i), -.3, -W - 1.4 - i * .1], [s * 4, -.3, -W - 1.3 - i * .15]].map(v => new THREE.Vector3(...v)); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 60, .1, 6), std(c), [0, 0, 0]); } });
  for (let i = -3; i < 4; i++) { mesh(box, std('#33525a'), [i * 9, 17.5, -14], [1.4, .2, 40]); mesh(box, new THREE.MeshBasicMaterial({ color: '#e9fdff' }), [i * 9 + 4.5, 17.6, -12], [.7, .12, 24]); }
  mesh(new THREE.PlaneGeometry(230, 50), std('#2d7885', { roughness: 1 }), [0, 12, -W - 13]);
  A.scr = document.createElement('canvas'); A.scr.width = 1024; A.scr.height = 320; A.scrT = new THREE.CanvasTexture(A.scr); A.scrT.colorSpace = THREE.SRGBColorSpace;
  mesh(box, std('#141b1f'), [0, 13.1, -W - 11], [17, 5.7, .5]); mesh(new THREE.PlaneGeometry(16.3, 5.1), new THREE.MeshBasicMaterial({ map: A.scrT, toneMapped: false }), [0, 13.1, -W - 10.7]);
  A.screen = (a, s, time, line, big) => { const c = A.scr.getContext('2d'); c.fillStyle = '#0b2a30'; c.fillRect(0, 0, 1024, 320); c.textAlign = 'center'; c.textBaseline = 'middle'; if (big) { c.fillStyle = '#ffd23f'; c.font = '150px "Lilita One", sans-serif'; c.fillText(big, 512, 170, 980); } else { c.font = '46px "Lilita One", sans-serif'; c.fillStyle = '#ffd23f'; c.fillText(a[0], 200, 50); c.fillStyle = '#c39bff'; c.fillText(a[1], 824, 50); c.fillStyle = '#fff'; c.font = '150px "Lilita One", sans-serif'; c.fillText(s[0], 200, 160); c.fillText(s[1], 824, 160); c.font = '86px "Lilita One", sans-serif'; c.fillText(time, 512, 150); c.fillStyle = '#7ff0b0'; c.font = '30px monospace'; c.fillText(line, 512, 285, 990); } A.scrT.needsUpdate = true; };
  A.goals = (dt, t) => { // rattling frames and burning nets
    let lit = 0; for (const i of [0, 1]) { A.jolt[i] = Math.max(0, A.jolt[i] - dt * 1.3); A.burn[i] = Math.max(0, A.burn[i] - dt); const j = A.jolt[i] ** 2 * .3; for (const o of A.frames[i]) o.position.set(o.userData.p.x + Math.sin(t * 70) * j, o.userData.p.y + Math.cos(t * 83) * j * .5, o.userData.p.z); if (A.burn[i] > 0) { A.burnt[i] = Math.min(1, A.burnt[i] + dt * .6); lit = 90 + Math.sin(t * 31) * 30; A.fireLight.position.x = (i ? 1 : -1) * (L - .5); } for (const m of A.nets[i]) m.color.lerpColors(clean, soot, A.burnt[i]); } A.fireLight.intensity = lit; };
  let lt = 0; const pal = ['#3dff8b', '#3dff8b', '#ffd23f', '#38c6ff', '#0d3a22', '#0d3a22'].map(c => new THREE.Color(c)), hot = [new THREE.Color('#ffd23f'), new THREE.Color('#b98cff')], off = new THREE.Color('#111');
  A.update = (t, cheer, team) => {
    if (t - lt > .11 || t < lt) { lt = t; for (let i = 0; i < N; i++) if (cheer ? 1 : Math.random() < .16) A.leds.setColorAt(i, cheer ? ((i + (t * 9 | 0)) % 2 ? hot[team] : off) : pal[Math.random() * 6 | 0]); A.leds.instanceColor.needsUpdate = true; }
    A.fans.forEach((f, i) => { const on = cheer && f.team === team, j = Math.abs(Math.sin(t * (on ? 9 : 2.6) + f.p)) * (on ? 1.1 : .1); o.position.set(f.x, f.y + j, f.z); o.rotation.set(0, f.r, on ? Math.sin(t * 9 + f.p) * .2 : 0); o.scale.setScalar(f.s); o.updateMatrix(); A.crowd.setMatrixAt(i, o.matrix); }); A.crowd.instanceMatrix.needsUpdate = true;
  };
  return A;
}
export const ballTexture = () => tex(512, 256, (c, w, h) => { const im = c.createImageData(w, h), g = (1 + 5 ** .5) / 2, V = []; for (const a of [-1, 1]) for (const b of [-g, g]) V.push([0, a, b], [a, b, 0], [b, 0, a]); const n = Math.hypot(1, g); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y / h * Math.PI, q = x / w * 2 * Math.PI, X = Math.sin(p) * Math.cos(q), Y = Math.cos(p), Z = Math.sin(p) * Math.sin(q), D = V.map(v => (v[0] * X + v[1] * Y + v[2] * Z) / n).sort((a, b) => b - a), dark = D[0] > .925, seam = D[0] - D[1] < .016, i = (y * w + x) * 4; im.data.set(dark ? [28, 34, 44, 255] : seam ? [150, 160, 170, 255] : [255, 255, 255, 255], i); } c.putImageData(im, 0, 0); });
