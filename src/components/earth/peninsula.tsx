import { dayKey, formatDay } from "@/lib/earth/cluster";
import { hasPhotos } from "@/lib/earth/bay";
import type { EarthFile } from "@/lib/earth/types";

type PeninsulaProps = {
  day: string;
  cards: EarthFile[];
  compare: EarthFile | null;
  onCompare: (file: EarthFile | null) => void;
  onFly: (file: EarthFile) => void;
  onJump: () => void;
};

export function Peninsula({ day, cards, compare, onCompare, onFly, onJump }: PeninsulaProps) {
  const tip = cards.find((file) => dayKey(file.createdAt) === day) ?? cards[0];
  const receipts = cards.filter((file) => file.seq !== tip?.seq);

  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-28 z-20 flex items-end justify-between gap-3">
      <section className="pointer-events-auto w-44 rounded-md bg-[#f7f4ee] p-3 text-[#1c1c1c]">
        <p className="text-[10px] tracking-wide text-[#5e594f] uppercase">Left · load</p>
        <p className="mt-1 text-[10px] text-[#5e594f]">{formatDay(day)} · tip</p>
        <p className="mt-2 line-clamp-6 min-h-16 text-xs leading-snug">
          {tip ? tip.body : "The day starts here, full or not."}
        </p>
        {tip ? (
          <button type="button" className="mt-2 h-11 rounded-sm bg-black/5 px-3 text-xs" onClick={() => onFly(tip)}>
            Open
          </button>
        ) : null}
      </section>

      <section className="pointer-events-auto w-44 rounded-md bg-[#f7f4ee] p-3 text-[#1c1c1c]">
        <p className="text-[10px] tracking-wide text-[#5e594f] uppercase">Clipboard</p>
        <p className="mt-1 line-clamp-5 min-h-16 text-xs leading-snug">
          {compare ? compare.receipt || compare.body : "Blank. The mirror measures from here."}
        </p>
        <div className="mt-2 flex gap-1">
          <button type="button" className="h-11 flex-1 rounded-sm bg-black/5 px-2 text-xs" onClick={onJump}>
            Jump
          </button>
          {compare ? (
            <button type="button" className="h-11 rounded-sm bg-black/5 px-3 text-xs" onClick={() => onCompare(null)}>
              Clear
            </button>
          ) : null}
        </div>
      </section>

      <section className="pointer-events-auto flex max-h-64 w-44 flex-col justify-end gap-1 overflow-auto">
        <p className="text-[10px] tracking-wide text-muted uppercase">Right · receipt</p>
        {receipts.length === 0 ? (
          <p className="rounded-sm bg-[#f7f4ee] p-3 text-xs text-[#5e594f]">Open space. The bay does not have to be full.</p>
        ) : (
          receipts.map((file) => (
            <button
              key={file.seq}
              type="button"
              className="rounded-sm bg-[#f7f4ee] px-2 py-2 text-left text-[#1c1c1c]"
              onClick={() => onCompare(file)}
            >
              <span className="flex items-center justify-between text-[10px] tracking-wide text-[#5e594f] uppercase">
                Receipt
                {hasPhotos([file]) ? <span className="photo-chip static" /> : null}
              </span>
              <span className="mt-1 line-clamp-3 block text-xs leading-snug">{file.receipt || file.body}</span>
            </button>
          ))
        )}
      </section>
    </div>
  );
}
