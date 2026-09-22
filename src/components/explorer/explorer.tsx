import { useCallback, useEffect, useRef, useState } from "react";
import { Hud } from "./hud";
import { MandelbrotRenderer, type RenderQuality } from "@/lib/fractal/renderer";
import {
  clampIterations,
  HOME_VIEW,
  PRESETS,
  screenToComplex,
  zoomToward,
  ZOOM_CLICK,
  type FractalView,
} from "@/lib/fractal/presets";

const DRAG_THRESHOLD = 5;
const SETTLE_MS = 70;
const ANIM_MS = 280;

type Pointer = { id: number; x: number; y: number };

type Anim = {
  from: FractalView;
  to: FractalView;
  start: number;
  duration: number;
};

type Ripple = { id: number; x: number; y: number };

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function lerpView(from: FractalView, to: FractalView, t: number): FractalView {
  const e = easeOutCubic(t);
  const logFrom = Math.log(from.scale);
  const logTo = Math.log(to.scale);
  return {
    cx: from.cx + (to.cx - from.cx) * e,
    cy: from.cy + (to.cy - from.cy) * e,
    scale: Math.exp(logFrom + (logTo - logFrom) * e),
    iterations: Math.round(from.iterations + (to.iterations - from.iterations) * e),
  };
}

type ExplorerProps = {
  onExit?: () => void;
};

export function Explorer({ onExit }: ExplorerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<MandelbrotRenderer | null>(null);
  const viewRef = useRef<FractalView>({ ...HOME_VIEW });
  const qualityRef = useRef<RenderQuality>("full");
  const dirtyRef = useRef(true);
  const rafRef = useRef(0);
  const settleRef = useRef(0);
  const animRef = useRef<Anim | null>(null);
  const pointersRef = useRef<Map<number, Pointer>>(new Map());
  const dragRef = useRef<{
    x: number;
    y: number;
    moved: boolean;
    pinching: boolean;
    pinchDist: number;
    pinchMidX: number;
    pinchMidY: number;
  } | null>(null);
  const hintTimer = useRef(0);
  const rippleId = useRef(0);

  const [hud, setHud] = useState<FractalView>({ ...HOME_VIEW });
  const [presetId, setPresetId] = useState<string | null>("home");
  const [palette, setPalette] = useState(0);
  const [hintVisible, setHintVisible] = useState(true);
  const [glError, setGlError] = useState<string | null>(null);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const hideHint = useCallback(() => {
    setHintVisible(false);
  }, []);

  const syncHud = useCallback(() => {
    setHud({ ...viewRef.current });
  }, []);

  const markDirty = useCallback((quality: RenderQuality) => {
    qualityRef.current = quality;
    dirtyRef.current = true;
  }, []);

  const kickRef = useRef<() => void>(() => {});

  const scheduleFull = useCallback(() => {
    window.clearTimeout(settleRef.current);
    settleRef.current = window.setTimeout(() => {
      markDirty("full");
      kickRef.current();
    }, SETTLE_MS);
  }, [markDirty]);

  const applyView = useCallback(
    (next: FractalView, quality: RenderQuality = "preview") => {
      viewRef.current = next;
      markDirty(quality);
      kickRef.current();
      syncHud();
      if (quality === "preview") scheduleFull();
    },
    [markDirty, scheduleFull, syncHud],
  );

  const animateTo = useCallback(
    (to: FractalView) => {
      const from = { ...viewRef.current };
      if (prefersReducedMotion()) {
        animRef.current = null;
        applyView(to, "full");
        return;
      }
      animRef.current = {
        from,
        to,
        start: performance.now(),
        duration: ANIM_MS,
      };
      markDirty("preview");
      kickRef.current();
    },
    [applyView, markDirty],
  );

  const cssSize = useCallback(() => {
    const host = hostRef.current;
    if (!host) return { w: 1, h: 1 };
    return { w: host.clientWidth, h: host.clientHeight };
  }, []);

  const eventToComplex = useCallback((clientX: number, clientY: number) => {
    const host = hostRef.current;
    if (!host) return { x: viewRef.current.cx, y: viewRef.current.cy };
    const rect = host.getBoundingClientRect();
    return screenToComplex(
      viewRef.current,
      clientX - rect.left,
      clientY - rect.top,
      rect.width,
      rect.height,
    );
  }, []);

  const zoomAt = useCallback(
    (clientX: number, clientY: number, factor: number) => {
      const p = eventToComplex(clientX, clientY);
      const next = zoomToward(viewRef.current, p.x, p.y, factor);
      setPresetId(null);
      hideHint();
      animateTo(next);
    },
    [animateTo, eventToComplex, hideHint],
  );

  const spawnRipple = useCallback((clientX: number, clientY: number) => {
    const host = hostRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const id = ++rippleId.current;
    setRipples((list) => [
      ...list.slice(-4),
      { id, x: clientX - rect.left, y: clientY - rect.top },
    ]);
    window.setTimeout(() => {
      setRipples((list) => list.filter((r) => r.id !== id));
    }, 420);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    let renderer: MandelbrotRenderer;
    try {
      renderer = new MandelbrotRenderer(canvas);
    } catch (err) {
      setGlError(err instanceof Error ? err.message : "WebGL2 is unavailable.");
      return;
    }
    rendererRef.current = renderer;
    renderer.palette = palette;

    const loop = (now: number) => {
      const anim = animRef.current;
      if (anim) {
        const t = Math.min(1, (now - anim.start) / anim.duration);
        viewRef.current = lerpView(anim.from, anim.to, t);
        dirtyRef.current = true;
        qualityRef.current = t < 1 ? "preview" : "full";
        if (t >= 1) {
          viewRef.current = anim.to;
          animRef.current = null;
          syncHud();
        } else if ((now | 0) % 2 === 0) {
          syncHud();
        }
      }
      if (dirtyRef.current) {
        dirtyRef.current = false;
        const w = host.clientWidth;
        const h = host.clientHeight;
        const quality = qualityRef.current;
        renderer.resize(w, h, quality);
        renderer.render(viewRef.current, quality);
      }
      if (animRef.current || dirtyRef.current) {
        rafRef.current = requestAnimationFrame(loop);
      } else {
        rafRef.current = 0;
      }
    };

    kickRef.current = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(loop);
    };
    kickRef.current();

    const ro = new ResizeObserver(() => {
      markDirty("preview");
      kickRef.current();
      scheduleFull();
    });
    ro.observe(host);

    return () => {
      kickRef.current = () => {};
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      window.clearTimeout(settleRef.current);
      ro.disconnect();
      renderer.dispose();
      rendererRef.current = null;
    };
    // Init once; palette updates are applied in a separate effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const r = rendererRef.current;
    if (!r) return;
    r.palette = palette;
    markDirty("full");
    kickRef.current();
  }, [palette, markDirty]);

  useEffect(() => {
    hintTimer.current = window.setTimeout(() => setHintVisible(false), 7000);
    return () => window.clearTimeout(hintTimer.current);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      hideHint();
      setPresetId(null);
      animRef.current = null;
      const factor = Math.exp(-event.deltaY * 0.0016);
      const p = eventToComplex(event.clientX, event.clientY);
      applyView(zoomToward(viewRef.current, p.x, p.y, factor), "preview");
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button === 1) return;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        /* synthetic or inactive pointer */
      }
      pointersRef.current.set(event.pointerId, {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      });
      const pts = [...pointersRef.current.values()];
      if (pts.length === 2) {
        const a = pts[0];
        const b = pts[1];
        if (!a || !b) return;
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        dragRef.current = {
          x: event.clientX,
          y: event.clientY,
          moved: true,
          pinching: true,
          pinchDist: dist || 1,
          pinchMidX: (a.x + b.x) / 2,
          pinchMidY: (a.y + b.y) / 2,
        };
        animRef.current = null;
      } else {
        dragRef.current = {
          x: event.clientX,
          y: event.clientY,
          moved: false,
          pinching: false,
          pinchDist: 0,
          pinchMidX: 0,
          pinchMidY: 0,
        };
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!pointersRef.current.has(event.pointerId)) return;
      pointersRef.current.set(event.pointerId, {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      });
      const drag = dragRef.current;
      if (!drag) return;
      const pts = [...pointersRef.current.values()];
      if (pts.length >= 2 && drag.pinching) {
        const a = pts[0];
        const b = pts[1];
        if (!a || !b) return;
        const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        const factor = dist / drag.pinchDist;
        const p = eventToComplex(midX, midY);
        hideHint();
        setPresetId(null);
        animRef.current = null;
        applyView(zoomToward(viewRef.current, p.x, p.y, factor), "preview");
        drag.pinchDist = dist;
        drag.pinchMidX = midX;
        drag.pinchMidY = midY;
        drag.moved = true;
        return;
      }
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      hideHint();
      setPresetId(null);
      animRef.current = null;
      const { w, h } = cssSize();
      const m = Math.min(w, h);
      const view = viewRef.current;
      applyView(
        {
          ...view,
          cx: view.cx - (dx / (m / 2)) * view.scale,
          cy: view.cy + (dy / (m / 2)) * view.scale,
        },
        "preview",
      );
      drag.x = event.clientX;
      drag.y = event.clientY;
      canvas.style.cursor = "grabbing";
    };

    const endPointer = (event: PointerEvent) => {
      const drag = dragRef.current;
      pointersRef.current.delete(event.pointerId);
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch {
        /* already released */
      }
      if (pointersRef.current.size === 0) {
        canvas.style.cursor = "grab";
        if (drag && !drag.moved && !drag.pinching) {
          const factor =
            event.button === 2 || event.shiftKey ? 1 / ZOOM_CLICK : ZOOM_CLICK;
          spawnRipple(event.clientX, event.clientY);
          zoomAt(event.clientX, event.clientY, factor);
        } else {
          scheduleFull();
        }
        dragRef.current = null;
      } else if (pointersRef.current.size === 1 && drag) {
        const remaining = [...pointersRef.current.values()][0];
        if (!remaining) return;
        drag.pinching = false;
        drag.moved = true;
        drag.x = remaining.x;
        drag.y = remaining.y;
      }
    };

    const onContextMenu = (event: Event) => event.preventDefault();

    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("contextmenu", onContextMenu);

    return () => {
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endPointer);
      canvas.removeEventListener("pointercancel", endPointer);
      canvas.removeEventListener("contextmenu", onContextMenu);
    };
  }, [
    applyView,
    cssSize,
    eventToComplex,
    hideHint,
    scheduleFull,
    spawnRipple,
    zoomAt,
  ]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      const view = viewRef.current;
      const { w, h } = cssSize();
      const step = view.scale * 0.18;
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        setPresetId(null);
        animateTo(zoomToward(view, view.cx, view.cy, ZOOM_CLICK));
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        setPresetId(null);
        animateTo(zoomToward(view, view.cx, view.cy, 1 / ZOOM_CLICK));
      } else if (event.key === "0" || event.key === "r" || event.key === "R") {
        event.preventDefault();
        setPresetId("home");
        animateTo({ ...HOME_VIEW, iterations: view.iterations });
      } else if (event.key === "ArrowLeft") {
        applyView({ ...view, cx: view.cx - step }, "preview");
        setPresetId(null);
      } else if (event.key === "ArrowRight") {
        applyView({ ...view, cx: view.cx + step }, "preview");
        setPresetId(null);
      } else if (event.key === "ArrowUp") {
        applyView({ ...view, cy: view.cy + step }, "preview");
        setPresetId(null);
      } else if (event.key === "ArrowDown") {
        applyView({ ...view, cy: view.cy - step }, "preview");
        setPresetId(null);
      } else if (event.key === "[") {
        applyView(
          { ...view, iterations: clampIterations(view.iterations - 32) },
          "full",
        );
      } else if (event.key === "]") {
        applyView(
          { ...view, iterations: clampIterations(view.iterations + 32) },
          "full",
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [animateTo, applyView, cssSize]);

  const onReset = useCallback(() => {
    setPresetId("home");
    hideHint();
    animateTo({ ...HOME_VIEW });
  }, [animateTo, hideHint]);

  const onPreset = useCallback(
    (id: string) => {
      const preset = PRESETS.find((p) => p.id === id);
      if (!preset) return;
      setPresetId(id);
      hideHint();
      animateTo({
        cx: preset.cx,
        cy: preset.cy,
        scale: preset.scale,
        iterations: preset.iterations,
      });
    },
    [animateTo, hideHint],
  );

  const onIterations = useCallback(
    (n: number) => {
      applyView({ ...viewRef.current, iterations: clampIterations(n) }, "full");
    },
    [applyView],
  );

  const onZoom = useCallback(
    (factor: number) => {
      const view = viewRef.current;
      setPresetId(null);
      hideHint();
      animateTo(zoomToward(view, view.cx, view.cy, factor));
    },
    [animateTo, hideHint],
  );

  const onPalette = useCallback(() => {
    setPalette((p) => (p + 1) % 3);
  }, []);

  return (
    <div
      ref={hostRef}
      className="relative h-dvh w-full cursor-grab overflow-hidden bg-bg select-none touch-none"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full cursor-grab"
        aria-label="Mandelbrot set"
      />
      {ripples.map((r) => (
        <span
          key={r.id}
          className="pointer-events-none absolute size-10 rounded-full border border-fg/50"
          style={{
            left: r.x,
            top: r.y,
            animation: "zoom-mark var(--motion-emphasis) var(--ease-out) forwards",
          }}
        />
      ))}
      <Hud
        view={hud}
        presetId={presetId}
        palette={palette}
        hintVisible={hintVisible}
        onReset={onReset}
        onPreset={onPreset}
        onIterations={onIterations}
        onZoom={onZoom}
        onPalette={onPalette}
        onExit={onExit}
      />
      {glError ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-bg px-6 text-center">
          <p className="max-w-sm text-sm text-muted">{glError}</p>
        </div>
      ) : null}
    </div>
  );
}
