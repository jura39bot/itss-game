import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ROSTER, ROLES, byId, INSULTS } from './roster.js';
import { Match, L, W, GOAL, GOALH, SWEET } from './sim.js';
import { t, lang, setLang, apply, store } from './i18n.js';
import { makePenguin, animate, loadModels } from './penguin.js';
import { buildArena, ballTexture } from './arena.js';
import { radar } from './radar.js';
import * as audio from './audio.js';
import * as market from './market.js';

const $ = id => document.getElementById(id), body = document.body, sfx = audio.sfx, TOUCH = matchMedia('(pointer: coarse)').matches, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (TOUCH) body.classList.add('touch');
const clamp = THREE.MathUtils.clamp, pick = a => a[Math.random() * a.length | 0];
let R; try { R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.querySelector('#load p').textContent = t('webgl'); throw e; }
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = .92;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .5, 160); scene.background = new THREE.Color('#2d7885'); scene.fog = new THREE.Fog('#2d7885', 65, 140);
scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5;
scene.add(new THREE.HemisphereLight('#e6fbff', '#3b7a55', 1.0)); const sun = new THREE.DirectionalLight('#fff3d8', 2.3); sun.position.set(-14, 30, 16); sun.castShadow = true; sun.shadow.mapSize.setScalar(TOUCH ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -37, right: 37, top: 27, bottom: -27, far: 95 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; scene.add(sun);
let dpr = Math.min(devicePixelRatio, TOUCH ? 1.5 : 2);
const resize = () => { R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', resize);
const bar = v => { $('loadbar').style.width = v + '%'; return new Promise(r => setTimeout(r)); };
const team = i => t(i ? 'away' : 'home'), TC = ['#ffd23f', '#a66bff'], NC = ['#ffd23f', '#d9c2ff'], CARD = ['#ffd23f', '#e3202c'];

// ---- persistent scene objects
apply(); await document.fonts.load('40px "Lilita One"').catch(() => 0); await bar(15); await loadModels(); await bar(30);
const logo = new Image(); logo.src = 'assets/swissquote.svg'; await logo.decode().catch(() => 0);
const A = buildArena(scene, logo.naturalWidth ? logo : null); await bar(55);
const ball = new THREE.Mesh(new THREE.SphereGeometry(.48, 32, 20), new THREE.MeshPhysicalMaterial({ map: ballTexture(), roughness: .3, clearcoat: .6 })); ball.castShadow = true; scene.add(ball);
const fakeMat = ball.material.clone(); fakeMat.color.set('#ffd7d7');
const box = new THREE.BoxGeometry(1, 1, 1);
const PN = 1000, parts = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ toneMapped: false }), PN), PP = Array.from({ length: PN }, () => ({ l: 0 })); parts.frustumCulled = false; parts.setColorAt(0, new THREE.Color()); scene.add(parts); let pi = 0; const O = new THREE.Object3D(), C = new THREE.Color();
function spark(n, x, y, z, cols, v = 6, size = .22, life = .8, up = 5) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = v * (.3 + Math.random()), p = PP[pi]; Object.assign(p, { x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: up * (.3 + Math.random()), l: life * (.6 + Math.random() * .6), m: life, s: size * (.5 + Math.random()) }); parts.setColorAt(pi, C.set(pick(cols))); pi = (pi + 1) % PN; } parts.instanceColor.needsUpdate = true; }
const rings = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); m.visible = false; scene.add(m); return m; }); let ri = 0;
const flash = (x, y, z, r, col, d = .35) => { const m = rings[ri++ % 6]; m.position.set(x, y, z); m.material.color.set(col); m.userData = { t: 0, d, r }; m.visible = true; };
let shake = 0;
const thumbs = {}, pens = {}, heroes = {};
{ // portraits, rendered once with the game renderer
  const s = new THREE.Scene(); s.environment = scene.environment; s.environmentIntensity = .7; const k = new THREE.DirectionalLight('#fff', 2.6); k.position.set(2, 4, 5); s.add(k, new THREE.AmbientLight('#fff', .5)); const c = new THREE.PerspectiveCamera(24, 1, .1, 30); c.position.set(1.1, 2.2, 7); c.lookAt(0, 1.32, 0); R.setPixelRatio(1); R.setSize(192, 192, false); R.setClearColor(0, 0);
  for (const [i, p] of ROSTER.entries()) { const g = heroes[p.id] = makePenguin(p.id); s.add(g); animate(g, { t: .5, run: 0 }); R.render(s, c); thumbs[p.id] = R.domElement.toDataURL('image/png'); s.remove(g); await bar(58 + i * 4); }
}
resize();
// Showroom podium, behind the camera side of the pitch.
const SZ = 78, podium = new THREE.Group(); podium.position.set(0, 0, SZ); scene.add(podium);
{ const m = (g, c, y, o = {}) => { const q = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o })); q.position.y = y; q.receiveShadow = true; podium.add(q); return q; };
  m(new THREE.CylinderGeometry(1.9, 2.1, .5, 48), '#26343b', -.25); m(new THREE.TorusGeometry(1.92, .07, 10, 60), '#ffd23f', 0, { emissive: '#ffd23f', emissiveIntensity: .7 }).rotation.x = Math.PI / 2; m(new THREE.PlaneGeometry(90, 40), '#1d6572', 4).position.z = -9; m(new THREE.PlaneGeometry(90, 40), '#2a8292', -.5).rotation.x = -Math.PI / 2;
  const l = new THREE.PointLight('#fff2d0', 60, 20); l.position.set(3, 5, 5); podium.add(l); const c = new THREE.PointLight('#38c6ff', 40, 16); c.position.set(-4, 3, -3); podium.add(c);
  for (let i = -8; i < 9; i++) { const r = m(box, i % 2 ? '#1f2a30' : '#25333a', 1.6); r.scale.set(1.6, 4.4, 1.2); r.position.set(i * 1.75, 1.7, -6.5); for (let j = 0; j < 9; j++) { const e = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: pick(['#3dff8b', '#ffd23f', '#38c6ff', '#ff7a2f']) })); e.scale.set(.09, .05, .05); e.position.set(i * 1.75 - .55 + Math.random() * 1.1, .2 + j * .42, -5.88); podium.add(e); } } }

// ---- views of a match
let M = null, views = [], objs = new Map(), attract = true, screen = 'load', two = false, level = +(store.get('itss-level') ?? 1), length = +(store.get('itss-len') ?? 120), picks = ['debian', 'freebsd', 'ubuntu', 'arch', 'suse'], cur = 'ubuntu', timeK = 1, slow = 0, lastTouch = 0;
const tagTex = (txt, col, arrow) => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.font = '40px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = '#0c2429'; g.fillStyle = col; g.strokeText(txt, 128, 30); g.fillText(txt, 128, 30); if (arrow) { g.beginPath(); g.moveTo(104, 58); g.lineTo(152, 58); g.lineTo(128, 88); g.closePath(); g.stroke(); g.fill(); } const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; };
const stars = () => { const g = new THREE.Group(), s = new THREE.OctahedronGeometry(.13), m = new THREE.MeshBasicMaterial({ color: '#ffd23f' }); for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(s, m); o.position.set(Math.cos(i * 1.57) * .6, 0, Math.sin(i * 1.57) * .6); g.add(o); } return g; };
const cageGeo = (() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#c9d3d6', metalness: .7, roughness: .3 }); for (let i = 0; i < 12; i++) { const a = i * .5236, b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.7), m); b.position.set(Math.cos(a) * 1.05, 1.35, Math.sin(a) * 1.05); g.add(b); } for (const y of [.1, 2.7]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.05, .08, 8, 30), m); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); } return g; })();
const bsodTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#0a63d8'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#fff'; g.font = '700 84px sans-serif'; g.fillText(':(', 18, 84); g.font = '700 21px sans-serif'; g.fillText('100% ... 3%', 20, 122); g.fillRect(20, 134, 60, 8); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; })();
const discGeo = new THREE.CircleGeometry(.98, 36).rotateX(-Math.PI / 2), hpBg = new THREE.SpriteMaterial({ color: '#0c2429', depthTest: false }), hpFg = ['#3dff8b', '#ffb020', '#ff4a4a'].map(c => new THREE.SpriteMaterial({ color: c, depthTest: false, toneMapped: false })), cardM = CARD.map(c => new THREE.SpriteMaterial({ color: c, depthTest: false, toneMapped: false }));
const ringGeo = new THREE.RingGeometry(.78, 1.02, 40).rotateX(-Math.PI / 2), chGeo = new THREE.RingGeometry(1.1, 1.3, 40, 1, 0, .01);
function mount(m) {
  for (const v of views) scene.remove(v.g); for (const o of objs.values()) scene.remove(o); objs.clear(); bubbles.splice(0).forEach(b => b.e.remove()); M = m; A.clearStains(); A.burn.fill(0); A.burnt.fill(0); $('ref').className = '';
  views = m.all.map(p => { const g = new THREE.Group(), pen = pens[p.id + p.team] ??= makePenguin(p.id, p.team); pen.position.set(0, 0, 0); pen.rotation.set(0, 0, 0); pen.scale.setScalar(1); g.add(pen); const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: TC[p.team], transparent: true, opacity: .85, depthWrite: false, toneMapped: false })); ring.position.y = .03; g.add(ring); const disc = new THREE.Mesh(discGeo, new THREE.MeshBasicMaterial({ color: TC[p.team], transparent: true, opacity: .38, depthWrite: false, toneMapped: false })); disc.position.y = .025; ring.add(disc); const hb = new THREE.Sprite(hpBg), hf = new THREE.Sprite(hpFg[0]), cd = new THREE.Sprite(cardM[0]); hb.scale.set(1.5, .24, 1); hf.scale.set(1.4, .14, 1); cd.scale.set(.3, .42, 1); hb.renderOrder = 5; hf.renderOrder = cd.renderOrder = 6; g.add(hb, hf, cd);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(p.d.name, NC[p.team]), depthTest: false, transparent: true })); tag.scale.set(3, 1.12, 1); tag.position.y = 3.15; tag.renderOrder = 5; g.add(tag); const st = stars(), cg = cageGeo.clone(), bs = new THREE.Sprite(new THREE.SpriteMaterial({ map: bsodTex })); bs.scale.set(1.5, .95, 1); bs.position.y = 3.6; st.position.y = 2.6; g.add(st, cg, bs); scene.add(g);
    return { g, pen, ring, hb, hf, cd, tag, st, cg, bs, t0: tag.material.map, t1: tagTex(p.d.name, NC[p.team], true), rot: p.team ? -1.57 : 1.57, run: 0, sq: 0 }; });
}
const make = { // projectile and crate models
  rmrf() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.42, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#ff5a3c', clearcoat: 1, roughness: .2 }))); const f = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .3), new THREE.MeshStandardMaterial({ color: '#26343b' })); f.position.y = .45; g.add(f); return g; },
  kill9() { const g = new THREE.Group(), w = new THREE.MeshPhysicalMaterial({ color: '#fff', clearcoat: 1 }), r = new THREE.MeshStandardMaterial({ color: '#e23b3b' }), b = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, 1), w), n = new THREE.Mesh(new THREE.ConeGeometry(.24, .5), r); b.rotation.x = n.rotation.x = Math.PI / 2; n.position.z = .75; g.add(b, n); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(box, r); f.scale.set(.05, .4, .35); f.position.set(Math.sin(i * 1.57) * .3, Math.cos(i * 1.57) * .3, -.4); f.rotation.z = -i * 1.57; g.add(f); } return g; },
  itanium() { const g = new THREE.Group(), m = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: '#37444b', roughness: .4 })); m.scale.set(1.7, 2.4, 1.5); m.position.y = 1.2; const s = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: '#38c6ff' })); s.scale.set(1.2, .12, 1.54); s.position.y = 1.9; g.add(m, s); return g; },
  spit() { const m = new THREE.Mesh(new THREE.SphereGeometry(.22, 14, 10), new THREE.MeshPhysicalMaterial({ color: '#a6e22e', clearcoat: 1, roughness: .1 })); return m; },
  crate() { const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: '#e0a055', roughness: .8 }), d = new THREE.MeshStandardMaterial({ color: '#8a5424' }), b = new THREE.Mesh(box, w); b.scale.setScalar(1.15); b.position.y = .6; g.add(b); for (const x of [-.55, .55]) for (const z of [-.55, .55]) { const e = new THREE.Mesh(box, d); e.scale.set(.18, 1.25, .18); e.position.set(x, .6, z); g.add(e); } for (const y of [.08, 1.14]) { const e = new THREE.Mesh(box, d); e.scale.set(1.26, .14, 1.26); e.position.y = y; g.add(e); } const l = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshBasicMaterial({ color: '#ffd23f' })); l.rotation.x = -Math.PI / 2; l.position.y = 1.23; g.add(l); const c = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 10, 0, 7, 0, 1.4), new THREE.MeshStandardMaterial({ color: '#ff7a2f', side: 2 })); c.position.y = 2.1; g.add(c); g.userData.chute = c; g.traverse(o => { o.castShadow = o.isMesh; }); return g; },
  fake() { const m = new THREE.Mesh(ball.geometry, fakeMat); m.castShadow = true; return m; },
};
const bubbles = [], v3 = new THREE.Vector3();
function say(txt, cls, x, y, z, life = 1.4, follow = null) { if (attract) return; if (follow) for (const b of bubbles) if (b.follow === follow) b.l = 0; if (bubbles.length > 7) bubbles[0].l = 0; const e = document.createElement('div'); e.className = cls; e.textContent = txt; $('world').append(e); bubbles.push({ e, x, y, z, l: life, m: life, follow, w: e.offsetWidth, h: e.offsetHeight }); }
const quip = (p, always) => { if (always || Math.random() < .45) { say(pick(p.d.quips[lang]), 'bub', 0, 3.7, 0, 1.7, p); if (!attract) audio.voice(.8 + p.i * .1 + (p.d.stats.speed - 5) * .04); } };
const logs = []; let lastLog = ''; function log(k, v) { lastLog = t(k, v); if (attract) return; logs.push(lastLog); if (logs.length > 3) logs.shift(); $('log').replaceChildren(...logs.map(l => { const d = document.createElement('div'); d.textContent = l; return d; })); }
let bt; function banner(a, b = '', d = 1.6) { const e = $('banner'); clearTimeout(bt); e.className = ''; e.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; e.append(s); } void e.offsetWidth; e.className = 'show'; bt = setTimeout(() => { e.textContent = ''; }, d * 1000); }
const conf = ['#ffd23f', '#38c6ff', '#ff7a2f', '#a66bff', '#ffffff', '#3dff8b'];
function events() {
  const S = attract ? new Proxy({}, { get: () => () => 0 }) : sfx, b = M.ball;
  for (const e of M.events.splice(0)) { const p = e.p, n = p && p.d.name; switch (e.type) {
    case 'count': S.count(); if (!attract) banner(String(e.n), '', .75); break;
    case 'start': S.whistle(); $('ref').className = ''; if (!attract) banner(t(e.fk ? 'freekick' : 'go'), '', .8); if (!e.fk) { log('l_start'); A.burnt.fill(0); } break;
    case 'shoot': S.kick(e.c); spark(8 + e.c * 14, b.x, .4, b.z, ['#fff', '#ffd23f'], 5, .14, .35, 2); if (e.fire) { say('-Syu !', 'flo', b.x, 2, b.z); shake = .5; } break;
    case 'pass': S.pass(); break; case 'bounce': S.bounce(); break; case 'wall': if (e.v > 5) S.wall(); break;
    case 'post': S.post(); shake = Math.min(1, .25 + e.v * .02); A.jolt[e.side > 0 ? 1 : 0] = 1; spark(22, b.x, b.y, b.z, ['#fff', '#ffe27a'], 8, .16, .5, 5); if (e.v > 7) say(t(e.part), 'flo', b.x - e.side * 2, 3.6, b.z, 1.5); break;
    case 'blood': { const q = Math.min(3, e.n / 14); spark(10 + q * 22 | 0, p.x, 1.2 + p.y, p.z, ['#c4121f', '#e3202c', '#8d0a14'], 3 + q * 2, .2, .8, 5 + q * 2); for (let i = 0; i < 1 + q * 2; i++) A.stain(p.x + (Math.random() - .5) * q * 1.6, p.z + (Math.random() - .5) * q * 1.6, .5 + Math.random() * q * .7); break; }
    case 'crunch': S.crunch(); shake = .7; slow = CALM ? 0 : .22; flash(e.q.x, 1.2, e.q.z, 1.7, '#ff5148', .25); say(pick(lang === 'fr' ? ['CRAC', 'AÏE', 'BOUCHERIE', 'SIGKILL'] : ['CRACK', 'OUCH', 'BUTCHERY', 'SIGKILL']), 'flo hit', e.q.x, 2.8, e.q.z, 1.2); break;
    case 'insult': say(pick(INSULTS[lang]), 'bub', 0, 3.7, 0, 2, p); if (!attract) { audio.voice(.7 + p.i * .08); audio.voice(1.1); } if (e.q) log('l_insult', { p: n, q: e.q.d.name }); break;
    case 'spit': S.spit(); break; case 'splat': S.splat(); spark(16, e.q.x, 1.9, e.q.z, ['#a6e22e', '#d4ff6a'], 4, .16, .5, 4); say(lang === 'fr' ? 'BEURK' : 'YUCK', 'flo', e.q.x, 2.8, e.q.z, 1); log('l_spit', { p: n, q: e.q.d.name }); break;
    case 'perfect': S.perfect(); say(t('perfect'), 'flo', p.x, 3.2, p.z, 1); flash(p.x, .6, p.z, 1.6, '#25e06f', .3); break;
    case 'ko': say('K.-O.', 'flo hit', p.x, 3.4, p.z, 1.8); log('l_ko', { p: n }); break;
    case 'nofoul': log('l_nofoul'); break;
    case 'card': S.card(); if (!attract) { $('banner').textContent = ''; const f = $('ref'), s = document.createElement('small'); s.textContent = n; f.className = e.red ? 'red' : ''; f.querySelector('b').textContent = t(e.red ? 'red' : 'yellow'); f.querySelector('b').append(s); void f.offsetWidth; f.classList.add('show'); } quip(p, true); log(e.red ? 'l_red' : 'l_card', { p: n }); break; case 'slide': S.slide(); spark(6, p.x, .2, p.z, ['#c9ffe0', '#fff'], 3, .14, .4, 2); break;
    case 'tackle': S.tackle(); shake = .22; spark(14, e.q.x, 1, e.q.z, ['#fff', '#ffd23f', '#ff7a2f'], 6, .18, .5, 5); say(pick(['PAF', 'SIGKILL', 'BONK', '403']), 'flo', e.q.x, 2.4, e.q.z, .8); log('l_tackle', { p: n, q: e.q.d.name }); break;
    case 'steal': case 'trap': S.pass(); break; case 'thud': S.bounce(); spark(6, p.x, .1, p.z, ['#c9ffe0'], 3, .14, .3, 2); break;
    case 'save': S.save(); say('403', 'flo', p.x, 3, p.z); quip(p, true); log('l_save', { p: n }); break;
    case 'boom': S.boom(); shake = .9; flash(e.x, 1, e.z, e.r, '#fff3c0'); flash(e.x, .8, e.z, e.r * .7, '#ff7a2f', .5); spark(60, e.x, .8, e.z, ['#ff7a2f', '#ffd23f', '#fff', '#3a4a52'], 12, .34, .9, 11); say(pick(['SEGFAULT', 'BOUM', 'KERNEL PANIC', 'CORE DUMPED']), 'flo', e.x, 3, e.z); log('l_boom'); break;
    case 'burn': S.boom(); shake = .5; spark(24, p.x, 1, p.z, ['#ff7a2f', '#ffd23f'], 7, .25, .6, 7); break;
    case 'crash': S.crash(); say(pick(p.d.quips[lang]), 'bub', 0, 4.4, 0, 2.2, p); log('l_crash', { p: n }); break;
    case 'special': S.special(); flash(p.x, 1, p.z, e.s.id === 'flare' ? 9 : 3, p.d.c1, .5); spark(30, p.x, 1, p.z, [p.d.c1, p.d.c2, '#fff'], 8, .24, .8, 8); say(e.s.name, 'bub', 0, 3.7, 0, 2, p); if (!attract) audio.voice(1.1); log('l_special', { p: n, s: e.s.name }); break;
    case 'item': S.kick(.6); say(t('item_' + e.it), 'bub', 0, 3.7, 0, 1.4, p); break; case 'crate': S.crate(); log('l_crate'); break;
    case 'pick': S.pick(); spark(18, p.x, 1, p.z, ['#ffd23f', '#fff'], 5, .2, .6, 7); say(t('item_' + e.it), 'flo', p.x, 3, p.z, 1.2); log('l_pick', { p: n, s: t('item_' + e.it) }); break;
    case 'golden': S.whistle(); if (!attract) banner(t('golden'), t('goldenSub'), 2.2); break;
    case 'goal': S.goal(); S.whistle(); slow = CALM ? 0 : .9; shake = 1; flash(b.x, 1.5, b.z, 5, TC[e.team], .6); for (let i = 0; i < 5; i++) spark(44, b.x - Math.sign(b.x) * (2 + i * 2.5), 1, (i - 2) * 4, conf, 9, .26, 2, 15); if (e.golazo) { A.burn[e.side > 0 ? 1 : 0] = 5; S.fire(); shake = 1.4; flash(b.x, 2, b.z, 7, '#ff7a2f', .7); } if (!attract) banner(e.own ? t('own') : e.golazo ? t('topbin') : t('goal'), n ? `${n} · ${e.bar ? t('offbar') : 'exit 0'}` : '', e.golazo ? 3.6 : 2.7); if (p) { quip(p, true); log(e.golazo ? 'l_golazo' : 'l_goal', { p: n }); } break;
    case 'end': if (attract) demo(); else setTimeout(showEnd, 700); break;
  } }
}
const demo = () => { attract = true; const s = ROSTER.map(r => r.id).sort(() => Math.random() - .5); mount(new Match({ home: s.slice(0, 5), away: s.slice(5), humans: [false, false] })); };

// ---- input
const K = {}, once = new Set(), tk = { x: 0, z: 0, shoot: false };
const map1 = { shoot: ['d'], pass: ['s'], tackle: ['q'], sprint: ['z', 'shift'], insult: ['x'], spit: ['w'], special: [' '], item: ['e'] }, map2 = { shoot: ['h'], pass: ['g'], tackle: ['f'], sprint: ['t'], insult: ['b'], spit: ['v'], special: ['r'], item: ['y'] }, HOLD = ['shoot', 'sprint'], EDGE = ['pass', 'tackle', 'insult', 'spit', 'special', 'item'];
// Letters are matched by what is printed on the key, so the layout does not matter.
addEventListener('keydown', e => { audio.unlock(); if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (screen === 'match' && (k === ' ' || k.startsWith('arrow'))) e.preventDefault(); if (e.repeat) return; K[k] = true; once.add(k); if (k === 'escape' || k === 'p') { if (screen === 'match') show('pause'); else if (screen === 'pause') show('match'); else if (['select', 'players', 'help', 'keys'].includes(screen)) show('title'); } if (k === 'm') mute(); if (k === 'c') stocks(); });
addEventListener('keyup', e => { K[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { for (const k in K) K[k] = false; tk.x = tk.z = 0; tk.shoot = false; if (screen === 'match') show('pause'); }); document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'match') show('pause'); });
addEventListener('pointerdown', () => audio.unlock());
const padOld = [{}, {}], OFF = { pass: false, tackle: false, insult: false, spit: false, special: false, item: false };
function pad(i) { const g = navigator.getGamepads?.()[i]; if (!g) return null; const b = n => !!g.buttons[n]?.pressed, dz = v => Math.abs(v) > .2 ? v : 0, o = { x: dz(g.axes[0]) + (b(15) - b(14)), z: dz(g.axes[1]) + (b(13) - b(12)), shoot: b(0), pass: b(1), tackle: b(2), sprint: b(5) || b(7), special: b(3), item: b(4), insult: b(10), spit: b(11), start: b(9) }, old = padOld[i], r = { ...o }; for (const k of [...EDGE, 'start']) r[k] = o[k] && !old[k]; padOld[i] = o; return r; }
function inputs() {
  const ax = (l, r, u, d) => ({ x: (K[r] ? 1 : 0) - (K[l] ? 1 : 0), z: (K[d] ? 1 : 0) - (K[u] ? 1 : 0) }), arr = ax('arrowleft', 'arrowright', 'arrowup', 'arrowdown'), ijkl = ax('j', 'l', 'i', 'k'), btn = m => Object.fromEntries([...HOLD.map(a => [a, m[a].some(k => K[k])]), ...EDGE.map(a => [a, m[a].some(k => once.has(k))])]);
  const mix = (a, g) => { if (!g) return a; if (g.start && screen === 'match') show('pause'); const o = { x: a.x || g.x, z: a.z || g.z }; for (const k of [...HOLD, ...EDGE]) o[k] = a[k] || g[k]; return o; };
  const g0 = pad(0), g1 = pad(1); let r; if (two) r = g1 ? [mix({ ...arr, ...btn(map1) }, g0), mix({ ...ijkl, ...btn(map2) }, g1)] : [{ ...arr, ...btn(map1) }, mix({ ...ijkl, ...btn(map2) }, g0)];
  else r = [mix({ x: arr.x || tk.x, z: arr.z || tk.z, ...btn(map1) }, g0)];
  if (TOUCH) { r[0].shoot ||= tk.shoot; r[0].sprint ||= tk.sprint; for (const k of EDGE) r[0][k] ||= once.has('t' + k); } return r;
}
{ const s = $('stick'), n = s.firstElementChild; const mv = e => { const q = s.getBoundingClientRect(), x = (e.clientX - q.left - q.width / 2) / (q.width / 2), y = (e.clientY - q.top - q.height / 2) / (q.height / 2), m = Math.max(1, Math.hypot(x, y)); tk.x = x / m; tk.z = y / m; n.style.transform = `translate(${tk.x * 48}px,${tk.z * 48}px)`; }, up = () => { tk.x = tk.z = 0; n.style.transform = ''; };
  s.addEventListener('pointerdown', e => { s.setPointerCapture(e.pointerId); mv(e); }); s.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') mv(e); }); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
  for (const b of document.querySelectorAll('#btns button')) { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (k === 'shoot') tk.shoot = true; else if (k === 'sprint') { tk.sprint = !tk.sprint; b.setAttribute('aria-pressed', tk.sprint); } else once.add('t' + k); }); const off = () => { if (k === 'shoot') tk.shoot = false; }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); } }

// ---- screens
function show(s) { screen = s; body.dataset.screen = s; if (s === 'match') { document.activeElement?.blur(); return; } if (s === 'title' && !attract) demo(); if (s === 'select') renderSelect(); if (s === 'players') renderPlayers(); if (s === 'help') renderHelp(); if (s === 'keys') $('keysBody').innerHTML = keysHTML(two); if (s === 'pause') $('pauseKeys').innerHTML = keysHTML(two); const f = document.querySelector(`#${s} .big, #${s} button`); f?.focus({ preventScroll: true }); }
const title3 = p => `<h3><i style="background:${p.c1}"></i>${p.name}</h3>`, power = p => `<p class="pow"><b>${p.special.name}</b> ${p.special[lang]}</p>`;
function renderSelect() {
  $('pickHelp').textContent = t(two ? 'pickHelp2' : 'pickHelp'); const p = byId(cur);
  $('grid').innerHTML = ROSTER.map(r => { const i = picks.indexOf(r.id); return `<button class="slot ${i >= 0 ? 'on' : ''} ${r.id === cur ? 'cur' : ''}" data-id="${r.id}" aria-pressed="${i >= 0}"><img src="${thumbs[r.id]}" alt="">${r.name}<small>${i >= 0 ? t(ROLES[i]) : ''}</small></button>`; }).join('');
  $('card').innerHTML = title3(p) + `<p class="bio">${p.bio[lang]}</p>` + radar(p) + power(p);
  const seg = (id, o, v, f) => { $(id).innerHTML = o.map(([k, l]) => `<button data-v="${k}" aria-pressed="${k === v}">${l}</button>`).join(''); $(id).onclick = e => { const b = e.target.closest('button'); if (b) { f(+b.dataset.v); sfx.click(); renderSelect(); } }; };
  $('diff').hidden = two; $('diff').style.display = two ? 'none' : ''; seg('diff', [[0, t('easy')], [1, t('normal')], [2, t('hard')]], level, v => { level = v; store.set('itss-level', v); }); seg('dur', [[60, '1 min'], [120, '2 min'], [180, '3 min']], length, v => { length = v; store.set('itss-len', v); });
  $('bKick').disabled = picks.filter(Boolean).length !== 5;
}
$('grid').onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; const id = b.dataset.id, i = picks.indexOf(id); cur = id; if (i >= 0) picks[i] = null; else { const f = [0, 1, 2, 3, 4].find(k => !picks[k]); if (f !== undefined) picks[f] = id; } sfx.click(); audio.voice(1); renderSelect(); $('grid').querySelector(`[data-id="${id}"]`).focus({ preventScroll: true }); };
$('grid').addEventListener('pointerover', e => { const b = e.target.closest('[data-id]'); if (b && e.pointerType === 'mouse' && cur !== b.dataset.id) { cur = b.dataset.id; const p = byId(cur); $('card').innerHTML = title3(p) + `<p class="bio">${p.bio[lang]}</p>` + radar(p) + power(p); for (const s of $('grid').children) s.classList.toggle('cur', s === b); } });
const order = ids => { const l = ids.map(byId), take = f => l.splice(l.indexOf([...l].sort((a, b) => f(b) - f(a))[0]), 1)[0].id, gk = take(p => p.stats.defense - p.stats.speed * .5), df = take(p => p.stats.defense), md = take(p => p.stats.pass); return [gk, df, md, ...l.map(p => p.id)]; };
function renderPlayers() { $('cards').innerHTML = ROSTER.map(p => `<article class="pc"><div class="top"><img src="${thumbs[p.id]}" alt=""><div>${title3(p)}<p class="bio">${p.bio[lang]}</p></div></div>${radar(p)}${power(p)}</article>`).join(''); }
const cap = (k, l, c = '') => `<div class="k ${c}"><b>${k}</b>${l ? t(l) : ''}</div>`, gap = '<div class="k none"></div>';
const cluster = (m, mv, sp) => `<div class="r">${gap}${m[0]}${m[1]}</div><div class="r">${m[2]}${m[3]}${m[4]}</div><div class="r">${m[5]}${m[6]}${m[7]}</div>${sp}`;
const arrows = a => `<div class="r">${gap}${cap(a[0])}${gap}</div><div class="r">${cap(a[1])}${cap(a[2])}${cap(a[3])}</div><p>${t('kMove')}</p>`;
const keysP1 = () => cluster([cap('Z', 'kRun'), cap('E', 'kItem'), cap('Q', 'kTackle'), cap('S', 'kPass'), cap('D', 'kShoot', 'y'), cap('W', 'kSpit'), cap('X', 'kInsult'), cap('C', 'kPrice')], 0, `<div class="r">${gap}${cap(lang === 'fr' ? 'Espace' : 'Space', 'kPower', 'w')}</div>`);
const keysP2 = () => cluster([cap('T', 'kRun'), cap('Y', 'kItem'), cap('F', 'kTackle'), cap('G', 'kPass'), cap('H', 'kShoot', 'y'), cap('V', 'kSpit'), cap('B', 'kInsult'), cap('R', 'kPower')], 0, '');
const tips = () => `<ul><li>${t('tip1')}</li><li>${t('tip2')}</li><li>${t('tip3')}</li></ul>`;
const keysHTML = both => (TOUCH ? '' : `<div>${both ? `<h3>${t('p1')}</h3>` : ''}${keysP1()}</div><div>${both ? '<h3>&nbsp;</h3>' : ''}${arrows(['↑', '←', '↓', '→'])}</div>${both ? `<div><h3>${t('p2')}</h3>${keysP2()}</div><div><h3>&nbsp;</h3>${arrows(['I', 'J', 'K', 'L'])}</div>` : ''}`) + tips();
function renderHelp() { const k = a => a.map(x => `<kbd>${x}</kbd>`).join(''), dl = r => `<dl>${r.map(([a, b]) => `<dt>${a}</dt><dd>${t(b)}</dd>`).join('')}</dl>`;
  $('helpBody').innerHTML = `<div><h3>${t('p1')}</h3><div class="kb"><div>${keysP1()}</div><div>${arrows(['↑', '←', '↓', '→'])}</div>${tips()}</div><p>${t('pad')}</p></div><div><h3>${t('p2')} (${t('two')})</h3><div class="kb"><div>${keysP2()}</div><div>${arrows(['I', 'J', 'K', 'L'])}</div></div></div><div><h3>${t('crates')}</h3>${dl(['rmrf', 'kill9', 'fork', 'coffee', 'ddos'].map(i => [k([t('item_' + i)]), 'd_' + i]))}</div><div><h3>${t('fouls')}</h3><p>${t('fouls1')}</p><p>${t('fouls2')}</p><p>${t('fouls3')}</p></div>`; }
function start() { if (picks.filter(Boolean).length !== 5) return; attract = false; logs.length = 0; $('log').textContent = ''; const away = order(ROSTER.map(r => r.id).filter(i => !picks.includes(i))); mount(new Match({ home: [...picks], away, humans: [true, two], difficulty: level, duration: length })); body.classList.toggle('two', two); hud(true); sync(0); snap = true; const k = two ? 'itss-keys2' : 'itss-keys'; if (store.get(k)) show('match'); else { store.set(k, '1'); show('keys'); } }
function hints() { $('hints').innerHTML = [['↑↓←→', 'kMove', ''], ['Q', 'kTackle', 'q'], ['S', 'kPass', 's'], ['D', 'kShoot', 'd'], ['Z', 'kRun', 'z'], ['X', 'kInsult', 'x'], ['W', 'kSpit', 'w'], [lang === 'fr' ? 'Espace' : 'Space', 'kPower', ' '], ['E', 'kItem', 'e'], ['C', 'kPrice', 'c']].map(([a, l, k]) => `<span data-key="${k}"><kbd>${a}</kbd>${t(l)}</span>`).join(''); }
function stocks(on = $('market').hidden) { $('market').hidden = !on; if (on) { const d = () => market.render($('market')); d(); market.refresh(d); } }
setInterval(() => { if (!$('market').hidden && !document.hidden) market.refresh(() => market.render($('market'))); }, 60000);
function showEnd() {
  if (attract) return; const w = M.winner, m = [...M.all].sort((a, b) => (b.goals * 3 + b.tackles * .4 + b.saves) - (a.goals * 3 + a.tackles * .4 + a.saves))[0], T = M.teams, tot = T[0].poss + T[1].poss || 1, cr = i => M.all.filter(p => p.team === i).reduce((a, p) => a + p.crashes, 0), cards = i => `<span class="cc"><i></i>${T[i].yellow}</span> <span class="cc r"><i></i>${T[i].red}</span>`, po = Math.round(T[0].poss / tot * 100);
  $('endBody').innerHTML = `<h2>${two ? t(w ? 'win2' : 'win1') : t(w ? 'lose' : 'win')}</h2><div class="fs">${M.score[0]} - ${M.score[1]}</div><div class="mv"><div><div class="top"><img src="${thumbs[m.id]}" alt=""><div><p>${t('mvp')}</p><h3>${m.d.name}</h3></div></div>${radar(m.d, 220)}</div><table><tr><th>${team(0)}</th><th></th><th>${team(1)}</th></tr>${[['possession', po + ' %', 100 - po + ' %'], ['shots', T[0].shots, T[1].shots], ['tackles', T[0].tackles, T[1].tackles], ['cards', cards(0), cards(1)], ['hurt', T[0].hurt | 0, T[1].hurt | 0], ['crashes', cr(0), cr(1)]].map(r => `<tr><td>${r[1]}</td><th>${t(r[0])}</th><td>${r[2]}</td></tr>`).join('')}</table></div><div class="row"><button class="big" id="eR">${t('rematch')}</button><button class="alt" id="eS">${t('pick')}</button><button class="alt" id="eM">${t('menu')}</button></div>`;
  $('eR').onclick = start; $('eS').onclick = () => { demo(); show('select'); }; $('eM').onclick = () => show('title'); show('end');
}
const go = (id, f) => { $(id).onclick = () => { sfx.click(); f(); }; };
go('bPlay', () => { two = false; show('select'); }); go('bTwo', () => { two = true; show('select'); }); go('bPlayers', () => show('players')); go('bHelp', () => show('help')); go('bKick', start); go('bAuto', () => { picks = order(ROSTER.map(r => r.id).sort(() => Math.random() - .5).slice(0, 5)); renderSelect(); }); go('bGo', () => show('match')); $('bMarket').onclick = () => { stocks(); if (screen === 'match') $('bMarket').blur(); }; hints(); go('bPause', () => show('pause')); go('bResume', () => show('match')); go('bQuit', () => show('title')); go('bLang', () => { setLang(lang === 'fr' ? 'en' : 'fr'); hudKey = ''; hints(); if (!$('market').hidden) market.render($('market')); if (screen === 'keys' || screen === 'pause') show(screen); if (screen === 'select') renderSelect(); if (screen === 'players') renderPlayers(); if (screen === 'help') renderHelp(); if (screen === 'end') showEnd(); });
for (const b of document.querySelectorAll('.back')) b.onclick = () => { sfx.click(); show('title'); };
function mute() { $('bMute').setAttribute('aria-pressed', audio.toggleMute()); } $('bMute').onclick = mute; $('bMute').setAttribute('aria-pressed', audio.muted); if (TOUCH) $('bTwo').style.display = 'none';

// ---- frame
let hudKey = '', scrKey = ''; const mk = ['', ''];
const clock = () => M.golden ? '+' : `${Math.ceil(M.time) / 60 | 0}:${String(Math.ceil(M.time) % 60).padStart(2, '0')}`;
function hud(force) {
  const key = M.score.join() + clock() + lang; if (key !== hudKey || force) { hudKey = key; $('nA').textContent = team(0); $('nB').textContent = team(1); $('sA').textContent = M.score[0]; $('sB').textContent = M.score[1]; $('clock').textContent = clock(); }
  [0, 1].forEach(i => { const e = $('me' + i), T = M.teams[i], c = T.ctrl; if (!M.humans[i] || !c) { if (mk[i]) { e.innerHTML = ''; mk[i] = ''; } return; } const k = c.id + T.item + lang; if (k !== mk[i] || force) { mk[i] = k; e.innerHTML = `<img src="${thumbs[c.id]}" alt=""><div><b>${c.d.name}</b><div class="g"><i></i></div><div class="g st"><i></i></div><small>${c.d.special.name}</small><small>${T.item ? t('item_' + T.item) : t('noitem')}</small></div>`; } e.querySelector('.g i').style.transform = `scaleX(${T.power})`; e.classList.toggle('full', T.power >= 1); const st = e.querySelector('.st'); st.firstChild.style.transform = `scaleX(${c.stam})`; st.classList.toggle('out', c.winded); });
  for (const s of $('hints').children) s.classList.toggle('down', !!K[s.dataset.key]);
}
const mm = $('map').getContext('2d');
function minimap() { const w = 200, h = 120, X = x => (x + L) / (2 * L) * w, Z = z => (z + W) / (2 * W) * h; mm.clearRect(0, 0, w, h); mm.fillStyle = 'rgba(18,99,58,.85)'; mm.fillRect(0, 0, w, h); mm.strokeStyle = 'rgba(255,255,255,.7)'; mm.lineWidth = 2; mm.strokeRect(1, 1, w - 2, h - 2); mm.beginPath(); mm.moveTo(w / 2, 0); mm.lineTo(w / 2, h); mm.stroke(); for (const p of M.players) { const me = M.humans[p.team] && M.teams[p.team].ctrl === p; mm.fillStyle = TC[p.team]; mm.beginPath(); mm.arc(X(p.x), Z(p.z), me ? 7 : 5, 0, 7); mm.fill(); if (me) { mm.strokeStyle = '#fff'; mm.lineWidth = 2.5; mm.stroke(); } } mm.fillStyle = '#fff'; mm.strokeStyle = '#0c2429'; mm.lineWidth = 2; mm.beginPath(); mm.arc(X(M.ball.x), Z(M.ball.z), 4, 0, 7); mm.fill(); mm.stroke(); }
const gauges = [0, 1].map(() => { const e = document.createElement('div'); e.className = 'gauge'; e.innerHTML = '<i></i>'; e.style.display = 'none'; $('world').append(e); return e; });
function gauge() { gauges.forEach((e, i) => { const p = M.teams[i].ctrl, on = !attract && M.humans[i] && p && p.charge > 0; e.style.display = on ? 'block' : 'none'; if (!on) return; v3.set(p.x, p.y + 4.7 * p.scale, p.z).project(cam); e.style.transform = `translate(${clamp((v3.x + 1) / 2 * innerWidth - 85, 6, innerWidth - 176)}px,${clamp((1 - v3.y) / 2 * innerHeight - 12, 70, innerHeight - 120)}px)`; e.firstChild.style.transform = `scaleX(${1 - p.charge})`; e.classList.toggle('good', p.charge >= SWEET[0] && p.charge <= SWEET[1]); }); }
const cp = new THREE.Vector3(0, 20, 30), cl = new THREE.Vector3(), q = new THREE.Quaternion(), axis = new THREE.Vector3(); let snap = true, now = 0, acc = 0, prev = performance.now(), fpsT = 0, fpsN = 0;
function sync(dt) {
  const b = M.ball, joy = M.phase === 'goal' || M.phase === 'end';
  M.all.forEach((p, i) => { const v = views[i]; if (v.g.visible === p.out) { v.g.visible = !p.out; if (p.out) spark(40, p.x, 1, p.z, ['#dfe8ea', '#9fb0b6', '#fff'], 4, .4, .9, 6); } if (p.out) return; const sp = Math.hypot(p.vx, p.vz); v.g.position.set(p.x, 0, p.z); const pen = v.pen; pen.position.y = p.y; let d = Math.atan2(p.fx, p.fz) - v.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); v.rot += d * Math.min(1, dt * 14); pen.rotation.y = v.rot; const s = p.scale; pen.scale.setScalar(s); v.ring.scale.setScalar(s);
    v.run += (Math.min(1, p.stun > 0 ? 0 : sp / 8) - v.run) * .2; const win = joy && p.team === (M.phase === 'end' ? M.winner : M.scorer); animate(pen, { t: now + i * .37, seed: i * .13, run: v.run, stun: p.stun, kind: p.stunKind, slide: p.tackleT > 0, kick: p.kickAnim, joy: win ? i + 1 : 0, air: p.y, cloak: p.eff.cloak > 0, limp: p.hp < 60, goo: p.goo > 0 });
    if (p.sprint && !p.winded && sp > 7 && p.y < .1 && Math.random() < .35) spark(1, p.x - p.fx * .6, .15, p.z - p.fz * .6, ['#d9ffe6', '#fff'], 1.2, .22, .35, 1.5);
    const hy = 2.72 * s + p.y; v.hb.visible = v.hf.visible = !attract && p.eff.cloak <= 0; v.hb.position.y = v.hf.position.y = hy; const hw = Math.max(.02, 1.4 * p.hp / 100); v.hf.scale.x = hw; v.hf.center.x = .7 / hw; v.hf.material = hpFg[p.hp > 60 ? 0 : p.hp > 30 ? 1 : 2]; v.cd.visible = p.yellow > 0 && !attract; v.cd.material = cardM[p.yellow > 1 ? 1 : 0]; v.cd.position.y = hy; v.cd.center.x = 3.6;
    if (p.hp < 40 && sp > 3 && Math.random() < .03) A.stain(p.x, p.z, .35 + Math.random() * .3);
    const ctl = M.humans[p.team] && M.teams[p.team].ctrl === p; const tex = ctl ? v.t1 : v.t0; if (v.tag.material.map !== tex) v.tag.material.map = tex; v.tag.visible = !attract && !(p.eff.cloak > 0 && !ctl); v.tag.position.y = 2.95 * s + p.y + (ctl ? .65 : .5); v.tag.material.opacity = ctl ? 1 : .8; const ch = ctl && p.charge > 0; v.ring.material.color.set(ch ? (p.charge > .85 ? '#ff5a3c' : '#ffffff') : TC[p.team]); if (ctl) v.ring.scale.setScalar(s * (1.15 + p.charge * .5 + Math.sin(now * 8) * .04));
    v.st.visible = p.stun > 0 && p.stunKind !== 'bsod' && p.stunKind !== 'jail'; v.st.rotation.y = now * 5; v.st.position.y = (p.stunKind === 'dazed' ? 2.7 : 1.4) + p.y; v.cg.visible = p.stun > 0 && p.stunKind === 'jail'; v.bs.visible = p.stun > 0 && p.stunKind === 'bsod';
    if (p.eff.speed > 0 && sp > 4 && Math.random() < .4) spark(1, p.x, .3, p.z, ['#fff', p.d.c1], 1, .18, .4, 1); if (p.eff.slow > 0 && Math.random() < .12) spark(1, p.x, 2.4, p.z, ['#ff5a3c'], 1, .16, .5, 2); if (p.eff.fire > 0 && Math.random() < .5) spark(1, p.x, 1.2, p.z, ['#ff7a2f', '#ffd23f'], 1.4, .2, .45, 4); });
  ball.position.set(b.x, b.y, b.z); const bs = Math.hypot(b.vx, b.vz); if (bs > .2) { axis.set(b.vz / bs, 0, -b.vx / bs); q.setFromAxisAngle(axis, bs * dt / .48); ball.quaternion.premultiply(q); } if (b.fire > 0 || (b.far && !b.owner)) spark(4, b.x, b.y, b.z, ['#ff5a3c', '#ff7a2f', '#ffd23f'], 2, .34, .5, 3); else if (bs > 17) spark(1, b.x, b.y, b.z, ['#fff'], .5, .16, .3, .6);
  const seen = new Set(), put = (id, kind) => { seen.add(id); let o = objs.get(id); if (!o) { o = make[kind](); scene.add(o); objs.set(id, o); } return o; };
  for (const c of M.crates) { const o = put(c.id, 'crate'); o.position.set(c.x, c.y, c.z); o.userData.chute.visible = c.y > .05; o.rotation.y = c.y > 0 ? now : o.rotation.y + dt * .6; }
  for (const s of M.shots) { const o = put(s.id, s.kind); o.position.set(s.x, s.y, s.z); if (s.kind === 'kill9') { o.rotation.y = Math.atan2(s.vx, s.vz); spark(1, s.x, s.y, s.z, ['#ff7a2f', '#dfe8ea'], 1, .24, .5, 1); } if (s.kind === 'rmrf') { o.rotation.x += dt * 8; o.scale.setScalar(1 + Math.sin(now * 30) * .12 * (1.6 - s.t)); } }
  for (const f of M.fakes) { const o = put(f.id, 'fake'); o.position.set(f.x, f.y, f.z); o.rotation.x += dt * 9; o.scale.setScalar(Math.min(1, f.t * 2)); }
  for (const [id, o] of objs) if (!seen.has(id)) { scene.remove(o); objs.delete(id); }
}
function fx(dt) {
  A.goals(dt, now); for (const i of [0, 1]) if (A.burn[i] > 0) { const s = i ? 1 : -1; for (let k = 0; k < 9; k++) { const top = Math.random() < .4; spark(1, s * (L + .1 + Math.random() * 1.9), top ? GOALH : Math.random() * 2.4, (Math.random() - .5) * 2 * GOAL, ['#ff3b1f', '#ff7a2f', '#ffb52e', '#ffe27a'], .7, .5, .75, 7); } if (Math.random() < .3) spark(1, s * (L + 1), GOALH, (Math.random() - .5) * 2 * GOAL, ['#3a3f42'], 1, .6, 1.1, 9); }
  for (let i = 0; i < PN; i++) { const p = PP[i]; if (p.l > 0) { p.l -= dt; p.vy -= 15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .08) { p.y = .08; p.vy *= -.3; p.vx *= .8; p.vz *= .8; } O.position.set(p.x, p.y, p.z); O.rotation.set(p.l * 7, p.l * 5, 0); O.scale.setScalar(Math.max(0, p.s * Math.min(1, p.l / p.m * 2.5))); } else O.scale.setScalar(0); O.updateMatrix(); parts.setMatrixAt(i, O.matrix); } parts.instanceMatrix.needsUpdate = true;
  for (const r of rings) if (r.visible) { const u = r.userData; u.t += dt; const k = u.t / u.d; r.scale.setScalar(u.r * (1 - (1 - k) ** 3) + .01); r.material.opacity = .75 * (1 - k); if (k >= 1) r.visible = false; }
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.l -= dt; if (b.l <= 0) { b.e.remove(); bubbles.splice(i, 1); continue; } const p = b.follow; v3.set(p ? p.x : b.x, (p ? p.y + 1.2 * (p.scale - 1) : (b.m - b.l) * 1.6) + b.y, p ? p.z : b.z).project(cam); const k = Math.min(1, (b.m - b.l) * 9), x = clamp((v3.x + 1) / 2 * innerWidth - b.w / 2, 6, innerWidth - b.w - 6), y = clamp((1 - v3.y) / 2 * innerHeight - b.h, 66, innerHeight - 90); b.e.style.transform = `translate(${x}px,${y}px) scale(${k})`; b.e.style.opacity = Math.min(1, b.l * 4); }
}
let hero = null;
function camera(dt) {
  const show = screen === 'select'; if (hero && (!show || hero.userData.id !== cur)) { podium.remove(hero); hero = null; } podium.visible = show;
  if (show) { if (!hero) { hero = heroes[cur] ??= makePenguin(cur); podium.add(hero); hero.rotation.y = -.5; heroT = now; } hero.rotation.y += dt * .7; animate(hero, { t: now, run: 0, joy: now - heroT < .8 ? 1 : 0, stun: 0 }); const wide = innerWidth / innerHeight; cam.position.set(1.35 * Math.min(1.6, wide) * .8, 2.9, SZ + 10.4); cam.lookAt(1.35 * Math.min(1.6, wide) * .8, .55, SZ); snap = true; return; }
  const b = M.ball, asp = innerWidth / innerHeight, k = clamp(1.75 / asp, .88, 1.5); let px, py, pz, lx, ly, lz;
  if (attract) { const a = now * .09; px = Math.sin(a) * 15 - 5; py = 8; pz = 23; lx = b.x * .4 - 6; ly = 1.5; lz = -1; } else { lx = clamp(b.x * .82, -19.5, 19.5); lz = b.z * .55 + .6; ly = 0; const near = M.phase === 'goal' ? .72 : M.phase === 'card' ? .66 : 1; if (M.phase === 'card') { const o = M.players.find(p => p.leaving) || M.fk; lx = clamp(o.x, -22, 22); lz = o.z * .6 - 1; } px = lx * .93; py = 19 * k * near; pz = lz + 24.5 * k * near; }
  const s = snap ? 1 : 1 - Math.exp(-dt * 3.6); cp.lerp(v3.set(px, py, pz), s); cl.lerp(v3.set(lx, ly, lz), s); snap = false; const j = CALM ? 0 : shake * .45; shake = Math.max(0, shake - dt * 2.4); cam.position.set(cp.x + (Math.random() - .5) * j, cp.y + (Math.random() - .5) * j, cp.z); cam.lookAt(cl);
}
let heroT = 0;
function frame(ts) {
  requestAnimationFrame(frame); let dt = Math.min(.05, (ts - prev) / 1000); prev = ts; if (dt <= 0) return;
  fpsT += dt; if (++fpsN === 90) { if (fpsT / 90 > .027 && dpr > .8 && screen === 'match') { dpr = Math.max(.8, dpr * .8); resize(); } fpsT = fpsN = 0; } // keeps weak GPUs fluid
  const run = attract ? !['players', 'help', 'select'].includes(screen) : screen === 'match'; slow = Math.max(0, slow - dt); if (slow > 0) dt *= .35; now += dt;
  if (run) { acc += dt; let I = attract ? [] : inputs(); while (acc >= 1 / 60) { acc -= 1 / 60; M.step(1 / 60, I); I = I.map(i => ({ ...i, ...OFF })); once.clear(); } events(); sync(dt); fx(dt); gauge(); if (!attract) { hud(); if (!TOUCH) minimap(); } } else once.clear();
  if (screen === 'players' || screen === 'help') return;
  const k = M.score.join() + clock() + lastLog + (M.phase === 'goal'); if (k !== scrKey) { scrKey = k; A.screen([team(0), team(1)], M.score, clock(), lastLog, M.phase === 'goal' && t('goal')); }
  A.update(now, M.phase === 'goal' || M.phase === 'end', M.phase === 'end' ? M.winner : M.scorer || 0); camera(dt); R.render(scene, cam);
}
demo(); await bar(100); show('title'); requestAnimationFrame(frame);
window.__itss = { A, get M() { return M; }, get screen() { return screen; }, info: R.info, show, get dpr() { return dpr; } }; // used by tools/play.mjs
