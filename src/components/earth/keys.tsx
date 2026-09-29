import { KEYS_VERDICT, YEAR_KEYS, septemberLine, spineSteps, type CatalanKey } from "@/lib/earth/keys";
import { cn } from "@/lib/utils";

type KeysProps = {
  selected: number;
  onSelect: (n: number) => void;
};

function seatLabel(key: CatalanKey): string {
  if (key.n === 0) return "0";
  return key.monthName?.slice(0, 3) ?? String(key.n);
}

export function KeysPanel({ selected, onSelect }: KeysProps) {
  const key = YEAR_KEYS[selected] ?? YEAR_KEYS[4];
  const steps = spineSteps();
  if (!key) return null;
  return (
    <div className="pointer-events-auto rounded-xl bg-overlay p-2 shadow-border">
      <p className="px-1 text-xs text-fg">
        {key.n === 0 ? "Before the year" : `${key.monthName} · ${key.n} of 12`}
        {key.end ? " · the end" : ""}
        {" · "}
        <span className="tabular-nums">
          C_{key.n} = {key.value} = {key.factors}
        </span>
        {key.shelter ? " · shelter" : " · jump"}
        {key.oddBridge ? " · odd, 2-family" : ""}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        {YEAR_KEYS.map((seat) => (
          <button
            key={seat.n}
            type="button"
            onClick={() => onSelect(seat.n)}
            className={cn(
              "h-11 min-w-11 rounded-md px-2 text-xs tabular-nums",
              selected === seat.n ? "bg-accent text-bg" : "bg-fg/8 text-fg hover:bg-fg/12",
              seat.end && selected !== seat.n && "ring-1 ring-accent/60",
            )}
          >
            {seatLabel(seat)}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-0.5" aria-label="Spine of 33 steps">
        {steps.map((step) => (
          <span
            key={step.step}
            title={`${step.step} ${step.zone} · residue ${step.residue}`}
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-sm text-[9px] tabular-nums",
              step.station ? "bg-accent text-bg" : "bg-fg/8 text-muted",
            )}
          >
            {step.station ? step.residue : ""}
          </span>
        ))}
      </div>
      <p className="mt-1 px-1 text-xs text-muted">
        33 steps. First lap takes all nine stations. 33 closes on 8, not a station. {septemberLine()} {KEYS_VERDICT}
      </p>
    </div>
  );
}
