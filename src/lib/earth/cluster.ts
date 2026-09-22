import { fileRadius, type CategoryId, type EarthFile } from "./types";
import type { FractalView } from "@/lib/fractal/presets";

export function dayKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function yearKey(ts: number): string {
  return String(new Date(ts).getFullYear());
}

export function weekKey(ts: number): string {
  const d = new Date(ts);
  const utc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const day = new Date(utc).getUTCDay() || 7;
  const thu = new Date(utc);
  thu.setUTCDate(thu.getUTCDate() + 4 - day);
  const year = thu.getUTCFullYear();
  const week = Math.ceil(((+thu - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export function formatDay(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m || !d) return key;
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatWeek(key: string): string {
  const [y, w] = key.split("-W");
  if (!y || !w) return key;
  return `Week ${Number(w)}, ${y}`;
}

export type TimeKind = "year" | "week" | "day" | "file";

export type Mark = {
  kind: TimeKind;
  id: string;
  year: string;
  week: string;
  day: string;
  category: CategoryId;
  cx: number;
  cy: number;
  r: number;
  volume: number;
  files: EarthFile[];
  file?: EarthFile;
};

export type DayHit = {
  day: string;
  files: EarthFile[];
  ordinal: string;
  index: number;
  total: number;
};

function bounds(files: EarthFile[]): {
  cx: number;
  cy: number;
  r: number;
  volume: number;
  category: CategoryId;
} {
  const volume = files.reduce((s, f) => s + f.volume, 0);
  const cx = files.reduce((s, f) => s + f.cx, 0) / files.length;
  const cy = files.reduce((s, f) => s + f.cy, 0) / files.length;
  let r = fileRadius(volume);
  for (const f of files) {
    r = Math.max(r, Math.hypot(f.cx - cx, f.cy - cy) + fileRadius(f.volume));
  }
  const tally = new Map<CategoryId, number>();
  for (const f of files) tally.set(f.category, (tally.get(f.category) ?? 0) + f.volume);
  let category: CategoryId = files[0]?.category ?? "keep";
  let best = 0;
  for (const [k, v] of tally) {
    if (v > best) {
      best = v;
      category = k;
    }
  }
  return { cx, cy, r, volume, category };
}

function groupBy<K extends string>(files: EarthFile[], key: (f: EarthFile) => K): Map<K, EarthFile[]> {
  const map = new Map<K, EarthFile[]>();
  for (const f of files) {
    const k = key(f);
    const g = map.get(k) ?? [];
    g.push(f);
    map.set(k, g);
  }
  return map;
}

function stamp(files: EarthFile[]) {
  const first = files[0];
  return {
    year: yearKey(first?.createdAt ?? 0),
    week: weekKey(first?.createdAt ?? 0),
    day: dayKey(first?.createdAt ?? 0),
  };
}

export function buildMarks(files: EarthFile[], view: FractalView, cssW: number, cssH: number): Mark[] {
  const ppu = Math.min(cssW, cssH) / 2 / Math.max(view.scale, 1e-12);
  const marks: Mark[] = [];
  const byYear = groupBy(files, (f) => yearKey(f.createdAt));

  for (const [year, yearFiles] of byYear) {
    const yb = bounds(yearFiles);
    if (yb.r * ppu < 72) {
      marks.push({
        kind: "year",
        id: `y-${year}`,
        year,
        week: "",
        day: "",
        files: yearFiles,
        ...yb,
      });
      continue;
    }
    const byWeek = groupBy(yearFiles, (f) => weekKey(f.createdAt));
    for (const [week, weekFiles] of byWeek) {
      const wb = bounds(weekFiles);
      if (wb.r * ppu < 96) {
        const t = stamp(weekFiles);
        marks.push({
          kind: "week",
          id: `w-${week}`,
          year: t.year,
          week,
          day: "",
          files: weekFiles,
          ...wb,
        });
        continue;
      }
      const byDay = groupBy(weekFiles, (f) => dayKey(f.createdAt));
      for (const [day, dayFiles] of byDay) {
        const db = bounds(dayFiles);
        if (db.r * ppu < 124) {
          const t = stamp(dayFiles);
          marks.push({
            kind: "day",
            id: `d-${day}`,
            year: t.year,
            week: t.week,
            day,
            files: dayFiles,
            ...db,
          });
          continue;
        }
        for (const file of dayFiles) {
          const t = stamp([file]);
          marks.push({
            kind: "file",
            id: `f-${file.seq}`,
            year: t.year,
            week: t.week,
            day: t.day,
            category: file.category,
            cx: file.cx,
            cy: file.cy,
            r: fileRadius(file.volume),
            volume: file.volume,
            files: [file],
            file,
          });
        }
      }
    }
  }
  return marks;
}

export function hitMark(marks: Mark[], x: number, y: number): Mark | null {
  let best: Mark | null = null;
  let bestD = Infinity;
  for (const m of marks) {
    const d = Math.hypot(m.cx - x, m.cy - y);
    if (d <= m.r * 1.15 && d < bestD) {
      best = m;
      bestD = d;
    }
  }
  return best;
}

export function nearestMark(marks: Mark[], x: number, y: number): Mark | null {
  let best: Mark | null = null;
  let bestD = Infinity;
  for (const m of marks) {
    const d = Math.hypot(m.cx - x, m.cy - y);
    if (d < bestD) {
      best = m;
      bestD = d;
    }
  }
  return best;
}

export function viewForMark(mark: Mark, iterations: number): FractalView {
  return {
    cx: mark.cx,
    cy: mark.cy,
    scale: Math.max(mark.r / 0.42, 0.00008),
    iterations,
  };
}

export function markForDay(files: EarthFile[], day: string, iterations: number): FractalView | null {
  const group = files.filter((f) => dayKey(f.createdAt) === day);
  if (group.length === 0) return null;
  const b = bounds(group);
  return { cx: b.cx, cy: b.cy, scale: Math.max(b.r / 0.42, 0.00008), iterations };
}

export function matchesQuery(file: EarthFile, q: string): boolean {
  const needle = q.trim().toLowerCase();
  if (!needle) return false;
  return file.body.toLowerCase().includes(needle) || file.name.toLowerCase().includes(needle);
}

export function filesForQuery(files: EarthFile[], q: string): EarthFile[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return files;
  const days = new Set(
    files.filter((f) => matchesQuery(f, needle)).map((f) => dayKey(f.createdAt)),
  );
  return files.filter((f) => days.has(dayKey(f.createdAt)));
}

export function searchDays(files: EarthFile[], q: string): DayHit[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const matched = files.filter((f) => matchesQuery(f, needle));
  const byDay = groupBy(matched, (f) => dayKey(f.createdAt));
  const days = [...byDay.keys()].sort();
  const total = days.length;
  return days.map((day, index) => ({
    day,
    files: byDay.get(day) ?? [],
    index,
    total,
    ordinal: total === 1 ? "Only" : index === 0 ? "First" : index === total - 1 ? "Last" : `${index + 1} of ${total}`,
  }));
}
