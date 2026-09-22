import * as Dialog from "@radix-ui/react-dialog";
import { FunctionSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CATALAN_SEQ,
  catalanGeneratingFunction,
  catalanPrefixMatches,
  formatComplex,
  formatPolyPrefix,
  iterateOrbit,
} from "@/lib/fractal/catalan";
import { formatCoord, type FractalView } from "@/lib/fractal/presets";

const POLY_ROWS = [1, 2, 3, 4, 5, 6] as const;

type ConstructionProps = {
  view: FractalView;
  onJumpCusp: () => void;
};

export function Construction({ view, onJumpCusp }: ConstructionProps) {
  const c = { re: view.cx, im: view.cy };
  const gf = catalanGeneratingFunction(c);
  const orbit = iterateOrbit(c, 8);
  const allMatch = POLY_ROWS.every((n) => catalanPrefixMatches(n));

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button
          variant="quiet"
          size="icon"
          aria-label="Construction and Catalan numbers"
          title="Construction"
        >
          <FunctionSquare className="size-4" strokeWidth={1.75} />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="construction-overlay" />
        <Dialog.Content className="construction-dialog">
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="font-display text-xl font-medium tracking-tight">
              The construction
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="quiet" size="icon" aria-label="Close" className="size-11 shrink-0">
                <X className="size-4" strokeWidth={1.75} />
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-2 text-sm leading-normal text-muted">
            Every pixel iterates z → z² + c from z = 0. The algebra of those
            iterates is the Catalan generating function.
          </Dialog.Description>

          <section className="mt-5 rounded-lg bg-surface-raised p-4">
            <h3 className="text-xs font-medium text-muted">Recurrence</h3>
            <p className="mt-2 font-sans text-sm tabular-nums text-fg">
              z₀ = 0, &nbsp; zₙ₊₁ = zₙ² + c
            </p>
            <p className="mt-2 text-sm leading-normal text-muted">
              c is in the set when the orbit stays bounded. That is exactly what
              the renderer tests, with smooth coloring on escape.
            </p>
          </section>

          <section className="mt-4 rounded-lg bg-surface-raised p-4">
            <h3 className="text-xs font-medium text-muted">Catalan numbers</h3>
            <p className="mt-2 text-sm leading-normal text-muted">
              Cₙ = 1/(n+1) · (2n choose n). Each polynomial zₙ agrees with the
              Catalan series through degree n
              {allMatch ? " — checked for n = 1…6." : "."}
            </p>
            <p className="mt-3 font-sans text-sm tabular-nums text-fg">
              {CATALAN_SEQ.slice(0, 10).map((v, i) => (
                <span key={i}>
                  {i > 0 ? ", " : ""}
                  {v}
                </span>
              ))}
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-fg">
              {POLY_ROWS.map((n) => {
                const { catalan, extra } = formatPolyPrefix(n);
                return (
                  <li key={n} className="leading-snug">
                    <span className="text-muted">z{n} = </span>
                    {catalan}
                    {extra ? <span className="text-muted"> + {extra}</span> : null}
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-sm leading-normal text-muted">
              The limit is the fixed point (1 − √(1 − 4c)) / 2 = Σ Cₙ₋₁ cⁿ,
              which converges for |c| ≤ 1/4 — the cardioid cusp.
            </p>
          </section>

          <section className="mt-4 rounded-lg bg-surface-raised p-4">
            <h3 className="text-xs font-medium text-muted">At this view</h3>
            <p className="mt-2 font-sans text-sm tabular-nums text-fg">
              c = {formatCoord(view.cx)}
              {view.cy === 0 ? "" : ` ${view.cy < 0 ? "−" : "+"} ${formatCoord(Math.abs(view.cy))} i`}
            </p>
            <p className="mt-1 text-sm text-muted">
              Catalan GF &nbsp;
              <span className="tabular-nums text-fg">{formatComplex(gf)}</span>
            </p>
            <p className="mt-3 text-xs font-medium text-muted">Orbit |zₙ|</p>
            <p className="mt-1 font-sans text-sm tabular-nums text-fg">
              {orbit.mag
                .map((m, i) => `z${i + 1} ${m.toFixed(3)}`)
                .join(" · ")}
            </p>
            <p className="mt-2 text-sm text-muted">
              {orbit.escapedAt
                ? `Escaped at step ${orbit.escapedAt}.`
                : "Still bounded after 8 steps."}
            </p>
            <Dialog.Close asChild>
              <Button variant="ghost" size="sm" className="mt-3 px-3" onClick={onJumpCusp}>
                Jump to the cusp
              </Button>
            </Dialog.Close>
          </section>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
