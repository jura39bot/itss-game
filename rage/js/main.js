// Penguin Rage: rendering, input and screens of the street brawler. Rules live in sim.js.
import * as THREE from 'three';
import { ROSTER, byId } from '../../js/roster.js';
import { t, lang, setLang, apply, store } from '../../js/i18n.js';
import { makePenguin, animate } from '../../js/penguin.js';
import { radar } from '../../js/radar.js';
import * as audio from '../../js/audio.js';
import { $, TOUCH, CALM, pick, clamp, gfx, bar, portraits, particles, banner, say, gamesNav } from '../../js/kit.js';
import './data.js';
import { Rage, bot, STAGES, ARMS, D } from './sim.js';
import { buildStage, dispose, LOOK, makeProp, makeThing, makeFoe, animFoe, COLS } from './world.js';
const sfx = audio.sfx, body = document.body, G = gfx(34), { R, scene, cam } = G, lerp = THREE.MathUtils.lerp;
const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.setScalar(TOUCH ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -10, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; scene.add(hemi, sun, sun.target);
const save = Object.assign({ open: 1, level: 0, best: 0, picks: ['ubuntu', 'arch'] }, JSON.parse(store.get('itss-rage') || '{}')), keep = () => store.set('itss-rage', JSON.stringify(save));
gamesNav('rage'); apply(); await document.fonts.load('40px "Lilita One"').catch(() => 0); await bar(20); const thumbs = await portraits(G), fx = particles(scene);

let M = null, set = null, setK = -1, views = new Map(), screen = 'load', attract = true, two = false, turn = 0, stage = 0, now = 0, shake = 0, slow = 0, cx = 8, goOn = false, carry = null; const pens = {};
function start(k, auto) {
  attract = auto; stage = k; if (setK !== k + lang) { if (set) dispose(set); set = buildStage(k); scene.add(set); setK = k + lang; const L = LOOK[k]; scene.background = new THREE.Color(L.fog); scene.fog = new THREE.Fog(L.fog, 26, 75); hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; sun.color.set(L.sun[0]); sun.intensity = L.sun[1]; }
  for (const v of views.values()) scene.remove(v); views.clear(); fx.clear(); const ids = auto ? ['ubuntu', 'freebsd'] : save.picks.slice(0, two ? 2 : 1); M = new Rage({ stage: k, heroes: ids, stats: ids.map(i => byId(i).stats), level: auto ? 0 : save.level, carry }); goOn = false; $('go').textContent = ''; $('bossbar').className = ''; panels();
}
const HC = ['#ffd23f', '#38c6ff'], ringG = new THREE.RingGeometry(.72, .92, 36).rotateX(-Math.PI / 2);
function view(key, make) { let v = views.get(key); if (!v) { v = make(); scene.add(v); views.set(key, v); } v.userData.seen = now; return v; }
function heroView(h) { return view('h' + h.i, () => { const g = new THREE.Group(), pen = pens[h.i + h.id] ??= makePenguin(h.id), ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: HC[h.i], transparent: true, opacity: .9, depthWrite: false, toneMapped: false })); g.add(pen, ring); Object.assign(g.userData, { pen, ring, arms: {}, rot: 1.3 }); return g; }); }
function poseHero(h, dt) {
  const g = heroView(h), v = g.userData, u = v.pen.userData, a = h.atk; g.visible = h.st !== 'out' && !(h.safe > 0 && h.st === 'idle' && !a && Math.sin(now * 30) > .3); g.position.set(h.x, 0, h.z); v.pen.position.y = h.y; v.ring.position.y = .04; v.rot += ((h.face > 0 ? 1.25 : -1.25) - v.rot) * Math.min(1, dt * 16); v.pen.rotation.y = v.rot;
  const down = ['fall', 'down', 'dead'].includes(h.st), kick = a && ['kick', 'fly'].includes(a.k); animate(v.pen, { t: now, run: h.run, stun: down || h.st === 'hit' ? 1 : 0, kind: down ? 'ko' : 'dazed', air: h.st === 'fall' ? 1 : 0, kick: kick ? 1 : 0, joy: a?.k === 'special' || M.phase === 'clear' && h.hp > 0 ? 1 : 0, limp: h.hp < 35 && h.hp > 0, seed: h.i });
  for (const w of [u.wl, u.wr]) { w.rotation.x *= .6; w.scale.y = 1; } for (const k in v.arms) v.arms[k].visible = false; if (h.arm) { const w = v.arms[h.arm.k] ??= makeThing(h.arm.k); u.wr.add(w); w.visible = true; w.position.set(0, -.7, 0); w.rotation.set(a?.k === 'arm' ? .15 : 2.1, 0, 0); if (!a) u.wr.rotation.x = -.7; }
  if (a) { const k = a.t < a.w ? a.t / a.w : Math.max(0, 1 - (a.t - a.w) / Math.max(.05, a.d - a.w)), p = (w, x, s = 1) => { w.rotation.x = x; w.rotation.z *= .3; w.scale.y = s; }; if (a.k === 'left') p(u.wl, -1.6 * k, 1 + .75 * k); else if (a.k === 'right') p(u.wr, -1.6 * k, 1 + .75 * k); else if (a.k === 'upper') { p(u.wr, a.hit ? lerp(-2.7, 0, 1 - k) : .9 * k, 1.4); v.pen.position.y += a.hit ? k * .55 : 0; } else if (a.k === 'arm') p(u.wr, a.hit ? lerp(-.5, -1.1, k) : -2.9 * k, 1.15); else if (['throw', 'toss'].includes(a.k)) { p(u.wr, a.hit ? -1.5 * k : -2.9 * k, 1.3); if (a.k === 'toss') p(u.wl, a.hit ? -1.5 * k : -2.9 * k, 1.3); } u.body.rotation.x += a.hit ? .16 * k : -.08; }
}
function draw(dt) {
  for (const h of M.heroes) poseHero(h, dt);
  for (const f of M.foes) { const g = view('f' + f.key, () => { const g = makeFoe(f.k); g.rotation.y = f.face * 1.2; return g; }); g.position.set(f.x, f.y, f.z); g.rotation.y += (f.face * .9 - g.rotation.y) * Math.min(1, dt * 12); g.visible = !(f.st === 'dead' && f.tt < .7 && Math.sin(now * 34) > 0); animFoe(g, f, now); }
  for (const p of M.props) if (Math.abs(p.x - cx) < 16) { const o = view('p' + p.key, () => makeProp(p.k)); o.position.set(p.x + Math.sin(now * 60) * p.shake * .09, 0, p.z); o.rotation.z = Math.sin(now * 50) * p.shake * .07; }
  for (const i of M.items) { const o = view('i' + i.key, () => { const o = makeThing(i.k); if (ARMS[i.k]) { const g = new THREE.Group(); o.rotation.set(0, .4, 1.45); o.position.set(-.5, .12, 0); g.add(o); return g; } return o; }), glow = i.y < .1 ? Math.sin(now * 5) * .06 + .08 : 0; o.position.set(i.x, i.y + glow, i.z); if (!ARMS[i.k]) o.rotation.y = now * 1.6; }
  for (const s of M.shots) { const o = view('s' + s.key, () => { const g = new THREE.Group(), o = makeThing(s.k); if (ARMS[s.k]) o.position.y = .6; g.add(o); return g; }); o.position.set(s.x, s.y, s.z); if (s.k === 'fork') o.rotation.y = s.vx < 0 ? Math.PI : 0; else o.rotation.z = -Math.sign(s.vx) * now * 18; }
  for (const [k, v] of views) if (v.userData.seen !== now) { scene.remove(v); views.delete(k); }
}
const POW = { fr: ['PAF !', 'BAM !', 'SEGFAULT !', 'VLAN !', 'SIGKILL !'], en: ['POW!', 'BAM!', 'SEGFAULT!', 'WHAM!', 'SIGKILL!'] };
function events() {
  for (const e of M.events.splice(0)) { const b = e.b, on = !attract, c = b?.i ? 'b' : '';
    switch (e.type) {
      case 'hit': fx.spark(e.kind === 'fist' ? 7 : 13, b.x, b.y + 1.4 * (b.big || 1), b.z + .4, b.hero ? ['#c4121f', '#fff'] : ['#fff', '#ffd23f', '#c4121f'], { v: 4 }); if (on) { ['bar', 'bat', 'keyboard'].includes(e.kind) ? sfx.clang() : e.kind === 'fist' ? sfx.tackle() : sfx.crunch(); shake = Math.max(shake, b.hero ? .35 : .18); if (b.hero) $('flash').style.opacity = .22; } break;
      case 'ko': if (on) { if (b.hero) { say(`${byId(b.id).name} : ${t('r_ko')}`, 'r'); sfx.crash(); } else { if (Math.random() < .3 || b.F.boss) say(pick(POW[lang]), e.by?.i ? 'b' : ''); sfx.boom(); if (b.F.boss) { slow = CALM ? 0 : 1.2; shake = 1; $('bossbar').className = ''; } } } fx.spark(16, b.x, 1.2, b.z, ['#3dff8b', '#fff', '#ffd23f'], { v: 5, up: 7 }); break;
      case 'smash': fx.spark(e.dead ? 34 : 9, e.p.x, 1, e.p.z + .4, COLS[e.p.k], { v: e.dead ? 6 : 3, up: e.dead ? 7 : 3, size: e.dead ? .28 : .14 }); if (on) { sfx.clang(); if (e.dead) { sfx.crunch(); shake = Math.max(shake, .3); } } break;
      case 'pick': if (on) { sfx.pick(); say(t(e.k), c); } if (e.k === 'chicken') fx.spark(20, b.x, 1, b.z, ['#3dff8b', '#fff'], { v: 2, up: 6, g: 4 }); break;
      case 'swing': case 'jump': case 'throw': case 'toss': if (on) sfx.whoosh(); break; case 'broke': if (on) say(`${t(e.k)} : crac !`, 'r'); break;
      case 'special': if (on) { banner('kill -9', 1); sfx.special(); setTimeout(() => sfx.boom(), 330); } setTimeout(() => { shake = 1.1; for (let i = -7; i < 8; i++) fx.spark(9, cx + i, .4, (Math.random() - .5) * 6, ['#ff7a2f', '#ffd23f', '#fff'], { v: 3, up: 9, size: .3 }); }, 330); break;
      case 'slam': shake = Math.max(shake, .9); fx.spark(30, b.x, .2, b.z, ['#fff', '#b5d3d6', '#38c6ff'], { v: 8, up: 3 }); if (on) sfx.boom(); break; case 'thud': fx.spark(5, b.x, .1, b.z, ['#b5b0a5'], { v: 2, up: 1.5 }); if (on) sfx.bounce(); break;
      case 'boss': if (on) { banner(`${t(e.f.k)}<small>${t('r_boss')}</small>`, 2); sfx.siren(); boss = e.f; $('bossbar').className = 'on'; } break; case 'wave': goOn = false; $('go').textContent = ''; break; case 'go': goOn = true; if (on) { $('go').textContent = t('r_golive') + ' ➜'; sfx.crate(); } break;
      case 'clear': $('go').textContent = ''; if (on) { banner(t('r_clear'), 3); sfx.goal(); } break; case 'done': case 'over': if (attract) { start((stage + 1) % 4, true); return; } finish(e.type === 'done'); return;
    } }
}
let boss = null;
function panels() { $('pl').innerHTML = attract ? '' : M.heroes.map(h => `<div class="hp1 ${h.i ? 'b' : ''}"><img src="${thumbs[h.id]}" alt=""><div><b>${byId(h.id).name}</b><div class="g"><i></i></div><small></small></div></div>`).join(''); }
function hud() { const P = $('pl').children; M.heroes.forEach((h, i) => { const e = P[i]; if (!e) return; const g = e.querySelector('.g'); g.firstChild.style.transform = `scaleX(${Math.max(0, h.hp) / 100})`; g.classList.toggle('low', h.hp < 30); e.classList.toggle('off', h.st === 'out'); const s = `x${h.lives} · <em>${h.score}</em> · kill -9 : ${h.sp}${h.arm ? ` · ${t(h.arm.k)} ${h.arm.n}` : ''}`, m = e.querySelector('small'); if (m.dataset.s !== s) { m.dataset.s = s; m.innerHTML = s; } }); if (boss && $('bossbar').className) { $('bossbar').firstChild.textContent = t(boss.k); $('bossbar').querySelector('i').style.transform = `scaleX(${Math.max(0, boss.hp / boss.max)})`; } }
function finish(win) {
  const total = M.heroes.reduce((s, h) => s + h.score, 0), last = stage === 3, rec = total > save.best; if (rec) save.best = total; if (win) save.open = Math.max(save.open, Math.min(4, stage + 2)); keep(); const row = (k, f) => `<tr><td>${t(k)}</td>${M.heroes.map(h => `<td>${f(h)}</td>`).join('')}</tr>`;
  $('endBody').innerHTML = `<h2>${win ? t(last ? 'r_win' : 'r_clear') : t('r_over')}</h2><table><tr><th></th>${M.heroes.map(h => `<th>${byId(h.id).name}</th>`).join('')}</tr>${row('r_score', h => h.score)}${row('r_kos', h => h.kos)}${row('r_lives', h => h.lives)}</table><p>${t('r_best')} : <b>${save.best}</b></p><div class="row">${win && !last ? `<button class="big" id="eNext">${t('r_next')}</button>` : ''}<button id="eAgain" class="${win && !last ? '' : 'big'}">${t('r_again')}</button><button id="eMenu">${t('menu')}</button></div>`;
  if (win && !last) $('eNext').onclick = () => { carry = M.heroes.map(h => ({ lives: Math.max(1, h.lives), score: h.score, kos: h.kos, sp: h.sp + 1, arm: h.arm })); play(stage + 1); }; $('eAgain').onclick = () => { carry = null; play(stage); }; $('eMenu').onclick = title; if (!win) sfx.crash(); show('end');
}
// ---- screens
function show(s) { screen = s; body.dataset.screen = s === 'game' ? 'match' : s; for (const k in held) held[k] = false; (s === 'game' ? $('c') : document.querySelector(`#${s} .big`))?.focus?.({ preventScroll: true }); }
function title() { carry = null; show('title'); start(0, true); }
function select(n) { two = n; turn = 0; carry = null; show('select'); fill(); } let want = null;
function fill() {
  $('pickT').textContent = two ? t('r_pick2', { i: turn + 1 }) : t('r_pick'); const d = byId(save.picks[turn]); $('card').innerHTML = `<h3><i style="background:${d.c1}"></i>${d.name}</h3><p class="bio">${d.bio[lang]}</p>${radar(d, 230)}`;
  $('grid').innerHTML = ROSTER.map(p => { const a = save.picks[0] === p.id, b = two && save.picks[1] === p.id; return `<button class="slot ${a ? 'p1' : ''} ${b ? 'p2' : ''}" data-id="${p.id}"><img src="${thumbs[p.id]}" alt="">${p.name}${a ? '<i class="j1">J1</i>' : ''}${b ? '<i class="j2">J2</i>' : ''}</button>`; }).join('');
  $('stages').innerHTML = STAGES.map((s, i) => `<button data-i="${i}" aria-pressed="${(want ?? 0) === i}" ${i < save.open ? '' : 'disabled'}>${i + 1}. ${t(s.id)}</button>`).join(''); $('level').innerHTML = ['easy', 'normal', 'hard'].map((k, i) => `<button data-i="${i}" aria-pressed="${save.level === i}">${t(k)}</button>`).join('');
}
const on = (id, f) => { $(id).onclick = e => { audio.unlock(); sfx.click(); f(e); }; }, btn = e => { const b = e.target.closest('button'); return b && !b.disabled ? b : null; };
on('grid', e => { const b = btn(e); if (!b) return; const o = save.picks[1 - turn]; if (two && o === b.dataset.id) save.picks[1 - turn] = save.picks[turn]; save.picks[turn] = b.dataset.id; if (two) turn = 1 - turn; keep(); fill(); }); on('stages', e => { const b = btn(e); if (b) { want = +b.dataset.i; fill(); } }); on('level', e => { const b = btn(e); if (b) { save.level = +b.dataset.i; keep(); fill(); } });
let after = null; function play(k) { const s = two ? 'itss-rage-k2' : 'itss-rage-k1'; if (!store.get(s)) { store.set(s, '1'); after = () => play(k); keysScreen(); return; } start(k, false); show('game'); banner(`${t(STAGES[k].id)}<small>${t('r_stage')} ${k + 1}</small>`, 1.8); sfx.whistle(); }
const SP = () => lang === 'fr' ? 'Espace' : 'Space', KEYS = () => [['rMove', '↑ ↓ ← →', 'I J K L'], ['rHit', 'S', 'G'], ['rKick', 'D', 'H'], ['rGrab', 'Q', 'F'], ['rJump', SP(), 'T'], ['rSpec', 'Z', 'R']];
function keysScreen() { const k = s => s.split(' ').map(x => `<kbd>${x}</kbd>`).join(''); $('kbody').innerHTML = `<table><tr><th></th><th>${t('p1')}</th><th>${t('p2')}</th></tr>${KEYS().map(([l, a, b]) => `<tr><td>${t(l)}</td><td>${k(a)}</td><td>${k(b)}</td></tr>`).join('')}</table><p>${t('r_t1')}</p><p>${t('r_t2')}</p><p>${t('r_t3')}</p><p>${t('r_pad')}</p>`; show('keys'); }
on('bOne', () => select(false)); on('bTwo', () => select(true)); on('bHelp', () => { after = () => show('title'); keysScreen(); }); on('bOk', () => { const f = after; after = null; f?.(); }); on('bGo', () => play(want ?? 0)); on('bResume', () => show('game')); on('bKeys', () => { after = () => show('pause'); keysScreen(); }); on('bQuit', title); on('bPause', () => pause()); document.querySelector('#select .back').onclick = title;
on('bLang', () => { setLang(lang === 'fr' ? 'en' : 'fr'); if (screen === 'select') fill(); else if (screen === 'keys') keysScreen(); }); on('bMute', () => $('bMute').setAttribute('aria-pressed', audio.toggleMute())); $('bMute').setAttribute('aria-pressed', audio.muted);
const pause = () => { if (screen === 'game') show('pause'); else if (screen === 'pause') show('game'); };
// ---- input: two players share the keyboard
const held = {}, edge = {}, MAP = { arrowleft: '0left', arrowright: '0right', arrowup: '0up', arrowdown: '0down', s: '0hit', d: '0kick', q: '0grab', ' ': '0jump', z: '0special', j: '1left', l: '1right', i: '1up', k: '1down', g: '1hit', h: '1kick', f: '1grab', t: '1jump', r: '1special' };
addEventListener('keydown', e => { const k = e.key.toLowerCase(); audio.unlock(); if (k === 'p' || k === 'escape') { if (!e.repeat) pause(); return; } if (k === 'm' && !e.repeat) $('bMute').click(); const a = MAP[k]; if (!a || screen !== 'game') return; e.preventDefault(); if (!e.repeat) edge[a] = true; held[a] = true; }); addEventListener('keyup', e => { const a = MAP[e.key.toLowerCase()]; if (a) held[a] = false; });
addEventListener('blur', () => { if (screen === 'game') pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'game') pause(); });
for (const b of document.querySelectorAll('#pad button')) { const k = '0' + b.dataset.k; b.onpointerdown = e => { e.preventDefault(); audio.unlock(); b.setPointerCapture(e.pointerId); held[k] = edge[k] = true; }; b.onpointerup = b.onpointercancel = () => { held[k] = false; }; b.oncontextmenu = e => e.preventDefault(); }
const old = [[], []]; function input() {
  const I = [0, 1].map(p => { const o = { x: (held[p + 'right'] ? 1 : 0) - (held[p + 'left'] ? 1 : 0), z: (held[p + 'down'] ? 1 : 0) - (held[p + 'up'] ? 1 : 0) }; for (const k of ['hit', 'kick', 'grab', 'jump', 'special']) { o[k] = edge[p + k]; edge[p + k] = false; } return o; });
  const P = [...(navigator.getGamepads?.() || [])].filter(Boolean); P.slice(0, 2).forEach((g, i) => { const w = two && P.length === 1 ? 1 : i, o = I[w], b = g.buttons.map(b => b.pressed), e = n => b[n] && !old[w][n]; if (Math.abs(g.axes[0]) > .3) o.x = Math.sign(g.axes[0]); if (Math.abs(g.axes[1]) > .3) o.z = Math.sign(g.axes[1]); if (b[14]) o.x = -1; if (b[15]) o.x = 1; if (b[12]) o.z = -1; if (b[13]) o.z = 1; o.hit ||= e(2); o.jump ||= e(0); o.grab ||= e(1); o.kick ||= e(3); o.special ||= e(5); if (e(9)) pause(); old[w] = b; }); return I;
}
// ---- frame
let last = performance.now(); function frame(ts) {
  requestAnimationFrame(frame); const real = Math.min(.1, (ts - last) / 1000); last = ts; if (screen === 'pause' || screen === 'keys' && !attract) return; let dt = Math.min(real, .05); now += dt; if (slow > 0) { slow -= real; dt *= .3; }
  if (screen !== 'end') { const I = attract ? M.heroes.map(h => bot(M, h)) : input(), n = Math.max(1, Math.ceil(dt * 60 - .2)); for (let i = 0; i < n; i++) { M.step(dt / n, I); for (const o of I) for (const k of ['hit', 'kick', 'grab', 'jump', 'special']) o[k] = false; } events(); }
  if (screen === 'game') hud(); const f = $('flash'); if (f.style.opacity > 0) f.style.opacity = Math.max(0, f.style.opacity - dt * 1.4);
  draw(dt); fx.step(dt); cx += (M.cam + 8.5 - cx) * Math.min(1, dt * 7); const dist = Math.max(17, 17 * 1.72 / cam.aspect), s = CALM ? 0 : shake; shake = Math.max(0, shake - real * 2.6); cam.position.set(cx + (Math.random() - .5) * s * .5, 5.4 + dist * .1 + (Math.random() - .5) * s * .4, dist); cam.lookAt(cx, 2.55, 0); sun.target.position.set(cx, 0, 0); sun.position.set(cx - 7, 17, 13); R.render(scene, cam); G.pace(real, screen === 'game');
}
await bar(90); title(); requestAnimationFrame(frame); window.__rage = { get M() { return M; }, get screen() { return screen; }, get dpr() { return G.dpr; }, info: R.info, save };
