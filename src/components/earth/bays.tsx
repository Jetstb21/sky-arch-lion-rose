import { useRef } from "react";
import { formatMonth, monthKey } from "@/lib/earth/calendar";
import { dayKey } from "@/lib/earth/cluster";
import type { EarthFile } from "@/lib/earth/types";
import { complexToScreen, type FractalView } from "@/lib/fractal/presets";

type BayDot = {
  id: string;
  label: string;
  cx: number;
  cy: number;
};

type BayRingProps = {
  files: EarthFile[];
  view: FractalView;
  width: number;
  height: number;
  onOpen: (cx: number, cy: number, scale: number) => void;
};

function dotsFor(files: EarthFile[], far: boolean): BayDot[] {
  const groups = new Map<string, EarthFile[]>();
  for (const file of files) {
    const id = far ? monthKey(file.createdAt) : dayKey(file.createdAt);
    const list = groups.get(id) ?? [];
    list.push(file);
    groups.set(id, list);
  }
  return [...groups.entries()].map(([id, list]) => {
    const cx = list.reduce((sum, file) => sum + file.cx, 0) / list.length;
    const cy = list.reduce((sum, file) => sum + file.cy, 0) / list.length;
    return { id, label: far ? formatMonth(id).split(" ")[0] ?? id : id.slice(5), cx, cy };
  });
}

export function BayRing({ files, view, width, height, onOpen }: BayRingProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const home = useRef<BayDot | null>(null);
  const far = view.scale >= 0.9;
  const dots = dotsFor(files, far);

  const toLocal = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: clientX, y: clientY };
    const rect = svg.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  return (
    <svg
      ref={svgRef}
      className="radar-svg"
      width={width}
      height={height}
      viewBox={`0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`}
      aria-label="Bays"
    >
      {dots.map((dot) => {
        const s = complexToScreen(view, dot.cx, dot.cy, width, height);
        return (
          <g key={dot.id} className="bay-dot">
            <circle
              className="bay-handle"
              cx={s.x}
              cy={s.y}
              r={far ? 11 : 8}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                home.current = dot;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerUp={(e) => {
                const target = home.current;
                home.current = null;
                if (!target) return;
                e.stopPropagation();
                const local = toLocal(e.clientX, e.clientY);
                const center = Math.hypot(local.x - width / 2, local.y - height / 2);
                const stayed = Math.hypot(local.x - s.x, local.y - s.y) < 18;
                if (stayed || center < Math.min(width, height) * 0.28) {
                  onOpen(target.cx, target.cy, far ? 0.18 : 0.05);
                }
              }}
            />
            <text className="bay-label" x={s.x} y={s.y - 16} textAnchor="middle">
              {dot.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
