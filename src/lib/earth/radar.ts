import type { EarthFile } from "./types";

export const TOPICS = [
  "algo",
  "systems",
  "data",
  "networks",
  "language",
  "graphics",
  "intelligence",
  "photos",
  "video",
] as const;

export type TopicId = (typeof TOPICS)[number];

export type Axis = {
  id: TopicId;
  label: string;
  cx: number;
  cy: number;
};

/** Nine Mandelbrot landmarks — the radar is the set’s silhouette, not a regular nonagon. */
export const AXES: Axis[] = [
  { id: "algo", label: "Algorithms", cx: -0.75, cy: 0.12 },
  { id: "systems", label: "Systems", cx: -1.0, cy: 0.0 },
  { id: "data", label: "Data", cx: 0.28, cy: -0.01 },
  { id: "networks", label: "Networks", cx: -0.12, cy: 0.75 },
  { id: "language", label: "Language", cx: -1.36, cy: 0.02 },
  { id: "graphics", label: "Graphics", cx: -0.088, cy: 0.654 },
  { id: "intelligence", label: "Intelligence", cx: -1.77, cy: 0.002 },
  { id: "photos", label: "Photos", cx: -0.727, cy: 0.189 },
  { id: "video", label: "Video", cx: -0.12, cy: -0.75 },
];

export const RADAR_CENTER = { cx: -0.55, cy: 0 };
export const RADAR_MIN = 1;
export const RADAR_MAX = 100;
export const HARVEST_FLOOR = 10;
export const RADAR_KEY = "inward.radar.v1";

export type RadarValues = Record<TopicId, number>;

export function defaultRadar(): RadarValues {
  const values = {} as RadarValues;
  for (const id of TOPICS) values[id] = 42;
  return values;
}

export function clampRadar(n: number): number {
  return Math.round(Math.min(RADAR_MAX, Math.max(RADAR_MIN, n)));
}

export function loadRadar(): RadarValues {
  if (typeof window === "undefined") return defaultRadar();
  try {
    const raw = window.localStorage.getItem(RADAR_KEY);
    if (!raw) return defaultRadar();
    const parsed = JSON.parse(raw) as Partial<RadarValues>;
    const values = defaultRadar();
    for (const id of TOPICS) {
      if (typeof parsed[id] === "number") values[id] = clampRadar(parsed[id]);
    }
    return values;
  } catch {
    return defaultRadar();
  }
}

export function saveRadar(values: RadarValues) {
  try {
    window.localStorage.setItem(RADAR_KEY, JSON.stringify(values));
  } catch {
    /* quota */
  }
}

export function pointOnAxis(axis: Axis, value: number): { x: number; y: number } {
  const t = clampRadar(value) / RADAR_MAX;
  return {
    x: RADAR_CENTER.cx + (axis.cx - RADAR_CENTER.cx) * t,
    y: RADAR_CENTER.cy + (axis.cy - RADAR_CENTER.cy) * t,
  };
}

export function valueFromPoint(axis: Axis, x: number, y: number): number {
  const vx = axis.cx - RADAR_CENTER.cx;
  const vy = axis.cy - RADAR_CENTER.cy;
  const len2 = vx * vx + vy * vy || 1;
  const t = ((x - RADAR_CENTER.cx) * vx + (y - RADAR_CENTER.cy) * vy) / len2;
  return clampRadar(t * RADAR_MAX);
}

export function dominantTopic(values: RadarValues): TopicId {
  let best: TopicId = "algo";
  let n = -1;
  for (const id of TOPICS) {
    if (values[id] > n) {
      n = values[id];
      best = id;
    }
  }
  return best;
}

export function shouldPinpoint(values: RadarValues): TopicId | null {
  const sorted = [...TOPICS].sort((a, b) => values[b] - values[a]);
  const top = sorted[0];
  const second = sorted[1];
  if (!top || !second) return null;
  if (values[top] >= 78 && values[second] < 40) return top;
  return null;
}

export function harvest(files: EarthFile[], values: RadarValues): EarthFile[] {
  return files
    .filter((f) => values[f.topic] >= HARVEST_FLOOR)
    .map((f) => ({
      ...f,
      volume: Math.max(4, Math.round(f.volume * (values[f.topic] / 50))),
    }));
}

export function axisById(id: TopicId): Axis {
  return AXES.find((a) => a.id === id) ?? AXES[0]!;
}
