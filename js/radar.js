import { AXES } from './roster.js';
import { t } from './i18n.js';
// Spider chart of one player: a single series on a 0-10 scale, with the value printed beside each axis.
export function radar(p, size = 260, axes = AXES) {
  const w = size * 1.5, h = size * 1.16, cx = w / 2, cy = h / 2, r = size * .36, f = Math.max(12, size * .058);
  const at = (i, k) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]; }, pts = k => axes.map((_, i) => at(i, k).map(v => v.toFixed(1)).join()).join(' ');
  const val = axes.map((a, i) => at(i, p.stats[a] / 10));
  return `<svg class="radar" viewBox="0 0 ${w} ${h}" role="img" aria-label="${p.name}: ${axes.map(a => `${t(a)} ${p.stats[a]}/10`).join(', ')}">
  ${[.25, .5, .75, 1].map(k => `<polygon class="grid" points="${pts(k)}"/>`).join('')}${axes.map((_, i) => { const q = at(i, 1); return `<line class="grid" x1="${cx}" y1="${cy}" x2="${q[0]}" y2="${q[1]}"/>`; }).join('')}
  <polygon class="area" points="${val.map(v => v.map(n => n.toFixed(1)).join()).join(' ')}"/>
  ${axes.map((a, i) => { const [x, y] = val[i], [lx, ly] = at(i, 1.17), an = Math.abs(lx - cx) < 2 ? 'middle' : lx > cx ? 'start' : 'end', dy = i === 0 ? -f * .55 : i === 3 ? f * .75 : -f * .1;
    return `<g class="pt" tabindex="-1"><title>${t(a)}: ${p.stats[a]}/10</title><circle class="hit" cx="${x}" cy="${y}" r="14"/><circle class="dot" cx="${x}" cy="${y}" r="4.5"/></g><text x="${lx}" y="${ly + dy}" text-anchor="${an}" font-size="${f}"><tspan>${t(a)}</tspan><tspan class="v" ${i === 0 || i === 3 ? 'dx="5"' : `x="${lx}" dy="${f * 1.15}"`}>${p.stats[a]}</tspan></text>`; }).join('')}</svg>`;
}
