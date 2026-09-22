/** C_0 = 1, C_{n+1} = C_n · 2(2n+1)/(n+2) */
export function catalan(n: number): number {
  let c = 1;
  for (let k = 0; k < n; k++) {
    c = (c * 2 * (2 * k + 1)) / (k + 2);
  }
  return Math.round(c);
}

export const CATALAN_SEQ = Array.from({ length: 12 }, (_, n) => catalan(n));

function polySqr(a: number[]): number[] {
  const out = Array.from({ length: 2 * (a.length - 1) + 1 }, () => 0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a.length; j++) {
      const idx = i + j;
      const cur = out[idx] ?? 0;
      out[idx] = cur + (a[i] ?? 0) * (a[j] ?? 0);
    }
  }
  return out;
}

function polyAddC(a: number[]): number[] {
  const out = a.slice();
  if (out.length < 2) out.length = 2;
  for (let i = 0; i < out.length; i++) out[i] = out[i] ?? 0;
  out[1] = (out[1] ?? 0) + 1;
  return out;
}

/** z_0 = 0, z_{n+1} = z_n² + c. coeffs[k] is the coefficient of c^k. */
export function mandelbrotPoly(n: number): number[] {
  let z = [0];
  for (let i = 0; i < n; i++) z = polyAddC(polySqr(z));
  return z;
}

/** True iff coeff(c^k) of z_n equals C_{k-1} for every 1 ≤ k ≤ n. */
export function catalanPrefixMatches(n: number): boolean {
  const poly = mandelbrotPoly(n);
  for (let k = 1; k <= n; k++) {
    if (poly[k] !== catalan(k - 1)) return false;
  }
  return true;
}

export function formatPolyPrefix(n: number): { catalan: string; extra: string } {
  const poly = mandelbrotPoly(n);
  const terms: string[] = [];
  for (let k = 1; k <= n; k++) {
    const coeff = poly[k] ?? 0;
    const power = k === 1 ? "c" : `c^${k}`;
    terms.push(coeff === 1 ? power : `${coeff} ${power}`);
  }
  const extraStart = n + 1;
  const extraTerms: string[] = [];
  for (let k = extraStart; k < poly.length && extraTerms.length < 2; k++) {
    const coeff = poly[k] ?? 0;
    if (coeff === 0) continue;
    extraTerms.push(coeff === 1 ? `c^${k}` : `${coeff} c^${k}`);
  }
  const hasMore = poly.length - 1 > n;
  return {
    catalan: terms.join(" + "),
    extra: hasMore
      ? extraTerms.length
        ? `${extraTerms.join(" + ")} + …`
        : "…"
      : "",
  };
}

export type Complex = { re: number; im: number };

function csqrt(re: number, im: number): Complex {
  const r = Math.hypot(re, im);
  const sr = Math.sqrt(Math.max(0, (r + re) / 2));
  const si = Math.sign(im === 0 ? 1 : im) * Math.sqrt(Math.max(0, (r - re) / 2));
  // Principal sqrt: real part ≥ 0
  if (sr === 0 && si < 0) return { re: 0, im: -si };
  return { re: sr, im: si };
}

/**
 * Attracting-at-0 branch of the fixed point of z² + c:
 * (1 − √(1−4c)) / 2 = Σ C_{n-1} c^n
 */
export function catalanGeneratingFunction(c: Complex): Complex {
  const disc = csqrt(1 - 4 * c.re, -4 * c.im);
  return { re: (1 - disc.re) / 2, im: -disc.im / 2 };
}

export function iterateOrbit(
  c: Complex,
  steps: number,
): { mag: number[]; escapedAt: number | null } {
  let x = 0;
  let y = 0;
  const mag: number[] = [];
  for (let i = 0; i < steps; i++) {
    const nx = x * x - y * y + c.re;
    const ny = 2 * x * y + c.im;
    x = nx;
    y = ny;
    const m = Math.hypot(x, y);
    mag.push(m);
    if (m > 16) return { mag, escapedAt: i + 1 };
  }
  return { mag, escapedAt: null };
}

export function formatComplex(z: Complex, digits = 4): string {
  const a = z.re.toFixed(digits);
  const b = Math.abs(z.im).toFixed(digits);
  if (Math.abs(z.im) < 10 ** -digits) return a;
  const sign = z.im < 0 ? "−" : "+";
  return `${a} ${sign} ${b} i`;
}
