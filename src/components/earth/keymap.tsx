import { YEAR_KEYS, shadowPair, stationEntry } from "@/lib/earth/keys";
import { triangle } from "@/lib/earth/table";
import { complexToScreen, type FractalView } from "@/lib/fractal/presets";

type KeyMapProps = {
  view: FractalView;
  width: number;
  height: number;
  selected: number;
  onSelect: (n: number) => void;
};

/** The year is the first hypotenuse. October starts it. September is the end. */
export function KeyMap({ view, width, height, selected, onSelect }: KeyMapProps) {
  const tri = triangle(1);
  const to = (x: number, y: number) => complexToScreen(view, x, y, width, height);
  const seats = YEAR_KEYS.filter((key) => key.n >= 1);
  const at = (n: number) => {
    const t = n / 12;
    return to(
      tri.origin.x + (tri.drop.x - tri.origin.x) * t,
      tri.origin.y + (tri.drop.y - tri.origin.y) * t,
    );
  };
  const pair = shadowPair();
  const low = pair ? stationEntry(pair.low) : null;
  const high = pair ? stationEntry(pair.high) : null;
  const chord = low && high ? { a: at(low.n), b: at(high.n) } : null;
  return (
    <svg
      className="times-svg"
      width={width}
      height={height}
      viewBox={`0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`}
      aria-label="Catalan year on the diagonal"
    >
      {chord && low && high ? (
        <g>
          <line
            className="times-axis"
            strokeDasharray="4 4"
            x1={chord.a.x}
            y1={chord.a.y}
            x2={chord.b.x}
            y2={chord.b.y}
          />
          <text className="times-label" x={(chord.a.x + chord.b.x) / 2 + 8} y={(chord.a.y + chord.b.y) / 2}>
            {pair?.low} ↔ {pair?.high}
          </text>
        </g>
      ) : null}
      {seats.map((key) => {
        const p = at(key.n);
        const entry = key.primes.filter((prime) => stationEntry(prime)?.n === key.n);
        const live = key.n === selected || key.end;
        return (
          <g key={key.n} className="pointer-events-auto cursor-pointer" onClick={() => onSelect(key.n)}>
            <circle
              cx={p.x}
              cy={p.y}
              r={key.end ? 7 : live ? 5 : 3.5}
              className={key.end || key.n === selected ? "key-end" : "key-seat"}
            />
            {entry.length || key.end || key.n === selected ? (
              <text className="times-label" x={p.x + 10} y={p.y - 8}>
                {key.monthName?.slice(0, 3)}
                {entry.length ? ` · ${entry.join(" ")}` : ""}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
