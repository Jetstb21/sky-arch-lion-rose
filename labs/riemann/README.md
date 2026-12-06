# Riemann Hypothesis lab

Numerical checks of the Riemann Hypothesis. This reproduces known results; it is not a proof.

- `zeros.py T out.json`: finds every zero of zeta with 0 < Im(s) <= T as a sign change of Hardy's Z(t), using Riemann–Siegel with three correction terms. A Lehmer-pair rescue pass re-samples suspicious stretches. Counts are checked against the Riemann–von Mangoldt formula at every Gram point, in the style of Turing's method.
- `robin.py N steps out.json`: checks Robin's inequality σ(n) < e^γ n log log n exhaustively for 5040 < n ≤ N, then along the colossally abundant chain.
- `index.html`: the lab page, built from `page.template.html` plus the results.

Results (`results/`): 1,747,146 zeros up to T = 10^6, all on the critical line, with S(g_n) ∈ {−1, 0, +1} at every Gram point and 227 Lehmer pairs. Robin holds for every n ≤ 2·10^7 and on colossally abundant n out to about 34.7 million digits.

Caveat: double-precision arithmetic with no interval bounds. The rigorous record is 3·10^12 (Platt & Trudgian, 2021).

```bash
pip install mpmath numpy
python3 zeros.py 1000000 zeros.json
python3 robin.py 20000000 10000000 robin.json
```
