import { dayKey, formatDay, formatWeek, type Mark } from "@/lib/earth/cluster";
import { formatMonth } from "@/lib/earth/calendar";
import { hasPhotos, trimReceipt } from "@/lib/earth/bay";
import { linealLabel } from "@/lib/earth/lineal";
import type { EarthFile } from "@/lib/earth/types";
import type { FractalView } from "@/lib/fractal/presets";
import { complexToScreen } from "@/lib/fractal/presets";
import { cn } from "@/lib/utils";

type OverlayProps = {
  marks: Mark[];
  view: FractalView;
  width: number;
  height: number;
  liveSeq: number | null;
  compare: EarthFile | null;
  pulls: EarthFile[];
  onPatch: (seq: number, patch: Partial<EarthFile>) => void;
  onCompare: (file: EarthFile | null) => void;
};

export function Overlay({
  marks,
  view,
  width,
  height,
  liveSeq,
  compare,
  pulls,
  onPatch,
  onCompare,
}: OverlayProps) {
  const ppu = Math.min(width, height) / 2 / Math.max(view.scale, 1e-12);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {marks.map((mark) => {
        const p = complexToScreen(view, mark.cx, mark.cy, width, height);
        const px = Math.max(28, mark.r * ppu * 2);
        const live = mark.kind === "file" && mark.file?.seq === liveSeq;
        const white = mark.kind === "file" && px >= 88;
        const showLabel = px > 36;
        const file = mark.file;
        const photos = hasPhotos(mark.files);
        const count = `${mark.files.length} ${mark.files.length === 1 ? "file" : "files"}`;
        const label =
          mark.kind === "month"
            ? formatMonth(mark.month)
            : mark.kind === "year"
              ? mark.year
              : mark.kind === "week"
                ? formatWeek(mark.week)
                : mark.kind === "day"
                  ? formatDay(mark.day)
                  : file
                    ? file.receipt
                      ? "Receipt"
                      : `#${file.seq}`
                    : "";
        const sub =
          mark.kind === "month"
            ? count
            : mark.kind === "day"
              ? photos
                ? "Photos · consolidation"
                : "Consolidation"
              : mark.kind === "year" || mark.kind === "week"
                ? count
                : file
                  ? formatDay(mark.day)
                  : "";
        const consolidation =
          mark.kind === "day"
            ? mark.files
                .map((item) => item.receipt || trimReceipt(item.body))
                .slice(0, 3)
                .join(" ")
            : "";
        const wide = live ? Math.max(px * 1.8, 280) : px;
        return (
          <div
            key={mark.id}
            className={cn("earth-mark", live && "earth-mark-live")}
            style={{ left: p.x, top: p.y, width: wide, height: live ? Math.max(px, 200) : px }}
            data-cat={mark.category}
            data-kind={mark.kind}
            data-canvas={white || live ? "white" : "grid"}
          >
            {photos && !live ? <span className="photo-chip" aria-label="Photo storage" /> : null}
            {showLabel ? (
              <div className={cn("earth-mark-label", live && "earth-mark-label-live")}>
                <p className="font-display text-sm font-medium tracking-tight">{label}</p>
                <p className="text-xs text-muted">{sub}</p>
                {mark.kind === "day" && px > 72 ? (
                  <p className="mt-1 line-clamp-3 text-left text-xs leading-normal">{consolidation}</p>
                ) : null}
                {live && file ? (
                  <div className="mt-2 grid min-h-0 flex-1 grid-cols-2 gap-2">
                    <div className="flex min-h-0 flex-col">
                      <textarea
                        className="min-h-16 w-full flex-1 resize-none bg-transparent text-xs leading-normal outline-none"
                        value={file.body}
                        onChange={(e) => onPatch(file.seq, { body: e.target.value })}
                        onPointerDown={(e) => e.stopPropagation()}
                        aria-label="Writing"
                      />
                      {px > 120 ? (
                        <p className="mt-1 line-clamp-4 text-[10px] leading-snug text-muted">
                          Raw · {file.raw || file.body}
                        </p>
                      ) : null}
                      <p className="mt-1 text-[10px] tabular-nums text-muted">{linealLabel(file.lineal)}</p>
                    </div>
                    <div className="flex min-h-0 flex-col border-l border-black/10 pl-2">
                      <p className="text-[10px] tracking-wide text-muted uppercase">Receipt</p>
                      <p className="mt-1 line-clamp-6 flex-1 text-left text-xs leading-normal">
                        {compare ? compare.receipt || compare.body : "Blank. Pull a bay."}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {compare ? (
                          <button
                            type="button"
                            className="h-8 rounded-sm bg-black/5 px-2 text-[10px]"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => onCompare(null)}
                          >
                            Clear
                          </button>
                        ) : null}
                        {pulls.slice(0, 4).map((item) => (
                          <button
                            key={item.seq}
                            type="button"
                            className="h-8 max-w-24 truncate rounded-sm bg-black/5 px-2 text-[10px]"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => onCompare(item)}
                          >
                            {formatDay(dayKey(item.createdAt))}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
