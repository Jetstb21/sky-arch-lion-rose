import { ArrowUp, FilePlus, FolderPlus, Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type HudProps = {
  title: string;
  crumb: string;
  hintVisible: boolean;
  canUp: boolean;
  onUp: () => void;
  onHome: () => void;
  onZoom: (factor: number) => void;
  onNewFolder: () => void;
  onNewNote: () => void;
};

export function Hud({
  title,
  crumb,
  hintVisible,
  canUp,
  onUp,
  onHome,
  onZoom,
  onNewFolder,
  onNewNote,
}: HudProps) {
  return (
    <div className="inward-hud pointer-events-none absolute inset-0 z-10 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-medium tracking-tight text-fg sm:text-2xl">
            {title}
          </p>
          <p className="mt-0.5 text-xs text-muted">{crumb}</p>
          <p
            className={cn(
              "mt-1 text-xs text-muted transition-[opacity,transform] duration-(--motion-slow) ease-(--ease-smooth-out)",
              hintVisible
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-1 opacity-0",
            )}
          >
            Click a room to go in · drag to pan
          </p>
        </div>
      </div>

      <div className="pointer-events-auto mx-auto flex w-full max-w-xl flex-wrap items-center gap-1 rounded-xl bg-overlay p-2 shadow-border sm:flex-nowrap sm:gap-2 sm:px-2 sm:py-1.5">
        <Button
          variant="ghost"
          size="sm"
          onClick={onHome}
          aria-label="Back to root"
          className="pr-3.5"
        >
          <RotateCcw className="size-4" strokeWidth={1.75} />
          Root
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onUp}
          disabled={!canUp}
          aria-label="Up one folder"
          className="pr-3.5"
        >
          <ArrowUp className="size-4" strokeWidth={1.75} />
          Up
        </Button>
        <div className="hidden h-6 w-px bg-border sm:block" />
        <Button variant="ghost" size="sm" onClick={onNewFolder} className="pr-3.5">
          <FolderPlus className="size-4" strokeWidth={1.75} />
          Folder
        </Button>
        <Button variant="ghost" size="sm" onClick={onNewNote} className="pr-3.5">
          <FilePlus className="size-4" strokeWidth={1.75} />
          Note
        </Button>
        <div className="ml-auto flex items-center">
          <Button variant="quiet" size="icon" onClick={() => onZoom(1 / 1.4)} aria-label="Zoom out">
            <Minus className="size-4" strokeWidth={1.75} />
          </Button>
          <Button variant="quiet" size="icon" onClick={() => onZoom(1.4)} aria-label="Zoom in">
            <Plus className="size-4" strokeWidth={1.75} />
          </Button>
        </div>
      </div>
    </div>
  );
}
