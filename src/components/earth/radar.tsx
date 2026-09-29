import { useRef } from "react";
import {
  RADAR_LEDGER,
  clockwiseAxes,
  folderOf,
  folderRadius,
  formatLinear,
  pointOnAxis,
  valueFromPoint,
  type RadarModel,
} from "@/lib/earth/radar";
import type { EarthFile } from "@/lib/earth/types";
import { complexToScreen, screenToComplex, type FractalView } from "@/lib/fractal/presets";

type RadarProps = {
  view: FractalView;
  width: number;
  height: number;
  model: RadarModel;
  files: EarthFile[];
  onChange: (id: string, value: number) => void;
  onRelease: (id: string) => void;
};

function polyAt(view: FractalView, w: number, h: number, model: RadarModel, ring: number): string {
  return clockwiseAxes(model.axes)
    .map((axis) => {
      const p = pointOnAxis(axis, ring);
      const s = complexToScreen(view, p.x, p.y, w, h);
      return `${s.x},${s.y}`;
    })
    .join(" ");
}

function polyFrom(view: FractalView, w: number, h: number, model: RadarModel): string {
  return clockwiseAxes(model.axes)
    .map((axis) => {
      const p = pointOnAxis(axis, model.values[axis.id] ?? 0);
      const s = complexToScreen(view, p.x, p.y, w, h);
      return `${s.x},${s.y}`;
    })
    .join(" ");
}

export function RadarChart({ view, width, height, model, files, onChange, onRelease }: RadarProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragId = useRef<string | null>(null);
  const order = clockwiseAxes(model.axes);
  const ledgerAxis = order[0];

  const project = (id: string, clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const axis = model.axes.find((item) => item.id === id);
    if (!svg || !axis) return;
    const rect = svg.getBoundingClientRect();
    const c = screenToComplex(view, clientX - rect.left, clientY - rect.top, rect.width, rect.height);
    onChange(id, valueFromPoint(axis, c.x, c.y));
  };

  return (
    <svg
      ref={svgRef}
      className="radar-svg"
      width={width}
      height={height}
      viewBox={`0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`}
      aria-label="Radar ledger"
    >
      {RADAR_LEDGER.filter((ring) => ring !== -10).map((ring) => (
        <polygon key={ring} className="radar-ring" points={polyAt(view, width, height, model, ring)} />
      ))}
      <polygon className="radar-fill" points={polyFrom(view, width, height, model)} />
      {ledgerAxis
        ? RADAR_LEDGER.map((ring) => {
            const p = pointOnAxis(ledgerAxis, ring);
            const s = complexToScreen(view, p.x, p.y, width, height);
            return (
              <text key={ring} className="radar-ledger" x={s.x + 8} y={s.y - 4}>
                {formatLinear(ring)}
              </text>
            );
          })
        : null}
      {order.map((axis) => {
        const value = model.values[axis.id] ?? 0;
        const p = pointOnAxis(axis, value);
        const s = complexToScreen(view, p.x, p.y, width, height);
        const tip = pointOnAxis(axis, RADAR_LEDGER[RADAR_LEDGER.length - 1] ?? 10);
        const origin = pointOnAxis(axis, RADAR_LEDGER[0] ?? -10);
        const tipS = complexToScreen(view, tip.x, tip.y, width, height);
        const originS = complexToScreen(view, origin.x, origin.y, width, height);
        const folder = folderOf(files, axis.id);
        const r = folderRadius(folder.volume);
        return (
          <g key={axis.id}>
            <line className="radar-axis" x1={originS.x} y1={originS.y} x2={tipS.x} y2={tipS.y} />
            <text className="radar-label" x={tipS.x} y={tipS.y - 18} textAnchor="middle">
              {axis.label}
            </text>
            <text className="radar-value" x={tipS.x} y={tipS.y - 4} textAnchor="middle">
              {formatLinear(value)}
            </text>
            <circle
              className="radar-handle"
              cx={s.x}
              cy={s.y}
              r={r}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                dragId.current = axis.id;
                e.currentTarget.setPointerCapture(e.pointerId);
                project(axis.id, e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (dragId.current !== axis.id) return;
                e.stopPropagation();
                project(axis.id, e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                dragId.current = null;
                onRelease(axis.id);
              }}
              onPointerCancel={() => {
                dragId.current = null;
              }}
            />
            {folder.excerpt ? (
              <text className="radar-excerpt" x={s.x} y={s.y + r + 14} textAnchor="middle">
                {folder.excerpt}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
