import * as THREE from 'three';
import { ROSTER } from './roster.js';

const S = (r, a = 24, b = 18) => new THREE.SphereGeometry(r, a, b);
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .38, clearcoat: .6, clearcoatRoughness: .3, ...o });
const add = (g, geo, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = true; g.add(o); return o; };

const BLACK = '#17191f';
const emblems = {
  ubuntu(c) { c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(Math.cos(i * 2.094) * 30, Math.sin(i * 2.094) * 30, 10, 0, 7); c.fill(); } },
  debian(c) { c.lineWidth = 9; c.beginPath(); for (let a = 0; a < 11; a += .2) c.lineTo(Math.cos(a) * a * 3.2, Math.sin(a) * a * 3.2); c.stroke(); },
  solaris(c) { c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill(); c.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = i * .785; c.beginPath(); c.moveTo(Math.cos(a) * 23, Math.sin(a) * 23); c.lineTo(Math.cos(a) * 37, Math.sin(a) * 37); c.stroke(); } },
  aix(c, own) { c.font = '900 46px sans-serif'; c.fillText('AIX', 0, 2); c.globalCompositeOperation = 'source-over'; c.fillStyle = own ? '#2f6fdb' : '#fff'; for (let y = -18; y < 22; y += 8) c.fillRect(-50, y, 100, 3); },
  hpux(c, own) { c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fill(); c.fillStyle = own ? '#0b6f8a' : '#fff'; c.font = 'italic 900 34px sans-serif'; c.fillText('UX', -2, 2); },
  suse(c) { c.lineWidth = 9; c.beginPath(); for (let a = 0; a < 8; a += .2) c.lineTo(12 + Math.cos(a) * a * 2.7, Math.sin(a) * a * 2.7); c.stroke(); c.beginPath(); c.ellipse(-22, -8, 20, 12, .4, 0, 7); c.fill(); },
  redhat(c) { c.beginPath(); c.ellipse(0, 12, 40, 10, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-24, 10); c.quadraticCurveTo(-20, -26, 0, -20); c.quadraticCurveTo(20, -28, 24, 10); c.fill(); },
  arch(c) { c.beginPath(); c.moveTo(0, -36); c.lineTo(34, 34); c.quadraticCurveTo(0, 8, -34, 34); c.fill(); },
  freebsd(c) { c.beginPath(); c.arc(0, 5, 26, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 8, -16); c.lineTo(s * 30, -34); c.lineTo(s * 25, -6); c.fill(); } },
  windows(c) { ['#ff5a3c', '#7cc62f', '#2f8fe8', '#ffc526'].forEach((k, i) => { c.fillStyle = k; c.fillRect(i % 2 ? 3 : -29, i > 1 ? 3 : -29, 26, 26); }); },
};
export const TEAM = [{ main: '#ffcf24', trim: '#1d2a30' }, { main: '#7a3df0', trim: '#ffffff' }];
function kit(d, team) {
  const own = team === undefined, c1 = own ? d.c1 : TEAM[team].main, c2 = own ? d.c2 : TEAM[team].trim;
  const w = 1024, h = 512, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  c.fillStyle = BLACK; c.fillRect(0, 0, w, h);
  // u=.5 is the front. Canvas y runs from the neck (0) to the feet (512).
  c.fillStyle = '#fbfaf4'; c.beginPath(); c.ellipse(512, 330, 190, 250, 0, 0, 7); c.fill();
  c.fillStyle = c1; c.fillRect(0, 120, w, 230);
  c.fillStyle = c2; c.fillRect(0, 335, w, 18); c.fillRect(0, 114, w, 14);
  c.globalAlpha = .9;
  if (own && d.id === 'aix') for (let y = 150; y < 330; y += 30) c.fillRect(0, y, w, 9);
  else if (own && d.id === 'windows') { c.fillStyle = '#ffffff'; c.globalAlpha = .25; c.fillRect(0, 230, w, 40); }
  else for (const x of [250, 750]) c.fillRect(x - 22, 120, 44, 230);
  c.globalAlpha = 1;
  c.save(); c.translate(512, 232); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineCap = 'round';
  if (!own) { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 88, 0, 7); c.fill(); } // in a match the badge keeps the OS colour
  c.scale(own ? 1.75 : 1.5, own ? 1.75 : 1.5); c.fillStyle = c.strokeStyle = own ? '#fff' : d.c1;
  if (own && d.id === 'windows') c.fillRect(-37, -37, 74, 74); emblems[d.id](c, own); c.restore();
  // Number on the back, wrapped around the seam at u=0/1.
  c.font = '900 170px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = own ? '#fff' : c2; const n = String(ROSTER.indexOf(d) + 1);
  c.fillText(n, 0, 238); c.fillText(n, w, 238);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const PROFILE = [[0, 0], [.36, .02], [.56, .12], [.68, .32], [.7, .52], [.64, .78], [.52, 1.0], [.43, 1.16], [.38, 1.28], [0, 1.36]].map(p => new THREE.Vector2(...p));
const bodyGeo = new THREE.LatheGeometry(new THREE.SplineCurve(PROFILE).getPoints(30).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), 40);
{ // v by height so the kit texture is not stretched by the profile
  const u = bodyGeo.attributes.uv, p = bodyGeo.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) + .5, p.getY(i) / 1.36); }
const headGeo = S(.56, 40, 28);
// The face mask is painted per pixel so its edge stays smooth.
const faceTex = (() => { const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), B = [23, 25, 31], F = [251, 250, 244], mix = v => Math.max(0, Math.min(1, v));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const th = y / h * Math.PI, ph = x / w * Math.PI * 2, X = -Math.cos(ph) * Math.sin(th), Y = Math.cos(th), Z = Math.sin(ph) * Math.sin(th); const e = Math.min(((Math.abs(X) - .29) / .37) ** 2 + ((Y - .1) / .5) ** 2, (X / .52) ** 2 + ((Y + .35) / .44) ** 2), k = Z > 0 ? mix((1.03 - e) / .06) : 0, i = (y * w + x) * 4; for (let j = 0; j < 3; j++) im.data[i + j] = B[j] + (F[j] - B[j]) * k; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const orange = mat('#ff9b1a'), white = mat('#ffffff', { roughness: .15 }), black = mat('#101217', { roughness: .1 }), metal = mat('#c9d3d6', { metalness: .8, roughness: .3 });

const gear = {
  ubuntu(h, m) { add(h, new THREE.TorusGeometry(.545, .06, 12, 40), m.a, [0, .2, 0], [1, 1, 1.6], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { add(h, new THREE.CylinderGeometry(.2, .2, .14, 24), m.b, [s * .58, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2]); add(h, S(.1), m.a, [s * .67, 0, 0], [.4, 1, 1]); } add(h, new THREE.TorusGeometry(.6, .05, 10, 30, Math.PI), m.b); },
  debian(h, m, b) { const pts = []; for (let a = 0; a < 12; a += .3) pts.push(new THREE.Vector3(Math.cos(a) * a * .026, .82 + Math.sin(a) * a * .026, 0)); add(h, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .04, 8), m.a); add(h, new THREE.CylinderGeometry(.03, .03, .2), m.a, [0, .58, 0]); add(b, new THREE.TorusGeometry(.43, .11, 12, 30), m.a, [0, 1.16, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); add(b, new THREE.BoxGeometry(.2, .5, .08), m.a, [.25, .92, .5], [1, 1, 1], [-.25, 0, .15]); },
  solaris(h, m) { for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 3.7; add(h, new THREE.ConeGeometry(.1, .34, 8), i % 2 ? m.a : m.b, [Math.sin(a) * .66, Math.cos(a) * .66, -.08], [1, 1, 1], [0, 0, -a]); } for (const s of [-1, 1]) add(h, S(.19), black, [s * .21, .1, .5], [1.15, .8, .35], [0, s * .3, 0]); add(h, new THREE.BoxGeometry(.9, .06, .05), m.b, [0, .19, .5]); },
  aix(h, m, b) { for (const s of [-1, 1]) add(h, new THREE.TorusGeometry(.17, .03, 6, 4), black, [s * .2, .12, .54], [1.1, 1, 1], [0, 0, Math.PI / 4]); add(h, new THREE.SphereGeometry(.57, 30, 14, 0, 7, 0, 1.25), m.a, [0, .1, 0]); add(h, new THREE.CylinderGeometry(.64, .66, .05, 30), m.a, [0, .28, .05]); add(b, new THREE.ConeGeometry(.12, .5, 4), mat('#e23b3b'), [0, .92, .55], [1, 1, .4], [-.3, 0, 0]); },
  hpux(h, m) { const w = mat('#e9edf0', { roughness: .9, clearcoat: 0 }); for (const [x, y, r] of [[0, -.42, .22], [-.2, -.33, .17], [.2, -.33, .17], [0, -.62, .15], [-.33, -.2, .12], [.33, -.2, .12]]) add(h, S(r, 12, 10), w, [x, y, .4], [1, 1, .7]); for (const s of [-1, 1]) { add(h, new THREE.TorusGeometry(.17, .025, 8, 24), metal, [s * .2, .1, .55]); add(h, S(.1, 10, 8), w, [s * .2, .34, .49], [1.5, .5, .6]); } add(h, new THREE.SphereGeometry(.58, 30, 12, 0, 7, 0, 1.1), m.a, [0, .1, -.03]); add(h, new THREE.CylinderGeometry(.34, .36, .05, 24), m.a, [0, .36, .45], [1, 1, 1], [.15, 0, 0]); },
  suse(h, m, b) { add(h, new THREE.SphereGeometry(.6, 30, 20, 0, 7, 0, 1.35), m.a, [0, .02, -.07]); for (let i = 0; i < 5; i++) add(h, new THREE.ConeGeometry(.1, .26, 8), m.b, [0, .62 - Math.abs(i - 1) * .11, .2 - i * .19], [1, 1, 1], [-i * .35, 0, 0]); for (const s of [-1, 1]) { add(h, S(.17), m.a, [s * .38, .46, .22]); add(h, S(.09), white, [s * .42, .5, .34]); add(h, S(.05), black, [s * .44, .51, .41]); } const pts = []; for (let a = 0; a < 9; a += .3) pts.push(new THREE.Vector3(0, .5 + Math.sin(a) * (9 - a) * .045, -.95 - Math.cos(a) * (9 - a) * .045)); pts.unshift(new THREE.Vector3(0, .25, -.55)); add(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, .08, 8), m.a); },
  redhat(h, m) { add(h, new THREE.CylinderGeometry(.86, .86, .06, 40), m.a, [0, .36, 0], [1, 1, .92], [-.12, 0, .1]); add(h, new THREE.CylinderGeometry(.4, .52, .42, 32), m.a, [0, .56, -.02], [1, 1, .9], [-.12, 0, .1]); add(h, new THREE.CylinderGeometry(.525, .54, .11, 32), black, [0, .42, 0], [1, 1, .92], [-.12, 0, .1]); add(h, S(.2), m.b, [0, .82, .0], [.4, .18, 1.4]); },
  arch(h, m) { add(h, new THREE.ConeGeometry(.6, 1.0, 5), m.a, [0, .74, -.04], [1, 1, 1], [0, .3, 0]); add(h, new THREE.ConeGeometry(.26, .42, 5), white, [0, 1.06, -.04], [1, 1, 1], [0, .3, 0]); add(h, new THREE.TorusGeometry(.55, .07, 8, 5), m.b, [0, .27, -.02], [1, 1, 1], [Math.PI / 2, 0, .3]); },
  freebsd(h, m, b) { for (const s of [-1, 1]) add(h, new THREE.ConeGeometry(.15, .5, 14), m.a, [s * .34, .62, 0], [1, 1, 1], [0, 0, -s * .5]); const q = new THREE.CatmullRomCurve3([[0, .25, -.6], [0, .15, -1], [.1, .5, -1.25], [0, .95, -1.1]].map(v => new THREE.Vector3(...v))); add(b, new THREE.TubeGeometry(q, 24, .05, 8), m.a); add(b, new THREE.ConeGeometry(.16, .28, 4), m.a, [0, 1.05, -1.07], [1, 1, .5]); },
  windows(h, m) { add(h, new THREE.SphereGeometry(.58, 30, 12, 0, 7, 0, 1.1), m.a, [0, .1, -.02]); add(h, new THREE.CylinderGeometry(.03, .03, .2), metal, [0, .74, 0]); const pr = new THREE.Group(); ['#ff5a3c', '#7cc62f', '#2f8fe8', '#ffc526'].forEach((k, i) => add(pr, new THREE.BoxGeometry(.38, .03, .13), mat(k), [Math.cos(i * 1.571) * .22, 0, Math.sin(i * 1.571) * .22], [1, 1, 1], [.25, -i * 1.571, 0])); pr.position.y = .84; h.add(pr); h.userData.prop = pr; add(h, new THREE.CylinderGeometry(.03, .03, .4), white, [.2, -.2, .66], [1, 1, 1], [1.2, 0, -.5]); add(h, S(.055), mat('#e23b3b'), [.3, -.12, .84]); for (const r of [.7, -.7]) add(h, new THREE.BoxGeometry(.3, .08, .03), mat('#f3c99a', { roughness: .9 }), [-.36, .36, .36], [1, 1, 1], [-.5, -.7, r]); },
};

export function buildPenguin(id, team) {
  const d = ROSTER.find(r => r.id === id), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const m = { a: mat(d.c1), b: mat(d.c2) }, mats = [m.a, m.b], fat = id === 'aix' ? 1.14 : id === 'hpux' ? 1.08 : id === 'arch' ? .92 : 1;
  const trunk = add(body, bodyGeo, mat('#fff', { map: kit(d, team) }), [0, .12, 0], [fat, 1, fat]); trunk.rotation.y = 0; mats.push(trunk.material);
  const head = new THREE.Group(); head.position.set(0, 1.62, .02); body.add(head);
  const hm = mat('#fff', { map: faceTex }); mats.push(hm); add(head, headGeo, hm, [0, 0, 0], [1.05, .96, 1]);
  const eyes = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * .2, .12, .47); head.add(e); add(e, S(.15), white, [0, 0, 0], [.85, 1.1, .55]); const x = id === 'windows' ? -s * .06 : 0; add(e, S(.08), black, [x, id === 'windows' ? s * .05 : 0, .065], [1, 1.1, .6]); add(e, S(.028, 8, 6), white, [x + .03, .05, .115]); eyes.push(e); }
  add(head, S(.2), orange, [0, -.1, .6], [1.15, .5, 1.15]); add(head, S(.17), mat('#f07f0c'), [0, -.17, .56], [1, .4, 1]);
  gear[id](head, m, body);
  const sleeve = team === undefined ? m.a : mat(TEAM[team].main); mats.push(sleeve);
  const wound = new THREE.Group(), tape = mat('#fff6ea', { roughness: .95, clearcoat: 0 }), red = mat('#c4121f', { roughness: .25 }); wound.visible = false; head.add(wound);
  add(wound, new THREE.TorusGeometry(.565, .05, 8, 30), tape, [0, .02, 0], [1.03, .97, 1.8], [1.2, .35, 0]); for (const [x, y, z, q] of [[-.33, .3, .4, .11], [-.36, .16, .44, .06], [.3, -.28, .42, .07]]) add(wound, S(q, 12, 8), red, [x, y, z], [1, 1.2, .45]); for (const [x, y, z, q] of [[.25, .75, .6, .1], [.12, .6, .68, .06], [-.3, .5, .62, .08]]) { const o = add(body, S(q, 12, 8), red, [x, y + .12, z * fat], [1, 1.5, .3]); o.visible = false; (wound.userData.spots ??= []).push(o); }
  const goo = new THREE.Group(), slime = mat('#a6e22e', { roughness: .1, transparent: true, opacity: .9 }); goo.visible = false; head.add(goo); for (const [x, y, q, v] of [[-.12, .28, .17, 1], [.1, .2, .11, 1.6], [-.2, .06, .08, 2.4]]) add(goo, S(q, 14, 10), slime, [x, y, .56], [1, v, .4]);
  const wing = s => { const g = new THREE.Group(); g.position.set(s * .5 * fat, 1.08, 0); add(g, S(.3, 18, 14), mats[3] === hm ? mat(BLACK) : black, [s * .1, -.34, 0], [.32, 1.35, .75]); add(g, S(.22, 16, 12), sleeve, [s * .05, -.06, 0], [.7, .9, 1]); body.add(g); return g; };
  const foot = s => { const g = new THREE.Group(); g.position.set(s * .28, .1, .08); for (const a of [-.4, 0, .4]) add(g, S(.14, 12, 10), orange, [Math.sin(a) * .22, 0, .1 + Math.cos(a) * .2], [.75, .55, 1.6], [0, a, 0]); add(g, S(.16, 12, 10), orange, [0, .02, .05], [1, .7, 1.1]); root.add(g); return g; };
  root.userData = { id, body, head, eyes, wl: wing(-1), wr: wing(1), fl: foot(-1), fr: foot(1), mats, wound, goo, prop: head.userData.prop };
  return root;
}
// Optional Tripo models: list ids in assets/models/manifest.json and put <id>.glb beside it.
const glb = {};
export async function loadModels() {
  let ids = []; try { ids = await (await fetch('assets/models/manifest.json')).json(); } catch { return; }
  if (!ids.length) return;
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
  const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  await Promise.all(ids.map(async id => { try { glb[id] = (await L.loadAsync(`assets/models/${id}.glb`)).scene; } catch (e) { console.warn('model', id, e); } }));
}
export function makePenguin(id, team) {
  if (!glb[id]) return buildPenguin(id, team);
  const root = new THREE.Group(), body = new THREE.Group(), m = glb[id].clone(true), b = new THREE.Box3().setFromObject(m), k = 2.25 / (b.max.y - b.min.y);
  m.scale.multiplyScalar(k); m.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k, -(b.min.z + b.max.z) / 2 * k); const mats = [];
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material = o.material.clone(); mats.push(o.material); } }); body.add(m); root.add(body); root.userData = { id, body, mats }; return root;
}
// a: {run, stun, kind, slide, kick, joy, air, t, cloak}
export function animate(g, a) {
  const u = g.userData, b = u.body, t = a.t, run = a.run, ph = t * (9 + run * 7), lerp = (o, k, v, s = .3) => { o[k] += (v - o[k]) * s; };
  const down = a.stun > 0 && ['boom', 'tackle', 'ko'].includes(a.kind), froze = a.kind === 'bsod' && a.stun > 0;
  let rx = run * .16, rz = Math.sin(ph) * .15 * run, py = Math.abs(Math.sin(ph)) * .13 * run + Math.sin(t * 2.6) * .012, sy = 1 + Math.sin(t * 2.6) * .012;
  if (down) { rx = a.air > .3 ? t * 9 % 6.283 : -1.5; rz = 0; py = a.air > .3 ? .2 : .35; } else if (a.slide) { rx = 1.35; rz = 0; py = .3; } else if (a.kick > 0) { rx = -.35; }
  else if (a.joy) { py = Math.abs(Math.sin(t * 7 + a.joy)) * .8; rz = Math.sin(t * 7) * .15; sy = 1 + Math.sin(t * 14) * .06; } else if (a.kind === 'dazed' && a.stun > 0) { rz = Math.sin(t * 9) * .22; } else if (froze) { rx = 0; rz = .12; py = 0; }
  if (a.limp && !down && !a.slide) rz += Math.max(0, Math.sin(ph)) * .3 * run;
  if (u.wound && u.wound.visible !== !!a.limp) { u.wound.visible = !!a.limp; for (const o of u.wound.userData.spots) o.visible = !!a.limp; }
  if (u.goo) u.goo.visible = !!a.goo;
  if (down && a.air > .3) b.rotation.x = rx; else lerp(b.rotation, 'x', rx); lerp(b.rotation, 'z', rz); lerp(b.position, 'y', py); b.scale.y = sy;
  if (u.wl) {
    const flap = a.joy || down && a.air > .3 ? Math.sin(t * 24) * .6 + 1.5 : a.slide ? 1.3 : .18 + run * (.45 + Math.sin(ph * 2) * .2); lerp(u.wl.rotation, 'z', -flap, .4); lerp(u.wr.rotation, 'z', flap, .4);
    const st = down || a.slide ? 0 : Math.sin(ph) * run; const jy = a.joy ? b.position.y : 0; u.fl.rotation.x = -st * .7; u.fr.rotation.x = st * .7; u.fl.position.y = .1 + jy + Math.max(0, st) * .22; u.fr.position.y = .1 + jy + Math.max(0, -st) * .22; u.fl.position.z = .08 + st * .25; u.fr.position.z = .08 - st * .25;
    if (a.kick > 0) { u.fr.rotation.x = -1; u.fr.position.z = .55; u.fr.position.y = .4; }
    u.fl.visible = u.fr.visible = !(down || a.slide);
    const blink = a.stun > 0 ? .25 : (t * .37 + (a.seed || 0)) % 1 > .97 ? .1 : 1; for (const e of u.eyes) e.scale.y = blink; u.head.rotation.y = Math.sin(t * .9 + (a.seed || 0)) * .12 * (1 - run);
  }
  if (u.prop) u.prop.rotation.y = t * (froze ? 0 : 4 + run * 14);
  const o = a.cloak ? .22 : 1; if (u.op !== o || u.fz !== froze) { u.op = o; u.fz = froze; for (const m of u.mats) { m.transparent = o < 1; m.opacity = o; m.emissive.set(froze ? '#0a4bd8' : '#000'); m.emissiveIntensity = froze ? .8 : 0; m.needsUpdate = true; } }
}
