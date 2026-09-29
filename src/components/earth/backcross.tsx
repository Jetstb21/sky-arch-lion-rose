import { useMemo, useState } from "react";
import {
  LOCI,
  SYNDROME,
  backcross,
  cultivated,
  founderCross,
  generationName,
  genomeStats,
  mulberry32,
  recurrentFraction,
  selfCross,
  selfPlain,
  walkBack,
  type Genome,
} from "@/lib/earth/backcross";
import { StairsPanel } from "./stairs";
import { cn } from "@/lib/utils";

const EXPECTED = [0, 1, 2, 3, 4, 5, 6];

export function BackcrossPanel() {
  const [walk, setWalk] = useState(true);
  const [stairs, setStairs] = useState(false);
  const [seed, setSeed] = useState(7);
  const rand = useMemo(() => mulberry32(seed), [seed]);
  const [genome, setGenome] = useState<Genome>(() => cultivated());
  const [parentKept, setParentKept] = useState(true);
  const stats = genomeStats(genome);
  const expected = recurrentFraction(Math.max(genome.backcrosses - (walk ? 1 : 0), 0));
  const wildPercent = walk ? stats.recurrent : stats.recurrent;

  return (
    <div className="pointer-events-auto w-full max-w-md rounded-xl bg-overlay p-3 shadow-border">
      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => {
            setStairs(false);
            setWalk(false);
            setSeed((s) => s + 1);
            setGenome(founderCross());
            setParentKept(true);
          }}
          className={cn("h-11 rounded-md px-3 text-xs", !walk && !stairs ? "bg-accent text-bg" : "bg-fg/8 text-fg")}
        >
          Hold
        </button>
        <button
          type="button"
          onClick={() => {
            setStairs(false);
            setWalk(true);
            setSeed((s) => s + 1);
            setGenome(cultivated());
            setParentKept(true);
          }}
          className={cn("h-11 rounded-md px-3 text-xs", walk && !stairs ? "bg-accent text-bg" : "bg-fg/8 text-fg")}
        >
          Walk back
        </button>
        <button
          type="button"
          onClick={() => setStairs(true)}
          className={cn("h-11 rounded-md px-3 text-xs", stairs ? "bg-accent text-bg" : "bg-fg/8 text-fg")}
        >
          Stairs
        </button>
      </div>
      {stairs ? (
        <div className="mt-2">
          <StairsPanel />
        </div>
      ) : (
        <>
      <p className="mt-2 text-xs text-fg">
        <span className="tabular-nums">{generationName(genome)}</span>
        {" · "}
        {walk ? "wild" : "recurrent"}{" "}
        <span className="tabular-nums">{Math.round(wildPercent * 1000) / 10}%</span>
        {genome.backcrosses > 0 ? (
          <>
            {" · "}
            expected <span className="tabular-nums">{Math.round(expected * 1000) / 10}%</span>
          </>
        ) : null}
      </p>
      <p className="mt-1 text-xs text-muted">
        {walk
          ? "Fixed cultivated alleles stay if you only self. The wild copy has to be alive in a parent you kept. Eight named rice genes stand in for about fifty sweeps."
          : "BC3 is 15/16, 93.75%. The 96% is BC4, 31/32. It never reaches the parent."}
      </p>
      <div className="mt-2 flex flex-wrap gap-px" aria-label="Loci">
        {Array.from({ length: LOCI }, (_, i) => {
          const a = genome.maternal[i] ?? 0;
          const b = genome.paternal[i] ?? 0;
          const cultivatedAllele = a === 1 || b === 1;
          const het = a !== b;
          return (
            <span
              key={i}
              title={i < SYNDROME.length ? SYNDROME[i] : undefined}
              className={cn(
                "h-3 w-1.5",
                i < SYNDROME.length && "ring-1 ring-fg",
                cultivatedAllele ? (het ? "bg-accent" : "bg-fg") : "bg-fg/15",
              )}
            />
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">
        {walk
          ? `${stats.syndrome} of ${SYNDROME.length} domestication loci remain. ${stats.donorLoci} loci still cultivated. ${stats.heterozygous} split.`
          : `${stats.marker ? "Marker held." : "Marker gone."} ${stats.donorLoci} loci still carry the other parent. ${stats.heterozygous} of them are split.`}
        {walk
          ? " Selecting drops the named loci. The background still comes back by halves."
          : genome.selfs > 0
            ? " Selfing does not raise the percent. The unselected loci are what fade."
            : " Each backcross returns half of what is left."}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        <button
          type="button"
          disabled={!parentKept}
          onClick={() => setGenome((g) => (walk ? walkBack(g, rand) : backcross(g, rand)))}
          className="h-11 rounded-md bg-fg/8 px-3 text-xs text-fg disabled:opacity-40"
        >
          {walk ? "To wild" : "Backcross"}
        </button>
        <button
          type="button"
          onClick={() => setGenome((g) => (walk ? selfPlain(g, rand) : selfCross(g, rand)))}
          className="h-11 rounded-md bg-fg/8 px-3 text-xs text-fg"
        >
          Self
        </button>
        <button
          type="button"
          onClick={() => setParentKept((v) => !v)}
          className={cn("h-11 rounded-md px-3 text-xs", parentKept ? "bg-accent text-bg" : "bg-fg/8 text-fg")}
        >
          {parentKept ? (walk ? "Wild parent kept" : "Parent kept") : walk ? "Wild parent gone" : "Parent gone"}
        </button>
        <button
          type="button"
          onClick={() => {
            setSeed((s) => s + 1);
            setGenome(walk ? cultivated() : founderCross());
            setParentKept(true);
          }}
          className="h-11 rounded-md bg-fg/8 px-3 text-xs text-fg"
        >
          Reset
        </button>
      </div>
      <p className="mt-2 text-xs tabular-nums text-muted">
        {EXPECTED.map((n) => `BC${n === 0 ? " (F1)" : n} ${Math.round(recurrentFraction(n) * 1000) / 10}%`).join(" · ")}
      </p>
        </>
      )}
    </div>
  );
}
