import { i as __toESM } from "../_runtime.mjs";
import { L as require_react, v as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as Radar, r as MapPin } from "../_libs/lucide-react.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DI6DM3T-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TOPICS = [
	"algo",
	"systems",
	"data",
	"networks",
	"language",
	"graphics",
	"intelligence",
	"photos",
	"video"
];
/** Nine Mandelbrot landmarks — the radar is the set’s silhouette, not a regular nonagon. */
var AXES = [
	{
		id: "algo",
		label: "Algorithms",
		cx: -.75,
		cy: .12
	},
	{
		id: "systems",
		label: "Systems",
		cx: -1,
		cy: 0
	},
	{
		id: "data",
		label: "Data",
		cx: .28,
		cy: -.01
	},
	{
		id: "networks",
		label: "Networks",
		cx: -.12,
		cy: .75
	},
	{
		id: "language",
		label: "Language",
		cx: -1.36,
		cy: .02
	},
	{
		id: "graphics",
		label: "Graphics",
		cx: -.088,
		cy: .654
	},
	{
		id: "intelligence",
		label: "Intelligence",
		cx: -1.77,
		cy: .002
	},
	{
		id: "photos",
		label: "Photos",
		cx: -.727,
		cy: .189
	},
	{
		id: "video",
		label: "Video",
		cx: -.12,
		cy: -.75
	}
];
var RADAR_CENTER = {
	cx: -.55,
	cy: 0
};
var RADAR_KEY = "inward.radar.v1";
function defaultRadar() {
	const values = {};
	for (const id of TOPICS) values[id] = 42;
	return values;
}
function clampRadar(n) {
	return Math.round(Math.min(100, Math.max(1, n)));
}
function loadRadar() {
	if (typeof window === "undefined") return defaultRadar();
	try {
		const raw = window.localStorage.getItem(RADAR_KEY);
		if (!raw) return defaultRadar();
		const parsed = JSON.parse(raw);
		const values = defaultRadar();
		for (const id of TOPICS) if (typeof parsed[id] === "number") values[id] = clampRadar(parsed[id]);
		return values;
	} catch {
		return defaultRadar();
	}
}
function saveRadar(values) {
	try {
		window.localStorage.setItem(RADAR_KEY, JSON.stringify(values));
	} catch {}
}
function pointOnAxis(axis, value) {
	const t = clampRadar(value) / 100;
	return {
		x: RADAR_CENTER.cx + (axis.cx - RADAR_CENTER.cx) * t,
		y: RADAR_CENTER.cy + (axis.cy - RADAR_CENTER.cy) * t
	};
}
function valueFromPoint(axis, x, y) {
	const vx = axis.cx - RADAR_CENTER.cx;
	const vy = axis.cy - RADAR_CENTER.cy;
	const len2 = vx * vx + vy * vy || 1;
	return clampRadar(((x - RADAR_CENTER.cx) * vx + (y - RADAR_CENTER.cy) * vy) / len2 * 100);
}
function shouldPinpoint(values) {
	const sorted = [...TOPICS].sort((a, b) => values[b] - values[a]);
	const top = sorted[0];
	const second = sorted[1];
	if (!top || !second) return null;
	if (values[top] >= 78 && values[second] < 40) return top;
	return null;
}
function harvest(files, values) {
	return files.filter((f) => values[f.topic] >= 10).map((f) => ({
		...f,
		volume: Math.max(4, Math.round(f.volume * (values[f.topic] / 50)))
	}));
}
function axisById(id) {
	return AXES.find((a) => a.id === id) ?? AXES[0];
}
var VOLUME_K = .018;
var MIN_RADIUS = .05;
var STORAGE_KEY = "inward.earth.v3";
function volumeOf(body) {
	return Math.max(8, Math.round(body.length / 8));
}
function fileRadius(volume) {
	return Math.max(MIN_RADIUS, VOLUME_K * Math.sqrt(volume));
}
var TOPIC_TONE = {
	algo: "studio",
	systems: "settings",
	data: "keep",
	networks: "settings",
	language: "letters",
	graphics: "field",
	intelligence: "studio",
	photos: "field",
	video: "field"
};
function dayKey(ts) {
	const d = new Date(ts);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function yearKey(ts) {
	return String(new Date(ts).getFullYear());
}
function weekKey(ts) {
	const d = new Date(ts);
	const utc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
	const day = new Date(utc).getUTCDay() || 7;
	const thu = new Date(utc);
	thu.setUTCDate(thu.getUTCDate() + 4 - day);
	const year = thu.getUTCFullYear();
	const week = Math.ceil(((+thu - Date.UTC(year, 0, 1)) / 864e5 + 1) / 7);
	return `${year}-W${String(week).padStart(2, "0")}`;
}
function formatDay(key) {
	const [y, m, d] = key.split("-").map(Number);
	if (!y || !m || !d) return key;
	return new Date(y, m - 1, d).toLocaleDateString(void 0, {
		month: "short",
		day: "numeric",
		year: "numeric"
	});
}
function formatWeek(key) {
	const [y, w] = key.split("-W");
	if (!y || !w) return key;
	return `Week ${Number(w)}, ${y}`;
}
function bounds(files) {
	const volume = files.reduce((s, f) => s + f.volume, 0);
	const cx = files.reduce((s, f) => s + f.cx, 0) / files.length;
	const cy = files.reduce((s, f) => s + f.cy, 0) / files.length;
	let r = fileRadius(volume);
	for (const f of files) r = Math.max(r, Math.hypot(f.cx - cx, f.cy - cy) + fileRadius(f.volume));
	const tally = /* @__PURE__ */ new Map();
	for (const f of files) tally.set(f.category, (tally.get(f.category) ?? 0) + f.volume);
	let category = files[0]?.category ?? "keep";
	let best = 0;
	for (const [k, v] of tally) if (v > best) {
		best = v;
		category = k;
	}
	return {
		cx,
		cy,
		r,
		volume,
		category
	};
}
function groupBy(files, key) {
	const map = /* @__PURE__ */ new Map();
	for (const f of files) {
		const k = key(f);
		const g = map.get(k) ?? [];
		g.push(f);
		map.set(k, g);
	}
	return map;
}
function stamp(files) {
	const first = files[0];
	return {
		year: yearKey(first?.createdAt ?? 0),
		week: weekKey(first?.createdAt ?? 0),
		day: dayKey(first?.createdAt ?? 0)
	};
}
function buildMarks(files, view, cssW, cssH) {
	const ppu = Math.min(cssW, cssH) / 2 / Math.max(view.scale, 1e-12);
	const marks = [];
	const byYear = groupBy(files, (f) => yearKey(f.createdAt));
	for (const [year, yearFiles] of byYear) {
		const yb = bounds(yearFiles);
		if (yb.r * ppu < 72) {
			marks.push({
				kind: "year",
				id: `y-${year}`,
				year,
				week: "",
				day: "",
				files: yearFiles,
				...yb
			});
			continue;
		}
		const byWeek = groupBy(yearFiles, (f) => weekKey(f.createdAt));
		for (const [week, weekFiles] of byWeek) {
			const wb = bounds(weekFiles);
			if (wb.r * ppu < 96) {
				const t = stamp(weekFiles);
				marks.push({
					kind: "week",
					id: `w-${week}`,
					year: t.year,
					week,
					day: "",
					files: weekFiles,
					...wb
				});
				continue;
			}
			const byDay = groupBy(weekFiles, (f) => dayKey(f.createdAt));
			for (const [day, dayFiles] of byDay) {
				const db = bounds(dayFiles);
				if (db.r * ppu < 124) {
					const t = stamp(dayFiles);
					marks.push({
						kind: "day",
						id: `d-${day}`,
						year: t.year,
						week: t.week,
						day,
						files: dayFiles,
						...db
					});
					continue;
				}
				for (const file of dayFiles) {
					const t = stamp([file]);
					marks.push({
						kind: "file",
						id: `f-${file.seq}`,
						year: t.year,
						week: t.week,
						day: t.day,
						category: file.category,
						cx: file.cx,
						cy: file.cy,
						r: fileRadius(file.volume),
						volume: file.volume,
						files: [file],
						file
					});
				}
			}
		}
	}
	return marks;
}
function hitMark(marks, x, y) {
	let best = null;
	let bestD = Infinity;
	for (const m of marks) {
		const d = Math.hypot(m.cx - x, m.cy - y);
		if (d <= m.r * 1.15 && d < bestD) {
			best = m;
			bestD = d;
		}
	}
	return best;
}
function nearestMark(marks, x, y) {
	let best = null;
	let bestD = Infinity;
	for (const m of marks) {
		const d = Math.hypot(m.cx - x, m.cy - y);
		if (d < bestD) {
			best = m;
			bestD = d;
		}
	}
	return best;
}
function viewForMark(mark, iterations) {
	return {
		cx: mark.cx,
		cy: mark.cy,
		scale: Math.max(mark.r / .42, 8e-5),
		iterations
	};
}
function markForDay(files, day, iterations) {
	const group = files.filter((f) => dayKey(f.createdAt) === day);
	if (group.length === 0) return null;
	const b = bounds(group);
	return {
		cx: b.cx,
		cy: b.cy,
		scale: Math.max(b.r / .42, 8e-5),
		iterations
	};
}
function matchesQuery(file, q) {
	const needle = q.trim().toLowerCase();
	if (!needle) return false;
	return file.body.toLowerCase().includes(needle) || file.name.toLowerCase().includes(needle);
}
function filesForQuery(files, q) {
	const needle = q.trim().toLowerCase();
	if (!needle) return files;
	const days = new Set(files.filter((f) => matchesQuery(f, needle)).map((f) => dayKey(f.createdAt)));
	return files.filter((f) => days.has(dayKey(f.createdAt)));
}
function searchDays(files, q) {
	const needle = q.trim().toLowerCase();
	if (!needle) return [];
	const byDay = groupBy(files.filter((f) => matchesQuery(f, needle)), (f) => dayKey(f.createdAt));
	const days = [...byDay.keys()].sort();
	const total = days.length;
	return days.map((day, index) => ({
		day,
		files: byDay.get(day) ?? [],
		index,
		total,
		ordinal: total === 1 ? "Only" : index === 0 ? "First" : index === total - 1 ? "Last" : `${index + 1} of ${total}`
	}));
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex shrink-0 items-center justify-center gap-2 font-medium select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-40 transition-[scale,background-color,color,opacity] duration-(--motion-quick) ease-(--ease-out) active:not-disabled:scale-[0.96]", {
	variants: {
		variant: {
			ghost: "bg-transparent text-fg hover:bg-fg/8",
			solid: "bg-primary text-primary-fg hover:bg-fg",
			quiet: "bg-transparent text-muted hover:bg-fg/8 hover:text-fg"
		},
		size: {
			sm: "h-11 rounded-sm px-3.5 text-sm",
			icon: "size-11 rounded-sm"
		}
	},
	defaultVariants: {
		variant: "ghost",
		size: "sm"
	}
});
function Button({ className, variant, size, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		...props
	});
}
function altitude(focus) {
	if (!focus) return {
		title: "World",
		detail: "The set"
	};
	if (focus.kind === "year") return {
		title: focus.year,
		detail: "Year"
	};
	if (focus.kind === "week") return {
		title: formatWeek(focus.week),
		detail: "Week"
	};
	if (focus.kind === "day") return {
		title: formatDay(focus.day),
		detail: "Day"
	};
	const file = focus.file;
	return {
		title: file ? `#${file.seq}` : "File",
		detail: formatDay(focus.day)
	};
}
function EarthHud({ hintVisible, placing, placeTopic, focus, query, hits, onQuery, onHit, onEarth, onTogglePlace, onPlaceTopic }) {
	const alt = altitude(focus);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "inward-hud pointer-events-none absolute inset-0 z-20 flex flex-col justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-start justify-between gap-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xl font-medium tracking-tight text-fg sm:text-2xl",
						children: "Inward"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-xs text-muted",
						children: alt.detail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display mt-1 text-sm tracking-tight text-fg",
						children: alt.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: cn("mt-1 text-xs text-muted transition-[opacity,transform] duration-(--motion-slow) ease-(--ease-smooth-out)", hintVisible ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"),
						children: placing ? "Fly, then click a root to plant" : "Pull a spoke. The depot follows. Zoom a day until the page is the partition"
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-auto mx-auto flex w-full max-w-xl flex-col gap-2",
			children: [
				hits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-h-40 overflow-auto rounded-xl bg-overlay p-1.5 shadow-border",
					children: hits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onHit(hit.day),
						className: "flex h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left hover:bg-fg/8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-fg",
							children: formatDay(hit.day)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs tabular-nums text-muted",
							children: hit.ordinal
						})]
					}, hit.day))
				}) : null,
				placing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap justify-center gap-1 rounded-xl bg-overlay p-1.5 shadow-border",
					children: AXES.map((axis) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: placeTopic === axis.id ? "solid" : "ghost",
						size: "sm",
						onClick: () => onPlaceTopic(axis.id),
						children: axis.label
					}, axis.id))
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-1 rounded-xl bg-overlay p-2 shadow-border sm:flex-nowrap sm:px-2 sm:py-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: onEarth,
							className: "pr-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radar, {
								className: "size-4",
								strokeWidth: 1.75
							}), "Radar"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: placing ? "solid" : "ghost",
							size: "sm",
							onClick: onTogglePlace,
							className: "pr-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
								className: "size-4",
								strokeWidth: 1.75
							}), "Place"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "search",
							value: query,
							onChange: (e) => onQuery(e.target.value),
							placeholder: "Search the writing",
							"aria-label": "Search the writing",
							className: "h-11 min-w-0 flex-1 rounded-sm bg-transparent px-3 text-sm text-fg outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/70"
						})
					]
				})
			]
		})]
	});
}
/** Half the shorter viewport side, in the complex plane. */
var HOME_VIEW = {
	cx: -.75,
	cy: 0,
	scale: 1.25,
	iterations: 220
};
var MIN_SCALE = 1e-12;
var MAX_SCALE = 2.6;
var MAX_ITERATIONS = 2048;
var ZOOM_CLICK = 2.4;
({ ...HOME_VIEW });
function clampScale(scale) {
	return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}
function clampIterations(n) {
	return Math.round(Math.min(MAX_ITERATIONS, Math.max(64, n)));
}
function splitDouble(x) {
	const hi = Math.fround(x);
	return [hi, x - hi];
}
function screenToComplex(view, cssX, cssY, cssW, cssH) {
	const m = Math.min(cssW, cssH);
	const uvx = (cssX - cssW / 2) / (m / 2);
	const uvy = (cssH / 2 - cssY) / (m / 2);
	return {
		x: view.cx + uvx * view.scale,
		y: view.cy + uvy * view.scale
	};
}
function complexToScreen(view, x, y, cssW, cssH) {
	const m = Math.min(cssW, cssH);
	return {
		x: cssW / 2 + (x - view.cx) / view.scale * (m / 2),
		y: cssH / 2 - (y - view.cy) / view.scale * (m / 2)
	};
}
function zoomToward(view, targetX, targetY, factor) {
	const scale = clampScale(view.scale / factor);
	const actual = view.scale / scale;
	return {
		...view,
		scale,
		cx: targetX - (targetX - view.cx) / actual,
		cy: targetY - (targetY - view.cy) / actual
	};
}
function Overlay({ marks, view, width, height, liveSeq, onPatch }) {
	const ppu = Math.min(width, height) / 2 / Math.max(view.scale, 1e-12);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute inset-0 z-10 overflow-hidden",
		children: marks.map((mark) => {
			const p = complexToScreen(view, mark.cx, mark.cy, width, height);
			const px = Math.max(28, mark.r * ppu * 2);
			const live = mark.kind === "file" && mark.file?.seq === liveSeq;
			const showBody = mark.kind === "file" && px > 88;
			const showLabel = px > 40;
			const file = mark.file;
			const count = `${mark.files.length} ${mark.files.length === 1 ? "file" : "files"}`;
			const label = mark.kind === "year" ? mark.year : mark.kind === "week" ? formatWeek(mark.week) : mark.kind === "day" ? formatDay(mark.day) : file ? `#${file.seq}` : "";
			const sub = mark.kind === "year" || mark.kind === "week" || mark.kind === "day" ? count : file ? formatDay(mark.day) : "";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("earth-mark", live && "earth-mark-live"),
				style: {
					left: p.x,
					top: p.y,
					width: px,
					height: px
				},
				"data-cat": mark.category,
				"data-kind": mark.kind,
				children: showLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: cn("earth-mark-label", live && "earth-mark-label-live"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-sm font-medium tracking-tight text-fg",
							children: label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: sub
						}),
						showBody && file && !live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 line-clamp-4 text-left text-xs leading-normal text-fg/90",
							children: file.body || "Empty."
						}) : null,
						live && file ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "mt-2 min-h-32 w-full flex-1 resize-none bg-transparent text-sm leading-normal text-fg outline-none",
							value: file.body,
							onChange: (e) => onPatch(file.seq, { body: e.target.value }),
							onPointerDown: (e) => e.stopPropagation(),
							"aria-label": "Writing"
						}) : null
					]
				}) : null
			}, mark.id);
		})
	});
}
function polyFromValues(view, w, h, values) {
	return AXES.map((axis) => {
		const p = pointOnAxis(axis, typeof values === "number" ? values : values[axis.id]);
		const s = complexToScreen(view, p.x, p.y, w, h);
		return `${s.x},${s.y}`;
	}).join(" ");
}
function RadarChart({ view, width, height, values, onChange, onRelease }) {
	const svgRef = (0, import_react.useRef)(null);
	const dragId = (0, import_react.useRef)(null);
	const project = (id, clientX, clientY) => {
		const svg = svgRef.current;
		if (!svg) return;
		const rect = svg.getBoundingClientRect();
		const c = screenToComplex(view, clientX - rect.left, clientY - rect.top, rect.width, rect.height);
		const axis = AXES.find((a) => a.id === id);
		if (!axis) return;
		onChange(id, valueFromPoint(axis, c.x, c.y));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		ref: svgRef,
		className: "radar-svg",
		width,
		height,
		viewBox: `0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`,
		"aria-label": "Nine-spot radar",
		children: [
			[
				25,
				50,
				75,
				100
			].map((ring) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				className: "radar-ring",
				points: polyFromValues(view, width, height, ring)
			}, ring)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				className: "radar-fill",
				points: polyFromValues(view, width, height, values)
			}),
			AXES.map((axis) => {
				const p = pointOnAxis(axis, values[axis.id]);
				const s = complexToScreen(view, p.x, p.y, width, height);
				const tip = complexToScreen(view, axis.cx, axis.cy, width, height);
				const origin = pointOnAxis(axis, 1);
				const o = complexToScreen(view, origin.x, origin.y, width, height);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						className: "radar-axis",
						x1: o.x,
						y1: o.y,
						x2: tip.x,
						y2: tip.y
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						className: "radar-label",
						x: tip.x,
						y: tip.y - 16,
						textAnchor: "middle",
						children: axis.label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						className: "radar-value",
						x: tip.x,
						y: tip.y + 8,
						textAnchor: "middle",
						children: values[axis.id]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						className: "radar-handle",
						cx: s.x,
						cy: s.y,
						r: 16,
						onPointerDown: (e) => {
							e.stopPropagation();
							e.preventDefault();
							dragId.current = axis.id;
							e.currentTarget.setPointerCapture(e.pointerId);
							project(axis.id, e.clientX, e.clientY);
						},
						onPointerMove: (e) => {
							if (dragId.current !== axis.id) return;
							e.stopPropagation();
							project(axis.id, e.clientX, e.clientY);
						},
						onPointerUp: (e) => {
							e.stopPropagation();
							dragId.current = null;
							onRelease(axis.id);
						},
						onPointerCancel: () => {
							dragId.current = null;
						}
					})
				] }, axis.id);
			})
		]
	});
}
var VERT_SRC = `#version 300 es
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
}
`;
var FRAG_SRC = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec2 uCenterX;
uniform vec2 uCenterY;
uniform vec2 uScale;
uniform int uMaxIter;
uniform int uUseDouble;
uniform int uPalette;
uniform float uColorScale;

out vec4 fragColor;

const float PI2 = 6.28318530718;
const float BAILOUT = 256.0;
const vec3 INSIDE = vec3(0.0314, 0.0314, 0.0392);

vec2 quickTwoSum(float a, float b) {
  float s = a + b;
  return vec2(s, b - (s - a));
}

vec2 twoSum(float a, float b) {
  float s = a + b;
  float v = s - a;
  return vec2(s, (a - (s - v)) + (b - v));
}

vec2 splitF(float a) {
  float t = a * 4097.0;
  float hi = t - (t - a);
  return vec2(hi, a - hi);
}

vec2 twoProd(float a, float b) {
  float p = a * b;
  vec2 as = splitF(a);
  vec2 bs = splitF(b);
  float err = ((as.x * bs.x - p) + as.x * bs.y + as.y * bs.x) + as.y * bs.y;
  return vec2(p, err);
}

vec2 add64(vec2 a, vec2 b) {
  vec2 s = twoSum(a.x, b.x);
  s.y += a.y + b.y;
  return quickTwoSum(s.x, s.y);
}

vec2 mul64(vec2 a, vec2 b) {
  vec2 p = twoProd(a.x, b.x);
  p.y += a.x * b.y + a.y * b.x;
  return quickTwoSum(p.x, p.y);
}

vec2 mul64f(vec2 a, float b) {
  vec2 p = twoProd(a.x, b);
  p.y += a.y * b;
  return quickTwoSum(p.x, p.y);
}

vec3 pal(float t, int mode) {
  if (mode == 1) {
    // Glacier — steel into ice
    vec3 a = vec3(0.22, 0.28, 0.36);
    vec3 b = vec3(0.42, 0.40, 0.38);
    vec3 c = vec3(1.00, 0.85, 0.70);
    vec3 d = vec3(0.15, 0.22, 0.35);
    return a + b * cos(PI2 * (c * t + d));
  }
  if (mode == 2) {
    // Ink — near-monochrome with a warm lift
    vec3 a = vec3(0.22, 0.21, 0.20);
    vec3 b = vec3(0.38, 0.36, 0.32);
    vec3 c = vec3(1.00, 0.95, 0.80);
    vec3 d = vec3(0.05, 0.08, 0.12);
    return a + b * cos(PI2 * (c * t + d));
  }
  // Ember — gold banding, teal shadows
  vec3 a = vec3(0.28, 0.22, 0.16);
  vec3 b = vec3(0.48, 0.38, 0.26);
  vec3 c = vec3(1.00, 0.88, 0.62);
  vec3 d = vec3(0.08, 0.16, 0.28);
  return a + b * cos(PI2 * (c * t + d));
}

vec3 shade(float smoothIter) {
  if (smoothIter < 0.0) return INSIDE;
  float t = log(1.0 + smoothIter) * uColorScale;
  vec3 col = pal(t, uPalette);
  col = max(col, vec3(0.0));
  // Keep interior-adjacent bands from blowing out
  col *= 0.92;
  return pow(col, vec3(0.92));
}

float escapeFloat(vec2 c, int maxIter) {
  vec2 z = vec2(0.0);
  for (int i = 0; i < 2048; i++) {
    if (i >= maxIter) break;
    float x2 = z.x * z.x;
    float y2 = z.y * z.y;
    float mag2 = x2 + y2;
    if (mag2 > BAILOUT) {
      float logzn = log(mag2) * 0.5;
      float nu = log(logzn / log(2.0)) / log(2.0);
      return float(i) + 1.0 - nu;
    }
    z = vec2(x2 - y2, 2.0 * z.x * z.y) + c;
  }
  return -1.0;
}

float escapeDouble(vec2 cr, vec2 ci, int maxIter) {
  vec2 zr = vec2(0.0);
  vec2 zi = vec2(0.0);
  for (int i = 0; i < 2048; i++) {
    if (i >= maxIter) break;
    vec2 zr2 = mul64(zr, zr);
    vec2 zi2 = mul64(zi, zi);
    float mag2 = zr2.x + zi2.x;
    if (mag2 > BAILOUT) {
      float logzn = log(mag2) * 0.5;
      float nu = log(logzn / log(2.0)) / log(2.0);
      return float(i) + 1.0 - nu;
    }
    vec2 zrzi = mul64(zr, zi);
    zr = add64(add64(zr2, vec2(-zi2.x, -zi2.y)), cr);
    zi = add64(add64(zrzi, zrzi), ci);
  }
  return -1.0;
}

void main() {
  float minRes = min(uResolution.x, uResolution.y);
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / (0.5 * minRes);

  float t;
  if (uUseDouble == 1) {
    vec2 cr = add64(uCenterX, mul64f(uScale, uv.x));
    vec2 ci = add64(uCenterY, mul64f(uScale, uv.y));
    t = escapeDouble(cr, ci, uMaxIter);
  } else {
    vec2 c = vec2(uCenterX.x, uCenterY.x) + uv * uScale.x;
    t = escapeFloat(c, uMaxIter);
  }

  vec3 col = shade(t);
  // Quantize dither — hides banding in smooth gradients
  float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (dither - 0.5) / 255.0;
  fragColor = vec4(col, 1.0);
}
`;
function compile(gl, type, source) {
	const shader = gl.createShader(type);
	if (!shader) throw new Error("Could not create shader");
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		const log = gl.getShaderInfoLog(shader) ?? "compile failed";
		gl.deleteShader(shader);
		throw new Error(log);
	}
	return shader;
}
var MandelbrotRenderer = class {
	canvas;
	gl;
	program;
	vao;
	uniforms;
	disposed = false;
	palette = 0;
	colorScale = .52;
	constructor(canvas) {
		this.canvas = canvas;
		const gl = canvas.getContext("webgl2", {
			alpha: false,
			antialias: false,
			depth: false,
			stencil: false,
			powerPreference: "high-performance",
			preserveDrawingBuffer: false
		});
		if (!gl) throw new Error("WebGL2 is not available in this browser.");
		this.gl = gl;
		const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
		const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
		const program = gl.createProgram();
		if (!program) throw new Error("Could not create program");
		gl.attachShader(program, vs);
		gl.attachShader(program, fs);
		gl.linkProgram(program);
		gl.deleteShader(vs);
		gl.deleteShader(fs);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			const log = gl.getProgramInfoLog(program) ?? "link failed";
			gl.deleteProgram(program);
			throw new Error(log);
		}
		this.program = program;
		const vao = gl.createVertexArray();
		if (!vao) throw new Error("Could not create VAO");
		this.vao = vao;
		gl.useProgram(program);
		this.uniforms = {
			resolution: gl.getUniformLocation(program, "uResolution"),
			centerX: gl.getUniformLocation(program, "uCenterX"),
			centerY: gl.getUniformLocation(program, "uCenterY"),
			scale: gl.getUniformLocation(program, "uScale"),
			maxIter: gl.getUniformLocation(program, "uMaxIter"),
			useDouble: gl.getUniformLocation(program, "uUseDouble"),
			palette: gl.getUniformLocation(program, "uPalette"),
			colorScale: gl.getUniformLocation(program, "uColorScale")
		};
	}
	resize(cssW, cssH, quality) {
		if (this.disposed) return;
		const dpr = quality === "preview" ? Math.min(window.devicePixelRatio || 1, 1) * .45 : Math.min(window.devicePixelRatio || 1, 2);
		let bw = Math.max(1, Math.round(cssW * dpr));
		let bh = Math.max(1, Math.round(cssH * dpr));
		const maxPix = quality === "preview" ? 4e5 : 22e5;
		const pix = bw * bh;
		if (pix > maxPix) {
			const s = Math.sqrt(maxPix / pix);
			bw = Math.max(1, Math.round(bw * s));
			bh = Math.max(1, Math.round(bh * s));
		}
		const canvas = this.canvas;
		if (canvas.width !== bw || canvas.height !== bh) {
			canvas.width = bw;
			canvas.height = bh;
			this.gl.viewport(0, 0, bw, bh);
		}
	}
	render(view, quality) {
		if (this.disposed) return;
		const gl = this.gl;
		const [cxHi, cxLo] = splitDouble(view.cx);
		const [cyHi, cyLo] = splitDouble(view.cy);
		const [scHi, scLo] = splitDouble(view.scale);
		const iterations = quality === "preview" ? Math.min(view.iterations, 280) : view.iterations;
		const useDouble = view.scale < 4e-5 ? 1 : 0;
		gl.useProgram(this.program);
		gl.bindVertexArray(this.vao);
		gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
		gl.uniform2f(this.uniforms.centerX, cxHi, cxLo);
		gl.uniform2f(this.uniforms.centerY, cyHi, cyLo);
		gl.uniform2f(this.uniforms.scale, scHi, scLo);
		gl.uniform1i(this.uniforms.maxIter, iterations);
		gl.uniform1i(this.uniforms.useDouble, useDouble);
		gl.uniform1i(this.uniforms.palette, this.palette);
		gl.uniform1f(this.uniforms.colorScale, this.colorScale);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}
	dispose() {
		if (this.disposed) return;
		this.disposed = true;
		const gl = this.gl;
		gl.deleteVertexArray(this.vao);
		gl.deleteProgram(this.program);
		gl.getExtension("WEBGL_lose_context")?.loseContext();
	}
};
function at(iso) {
	return new Date(iso).getTime();
}
var EARTH_SEED = [
	{
		seq: 1,
		createdAt: at("2025-12-09T08:40:00"),
		name: "First map",
		category: "studio",
		topic: "intelligence",
		cx: -1.75,
		cy: .04,
		volume: 12,
		body: "The first time I put a day on the set. No filename worth keeping. The writing is the file."
	},
	{
		seq: 2,
		createdAt: at("2026-03-14T09:12:00"),
		name: "Brief",
		category: "studio",
		topic: "algo",
		cx: -.7436,
		cy: .1318,
		volume: 22,
		body: "The set is the map. Files live on the roots. You work the day. Zoom until the partition is the page."
	},
	{
		seq: 3,
		createdAt: at("2026-03-14T15:40:00"),
		name: "Letter to June",
		category: "letters",
		topic: "language",
		cx: -1.32,
		cy: .03,
		volume: 14,
		body: "June — I stopped putting work in piles. If it matters it has a day on the set, and I can fly to it."
	},
	{
		seq: 4,
		createdAt: at("2026-03-16T10:05:00"),
		name: "Brief again",
		category: "studio",
		topic: "algo",
		cx: -.75,
		cy: .09,
		volume: 15,
		body: "Back to the brief. Same topic, two days later. Search brief and this is not the first day. It is the last so far."
	},
	{
		seq: 5,
		createdAt: at("2026-03-14T18:05:00"),
		name: "Weather",
		category: "field",
		topic: "graphics",
		cx: -.088,
		cy: .654,
		volume: 11,
		body: "High thin cloud. The ground color does not change, only the temperature of the light."
	},
	{
		seq: 6,
		createdAt: at("2026-06-02T10:00:00"),
		name: "Keys",
		category: "keep",
		topic: "systems",
		cx: -1,
		cy: 0,
		volume: 9,
		body: "Not metal. The order they were planted. One is the first file ever."
	},
	{
		seq: 7,
		createdAt: at("2026-06-02T11:22:00"),
		name: "Defaults",
		category: "settings",
		topic: "networks",
		cx: -.15,
		cy: .72,
		volume: 8,
		body: "Click to zoom. Drag to pan. Place plants a file at the cursor. Volume follows the writing."
	},
	{
		seq: 8,
		createdAt: at("2026-06-02T16:48:00"),
		name: "Catalan",
		category: "studio",
		topic: "data",
		cx: .25,
		cy: .012,
		volume: 16,
		body: "The first coefficients of zₙ are Catalan numbers. Nested, counted, exact — the same construction as this map."
	},
	{
		seq: 9,
		createdAt: at("2026-09-21T09:10:00"),
		name: "Ridge line",
		category: "field",
		topic: "photos",
		cx: -.74,
		cy: .17,
		volume: 10,
		body: "Ridge from the west. Search ridge and this day sits before the next. A still."
	},
	{
		seq: 10,
		createdAt: at("2026-09-22T08:30:00"),
		name: "Ridge",
		category: "field",
		topic: "photos",
		cx: -.7269,
		cy: .1889,
		volume: 10,
		body: "The ridge reads as one stroke until you are on it. Then it is a dozen small decisions."
	},
	{
		seq: 11,
		createdAt: at("2026-09-22T11:05:00"),
		name: "Inventory",
		category: "keep",
		topic: "data",
		cx: -1.65,
		cy: .01,
		volume: 13,
		body: "Two brass keys, unlabeled. A notebook with the first thirty pages torn out. The rest can wait."
	},
	{
		seq: 12,
		createdAt: at("2026-09-22T14:20:00"),
		name: "Walk",
		category: "field",
		topic: "video",
		cx: -.12,
		cy: -.72,
		volume: 11,
		body: "The walk from the ridge down. Pull Video on the radar when this is the work."
	}
];
function isFile(value) {
	if (!value || typeof value !== "object") return false;
	const f = value;
	return typeof f.seq === "number" && typeof f.cx === "number" && typeof f.body === "string";
}
function loadEarth() {
	if (typeof window === "undefined") return EARTH_SEED;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return EARTH_SEED;
		const parsed = JSON.parse(raw);
		if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isFile)) return parsed;
	} catch {}
	return EARTH_SEED;
}
function saveEarth(files) {
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
	} catch {}
}
var DRAG_THRESHOLD = 5;
var SETTLE_MS = 70;
var ANIM_MS = 320;
var OPEN_FILL = .36;
function prefersReducedMotion() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function easeOutCubic(t) {
	return 1 - (1 - t) ** 3;
}
function lerpView(from, to, t) {
	const e = easeOutCubic(t);
	return {
		cx: from.cx + (to.cx - from.cx) * e,
		cy: from.cy + (to.cy - from.cy) * e,
		scale: Math.exp(Math.log(from.scale) + (Math.log(to.scale) - Math.log(from.scale)) * e),
		iterations: Math.round(from.iterations + (to.iterations - from.iterations) * e)
	};
}
function itersFor(scale) {
	const zoom = Math.max(1, HOME_VIEW.scale / scale);
	return clampIterations(200 + Math.log10(zoom) * 110);
}
function Earth() {
	const canvasRef = (0, import_react.useRef)(null);
	const hostRef = (0, import_react.useRef)(null);
	const rendererRef = (0, import_react.useRef)(null);
	const viewRef = (0, import_react.useRef)({ ...HOME_VIEW });
	const qualityRef = (0, import_react.useRef)("full");
	const dirtyRef = (0, import_react.useRef)(true);
	const rafRef = (0, import_react.useRef)(0);
	const settleRef = (0, import_react.useRef)(0);
	const animRef = (0, import_react.useRef)(null);
	const pointersRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const dragRef = (0, import_react.useRef)(null);
	const filesRef = (0, import_react.useRef)(EARTH_SEED);
	const placingRef = (0, import_react.useRef)(false);
	const queryRef = (0, import_react.useRef)("");
	const radarRef = (0, import_react.useRef)(loadRadar());
	const sizeRef = (0, import_react.useRef)({
		w: 1,
		h: 1
	});
	const kickRef = (0, import_react.useRef)(() => {});
	const [hud, setHud] = (0, import_react.useState)({ ...HOME_VIEW });
	const [size, setSize] = (0, import_react.useState)({
		w: 1,
		h: 1
	});
	const [files, setFiles] = (0, import_react.useState)(EARTH_SEED);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [hintVisible, setHintVisible] = (0, import_react.useState)(true);
	const [glError, setGlError] = (0, import_react.useState)(null);
	const [placing, setPlacing] = (0, import_react.useState)(false);
	const [placeTopic, setPlaceTopic] = (0, import_react.useState)("algo");
	const [query, setQuery] = (0, import_react.useState)("");
	const [radar, setRadar] = (0, import_react.useState)(() => loadRadar());
	filesRef.current = files;
	placingRef.current = placing;
	queryRef.current = query;
	radarRef.current = radar;
	(0, import_react.useEffect)(() => {
		setFiles(loadEarth());
		setReady(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		saveEarth(files);
	}, [files, ready]);
	(0, import_react.useEffect)(() => {
		saveRadar(radar);
	}, [radar]);
	const hideHint = (0, import_react.useCallback)(() => setHintVisible(false), []);
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(() => setHintVisible(false), 6e3);
		return () => window.clearTimeout(t);
	}, []);
	const syncHud = (0, import_react.useCallback)(() => {
		setHud({ ...viewRef.current });
		const host = hostRef.current;
		if (host) {
			const next = {
				w: host.clientWidth,
				h: host.clientHeight
			};
			sizeRef.current = next;
			setSize(next);
		}
	}, []);
	const markDirty = (0, import_react.useCallback)((quality) => {
		qualityRef.current = quality;
		dirtyRef.current = true;
	}, []);
	const scheduleFull = (0, import_react.useCallback)(() => {
		window.clearTimeout(settleRef.current);
		settleRef.current = window.setTimeout(() => {
			markDirty("full");
			kickRef.current();
		}, SETTLE_MS);
	}, [markDirty]);
	const applyView = (0, import_react.useCallback)((next, quality = "preview") => {
		const withIter = {
			...next,
			iterations: itersFor(next.scale)
		};
		viewRef.current = withIter;
		markDirty(quality);
		kickRef.current();
		syncHud();
		if (quality === "preview") scheduleFull();
	}, [
		markDirty,
		scheduleFull,
		syncHud
	]);
	const animateTo = (0, import_react.useCallback)((to) => {
		const target = {
			...to,
			iterations: itersFor(to.scale)
		};
		if (prefersReducedMotion()) {
			animRef.current = null;
			applyView(target, "full");
			return;
		}
		animRef.current = {
			from: { ...viewRef.current },
			to: target,
			start: performance.now(),
			duration: ANIM_MS
		};
		markDirty("preview");
		kickRef.current();
	}, [applyView, markDirty]);
	const eventToComplex = (0, import_react.useCallback)((clientX, clientY) => {
		const host = hostRef.current;
		if (!host) return {
			x: viewRef.current.cx,
			y: viewRef.current.cy
		};
		const rect = host.getBoundingClientRect();
		return screenToComplex(viewRef.current, clientX - rect.left, clientY - rect.top, rect.width, rect.height);
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const host = hostRef.current;
		if (!canvas || !host) return;
		let renderer;
		try {
			renderer = new MandelbrotRenderer(canvas);
		} catch (err) {
			setGlError(err instanceof Error ? err.message : "WebGL2 is unavailable.");
			return;
		}
		rendererRef.current = renderer;
		const loop = (now) => {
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
				} else if ((now | 0) % 2 === 0) syncHud();
			}
			if (dirtyRef.current) {
				dirtyRef.current = false;
				const w = host.clientWidth;
				const h = host.clientHeight;
				renderer.resize(w, h, qualityRef.current);
				renderer.render(viewRef.current, qualityRef.current);
			}
			if (animRef.current || dirtyRef.current) rafRef.current = requestAnimationFrame(loop);
			else rafRef.current = 0;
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
	}, [
		markDirty,
		scheduleFull,
		syncHud
	]);
	const plant = (0, import_react.useCallback)((cx, cy) => {
		const nextSeq = filesRef.current.reduce((m, f) => Math.max(m, f.seq), 0) + 1;
		const file = {
			seq: nextSeq,
			createdAt: Date.now(),
			name: `#${nextSeq}`,
			category: TOPIC_TONE[placeTopic],
			topic: placeTopic,
			body: "",
			cx,
			cy,
			volume: volumeOf("")
		};
		setFiles((list) => [...list, file]);
		setPlacing(false);
		animateTo({
			cx,
			cy,
			scale: Math.max(.04 / .42, 8e-5),
			iterations: itersFor(.04 / .42)
		});
	}, [animateTo, placeTopic]);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const onWheel = (event) => {
			event.preventDefault();
			hideHint();
			animRef.current = null;
			const factor = Math.exp(-event.deltaY * .0016);
			const p = eventToComplex(event.clientX, event.clientY);
			applyView(zoomToward(viewRef.current, p.x, p.y, factor), "preview");
		};
		const onPointerDown = (event) => {
			if (event.button === 1) return;
			try {
				canvas.setPointerCapture(event.pointerId);
			} catch {}
			pointersRef.current.set(event.pointerId, {
				id: event.pointerId,
				x: event.clientX,
				y: event.clientY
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
					pinchDist: Math.hypot(a.x - b.x, a.y - b.y) || 1
				};
				animRef.current = null;
			} else dragRef.current = {
				x: event.clientX,
				y: event.clientY,
				moved: false,
				pinching: false,
				pinchDist: 0
			};
		};
		const onPointerMove = (event) => {
			if (!pointersRef.current.has(event.pointerId)) return;
			pointersRef.current.set(event.pointerId, {
				id: event.pointerId,
				x: event.clientX,
				y: event.clientY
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
			applyView({
				...view,
				cx: view.cx - dx / (m / 2) * view.scale,
				cy: view.cy + dy / (m / 2) * view.scale
			}, "preview");
			drag.x = event.clientX;
			drag.y = event.clientY;
			canvas.style.cursor = "grabbing";
		};
		const endPointer = (event) => {
			const drag = dragRef.current;
			pointersRef.current.delete(event.pointerId);
			try {
				canvas.releasePointerCapture(event.pointerId);
			} catch {}
			if (pointersRef.current.size === 0) {
				canvas.style.cursor = "grab";
				if (drag && !drag.moved && !drag.pinching) {
					hideHint();
					const p = eventToComplex(event.clientX, event.clientY);
					if (placingRef.current) plant(p.x, p.y);
					else {
						const { w, h } = sizeRef.current;
						const hit = hitMark(buildMarks(filesForQuery(harvest(filesRef.current, radarRef.current), queryRef.current), viewRef.current, w, h), p.x, p.y);
						if (hit) animateTo(viewForMark(hit, viewRef.current.iterations));
						else {
							const factor = event.button === 2 || event.shiftKey ? 1 / ZOOM_CLICK : ZOOM_CLICK;
							animateTo(zoomToward(viewRef.current, p.x, p.y, factor));
						}
					}
				} else scheduleFull();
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
		const onContextMenu = (event) => event.preventDefault();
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
		animateTo,
		applyView,
		eventToComplex,
		hideHint,
		plant,
		scheduleFull
	]);
	const harvested = harvest(files, radar);
	const visible = filesForQuery(harvested, query);
	const marks = buildMarks(visible, hud, size.w, size.h);
	const focus = nearestMark(marks, hud.cx, hud.cy);
	const hits = searchDays(harvested, query);
	const ppu = Math.min(size.w, size.h) / 2 / Math.max(hud.scale, 1e-12);
	const liveThreshold = Math.min(size.w, size.h) * OPEN_FILL;
	let liveSeq = null;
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
	const onPatch = (seq, patch) => {
		setFiles((list) => list.map((f) => f.seq === seq ? {
			...f,
			...patch,
			volume: patch.body != null ? volumeOf(patch.body) : f.volume
		} : f));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: hostRef,
		className: "relative h-dvh w-full cursor-grab overflow-hidden bg-bg select-none touch-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvasRef,
				className: "absolute inset-0 size-full cursor-grab",
				"aria-label": "Mandelbrot earth"
			}),
			hud.scale >= .55 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadarChart, {
				view: hud,
				width: size.w,
				height: size.h,
				values: radar,
				onChange: (id, value) => {
					setRadar((prev) => ({
						...prev,
						[id]: value
					}));
					hideHint();
				},
				onRelease: () => {
					const pin = shouldPinpoint(radarRef.current);
					if (!pin) return;
					const axis = axisById(pin);
					animateTo({
						cx: axis.cx,
						cy: axis.cy,
						scale: .22,
						iterations: itersFor(.22)
					});
				}
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overlay, {
				marks,
				view: hud,
				width: size.w,
				height: size.h,
				liveSeq,
				onPatch
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EarthHud, {
				hintVisible,
				placing,
				placeTopic,
				focus,
				query,
				hits,
				onQuery: setQuery,
				onHit: (day) => {
					const next = markForDay(visible, day, viewRef.current.iterations);
					if (next) animateTo(next);
				},
				onEarth: () => {
					setQuery("");
					animateTo({ ...HOME_VIEW });
				},
				onTogglePlace: () => {
					setPlacing((v) => !v);
					hideHint();
				},
				onPlaceTopic: setPlaceTopic
			}),
			glError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 z-30 flex items-center justify-center bg-bg px-6 text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "max-w-sm text-sm text-muted",
					children: glError
				})
			}) : null
		]
	});
}
function InwardApp() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, {});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InwardApp, {});
}
//#endregion
export { Home as component };
