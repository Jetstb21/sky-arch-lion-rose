export type FractalView = {
  cx: number;
  cy: number;
  scale: number;
  iterations: number;
};

export type FractalPreset = FractalView & {
  id: string;
  name: string;
  detail: string;
};

/** Half the shorter viewport side, in the complex plane. */
export const HOME_VIEW: FractalView = {
  cx: -0.75,
  cy: 0,
  scale: 1.25,
  iterations: 220,
};

export const MIN_SCALE = 1e-12;
export const MAX_SCALE = 2.6;
export const MIN_ITERATIONS = 64;
export const MAX_ITERATIONS = 2048;
export const ZOOM_CLICK = 2.4;

export const PRESETS: FractalPreset[] = [
  {
    id: "home",
    name: "The Set",
    detail: "Cardioid and bulbs",
    ...HOME_VIEW,
  },
  {
    id: "seahorse",
    name: "Seahorse Valley",
    detail: "Spiral filaments",
    cx: -0.743643887037151,
    cy: 0.13182590420533,
    scale: 0.00165,
    iterations: 520,
  },
  {
    id: "elephant",
    name: "Elephant Valley",
    detail: "Trunks along the cusp",
    cx: 0.282,
    cy: -0.0078,
    scale: 0.0095,
    iterations: 380,
  },
  {
    id: "triple",
    name: "Triple Spiral",
    detail: "Three-armed valley",
    cx: -0.088,
    cy: 0.654,
    scale: 0.014,
    iterations: 420,
  },
  {
    id: "scepter",
    name: "Scepter Valley",
    detail: "Western antenna",
    cx: -1.36,
    cy: 0.005,
    scale: 0.018,
    iterations: 360,
  },
  {
    id: "mini",
    name: "Mini Mandelbrot",
    detail: "A copy of the whole",
    cx: -1.768778833,
    cy: 0.001738983,
    scale: 0.000055,
    iterations: 760,
  },
  {
    id: "tendrils",
    name: "Tendrils",
    detail: "Hair-thin filaments",
    cx: -0.7269,
    cy: 0.1889,
    scale: 0.0036,
    iterations: 540,
  },
  {
    id: "cusp",
    name: "Cardioid cusp",
    detail: "Catalan radius 1/4",
    cx: 0.25,
    cy: 0,
    scale: 0.09,
    iterations: 560,
  },
];

export function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

export function clampIterations(n: number): number {
  return Math.round(Math.min(MAX_ITERATIONS, Math.max(MIN_ITERATIONS, n)));
}

export function splitDouble(x: number): [number, number] {
  const hi = Math.fround(x);
  return [hi, x - hi];
}

export function formatCoord(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return "0";
  if (abs >= 1e-4 && abs < 1e4) {
    const s = n.toFixed(8);
    return s.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  }
  return n.toExponential(6);
}

export function formatZoom(scale: number): string {
  const z = HOME_VIEW.scale / scale;
  if (z < 10) return `${z.toFixed(1)}×`;
  if (z < 1000) return `${Math.round(z)}×`;
  if (z < 1e6) return `${(z / 1000).toFixed(1)}k×`;
  return `${z.toExponential(1).replace("e+", "e")}×`;
}

export function screenToComplex(
  view: FractalView,
  cssX: number,
  cssY: number,
  cssW: number,
  cssH: number,
): { x: number; y: number } {
  const m = Math.min(cssW, cssH);
  const uvx = (cssX - cssW / 2) / (m / 2);
  const uvy = (cssH / 2 - cssY) / (m / 2);
  return {
    x: view.cx + uvx * view.scale,
    y: view.cy + uvy * view.scale,
  };
}

export function complexToScreen(
  view: FractalView,
  x: number,
  y: number,
  cssW: number,
  cssH: number,
): { x: number; y: number } {
  const m = Math.min(cssW, cssH);
  return {
    x: cssW / 2 + ((x - view.cx) / view.scale) * (m / 2),
    y: cssH / 2 - ((y - view.cy) / view.scale) * (m / 2),
  };
}

export function zoomToward(
  view: FractalView,
  targetX: number,
  targetY: number,
  factor: number,
): FractalView {
  const scale = clampScale(view.scale / factor);
  const actual = view.scale / scale;
  return {
    ...view,
    scale,
    cx: targetX - (targetX - view.cx) / actual,
    cy: targetY - (targetY - view.cy) / actual,
  };
}
