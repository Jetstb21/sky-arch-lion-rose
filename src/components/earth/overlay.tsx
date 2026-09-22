import { formatDay, formatWeek, type Mark } from "@/lib/earth/cluster";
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
  onPatch: (seq: number, patch: Partial<EarthFile>) => void;
};

export function Overlay({ marks, view, width, height, liveSeq, onPatch }: OverlayProps) {
  const ppu = Math.min(width, height) / 2 / Math.max(view.scale, 1e-12);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {marks.map((mark) => {
        const p = complexToScreen(view, mark.cx, mark.cy, width, height);
        const px = Math.max(28, mark.r * ppu * 2);
        const live = mark.kind === "file" && mark.file?.seq === liveSeq;
        const showBody = mark.kind === "file" && px > 88;
        const showLabel = px > 40;
        const file = mark.file;
        const count = `${mark.files.length} ${mark.files.length === 1 ? "file" : "files"}`;
        const label =
          mark.kind === "year"
            ? mark.year
            : mark.kind === "week"
              ? formatWeek(mark.week)
              : mark.kind === "day"
                ? formatDay(mark.day)
                : file
                  ? `#${file.seq}`
                  : "";
        const sub =
          mark.kind === "year" || mark.kind === "week" || mark.kind === "day"
            ? count
            : file
              ? formatDay(mark.day)
              : "";
        return (
          <div
            key={mark.id}
            className={cn("earth-mark", live && "earth-mark-live")}
            style={{
              left: p.x,
              top: p.y,
              width: px,
              height: px,
            }}
            data-cat={mark.category}
            data-kind={mark.kind}
          >
            {showLabel ? (
              <div className={cn("earth-mark-label", live && "earth-mark-label-live")}>
                <p className="font-display text-sm font-medium tracking-tight text-fg">{label}</p>
                <p className="text-xs text-muted">{sub}</p>
                {showBody && file && !live ? (
                  <p className="mt-2 line-clamp-4 text-left text-xs leading-normal text-fg/90">
                    {file.body || "Empty."}
                  </p>
                ) : null}
                {live && file ? (
                  <textarea
                    className="mt-2 min-h-32 w-full flex-1 resize-none bg-transparent text-sm leading-normal text-fg outline-none"
                    value={file.body}
                    onChange={(e) => onPatch(file.seq, { body: e.target.value })}
                    onPointerDown={(e) => e.stopPropagation()}
                    aria-label="Writing"
                  />
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
