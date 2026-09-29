import { monthNameAt } from "./calendar";

const SHELTER = new Set([2, 3, 5]);

export const PRIME_STATIONS = [2, 3, 5, 7, 11, 13, 17, 19, 23] as const;

export function catalan(n: number): number {
  let c = 1;
  for (let k = 0; k < n; k++) c = (c * (4 * k + 2)) / (k + 2);
  return c;
}

export function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  const kk = Math.min(k, n - k);
  for (let i = 1; i <= kk; i++) r = (r * (n - kk + i)) / i;
  return r;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function primeFactors(n: number): number[] {
  if (n <= 1) return [];
  const primes: number[] = [];
  let x = n;
  for (let p = 2; p * p <= x; p++) {
    if (x % p !== 0) continue;
    primes.push(p);
    while (x % p === 0) x = Math.floor(x / p);
  }
  if (x > 1) primes.push(x);
  return primes;
}

export function factorString(n: number): string {
  if (n <= 1) return "1";
  const parts: string[] = [];
  let x = n;
  for (let p = 2; p * p <= x; p++) {
    let e = 0;
    while (x % p === 0) {
      x = Math.floor(x / p);
      e += 1;
    }
    if (e === 1) parts.push(String(p));
    else if (e > 1) parts.push(`${p}^${e}`);
  }
  if (x > 1) parts.push(String(x));
  return parts.join("·");
}

export function shelter(n: number): boolean {
  if (n <= 1) return true;
  let x = n;
  for (const p of SHELTER) {
    while (x % p === 0) x = Math.floor(x / p);
  }
  return x === 1;
}

export type CatalanKey = {
  n: number;
  value: number;
  factors: string;
  primes: number[];
  shelter: boolean;
  oddBridge: boolean;
  month: number | null;
  monthName: string | null;
  end: boolean;
};

export function catalanKey(n: number): CatalanKey {
  const value = catalan(n);
  const month = n >= 1 && n <= 12 ? n : null;
  return {
    n,
    value,
    factors: factorString(value),
    primes: primeFactors(value),
    shelter: shelter(value),
    oddBridge: ((n + 1) & n) === 0,
    month,
    monthName: month ? monthNameAt(month) : null,
    end: n === 12,
  };
}

export const YEAR_KEYS: CatalanKey[] = Array.from({ length: 13 }, (_, n) => catalanKey(n));

/** First month whose key is divisible by this station. */
export function stationEntry(prime: number): CatalanKey | null {
  return YEAR_KEYS.find((key) => key.n >= 1 && key.primes.includes(prime)) ?? null;
}

/** On the 25-ring, the shadow of a station. Only 2 and 23 shadow each other. */
export function stationShadow(prime: number): number {
  return (25 - prime) % 25;
}

export function shadowPair(): { low: number; high: number } | null {
  for (const prime of PRIME_STATIONS) {
    const shadow = stationShadow(prime);
    if (shadow > prime && (PRIME_STATIONS as readonly number[]).includes(shadow)) {
      return { low: prime, high: shadow };
    }
  }
  return null;
}

export function septemberLine(): string {
  const sep = catalanKey(12);
  const last = stationEntry(23);
  const entered = last?.monthName === "September";
  return entered
    ? `September is the end. C_12 = ${sep.factors}. Station 23 enters here. The year holds all nine.`
    : `September is the end. C_12 = ${sep.factors}.`;
}

/** The 2×7 table and the Catalan keys share a number at 14 and at 42. */
export function tableIndexForKey(value: number): number | null {
  if (value % 14 !== 0) return null;
  const n = value / 14;
  if (n < 1 || n > 6 || !Number.isInteger(n)) return null;
  return n;
}

export function margin(n: number): { holds: boolean; key: number } {
  const left = binom(2 * n, n);
  const right = binom(2 * n, n + 1);
  const key = catalan(n);
  return { holds: left - right === key && gcd(left, right) === key, key };
}

export const KEYS_VERDICT =
  "12 pass · 1 fail. The 3-family is not disjoint: C₇ = 429 is odd and divisible by 3.";

export const SPINE_ZONES = [
  { id: "C", count: 7 },
  { id: "T", count: 12 },
  { id: "L", count: 5 },
  { id: "S", count: 5 },
  { id: "Co", count: 4 },
] as const;

export function spineSteps(): { step: number; zone: string; residue: number; station: boolean }[] {
  const stations = new Set<number>(PRIME_STATIONS);
  const steps: { step: number; zone: string; residue: number; station: boolean }[] = [];
  let step = 0;
  for (const zone of SPINE_ZONES) {
    for (let i = 0; i < zone.count; i++) {
      step += 1;
      const residue = step % 25;
      steps.push({ step, zone: zone.id, residue, station: stations.has(residue) });
    }
  }
  return steps;
}
