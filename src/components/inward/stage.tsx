import { useCallback, useEffect, useRef, useState } from "react";
import { Tile } from "./tile";
import { ROOM_H, ROOM_W, type FsNode } from "@/lib/fs/types";
import { fitZoom } from "@/lib/fs/tree";

const DRAG_THRESHOLD = 5;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 3.2;

export type Cam = { x: number; y: number; zoom: number };

export type StageControls = {
  fit: () => void;
  zoomBy: (factor: number) => void;
};

function prefersReduced(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function lerpCam(from: Cam, to: Cam, t: number): Cam {
  const e = 1 - (1 - t) ** 3;
  return {
    x: from.x + (to.x - from.x) * e,
    y: from.y + (to.y - from.y) * e,
    zoom: from.zoom * Math.pow(to.zoom / from.zoom, e),
  };
}

type StageProps = {
  folder: FsNode;
  enterKey: number;
  onOpen: (node: FsNode) => void;
  onControls: (controls: StageControls) => void;
};

export function Stage({ folder, enterKey, onOpen, onControls }: StageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<Cam>({ x: ROOM_W / 2, y: ROOM_H / 2, zoom: 0.6 });
  const animRef = useRef<{ from: Cam; to: Cam; start: number } | null>(null);
  const dragRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const pressId = useRef<string | null>(null);
  const [, bump] = useState(0);
  const kids = folder.children ?? [];
  const kidsRef = useRef(kids);
  kidsRef.current = kids;
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;

  const paint = useCallback(() => bump((n) => n + 1), []);

  const apply = useCallback(
    (cam: Cam) => {
      camRef.current = cam;
      paint();
    },
    [paint],
  );

  const fit = useCallback(() => {
    const host = hostRef.current;
    if (!host) return;
    const r = host.getBoundingClientRect();
    const next: Cam = {
      x: ROOM_W / 2,
      y: ROOM_H / 2,
      zoom: fitZoom(r.width, r.height),
    };
    if (prefersReduced()) {
      animRef.current = null;
      apply(next);
      return;
    }
    animRef.current = { from: { ...camRef.current }, to: next, start: performance.now() };
    paint();
  }, [apply, paint]);

  const zoomBy = useCallback(
    (factor: number) => {
      animRef.current = null;
      const cam = camRef.current;
      apply({
        ...cam,
        zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, cam.zoom * factor)),
      });
    },
    [apply],
  );

  useEffect(() => {
    onControls({ fit, zoomBy });
  }, [fit, zoomBy, onControls]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const r = host.getBoundingClientRect();
    const z = fitZoom(r.width, r.height);
    camRef.current = prefersReduced()
      ? { x: ROOM_W / 2, y: ROOM_H / 2, zoom: z }
      : { x: ROOM_W / 2, y: ROOM_H / 2, zoom: z * 1.12 };
    fit();
  }, [folder.id, enterKey, fit]);

  useEffect(() => {
    let raf = 0;
    const loop = (now: number) => {
      const anim = animRef.current;
      if (anim) {
        const t = Math.min(1, (now - anim.start) / 400);
        apply(lerpCam(anim.from, anim.to, t));
        if (t >= 1) animRef.current = null;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [apply]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(host);
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = host.getBoundingClientRect();
      animRef.current = null;
      const cam = camRef.current;
      const factor = e.deltaY > 0 ? 0.92 : 1.08;
      const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, cam.zoom * factor));
      const sx = e.clientX - r.left;
      const sy = e.clientY - r.top;
      const wx = (sx - r.width / 2) / cam.zoom + cam.x;
      const wy = (sy - r.height / 2) / cam.zoom + cam.y;
      apply({
        zoom,
        x: wx - (sx - r.width / 2) / zoom,
        y: wy - (sy - r.height / 2) / zoom,
      });
    };
    host.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      host.removeEventListener("wheel", onWheel);
    };
  }, [apply, fit]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const target = (e.target as HTMLElement).closest("[data-node]");
    pressId.current = target?.getAttribute("data-node") ?? null;
    dragRef.current = { x: e.clientX, y: e.clientY, moved: false };
    hostRef.current?.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      drag.moved = true;
      animRef.current = null;
    }
    if (!drag.moved) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    const cam = camRef.current;
    apply({ ...cam, x: cam.x - dx / cam.zoom, y: cam.y - dy / cam.zoom });
  };

  const onPointerUp = () => {
    const drag = dragRef.current;
    const id = pressId.current;
    dragRef.current = null;
    pressId.current = null;
    if (drag && !drag.moved && id) {
      const node = kidsRef.current.find((k) => k.id === id);
      if (node) onOpenRef.current(node);
    }
  };

  const cam = camRef.current;
  const tx = `calc(50% - ${cam.x * cam.zoom}px)`;
  const ty = `calc(50% - ${cam.y * cam.zoom}px)`;

  return (
    <div
      ref={hostRef}
      className="inward-stage absolute inset-0 overflow-hidden touch-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div
        className="inward-room"
        style={{
          width: ROOM_W,
          height: ROOM_H,
          transform: `translate(${tx}, ${ty}) scale(${cam.zoom})`,
        }}
      >
        {kids.length === 0 ? (
          <p className="absolute top-1/2 left-1/2 w-64 -translate-x-1/2 -translate-y-1/2 text-center text-sm text-muted">
            Empty room. Make a folder or a note.
          </p>
        ) : (
          kids.map((node) => (
            <Tile
              key={`${enterKey}-${node.id}`}
              node={node}
              onOpen={(n) => onOpenRef.current(n)}
            />
          ))
        )}
      </div>
    </div>
  );
}
