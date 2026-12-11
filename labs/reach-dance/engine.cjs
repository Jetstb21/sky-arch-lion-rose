// Reach Dance engine. Integers only: positions are hex lattice cells, headings are 0..5
// (60-degree clicks), reach distances are kept SQUARED in quarter units (irrationals quarantined).
//
// Geometry (unit = one dancer's diameter, so tangent neighbours are 1 apart, radius 1/2):
//   A's shoulder (arm root) sits on A's rim at its heading. A faces neighbour B (heading points at B).
//   Squared shoulder-to-shoulder distance depends only on B's heading relative to A's:
//     B faces A (turned 180)  -> 0      shoulders touch
//     B turned 120 either way -> 1/4
//     B turned  60 either way -> 3/4
//     B faces the same way    -> 1
//   Arm length l: A can grab B only if that squared distance <= l^2.
//   l = 1/2 (one radius, "reaches the neighbour's shoulder")  ->  l^2 = 1/4.
const DIRS = [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];   // axial, 60 degrees apart
const Q4 = [4,3,1,0,1,3];                                   // 4 * squared distance, by (hB - hA) mod 6
const REACH = {face: 0, shoulder: 1, long: 3, full: 4};     // l^2 in quarters

function makeFloor(n) {                       // hexagon of radius n: 3n^2 + 3n + 1 seats
  const seats = [];
  for (let r = -n; r <= n; r++) for (let q = -n; q <= n; q++) if (Math.abs(q + r) <= n) seats.push([q, r]);
  seats.sort((a, b) => a[1] - b[1] || a[0] - b[0]);          // lineal (reading) order
  const idx = new Map(seats.map((s, i) => [s[0] + ',' + s[1], i]));
  const nb = seats.map(([q, r]) => DIRS.map(([dq, dr]) => idx.get((q + dq) + ',' + (r + dr)) ?? -1));
  return {n, seats, nb};
}

function rng(seed) { let s = seed % 2147483647 || 1; return () => (s = s * 16807 % 2147483647); }

function init(floor, seed, benchSize = 9) {
  const R = rng(seed), N = floor.seats.length;
  const head = [], who = [], kind = [];
  for (let i = 0; i < N; i++) { head.push(R() % 6); who.push(i); kind.push('d'); }
  const bench = [];
  for (let j = 0; j < benchSize; j++) bench.push({id: N + j, head: R() % 6, kind: 's'});
  return {head, who, kind, partner: new Array(N).fill(-1), bench, click: 0, exits: 0};
}

// one click; returns counts for this click
function step(F, S, reach, spin = 1) {
  const N = F.seats.length, {head, partner} = S;
  // 1. GRAB (mandatory): free dancer A whose arm points at free neighbour B, within reach.
  const cand = [];
  for (let a = 0; a < N; a++) {
    if (partner[a] >= 0) continue;
    const b = F.nb[a][head[a]];
    if (b < 0 || partner[b] >= 0) continue;
    const q = Q4[((head[b] - head[a]) % 6 + 6) % 6];
    if (q <= reach) cand.push([q, Math.min(a, b), Math.max(a, b)]);
  }
  cand.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);   // closest first, then lineal order
  let grabs = 0;
  for (const [, a, b] of cand) if (partner[a] < 0 && partner[b] < 0) { partner[a] = b; partner[b] = a; grabs++; }
  // 2. COUPLES spin in place: swap seats, each turns 180 (they stay face to face).
  let couples = 0;
  for (let a = 0; a < N; a++) {
    const b = partner[a];
    if (b > a) {
      couples++;
      [S.who[a], S.who[b]] = [S.who[b], S.who[a]];
      [head[a], head[b]] = [(head[b] + 3) % 6, (head[a] + 3) % 6];
      [S.kind[a], S.kind[b]] = [S.kind[b], S.kind[a]];
    }
  }
  // 3. FREE dancers step toward the bad arm (the seat behind them). The floor is packed, so a step
  //    only happens if the seat behind clears this same click: a ring that rotates, or a line whose
  //    end leaves the canvas. Two dancers wanting one seat: the earlier in lineal order wins.
  const want = new Array(N).fill(-2);            // -2 not moving, -1 off canvas, else seat index
  for (let a = 0; a < N; a++) if (partner[a] < 0) want[a] = F.nb[a][(head[a] + 3) % 6];
  let moving = want.map(w => w !== -2);
  // The bench caps exits: each exit empties one seat (the tail of its line), and only a waiting
  // substitute can fill it. Exits are served in lineal order until the bench runs out.
  let capBlocked = 0;
  for (let changed = true; changed;) {
    changed = false;
    let tickets = S.bench.length;
    for (let a = 0; a < N; a++) if (moving[a] && want[a] === -1) {
      if (tickets > 0) tickets--; else { moving[a] = false; changed = true; capBlocked++; }
    }
    const claim = new Map();
    for (let a = 0; a < N; a++) if (moving[a] && want[a] >= 0) {
      const t = want[a];
      if (!moving[t]) { moving[a] = false; changed = true; continue; }       // target occupant stays
      if (claim.has(t)) { moving[a] = false; changed = true; } else claim.set(t, a);
    }
  }
  const nh = head.slice(), nw = S.who.slice(), nk = S.kind.slice(), filled = new Array(N).fill(false);
  let steps = 0, exits = 0, turns = 0;
  const leaving = [];
  for (let a = 0; a < N; a++) if (moving[a]) {
    steps++;
    if (want[a] === -1) { exits++; leaving.push({id: S.who[a], head: head[a], kind: S.kind[a]}); }
    else { nh[want[a]] = head[a]; nw[want[a]] = S.who[a]; nk[want[a]] = S.kind[a]; filled[want[a]] = true; }
  }
  // seats emptied this click (occupant left, nobody arrived) take the next substitute off the bench,
  // facing the way the line was moving; the dancers who left go to the back of the bench.
  let subs = 0;
  for (let a = 0; a < N; a++) if (moving[a] && !filled[a]) {
    const s = S.bench.shift(); subs++;
    nh[a] = head[a]; nw[a] = s.id; nk[a] = s.kind;
  }
  S.bench.push(...leaving);
  // 4. Blocked free dancers turn one click (60 degrees) - the ratchet.
  for (let a = 0; a < N; a++) if (partner[a] < 0 && !moving[a]) { nh[a] = (head[a] + spin + 6) % 6; turns++; }
  S.head = nh; S.who = nw; S.kind = nk; S.click++; S.exits += exits;
  return {grabs, couples, steps, exits, subs, turns, capBlocked};
}

function census(S) {          // exact balance: arm counts per direction, net arm vector in half-units
  const c = [0,0,0,0,0,0]; S.head.forEach(h => c[h]++);
  const X2 = 2*c[0] + c[1] - c[2] - 2*c[3] - c[4] + c[5];   // x-component times 2
  const Y = c[1] + c[2] - c[4] - c[5];                      // y-component in units of sqrt(3)/2
  return {c, X2, Y};
}
function key(S) { return S.head.join('') + '|' + S.partner.map(p => p < 0 ? '.' : 'c').join(''); }
if (typeof module !== 'undefined') module.exports = {makeFloor, init, step, census, key, REACH, Q4};
