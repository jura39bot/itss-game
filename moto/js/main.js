// Penguin Rash: rendering, input, garage and screens. The race itself lives in sim.js.
import { TOUCH, steer } from '../../js/touch.js';
import * as THREE from 'three';
import { picture } from '../../js/post.js';
import { puffs, shocks, ribbon, weather } from '../../js/fx.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ROSTER, byId, INSULTS } from '../../js/roster.js';
import { t, lang, setLang, apply, store } from '../../js/i18n.js';
import { makePenguin, animate } from '../../js/penguin.js';
import { radar } from '../../js/radar.js';
import * as audio from '../../js/audio.js';
import { AXES, STATS, BIO, BIKES, WEAPONS, TRACKS, PRIZES } from './data.js';
import { Race } from './sim.js';
import { gamesNav } from '../../js/kit.js';
import { World, makeBike, makeWeapon, makeCar, makePost, makeGnu, makeItem, canvasTex } from './world.js';

const $ = id => document.getElementById(id), $$ = q => document.querySelector(q), body = document.body, sfx = audio.sfx, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, pick = a => a[Math.random() * a.length | 0], money = n => lang === 'fr' ? `${n} $` : `$${n}`;
let R; try { R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' }); } catch (e) { $$('#load p').textContent = t('webgl'); throw e; }
const post = picture(R, { glow: .5, radius: .5, ao: .6, vig: .16 }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = .95;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, .3, 1300); scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const hemi = new THREE.HemisphereLight('#fff', '#888', 1), sun = new THREE.DirectionalLight('#fff', 2.4); sun.castShadow = true; sun.shadow.mapSize.setScalar(TOUCH ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 34, bottom: -26, far: 110 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(hemi, sun, sun.target);
let dpr = Math.min(devicePixelRatio, TOUCH ? 1.5 : 2); const resize = () => { R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', resize);
const bar = v => { $('loadbar').style.width = v + '%'; return new Promise(r => setTimeout(r)); };

// ---- saved career
const save = Object.assign({ cash: 0, bikes: [0], bike: 0, open: 1, rider: 'ubuntu', level: 0, track: 0 }, JSON.parse(store.get('itss-moto') || '{}')), keep = () => store.set('itss-moto', JSON.stringify(save));

gamesNav('moto'); apply(); await document.fonts.load('40px "Lilita One"').catch(() => 0); await bar(20);
const thumbs = {};
{ const s = new THREE.Scene(); s.environment = scene.environment; s.environmentIntensity = .7; const k = new THREE.DirectionalLight('#fff', 2.6); k.position.set(2, 4, 5); s.add(k, new THREE.AmbientLight('#fff', .5)); const c = new THREE.PerspectiveCamera(24, 1, .1, 30); c.position.set(1.1, 2.2, 7); c.lookAt(0, 1.32, 0); R.setPixelRatio(1); R.setSize(192, 192, false); R.setClearColor(0, 0); for (const [i, p] of ROSTER.entries()) { const g = makePenguin(p.id); s.add(g); animate(g, { t: .5, run: 0 }); R.render(s, c); thumbs[p.id] = R.domElement.toDataURL('image/png'); s.remove(g); await bar(24 + i * 5); } }
resize();

// ---- particles: sparks, dust, feathers and blood
const PN = 900, parts = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), PN), PP = Array.from({ length: PN }, () => ({ l: 0 })), O = new THREE.Object3D(), C = new THREE.Color(); parts.frustumCulled = false; parts.setColorAt(0, C); scene.add(parts); let pi = 0, shake = 0;
function spark(n, p, cols, { v = 5, size = .16, life = .7, up = 4, dir, g = 13 } = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = v * (.3 + Math.random()), q = PP[pi]; Object.assign(q, { x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * s + (dir?.x || 0), vz: Math.sin(a) * s + (dir?.z || 0), vy: up * (.2 + Math.random()), l: life * (.6 + Math.random() * .6), m: life, s: size * (.5 + Math.random()), g }); parts.setColorAt(pi, C.set(pick(cols))); pi = (pi + 1) % PN; } parts.instanceColor.needsUpdate = true; }

const F = puffs(scene, 800), wave = shocks(scene), jet = [ribbon(scene, 7), ribbon(scene, 7)], wind = weather(scene, 'wind'), AIR = { coast: 'spray', forest: 'leaf', desert: 'sand', snow: 'snow', city: 'rain' }; let air = null, punch = 0;

// ---- rider views
const tagTex = (txt, col) => canvasTex(256, 64, g => { g.font = '40px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = '#0c2429'; g.fillStyle = col; g.strokeText(txt, 128, 32); g.fillText(txt, 128, 32); });
const hpB = new THREE.SpriteMaterial({ color: '#0c2429', depthTest: false }), hpF = ['#3dff8b', '#ffb020', '#ff4a4a'].map(c => new THREE.SpriteMaterial({ color: c, depthTest: false, toneMapped: false }));
const pens = {}, copPens = [];
function penFor(r) { if (r.id !== 'cop') return pens[r.id] ??= makePenguin(r.id); let p = copPens.find(p => !p.parent); if (!p) { p = makePenguin('hpux', undefined, { c1: '#2f4fa8', c2: '#e8eefc' }); copPens.push(p); } return p; }
function view(r) {
  const g = new THREE.Group(), lean = new THREE.Group(), tier = r.cop ? 2 : Math.max(0, BIKES.indexOf(r.B)), bike = makeBike(tier, r.cop ? '#f3fbfa' : r.me ? BIKES[tier].color : byId(r.id).c1, r.cop), pen = penFor(r); g.rotation.order = 'YXZ'; bike.rotation.order = 'YXZ'; pen.scale.setScalar(.74); lean.scale.setScalar(1.12); g.add(lean); lean.add(bike, pen); scene.add(g);
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(r.cop ? 'Police' : byId(r.id).name, r.cop ? '#8fb4ff' : '#fff'), depthTest: false, transparent: true })), hb = new THREE.Sprite(hpB), hf = new THREE.Sprite(hpF[0]); tag.scale.set(2.2, .55, 1); hb.scale.set(1.2, .17, 1); hb.renderOrder = 5; hf.renderOrder = tag.renderOrder = 6; g.add(tag, hb, hf); tag.visible = hb.visible = hf.visible = false;
  return { r, g, lean, bike, pen, tag, hb, hf, arms: {}, spin: 0, seat: true };
}
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
function pose(v, now, dt) {
  const { r, pen, bike } = v, u = pen.userData, W = world, ride = r.state === 'ride';
  if (ride !== v.seat) { v.seat = ride; if (ride) v.lean.add(bike, pen); else scene.add(bike); pen.position.set(0, 0, 0); pen.rotation.set(0, 0, 0); bike.position.set(0, 0, 0); bike.rotation.set(0, 0, 0); bike.scale.setScalar(ride ? 1 : 1.12); }
  W.at(r.s, r.x, r.Y, v.g.position); v.g.rotation.set(ride ? -Math.atan(r.air > .1 ? clamp(r.vy / Math.max(10, r.v), -.4, .4) : W.R.slope(r.s)) : 0, W.yaw(r.s), 0); const wh = ride ? r.wh : 0; v.lean.rotation.x = -wh; v.lean.position.set(0, .87 * Math.sin(wh), -.87 * (1 - Math.cos(wh))); v.lean.rotation.z = ride ? r.lean + (r.stag > 0 ? Math.sin(now * 28) * .16 : 0) : 0;
  v.spin += r.v * dt / .46; bike.userData.wf.rotation.x = bike.userData.wb.rotation.x = v.spin; if (bike.userData.be) bike.userData.be.forEach((b, i) => { b.visible = (now * 7 + i | 0) % 2 === 0; });
  const a = r.atk, held = r.arms[0]?.k, side = a?.side || 1, near = side > 0 ? u.wl : u.wr, far = side > 0 ? u.wr : u.wl, sg = side > 0 ? -1 : 1;
  for (const k in v.arms) v.arms[k].visible = false; if (held && ride) { const w = v.arms[held] ??= makeWeapon(held); (a && a.k === held ? near : u.wl).add(w); w.visible = true; w.position.set(0, -.72, 0); w.rotation.set(a && a.k === held ? 0 : 2.3, 0, 0); }
  
  if (ride) {
    pen.position.set(0, .82, -.42); u.body.rotation.set(.42 + (r.boost ? .22 : 0), 0, 0); u.body.position.set(0, 0, 0); u.body.scale.y = 1 + Math.sin(now * 30 + r.key) * .006 * Math.min(1, r.v / 20); u.head.rotation.set(-.32, 0, 0);
    for (const w of [u.wl, u.wr]) { w.rotation.set(-1.25, 0, w === u.wl ? -.12 : .12); w.scale.y = 1; } u.fl.visible = u.fr.visible = true; u.fl.rotation.set(.1, 0, 0); u.fr.rotation.set(.1, 0, 0); u.fl.position.set(-.5, -.42, .34); u.fr.position.set(.5, -.42, .34);
    if (r.v < 2) { u.fl.position.set(-.72, -.95, .3); }
    if (a) { const w = WEAPONS[a.k].wind, k = a.t < w ? a.t / w : Math.max(0, 1 - (a.t - w) / .22), hit = a.t >= w; u.body.rotation.z = -sg * .28 * k; u.head.rotation.y = sg * .7 * k;
      if (a.k === 'kick') { const f = side > 0 ? u.fl : u.fr; f.position.x = sg * (.5 + 1.15 * k * k); f.position.y = -.42 + .5 * k; f.rotation.set(0, 0, sg * 1.2 * k); } else if (a.k === 'fist') { near.rotation.set(-1.25 * (1 - k), 0, sg * 1.55 * k); near.scale.y = 1 + .55 * k * k; } else near.rotation.set(-.35, 0, sg * (hit ? lerp(1.15, .4, 1 - k) : 1.2 + 1.7 * Math.sin(k * 2.2)));
    } else u.body.rotation.z = 0;
    for (const e of u.eyes) e.scale.y = r.stag > 0 ? .25 : 1; if (u.prop) u.prop.rotation.y = now * (4 + r.v * .5); if (u.wound) { const h = r.hp < 45; u.wound.visible = h; for (const o of u.wound.userData.spots) o.visible = h; }
  } else {
    u.wl.scale.y = u.wr.scale.y = 1; u.head.rotation.x = 0; u.fl.position.x = -.28; u.fr.position.x = .28; const fly = r.state === 'fly'; animate(pen, { t: now, run: fly ? 0 : 1.2, stun: fly ? 1 : 0, kind: 'ko', air: fly && r.h > .2 ? 1 : 0, limp: r.hp < 60, seed: r.key }); pen.rotation.y = fly ? 0 : Math.atan2(-(r.bx - r.x), r.bs - r.s); pen.position.y = fly && r.h > .2 ? .3 : 0;
    W.at(r.bs, r.bx, W.R.elev(r.bs), bike.position); const roll = r.bv > .5; bike.rotation.set(0, W.yaw(r.bs) + r.bs * .12, 1.45); bike.position.y += .32 + (roll ? Math.abs(Math.sin(r.bs * .5)) * .5 : 0); if (roll && Math.random() < .6) spark(2, bike.position, ['#ffd23f', '#ff9b1a', '#fff'], { v: 4, up: 3, size: .09 }); if (r.bk < 25 && Math.random() < .3) spark(1, bike.position, ['#444', '#666'], { v: .5, up: 3, size: .4, g: -2 });
  }
}

// ---- race and scene
let world, race, views = [], objs = new Map(), screen = 'load', attract = true, now = 0, cx = 0, camD = 8, slow = 0, fov = 58, hudKey = '';
function setWorld(k) {
  if (world?.track === k && world.lang === lang) return; world?.dispose(); world = new World(scene, k); world.lang = lang; const T = TRACKS[k]; air?.dispose(); air = weather(scene, AIR[T.id]); scene.fog = new THREE.Fog(T.fog, T.night ? 60 : 110, T.night ? 330 : 420); scene.background = new THREE.Color(T.fog); hemi.color.set(T.night ? '#8d9bff' : T.sky[1]); hemi.groundColor.set(T.ground); hemi.intensity = T.night ? .9 : 1.1; sun.color.set(T.night ? '#c9b8ff' : T.sun); sun.intensity = T.night ? 1.2 : 2.3; scene.environmentIntensity = T.night ? .35 : .45;
}
function start(auto) {
  attract = auto; setWorld(save.track); for (const v of views) drop(v); for (const o of objs.values()) scene.remove(o); objs.clear(); PP.forEach(p => { p.l = 0; }); F.clear(); jet.forEach(j => j.clear());
  race = new Race({ track: save.track, rider: save.rider, bike: save.bike, level: save.level }); race.auto = auto; if (auto) race.phase = 'race'; views = race.riders.map(view); cx = race.me.x; slow = 0; msgs.splice(0).forEach(m => m.e.remove()); banner(''); hudKey = ''; $('prog').innerHTML = race.riders.map(r => `<i class="${r.me ? 'me1' : ''}"></i>`).join(''); $$('.me img').src = thumbs[save.rider];
}
const drop = v => { scene.remove(v.g, v.bike); v.pen.removeFromParent(); v.tag.material.map.dispose(); v.tag.material.dispose(); };
function obj(id, make) { let o = objs.get(id); if (!o) { o = make(); scene.add(o); objs.set(id, o); } o.userData.seen = now; return o; }

const msgs = []; function say(txt, red) { const e = document.createElement('div'); e.textContent = txt; if (red) e.className = 'r'; $('msgs').append(e); msgs.push({ e, t: now + 1.3 }); if (msgs.length > 3) msgs.shift().e.remove(); }
let banT = 0; function banner(h, d = 1) { const b = $('banner'); b.innerHTML = h; b.className = ''; if (h) { void b.offsetWidth; b.className = 'show'; } banT = now + d; }
function events() {
  for (const e of race.events.splice(0)) {
    const r = e.r, me = r?.me && !attract, q = e.q, v = views.find(v => v.r === r), near = r && Math.abs(r.s - race.me.s) < 60, loud = !attract && near, p = r && world.at(r.s, r.x, r.Y + 1.2, v1), fw = r && v3.set(Math.sin(world.yaw(r.s)), 0, Math.cos(world.yaw(r.s)));
    switch (e.type) {
      case 'count': if (!attract) { banner(e.n, .8); sfx.count(); } break; case 'go': banner(t('golive'), .9); sfx.whistle(); break;
      case 'swing': if (loud) sfx.whoosh(); break;
      case 'hit': { const o = world.at(q.s, q.x, q.Y + 1.5, v2), f = fw.clone().multiplyScalar(q.v * .8); spark(e.k === 'fist' || e.k === 'kick' ? 9 : 16, o, ['#c4121f', '#e3202c', '#fff'], { dir: f }); F.glow(o.x, o.y, o.z, 1.7, '#ffe6b0', .16, 3); if (!attract && (q.me || r?.me)) { punch = Math.max(punch, q.me ? .8 : .45); e.k === 'fist' || e.k === 'kick' ? sfx.crunch() : sfx.clang(); shake = Math.max(shake, q.me ? .5 : .3); if (q.me) $('flash').style.opacity = .35; else if (r.me && Math.random() < .35) say(pick(lang === 'fr' ? ['PAF !', 'BONK !', 'SEGFAULT !', 'CLAC !'] : ['POW!', 'BONK!', 'SEGFAULT!', 'WHACK!'])); } break; }
      case 'steal': if (!attract && (r.me || q.me)) { say(`${t('steal')} ${t(e.k)}`, q.me); sfx.pick(); } break;
      case 'broke': if (me) say(`${t(e.k)} : crac !`, true); break;
      case 'insult': if (me) { say(pick(INSULTS[lang])); audio.voice(.9); } break;
      case 'crash': wave.go(p.x, r.Y, p.z, 4.5, '#ffd9a0', .5); F.dust(p.x, r.Y, p.z, world.R.T.night ? '#7d86a8' : '#d9d2c2', 12, 1.2, [fw.x * r.v * .3, 0, fw.z * r.v * .3]); if (me) punch = 1.2; spark(26, p, ['#fff', '#17191f', '#c4121f', '#ffd23f'], { v: 7, up: 8, dir: fw.clone().multiplyScalar(r.v * .4) }); if (loud) { sfx.crunch(); sfx.clang(); } if (me) { shake = 1.2; slow = CALM ? 0 : .55; audio.voice(.7); if (e.why === 'car') sfx.horn(); } break;
      case 'gnu': if (me) say('GNU !', true); break; case 'thud': if (me) { sfx.bounce(); shake = .4; } spark(8, p, ['#d9c9a5', '#bfae88'], { v: 3, up: 2 }); break;
      case 'run': if (!attract) say(t('runback')); break; case 'mount': if (me) sfx.pick(); break; case 'wreck': F.blast(p.x, p.y, p.z, 1.3); wave.go(p.x, r.Y, p.z, 9, '#ff9b4a', .7, 4); if (me) punch = 1.4; spark(60, p, ['#ff7a2f', '#ffd23f', '#444'], { v: 9, up: 10, size: .35, life: 1.2 }); if (loud) sfx.boom(); break;
      case 'land': if (e.t > .3) { const o = world.at(r.s, r.x, r.Y, v2); F.dust(o.x, o.y, o.z, world.R.T.night ? '#7d86a8' : '#d9d2c2', 6, .8, [0, 0, 0]); wave.go(o.x, o.y, o.z, 2.6, '#ffffff', .35, .8); } if (me && e.t > .5) { sfx.bounce(); shake = Math.min(.6, e.t * .5); } spark(5, world.at(r.s, r.x, r.Y + .1, v1), ['#d9c9a5', '#fff'], { v: 2, up: 1.5, dir: fw.clone().multiplyScalar(r.v * .6) }); break;
      case 'bonus': if (!attract && e.k !== 'ko') { say(`${t(e.k)} +${money(e.n)}`); sfx.crate(); } else if (!attract) { say(`K.-O. ! +${money(e.n)}`); sfx.special(); } break;
      case 'pick': if (!attract) { e.k === 'cash' ? sfx.crate() : sfx.pick(); if (WEAPONS[e.k]) say(t(e.k)); } break; case 'bump': if (me && Math.random() < .1) sfx.horn(); break;
      case 'cop': if (!attract) { banner(`<small>${t('cops')}</small>`, 1.6); sfx.siren(); } break; case 'busted': if (!attract) { banner(t('busted'), 3); sfx.whistle(); } break;
      case 'finish': if (!attract) { banner(`${t('finish')}<small>${t('place')} ${e.p}</small>`, 3); e.p <= 4 ? sfx.goal() : sfx.crash(); } break;
      case 'end': if (attract) start(true); else finish(e.why); return;
    }
  }
}
function finish(why) {
  const p = race.place(), k = save.track; let gain = race.cash, title, sub, win = false; if (why === 'finish') { win = p <= 4; gain += PRIZES[p - 1] || 0; title = `${t('place')} ${p}`; sub = win ? (k === 4 ? t('champS') : t('qualified')) : t('notq'); if (win && k === 4) title = p === 1 ? t('champion') : title; if (win) save.open = Math.max(save.open, Math.min(5, k + 2)); }
  else { const lose = Math.min(save.cash + gain, why === 'wreck' ? 120 * (save.bike + 1) : 200); gain -= lose; title = t(why); sub = t(why + 'S', { a: lose }); } save.cash = Math.max(0, save.cash + gain); keep();
  const rank = race.riders.filter(r => !r.cop).sort((a, b) => race.place(a) - race.place(b)), row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  $('endBody').innerHTML = `<h2>${title}</h2><p>${sub}</p><div class="two"><table>${rank.slice(0, 5).map((r, i) => `<tr class="${r.me ? 'on' : ''}"><td>${i + 1}. ${byId(r.id).name}</td><td>${r.done ? clock(r.done) : '...'}</td></tr>`).join('')}</table><table>${row(t('time'), clock(race.t))}${row(t('kos'), race.kos)}${row(t('earned'), money(gain))}${row(t('m_cash'), money(save.cash))}</table></div><div class="row">${win && k < 4 ? `<button class="big" id="eNext">${t('next')}</button>` : ''}<button id="eAgain" class="${win && k < 4 ? '' : 'big'}">${t('again')}</button><button id="eGar">${t('m_garage')}</button></div>`;
  $('eAgain').onclick = () => go(); $('eGar').onclick = () => garage(); if ($('eNext')) $('eNext').onclick = () => { save.track = k + 1; keep(); go(); }; show('end');
}
const clock = s => `${s / 60 | 0}:${(s % 60).toFixed(1).padStart(4, '0')}`;

// ---- screens
function show(s) { screen = s; body.dataset.screen = s === 'race' ? 'match' : s; Object.keys(held).forEach(k => { held[k] = false; }); $$(s === 'race' ? '#c' : `#${s} .big`)?.focus?.({ preventScroll: true }); if (s !== 'race') audio.engine(0, 0); }
function garage() { show('select'); start(true); race.phase = 'show'; fill(); }
function fill() {
  $('cash').textContent = money(save.cash); const d = byId(save.rider); $('card').innerHTML = `<h3><i style="background:${d.c1}"></i>${d.name}</h3><p class="bio">${BIO[lang][d.id]}</p>${radar({ name: d.name, stats: STATS[d.id] }, 230, AXES)}`;
  $('grid').innerHTML = ROSTER.map(p => `<button class="slot ${p.id === save.rider ? 'on' : ''}" data-id="${p.id}" aria-pressed="${p.id === save.rider}"><img src="${thumbs[p.id]}" alt="">${p.name}</button>`).join('');
  $('bikes').innerHTML = BIKES.map((b, i) => { const own = save.bikes.includes(i); return `<button data-i="${i}" aria-pressed="${save.bike === i}" ${own || save.cash >= b.price ? '' : 'disabled'}>${b.name}<small>${own ? Math.round(b.top * 3.6) + ' km/h' : `${t('m_buy')} ${money(b.price)}`}</small></button>`; }).join('');
  $('tracks').innerHTML = TRACKS.map((q, i) => `<button data-i="${i}" aria-pressed="${save.track === i}" ${i < save.open ? '' : `disabled title="${t('m_locked')}"`}>${t(q.id)}<small>${i < save.open ? (q.len / 1000).toFixed(1).replace('.', lang === 'fr' ? ',' : '.') + ' km' : t('m_lockedS')}</small></button>`).join('');
  $('level').innerHTML = ['easy', 'normal', 'hard'].map((k, i) => `<button data-i="${i}" aria-pressed="${save.level === i}">${t(k)}</button>`).join('');
}
const on = (id, f) => { $(id).onclick = e => { audio.unlock(); sfx.click(); f(e); }; }, sel = (id, f) => on(id, e => { const b = e.target.closest('button'); if (b && !b.disabled) { f(b); keep(); garage(); } });
sel('grid', b => { save.rider = b.dataset.id; }); sel('tracks', b => { save.track = +b.dataset.i; }); sel('level', b => { save.level = +b.dataset.i; }); sel('bikes', b => { const i = +b.dataset.i; if (!save.bikes.includes(i)) { save.cash -= BIKES[i].price; save.bikes.push(i); sfx.special(); } save.bike = i; });
let after = null; function go() { if (!store.get('itss-moto-keys')) { store.set('itss-moto-keys', '1'); after = go; keysScreen(); return; } start(false); show('race'); }
const KEYS = () => [['↑ ↓ ← →', 'kGas'], ['S', 'kFist'], ['D', 'kKick'], ['Q', 'kArm'], ['Z', 'kNitro'], ['A', 'kSwapArm'], [lang === 'fr' ? 'Espace' : 'Space', 'kWheel'], ['X', 'kInsult'], ['P', 'pause']];
function keysScreen() { $('kbody').innerHTML = `${TOUCH ? `<p>${t('m_touch')}</p>` : ''}<dl>${(TOUCH ? [] : KEYS()).map(([k, l]) => `<dt>${k.split(' ').map(x => `<kbd>${x}</kbd>`).join('')}</dt><dd>${t(l)}</dd>`).join('')}</dl><p>${t('mtip1')}</p><p>${t('mtip2')}</p><p>${t('mtip3')}</p>${TOUCH ? '' : `<p>${t('m_pad')}</p>`}`; show('keys'); }
const hints = () => { $('hints').innerHTML = KEYS().slice(0, 8).map(([k, l]) => `<span><kbd>${k.replace(/ /g, '')}</kbd><small>${t(l === 'kGas' ? 'kMove' : l)}</small></span>`).join(''); };
on('bPlay', garage); on('bHelp', () => { after = () => show('title'); keysScreen(); }); on('bOk', () => { const f = after; after = null; f?.(); }); on('bGo', go); on('bResume', () => show('race')); on('bAgain0', go); on('bQuit', garage); on('bKeys', () => { after = () => show('pause'); keysScreen(); }); on('bPause', () => pause()); $$('#select .back').onclick = () => { start(true); show('title'); };
on('bLang', () => { setLang(lang === 'fr' ? 'en' : 'fr'); hints(); if (screen === 'select') garage(); else if (screen === 'keys') keysScreen(); else if (screen === 'title') start(true); }); on('bMute', () => $('bMute').setAttribute('aria-pressed', audio.toggleMute())); $('bMute').setAttribute('aria-pressed', audio.muted);
function pause() { if (screen === 'race') show('pause'); else if (screen === 'pause') show('race'); }

// ---- input
const held = {}, hit = {}, MAP = { arrowup: 'gas', arrowdown: 'brake', arrowleft: 'left', arrowright: 'right', s: 'fist', d: 'kick', q: 'arm', z: 'nitro', shift: 'nitro', ' ': 'wheel', a: 'swap', x: 'insult' };
addEventListener('keydown', e => { const k = e.key.toLowerCase(); audio.unlock(); if (k === 'p' || k === 'escape') { if (!e.repeat) pause(); return; } if (k === 'm' && !e.repeat) $('bMute').click(); const a = MAP[k]; if (!a || screen !== 'race') return; e.preventDefault(); if (!e.repeat) { hit[a] = true; if (a === 'nitro' && race.me.nitro > .1) sfx.nitro(); } held[a] = true; });
addEventListener('keyup', e => { const a = MAP[e.key.toLowerCase()]; if (a) held[a] = false; }); addEventListener('blur', () => { if (screen === 'race') pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'race') pause(); });
steer($('steer'), v => { held.left = v < 0; held.right = v > 0; });
for (const b of document.querySelectorAll('#pad button')) { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); audio.unlock(); b.setPointerCapture(e.pointerId); held[k] = hit[k] = true; }; b.onpointerup = b.onpointercancel = () => { held[k] = false; }; b.oncontextmenu = e => e.preventDefault(); }
let padOld = []; function input() {
  const I = { x: (held.right ? 1 : 0) - (held.left ? 1 : 0), gas: held.gas || (TOUCH && !held.brake) ? 1 : 0, brake: held.brake ? 1 : 0, nitro: held.nitro, wheel: held.wheel }; for (const k of ['fist', 'kick', 'arm', 'swap', 'insult']) { I[k] = hit[k]; hit[k] = false; }
  const p = [...(navigator.getGamepads?.() || [])].find(Boolean); if (p) { const b = p.buttons.map(b => b.value > .3), e = i => b[i] && !padOld[i], ax = p.axes[0]; if (Math.abs(ax) > .15) I.x = ax; if (b[14]) I.x = -1; if (b[15]) I.x = 1; I.gas = Math.max(I.gas, p.buttons[7]?.value || 0); I.brake = Math.max(I.brake, p.buttons[6]?.value || 0); I.fist ||= e(2); I.kick ||= e(0); I.arm ||= e(1); I.nitro ||= b[3]; I.wheel ||= b[5]; I.swap ||= e(4); I.insult ||= e(10); if (e(9)) pause(); padOld = b; } return I;
}

// ---- frame
function hud() {
  const m = race.me, set = (q, v) => { const e = $$(q); e.style.transform = `scaleX(${clamp(v, 0, 1)})`; e.parentNode.classList.toggle('low', v < .3 && !q.includes('ni')); }; set('.me .hp i', m.hp / 100); set('.me .bk i', m.bk / 100); set('.me .ni i', m.nitro);
  const w = m.arms[0], pl = race.place(), key = [pl, w?.k, w?.n, Math.round(m.v * 3.6), race.cash, m.state, lang].join(); if (key !== hudKey) { hudKey = key; $$('#pos b').textContent = pl; $$('#pos small').textContent = ' / ' + race.riders.filter(r => !r.cop).length; $$('#arm b').textContent = w ? t(w.k) : t('noarm'); $$('#arm small').textContent = w ? `x${w.n}` : ''; $$('#speed b').textContent = m.state === 'ride' ? Math.round(m.v * 3.6) : 0; $$('#speed em').textContent = money(race.cash); }
  $('time').textContent = clock(race.t); const c = $('prog').children; race.riders.forEach((r, i) => { let e = c[i]; if (!e) { e = document.createElement('i'); $('prog').append(e); } e.style.left = clamp(r.s / race.road.len, 0, 1) * 100 + '%'; e.className = r.me ? 'me1' : r.cop ? 'cop' : ''; e.style.background = r.me || r.cop ? '' : byId(r.id).c1; }); while (c.length > race.riders.length) c[c.length - 1].remove();
  const f = m.state === 'ride' && race.nearest(m, 9), F = $('foe'); F.classList.toggle('on', !!f); if (f) { F.firstElementChild.textContent = f.cop ? 'Police' : byId(f.id).name; $$('#foe i').style.transform = `scaleX(${f.hp / 100})`; }
}
function camera(dt) {
  const m = race.me, W = world, L = cam.userData; let fv = 56; if (screen === 'select') { const s = m.s, a = now * .35; W.at(s, m.x, W.R.elev(s), v1); const y = W.yaw(s) + .75 + Math.sin(a) * .5; cam.position.set(v1.x + Math.sin(y) * 6.4, v1.y + 2.1, v1.z + Math.cos(y) * 6.4); const side = innerWidth > 900 ? .9 : 0; cam.lookAt(v1.x + Math.cos(y) * side, v1.y + .35, v1.z - Math.sin(y) * side); fv = 42; }
  else {
    const down = m.state !== 'ride'; camD += ((down ? 9.5 : 7.4 + m.v * .028) - camD) * Math.min(1, dt * 4); cx += (m.x - cx) * Math.min(1, dt * 9); const s = m.s - camD, orbit = screen === 'title' ? Math.sin(now * .2) * 5 : (L.w = (L.w || 0) + ((m.wh || 0) * (m.x > 0 ? -4.6 : 4.6) - (L.w || 0)) * Math.min(1, dt * 4)); W.at(s, cx * .92 + orbit, Math.max(W.height(s, clamp(cx + orbit, -17, 17)) + 1.4, m.Y + (down ? 3.8 : 3.4)), v1); L.y = L.y === undefined || Math.abs(L.y - v1.y) > 8 ? v1.y : L.y + (v1.y - L.y) * Math.min(1, dt * 10); cam.position.set(v1.x, L.y, v1.z); W.at(m.s + (down ? 1 : 9), cx * .96, lerp(m.Y, W.R.elev(m.s + 9), .5) + (down ? .8 : 1.3), v2); cam.lookAt(v2); if (!CALM) cam.rotateZ(-m.lean * .16); fv = 56 + clamp(m.v / 60, 0, 1.2) * 14 + (m.boost ? 11 : 0);
    if (shake > 0 && !CALM) { cam.position.x += (Math.random() - .5) * shake * .5; cam.position.y += (Math.random() - .5) * shake * .4; shake = Math.max(0, shake - dt * 2.2); }
  }
  fov += (fv - fov) * Math.min(1, dt * 4); if (Math.abs(cam.fov - fov) > .02) { cam.fov = fov; cam.updateProjectionMatrix(); } W.follow(cam.position); W.at(m.s + 6, m.x, m.Y, v1); sun.target.position.copy(v1); sun.position.set(v1.x + 16, v1.y + 42, v1.z + 22);
}
let last = performance.now(), fpsT = 0, fpsN = 0;
const BLUE = [.5, 2.2, 6], HOT = [4, 4.4, 5], RED = [3, .7, .1], sunV = new THREE.Vector3(), sunU = new THREE.Vector3();
// speed, weather and sun shafts
function looks(dt, real) {
  const m = race.me, on = screen === 'race' || screen === 'title', v = m.state === 'ride' ? m.v : 0, sp = on ? clamp((v - 24) / 40, 0, 1) : 0, T = world.R.T; punch = Math.max(0, punch - real * 2.4); air.update(dt, R, cam, screen === 'select' ? .6 : 1); wind.update(dt, R, cam, CALM ? 0 : sp * .7 + (m.boost ? .6 : 0));
  sunV.copy(world.sun).applyMatrix4(world.sky.matrixWorld); const front = sunU.copy(sunV).sub(cam.position).dot(cam.getWorldDirection(v3)) > 0; sunU.copy(sunV).project(cam); const off = Math.max(Math.abs(sunU.x), Math.abs(sunU.y)); sunU.set(sunU.x * .5 + .5, sunU.y * .5 + .5, TOUCH || !front ? 0 : (T.night ? .25 : .5) * clamp(1.5 - off, 0, 1));
  post.set({ sun: sunU, zoom: CALM ? 0 : sp * .34 + (m.boost && on ? .5 : 0) + punch * .6, ca: CALM ? 0 : (m.boost && on ? .14 : 0) + sp * .04 + punch * .8, vig: .16 + sp * .08 });
}
function draw(dt) {
  const m = race.me; for (const v of views) if (!race.riders.includes(v.r)) { drop(v); v.dead = true; } views = views.filter(v => !v.dead); for (const r of race.riders) if (!views.some(v => v.r === r)) views.push(view(r));
  for (const v of views) { const r = v.r, far = Math.abs(r.s - m.s) > 260 || r.state === 'out' || (!r.me && (screen === 'select' || (r.s < m.s - 2.6 && r.s > m.s - camD - 2.5 && Math.abs(r.x - cx) < 3.4))); v.g.visible = !far; v.bike.visible = !(far && r.state === 'ride') && Math.abs((r.state === 'ride' ? r.s : r.bs) - m.s) < 260; if (far) continue; pose(v, now, dt); const lab = !r.me && screen === 'race' && r.state === 'ride' && Math.abs(r.s - m.s) < 45; v.tag.visible = v.hb.visible = v.hf.visible = lab; if (lab) { v.tag.position.y = 3.35; v.hb.position.y = v.hf.position.y = 2.98; const w = Math.max(.02, 1.1 * r.hp / 100); v.hf.scale.set(w, .1, 1); v.hf.center.x = .55 / w; v.hf.material = hpF[r.hp > 55 ? 0 : r.hp > 28 ? 1 : 2]; }
    if (r.state === 'ride' && Math.abs(r.s - m.s) < 70) { if (r.boost) { for (const d of [-.32, .32]) { world.at(r.s - 1.5, r.x + d, r.Y + .55, v1); const y = world.yaw(r.s), q = r.v * .9; F.add(v1.x, v1.y, v1.z, Math.sin(y) * q, 0, Math.cos(y) * q, .16, .62, .12, BLUE, HOT, 1, { drag: 0, a: .95 }); F.add(v1.x, v1.y, v1.z, Math.sin(y) * q * .86, 0, Math.cos(y) * q * .86, .24, .5, .1, HOT, RED, 1, { drag: 0, a: .7 }); } } if (r.wh > .15 && Math.random() < .5) { world.at(r.s - .8, r.x, r.Y + .1, v1); spark(1, v1, ['#ffd23f', '#fff'], { v: 2, up: 2, size: .07, life: .4 }); } if (r.v > 14 && r.v < (v.pv ?? 0) - .12 && r.h !== 1) { world.at(r.s - .7, r.x, r.Y + .1, v1); F.smoke(v1.x, v1.y, v1.z, .7, [0, .3, 0], '#dfe3e6', .9, .28); } v.pv = r.v; if (r.off && r.v > 8 && Math.random() < .5) spark(1, world.at(r.s - .8, r.x, r.Y + .1, v1), [world.R.T.ground, world.R.T.grass], { v: 1.5, up: 3, size: .25 }), F.smoke(v1.x, v1.y, v1.z, 1, [0, .6, 0], world.R.T.ground, 1, .4); } }
  if (screen !== 'select') { for (const c of race.cars) { const o = obj(c.id, () => makeCar(c.kind, c.hue)); o.visible = !(c.s < m.s + 1 && c.s > m.s - camD - 7 && Math.abs(c.x - cx) < 3.2); world.at(c.s, c.x, world.R.elev(c.s), o.position); o.rotation.order = 'YXZ'; o.rotation.set(-Math.atan(world.R.slope(c.s)) * Math.sign(c.v), world.yaw(c.s) + (c.v < 0 ? Math.PI : 0), c.hit > 0 ? Math.sin(now * 40) * .05 : 0); }
    for (const g of race.gnus) { const o = obj(g.id, makeGnu); world.at(g.s, g.x, world.R.elev(g.s), o.position); o.rotation.y = world.yaw(g.s) - Math.sign(g.vx) * Math.PI / 2; o.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(now * 9 + (i % 3 ? 3.14 : 0)) * .5; }); } }
  for (const q of race.posts) if (q.id && q.s > m.s - 14 && q.s < m.s + 190) { const o = obj(q.id, () => makePost(q.kind)); world.at(q.s, q.x, world.R.elev(q.s) - .12, o.position); o.rotation.y = world.yaw(q.s); }
  for (const i of race.items) if (i.s < m.s + 190) { const o = obj(i.id, () => makeItem(i.kind)); world.at(i.s, i.x, world.R.elev(i.s), o.position); o.userData.o.rotation.y = now * 2.6; o.userData.o.position.y = 1.2 + Math.sin(now * 3 + i.id) * .15; }
  for (const [id, o] of objs) if (o.userData.seen !== now) { scene.remove(o); objs.delete(id); }
  { const on = m.state === 'ride' && screen !== 'select', y = world.yaw(m.s); jet.forEach((j, i) => { world.at(m.s - 1.25, m.x + (i ? .2 : -.2), m.Y + .92 + (m.wh || 0) * -.3, v1); j.update(v1, dt, cam, on ? clamp((m.v - 30) / 30, 0, .8) + (m.boost ? .6 : 0) : 0, .035 + (m.boost ? .02 : 0), m.boost ? '#5cc8ff' : '#ff3020'); }); }
  PP.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; O.position.set(p.x, p.y, p.z); O.rotation.set(p.l * 9, p.l * 7, 0); O.scale.setScalar(Math.max(.001, p.s * Math.min(1, p.l / p.m * 2))); } else O.scale.setScalar(0); O.updateMatrix(); parts.setMatrixAt(i, O.matrix); }); parts.instanceMatrix.needsUpdate = true;
}
function frame(ts) {
  requestAnimationFrame(frame); const real = Math.min(.1, (ts - last) / 1000); last = ts; if (screen === 'pause' || (screen === 'keys' && !attract)) return; let dt = Math.min(real, .05); now += dt; if (slow > 0) { slow -= real; dt *= .35; }
  if (race.phase !== 'show' && screen !== 'end') { const I = screen === 'race' ? input() : {}, n = Math.max(1, Math.ceil(dt * 60 - .2)); for (let i = 0; i < n; i++) { race.step(dt / n, I); I.fist = I.kick = I.arm = I.swap = I.insult = false; } events(); }
  if (screen === 'race') { hud(); const m = race.me; audio.engine(m.state === 'ride' ? .15 + (m.v % 17) / 17 * .45 + m.v / 90 : .1, m.state === 'ride' ? .055 + (m.boost ? .03 : 0) : .02); if (race.riders.some(r => r.cop && r.life > 0 && Math.abs(r.s - m.s) < 90) && now - sirenT > .62) { sirenT = now; sfx.siren(); } const f = $('flash'); if (f.style.opacity > 0) f.style.opacity = Math.max(0, f.style.opacity - dt * 1.6); }
  while (msgs[0]?.t < now) msgs.shift().e.remove(); if (banT && now > banT) { $('banner').innerHTML = ''; banT = 0; }
  draw(dt); camera(dt); F.update(dt, R, cam); wave.update(dt); looks(dt, real); post.render(scene, cam);
  fpsT += real; if (++fpsN === 90) { if (fpsT / 90 > .027 && dpr > .7 && screen === 'race') { dpr = Math.max(.7, dpr * .8); resize(); } fpsT = fpsN = 0; }
}
let sirenT = 0; hints(); await bar(85); save.track = Math.min(save.track, save.open - 1); start(true); await bar(100); show('title'); requestAnimationFrame(frame);
window.__moto = { roadSeen() { const h = new THREE.Raycaster(new THREE.Vector3().copy(world.at(race.me.s + 12, 0, race.me.Y + 20, v1)), new THREE.Vector3(0, -1, 0)).intersectObjects(world.g.children.filter(o => o.name === 'road')); return h.length > 0; },  get race() { return race; }, get screen() { return screen; }, get dpr() { return dpr; }, info: R.info, save, show, F }; // used by tools/moto-play.mjs
