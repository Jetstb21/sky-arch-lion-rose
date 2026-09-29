import { calendarIdLabel, fiscalMonth, fiscalMonthName, formatMonth } from "@/lib/earth/calendar";
import { ISLAND } from "@/lib/earth/lineal";
import { formatDay, formatWeek, type DayHit, type Mark } from "@/lib/earth/cluster";
import { type RadarModel, type TopicId } from "@/lib/earth/radar";
import { Button } from "@/components/ui/button";
import { MapPin, Plus, Radar } from "lucide-react";
import { cn } from "@/lib/utils";

type HudProps = {
  hintVisible: boolean;
  placing: boolean;
  placeTopic: TopicId;
  radar: RadarModel;
  focus: Mark | null;
  query: string;
  hits: DayHit[];
  onQuery: (q: string) => void;
  onHit: (day: string) => void;
  onEarth: () => void;
  onTogglePlace: () => void;
  onPlaceTopic: (id: TopicId) => void;
  onAddDot: () => void;
  tableLabel: string;
  onTable: (dir: 1 | -1) => void;
  keysOpen: boolean;
  onToggleKeys: () => void;
  crossOpen: boolean;
  onToggleCross: () => void;
};

function altitude(focus: Mark | null): { title: string; detail: string } {
  if (!focus) return { title: "World", detail: "The set" };
  if (focus.kind === "month") {
    return { title: formatMonth(focus.month), detail: "Calendar month" };
  }
  if (focus.kind === "year") {
    return { title: focus.year, detail: `Ends September · ${calendarIdLabel()}` };
  }
  const ts = focus.files[0]?.createdAt;
  const seat = ts
    ? `${fiscalMonthName(ts)} · ${fiscalMonth(ts)} of 12 · ${calendarIdLabel()}`
    : calendarIdLabel();
  if (focus.kind === "week") return { title: formatWeek(focus.week), detail: seat };
  if (focus.kind === "day") return { title: formatDay(focus.day), detail: seat || "Day" };
  const file = focus.file;
  return {
    title: file ? `#${file.seq}` : "File",
    detail: seat || formatDay(focus.day),
  };
}

export function EarthHud({
  hintVisible,
  placing,
  placeTopic,
  radar,
  focus,
  query,
  hits,
  onQuery,
  onHit,
  onEarth,
  onTogglePlace,
  onPlaceTopic,
  onAddDot,
  tableLabel,
  onTable,
  keysOpen,
  onToggleKeys,
  crossOpen,
  onToggleCross,
}: HudProps) {
  const alt = altitude(focus);
  return (
    <div className="inward-hud pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-medium tracking-tight text-fg sm:text-2xl">
            Inward
          </p>
          <p className="text-xs text-muted">{ISLAND}</p>
          <p className="mt-0.5 text-xs text-muted">{alt.detail}</p>
          <p className="font-display mt-1 text-sm tracking-tight text-fg">{alt.title}</p>
          <p
            className={cn(
              "mt-1 text-xs text-muted transition-[opacity,transform] duration-(--motion-slow) ease-(--ease-smooth-out)",
              hintVisible
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-1 opacity-0",
            )}
          >
            {placing
              ? "Fly, then click a root to plant"
              : "Months on the way out. The day is the bay. Zoom until the page is white."}
          </p>
        </div>
      </div>

      <div className="pointer-events-auto mx-auto flex w-full max-w-xl flex-col gap-2">
        {hits.length > 0 ? (
          <div className="max-h-40 overflow-auto rounded-xl bg-overlay p-1.5 shadow-border">
            {hits.map((hit) => (
              <button
                key={hit.day}
                type="button"
                onClick={() => onHit(hit.day)}
                className="flex h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left hover:bg-fg/8"
              >
                <span className="text-sm text-fg">{formatDay(hit.day)}</span>
                <span className="text-xs tabular-nums text-muted">{hit.ordinal}</span>
              </button>
            ))}
          </div>
        ) : null}
        {placing ? (
          <div className="flex flex-wrap justify-center gap-1 rounded-xl bg-overlay p-1.5 shadow-border">
            {radar.axes.map((axis) => (
              <Button
                key={axis.id}
                variant={placeTopic === axis.id ? "solid" : "ghost"}
                size="sm"
                onClick={() => onPlaceTopic(axis.id)}
              >
                {axis.label}
              </Button>
            ))}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-overlay p-2 shadow-border sm:flex-nowrap sm:px-2 sm:py-1.5">
          <Button variant="ghost" size="sm" onClick={onEarth} className="pr-3.5">
            <Radar className="size-4" strokeWidth={1.75} />
            Radar
          </Button>
          <Button
            variant={placing ? "solid" : "ghost"}
            size="sm"
            onClick={onTogglePlace}
            className="pr-3.5"
          >
            <MapPin className="size-4" strokeWidth={1.75} />
            Place
          </Button>
          <Button variant="ghost" size="sm" onClick={onAddDot} className="pr-3.5">
            <Plus className="size-4" strokeWidth={1.75} />
            Dot
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onTable(-1)} className="px-3">
            ÷
          </Button>
          <span className="px-1 text-xs tabular-nums text-muted">{tableLabel}</span>
          <Button variant="ghost" size="sm" onClick={() => onTable(1)} className="px-3">
            ×
          </Button>
          <Button variant={keysOpen ? "solid" : "ghost"} size="sm" onClick={onToggleKeys} className="px-3">
            Keys
          </Button>
          <Button variant={crossOpen ? "solid" : "ghost"} size="sm" onClick={onToggleCross} className="px-3">
            Cross
          </Button>
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search the writing"
            aria-label="Search the writing"
            className="h-11 min-w-0 flex-1 rounded-sm bg-transparent px-3 text-sm text-fg outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/70"
          />
        </div>
      </div>
    </div>
  );
}
