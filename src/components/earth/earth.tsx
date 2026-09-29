import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { EarthHud } from "./hud";
import { Overlay } from "./overlay";
import { BayRing } from "./bays";
import { Peninsula } from "./peninsula";
import { KeysPanel } from "./keys";
import { BackcrossPanel } from "./backcross";
import { KeyMap } from "./keymap";
import { MandelbrotRenderer, type RenderQuality } from "@/lib/fractal/renderer";
import {
  clampIterations,
  HOME_VIEW,
  screenToComplex,
  zoomToward,
  ZOOM_CLICK,
  type FractalView,
} from "@/lib/fractal/presets";
import {
  buildMarks,
  filesForQuery,
  hitMark,
  markForDay,
  nearestMark,
  searchDays,
  viewForMark,
} from "@/lib/earth/cluster";
import { loadEarth, saveEarth } from "@/lib/earth/store";
import { EARTH_SEED } from "@/lib/earth/seed";
import { volumeOf, fileRadius, toneFor, type EarthFile } from "@/lib/earth/types";
import { TimesTable } from "./times";
import { YEAR_KEYS, tableIndexForKey } from "@/lib/earth/keys";
import { peninsulaCards, prepareBay, seatWriting } from "@/lib/earth/bay";
import { frameTriangle, stepIndex, tableEquation } from "@/lib/earth/table";
import {
  addSpoke,
  harvest,
  loadRadar,
  saveRadar,
  type RadarModel,
  type TopicId,
} from "@/lib/earth/radar";

const DRAG_THRESHOLD = 5;
const SETTLE_MS = 70;
const ANIM_MS = 320;
const OPEN_FILL = 0.36;

type Pointer = { id: number; x: number; y: number };
type Anim = { from: FractalView; to: FractalView; start: number; duration: number };

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function lerpView(from: FractalView, to: FractalView, t: number): FractalView {
  const e = easeOutCubic(t);
  return {
    cx: from.cx + (to.cx - from.cx) * e,
    cy: from.cy + (to.cy - from.cy) * e,
    scale: Math.exp(Math.log(from.scale) + (Math.log(to.scale) - Math.log(from.scale)) * e),
    iterations: Math.round(from.iterations + (to.iterations - from.iterations) * e),
  };
}

function itersFor(scale: number): number {
  const zoom = Math.max(1, HOME_VIEW.scale / scale);
  return clampIterations(200 + Math.log10(zoom) * 110);
}

export function Earth() {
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
  } | null>(null);
  const filesRef = useRef<EarthFile[]>(EARTH_SEED);
  const placingRef = useRef(false);
  const queryRef = useRef("");
  const radarRef = useRef<RadarModel>(loadRadar());
  const sizeRef = useRef({ w: 1, h: 1 });
  const kickRef = useRef<() => void>(() => {});

  const [hud, setHud] = useState<FractalView>({ ...HOME_VIEW });
  const [size, setSize] = useState({ w: 1, h: 1 });
  const [files, setFiles] = useState<EarthFile[]>(EARTH_SEED);
  const [ready, setReady] = useState(false);
  const [hintVisible, setHintVisible] = useState(true);
  const [glError, setGlError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [placeTopic, setPlaceTopic] = useState<TopicId>("algo");
  const [query, setQuery] = useState("");
  const [radar, setRadar] = useState<RadarModel>(() => loadRadar());
  const [tableN, setTableN] = useState(1);
  const [keysOpen, setKeysOpen] = useState(false);
  const [crossOpen, setCrossOpen] = useState(false);
  const [keyN, setKeyN] = useState(12);
  const [compare, setCompare] = useState<EarthFile | null>(null);

  filesRef.current = files;
  placingRef.current = placing;
  queryRef.current = query;
  radarRef.current = radar;

  useEffect(() => {
    setFiles(prepareBay(loadEarth()));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveEarth(files);
  }, [files, ready]);

  useEffect(() => {
    saveRadar(radar);
  }, [radar]);

  const hideHint = useCallback(() => setHintVisible(false), []);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const next = { w: host.clientWidth, h: host.clientHeight };
    if (next.w < 2 || next.h < 2) return;
    sizeRef.current = next;
    setSize(next);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setHintVisible(false), 6000);
    return () => window.clearTimeout(t);
  }, []);

  const syncHud = useCallback(() => {
    setHud({ ...viewRef.current });
    const host = hostRef.current;
    if (host) {
      const next = { w: host.clientWidth, h: host.clientHeight };
      sizeRef.current = next;
      setSize(next);
    }
  }, []);

  const markDirty = useCallback((quality: RenderQuality) => {
    qualityRef.current = quality;
    dirtyRef.current = true;
  }, []);

  const scheduleFull = useCallback(() => {
    window.clearTimeout(settleRef.current);
    settleRef.current = window.setTimeout(() => {
      markDirty("full");
      kickRef.current();
    }, SETTLE_MS);
  }, [markDirty]);

  const applyView = useCallback(
    (next: FractalView, quality: RenderQuality = "preview") => {
      const withIter = { ...next, iterations: itersFor(next.scale) };
      viewRef.current = withIter;
      markDirty(quality);
      kickRef.current();
      syncHud();
      if (quality === "preview") scheduleFull();
    },
    [markDirty, scheduleFull, syncHud],
  );

  const animateTo = useCallback(
    (to: FractalView) => {
      const target = { ...to, iterations: itersFor(to.scale) };
      if (prefersReducedMotion()) {
        animRef.current = null;
        applyView(target, "full");
        return;
      }
      animRef.current = {
        from: { ...viewRef.current },
        to: target,
        start: performance.now(),
        duration: ANIM_MS,
      };
      markDirty("preview");
      kickRef.current();
    },
    [applyView, markDirty],
  );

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
        renderer.resize(w, h, qualityRef.current);
        renderer.render(viewRef.current, qualityRef.current);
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
      syncHud();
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
  }, [markDirty, scheduleFull, syncHud]);

  const plant = useCallback(
    (cx: number, cy: number) => {
      const nextSeq = filesRef.current.reduce((m, f) => Math.max(m, f.seq), 0) + 1;
      const file: EarthFile = {
        seq: nextSeq,
        createdAt: Date.now(),
        name: `#${nextSeq}`,
        category: toneFor(placeTopic),
        topic: placeTopic,
        body: "",
        cx,
        cy,
        volume: volumeOf(""),
      };
      setFiles((list) => [...list, file]);
      setPlacing(false);
      animateTo({
        cx,
        cy,
        scale: Math.max(0.04 / 0.42, 0.00008),
        iterations: itersFor(0.04 / 0.42),
      });
    },
    [animateTo, placeTopic],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      hideHint();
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
        /* ignore */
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
        dragRef.current = {
          x: event.clientX,
          y: event.clientY,
          moved: true,
          pinching: true,
          pinchDist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        };
        animRef.current = null;
      } else {
        dragRef.current = {
          x: event.clientX,
          y: event.clientY,
          moved: false,
          pinching: false,
          pinchDist: 0,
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
        animRef.current = null;
        applyView(zoomToward(viewRef.current, p.x, p.y, factor), "preview");
        drag.pinchDist = dist;
        drag.moved = true;
        return;
      }
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      hideHint();
      animRef.current = null;
      const { w, h } = sizeRef.current;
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
        /* ignore */
      }
      if (pointersRef.current.size === 0) {
        canvas.style.cursor = "grab";
        if (drag && !drag.moved && !drag.pinching) {
          hideHint();
          const p = eventToComplex(event.clientX, event.clientY);
          if (placingRef.current) {
            plant(p.x, p.y);
          } else {
            const { w, h } = sizeRef.current;
            const visible = filesForQuery(
              harvest(filesRef.current, radarRef.current),
              queryRef.current,
            );
            const marks = buildMarks(visible, viewRef.current, w, h);
            const hit = hitMark(marks, p.x, p.y);
            if (hit) {
              animateTo(viewForMark(hit, viewRef.current.iterations));
            } else {
              const factor =
                event.button === 2 || event.shiftKey ? 1 / ZOOM_CLICK : ZOOM_CLICK;
              animateTo(zoomToward(viewRef.current, p.x, p.y, factor));
            }
          }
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
  }, [animateTo, applyView, eventToComplex, hideHint, plant, scheduleFull]);

  useEffect(() => {
    if (!ready) return;
    let last = performance.now();
    const mark = () => {
      last = performance.now();
    };
    window.addEventListener("pointerdown", mark);
    window.addEventListener("keydown", mark);
    window.addEventListener("wheel", mark, { passive: true });
    let timer = 0;
    const tick = () => {
      timer = window.setTimeout(tick, 900);
      if (performance.now() - last < 1600) return;
      setFiles((list) => {
        const next = list.find((file) => file.lineal == null);
        if (!next) return list;
        const seated = seatWriting(next);
        return list.map((file) => (file.seq === next.seq ? seated : file));
      });
    };
    timer = window.setTimeout(tick, 900);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", mark);
      window.removeEventListener("keydown", mark);
      window.removeEventListener("wheel", mark);
    };
  }, [ready]);

  const harvested = harvest(files, radar);
  const visible = filesForQuery(harvested, query);
  const marks = buildMarks(visible, hud, size.w, size.h);
  const focus = nearestMark(marks, hud.cx, hud.cy);
  const hits = searchDays(harvested, query);
  const ppu = Math.min(size.w, size.h) / 2 / Math.max(hud.scale, 1e-12);
  const liveThreshold = Math.min(size.w, size.h) * OPEN_FILL;
  let liveSeq: number | null = null;
  let liveDist = Infinity;
  for (const m of marks) {
    if (m.kind !== "file" || !m.file) continue;
    const px = m.r * ppu * 2;
    const dist = Math.hypot(m.cx - hud.cx, m.cy - hud.cy);
    if (px >= liveThreshold && dist < m.r * 1.6 && dist < liveDist) {
      liveSeq = m.file.seq;
      liveDist = dist;
    }
  }

  const onPatch = (seq: number, patch: Partial<EarthFile>) => {
    setFiles((list) =>
      list.map((f) =>
        f.seq === seq
          ? {
              ...f,
              ...patch,
              volume: patch.body != null ? volumeOf(patch.body) : f.volume,
              lineal: patch.body != null && patch.body !== f.body ? undefined : f.lineal,
            }
          : f,
      ),
    );
  };

  return (
    <div
      ref={hostRef}
      className="relative h-dvh w-full cursor-grab overflow-hidden bg-bg select-none touch-none"
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full cursor-grab" aria-label="Mandelbrot earth" />
      {hud.scale >= 0.55 ? (
        <BayRing
          files={visible}
          view={hud}
          width={size.w}
          height={size.h}
          onOpen={(cx, cy, scale) => {
            animateTo({ cx, cy, scale, iterations: itersFor(scale) });
            hideHint();
          }}
        />
      ) : null}
      {keysOpen ? <TimesTable n={tableN} view={hud} width={size.w} height={size.h} /> : null}
      {crossOpen ? (
        <div className="pointer-events-none absolute top-24 left-3 z-20 w-[min(100%-1.5rem,28rem)]">
          <BackcrossPanel />
        </div>
      ) : null}
      {keysOpen ? (
        <KeyMap
          view={hud}
          width={size.w}
          height={size.h}
          selected={keyN}
          onSelect={(n) => {
            setKeyN(n);
            const index = tableIndexForKey(YEAR_KEYS[n]?.value ?? 0);
            if (index == null) return;
            const framed = frameTriangle(index, 0);
            setTableN(index);
            animateTo({ ...framed, iterations: itersFor(framed.scale) });
          }}
        />
      ) : null}
      <Overlay
        marks={marks}
        view={hud}
        width={size.w}
        height={size.h}
        liveSeq={liveSeq}
        compare={compare}
        pulls={visible.filter((file) => file.seq !== liveSeq)}
        onPatch={onPatch}
        onCompare={setCompare}
      />
      {hud.scale < 0.55 && focus && (focus.kind === "day" || focus.kind === "file") ? (
        <Peninsula
          day={focus.day}
          cards={peninsulaCards(visible, focus.day)}
          compare={compare}
          onCompare={setCompare}
          onFly={(file) => {
            const scale = Math.max(fileRadius(file.volume) / 0.42, 0.02);
            animateTo({
              cx: file.cx,
              cy: file.cy,
              scale,
              iterations: itersFor(scale),
            });
          }}
          onJump={() => {
            const view = viewRef.current;
            animateTo({ ...view, cy: -view.cy });
          }}
        />
      ) : null}
      {keysOpen ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-28 z-20 mx-auto w-full max-w-3xl px-3">
          <KeysPanel
            selected={keyN}
            onSelect={(n) => {
              setKeyN(n);
              const index = tableIndexForKey(YEAR_KEYS[n]?.value ?? 0);
              if (index == null) return;
              const framed = frameTriangle(index, 0);
              setTableN(index);
              animateTo({ ...framed, iterations: itersFor(framed.scale) });
            }}
          />
        </div>
      ) : null}
      <EarthHud
        hintVisible={hintVisible}
        placing={placing}
        placeTopic={placeTopic}
        radar={radar}
        focus={focus}
        query={query}
        hits={hits}
        onQuery={setQuery}
        onHit={(day) => {
          const next = markForDay(visible, day, viewRef.current.iterations);
          if (next) animateTo(next);
        }}
        onEarth={() => {
          setQuery("");
          animateTo({ ...HOME_VIEW });
        }}
        onTogglePlace={() => {
          setPlacing((v) => !v);
          hideHint();
        }}
        onPlaceTopic={setPlaceTopic}
        onAddDot={() => {
          setRadar((prev) => addSpoke(prev));
          hideHint();
        }}
        tableLabel={tableEquation(tableN)}
        onTable={(dir) => {
          const next = stepIndex(tableN, dir);
          const framed = frameTriangle(next, 0);
          setTableN(next);
          animateTo({ ...framed, iterations: itersFor(framed.scale) });
          hideHint();
        }}
        keysOpen={keysOpen}
        onToggleKeys={() => setKeysOpen((open) => !open)}
        crossOpen={crossOpen}
        onToggleCross={() => setCrossOpen((open) => !open)}
      />
      {glError ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-bg px-6 text-center">
          <p className="max-w-sm text-sm text-muted">{glError}</p>
        </div>
      ) : null}
    </div>
  );
}
