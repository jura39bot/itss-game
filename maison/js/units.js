// Lengths are stored in metres and shown in the unit picked in the preferences.
import { lang, store } from '../../js/i18n.js';
export const L = (f, e) => lang === 'fr' ? f : e;
export const pref = Object.assign({ u: 'cm', mag: true, grid: true, rule: true, wt: .075, wh: 2.5, all: false, icons: 'top' }, (() => { try { return JSON.parse(store.get('itss-home-pref')) || {}; } catch { return {}; } })());
export const keepPref = () => store.set('itss-home-pref', JSON.stringify(pref));
const K = { cm: [100, 1], m: [1, 3], in: [39.3701, 2] }, sep = s => lang === 'fr' ? s.replace('.', ',') : s;
export const num = v => { const [k, d] = K[pref.u] || K.cm; return sep(String(+(v * k).toFixed(d))); }, len = v => num(v) + (pref.u === 'in' ? '″' : ' ' + pref.u), unit = () => pref.u === 'in' ? '″' : pref.u;
export const parse = s => { const v = parseFloat(String(s).replace(',', '.').replace(/\s/g, '')); return Number.isFinite(v) ? v : null; }, metres = s => { const v = parse(s); return v === null ? null : v / (K[pref.u] || K.cm)[0]; };
export const plain = (v, d = 1) => sep(String(+v.toFixed(d)));
