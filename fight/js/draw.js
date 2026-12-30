// Root Fighter: the fighters, drawn as jointed cartoon puppets on a 2D canvas. No pictures, only curves.
// Units are those of sim.js: about 98 high, y goes up, x goes forward. Hands and feet aim at the real hit boxes.
import { byId } from './data.js';
export const INK = '#0b1a20'; const PI = Math.PI, sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => v < a ? a : v > b ? b : v, FONT = '"Lilita One",Impact,sans-serif';
export const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };

// ---- poses: hip x y, lean, front hand, back hand, front foot, back foot, head tilt, whole turn, lift, squash
const P = (hx, hy, lean, ax, ay, bx, by, fx, fy, gx, gy, hd = 0, rot = 0, up = 0, sq = 1) => [hx, hy, lean, ax, ay, bx, by, fx, fy, gx, gy, hd, rot, up, sq];
const stand = t => P(0, 41 + sin(t * .11) * 1.3, .1, 29, 57 + sin(t * .11) * 2, 15, 50 + sin(t * .11 + 1) * 2, 15, 0, -16, 0);
const duck = t => P(-2, 21, .3, 28, 37 + sin(t * .1), 15, 33, 17, 0, -17, 0, .1);
function attack(m, f, t) {
  const an = Array.isArray(m.an) ? m.an[0] : m.an, s = m.s, mf = f.mf, go = mf > s && mf <= s + m.a, wind = mf <= s, B = m.box || [10, 50, 40, 20], X = B[0] + B[2] - 7, Y = B[1] + B[3] / 2, low = m.key[0] === 'c', alt = Math.floor(mf / (m.every || 5)) % 2;
  switch (an) {
    case 'jab': return wind ? P(1, 41, .05, 8, 62, 12, 58, 15, 0, -16, 0) : P(5, 40, .24, X, Y, 6, 58, 18, 0, -16, 0, -.1);
    case 'straight': return wind ? P(-4, 40, -.12, 22, 66, -16, 60, 14, 0, -18, 0) : P(9, 38, .38, 4, 58, X, Y, 22, 0, -18, 3, -.15);
    case 'hook': return wind ? P(-7, 38, -.28, 24, 62, -26, 74, 13, 0, -20, 0, .1) : P(14, 36, .55, -4, 52, X, Y, 28, 0, -18, 5, -.2);
    case 'cjab': return wind ? P(-2, 21, .2, 8, 42, 10, 38, 17, 0, -17, 0) : P(4, 20, .45, X, Y, 6, 36, 20, 0, -17, 0);
    case 'upper': return wind ? P(-2, 24, .5, 14, 44, 2, 14, 18, 0, -16, 0, .2) : mf < s + m.a + 6 ? P(6, 47, -.22, -8, 46, B[0] + B[2] * .55, B[1] + B[3] + 3, 14, m.up ? 14 : 4, -8, m.up ? -4 : 0, -.35) : P(2, 42, .1, 18, 58, 10, 80, 14, 0, -14, 0);
    case 'kick': return wind ? P(-3, 42, -.05, 18, 62, 4, 58, 12, 24, -8, 0) : P(4, 43, -.34, 8, 66, -20, 60, X, Y, -6, 0, .2);
    case 'high': return wind ? P(-5, 39, .1, 20, 60, -4, 56, 2, 14, -10, 0) : P(5, 44, -.62, -4, 72, -26, 48, X, Y, -6, 0, .4);
    case 'low': return wind ? P(-3, 20, .2, 16, 42, 4, 36, 8, 6, -14, 0) : P(-4, 18, -.12, 12, 44, -18, 22, X, Y, -16, 0, .15);
    case 'sweep': return wind ? P(-4, 18, .4, 18, 36, -10, 30, 4, 4, -14, 0) : P(-6, 15, -.35, 6, 38, -26, 8, X, Y - 1, -16, 0, .25);
    case 'air': return wind ? P(0, 44, .1, 6, 62, 8, 58, 12, 22, -8, 18) : P(2, 44, .42, X, Y, 4, 54, 12, 24, -14, 20, -.1);
    case 'airslam': return wind ? P(0, 44, -.3, 10, 96, -4, 94, 12, 20, -10, 18, .2) : P(2, 42, .62, X, Y - 6, X - 12, Y - 10, 8, 26, -20, 30, -.1);
    case 'airk': return wind ? P(0, 44, 0, 14, 62, 0, 58, 10, 26, -6, 22) : B[0] < 0 ? P(-2, 44, .3, 18, 64, 12, 60, -20, 12, 16, 12) : P(0, 46, -.35, 12, 66, -18, 60, X, Y, 2, 26, .2);
    case 'cast': return wind ? P(-8, 36, -.1, -8, 44, -14, 36, 14, 0, -20, 0) : P(8, 36, .42, 40, 56, 36, 46, 24, 0, -20, 0, -.2);
    case 'slam': return wind ? P(-3, 42, -.3, 4, 106, -8, 104, 12, 0, -16, 0, .3) : mf < s + m.a ? P(9, 34, .6, X - 6, B[1] + 14 + (alt ? 44 : 0), X - 18, B[1] + 10 + (alt ? 0 : 40), 22, 0, -18, 0) : P(6, 32, .5, 30, 26, 22, 22, 20, 0, -18, 0);
    case 'rush': return wind ? P(-6, 34, .2, 10, 60, -16, 54, 14, 0, -20, 0) : mf <= s + m.a ? P(10, 36, .55, alt ? X : 4, alt ? Y + 12 : 54, alt ? 6 : X, alt ? 50 : Y, 26, alt ? 0 : 8, -20, alt ? 8 : 0, -.2) : P(6, 40, .2, 24, 40, 4, 104, 18, 0, -16, 0, -.3);
    case 'raise': return wind ? P(-2, 28, .4, 14, 24, 2, 20, 16, 0, -16, 0, .2) : P(0, 45, -.12, 22, 106 + sin(t) * 2, -16, 106 - sin(t) * 2, 15, 0, -16, 0, -.3);
    case 'grab': return wind ? P(-3, 40, 0, 14, 70, 4, 62, 14, 0, -16, 0) : P(9, 38, .4, 42, 68, 38, 54, 22, 0, -18, 0);
    case 'counter': return P(-3, 36, -.06, 17, 60 + sin(t * .8), 14, 74, 18, 0, -18, 0, -.05);
    case 'shield': return wind ? P(-2, 38, 0, 10, 60, 4, 56, 14, 0, -16, 0) : P(5, 36, .22, X - 6, 70, X - 8, 38, 20, 0, -20, 0);
    case 'spin': { const a = mf * .9; return P(0, 44, 0, 44 * cos(a), 66 + 6 * sin(a), -44 * cos(a), 66 - 6 * sin(a), 14 * cos(a), m.up ? 16 : 0, -14 * cos(a), m.up ? 2 : 0, 0); }
    case 'quake': return P(0, alt ? 48 : 30, alt ? -.1 : .35, 24, alt ? 104 : 28, -20, alt ? 104 : 28, 20, alt ? 26 : 0, -18, 0, alt ? -.2 : .2);
    case 'slide': return wind ? P(-4, 28, .4, 10, 40, -10, 34, 12, 0, -16, 0) : P(-10, 13, -.95, -6, 34, -34, 6, X, 7, X - 14, 2, .7);
    case 'vanish': return P(0, 24, .5, 10, 44, 8, 38, 12, 0, -12, 0, .4);
  }
  return low ? duck(t) : stand(t);
}
export function poseOf(f, S) {
  const t = S.frame + f.i * 17, w = f.t; switch (f.st) {
    case 'walk': case 'back': { const a = w * .22 * (f.c.walk / 2.4) * (f.st === 'walk' ? 1 : -1); return P(f.st === 'walk' ? 2 : -2, 41 + Math.abs(sin(a)) * 2.4, f.st === 'walk' ? .17 : 0, 28, 57 + sin(a) * 3, 14, 51 - sin(a) * 3, 2 + cos(a) * 17, Math.max(0, sin(a)) * 9, 2 - cos(a) * 17, Math.max(0, -sin(a)) * 9); }
    case 'crouch': return duck(t); case 'pre': return P(0, 27, .35, 16, 38, -4, 34, 14, 0, -14, 0, .1); case 'land': return S.f[f.i].reboot > S.frame ? P(-2, 34, .7, 12, 14, 4, 12, 14, 0, -14, 0, .6) : P(0, 29, .3, 20, 40, -8, 38, 16, 0, -16, 0, .1);
    case 'dash': return P(8, 35, .55, 22, 50, -18, 46, 24, 4, -24, 6, -.25); case 'bdash': return P(-6, 40, -.25, 24, 60, 10, 54, 20, 7, -18, 4, .1);
    case 'jump': return f.vy > 2 ? P(0, 45, .12, 20, 78, -10, 74, 10, 12, -8, 2) : f.vy > -3 ? P(0, 42, .2, 22, 62, 2, 58, 14, 26, -6, 22) : P(0, 45, .05, 24, 84, -18, 82, 12, 10, -10, 4);
    case 'guard': case 'block': { const k = f.st === 'block' ? -3 : 0; return f.low ? P(-5 + k, 20, .05, 17, 48, 14, 34, 16, 0, -18, 0, .1) : P(-5 + k, 38, -.1, 17, 78, 15, 60, 14, 0, -18, 0, .05); }
    case 'hit': { const k = clamp(1 - w / Math.max(8, f.stT), 0, 1); if (f.low) return P(-6 * k, 20, .2 - .6 * k, 12, 36, -14, 32, 18, 0, -18, 0, -.5 * k); return f.at === 'gut' || f.at === 'leg' ? P(-9 * k, 39 - 4 * k, .2 + .55 * k, 18, 44, 10, 38, 18, 0, -14, 0, .5 * k) : P(-8 * k, 40, -.5 * k, 10 - 16 * k, 58, -18 * k, 48, 18, 0, -16, 0, -.65 * k); }
    case 'launch': { const r = -clamp(1.1 - f.vy * .05, .5, 1.62); return P(0, 42, -.2, 6, 94, -22, 84, 22, 22, -2, 10, -.4, r, 18); }
    case 'thrown': return P(0, 42, .3, 14, 90, -16, 88, 18, 18, -10, 14, -.3 + sin(t) * .2, -.4 - w * .07, 22);
    case 'down': return P(0, 40, 0, 10, 92, -14, 84, 6, 2, -8, 4, -.2, -PI / 2, f.t < 8 ? 14 + sin(f.t / 8 * PI) * 9 : 14);
    case 'rise': { const k = clamp(w / 18, 0, 1); return P(-2, 18 + 22 * k, .7 - .6 * k, 22, 22 + 40 * k, -4, 14 + 42 * k, 16, 0, -16, 0, .3 - .3 * k, -(1 - k) * 1.2, (1 - k) * 12); }
    case 'dizzy': return P(sin(t * .09) * 7, 38, sin(t * .09) * .2, 12 + sin(t * .13) * 5, 38, -12, 38, 14, 0, -14, 0, sin(t * .11) * .4);
    case 'throw': { const k = f.thr?.tech; if (!k && w > 10) { const u = w % 8 < 4; return P(4, u ? 40 : 34, .3, 38, u ? 96 : 60, 30, u ? 90 : 52, 20, 0, -18, 0); } return w < 14 ? P(6, 36, .4, 38, 66, 34, 52, 22, 0, -18, 0) : P(4, 38, f.away < 0 ? -.5 : .5, f.away < 0 ? -30 : 44, 84, f.away < 0 ? -36 : 36, 70, 20, 0, -18, 0); }
    case 'win': { const h = Math.abs(sin(w * .13)); return f.c.id === 'windows' ? P(0, 41, 0, 24, 40 + h * 10, -22, 40 + h * 10, 14, 0, -14, 0, sin(w * .2) * .2) : P(0, 41, -.06, 36, 96 + h * 6, f.i ? -18 : 12, f.i ? 102 + h * 6 : 44, 14, 0, -14, 0, -.12, 0, h * 9); }
    case 'lose': return P(-2, 22, .75, 18, 8, 6, 4, 14, 0, -16, 0, .6);
    case 'attack': return attack(f.mv, f, t);
  } return stand(t);
}

// ---- drawing helpers
const path = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => p.length === 2 ? i ? c.lineTo(...p) : c.moveTo(...p) : c.quadraticCurveTo(...p)); if (close) c.closePath(); };
const fill = (c, col, lw = 2.4) => { c.fillStyle = col; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const disc = (c, x, y, r, col, lw = 2.4, ry = r) => { c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); fill(c, col, lw); };
const box = (c, x, y, w, h, r, col, lw = 2.4) => { c.beginPath(); c.roundRect(x, y, w, h, r); fill(c, col, lw); };
const word = (c, s, x, y, px, col, fl, line = 0) => { c.save(); c.translate(x, y); c.scale(fl, 1); c.font = `${px}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (line) { c.lineWidth = line; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(s, 0, 0); } c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
function joint(ax, ay, bx, by, l, bend) { const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, h = d < l * 2 ? Math.sqrt(l * l - d * d / 4) : 0; return [(ax + bx) / 2 - dy / d * h * bend, (ay + by) / 2 + dx / d * h * bend]; }
function limb(c, a, j, b, w, col, dark) { c.lineCap = c.lineJoin = 'round'; for (const [q, k] of [[w + 4.6, INK], [w, col]]) { c.lineWidth = q; c.strokeStyle = k; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(j[0] * 1.5 - (a[0] + b[0]) / 4, j[1] * 1.5 - (a[1] + b[1]) / 4, ...b); c.stroke(); } if (dark) return; c.globalAlpha *= .35; c.lineWidth = w * .28; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(a[0], a[1] + w * .2); c.quadraticCurveTo(j[0] * 1.5 - (a[0] + b[0]) / 4, j[1] * 1.5 - (a[1] + b[1]) / 4 + w * .2, b[0], b[1] + w * .2); c.stroke(); c.globalAlpha /= .35; }
// eyes, y down here; the mood says what the fighter is living through
function eyes(c, x1, x2, y, r, mood, t, white = '#fff') {
  for (const [i, x] of [x1, x2].entries()) { const q = i ? r : r * .88; c.lineWidth = 1.8; c.strokeStyle = INK; c.lineCap = 'round';
    if (mood === 'hurt' || mood === 'ko') { c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x - q * .7, y - q * .7 * s); c.lineTo(x + q * .7, y + q * .7 * s); } c.lineWidth = 3.6; c.strokeStyle = white; c.stroke(); c.lineWidth = 1.9; c.strokeStyle = INK; c.stroke(); continue; }
    if (mood === 'dizzy') { disc(c, x, y, q, white, 1.6); c.beginPath(); for (let a = 0; a < 11; a += .5) c.lineTo(x + cos(a + t * .2) * a * q * .08, y + sin(a + t * .2) * a * q * .08); c.lineWidth = 1.1; c.stroke(); continue; }
    if (mood === 'happy' || mood === 'blink') { c.beginPath(); mood === 'happy' ? c.arc(x, y + 1, q * .75, PI * 1.1, PI * 1.9) : c.ellipse(x, y, q * .8, .4, 0, 0, 7); c.lineWidth = 3.8; c.strokeStyle = white; c.stroke(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); continue; }
    disc(c, x, y, q, white, 1.6, q * 1.15); c.fillStyle = INK; c.beginPath(); c.arc(x + q * .32, y + (mood === 'angry' ? q * .1 : 0), q * .46, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + q * .48, y - q * .2, q * .16, 0, 7); c.fill();
    if (mood === 'angry') { c.beginPath(); c.moveTo(x - q * 1.1, y - q * (i ? .7 : 1.5)); c.lineTo(x + q * 1.1, y - q * (i ? 1.5 : .7)); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); } }
}
const beak = (c, mood, col = '#ff9d1c', x = 12, y = 4) => { const o = mood === 'hurt' || mood === 'ko' || mood === 'angry' ? 4 : mood === 'happy' ? 3 : 0; if (o) { path(c, [[x - 5, y + 1], [x + 9, y + 2 + o], [x - 4, y + 5 + o]]); fill(c, shade(col, -.28), 1.8); } path(c, [[x - 6, y - 4], [x + 6, y - 5, x + 13, y + 1], [x + 3, y + 5, x - 6, y + 4]]); fill(c, col, 2); };
const tux = (c, col = '#22262f') => { disc(c, 0, 0, 16, col); c.save(); c.beginPath(); c.arc(0, 0, 14.8, 0, 7); c.clip(); c.fillStyle = '#fbfaf4'; c.beginPath(); c.ellipse(9, 4, 12, 11, 0, 0, 7); c.fill(); c.restore(); };

// ---- one look per fighter. head() and body() are drawn y down; body goes from the neck (0) to the hips (34)
const L = {
  root: { limb: '#22262f', hand: '#ffc93c', foot: '#ff9d1c', bw: 21, aw: 11, lw: 12,
    back(c, f, A, t, v) { path(c, [[-6, -4], [-26 - v * 2, 14, -30 - v * 5 + sin(t * .1) * 3, 52], [-18 - v * 4, 48, -14 - v * 3, 56], [-4, 50, 4, 54], [10, 20, 8, -2]]); fill(c, A[1]); c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-4, 0, 14, 60); c.restore(); },
    body(c, f, A, fl) { barrel(c, 21, 24, '#22262f'); belly(c, '#fbfaf4', 14, 15); word(c, '#', 8, 18, 23, '#e3202c', fl, 0); c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.moveTo(-16, 1); c.quadraticCurveTo(0, 8, 17, 1); c.stroke(); c.lineWidth = 3; c.strokeStyle = A[0]; c.stroke(); },
    head(c, m, t, A) { tux(c); eyes(c, 2, 11, -3, 4.6, m, t); beak(c, m); path(c, [[-14, -10], [-17, -27], [-8, -19], [-1, -31], [6, -19], [15, -26], [13, -10], [0, -14, -14, -10]]); fill(c, A[0]); for (const [x, y] of [[-17, -27], [-1, -31], [15, -26]]) disc(c, x, y, 2.6, '#e3202c', 1.6); } },
  kernel: { limb: '#4f8a4b', hand: '#fbfaf4', foot: '#22262f', bw: 18, aw: 10, lw: 10.5,
    body(c, f, A, fl) { barrel(c, 19, 20, A[0]); c.fillStyle = shade(A[0], -.35); path(c, [[4, 0], [10, 14], [7, 33], [2, 33]]); c.fill(); for (const y of [9, 17, 25]) disc(c, 9, y, 2, '#ffd23f', 1.2); for (const [x, k] of [[-12, '#e3202c'], [-7, '#ffd23f'], [-2, '#38c6ff']]) box(c, x - 2, 9, 4.6, 5, 1, k, 1); for (const x of [-16, 15]) { box(c, x - 6, -4, 12, 6, 3, '#ffd23f', 2); for (let i = -4; i < 6; i += 3) { c.fillStyle = '#d99a14'; c.fillRect(x + i, 2, 1.6, 4); } } c.fillStyle = INK; c.fillRect(-18, 27, 37, 4.4); box(c, 4, 26, 8, 6.6, 1, '#ffd23f', 1.4); },
    head(c, m, t, A) { tux(c); eyes(c, 2, 11, -3, 4.4, m, t); beak(c, m); path(c, [[2, 7], [10, 2, 20, 8], [24, 12, 27, 7], [24, 18, 14, 14], [8, 17, 1, 12]]); fill(c, '#f3f0e6', 1.8); path(c, [[-17, -9], [-19, -24, -4, -25], [14, -27, 16, -10]]); fill(c, A[0]); path(c, [[-17, -8], [0, -13, 17, -9], [27, -6, 26, -3], [8, -8, -16, -4]]); fill(c, INK, 1.6); disc(c, 7, -17, 4.2, '#ffd23f', 1.4); } },
  daemon: { limb: '#8a4bd8', hand: '#ff5a6e', foot: '#ff5a6e', bw: 13, aw: 8, lw: 8.5,
    back(c, f, A, t, v) { c.lineCap = 'round'; for (const [w, k] of [[7.5, INK], [3.4, A[1]]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(-6, 30); c.bezierCurveTo(-30, 44, -34 - v * 2, 20, -30 + sin(t * .13) * 6, 6 + cos(t * .13) * 4); c.stroke(); } c.save(); c.translate(-30 + sin(t * .13) * 6, 4 + cos(t * .13) * 4); path(c, [[-7, 2], [0, -12], [7, 2]]); fill(c, A[1]); c.restore(); },
    body(c, f, A, fl) { barrel(c, 14, 14, A[0]); belly(c, shade(A[0], .55), 9, 13); word(c, '&', 5, 18, 16, A[0], fl); path(c, [[-14, -4], [2, 6, 15, -3], [15, 4], [2, 13, -14, 5]]); fill(c, '#2b1746', 2); },
    head(c, m, t, A) { for (const [x, k] of [[-8, -1], [6, 1]]) { path(c, [[x - 5, -10], [x - 4 + k * 4, -24, x + k * 9, -28], [x + k * 5 + 5, -20, x + 6, -9]]); fill(c, '#fff1dc', 2); } disc(c, 0, 0, 15, A[0]); c.fillStyle = '#2b1746'; c.beginPath(); c.ellipse(6, 1, 11, 9, 0, 0, 7); c.fill(); eyes(c, 2, 11, -1, 4.2, m, t, '#ffe95c'); c.lineWidth = 1.8; c.strokeStyle = '#ffe95c'; c.beginPath(); m === 'hurt' || m === 'ko' ? c.ellipse(9, 8, 3, 2, 0, 0, 7) : c.arc(8, 4, 6, .4, 2.2); c.stroke(); } },
  firewall: { limb: '#8d3a24', hand: '#d8d2c4', foot: '#6d6a66', bw: 23, aw: 13, lw: 13,
    body(c, f, A, fl) { box(c, -23, -6, 46, 44, 7, A[0]); c.save(); c.beginPath(); c.roundRect(-22, -5, 44, 42, 6); c.clip(); c.strokeStyle = '#efc9a8'; c.lineWidth = 1.7; for (let y = 0; y < 6; y++) { c.beginPath(); c.moveTo(-24, -5 + y * 7.4); c.lineTo(24, -5 + y * 7.4); for (let x = -22 + (y % 2) * 7; x < 24; x += 14) { c.moveTo(x, -5 + y * 7.4); c.lineTo(x, 2.4 + y * 7.4); } c.stroke(); } c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-23, -6, 12, 46); c.restore(); disc(c, 7, 16, 10, '#e3202c', 2); c.fillStyle = '#fff'; c.fillRect(0, 13.6, 14, 4.8); void fl; },
    head(c, m, t, A) { for (const [r, k] of [[1, '#ff5a1f'], [.68, A[1]], [.38, '#fff3b0']]) { path(c, [[-13 * r, -8], [-19 * r, -22 * r - 5, -7 * r + sin(t * .3) * 3, -30 * r - 4], [-2 * r, -22 * r - 3, 2 * r + sin(t * .23) * 4, -38 * r - 3], [6 * r, -22 * r - 3, 12 * r + sin(t * .27) * 3, -28 * r - 4], [18 * r, -14 * r - 5, 13 * r, -8]]); fill(c, k, r === 1 ? 2.2 : 0); } box(c, -16, -12, 32, 26, 6, A[0]); c.strokeStyle = '#efc9a8'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-15, 7); c.lineTo(15, 7); c.moveTo(-6, 7); c.lineTo(-6, 13); c.moveTo(-15, -3); c.lineTo(-6, -3); c.moveTo(-9, -3); c.lineTo(-9, 7); c.stroke(); c.fillStyle = '#2a0f08'; c.fillRect(-3, -8, 20, 11); eyes(c, 2, 11, -2.6, 4, m, t, '#ffe95c'); c.fillStyle = '#2a0f08'; c.fillRect(2, 8, 11, m === 'hurt' ? 4 : 2); } },
  balancer: { limb: '#cfd8dc', hand: '#1fb6a6', hand2: '#ff8a3d', foot: '#ff8a3d', foot2: '#1fb6a6', bw: 17, aw: 7.5, lw: 9,
    body(c, f, A, fl, t) { box(c, -18, -5, 36, 40, 8, '#e8eef0'); c.save(); c.beginPath(); c.roundRect(-17, -4, 34, 38, 7); c.clip(); c.fillStyle = A[0]; c.fillRect(-18, -5, 18, 42); c.fillStyle = A[1]; c.fillRect(0, -5, 20, 42); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-18, -5, 40, 7); c.restore(); box(c, -11, 5, 23, 15, 2, INK, 0); for (let i = 0; i < 8; i++) { c.fillStyle = (t / 7 + i * 3 | 0) % 5 < 3 ? '#5bff9d' : '#1c5a3b'; c.fillRect(-9 + i % 4 * 5.4, 8 + (i > 3) * 5.4, 3.4, 3.2); } word(c, '⇄', 1, 27, 14, '#fff', fl, 2.4); },
    head(c, m, t, A) { c.lineWidth = 3; c.strokeStyle = INK; for (const [x, k] of [[-9, A[0]], [9, A[1]]]) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x * 1.5, -25); c.stroke(); disc(c, x * 1.5, -26, 4, (t >> 4) % 2 === (x > 0 ? 1 : 0) ? '#fff' : k, 2); } box(c, -17, -13, 35, 26, 9, '#e8eef0'); c.save(); c.beginPath(); c.roundRect(-16, -12, 33, 24, 8); c.clip(); c.fillStyle = A[0]; c.fillRect(-17, -13, 17, 5); c.fillStyle = A[1]; c.fillRect(0, -13, 20, 5); c.restore(); box(c, -7, -6, 23, 15, 5, '#123036', 1.6); eyes(c, 0, 10, 0, 4, m, t, '#aef7ff'); c.strokeStyle = '#aef7ff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(1, 6.4); c.lineTo(9, m === 'happy' ? 5 : 6.4); c.stroke(); } },
  sysadmin: { limb: '#46597c', hand: '#e9b34a', foot: '#ff9d1c', bw: 16, aw: 9.5, lw: 10.5, sleeve: true,
    prop(c, t, f) { c.save(); c.rotate(f.st === 'attack' ? -.2 : -.5); for (const [w, k] of [[8, INK], [4.4, '#c9d3da']]) { c.lineWidth = w; c.strokeStyle = k; c.lineCap = 'butt'; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -19); c.stroke(); } path(c, [[-7, -18], [-8, -30], [-3, -31], [-3, -24], [3, -24], [3, -31], [8, -30], [7, -18]]); fill(c, '#e3ebef', 2); c.restore(); },
    prop2(c, t, f) { if (f.st === 'attack' && f.mv.fx !== 'coffee' || f.st === 'launch' || f.st === 'down') return; box(c, -5, -11, 11, 13, 2, '#fff', 2); c.fillStyle = '#5b3216'; c.fillRect(-3.6, -10, 8.2, 3); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-1, -14); c.quadraticCurveTo(3 + sin(t * .1) * 2, -19, 0, -24); c.stroke(); },
    body(c, f, A, fl) { barrel(c, 17, 19, A[0]); word(c, 'ROOT?', 2, 14, 8.5, '#fff', fl); box(c, 1, 19, 9, 11, 1.5, '#fff', 1.4); c.fillStyle = '#e3202c'; c.fillRect(1.6, 19.8, 7.8, 3); c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, -3); c.lineTo(5, 19); c.lineTo(9, -3); c.stroke(); },
    head(c, m, t, A) { path(c, [[-8, -4], [-26, -6, -25, 12], [-20, 6, -10, 8]]); fill(c, '#7a5230', 2); tux(c); path(c, [[-3, 5], [2, 24, 12, 20], [22, 14, 18, 5], [10, 9, -3, 5]]); fill(c, '#7a5230', 2); eyes(c, 2, 11, -3, 4.4, m, t); c.lineWidth = 1.8; c.strokeStyle = INK; for (const x of [2, 11.4]) { c.beginPath(); c.roundRect(x - 5, -8, 9.6, 9.6, 2.4); c.stroke(); } beak(c, m); c.lineWidth = 4.6; c.beginPath(); c.arc(0, -1, 17, PI * 1.02, PI * 1.72); c.stroke(); c.lineWidth = 2; c.strokeStyle = A[0]; c.stroke(); disc(c, -11, 1, 5, A[0], 2); } },
  stack: { limb: '#4a4e55', hand: '#f48024', foot: '#4a4e55', bw: 17, aw: 8, lw: 9.5,
    body(c, f, A, fl, t) { for (let i = 5; i >= 0; i--) { const o = sin(t * .12 + i * .9) * 1.8 + (f.st === 'hit' ? sin(t * 1.4 + i * 2) * 5 : 0), y = i * 7 - 3; box(c, -18 + o + (i % 2) * 2, y, 34, 6.6, 2.4, i % 2 ? '#fff1dc' : A[0], 2); c.fillStyle = i % 2 ? '#c9b89c' : '#fff1dc'; c.fillRect(-12 + o, y + 2.5, 12 + (i * 7) % 13, 1.7); } void fl; },
    head(c, m, t, A) { path(c, [[-16, 13], [-16, -8], [-11, -8], [-11, 9], [14, 9], [14, -8], [19, -8], [19, 13]]); fill(c, '#9aa1aa'); for (let i = 0; i < 4; i++) { c.save(); c.translate(1, 4 - i * 6.6); c.rotate(-.05 - i * .09); box(c, -10.5, -2.6, 23, 5.2, 1.6, shade(A[0], i * .12), 1.8); c.restore(); } eyes(c, 1, 10, -3, 5, m, t); c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); m === 'hurt' || m === 'ko' ? c.ellipse(7, 6, 3.4, 2.4, 0, 0, 7) : c.arc(6, 3, 5, .3, 2.6); c.stroke(); } },
  windows: { limb: '#33475e', hand: '#e8eef6', foot: '#22262f', bw: 20, aw: 11, lw: 12,
    body(c, f, A, fl) { barrel(c, 21, 21, '#33475e'); path(c, [[2, -3], [13, -3], [8, 20]]); fill(c, '#fff', 1.6); path(c, [[6, 0], [10, 0], [11, 14], [8, 19], [5, 14]]); fill(c, '#e3202c', 1.4); ['#ff5a3c', '#7cc62f', '#2f8fe8', '#ffc526'].forEach((k, i) => { c.fillStyle = k; c.fillRect(-14 + (i % 2) * 6, 8 + (i > 1) * 6, 5.2, 5.2); }); void fl; void A; },
    head(c, m, t, A, fl, f) { box(c, -18, -19, 38, 32, 5, '#d8d2c0'); c.fillStyle = '#b5ad97'; c.fillRect(-16, 7, 34, 4); disc(c, 14, 9, 1.6, m === 'ko' ? '#e3202c' : '#5bff9d', 0); box(c, -13, -15, 30, 21, 3, m === 'ko' ? '#0a0f14' : A[0], 1.8); if (m === 'ko') word(c, '...', 2, -6, 13, '#6b7785', fl); else if (f?.reboot > t - f.i * 17) { c.save(); c.translate(2, -5); c.rotate(t * .1); path(c, [[-5, -7], [5, -7], [-5, 7], [5, 7]]); fill(c, '#fff', 1.4); c.restore(); } else if (m === 'hurt') word(c, ':(', 2, -5, 17, '#fff', fl); else if (m === 'happy') word(c, ':)', 2, -5, 17, '#fff', fl); else { eyes(c, -1, 9, -6, 4.8, m, t); c.strokeStyle = '#fff'; c.lineWidth = 1.7; c.beginPath(); m === 'angry' ? c.arc(5, 6, 4.4, PI * 1.15, PI * 1.85) : c.arc(5, -.5, 4, .4, 2.7); c.stroke(); } } },
};
function barrel(c, w, h, col) { path(c, [[-w * .72, -6], [0, -11, w * .72, -6], [w + 3, 8, w, h + 5], [w * .8, 39, 0, 39], [-w * .8, 39, -w, h + 5], [-w - 3, 8, -w * .72, -6]]); fill(c, col); c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-w - 5, -12, w * .62, 60); c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.ellipse(w * .5, 0, w * .42, 9, .3, 0, 7); c.fill(); c.restore(); }
function belly(c, col, w, h) { c.fillStyle = col; c.beginPath(); c.ellipse(6, 20, w, h, 0, 0, 7); c.fill(); }

export const mood = (f, S) => f.hp <= 0 ? 'ko' : ['hit', 'launch', 'thrown', 'down'].includes(f.st) ? 'hurt' : f.st === 'dizzy' ? 'dizzy' : f.st === 'win' ? 'happy' : f.st === 'lose' ? 'hurt' : ['attack', 'throw', 'dash'].includes(f.st) ? 'angry' : (S.frame + f.i * 60) % 170 < 7 ? 'blink' : 'ok';
// draws one puppet at the origin, facing right; fl = -1 when the picture is mirrored, so that words stay readable
export function puppet(c, f, p, m, t, fl = 1, alt = false) {
  const k = L[f.c.id], q = [f.c.color, f.c.color2], A = alt ? [ALT[f.c.id], q[1]] : q, [hx, hy, lean, ax, ay, bx, by, fx, fy, gx, gy, hd, rot, up] = p, z = f.c.size || 1;
  c.save(); c.scale(z, -z); c.lineJoin = 'round'; if (rot) { c.translate(0, -up - 42 * Math.max(0, cos(rot))); c.rotate(rot); c.translate(0, 42); } else if (up) c.translate(0, -up);
  const Y = v => -v, sx = hx + sin(lean) * 31, sy = hy + cos(lean) * 31, hipA = [hx + 5, Y(hy)], hipB = [hx - 6, Y(hy)], shA = [sx + 7, Y(sy)], shB = [sx - 8, Y(sy)], v = clamp(Math.abs(f.vx || 0) + (f.st === 'dash' || f.st === 'walk' ? 2 : 0), 0, 5), limbC = k.limb === f.c.color ? A[0] : k.limb;
  const leg = (h, x, y, col, dark) => { limb(c, h, joint(h[0], h[1], x, Y(y + 6), 21, 1), [x, Y(y + 6)], k.lw, dark ? shade(tone(limbC), -.28) : limbC, dark); const lift = y > 24 && Math.abs(x) > 30; c.save(); c.translate(x, Y(y + 4)); if (lift) c.rotate(-1.1); path(c, [[-7, -5], [2, -9, 13, -2], [16, 4, 10, 4.5], [-8, 4.5]]); fill(c, col); c.restore(); };
  const arm = (h, x, y, col, dark, prop) => { limb(c, h, joint(h[0], h[1], x, Y(y), 16, 1), [x, Y(y)], k.aw, k.sleeve ? '#22262f' : dark ? shade(tone(limbC), -.28) : limbC, dark); if (k.sleeve) { c.lineCap = 'round'; c.lineWidth = k.aw + 6; c.strokeStyle = INK; const ex = h[0] + (x - h[0]) * .25, ey = h[1] + (Y(y) - h[1]) * .25; c.beginPath(); c.moveTo(...h); c.lineTo(ex, ey); c.stroke(); c.lineWidth = k.aw + 2; c.strokeStyle = dark ? shade(A[0], -.28) : A[0]; c.stroke(); } if (prop) { c.save(); c.translate(x, Y(y)); prop(c, t, f); c.restore(); } disc(c, x, Y(y), k.aw * .72 + 1.6, col); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x + 1.4, Y(y) - 2, k.aw * .24, 0, 7); c.fill(); };
  const spine = fn => { c.save(); c.translate(sx, Y(sy)); c.rotate(lean); fn(); c.restore(); }, hand = k.hand === f.c.color ? A[0] : k.hand;
  arm(shB, bx, by, shade(tone(k.hand2 || hand), k.hand2 ? 0 : -.2), true, k.prop); if (k.back) spine(() => k.back(c, f, A, t, v)); leg(hipB, gx, gy, shade(tone(k.foot2 || k.foot), -.2), true); leg(hipA, fx, fy, k.foot === f.c.color ? A[0] : k.foot);
  spine(() => k.body(c, f, A, fl, t)); c.save(); c.translate(sx + sin(lean) * 19 + 2, Y(sy + cos(lean) * 19)); c.rotate(lean * .4 + hd); if (f.c.id === 'daemon') c.scale(1.12, 1.12); k.head(c, m, t, A, fl, f); c.restore(); arm(shA, ax, ay, hand, false, k.prop2);
  c.restore();
}
const tone = c => c[0] === '#' && c.length === 7 ? c : '#888888';
const ALT = { root: '#9fe8ff', kernel: '#6a5acd', daemon: '#1f9e8a', firewall: '#4a6fa5', balancer: '#d8437f', sysadmin: '#c0392b', stack: '#5aa9e6', windows: '#7a1fa2' };
// portrait: the bust alone, on a disc of its colour
export function portrait(id, px = 200, m = 'ok', bg = true, fl = 1) {
  const e = document.createElement('canvas'); e.width = e.height = px; const c = e.getContext('2d'), F = byId(id), s = px / 100; if (bg) { const g = c.createRadialGradient(px * .5, px * .35, 5, px * .5, px * .5, px * .75); g.addColorStop(0, shade(F.color, .45)); g.addColorStop(1, shade(F.color, -.55)); c.fillStyle = g; c.fillRect(0, 0, px, px); }
  c.translate(px * (.5 - fl * .06), px * 1.76); c.scale(s * 1.36 * fl, -s * 1.36); c.scale(1 / (F.size || 1), 1 / (F.size || 1)); c.translate(0, F.size ? 6 : 0); puppet(c, { c: F, i: 0, st: 'idle', t: 0 }, P(0, 41, .08, 30, 24, -28, 30, 15, 0, -16, 0, -.04), m, 0, fl); return e;
}

// ---- projectiles
export function drawShot(c, s, t) {
  const m = s.m, w = m.w, h = m.h, d = s.vx < 0 ? -1 : 1, k = m.kind; c.save(); c.translate(s.x, s.y); c.scale(1, -1);
  if (k !== 'pillar' && k !== 'brick') { const g = c.createRadialGradient(0, 0, 2, 0, 0, w * 1.5), col = { wave: '255,210,63', fork: '180,110,255', packet: '80,255,230', ticket: '255,90,80', code: '255,150,60', bsod: '60,150,255' }[k]; g.addColorStop(0, `rgba(${col},.75)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-w * 1.6, -w * 1.6, w * 3.2, w * 3.2); for (let i = 1; i < 4; i++) { c.globalAlpha = .28 / i; c.fillStyle = `rgb(${col})`; c.fillRect(-d * i * 11 - 5, -h * .32, 10, h * .64); } c.globalAlpha = 1; }
  if (k === 'wave') { c.scale(d, 1); const a = Math.min(1, (m.life - s.t) / 8); c.globalAlpha = a; for (let i = 2; i >= 0; i--) { path(c, [[-12 - i * 8, 26], [16 - i * 9, 10, 6 - i * 9, -20], [22 - i * 9, 4, 8 - i * 8, 26]]); fill(c, ['#fff', '#ffe27a', '#ffb02e'][i], 1.8); } c.scale(d, 1); word(c, '!', 0, 4, 17, '#e3202c', 1, 4); }
  else if (k === 'fork') { c.rotate(s.vy ? -Math.atan2(s.vy, Math.abs(s.vx)) * d : 0); c.scale(d, 1); for (const [q, col] of [[6, INK], [2.8, '#e9dcff']]) { c.strokeStyle = col; c.lineWidth = q; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(3, 0); c.moveTo(12, -6); c.lineTo(4, -6); c.quadraticCurveTo(0, 0, 4, 6); c.lineTo(12, 6); c.moveTo(3, 0); c.lineTo(12, 0); c.stroke(); } }
  else if (k === 'packet') { c.rotate(t * .16 * d); const col = ['#1fb6a6', '#ffd23f', '#ff8a3d'][s.m.robin || 0]; box(c, -10, -10, 20, 20, 3, col); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.moveTo(2, -4); c.lineTo(6, 0); c.lineTo(2, 4); c.stroke(); }
  else if (k === 'ticket') { c.rotate(sin(t * .3) * .25); box(c, -13, -10, 26, 20, 2, '#fffdf2'); c.fillStyle = '#e3202c'; c.fillRect(-12, -9, 24, 6); c.fillStyle = '#9aa1aa'; for (const y of [0, 4]) c.fillRect(-9, y, 18 - y * 2, 1.8); word(c, 'P1', 0, -5.6, 6.5, '#fff', 1); }
  else if (k === 'code') { box(c, -13, -9, 26, 18, 3, '#1c2430'); ['#ff8a3d', '#5bff9d', '#38c6ff'].forEach((q, i) => { c.fillStyle = q; c.fillRect(-9 + (i % 2) * 3, -5.4 + i * 4.4, 10 + (i * 5) % 7, 2); }); }
  else if (k === 'bsod') { box(c, -20, -21, 40, 34, 4, '#d8d2c0'); box(c, -16, -17, 32, 25, 2, '#1257d6', 1.6); word(c, ':(', 0, -5, 18, '#fff', 1); box(c, -9, 13, 18, 6, 2, '#b5ad97', 2); }
  else if (k === 'brick') { c.rotate(s.t * .06); box(c, -14, -9, 28, 18, 2, '#c9502e'); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-12, -7, 24, 3); }
  else if (k === 'pillar') { const a = Math.min(1, s.t / 5, (m.life - s.t) / 8); c.globalAlpha = Math.max(0, a); for (const [r, col] of [[1, '#ff4a1c'], [.7, '#ffb02e'], [.38, '#fff3b0']]) { const H = h * a * (.75 + r * .3); c.beginPath(); c.moveTo(-w * .55 * r, 3); for (let i = 0; i <= 6; i++) c.lineTo(-w * .6 * r * (1 - i / 7) + sin(t * .5 + i * 1.7) * 4 * r, -H * i / 6); for (let i = 6; i >= 0; i--) c.lineTo(w * .6 * r * (1 - i / 7) + sin(t * .5 + i * 1.7 + 2) * 4 * r, -H * i / 6); c.closePath(); c.fillStyle = col; c.fill(); } word(c, ['22', '80', '443'][s.id % 3], 0, -h * .45 * a, 13, '#fff', 1, 4); }
  c.restore();
}
