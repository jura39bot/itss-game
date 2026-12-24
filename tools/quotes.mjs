// Prints {"sqn":{price,change,time}} for Swissquote (SIX: SQN) in CHF. Fails rather than print a doubtful value.
for (const h of ['query1', 'query2']) try {
  const r = await fetch(`https://${h}.finance.yahoo.com/v8/finance/chart/SQN.SW?range=1d&interval=1d`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) }), m = (await r.json()).chart.result[0].meta;
  if (m.currency !== 'CHF' || !(m.regularMarketPrice > 0)) throw new Error('unexpected data');
  console.log(JSON.stringify({ sqn: { price: m.regularMarketPrice, change: m.regularMarketChangePercent ?? null, time: m.regularMarketTime * 1000 } })); process.exit(0);
} catch (e) { console.error(h, e.message); }
process.exit(1);
