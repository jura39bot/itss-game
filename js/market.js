// Live prices: Bitcoin straight from Coinbase, Swissquote from the file our GitHub workflow refreshes.
import { t, lang } from './i18n.js';
const SQN = 'https://raw.githubusercontent.com/jura39bot/itss-game/data/quotes.json', BTC = 'https://api.exchange.coinbase.com/products/BTC-USD/stats';
const Q = { sqn: null, btc: null }; let last = 0, busy = false;
const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
export async function refresh(draw) {
  if (busy || Date.now() - last < 45000) return; busy = true;
  const [s, b] = await Promise.allSettled([get(SQN), get(BTC)]);
  if (s.status === 'fulfilled' && s.value.sqn?.price > 0) Q.sqn = s.value.sqn;
  if (b.status === 'fulfilled' && +b.value.last > 0) Q.btc = { price: +b.value.last, change: (+b.value.last / +b.value.open - 1) * 100, time: Date.now() };
  last = Date.now(); busy = false; draw();
}
export function render(el) {
  const loc = lang === 'fr' ? 'fr-CH' : 'en-CH', row = (name, cur, q, dec) => {
    const d = document.createElement('div'), n = document.createElement('b'), v = document.createElement('strong'), s = document.createElement('small'); n.textContent = name;
    if (!q) { v.textContent = last ? t('noquote') : '...'; d.append(n, v); return d; }
    v.textContent = `${q.price.toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec })} ${cur}`;
    const up = q.change >= 0; if (q.change != null) { const c = document.createElement('em'); c.className = up ? 'up' : 'down'; c.textContent = `${up ? '▲ +' : '▼ '}${q.change.toFixed(2)} %`; s.append(c, ' '); }
    s.append(new Date(q.time).toLocaleString(loc, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })); d.append(n, v, s); return d;
  };
  el.replaceChildren(row('Swissquote (SQN)', 'CHF', Q.sqn, 2), row('Bitcoin (BTC)', 'USD', Q.btc, 0)); const f = document.createElement('p'); f.textContent = t('quoteNote'); el.append(f);
}
