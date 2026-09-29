import { MAX_SCALE, MIN_SCALE, type FractalView } from "@/lib/fractal/presets";

/** The factor that runs parallel. */
export const TABLE_FACTOR = 2;
/** The parallel run, in table units, at the first multiple. */
export const TABLE_RUN = 7;

/**
 * One table unit on the complex plane.
 * The first hypotenuse then spans about the home view.
 */
export const TABLE_UNIT = 0.14;

/** Right angle. Parallel goes +real. The drop goes screen-down, −imag. */
export const TABLE_ORIGIN = { x: -1.24, y: 0.98 };

export type Pt = { x: number; y: number };

export type TableTriangle = {
  n: number;
  factor: number;
  run: number;
  product: number;
  /** Table-unit length of the hypotenuse: 7n√5. */
  hypUnits: number;
  origin: Pt;
  parallel: Pt;
  drop: Pt;
  hyp: number;
};

export function formatCount(n: number): string {
  if (Number.isInteger(n)) return String(n);
  const rounded = Math.round(n * 1000) / 1000;
  return String(rounded);
}

export function triangle(n: number): TableTriangle {
  const factor = TABLE_FACTOR;
  const run = TABLE_RUN * n;
  const product = factor * run;
  const origin = TABLE_ORIGIN;
  const parallel = { x: origin.x + run * TABLE_UNIT, y: origin.y };
  const drop = { x: parallel.x, y: parallel.y - product * TABLE_UNIT };
  const hyp = Math.hypot(drop.x - origin.x, drop.y - origin.y);
  return {
    n,
    factor,
    run,
    product,
    hypUnits: TABLE_RUN * n * Math.sqrt(5),
    origin,
    parallel,
    drop,
    hyp,
  };
}

/** The canvas is the hypotenuse: center on the diagonal, scale so it spans the short side. */
export function frameTriangle(n: number, iterations: number): FractalView {
  const tri = triangle(n);
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, tri.hyp / 2));
  return {
    cx: (tri.origin.x + tri.drop.x) / 2,
    cy: (tri.origin.y + tri.drop.y) / 2,
    scale,
    iterations,
  };
}

export function tableEquation(n: number): string {
  const tri = triangle(n);
  const times = `${formatCount(tri.factor)} × ${formatCount(tri.run)} = ${formatCount(tri.product)}`;
  const byRun = `${formatCount(tri.product)} ÷ ${formatCount(tri.run)} = ${formatCount(tri.factor)}`;
  if (n >= 1) return `${times} · ${byRun}`;
  return `${formatCount(tri.product * tri.factor)} ÷ ${formatCount(tri.factor)} = ${formatCount(tri.product)} · ${byRun}`;
}

export function hypotenuseLabel(n: number): string {
  return `${formatCount(TABLE_RUN * n)}√5`;
}

/** × steps seven, seven doubled, seven tripled. ÷ walks back by one, then halves. */
export function stepIndex(n: number, dir: 1 | -1): number {
  if (dir > 0) {
    if (n < 1) return Math.min(1, n * TABLE_FACTOR);
    return Math.min(6, n + 1);
  }
  if (n > 1) return n - 1;
  return Math.max(1 / 16, n / TABLE_FACTOR);
}

/** Nested diagonals: whole multiples on the way up, or each halving on the way down. */
export function stackIndices(n: number): number[] {
  if (n >= 1) {
    const indices: number[] = [];
    for (let k = 1; k <= Math.floor(n + 1e-6); k++) indices.push(k);
    return indices;
  }
  const indices = [1];
  let k = 1 / TABLE_FACTOR;
  while (k > n + 1e-6) {
    indices.push(k);
    k /= TABLE_FACTOR;
  }
  indices.push(n);
  return indices;
}
