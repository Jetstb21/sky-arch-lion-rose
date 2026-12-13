const E = require('./engine.cjs');
const out = {};
for (const n of [4, 5]) for (const [rname, reach] of Object.entries(E.REACH)) for (const spin of [1]) {
  const F = E.makeFloor(n), N = F.seats.length, rows = [];
  for (let seed = 1; seed <= 300; seed++) {
    const S = E.init(F, seed); const c0 = E.census(S); const seen = new Map(); let firstGrabClicks = 0, t = 0, period = null, transient = null;
    let ex = []; let r;
    for (t = 0; t < 2000; t++) {
      const k = E.key(S); if (seen.has(k)) { transient = seen.get(k); period = t - transient; break; } seen.set(k, t);
      r = E.step(F, S, reach, spin); ex.push(r.exits);
    }
    const c1 = E.census(S), cpl = S.partner.filter(p => p >= 0).length;
    const tail = period ? ex.slice(-period) : ex.slice(-50);
    rows.push({seed, transient, period, inCouples: cpl, free: N - cpl, exitsPerCycle: tail.reduce((a, b) => a + b, 0), imb0: c0.X2 ** 2 + 3 * c0.Y ** 2, imb1: c1.X2 ** 2 + 3 * c1.Y ** 2});
  }
  const avg = f => rows.reduce((a, r) => a + f(r), 0) / rows.length;
  const dist = f => { const m = {}; rows.forEach(r => { const v = f(r); m[v] = (m[v] || 0) + 1; }); return m; };
  out[`n${n} ${rname}`] = {N, settled: rows.filter(r => r.period).length,
    avgClicksToSettle: +avg(r => r.transient ?? 2000).toFixed(2), periods: dist(r => r.period),
    avgCoupledPct: +(100 * avg(r => r.inCouples) / N).toFixed(2), freeAtEnd: dist(r => r.free),
    exitsInSteadyCycle: dist(r => r.exitsPerCycle),
    avgImbalance4Start: +avg(r => r.imb0).toFixed(1), avgImbalance4End: +avg(r => r.imb1).toFixed(1)};
}
console.log(JSON.stringify(out, null, 1));
require('fs').writeFileSync('probe_results.json', JSON.stringify(out, null, 1));
