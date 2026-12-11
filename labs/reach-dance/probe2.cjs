const E = require('./engine.cjs');
for (const n of [4,5]) for (const [rn, reach] of Object.entries(E.REACH)) {
  const F = E.makeFloor(n); let sat = 0, tot = 0, blocked = 0, constFlow = 0, cyc6 = 0, zeroExit = 0;
  const perClick = {};
  for (let seed = 1; seed <= 300; seed++) {
    const S = E.init(F, seed); const seen = new Map(); const hist = [];
    for (let t = 0; t < 2000; t++) { const k = E.key(S); if (seen.has(k)) { const p = t - seen.get(k); const tail = hist.slice(-p);
        tail.forEach(r => { tot++; if (r.exits === 9) sat++; if (r.capBlocked) blocked++; perClick[r.exits] = (perClick[r.exits] || 0) + 1; });
        if (p === 6) { cyc6++; if (new Set(tail.map(r => r.exits)).size === 1) constFlow++; }
        if (tail.every(r => r.exits === 0)) zeroExit++; break; }
      seen.set(k, t); hist.push(E.step(F, S, reach)); }
  }
  console.log(`n${n} ${rn.padEnd(8)} steady clicks with bench full (9 out): ${(100*sat/tot).toFixed(1)}%  clicks where cap blocked someone: ${(100*blocked/tot).toFixed(1)}%  period-6 runs with same exits every click: ${constFlow}/${cyc6}  runs with no exits: ${zeroExit}  exits/click histogram: ${JSON.stringify(perClick)}`);
}
