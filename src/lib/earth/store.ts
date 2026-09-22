import { EARTH_SEED } from "./seed";
import { STORAGE_KEY, type EarthFile } from "./types";

function isFile(value: unknown): value is EarthFile {
  if (!value || typeof value !== "object") return false;
  const f = value as EarthFile;
  return typeof f.seq === "number" && typeof f.cx === "number" && typeof f.body === "string";
}

export function loadEarth(): EarthFile[] {
  if (typeof window === "undefined") return EARTH_SEED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EARTH_SEED;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isFile)) return parsed;
  } catch {
    /* seed */
  }
  return EARTH_SEED;
}

export function saveEarth(files: EarthFile[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
  } catch {
    /* quota */
  }
}
