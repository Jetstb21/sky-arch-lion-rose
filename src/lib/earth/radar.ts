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

export type TopicId = string;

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
/** Ten left of the default seat, ten right. Linear. */
export const RADAR_SPAN = 10;
export const RADAR_LEDGER = [-10, -5, 0, 5, 10] as const;
export const RADAR_KEY = "inward.radar.v2";

export type RadarValues = Record<string, number>;

export type RadarModel = {
  axes: Axis[];
  values: RadarValues;
};

export type FolderMark = {
  volume: number;
  count: number;
  excerpt: string;
};

function angleOf(axis: Axis): number {
  return Math.atan2(axis.cy - RADAR_CENTER.cy, axis.cx - RADAR_CENTER.cx);
}

export function clockwiseAxes(axes: Axis[]): Axis[] {
  return [...axes].sort((a, b) => angleOf(b) - angleOf(a));
}

export function defaultRadar(): RadarModel {
  const values: RadarValues = {};
  for (const axis of AXES) values[axis.id] = 0;
  return { axes: AXES.map((axis) => ({ ...axis })), values };
}

export function clampRadar(n: number): number {
  return Math.round(Math.min(RADAR_SPAN, Math.max(-RADAR_SPAN, n)));
}

export function formatLinear(n: number): string {
  if (n > 0) return `+${n}`;
  return String(n);
}

export function loadRadar(): RadarModel {
  const base = defaultRadar();
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(RADAR_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<RadarModel>;
    if (!parsed.values || typeof parsed.values !== "object") return base;
    const axes =
      Array.isArray(parsed.axes) && parsed.axes.length >= AXES.length
        ? parsed.axes.filter(
            (axis): axis is Axis =>
              !!axis &&
              typeof axis.id === "string" &&
              typeof axis.label === "string" &&
              typeof axis.cx === "number" &&
              typeof axis.cy === "number",
          )
        : base.axes;
    const values: RadarValues = {};
    for (const axis of axes) {
      const n = parsed.values[axis.id];
      values[axis.id] = typeof n === "number" ? clampRadar(n) : 0;
    }
    return rezero({ axes, values });
  } catch {
    return base;
  }
}

export function saveRadar(model: RadarModel) {
  try {
    window.localStorage.setItem(RADAR_KEY, JSON.stringify(model));
  } catch {
    /* quota */
  }
}

/** 0 sits on the landmark. −10 is the center. +10 is the same distance past the landmark. */
export function pointOnAxis(axis: Axis, value: number): { x: number; y: number } {
  const t = 1 + clampRadar(value) / RADAR_SPAN;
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
  return clampRadar((t - 1) * RADAR_SPAN);
}

function rezero(model: RadarModel, hold?: string): RadarModel {
  const ids = model.axes.map((axis) => axis.id);
  const values: RadarValues = {};
  for (const id of ids) values[id] = model.values[id] ?? 0;
  for (let pass = 0; pass < 8; pass++) {
    const sum = ids.reduce((s, id) => s + (values[id] ?? 0), 0);
    if (Math.abs(sum) < 1e-6) break;
    const pool = (hold ? ids.filter((id) => id !== hold) : ids).filter((id) => {
      const v = values[id] ?? 0;
      return sum > 0 ? v > -RADAR_SPAN : v < RADAR_SPAN;
    });
    if (pool.length === 0) break;
    const share = sum / pool.length;
    for (const id of pool) values[id] = (values[id] ?? 0) - share;
  }
  for (const id of ids) values[id] = clampRadar(values[id] ?? 0);
  let sum = ids.reduce((s, id) => s + (values[id] ?? 0), 0);
  const pool = ids.filter((id) => id !== hold);
  let guard = 0;
  while (sum !== 0 && guard < 48) {
    let moved = false;
    for (const id of pool) {
      if (sum === 0) break;
      const v = values[id] ?? 0;
      if (sum > 0 && v > -RADAR_SPAN) {
        values[id] = v - 1;
        sum -= 1;
        moved = true;
      } else if (sum < 0 && v < RADAR_SPAN) {
        values[id] = v + 1;
        sum += 1;
        moved = true;
      }
    }
    if (!moved) break;
    guard += 1;
  }
  return { axes: model.axes, values };
}

export function setSpoke(model: RadarModel, id: string, raw: number): RadarModel {
  const order = clockwiseAxes(model.axes);
  const index = order.findIndex((axis) => axis.id === id);
  if (index < 0) return model;
  const t = clampRadar(raw);
  const rising = t > (model.values[id] ?? 0);
  const rest = order.filter((axis) => axis.id !== id);
  const values: RadarValues = { [id]: t };
  const share = rest.length ? -t / rest.length : 0;
  for (const axis of rest) values[axis.id] = share;
  const partner = order[(index + 1) % order.length];
  if (rising && partner && (values[partner.id] ?? 0) >= t) {
    const was = values[partner.id] ?? 0;
    values[partner.id] = t - 1;
    const sinks = rest.filter((axis) => axis.id !== partner.id);
    const extra = was - (t - 1);
    if (sinks.length) {
      const bit = extra / sinks.length;
      for (const sink of sinks) values[sink.id] = (values[sink.id] ?? 0) + bit;
    }
  }
  for (const axis of order) values[axis.id] = values[axis.id] ?? 0;
  return rezero({ axes: model.axes, values }, id);
}

export function addSpoke(model: RadarModel): RadarModel {
  const order = clockwiseAxes(model.axes);
  let best = 0;
  let bestGap = -1;
  for (let i = 0; i < order.length; i++) {
    const a = angleOf(order[i]!);
    const b = angleOf(order[(i + 1) % order.length]!);
    let gap = a - b;
    if (gap < 0) gap += Math.PI * 2;
    if (gap > bestGap) {
      bestGap = gap;
      best = i;
    }
  }
  const start = angleOf(order[best]!);
  const mid = start - bestGap / 2;
  const reach =
    order.reduce((s, axis) => s + Math.hypot(axis.cx - RADAR_CENTER.cx, axis.cy - RADAR_CENTER.cy), 0) /
    order.length;
  const id = `dot-${order.length + 1}`;
  const axis: Axis = {
    id,
    label: `Dot ${order.length + 1}`,
    cx: RADAR_CENTER.cx + Math.cos(mid) * reach,
    cy: RADAR_CENTER.cy + Math.sin(mid) * reach,
  };
  return rezero({
    axes: [...model.axes, axis],
    values: { ...model.values, [id]: 0 },
  });
}

export function dominantTopic(model: RadarModel): string {
  let best = model.axes[0]?.id ?? "algo";
  let n = -Infinity;
  for (const axis of model.axes) {
    const v = model.values[axis.id] ?? 0;
    if (v > n) {
      n = v;
      best = axis.id;
    }
  }
  return best;
}

export function shouldPinpoint(model: RadarModel): string | null {
  const order = clockwiseAxes(model.axes);
  let best: string | null = null;
  let bestV = 6;
  for (let i = 0; i < order.length; i++) {
    const axis = order[i];
    const partner = order[(i + 1) % order.length];
    if (!axis || !partner) continue;
    const v = model.values[axis.id] ?? 0;
    const p = model.values[partner.id] ?? 0;
    if (v >= 7 && p < v && v > bestV) {
      best = axis.id;
      bestV = v;
    }
  }
  return best;
}

export function harvest(files: EarthFile[], model: RadarModel): EarthFile[] {
  return files
    .filter((file) => (model.values[file.topic] ?? 0) > -9)
    .map((file) => {
      const v = model.values[file.topic] ?? 0;
      const weight = (v + RADAR_SPAN) / (RADAR_SPAN * 2);
      return {
        ...file,
        volume: Math.max(4, Math.round(file.volume * (0.45 + weight))),
      };
    });
}

export function axisById(model: RadarModel, id: string): Axis {
  return model.axes.find((axis) => axis.id === id) ?? model.axes[0] ?? AXES[0]!;
}

export function folderOf(files: EarthFile[], id: string): FolderMark {
  const group = files.filter((file) => file.topic === id);
  const volume = group.reduce((s, file) => s + file.volume, 0);
  const lead = [...group].sort((a, b) => b.volume - a.volume)[0];
  const line = (lead?.body ?? "").replace(/\s+/g, " ").trim();
  return {
    volume,
    count: group.length,
    excerpt: line.length > 28 ? `${line.slice(0, 28)}…` : line,
  };
}

/** Linear pixel radius from folder volume. */
export function folderRadius(volume: number): number {
  return Math.min(40, 9 + volume * 0.28);
}
