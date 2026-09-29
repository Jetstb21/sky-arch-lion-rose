import {
  TABLE_FACTOR,
  TABLE_ORIGIN,
  TABLE_UNIT,
  hypotenuseLabel,
  stackIndices,
  triangle,
} from "@/lib/earth/table";
import { complexToScreen, type FractalView } from "@/lib/fractal/presets";

type TimesProps = {
  n: number;
  view: FractalView;
  width: number;
  height: number;
};

export function TimesTable({ n, view, width, height }: TimesProps) {
  const indices = stackIndices(n);
  const to = (x: number, y: number) => complexToScreen(view, x, y, width, height);
  const axisEnd = triangle(Math.max(n, 1));
  const origin = to(TABLE_ORIGIN.x, TABLE_ORIGIN.y);
  const axisX = to(axisEnd.parallel.x, axisEnd.parallel.y);
  const factorMark = to(TABLE_ORIGIN.x + TABLE_UNIT, TABLE_ORIGIN.y - TABLE_FACTOR * TABLE_UNIT);
  const factorFoot = to(TABLE_ORIGIN.x + TABLE_UNIT, TABLE_ORIGIN.y);

  return (
    <svg
      className="times-svg"
      width={width}
      height={height}
      viewBox={`0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`}
      aria-label="Times table"
    >
      <line className="times-axis" x1={origin.x} y1={origin.y} x2={axisX.x} y2={axisX.y} />
      <line className="times-axis" x1={factorFoot.x} y1={factorFoot.y} x2={factorMark.x} y2={factorMark.y} />
      <text className="times-label" x={factorMark.x + 6} y={factorMark.y}>
        2
      </text>
      {indices.map((index) => {
        const tri = triangle(index);
        const o = to(tri.origin.x, tri.origin.y);
        const p = to(tri.parallel.x, tri.parallel.y);
        const q = to(tri.drop.x, tri.drop.y);
        const live = Math.abs(index - n) < 1e-6;
        const mid = to((tri.origin.x + tri.drop.x) / 2, (tri.origin.y + tri.drop.y) / 2);
        return (
          <g key={index} className={live ? "times-live" : "times-ghost"}>
            <line x1={o.x} y1={o.y} x2={p.x} y2={p.y} />
            <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} />
            <line x1={o.x} y1={o.y} x2={q.x} y2={q.y} />
            <path
              d={`M ${p.x - 8} ${p.y} L ${p.x - 8} ${p.y + 8} L ${p.x} ${p.y + 8}`}
            />
            {live ? (
              <>
                <text className="times-label" x={(o.x + p.x) / 2} y={o.y - 8} textAnchor="middle">
                  {tri.run}
                </text>
                <text className="times-label" x={p.x + 8} y={(p.y + q.y) / 2}>
                  {tri.product}
                </text>
                <text className="times-label" x={mid.x + 8} y={mid.y}>
                  {hypotenuseLabel(index)}
                </text>
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
