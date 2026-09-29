import { dayKey } from "./cluster";
import { grecoLineal } from "./lineal";
import { volumeOf, type EarthFile } from "./types";

/** MD trim. The raw stays whole. The receipt is the part that rides up the peninsula. */
export function trimReceipt(raw: string): string {
  const text = raw.replace(/\s+/g, " ").trim();
  if (text.length <= 160) return text;
  const cut = text.slice(0, 160);
  const stop = Math.max(cut.lastIndexOf("."), cut.lastIndexOf(" "));
  const trimmed = (stop > 48 ? cut.slice(0, stop + 1) : cut).trim();
  return trimmed.endsWith(".") ? trimmed : `${trimmed}.`;
}

export function seatWriting(file: EarthFile, freshAt = Date.now()): EarthFile {
  const raw = file.raw ?? file.body;
  const receipt = trimReceipt(raw);
  return { ...file, raw, receipt, lineal: grecoLineal(receipt, freshAt) };
}

export function previousDay(files: EarthFile[], today: string): string | null {
  const days = [...new Set(files.map((file) => dayKey(file.createdAt)))].sort();
  let prev: string | null = null;
  for (const day of days) {
    if (day < today) prev = day;
  }
  return prev;
}

/** The bay opens on yesterday's receipt and a page that is already titled for today. */
export function openToday(files: EarthFile[], now = Date.now()): EarthFile[] {
  const today = dayKey(now);
  if (files.some((file) => dayKey(file.createdAt) === today)) return files;
  const prev = previousDay(files, today);
  const prevFiles = prev ? files.filter((file) => dayKey(file.createdAt) === prev) : [];
  const from = prevFiles
    .map((file) => trimReceipt(file.raw ?? file.body))
    .filter(Boolean)
    .join(" ");
  const body = from ? `From ${prev}. ${from}\n\nToday.` : "Today.";
  const seq = files.reduce((max, file) => Math.max(max, file.seq), 0) + 1;
  const anchor = prevFiles[prevFiles.length - 1];
  const next: EarthFile = {
    seq,
    createdAt: now,
    name: "Today",
    category: "keep",
    topic: "language",
    cx: anchor?.cx ?? -0.75,
    cy: (anchor?.cy ?? 0.1) + 0.035,
    volume: volumeOf(body),
    body,
    raw: body,
    receipt: trimReceipt(body),
  };
  return [...files, next];
}

/** Seat whatever has not been trimmed, then open today off the previous receipt. */
export function prepareBay(files: EarthFile[], now = Date.now()): EarthFile[] {
  const seated = files.map((file) => (file.raw && file.receipt ? file : seatWriting(file, now)));
  return openToday(seated, now);
}

/** Oldest receipt at the base. The newest page is the tip. */
export function peninsulaCards(files: EarthFile[], day: string): EarthFile[] {
  const prev = previousDay(files, day);
  const byTime = (a: EarthFile, b: EarthFile) => a.createdAt - b.createdAt;
  const base = prev ? files.filter((file) => dayKey(file.createdAt) === prev).sort(byTime) : [];
  const tip = files.filter((file) => dayKey(file.createdAt) === day).sort(byTime);
  return [...tip].reverse().concat([...base].reverse());
}

export function hasPhotos(files: EarthFile[]): boolean {
  return files.some((file) => file.topic === "photos" || (file.photos ?? 0) > 0);
}
