import { useRef } from "react";
import {
  AXES,
  pointOnAxis,
  valueFromPoint,
  type RadarValues,
  type TopicId,
} from "@/lib/earth/radar";
import { complexToScreen, screenToComplex, type FractalView } from "@/lib/fractal/presets";

type RadarProps = {
  view: FractalView;
  width: number;
  height: number;
  values: RadarValues;
  onChange: (id: TopicId, value: number) => void;
  onRelease: (id: TopicId) => void;
};

function polyFromValues(view: FractalView, w: number, h: number, values: RadarValues | number): string {
  return AXES.map((axis) => {
    const intensity = typeof values === "number" ? values : values[axis.id];
    const p = pointOnAxis(axis, intensity);
    const s = complexToScreen(view, p.x, p.y, w, h);
    return `${s.x},${s.y}`;
  }).join(" ");
}

export function RadarChart({ view, width, height, values, onChange, onRelease }: RadarProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragId = useRef<TopicId | null>(null);

  const project = (id: TopicId, clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const c = screenToComplex(view, clientX - rect.left, clientY - rect.top, rect.width, rect.height);
    const axis = AXES.find((a) => a.id === id);
    if (!axis) return;
    onChange(id, valueFromPoint(axis, c.x, c.y));
  };

  return (
    <svg
      ref={svgRef}
      className="radar-svg"
      width={width}
      height={height}
      viewBox={`0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`}
      aria-label="Nine-spot radar"
    >
      {[25, 50, 75, 100].map((ring) => (
        <polygon key={ring} className="radar-ring" points={polyFromValues(view, width, height, ring)} />
      ))}
      <polygon className="radar-fill" points={polyFromValues(view, width, height, values)} />
      {AXES.map((axis) => {
        const p = pointOnAxis(axis, values[axis.id]);
        const s = complexToScreen(view, p.x, p.y, width, height);
        const tip = complexToScreen(view, axis.cx, axis.cy, width, height);
        const origin = pointOnAxis(axis, 1);
        const o = complexToScreen(view, origin.x, origin.y, width, height);
        return (
          <g key={axis.id}>
            <line className="radar-axis" x1={o.x} y1={o.y} x2={tip.x} y2={tip.y} />
            <text className="radar-label" x={tip.x} y={tip.y - 16} textAnchor="middle">
              {axis.label}
            </text>
            <text className="radar-value" x={tip.x} y={tip.y + 8} textAnchor="middle">
              {values[axis.id]}
            </text>
            <circle
              className="radar-handle"
              cx={s.x}
              cy={s.y}
              r={16}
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
          </g>
        );
      })}
    </svg>
  );
}
