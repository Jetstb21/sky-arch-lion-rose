import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Slider from "@radix-ui/react-slider";
import {
  Minus,
  Plus,
  RotateCcw,
  MapPin,
  ChevronDown,
  Palette,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatCoord,
  formatZoom,
  MAX_ITERATIONS,
  MIN_ITERATIONS,
  PRESETS,
  type FractalView,
} from "@/lib/fractal/presets";
import { cn } from "@/lib/utils";
import { Construction } from "./construction";

const PALETTE_NAMES = ["Ember", "Glacier", "Ink"] as const;
const BUTTON_ZOOM = 2;

type HudProps = {
  view: FractalView;
  presetId: string | null;
  palette: number;
  hintVisible: boolean;
  onReset: () => void;
  onPreset: (id: string) => void;
  onIterations: (n: number) => void;
  onZoom: (factor: number) => void;
  onPalette: () => void;
  onExit?: () => void;
};

export function Hud({
  view,
  presetId,
  palette,
  hintVisible,
  onReset,
  onPreset,
  onIterations,
  onZoom,
  onPalette,
  onExit,
}: HudProps) {
  const active = PRESETS.find((p) => p.id === presetId);

  return (
    <div className="explorer-hud pointer-events-none absolute inset-0 z-30 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-medium tracking-tight text-fg sm:text-2xl">
            Mandel
          </p>
          <p
            className={cn(
              "mt-0.5 text-xs text-muted transition-[opacity,transform] duration-(--motion-slow) ease-(--ease-smooth-out)",
              hintVisible
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-1 opacity-0",
            )}
          >
            Click to zoom · drag to pan
          </p>
        </div>
        <div className="rounded-lg bg-overlay px-3 py-2 text-right shadow-border">
          <p className="text-xs tabular-nums text-fg">{formatCoord(view.cx)}</p>
          <p className="text-xs tabular-nums text-muted">{formatCoord(view.cy)} i</p>
          <p className="mt-1 text-xs tabular-nums text-accent">{formatZoom(view.scale)}</p>
        </div>
      </div>

      <div className="pointer-events-auto mx-auto flex w-full max-w-xl flex-col gap-2 rounded-xl bg-overlay p-2 shadow-border sm:flex-row sm:items-center sm:gap-3 sm:px-2 sm:py-1.5">
        <div className="flex items-center gap-1">
          {onExit ? (
            <Button variant="ghost" size="sm" onClick={onExit} className="pr-3.5">
              Files
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            aria-label="Reset view"
            className="pr-3.5"
          >
            <RotateCcw className="size-4" strokeWidth={1.75} />
            Reset
          </Button>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Button variant="ghost" size="sm" className="pr-3" aria-label="Locations">
                <MapPin className="size-4" strokeWidth={1.75} />
                <span className="max-w-28 truncate">{active?.name ?? "Locations"}</span>
                <ChevronDown className="size-3.5 text-muted" strokeWidth={2} />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                side="top"
                align="start"
                sideOffset={8}
                className="z-50 min-w-56 rounded-lg bg-surface-raised p-1.5 shadow-border"
              >
                {PRESETS.map((preset) => (
                  <DropdownMenu.Item
                    key={preset.id}
                    onSelect={() => onPreset(preset.id)}
                    className={cn(
                      "flex cursor-pointer flex-col rounded-sm px-3 py-2 text-left outline-none",
                      "transition-[background-color] duration-(--motion-quick) ease-(--ease-out)",
                      "data-highlighted:bg-fg/8",
                      preset.id === presetId && "bg-fg/6",
                    )}
                  >
                    <span className="text-sm font-medium text-fg">{preset.name}</span>
                    <span className="text-xs text-muted">{preset.detail}</span>
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>

        <div className="hidden h-6 w-px bg-border sm:block" />

        <div className="flex min-w-0 flex-1 items-center gap-3 px-2">
          <label htmlFor="iterations" className="sr-only">
            Iterations
          </label>
          <span className="shrink-0 text-xs text-muted">Iter</span>
          <Slider.Root
            id="iterations"
            className="relative flex h-11 w-full touch-none items-center select-none"
            min={MIN_ITERATIONS}
            max={MAX_ITERATIONS}
            step={16}
            value={[view.iterations]}
            onValueChange={([n]) => {
              if (n != null) onIterations(n);
            }}
            aria-label="Iterations"
          >
            <Slider.Track className="relative h-1 grow rounded-full bg-fg/12">
              <Slider.Range className="absolute h-full rounded-full bg-accent" />
            </Slider.Track>
            <Slider.Thumb className="block size-4 rounded-full bg-fg shadow-border transition-[scale] duration-(--motion-quick) ease-(--ease-out) hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70" />
          </Slider.Root>
          <span className="w-9 shrink-0 text-right text-xs tabular-nums text-fg">
            {view.iterations}
          </span>
        </div>

        <div className="hidden h-6 w-px bg-border sm:block" />

        <div className="flex items-center justify-end gap-0.5">
          <Construction view={view} onJumpCusp={() => onPreset("cusp")} />
          <Button
            variant="quiet"
            size="icon"
            onClick={onPalette}
            aria-label={`Color palette: ${PALETTE_NAMES[palette] ?? "Ember"}`}
            title={PALETTE_NAMES[palette] ?? "Ember"}
          >
            <Palette className="size-4" strokeWidth={1.75} />
          </Button>
          <Button
            variant="quiet"
            size="icon"
            onClick={() => onZoom(1 / BUTTON_ZOOM)}
            aria-label="Zoom out"
          >
            <Minus className="size-4" strokeWidth={1.75} />
          </Button>
          <Button
            variant="quiet"
            size="icon"
            onClick={() => onZoom(BUTTON_ZOOM)}
            aria-label="Zoom in"
          >
            <Plus className="size-4" strokeWidth={1.75} />
          </Button>
        </div>
      </div>
    </div>
  );
}
