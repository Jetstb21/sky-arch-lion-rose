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
  cx: number;
  cy: number;
  volume: number;
};

export const VOLUME_K = 0.018;
export const MIN_RADIUS = 0.05;
export const STORAGE_KEY = "inward.earth.v3";

export function volumeOf(body: string): number {
  return Math.max(8, Math.round(body.length / 8));
}

export function fileRadius(volume: number): number {
  return Math.max(MIN_RADIUS, VOLUME_K * Math.sqrt(volume));
}

export const TOPIC_TONE: Record<TopicId, CategoryId> = {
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
