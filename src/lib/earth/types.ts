import type { GrecoLineal } from "./lineal";
import type { TopicId } from "./radar";

export const CATEGORIES = ["studio", "field", "letters", "settings", "keep"] as const;
export type CategoryId = (typeof CATEGORIES)[number];

export type EarthFile = {
  seq: number;
  createdAt: number;
  name: string;
  category: CategoryId;
  topic: TopicId;
  body: string;
  /** Word for word. Stays in the bay. Shown only once the white canvas is close. */
  raw?: string;
  /** Trimmed MD. This is what rides the peninsula. */
  receipt?: string;
  photos?: number;
  cx: number;
  cy: number;
  volume: number;
  lineal?: GrecoLineal;
};

export const VOLUME_K = 0.018;
export const MIN_RADIUS = 0.05;
export const STORAGE_KEY = "inward.earth.v4";

export function volumeOf(body: string): number {
  return Math.max(8, Math.round(body.length / 8));
}

export function fileRadius(volume: number): number {
  return Math.max(MIN_RADIUS, VOLUME_K * Math.sqrt(volume));
}

const TOPIC_TONE: Record<string, CategoryId> = {
  algo: "studio",
  systems: "settings",
  data: "keep",
  networks: "settings",
  language: "letters",
  graphics: "field",
  intelligence: "studio",
  photos: "field",
  video: "field",
};

export function toneFor(id: string): CategoryId {
  return TOPIC_TONE[id] ?? "field";
}
