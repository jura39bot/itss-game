import * as THREE from 'three';
import { ROSTER } from './roster.js';
import { rim } from './post.js';
import { bend } from './rig.js';

const S = (r, a = 16, b = 11) => new THREE.SphereGeometry(r, a, b);
const mat = (color, o = {}) => { const { clearcoat, ...q } = o; return rim(new THREE.MeshStandardMaterial({ color, roughness: .36, ...q })); };
const add = (g, geo, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = true; g.add(o); return o; };

const BLACK = '#17191f';
const emblems = {
  ubuntu(c) { c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(Math.cos(i * 2.094) * 30, Math.sin(i * 2.094) * 30, 10, 0, 7); c.fill(); } },
  debian(c) { c.lineWidth = 9; c.beginPath(); for (let a = 0; a < 11; a += .2) c.lineTo(Math.cos(a) * a * 3.2, Math.sin(a) * a * 3.2); c.stroke(); },
  solaris(c) { c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill(); c.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = i * .785; c.beginPath(); c.moveTo(Math.cos(a) * 23, Math.sin(a) * 23); c.lineTo(Math.cos(a) * 37, Math.sin(a) * 37); c.stroke(); } },
  sparc(c) { c.save(); c.translate(0, -9); c.beginPath(); c.arc(0, 6, 15, Math.PI, 0); c.fill(); c.lineWidth = 6; for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 21, 6 + Math.sin(a) * 21); c.lineTo(Math.cos(a) * 33, 6 + Math.sin(a) * 33); c.stroke(); } c.fillRect(-36, 9, 72, 4); c.restore(); c.font = '900 25px "Lilita One", sans-serif'; c.fillText('SPARC', 0, 20); },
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
  c.font = '900 170px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = own ? '#fff' : c2; const n = String(ROSTER.findIndex(q => q.id === d.id) + 1);
  c.fillText(n, 0, 238); c.fillText(n, w, 238);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const JY = [1.36 * (1 - 353 / 512), 1.36 * (1 - 114 / 512)]; // the jersey, from hem to collar
const surf = f => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const plume = (c, y0, y1, n) => { for (let i = 0; i < n; i++) { const x = Math.random() * 1024, y = y0 + Math.random() * (y1 - y0), l = 7 + Math.random() * 13, k = 70 + Math.random() * 130 | 0; c.strokeStyle = `rgb(${k},${k},${k})`; c.lineWidth = 1.5 + Math.random() * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (Math.random() - .5) * 5, y + l); c.stroke(); } };
const reliefT = surf(c => { c.fillStyle = '#808080'; c.fillRect(0, 0, 1024, 512); plume(c, 0, 512, 9000); c.fillStyle = 'rgba(128,128,128,.82)'; c.beginPath(); c.ellipse(512, 330, 190, 250, 0, 0, 7); c.fill(); c.fillStyle = '#909090'; c.fillRect(0, 114, 1024, 239); c.fillStyle = '#606060'; for (let y = 116; y < 352; y += 6) for (let x = (y / 6 & 1) * 4; x < 1024; x += 8) c.fillRect(x, y, 4, 3); c.fillStyle = '#c8c8c8'; c.fillRect(0, 126, 1024, 3); c.fillRect(0, 336, 1024, 3); });
const roughT = surf(c => { c.fillStyle = 'rgb(0,120,0)'; c.fillRect(0, 0, 1024, 512); c.fillStyle = 'rgb(0,215,0)'; c.fillRect(0, 114, 1024, 239); c.fillStyle = 'rgb(0,190,0)'; c.beginPath(); c.ellipse(512, 330, 190, 250, 0, 0, 7); c.fill(); c.fillStyle = 'rgb(0,215,0)'; c.fillRect(0, 114, 1024, 239); });
const furT = surf(c => { c.fillStyle = '#808080'; c.fillRect(0, 0, 1024, 512); plume(c, 0, 512, 10000); });
const PROFILE = [[0, 0], [.36, .02], [.56, .12], [.68, .32], [.7, .52], [.64, .78], [.52, 1.0], [.43, 1.16], [.38, 1.28], [0, 1.36]].map(p => new THREE.Vector2(...p));
const bodyGeo = new THREE.LatheGeometry(new THREE.SplineCurve(PROFILE).getPoints(40).flatMap(p => { const on = p.y > JY[0] && p.y < JY[1], k = on ? .028 + .02 * Math.max(0, 1 - (p.y - JY[0]) / .07) + .012 * Math.max(0, 1 - (JY[1] - p.y) / .05) : 0; return [new THREE.Vector2(Math.max(0, p.x + k), p.y)]; }), 36);
{ // v by height so the kit texture is not stretched by the profile
  const u = bodyGeo.attributes.uv, p = bodyGeo.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) + .5, p.getY(i) / 1.36); }
const headGeo = S(.56, 32, 22);
// The face mask is painted per pixel so its edge stays smooth.
const faceTex = (() => { const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), B = [23, 25, 31], F = [251, 250, 244], mix = v => Math.max(0, Math.min(1, v));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const th = y / h * Math.PI, ph = x / w * Math.PI * 2, X = -Math.cos(ph) * Math.sin(th), Y = Math.cos(th), Z = Math.sin(ph) * Math.sin(th); const e = Math.min(((Math.abs(X) - .29) / .37) ** 2 + ((Y - .1) / .5) ** 2, (X / .52) ** 2 + ((Y + .35) / .44) ** 2), k = Z > 0 ? mix((1.03 - e) / .06) : 0, i = (y * w + x) * 4; for (let j = 0; j < 3; j++) im.data[i + j] = (B[j] + (F[j] - B[j]) * k) * (1 - (Z > 0 ? k : 0) * [0, .3, .26][j] * Math.exp(-(((Math.abs(X) - .5) / .13) ** 2 + ((Y + .2) / .1) ** 2))); im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const orange = mat('#ff9b1a'), white = mat('#ffffff', { roughness: .15 }), black = mat('#101217', { roughness: .1 }), metal = mat('#c9d3d6', { metalness: .8, roughness: .3 });

const irisM = ['#3a7bd5', '#6b4a2a', '#2f8f5a', '#8a4fd0'].map(c => mat(c, { roughness: .1 })), lidM = mat('#23262e', { roughness: .6, clearcoat: .1 }), beakD = mat('#e8740a'), mouth = mat('#5a1420'), cuffs = {};
const beakG = bend(S(.23, 18, 12), v => { const k = Math.max(0, v.z / .23); v.x *= 1.12 - .62 * k * k; v.y = v.y * (.62 - .22 * k) - .05 * k * k; v.z *= 1.32; }), jawG = bend(S(.18, 14, 8), v => { const k = Math.max(0, v.z / .18); v.x *= 1.1 - .6 * k * k; v.y *= .38; v.z *= 1.25; });
const wingG = bend(S(.3, 14, 14), v => { const k = (.3 - v.y) / .6; v.x *= .3 + .1 * (1 - k); v.z *= .92 - .3 * k * k; v.y *= 1.42; v.z -= .1 * k * k; v.x += .05 * Math.sin(k * 3); }), sleeveG = new THREE.LatheGeometry([[.02, .2], [.13, .18], [.2, .1], [.235, 0], [.245, -.12], [.25, -.2], [.262, -.215], [.262, -.24], [.24, -.245], [.2, -.2]].reverse().map(p => new THREE.Vector2(...p)), 18), cuffG = new THREE.TorusGeometry(.252, .022, 6, 20).rotateX(Math.PI / 2);
const footG = (() => { const s = new THREE.Shape(); s.moveTo(-.1, -.1); s.bezierCurveTo(-.16, .05, -.2, .16, -.25, .27); s.bezierCurveTo(-.26, .37, -.15, .37, -.115, .28); s.bezierCurveTo(-.09, .3, -.085, .36, -.07, .39); s.bezierCurveTo(-.04, .46, .04, .46, .07, .39); s.bezierCurveTo(.085, .36, .09, .3, .115, .28); s.bezierCurveTo(.15, .37, .26, .37, .25, .27); s.bezierCurveTo(.2, .16, .16, .05, .1, -.1); s.bezierCurveTo(.06, -.17, -.06, -.17, -.1, -.1); const g = new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelThickness: .045, bevelSize: .035, bevelSegments: 2, curveSegments: 5 }); g.rotateX(Math.PI / 2); g.scale(1, 1, -1); const q = g.index ? g.toNonIndexed() : g; const a = q.attributes.position; for (let i = 0; i < a.count; i += 3) { const t = [a.getX(i), a.getY(i), a.getZ(i)]; a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, ...t); } q.computeVertexNormals(); q.translate(0, -.0, 0); return q; })(), legG = new THREE.CylinderGeometry(.09, .11, .24, 14);
const MOOD = { aix: -.18, freebsd: -.32, arch: -.22, windows: .3, hpux: .22, redhat: -.1, debian: .05 };
const gear = {
  ubuntu(h, m) { add(h, new THREE.TorusGeometry(.545, .06, 12, 40), m.a, [0, .2, 0], [1, 1, 1.6], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { add(h, new THREE.CylinderGeometry(.2, .2, .14, 24), m.b, [s * .58, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2]); add(h, S(.1), m.a, [s * .67, 0, 0], [.4, 1, 1]); } add(h, new THREE.TorusGeometry(.6, .05, 10, 30, Math.PI), m.b); },
  debian(h, m, b) { const pts = []; for (let a = 0; a < 12; a += .3) pts.push(new THREE.Vector3(Math.cos(a) * a * .026, .82 + Math.sin(a) * a * .026, 0)); add(h, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .04, 8), m.a); add(h, new THREE.CylinderGeometry(.03, .03, .2), m.a, [0, .58, 0]); add(b, new THREE.TorusGeometry(.43, .11, 12, 30), m.a, [0, 1.16, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); add(b, new THREE.BoxGeometry(.2, .5, .08), m.a, [.25, .92, .5], [1, 1, 1], [-.25, 0, .15]); },
  solaris(h, m) { for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 3.7; add(h, new THREE.ConeGeometry(.1, .34, 8), i % 2 ? m.a : m.b, [Math.sin(a) * .66, Math.cos(a) * .66, -.08], [1, 1, 1], [0, 0, -a]); } for (const s of [-1, 1]) add(h, S(.19), black, [s * .21, .1, .5], [1.15, .8, .35], [0, s * .3, 0]); add(h, new THREE.BoxGeometry(.9, .06, .05), m.b, [0, .19, .5]); },
  aix(h, m, b) { for (const s of [-1, 1]) add(h, new THREE.TorusGeometry(.17, .03, 6, 4), black, [s * .2, .12, .54], [1.1, 1, 1], [0, 0, Math.PI / 4]); add(h, new THREE.SphereGeometry(.57, 30, 14, 0, 7, 0, 1.25), m.a, [0, .1, 0]); add(h, new THREE.CylinderGeometry(.64, .66, .05, 30), m.a, [0, .28, .05]); add(b, new THREE.ConeGeometry(.12, .5, 4), mat('#e23b3b'), [0, .92, .55], [1, 1, .4], [-.3, 0, 0]); },
  hpux(h, m) { const w = mat('#e9edf0', { roughness: .9, clearcoat: 0 }); for (const [x, y, r] of [[0, -.42, .22], [-.2, -.33, .17], [.2, -.33, .17], [0, -.62, .15], [-.33, -.2, .12], [.33, -.2, .12]]) add(h, S(r, 12, 10), w, [x, y, .4], [1, 1, .7]); for (const s of [-1, 1]) { add(h, new THREE.TorusGeometry(.17, .025, 8, 24), metal, [s * .2, .1, .55]); add(h, S(.1, 10, 8), w, [s * .2, .34, .49], [1.5, .5, .6]); } add(h, new THREE.SphereGeometry(.58, 30, 12, 0, 7, 0, 1.1), m.a, [0, .1, -.03]); add(h, new THREE.CylinderGeometry(.34, .36, .05, 24), m.a, [0, .36, .45], [1, 1, 1], [.15, 0, 0]); },
  sparc(h, m) { // black cap, two forks strapped together for glasses, a short grey beard
    const cap = mat('#1b1c21', { roughness: .85 }), under = mat('#33353c', { roughness: .9 }), wood = mat('#9a5c34', { roughness: .7 }), steel = mat('#a9b7c4'), grey = mat('#7f8285', { roughness: .95 });
    add(h, new THREE.SphereGeometry(.62, 32, 16, 0, 7, 0, 1.42), cap, [0, .12, -.06], [1.02, .98, 1.02], [-.26, 0, 0]); add(h, new THREE.CylinderGeometry(.5, .5, .045, 32, 1, false, -1.25, 2.5), cap, [0, .36, .22], [1.14, 1, 1.12], [-.1, 0, 0]); add(h, new THREE.CylinderGeometry(.48, .48, .02, 32, 1, false, -1.2, 2.4), under, [0, .33, .22], [1.14, 1, 1.12], [-.1, 0, 0]); add(h, S(.05), cap, [0, .71, -.05]); add(h, S(.12), m.b, [0, .6, .37], [1, .75, .3], [-.75, 0, 0]);
    const g = new THREE.Group(); g.position.set(0, .1, .6); g.rotation.z = -.09; const bits = []; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) bits.push([new THREE.CapsuleGeometry(.024, .3, 3, 8), steel, [s * .225, .1 - i * .067, -.005], [1, 1, 1], [0, s * .2, Math.PI / 2]]); bits.push([new THREE.CapsuleGeometry(.055, .19, 4, 10), steel, [s * .425, 0, -.05], [1, 1, .55], [0, 0, 0]], [new THREE.CylinderGeometry(.03, .042, .36, 10), steel, [s * .57, .01, -.19], [1, 1, .7], [Math.PI / 2, 0, s * -.42]]); } bits.push([new THREE.BoxGeometry(.18, .2, .08), wood, [0, 0, .04]], [new THREE.BoxGeometry(.05, .22, .085), m.b, [0, 0, .042]]); g.updateMatrix(); for (const [q, k, p, sc, ro] of bits) { const o = add(h, q, k, p, sc, ro); o.updateMatrix(); o.applyMatrix4(g.matrix); }
    for (let i = 0; i < 130; i++) { const a = (i * .618 % 1 - .5) * 2.7, y = -.19 - (i * .37 % 1) * .2 + Math.abs(a) * .1, r = Math.sqrt(.316 - y * y); if (Math.abs(a) > .42 || y < -.27) add(h, S(.032, 6, 4), grey, [Math.sin(a) * r * 1.05, y * .96, Math.cos(a) * r], [1, 1.3, .55], [0, a, 0]); }
  },
  suse(h, m, b) { add(h, new THREE.SphereGeometry(.6, 30, 20, 0, 7, 0, 1.35), m.a, [0, .02, -.07]); for (let i = 0; i < 5; i++) add(h, new THREE.ConeGeometry(.1, .26, 8), m.b, [0, .62 - Math.abs(i - 1) * .11, .2 - i * .19], [1, 1, 1], [-i * .35, 0, 0]); for (const s of [-1, 1]) { add(h, S(.17), m.a, [s * .38, .46, .22]); add(h, S(.09), white, [s * .42, .5, .34]); add(h, S(.05), black, [s * .44, .51, .41]); } const pts = []; for (let a = 0; a < 9; a += .3) pts.push(new THREE.Vector3(0, .5 + Math.sin(a) * (9 - a) * .045, -.95 - Math.cos(a) * (9 - a) * .045)); pts.unshift(new THREE.Vector3(0, .25, -.55)); add(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, .08, 8), m.a); },
  redhat(h, m) { add(h, new THREE.CylinderGeometry(.86, .86, .06, 40), m.a, [0, .36, 0], [1, 1, .92], [-.12, 0, .1]); add(h, new THREE.CylinderGeometry(.4, .52, .42, 32), m.a, [0, .56, -.02], [1, 1, .9], [-.12, 0, .1]); add(h, new THREE.CylinderGeometry(.525, .54, .11, 32), black, [0, .42, 0], [1, 1, .92], [-.12, 0, .1]); add(h, S(.2), m.b, [0, .82, .0], [.4, .18, 1.4]); },
  arch(h, m) { add(h, new THREE.ConeGeometry(.6, 1.0, 5), m.a, [0, .74, -.04], [1, 1, 1], [0, .3, 0]); add(h, new THREE.ConeGeometry(.26, .42, 5), white, [0, 1.06, -.04], [1, 1, 1], [0, .3, 0]); add(h, new THREE.TorusGeometry(.55, .07, 8, 5), m.b, [0, .27, -.02], [1, 1, 1], [Math.PI / 2, 0, .3]); },
  freebsd(h, m, b) { for (const s of [-1, 1]) add(h, new THREE.ConeGeometry(.15, .5, 14), m.a, [s * .34, .62, 0], [1, 1, 1], [0, 0, -s * .5]); const q = new THREE.CatmullRomCurve3([[0, .25, -.6], [0, .15, -1], [.1, .5, -1.25], [0, .95, -1.1]].map(v => new THREE.Vector3(...v))); add(b, new THREE.TubeGeometry(q, 24, .05, 8), m.a); add(b, new THREE.ConeGeometry(.16, .28, 4), m.a, [0, 1.05, -1.07], [1, 1, .5]); },
  windows(h, m) { add(h, new THREE.SphereGeometry(.58, 30, 12, 0, 7, 0, 1.1), m.a, [0, .1, -.02]); add(h, new THREE.CylinderGeometry(.03, .03, .2), metal, [0, .74, 0]); const pr = new THREE.Group(); ['#ff5a3c', '#7cc62f', '#2f8fe8', '#ffc526'].forEach((k, i) => add(pr, new THREE.BoxGeometry(.38, .03, .13), mat(k), [Math.cos(i * 1.571) * .22, 0, Math.sin(i * 1.571) * .22], [1, 1, 1], [.25, -i * 1.571, 0])); pr.position.y = .84; h.add(pr); h.userData.prop = pr; add(h, new THREE.CylinderGeometry(.03, .03, .4), white, [.2, -.2, .66], [1, 1, 1], [1.2, 0, -.5]); add(h, S(.055), mat('#e23b3b'), [.3, -.12, .84]); for (const r of [.7, -.7]) add(h, new THREE.BoxGeometry(.3, .08, .03), mat('#f3c99a', { roughness: .9 }), [-.36, .36, .36], [1, 1, 1], [-.5, -.7, r]); },
};

// all plain-coloured parts of one joint become a single mesh: ten penguins cost few draw calls
const packs = {};
function pack(g, key, m) {
  const L = g.children.filter(o => o.isMesh && !o.userData.keep && !o.material.map && !o.material.transparent); if (!L.length) return; let geo = packs[key];
  if (!geo) { const P = [], N = [], C = []; for (const o of L) { o.updateMatrix(); const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(o.matrix); const c = o.material.color; for (const v of q.attributes.position.array) P.push(v); for (const v of q.attributes.normal.array) N.push(v); for (let i = q.attributes.position.count; i--;) C.push(c.r, c.g, c.b); } geo = packs[key] = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); }
  for (const o of L) g.remove(o); const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o);
}
export function buildPenguin(id, team, dress) { // dress: other colours, for the police
  const d = { ...ROSTER.find(r => r.id === id), ...dress }, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const m = { a: mat(d.c1), b: mat(d.c2) }, mats = [m.a, m.b], fat = id === 'aix' ? 1.14 : id === 'hpux' ? 1.08 : id === 'arch' ? .92 : 1;
  const trunk = add(body, bodyGeo, mat('#fff', { map: kit(d, team), bumpMap: reliefT, bumpScale: 1.6, roughness: 1, roughnessMap: roughT, clearcoat: .12 }), [0, .12, 0], [fat, 1, fat]); trunk.rotation.y = 0; mats.push(trunk.material);
  const head = new THREE.Group(); head.position.set(0, 1.62, .02); body.add(head);
  const hm = mat('#fff', { map: faceTex, bumpMap: furT, bumpScale: 1.2, roughness: .5, clearcoat: .25 }); mats.push(hm); add(head, headGeo, hm, [0, 0, 0], [1.05, .96, 1]);
  const eyes = [], mood = MOOD[id] || 0, iris = irisM[ROSTER.findIndex(q => q.id === id) % 4]; for (const s of [-1, 1]) { const e = new THREE.Group(), x = id === 'windows' ? -s * .05 : -s * .012, y = id === 'windows' ? s * .05 : 0; e.position.set(s * .2, .13, .455); head.add(e); add(e, S(.165, 18, 12), white, [0, 0, 0], [.88, 1.12, .55]); add(e, S(.098, 14, 10), iris, [x, y, .056], [1, 1.12, .5]); add(e, S(.062, 12, 8), black, [x, y, .084], [1, 1.12, .5]); add(e, S(.03, 8, 6), white, [x + .035, y + .045, .112]); add(e, S(.014, 8, 6), white, [x - .03, y - .04, .11]); add(e, new THREE.SphereGeometry(.176, 16, 6, 0, 7, 0, 1.15), lidM, [0, .012, -.004], [.9, 1.12, .58], [.12, 0, s * mood]); eyes.push(e); }
  add(head, beakG, orange, [0, -.09, .55]); add(head, jawG, beakD, [0, -.19, .52], [1, 1, 1], [.12, 0, 0]); add(head, S(.13, 14, 8), mouth, [0, -.155, .56], [1.2, .25, 1.2]); for (const s of [-1, 1]) add(head, S(.018, 8, 6), beakD, [s * .06, -.02, .69]);
  if (['debian', 'solaris', 'freebsd'].includes(id)) for (const [x, q] of [[-.05, .3], [0, 0], [.05, -.3]]) add(head, new THREE.ConeGeometry(.035, .22, 7), lidM, [x, .58, .02], [1, 1, 1], [-.5, 0, q]);
  gear[id](head, m, body);
  const sleeve = team === undefined ? m.a : mat(TEAM[team].main); mats.push(sleeve); sleeve.roughness = .85; const trim = cuffs[(team ?? id) + (dress ? 'x' : '')] ??= mat(team === undefined ? d.c2 : TEAM[team].trim, { roughness: .8, clearcoat: 0 });
  const wound = new THREE.Group(), tape = mat('#fff6ea', { roughness: .95, clearcoat: 0 }), red = mat('#c4121f', { roughness: .25 }); wound.visible = false; head.add(wound);
  add(wound, new THREE.TorusGeometry(.565, .05, 8, 30), tape, [0, .02, 0], [1.03, .97, 1.8], [1.2, .35, 0]); for (const [x, y, z, q] of [[-.33, .3, .4, .11], [-.36, .16, .44, .06], [.3, -.28, .42, .07]]) add(wound, S(q, 12, 8), red, [x, y, z], [1, 1.2, .45]); for (const [x, y, z, q] of [[.25, .75, .6, .1], [.12, .6, .68, .06], [-.3, .5, .62, .08]]) { const o = add(body, S(q, 12, 8), red, [x, y + .12, z * fat], [1, 1.5, .3]); o.visible = false; o.userData.keep = true; (wound.userData.spots ??= []).push(o); }
  const goo = new THREE.Group(), slime = mat('#a6e22e', { roughness: .1, transparent: true, opacity: .9 }); goo.visible = false; head.add(goo); for (const [x, y, q, v] of [[-.12, .28, .17, 1], [.1, .2, .11, 1.6], [-.2, .06, .08, 2.4]]) add(goo, S(q, 14, 10), slime, [x, y, .56], [1, v, .4]);
  const wing = s => { const g = new THREE.Group(); g.position.set(s * .5 * fat, 1.08, 0); add(g, wingG, black, [s * .1, -.36, 0]); add(g, wingG, white, [s * .1 - s * .02, -.37, .004], [.96, .93, .9]); add(g, sleeveG, sleeve, [s * .07, -.02, 0], [.62, 1.12, 1.24], [0, 0, s * .1]); add(g, cuffG, trim, [s * .095, -.27, 0], [.62, 1.12, 1.24], [0, 0, s * .1]); body.add(g); return g; };
  const foot = s => { const g = new THREE.Group(); g.position.set(s * .28, .1, .08); add(g, footG, orange, [0, -.02, .02], [1, 1, 1], [0, s * .16, 0]); add(g, legG, orange, [0, .08, -.02]); root.add(g); return g; };
  const wl = wing(-1), wr = wing(1), fl = foot(-1), fr = foot(1), vc = mat('#fff', { vertexColors: true, roughness: .4, clearcoat: .35 }), key = [id, team ?? '', dress ? 'x' : ''].join(); mats.push(vc);
  for (const [q, k] of [[body, 'b'], [head, 'h'], [wl, 'l'], [wr, 'r'], [eyes[0], 'e'], [eyes[1], 'f'], [fl, 'p'], [fr, 'q'], ...(head.userData.prop ? [[head.userData.prop, 'v']] : [])]) pack(q, key + k, vc);
  root.userData = { id, body, head, eyes, wl, wr, fl, fr, mats, wound, goo, prop: head.userData.prop };
  return root;
}
export const makePenguin = buildPenguin;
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
