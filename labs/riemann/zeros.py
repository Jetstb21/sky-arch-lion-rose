"""Riemann Hypothesis lab: locate nontrivial zeta zeros on the critical line
up to height T with the Riemann-Siegel formula, then check the count against
the Riemann-von Mangoldt formula at Gram points (Turing-style check).
If every zero predicted by N(T) is accounted for by a sign change of Z(t),
then all zeros with 0 < Im(s) <= T lie on Re(s) = 1/2.
"""
import json, math, sys, time
import numpy as np
import mpmath as mp

PI = math.pi

def theta(t):
    t = np.asarray(t, dtype=np.float64)
    return (t/2*np.log(t/(2*PI)) - t/2 - PI/8 + 1/(48*t) + 7/(5760*t**3)
            - 31/(80640*t**5))

def Z(t):
    """Riemann-Siegel Z(t) with C0..C2 correction terms (vectorised)."""
    t = np.atleast_1d(np.asarray(t, dtype=np.float64))
    out = np.empty_like(t)
    a = np.sqrt(t/(2*PI)); N = np.floor(a).astype(np.int64)
    p = a - N; th = theta(t)
    # group by N so the main sum is a dense matrix op
    for n in np.unique(N):
        m = np.nonzero(N == n)[0]
        tt, pp, tht = t[m], p[m], th[m]
        k = np.arange(1, n+1, dtype=np.float64); lk = np.log(k); rk = 1/np.sqrt(k)
        s = np.empty(len(m)); B = max(1, 2_000_000 // n)
        for i in range(0, len(m), B):
            s[i:i+B] = np.cos(tht[i:i+B, None] - tt[i:i+B, None]*lk) @ rk
        z = 2*pp - 1
        C0 = np.cos(2*PI*(pp*pp - pp - 1/16)) / np.cos(2*PI*pp)
        # C1, C2 via standard Taylor approximations in z
        C1 = (-0.02682510262837534*z + 0.01378477342635185*z**3 + 0.03849125048223508*z**5
              + 0.00987106629906208*z**7 - 0.00331075976085840*z**9 - 0.00146478085779542*z**11
              - 0.00001320794062488*z**13 + 0.00005922748701847*z**15)
        C2 = (0.00518854283029316 + 0.00030946583880634*z**2 - 0.01133594107822937*z**4
              + 0.00022330457419581*z**6 + 0.00519663740886233*z**8 + 0.00034399144076209*z**10
              - 0.00059106484274705*z**12 - 0.00010229972547935*z**14 + 0.00002088839221699*z**16)
        u = (tt/(2*PI))**-0.25
        R = (-1)**(n-1) * u * (C0 + C1*u**2 + C2*u**4)
        out[m] = 2*s + R
    return out

def refine(lo, hi, it=7):
    """Illinois regula falsi on brackets [lo, hi] with a sign change of Z."""
    flo, fhi = Z(lo), Z(hi); side = np.zeros(len(lo))
    for _ in range(it):
        x = (lo*fhi - hi*flo) / (fhi - flo); fx = Z(x)
        L = np.sign(fx) == np.sign(flo)
        lo = np.where(L, x, lo); flo = np.where(L, fx, flo)
        hi = np.where(L, hi, x); fhi = np.where(L, fhi, fx)
        flo = np.where(~L & (side == -1), flo/2, flo); fhi = np.where(L & (side == 1), fhi/2, fhi)
        side = np.where(L, 1, -1)
    return (lo*fhi - hi*flo) / (fhi - flo)

def gram(n):
    """Gram point g_n: theta(g_n) = n*pi (Newton)."""
    n = np.asarray(n, dtype=np.float64)
    g = 2*PI*np.exp(1 + lambdertw((8*n+1)/(8*math.e)))
    for _ in range(6):
        g = g - (theta(g) - n*PI) / (0.5*np.log(g/(2*PI)))
    return g

def lambdertw(x):
    w = np.log1p(x)
    for _ in range(30):
        ew = np.exp(w); w = w - (w*ew - x)/(ew*(w+1))
    return w

def scan(seg):
    """Find every sign change of Z on [a, b) (grid + Lehmer-pair rescue)."""
    a, T = seg
    zeros = []
    stats = {"rescued": 0, "candidates": 0}
    t0 = time.time()
    while a < T:
        b = min(T, a + max(500.0, a*0.05))
        spacing = 2*PI/math.log(b/(2*PI))   # mean zero spacing at the TOP of the chunk
        h = spacing/12
        ts = np.append(np.arange(a, b - h/4, h), b)   # grid always ends exactly at b
        zs = Z(ts)
        idx = np.nonzero(np.sign(zs[:-1]) * np.sign(zs[1:]) < 0)[0]
        lo, hi, flo = ts[idx], ts[idx+1], zs[idx]
        # Lehmer-pair rescue: a local max below 0 (or min above 0) means Z turned back
        # toward the axis; two zeros may hide between samples. Resample 400x finer there.
        c = zs[1:-1]
        wrong = ((c > zs[:-2]) & (c > zs[2:]) & (c < 0)) | ((c < zs[:-2]) & (c < zs[2:]) & (c > 0))
        cand = np.nonzero(wrong)[0] + 1
        rescued = 0
        for i in cand:
            ft = np.linspace(ts[i-1], ts[i+1], 801); fz = Z(ft)
            j = np.nonzero(np.sign(fz[:-1]) * np.sign(fz[1:]) < 0)[0]
            if len(j):
                lo = np.concatenate([lo, ft[j]]); hi = np.concatenate([hi, ft[j+1]]); flo = np.concatenate([flo, fz[j]])
                rescued += len(j)
        stats["rescued"] += rescued; stats["candidates"] += len(cand)
        zeros.extend(refine(lo, hi).tolist())
        a = b
    return zeros, stats

def main(T):
    t0 = time.time()
    start = 30.0   # below this, use mpmath's exact Z
    # 1. low zeros with mpmath (exact), above with Riemann-Siegel on a fine grid
    low = [float(mp.zetazero(k).imag) for k in range(1, 11)]  # zeros < 50
    low = [z for z in low if z < start]
    from multiprocessing import Pool
    edges = [start] + [start + (T-start)*((i/48)**(2/3)) for i in range(1, 49)]  # ~equal work per segment
    zeros = []; stats = {"rescued": 0, "candidates": 0}
    with Pool(4) as pool:
        for zs_, st in pool.imap_unordered(scan, list(zip(edges[:-1], edges[1:]))):
            zeros += zs_; stats["rescued"] += st["rescued"]; stats["candidates"] += st["candidates"]
            print(f"  segments done, zeros so far {len(zeros):8d}  {time.time()-t0:6.1f}s", file=sys.stderr)
    zeros = np.array(low + zeros)
    zeros.sort()
    # polish zeros below t=400 to full precision with mpmath's exact Z(t)
    for i in np.nonzero(zeros < 400)[0]:
        zeros[i] = float(mp.findroot(mp.siegelz, zeros[i]))

    # 2. Turing-style accounting at Gram points: N(g_n) should be n+1 (S≈0 on average)
    nmax = int(theta(np.array([T]))[0] / PI) - 1
    ns = np.arange(0, nmax + 1)
    gs = gram(ns)
    counted = np.searchsorted(zeros, gs)        # zeros found below each Gram point
    S = counted - (ns + 1)                      # = S(g_n) if every zero is on the line
    # Turing's bound: mean of S over a window must be ~0 and |S| small. A missing pair
    # of zeros (off the line) would show as a persistent -2 shift.
    win = 200
    tail = S[-win:]
    # 3. sanity: compare first 100 zeros against mpmath
    ref = [float(mp.zetazero(k).imag) for k in range(1, 101)]
    maxerr = float(np.max(np.abs(zeros[:100] - np.array(ref))))
    # Gram's law: Z changes sign exactly once in each Gram interval
    per_int = np.diff(counted)
    gram_good = float(np.mean(per_int == 1))
    # spacings (unfolded) for GUE test
    unf = theta(zeros)/PI          # unfolded so mean spacing is 1
    sp = np.diff(unf)
    hist, edges = np.histogram(sp, bins=60, range=(0, 3), density=True)
    # closest pairs (Lehmer phenomenon)
    order = np.argsort(sp)[:8]
    lehmer = [{"k": int(i+1), "t1": float(zeros[i]), "t2": float(zeros[i+1]), "gap": float(sp[i])} for i in order]
    # Z(t) sample curve near first zeros & a high window
    def curve(a, b, n=900):
        ts = np.linspace(a, b, n)
        zs = [float(mp.siegelz(x)) for x in ts] if b < 60 else Z(ts).tolist()
        return [[round(float(x), 4), round(float(y), 5)] for x, y in zip(ts, zs)]
    S_vals, S_counts = np.unique(S, return_counts=True)
    res = {
        "T": T, "nzeros": int(len(zeros)),
        "N_formula": float(theta(np.array([T]))[0]/PI + 1),
        "gram_points": int(len(ns)),
        "S_hist": {int(v): int(c) for v, c in zip(S_vals, S_counts)},
        "S_tail_mean": float(tail.mean()), "S_tail_sum": int(tail.sum()),
        "S_all_mean": float(S.mean()),
        "maxerr_first100": maxerr,
        "gram_law_rate": gram_good,
        "spacing_hist": [round(float(x), 5) for x in hist], "spacing_edges": [0, 3, 60],
        "lehmer": lehmer,
        "first_zeros": [round(float(z), 9) for z in zeros[:400]],
        "curve_low": curve(0.5, 55),
        "curve_high": curve(T-12, T),
        "N_curve": [[round(float(x), 2), int(c)] for x, c in zip(gs[::max(1, len(gs)//600)], counted[::max(1, len(gs)//600)])],
        "rescue": stats,
        "seconds": round(time.time()-t0, 1),
    }
    np.save("/tmp/claude-0/s/325788130525/scratchpad/zeros.npy", zeros)
    return res

if __name__ == "__main__":
    T = float(sys.argv[1]) if len(sys.argv) > 1 else 1000
    out = sys.argv[2] if len(sys.argv) > 2 else "zeros.json"
    res = main(T)
    json.dump(res, open(out, "w"))
    print({k: v for k, v in res.items() if k in ("T","nzeros","N_formula","S_hist","S_tail_mean","maxerr_first100","gram_law_rate","seconds")})
