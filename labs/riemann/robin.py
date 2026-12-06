"""Robin's criterion (1984): RH is true  <=>  sigma(n) < e^gamma * n * ln ln n  for every n > 5040.
Part A: exhaustive check of every n in (5040, N] with a divisor-sum sieve.
Part B: the only possible counterexamples are near colossally abundant (CA) numbers,
so walk the CA chain out to astronomically large n, using logs to stay exact enough.
"""
import heapq, json, math, sys, time
import numpy as np

EG = math.exp(0.5772156649015329)

def sieve_sigma(N):
    s = np.zeros(N+1, dtype=np.int64)
    for d in range(1, N+1):
        s[d::d] += d
    return s

def part_a(N):
    t0 = time.time()
    s = sieve_sigma(N)
    n = np.arange(N+1, dtype=np.float64)
    m = np.arange(5041, N+1)
    r = s[m] / (n[m]*np.log(np.log(n[m])))
    i = int(np.argmax(r))
    worst_small = []
    n0 = np.arange(3, 5041)
    r0 = s[n0]/(n[n0]*np.log(np.log(n0)))
    bad = n0[r0 >= EG]
    return {"N": N, "max_ratio": float(r[i]), "argmax": int(m[i]), "violations": int((r >= EG).sum()),
            "small_exceptions": bad.tolist(), "seconds": round(time.time()-t0, 1)}

def primes_upto(n):
    s = np.ones(n+1, bool); s[:2] = False
    for i in range(2, int(n**.5)+1):
        if s[i]: s[i*i::i] = False
    return np.nonzero(s)[0].tolist()

def part_b(steps):
    """Walk the colossally abundant chain: each step multiplies n by the prime p whose
    exponent is next to rise (largest critical epsilon). Track log n and log sigma(n)."""
    t0 = time.time()
    P = primes_upto(80_000_000)
    def eps(p, a):   # critical epsilon at which the exponent of p rises from a to a+1
        return math.log((p**(a+2) - 1) / (p**(a+1) - 1)) / math.log(p) - 1
    heap = [(-eps(2, 0), 2, 0)]; nxt = 1   # invariant: smallest unused prime is in the heap
    logN = D = 0.0; out = []; minmargin = 1.0; viol = 0; first = None
    rec = max(1, steps // 1500)
    for k in range(1, steps + 1):
        _, p, a = heapq.heappop(heap)
        if a == 0:
            if nxt >= len(P): break
            q = P[nxt]; nxt += 1; heapq.heappush(heap, (-eps(q, 0), q, 0))
        logN += math.log(p)
        D += math.log1p((p - 1) / (p**(a+2) - p))   # = log sigma(pn)/(pn) - log sigma(n)/n, summed exactly
        heapq.heappush(heap, (-eps(p, a+1), p, a+1))
        if logN > math.log(5040) + 1e-9:
            ratio = math.exp(D) / math.log(logN)
            if first is None: first = k
            margin = 1 - ratio / EG
            minmargin = min(minmargin, margin)
            if ratio >= EG: viol += 1
            if k % rec == 0 or k - first < 40:
                out.append([round(logN / math.log(10), 4), round(ratio, 7)])
    return {"steps": k, "log10_n": logN / math.log(10), "violations": viol,
            "min_margin_pct": minmargin * 100, "last_margin_pct": margin * 100,
            "curve": out, "e_gamma": EG, "largest_prime": P[nxt-1],
            "seconds": round(time.time() - t0, 1)}

if __name__ == "__main__":
    A = part_a(int(sys.argv[1]) if len(sys.argv) > 1 else 10_000_000)
    print("A", {k: v for k, v in A.items()}, file=sys.stderr)
    B = part_b(int(sys.argv[2]) if len(sys.argv) > 2 else 3_000_000)
    print("B", {k: v for k, v in B.items() if k != "curve"}, file=sys.stderr)
    json.dump({"A": A, "B": B}, open(sys.argv[3] if len(sys.argv) > 3 else "robin.json", "w"))
