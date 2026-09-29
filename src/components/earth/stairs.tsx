import { useState } from "react";
import { cn } from "@/lib/utils";

const STEPS = ["Warm", "Mild", "Cool", "Cold"] as const;

const MAIZE_FLOWER = [
  "Short-day, late. Balsas teosinte and early maize.",
  "Still tropical. The ear is already a selected organ, not a climate one.",
  "Long days start to matter. Flowering has to move earlier.",
  "ZmCCT and Vgt1. Early flower so frost does not take it. The cob does not grow from this.",
] as const;

const CANNABIS_FLOWER = [
  "A long season. More stem, not a bigger stored flower.",
  "East Asian Neolithic range. The ancestor of the crop sits near here.",
  "North-west China, about 12,000 years ago. Closest living plants are feral, and the wild parent is extinct.",
  "A shorter season. The plant finishes sooner. Flower mass does not come from the cold.",
] as const;

export function StairsPanel() {
  const [maize, setMaize] = useState(0);
  const [cannabis, setCannabis] = useState(2);
  const [harvest, setHarvest] = useState(false);
  const stepBoth = (dir: -1 | 1) => {
    const clamp = (n: number) => Math.max(0, Math.min(STEPS.length - 1, n + dir));
    setMaize(clamp);
    setCannabis(clamp);
  };

  return (
    <div>
      <p className="text-xs text-fg">Two stairs. They do not become one cross.</p>
      <p className="mt-1 text-xs text-muted">
        Corn is a tropical grass. Cannabis is a temperate herb from East Asia. Same century is not the same place, and the same climate is not a pairing.
      </p>
      <Stair name="Maize" step={maize} note={MAIZE_FLOWER[maize] ?? ""} organ={harvest ? "Large ear" : "Small hard ear"} />
      <Stair name="Cannabis" step={cannabis} note={CANNABIS_FLOWER[cannabis] ?? ""} organ={harvest ? "Selected flower or fiber" : "Feral flower"} />
      <div className="mt-2 flex flex-wrap gap-1">
        <button type="button" onClick={() => stepBoth(-1)} className="h-11 rounded-md bg-fg/8 px-3 text-xs text-fg">
          Warmer
        </button>
        <button type="button" onClick={() => stepBoth(1)} className="h-11 rounded-md bg-fg/8 px-3 text-xs text-fg">
          Colder
        </button>
        <button
          type="button"
          onClick={() => setHarvest((v) => !v)}
          className={cn("h-11 rounded-md px-3 text-xs", harvest ? "bg-accent text-bg" : "bg-fg/8 text-fg")}
        >
          {harvest ? "Harvest selected" : "No harvest selection"}
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">
        Cold moves the flowering clock. The ear and the flower get large only on the harvest switch, and each plant does that alone. Walking both back lands maize in warm Mexico about 9,000 years ago and cannabis in cool East Asia about 12,000. They do not meet.
      </p>
    </div>
  );
}

function Stair({ name, step, note, organ }: { name: string; step: number; note: string; organ: string }) {
  return (
    <div className="mt-2">
      <p className="text-xs text-fg">
        {name} · {STEPS[step]} · {organ}
      </p>
      <div className="mt-1 flex gap-1">
        {STEPS.map((label, i) => (
          <span
            key={label}
            className={cn("h-3 flex-1 rounded-sm", i <= step ? "bg-accent" : "bg-fg/15")}
          />
        ))}
      </div>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </div>
  );
}
