import { i as __toESM } from "../_runtime.mjs";
import { L as require_react, v as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as MapPin, n as Radar, r as Plus } from "../_libs/lucide-react.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-B49lOcR4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Half the shorter viewport side, in the complex plane. */
var HOME_VIEW = {
	cx: -.75,
	cy: 0,
	scale: 1.25,
	iterations: 220
};
var MIN_SCALE = 1e-12;
var MAX_ITERATIONS = 2048;
var ZOOM_CLICK = 2.4;
({ ...HOME_VIEW });
function clampScale(scale) {
	return Math.min(7, Math.max(MIN_SCALE, scale));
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
/**
* One table unit on the complex plane.
* The first hypotenuse then spans about the home view.
*/
var TABLE_UNIT = .14;
/** Right angle. Parallel goes +real. The drop goes screen-down, −imag. */
var TABLE_ORIGIN = {
	x: -1.24,
	y: .98
};
function formatCount(n) {
	if (Number.isInteger(n)) return String(n);
	const rounded = Math.round(n * 1e3) / 1e3;
	return String(rounded);
}
function triangle(n) {
	const factor = 2;
	const run = 7 * n;
	const product = factor * run;
	const origin = TABLE_ORIGIN;
	const parallel = {
		x: origin.x + run * TABLE_UNIT,
		y: origin.y
	};
	const drop = {
		x: parallel.x,
		y: parallel.y - product * TABLE_UNIT
	};
	const hyp = Math.hypot(drop.x - origin.x, drop.y - origin.y);
	return {
		n,
		factor,
		run,
		product,
		hypUnits: 7 * n * Math.sqrt(5),
		origin,
		parallel,
		drop,
		hyp
	};
}
/** The canvas is the hypotenuse: center on the diagonal, scale so it spans the short side. */
function frameTriangle(n, iterations) {
	const tri = triangle(n);
	const scale = Math.min(7, Math.max(MIN_SCALE, tri.hyp / 2));
	return {
		cx: (tri.origin.x + tri.drop.x) / 2,
		cy: (tri.origin.y + tri.drop.y) / 2,
		scale,
		iterations
	};
}
function tableEquation(n) {
	const tri = triangle(n);
	const times = `${formatCount(tri.factor)} × ${formatCount(tri.run)} = ${formatCount(tri.product)}`;
	const byRun = `${formatCount(tri.product)} ÷ ${formatCount(tri.run)} = ${formatCount(tri.factor)}`;
	if (n >= 1) return `${times} · ${byRun}`;
	return `${formatCount(tri.product * tri.factor)} ÷ ${formatCount(tri.factor)} = ${formatCount(tri.product)} · ${byRun}`;
}
function hypotenuseLabel(n) {
	return `${formatCount(7 * n)}√5`;
}
/** × steps seven, seven doubled, seven tripled. ÷ walks back by one, then halves. */
function stepIndex(n, dir) {
	if (dir > 0) {
		if (n < 1) return Math.min(1, n * 2);
		return Math.min(6, n + 1);
	}
	if (n > 1) return n - 1;
	return Math.max(1 / 16, n / 2);
}
/** Nested diagonals: whole multiples on the way up, or each halving on the way down. */
function stackIndices(n) {
	if (n >= 1) {
		const indices = [];
		for (let k = 1; k <= Math.floor(n + 1e-6); k++) indices.push(k);
		return indices;
	}
	const indices = [1];
	let k = 1 / 2;
	while (k > n + 1e-6) {
		indices.push(k);
		k /= 2;
	}
	indices.push(n);
	return indices;
}
var MONTHS = [
	"October",
	"November",
	"December",
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September"
];
/** 1 = October … 12 = September. */
function fiscalMonth(ts) {
	return (new Date(ts).getMonth() + 3) % 12 + 1;
}
/** The year is named for the September that ends it. */
function fiscalYear(ts) {
	const d = new Date(ts);
	return d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear();
}
function monthNameAt(index) {
	return MONTHS[index - 1] ?? "";
}
/** Fiscal year, then month. October is 01. September is 12. */
function monthKey(ts) {
	return `${fiscalYear(ts)}-${String(fiscalMonth(ts)).padStart(2, "0")}`;
}
function formatMonth(key) {
	const [year, month] = key.split("-");
	const name = monthNameAt(Number(month));
	if (!name) return key;
	return `${name} ${year ?? ""}`.trim();
}
function fiscalMonthName(ts) {
	return monthNameAt(fiscalMonth(ts)) || "September";
}
/** The month's piece of the table: parallel multiple 7n. */
function monthMultiple(month) {
	return 7 * month;
}
/** Sum of the twelve multiples, divided by the twelve calendars. */
function calendarValueId() {
	let sum = 0;
	for (let month = 1; month <= 12; month++) sum += monthMultiple(month);
	return sum / 12;
}
function calendarIdLabel() {
	return `${calendarValueId() * 12} ÷ 12 = ${calendarValueId()}`;
}
var SHELTER = /* @__PURE__ */ new Set([
	2,
	3,
	5
]);
var PRIME_STATIONS = [
	2,
	3,
	5,
	7,
	11,
	13,
	17,
	19,
	23
];
function catalan(n) {
	let c = 1;
	for (let k = 0; k < n; k++) c = c * (4 * k + 2) / (k + 2);
	return c;
}
function primeFactors(n) {
	if (n <= 1) return [];
	const primes = [];
	let x = n;
	for (let p = 2; p * p <= x; p++) {
		if (x % p !== 0) continue;
		primes.push(p);
		while (x % p === 0) x = Math.floor(x / p);
	}
	if (x > 1) primes.push(x);
	return primes;
}
function factorString(n) {
	if (n <= 1) return "1";
	const parts = [];
	let x = n;
	for (let p = 2; p * p <= x; p++) {
		let e = 0;
		while (x % p === 0) {
			x = Math.floor(x / p);
			e += 1;
		}
		if (e === 1) parts.push(String(p));
		else if (e > 1) parts.push(`${p}^${e}`);
	}
	if (x > 1) parts.push(String(x));
	return parts.join("·");
}
function shelter(n) {
	if (n <= 1) return true;
	let x = n;
	for (const p of SHELTER) while (x % p === 0) x = Math.floor(x / p);
	return x === 1;
}
function catalanKey(n) {
	const value = catalan(n);
	const month = n >= 1 && n <= 12 ? n : null;
	return {
		n,
		value,
		factors: factorString(value),
		primes: primeFactors(value),
		shelter: shelter(value),
		oddBridge: (n + 1 & n) === 0,
		month,
		monthName: month ? monthNameAt(month) : null,
		end: n === 12
	};
}
var YEAR_KEYS = Array.from({ length: 13 }, (_, n) => catalanKey(n));
/** First month whose key is divisible by this station. */
function stationEntry(prime) {
	return YEAR_KEYS.find((key) => key.n >= 1 && key.primes.includes(prime)) ?? null;
}
/** On the 25-ring, the shadow of a station. Only 2 and 23 shadow each other. */
function stationShadow(prime) {
	return (25 - prime) % 25;
}
function shadowPair() {
	for (const prime of PRIME_STATIONS) {
		const shadow = stationShadow(prime);
		if (shadow > prime && PRIME_STATIONS.includes(shadow)) return {
			low: prime,
			high: shadow
		};
	}
	return null;
}
function septemberLine() {
	const sep = catalanKey(12);
	return stationEntry(23)?.monthName === "September" ? `September is the end. C_12 = ${sep.factors}. Station 23 enters here. The year holds all nine.` : `September is the end. C_12 = ${sep.factors}.`;
}
/** The 2×7 table and the Catalan keys share a number at 14 and at 42. */
function tableIndexForKey(value) {
	if (value % 14 !== 0) return null;
	const n = value / 14;
	if (n < 1 || n > 6 || !Number.isInteger(n)) return null;
	return n;
}
var KEYS_VERDICT = "12 pass · 1 fail. The 3-family is not disjoint: C₇ = 429 is odd and divisible by 3.";
var SPINE_ZONES = [
	{
		id: "C",
		count: 7
	},
	{
		id: "T",
		count: 12
	},
	{
		id: "L",
		count: 5
	},
	{
		id: "S",
		count: 5
	},
	{
		id: "Co",
		count: 4
	}
];
function spineSteps() {
	const stations = new Set(PRIME_STATIONS);
	const steps = [];
	let step = 0;
	for (const zone of SPINE_ZONES) for (let i = 0; i < zone.count; i++) {
		step += 1;
		const residue = step % 25;
		steps.push({
			step,
			zone: zone.id,
			residue,
			station: stations.has(residue)
		});
	}
	return steps;
}
/** The improvement island. Any writing that arrives is seated here. */
var ISLAND = "Mandalay Bay Memorial";
/**
* A=1 … X=24, Y=25 sits on the pin (0), Z=26 falls on 1 with A.
* The alphabet is one longer than the ring. That collision is the tag, not a fix.
*/
function letterSeat(ch) {
	const code = ch.toLowerCase().charCodeAt(0);
	if (code < 97 || code > 122) return null;
	return (code - 96) % 25;
}
function grecoLineal(body, freshAt = Date.now()) {
	const seats = [];
	let trimmed = 0;
	let hasA = false;
	let hasZ = false;
	let hasY = false;
	for (const ch of body) {
		const seat = letterSeat(ch);
		if (seat == null) {
			if (ch.trim() !== "") trimmed += 1;
			continue;
		}
		const lower = ch.toLowerCase();
		if (lower === "a") hasA = true;
		if (lower === "z") hasZ = true;
		if (lower === "y") hasY = true;
		seats.push(seat);
	}
	const address = seats.reduce((sum, seat) => sum + seat, 0) % 25;
	const stations = PRIME_STATIONS.filter((prime) => seats.includes(prime));
	const tags = [`seat ${address}`];
	if (hasY) tags.push("Y on the pin");
	if (hasA && hasZ) tags.push("A and Z share 1");
	if (stations.length) tags.push(stations.join(" "));
	tags.push("fresh");
	return {
		seats,
		address,
		letters: seats.length,
		trimmed,
		tags,
		freshAt
	};
}
function linealLabel(lineal) {
	if (!lineal) return `${ISLAND} · waiting`;
	return `${ISLAND} · ${lineal.seats.slice(0, 16).join(" ")}${lineal.seats.length > 16 ? " …" : ""} · ${lineal.tags.join(" · ")}`;
}
var VOLUME_K = .018;
var MIN_RADIUS = .05;
var STORAGE_KEY = "inward.earth.v4";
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
function toneFor(id) {
	return TOPIC_TONE[id] ?? "field";
}
function dayKey(ts) {
	const d = new Date(ts);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function yearKey(ts) {
	return String(fiscalYear(ts));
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
		month: monthKey(first?.createdAt ?? 0),
		week: weekKey(first?.createdAt ?? 0),
		day: dayKey(first?.createdAt ?? 0)
	};
}
function buildMarks(files, view, cssW, cssH) {
	const ppu = Math.min(cssW, cssH) / 2 / Math.max(view.scale, 1e-12);
	const marks = [];
	const byMonth = groupBy(files, (f) => monthKey(f.createdAt));
	for (const [month, monthFiles] of byMonth) {
		const mb = bounds(monthFiles);
		const t = stamp(monthFiles);
		if (mb.r * ppu < 210) {
			marks.push({
				kind: "month",
				id: `m-${month}`,
				year: t.year,
				month,
				week: "",
				day: "",
				files: monthFiles,
				...mb
			});
			continue;
		}
		const byDay = groupBy(monthFiles, (f) => dayKey(f.createdAt));
		for (const [day, dayFiles] of byDay) {
			const db = bounds(dayFiles);
			const dayStamp = stamp(dayFiles);
			if (db.r * ppu < 150) {
				marks.push({
					kind: "day",
					id: `d-${day}`,
					year: dayStamp.year,
					month: dayStamp.month,
					week: dayStamp.week,
					day,
					files: dayFiles,
					...db
				});
				continue;
			}
			for (const file of dayFiles) {
				const fileStamp = stamp([file]);
				marks.push({
					kind: "file",
					id: `f-${file.seq}`,
					year: fileStamp.year,
					month: fileStamp.month,
					week: fileStamp.week,
					day: fileStamp.day,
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
	if (focus.kind === "month") return {
		title: formatMonth(focus.month),
		detail: "Calendar month"
	};
	if (focus.kind === "year") return {
		title: focus.year,
		detail: `Ends September · ${calendarIdLabel()}`
	};
	const ts = focus.files[0]?.createdAt;
	const seat = ts ? `${fiscalMonthName(ts)} · ${fiscalMonth(ts)} of 12 · ${calendarIdLabel()}` : calendarIdLabel();
	if (focus.kind === "week") return {
		title: formatWeek(focus.week),
		detail: seat
	};
	if (focus.kind === "day") return {
		title: formatDay(focus.day),
		detail: seat || "Day"
	};
	const file = focus.file;
	return {
		title: file ? `#${file.seq}` : "File",
		detail: seat || formatDay(focus.day)
	};
}
function EarthHud({ hintVisible, placing, placeTopic, radar, focus, query, hits, onQuery, onHit, onEarth, onTogglePlace, onPlaceTopic, onAddDot, tableLabel, onTable, keysOpen, onToggleKeys, crossOpen, onToggleCross }) {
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
						className: "text-xs text-muted",
						children: ISLAND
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
						children: placing ? "Fly, then click a root to plant" : "Months on the way out. The day is the bay. Zoom until the page is white."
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
					children: radar.axes.map((axis) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: onAddDot,
							className: "pr-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
								className: "size-4",
								strokeWidth: 1.75
							}), "Dot"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => onTable(-1),
							className: "px-3",
							children: "÷"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "px-1 text-xs tabular-nums text-muted",
							children: tableLabel
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => onTable(1),
							className: "px-3",
							children: "×"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: keysOpen ? "solid" : "ghost",
							size: "sm",
							onClick: onToggleKeys,
							className: "px-3",
							children: "Keys"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: crossOpen ? "solid" : "ghost",
							size: "sm",
							onClick: onToggleCross,
							className: "px-3",
							children: "Cross"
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
/** MD trim. The raw stays whole. The receipt is the part that rides up the peninsula. */
function trimReceipt(raw) {
	const text = raw.replace(/\s+/g, " ").trim();
	if (text.length <= 160) return text;
	const cut = text.slice(0, 160);
	const stop = Math.max(cut.lastIndexOf("."), cut.lastIndexOf(" "));
	const trimmed = (stop > 48 ? cut.slice(0, stop + 1) : cut).trim();
	return trimmed.endsWith(".") ? trimmed : `${trimmed}.`;
}
function seatWriting(file, freshAt = Date.now()) {
	const raw = file.raw ?? file.body;
	const receipt = trimReceipt(raw);
	return {
		...file,
		raw,
		receipt,
		lineal: grecoLineal(receipt, freshAt)
	};
}
function previousDay(files, today) {
	const days = [...new Set(files.map((file) => dayKey(file.createdAt)))].sort();
	let prev = null;
	for (const day of days) if (day < today) prev = day;
	return prev;
}
/** The bay opens on yesterday's receipt and a page that is already titled for today. */
function openToday(files, now = Date.now()) {
	const today = dayKey(now);
	if (files.some((file) => dayKey(file.createdAt) === today)) return files;
	const prev = previousDay(files, today);
	const prevFiles = prev ? files.filter((file) => dayKey(file.createdAt) === prev) : [];
	const from = prevFiles.map((file) => trimReceipt(file.raw ?? file.body)).filter(Boolean).join(" ");
	const body = from ? `From ${prev}. ${from}\n\nToday.` : "Today.";
	const seq = files.reduce((max, file) => Math.max(max, file.seq), 0) + 1;
	const anchor = prevFiles[prevFiles.length - 1];
	const next = {
		seq,
		createdAt: now,
		name: "Today",
		category: "keep",
		topic: "language",
		cx: anchor?.cx ?? -.75,
		cy: (anchor?.cy ?? .1) + .035,
		volume: volumeOf(body),
		body,
		raw: body,
		receipt: trimReceipt(body)
	};
	return [...files, next];
}
/** Seat whatever has not been trimmed, then open today off the previous receipt. */
function prepareBay(files, now = Date.now()) {
	return openToday(files.map((file) => file.raw && file.receipt ? file : seatWriting(file, now)), now);
}
/** Oldest receipt at the base. The newest page is the tip. */
function peninsulaCards(files, day) {
	const prev = previousDay(files, day);
	const byTime = (a, b) => a.createdAt - b.createdAt;
	const base = prev ? files.filter((file) => dayKey(file.createdAt) === prev).sort(byTime) : [];
	return [...files.filter((file) => dayKey(file.createdAt) === day).sort(byTime)].reverse().concat([...base].reverse());
}
function hasPhotos(files) {
	return files.some((file) => file.topic === "photos" || (file.photos ?? 0) > 0);
}
function Overlay({ marks, view, width, height, liveSeq, compare, pulls, onPatch, onCompare }) {
	const ppu = Math.min(width, height) / 2 / Math.max(view.scale, 1e-12);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute inset-0 z-10 overflow-hidden",
		children: marks.map((mark) => {
			const p = complexToScreen(view, mark.cx, mark.cy, width, height);
			const px = Math.max(28, mark.r * ppu * 2);
			const live = mark.kind === "file" && mark.file?.seq === liveSeq;
			const white = mark.kind === "file" && px >= 88;
			const showLabel = px > 36;
			const file = mark.file;
			const photos = hasPhotos(mark.files);
			const count = `${mark.files.length} ${mark.files.length === 1 ? "file" : "files"}`;
			const label = mark.kind === "month" ? formatMonth(mark.month) : mark.kind === "year" ? mark.year : mark.kind === "week" ? formatWeek(mark.week) : mark.kind === "day" ? formatDay(mark.day) : file ? file.receipt ? "Receipt" : `#${file.seq}` : "";
			const sub = mark.kind === "month" ? count : mark.kind === "day" ? photos ? "Photos · consolidation" : "Consolidation" : mark.kind === "year" || mark.kind === "week" ? count : file ? formatDay(mark.day) : "";
			const consolidation = mark.kind === "day" ? mark.files.map((item) => item.receipt || trimReceipt(item.body)).slice(0, 3).join(" ") : "";
			const wide = live ? Math.max(px * 1.8, 280) : px;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("earth-mark", live && "earth-mark-live"),
				style: {
					left: p.x,
					top: p.y,
					width: wide,
					height: live ? Math.max(px, 200) : px
				},
				"data-cat": mark.category,
				"data-kind": mark.kind,
				"data-canvas": white || live ? "white" : "grid",
				children: [photos && !live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "photo-chip",
					"aria-label": "Photo storage"
				}) : null, showLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: cn("earth-mark-label", live && "earth-mark-label-live"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-sm font-medium tracking-tight",
							children: label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: sub
						}),
						mark.kind === "day" && px > 72 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 line-clamp-3 text-left text-xs leading-normal",
							children: consolidation
						}) : null,
						live && file ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 grid min-h-0 flex-1 grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-h-0 flex-col",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										className: "min-h-16 w-full flex-1 resize-none bg-transparent text-xs leading-normal outline-none",
										value: file.body,
										onChange: (e) => onPatch(file.seq, { body: e.target.value }),
										onPointerDown: (e) => e.stopPropagation(),
										"aria-label": "Writing"
									}),
									px > 120 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 line-clamp-4 text-[10px] leading-snug text-muted",
										children: ["Raw · ", file.raw || file.body]
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-[10px] tabular-nums text-muted",
										children: linealLabel(file.lineal)
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-h-0 flex-col border-l border-black/10 pl-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] tracking-wide text-muted uppercase",
										children: "Comparison"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 line-clamp-6 flex-1 text-left text-xs leading-normal",
										children: compare ? compare.receipt || compare.body : "Blank. Pull a bay."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1 flex flex-wrap gap-1",
										children: [compare ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "h-8 rounded-sm bg-black/5 px-2 text-[10px]",
											onPointerDown: (e) => e.stopPropagation(),
											onClick: () => onCompare(null),
											children: "Clear"
										}) : null, pulls.slice(0, 4).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "h-8 max-w-24 truncate rounded-sm bg-black/5 px-2 text-[10px]",
											onPointerDown: (e) => e.stopPropagation(),
											onClick: () => onCompare(item),
											children: formatDay(dayKey(item.createdAt))
										}, item.seq))]
									})
								]
							})]
						}) : null
					]
				}) : null]
			}, mark.id);
		})
	});
}
function dotsFor(files, far) {
	const groups = /* @__PURE__ */ new Map();
	for (const file of files) {
		const id = far ? monthKey(file.createdAt) : dayKey(file.createdAt);
		const list = groups.get(id) ?? [];
		list.push(file);
		groups.set(id, list);
	}
	return [...groups.entries()].map(([id, list]) => {
		const cx = list.reduce((sum, file) => sum + file.cx, 0) / list.length;
		const cy = list.reduce((sum, file) => sum + file.cy, 0) / list.length;
		return {
			id,
			label: far ? formatMonth(id).split(" ")[0] ?? id : id.slice(5),
			cx,
			cy
		};
	});
}
function BayRing({ files, view, width, height, onOpen }) {
	const svgRef = (0, import_react.useRef)(null);
	const home = (0, import_react.useRef)(null);
	const far = view.scale >= .9;
	const dots = dotsFor(files, far);
	const toLocal = (clientX, clientY) => {
		const svg = svgRef.current;
		if (!svg) return {
			x: clientX,
			y: clientY
		};
		const rect = svg.getBoundingClientRect();
		return {
			x: clientX - rect.left,
			y: clientY - rect.top
		};
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		ref: svgRef,
		className: "radar-svg",
		width,
		height,
		viewBox: `0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`,
		"aria-label": "Bays",
		children: dots.map((dot) => {
			const s = complexToScreen(view, dot.cx, dot.cy, width, height);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				className: "bay-dot",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					className: "bay-handle",
					cx: s.x,
					cy: s.y,
					r: far ? 11 : 8,
					onPointerDown: (e) => {
						e.stopPropagation();
						e.preventDefault();
						home.current = dot;
						e.currentTarget.setPointerCapture(e.pointerId);
					},
					onPointerUp: (e) => {
						const target = home.current;
						home.current = null;
						if (!target) return;
						e.stopPropagation();
						const local = toLocal(e.clientX, e.clientY);
						const center = Math.hypot(local.x - width / 2, local.y - height / 2);
						if (Math.hypot(local.x - s.x, local.y - s.y) < 18 || center < Math.min(width, height) * .28) onOpen(target.cx, target.cy, far ? .18 : .05);
					}
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					className: "bay-label",
					x: s.x,
					y: s.y - 16,
					textAnchor: "middle",
					children: dot.label
				})]
			}, dot.id);
		})
	});
}
function Peninsula({ day, cards, compare, onCompare, onFly }) {
	const tip = cards[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute top-1/2 left-1/2 z-20 w-[min(16rem,40vw)] -translate-x-1/2 -translate-y-1/2",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-auto rounded-md bg-[#f7f4ee] p-3 text-[#1c1c1c] shadow-border",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[10px] tracking-wide text-[#5e594f] uppercase",
					children: "Comparison"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 line-clamp-5 min-h-16 text-xs leading-normal",
					children: compare ? compare.receipt || compare.body : "Blank. Pull a receipt."
				}),
				compare ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mt-2 h-11 rounded-sm bg-black/5 px-3 text-xs",
					onClick: () => onCompare(null),
					children: "Clear"
				}) : null
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none absolute top-24 right-3 bottom-28 z-20 flex w-44 flex-col justify-end",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "pointer-events-none mb-1 text-[10px] text-muted",
			children: formatDay(day)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex max-h-full flex-col justify-end gap-1 overflow-auto border-l border-white/20 pl-2",
			children: cards.map((file) => {
				const atTip = file.seq === tip?.seq && dayKey(file.createdAt) === day;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "pointer-events-auto relative rounded-sm bg-[#f7f4ee] px-2 py-2 text-left text-[#1c1c1c]",
					onClick: () => {
						onCompare(file);
						onFly(file);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center justify-between gap-2 text-[10px] tracking-wide text-[#5e594f] uppercase",
						children: [atTip ? "Tip" : "Receipt", hasPhotos([file]) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "photo-chip static" }) : null]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 line-clamp-3 block text-xs leading-snug",
						children: file.receipt || file.body
					})]
				}, file.seq);
			})
		})]
	})] });
}
function seatLabel(key) {
	if (key.n === 0) return "0";
	return key.monthName?.slice(0, 3) ?? String(key.n);
}
function KeysPanel({ selected, onSelect }) {
	const key = YEAR_KEYS[selected] ?? YEAR_KEYS[4];
	const steps = spineSteps();
	if (!key) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-auto rounded-xl bg-overlay p-2 shadow-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "px-1 text-xs text-fg",
				children: [
					key.n === 0 ? "Before the year" : `${key.monthName} · ${key.n} of 12`,
					key.end ? " · the end" : "",
					" · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tabular-nums",
						children: [
							"C_",
							key.n,
							" = ",
							key.value,
							" = ",
							key.factors
						]
					}),
					key.shelter ? " · shelter" : " · jump",
					key.oddBridge ? " · odd, 2-family" : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-wrap gap-1",
				children: YEAR_KEYS.map((seat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onSelect(seat.n),
					className: cn("h-11 min-w-11 rounded-md px-2 text-xs tabular-nums", selected === seat.n ? "bg-accent text-bg" : "bg-fg/8 text-fg hover:bg-fg/12", seat.end && selected !== seat.n && "ring-1 ring-accent/60"),
					children: seatLabel(seat)
				}, seat.n))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-wrap gap-0.5",
				"aria-label": "Spine of 33 steps",
				children: steps.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					title: `${step.step} ${step.zone} · residue ${step.residue}`,
					className: cn("flex h-5 w-5 items-center justify-center rounded-sm text-[9px] tabular-nums", step.station ? "bg-accent text-bg" : "bg-fg/8 text-muted"),
					children: step.station ? step.residue : ""
				}, step.step))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 px-1 text-xs text-muted",
				children: [
					"33 steps. First lap takes all nine stations. 33 closes on 8, not a station. ",
					septemberLine(),
					" ",
					KEYS_VERDICT
				]
			})
		]
	});
}
/** Unlinked expectation. BCn has recurrent fraction 1 - 1/2^(n+1). F1 is n = 0. */
function recurrentFraction(backcrosses) {
	return 1 - 2 ** -(backcrosses + 1);
}
var CROSSOVER = .1;
/** Stand-ins for named rice domestication genes. The real sweeps are about fifty. */
var SYNDROME = [
	"sh4",
	"PROG1",
	"An-1",
	"qSW5",
	"Bh4",
	"Rc",
	"OsC1",
	"LABA1"
];
function zeros() {
	return Array.from({ length: 48 }, () => 0);
}
function ones() {
	return Array.from({ length: 48 }, () => 1);
}
function founderCross() {
	return {
		maternal: zeros(),
		paternal: ones(),
		backcrosses: 0,
		selfs: 0
	};
}
function cultivated() {
	return {
		maternal: ones(),
		paternal: ones(),
		backcrosses: 0,
		selfs: 0
	};
}
function mulberry32(seed) {
	let state = seed >>> 0;
	return () => {
		state = state + 1831565813 >>> 0;
		let t = Math.imul(state ^ state >>> 15, 1 | state);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function gamete(genome, rand) {
	const out = [];
	let side = rand() < .5 ? 0 : 1;
	for (let i = 0; i < 48; i++) {
		if (i > 0 && rand() < CROSSOVER) side = 1 - side;
		const homolog = side === 0 ? genome.maternal : genome.paternal;
		out.push(homolog[i] ?? 0);
	}
	return out;
}
function holdsMarker(genome) {
	return genome.maternal[0] === 1 || genome.paternal[0] === 1;
}
function withMarker(make) {
	for (let attempt = 0; attempt < 48; attempt++) {
		const child = make();
		if (holdsMarker(child)) return child;
	}
	return make();
}
function syndromeLoad(genome) {
	let n = 0;
	for (let i = 0; i < SYNDROME.length; i++) if ((genome.maternal[i] ?? 0) === 1 || (genome.paternal[i] ?? 0) === 1) n += 1;
	return n;
}
/** One gamete from the preserved parent (all recurrent), one from this plant. */
function backcross(genome, rand) {
	return withMarker(() => ({
		maternal: zeros(),
		paternal: gamete(genome, rand),
		backcrosses: genome.backcrosses + 1,
		selfs: 0
	}));
}
/** Two gametes from this plant. The marker is kept when it can be. */
function selfCross(genome, rand) {
	return withMarker(() => ({
		maternal: gamete(genome, rand),
		paternal: gamete(genome, rand),
		backcrosses: genome.backcrosses,
		selfs: genome.selfs + 1
	}));
}
/** Cross back to the wild parent. Keep the child that dropped the most domestication loci. */
function walkBack(genome, rand) {
	let best = null;
	let bestScore = Infinity;
	for (let attempt = 0; attempt < 32; attempt++) {
		const child = {
			maternal: zeros(),
			paternal: gamete(genome, rand),
			backcrosses: genome.backcrosses + 1,
			selfs: 0
		};
		const score = syndromeLoad(child) * 1e3 + genomeStats(child).donorLoci;
		if (score < bestScore) {
			best = child;
			bestScore = score;
		}
	}
	return best ?? genome;
}
/** Selfing with no selection. A fixed allele stays fixed. */
function selfPlain(genome, rand) {
	return {
		maternal: gamete(genome, rand),
		paternal: gamete(genome, rand),
		backcrosses: genome.backcrosses,
		selfs: genome.selfs + 1
	};
}
function genomeStats(genome) {
	let recurrentAlleles = 0;
	let heterozygous = 0;
	let donorLoci = 0;
	for (let i = 0; i < 48; i++) {
		const a = genome.maternal[i] ?? 0;
		const b = genome.paternal[i] ?? 0;
		if (a === 0) recurrentAlleles += 1;
		if (b === 0) recurrentAlleles += 1;
		if (a !== b) heterozygous += 1;
		if (a === 1 || b === 1) donorLoci += 1;
	}
	return {
		recurrent: recurrentAlleles / 96,
		heterozygous,
		donorLoci,
		marker: holdsMarker(genome),
		syndrome: syndromeLoad(genome)
	};
}
function generationName(genome) {
	if (genome.backcrosses === 0 && genome.selfs === 0 && genome.maternal.every((allele) => allele === 1) && genome.paternal.every((allele) => allele === 1)) return "Cultivated";
	if (genome.selfs > 0) return `BC${genome.backcrosses} · S${genome.selfs}`;
	if (genome.backcrosses === 0) return "F1";
	return `BC${genome.backcrosses}`;
}
var STEPS = [
	"Warm",
	"Mild",
	"Cool",
	"Cold"
];
var MAIZE_FLOWER = [
	"Short-day, late. Balsas teosinte and early maize.",
	"Still tropical. The ear is already a selected organ, not a climate one.",
	"Long days start to matter. Flowering has to move earlier.",
	"ZmCCT and Vgt1. Early flower so frost does not take it. The cob does not grow from this."
];
var CANNABIS_FLOWER = [
	"A long season. More stem, not a bigger stored flower.",
	"East Asian Neolithic range. The ancestor of the crop sits near here.",
	"North-west China, about 12,000 years ago. Closest living plants are feral, and the wild parent is extinct.",
	"A shorter season. The plant finishes sooner. Flower mass does not come from the cold."
];
function StairsPanel() {
	const [maize, setMaize] = (0, import_react.useState)(0);
	const [cannabis, setCannabis] = (0, import_react.useState)(2);
	const [harvest, setHarvest] = (0, import_react.useState)(false);
	const stepBoth = (dir) => {
		const clamp = (n) => Math.max(0, Math.min(STEPS.length - 1, n + dir));
		setMaize(clamp);
		setCannabis(clamp);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-fg",
			children: "Two stairs. They do not become one cross."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted",
			children: "Corn is a tropical grass. Cannabis is a temperate herb from East Asia. Same century is not the same place, and the same climate is not a pairing."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stair, {
			name: "Maize",
			step: maize,
			note: MAIZE_FLOWER[maize] ?? "",
			organ: harvest ? "Large ear" : "Small hard ear"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stair, {
			name: "Cannabis",
			step: cannabis,
			note: CANNABIS_FLOWER[cannabis] ?? "",
			organ: harvest ? "Selected flower or fiber" : "Feral flower"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 flex flex-wrap gap-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => stepBoth(-1),
					className: "h-11 rounded-md bg-fg/8 px-3 text-xs text-fg",
					children: "Warmer"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => stepBoth(1),
					className: "h-11 rounded-md bg-fg/8 px-3 text-xs text-fg",
					children: "Colder"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setHarvest((v) => !v),
					className: cn("h-11 rounded-md px-3 text-xs", harvest ? "bg-accent text-bg" : "bg-fg/8 text-fg"),
					children: harvest ? "Harvest selected" : "No harvest selection"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs text-muted",
			children: "Cold moves the flowering clock. The ear and the flower get large only on the harvest switch, and each plant does that alone. Walking both back lands maize in warm Mexico about 9,000 years ago and cannabis in cool East Asia about 12,000. They do not meet."
		})
	] });
}
function Stair({ name, step, note, organ }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-fg",
				children: [
					name,
					" · ",
					STEPS[step],
					" · ",
					organ
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 flex gap-1",
				children: STEPS.map((label, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("h-3 flex-1 rounded-sm", i <= step ? "bg-accent" : "bg-fg/15") }, label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: note
			})
		]
	});
}
var EXPECTED = [
	0,
	1,
	2,
	3,
	4,
	5,
	6
];
function BackcrossPanel() {
	const [walk, setWalk] = (0, import_react.useState)(true);
	const [stairs, setStairs] = (0, import_react.useState)(false);
	const [seed, setSeed] = (0, import_react.useState)(7);
	const rand = (0, import_react.useMemo)(() => mulberry32(seed), [seed]);
	const [genome, setGenome] = (0, import_react.useState)(() => cultivated());
	const [parentKept, setParentKept] = (0, import_react.useState)(true);
	const stats = genomeStats(genome);
	const expected = recurrentFraction(Math.max(genome.backcrosses - (walk ? 1 : 0), 0));
	const wildPercent = walk ? stats.recurrent : stats.recurrent;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-auto w-full max-w-md rounded-xl bg-overlay p-3 shadow-border",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setStairs(false);
						setWalk(false);
						setSeed((s) => s + 1);
						setGenome(founderCross());
						setParentKept(true);
					},
					className: cn("h-11 rounded-md px-3 text-xs", !walk && !stairs ? "bg-accent text-bg" : "bg-fg/8 text-fg"),
					children: "Hold"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setStairs(false);
						setWalk(true);
						setSeed((s) => s + 1);
						setGenome(cultivated());
						setParentKept(true);
					},
					className: cn("h-11 rounded-md px-3 text-xs", walk && !stairs ? "bg-accent text-bg" : "bg-fg/8 text-fg"),
					children: "Walk back"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setStairs(true),
					className: cn("h-11 rounded-md px-3 text-xs", stairs ? "bg-accent text-bg" : "bg-fg/8 text-fg"),
					children: "Stairs"
				})
			]
		}), stairs ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StairsPanel, {})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-xs text-fg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tabular-nums",
						children: generationName(genome)
					}),
					" · ",
					walk ? "wild" : "recurrent",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tabular-nums",
						children: [Math.round(wildPercent * 1e3) / 10, "%"]
					}),
					genome.backcrosses > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						" · ",
						"expected ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums",
							children: [Math.round(expected * 1e3) / 10, "%"]
						})
					] }) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: walk ? "Fixed cultivated alleles stay if you only self. The wild copy has to be alive in a parent you kept. Eight named rice genes stand in for about fifty sweeps." : "BC3 is 15/16, 93.75%. The 96% is BC4, 31/32. It never reaches the parent."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-wrap gap-px",
				"aria-label": "Loci",
				children: Array.from({ length: 48 }, (_, i) => {
					const a = genome.maternal[i] ?? 0;
					const b = genome.paternal[i] ?? 0;
					const cultivatedAllele = a === 1 || b === 1;
					const het = a !== b;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						title: i < SYNDROME.length ? SYNDROME[i] : void 0,
						className: cn("h-3 w-1.5", i < SYNDROME.length && "ring-1 ring-fg", cultivatedAllele ? het ? "bg-accent" : "bg-fg" : "bg-fg/15")
					}, i);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-xs text-muted",
				children: [walk ? `${stats.syndrome} of ${SYNDROME.length} domestication loci remain. ${stats.donorLoci} loci still cultivated. ${stats.heterozygous} split.` : `${stats.marker ? "Marker held." : "Marker gone."} ${stats.donorLoci} loci still carry the other parent. ${stats.heterozygous} of them are split.`, walk ? " Selecting drops the named loci. The background still comes back by halves." : genome.selfs > 0 ? " Selfing does not raise the percent. The unselected loci are what fade." : " Each backcross returns half of what is left."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: !parentKept,
						onClick: () => setGenome((g) => walk ? walkBack(g, rand) : backcross(g, rand)),
						className: "h-11 rounded-md bg-fg/8 px-3 text-xs text-fg disabled:opacity-40",
						children: walk ? "To wild" : "Backcross"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setGenome((g) => walk ? selfPlain(g, rand) : selfCross(g, rand)),
						className: "h-11 rounded-md bg-fg/8 px-3 text-xs text-fg",
						children: "Self"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setParentKept((v) => !v),
						className: cn("h-11 rounded-md px-3 text-xs", parentKept ? "bg-accent text-bg" : "bg-fg/8 text-fg"),
						children: parentKept ? walk ? "Wild parent kept" : "Parent kept" : walk ? "Wild parent gone" : "Parent gone"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setSeed((s) => s + 1);
							setGenome(walk ? cultivated() : founderCross());
							setParentKept(true);
						},
						className: "h-11 rounded-md bg-fg/8 px-3 text-xs text-fg",
						children: "Reset"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs tabular-nums text-muted",
				children: EXPECTED.map((n) => `BC${n === 0 ? " (F1)" : n} ${Math.round(recurrentFraction(n) * 1e3) / 10}%`).join(" · ")
			})
		] })]
	});
}
/** The year is the first hypotenuse. October starts it. September is the end. */
function KeyMap({ view, width, height, selected, onSelect }) {
	const tri = triangle(1);
	const to = (x, y) => complexToScreen(view, x, y, width, height);
	const seats = YEAR_KEYS.filter((key) => key.n >= 1);
	const at = (n) => {
		const t = n / 12;
		return to(tri.origin.x + (tri.drop.x - tri.origin.x) * t, tri.origin.y + (tri.drop.y - tri.origin.y) * t);
	};
	const pair = shadowPair();
	const low = pair ? stationEntry(pair.low) : null;
	const high = pair ? stationEntry(pair.high) : null;
	const chord = low && high ? {
		a: at(low.n),
		b: at(high.n)
	} : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "times-svg",
		width,
		height,
		viewBox: `0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`,
		"aria-label": "Catalan year on the diagonal",
		children: [chord && low && high ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
			className: "times-axis",
			strokeDasharray: "4 4",
			x1: chord.a.x,
			y1: chord.a.y,
			x2: chord.b.x,
			y2: chord.b.y
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
			className: "times-label",
			x: (chord.a.x + chord.b.x) / 2 + 8,
			y: (chord.a.y + chord.b.y) / 2,
			children: [
				pair?.low,
				" ↔ ",
				pair?.high
			]
		})] }) : null, seats.map((key) => {
			const p = at(key.n);
			const entry = key.primes.filter((prime) => stationEntry(prime)?.n === key.n);
			const live = key.n === selected || key.end;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				className: "pointer-events-auto cursor-pointer",
				onClick: () => onSelect(key.n),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: p.x,
					cy: p.y,
					r: key.end ? 7 : live ? 5 : 3.5,
					className: key.end || key.n === selected ? "key-end" : "key-seat"
				}), entry.length || key.end || key.n === selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
					className: "times-label",
					x: p.x + 10,
					y: p.y - 8,
					children: [key.monthName?.slice(0, 3), entry.length ? ` · ${entry.join(" ")}` : ""]
				}) : null]
			}, key.n);
		})]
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
function TimesTable({ n, view, width, height }) {
	const indices = stackIndices(n);
	const to = (x, y) => complexToScreen(view, x, y, width, height);
	const axisEnd = triangle(Math.max(n, 1));
	const origin = to(TABLE_ORIGIN.x, TABLE_ORIGIN.y);
	const axisX = to(axisEnd.parallel.x, axisEnd.parallel.y);
	const factorMark = to(TABLE_ORIGIN.x + TABLE_UNIT, TABLE_ORIGIN.y - 2 * TABLE_UNIT);
	const factorFoot = to(TABLE_ORIGIN.x + TABLE_UNIT, TABLE_ORIGIN.y);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "times-svg",
		width,
		height,
		viewBox: `0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`,
		"aria-label": "Times table",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
				className: "times-axis",
				x1: origin.x,
				y1: origin.y,
				x2: axisX.x,
				y2: axisX.y
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
				className: "times-axis",
				x1: factorFoot.x,
				y1: factorFoot.y,
				x2: factorMark.x,
				y2: factorMark.y
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				className: "times-label",
				x: factorMark.x + 6,
				y: factorMark.y,
				children: "2"
			}),
			indices.map((index) => {
				const tri = triangle(index);
				const o = to(tri.origin.x, tri.origin.y);
				const p = to(tri.parallel.x, tri.parallel.y);
				const q = to(tri.drop.x, tri.drop.y);
				const live = Math.abs(index - n) < 1e-6;
				const mid = to((tri.origin.x + tri.drop.x) / 2, (tri.origin.y + tri.drop.y) / 2);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: live ? "times-live" : "times-ghost",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: o.x,
							y1: o.y,
							x2: p.x,
							y2: p.y
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: p.x,
							y1: p.y,
							x2: q.x,
							y2: q.y
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: o.x,
							y1: o.y,
							x2: q.x,
							y2: q.y
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M ${p.x - 8} ${p.y} L ${p.x - 8} ${p.y + 8} L ${p.x} ${p.y + 8}` }),
						live ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								className: "times-label",
								x: (o.x + p.x) / 2,
								y: o.y - 8,
								textAnchor: "middle",
								children: tri.run
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								className: "times-label",
								x: p.x + 8,
								y: (p.y + q.y) / 2,
								children: tri.product
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								className: "times-label",
								x: mid.x + 8,
								y: mid.y,
								children: hypotenuseLabel(index)
							})
						] }) : null
					]
				}, index);
			})
		]
	});
}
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
var RADAR_KEY = "inward.radar.v2";
function angleOf(axis) {
	return Math.atan2(axis.cy - RADAR_CENTER.cy, axis.cx - RADAR_CENTER.cx);
}
function clockwiseAxes(axes) {
	return [...axes].sort((a, b) => angleOf(b) - angleOf(a));
}
function defaultRadar() {
	const values = {};
	for (const axis of AXES) values[axis.id] = 0;
	return {
		axes: AXES.map((axis) => ({ ...axis })),
		values
	};
}
function clampRadar(n) {
	return Math.round(Math.min(10, Math.max(-10, n)));
}
function loadRadar() {
	const base = defaultRadar();
	if (typeof window === "undefined") return base;
	try {
		const raw = window.localStorage.getItem(RADAR_KEY);
		if (!raw) return base;
		const parsed = JSON.parse(raw);
		if (!parsed.values || typeof parsed.values !== "object") return base;
		const axes = Array.isArray(parsed.axes) && parsed.axes.length >= AXES.length ? parsed.axes.filter((axis) => !!axis && typeof axis.id === "string" && typeof axis.label === "string" && typeof axis.cx === "number" && typeof axis.cy === "number") : base.axes;
		const values = {};
		for (const axis of axes) {
			const n = parsed.values[axis.id];
			values[axis.id] = typeof n === "number" ? clampRadar(n) : 0;
		}
		return rezero({
			axes,
			values
		});
	} catch {
		return base;
	}
}
function saveRadar(model) {
	try {
		window.localStorage.setItem(RADAR_KEY, JSON.stringify(model));
	} catch {}
}
function rezero(model, hold) {
	const ids = model.axes.map((axis) => axis.id);
	const values = {};
	for (const id of ids) values[id] = model.values[id] ?? 0;
	for (let pass = 0; pass < 8; pass++) {
		const sum = ids.reduce((s, id) => s + (values[id] ?? 0), 0);
		if (Math.abs(sum) < 1e-6) break;
		const pool = (hold ? ids.filter((id) => id !== hold) : ids).filter((id) => {
			const v = values[id] ?? 0;
			return sum > 0 ? v > -10 : v < 10;
		});
		if (pool.length === 0) break;
		const share = sum / pool.length;
		for (const id of pool) values[id] = (values[id] ?? 0) - share;
	}
	for (const id of ids) values[id] = clampRadar(values[id] ?? 0);
	let sum = ids.reduce((s, id) => s + (values[id] ?? 0), 0);
	const pool = ids.filter((id) => id !== hold);
	let guard = 0;
	while (sum !== 0 && guard < 48) {
		let moved = false;
		for (const id of pool) {
			if (sum === 0) break;
			const v = values[id] ?? 0;
			if (sum > 0 && v > -10) {
				values[id] = v - 1;
				sum -= 1;
				moved = true;
			} else if (sum < 0 && v < 10) {
				values[id] = v + 1;
				sum += 1;
				moved = true;
			}
		}
		if (!moved) break;
		guard += 1;
	}
	return {
		axes: model.axes,
		values
	};
}
function addSpoke(model) {
	const order = clockwiseAxes(model.axes);
	let best = 0;
	let bestGap = -1;
	for (let i = 0; i < order.length; i++) {
		let gap = angleOf(order[i]) - angleOf(order[(i + 1) % order.length]);
		if (gap < 0) gap += Math.PI * 2;
		if (gap > bestGap) {
			bestGap = gap;
			best = i;
		}
	}
	const mid = angleOf(order[best]) - bestGap / 2;
	const reach = order.reduce((s, axis) => s + Math.hypot(axis.cx - RADAR_CENTER.cx, axis.cy - RADAR_CENTER.cy), 0) / order.length;
	const id = `dot-${order.length + 1}`;
	const axis = {
		id,
		label: `Dot ${order.length + 1}`,
		cx: RADAR_CENTER.cx + Math.cos(mid) * reach,
		cy: RADAR_CENTER.cy + Math.sin(mid) * reach
	};
	return rezero({
		axes: [...model.axes, axis],
		values: {
			...model.values,
			[id]: 0
		}
	});
}
function harvest(files, model) {
	return files.filter((file) => (model.values[file.topic] ?? 0) > -9).map((file) => {
		const weight = ((model.values[file.topic] ?? 0) + 10) / 20;
		return {
			...file,
			volume: Math.max(4, Math.round(file.volume * (.45 + weight)))
		};
	});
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
	const [tableN, setTableN] = (0, import_react.useState)(1);
	const [keysOpen, setKeysOpen] = (0, import_react.useState)(false);
	const [crossOpen, setCrossOpen] = (0, import_react.useState)(false);
	const [keyN, setKeyN] = (0, import_react.useState)(12);
	const [compare, setCompare] = (0, import_react.useState)(null);
	filesRef.current = files;
	placingRef.current = placing;
	queryRef.current = query;
	radarRef.current = radar;
	(0, import_react.useEffect)(() => {
		setFiles(prepareBay(loadEarth()));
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
	(0, import_react.useLayoutEffect)(() => {
		const host = hostRef.current;
		if (!host) return;
		const next = {
			w: host.clientWidth,
			h: host.clientHeight
		};
		if (next.w < 2 || next.h < 2) return;
		sizeRef.current = next;
		setSize(next);
	}, []);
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
			category: toneFor(placeTopic),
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
	(0, import_react.useEffect)(() => {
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
				return list.map((file) => file.seq === next.seq ? seated : file);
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
			volume: patch.body != null ? volumeOf(patch.body) : f.volume,
			lineal: patch.body != null && patch.body !== f.body ? void 0 : f.lineal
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
			hud.scale >= .55 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BayRing, {
				files: visible,
				view: hud,
				width: size.w,
				height: size.h,
				onOpen: (cx, cy, scale) => {
					animateTo({
						cx,
						cy,
						scale,
						iterations: itersFor(scale)
					});
					hideHint();
				}
			}) : null,
			keysOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TimesTable, {
				n: tableN,
				view: hud,
				width: size.w,
				height: size.h
			}) : null,
			crossOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute top-24 left-3 z-20 w-[min(100%-1.5rem,28rem)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackcrossPanel, {})
			}) : null,
			keysOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyMap, {
				view: hud,
				width: size.w,
				height: size.h,
				selected: keyN,
				onSelect: (n) => {
					setKeyN(n);
					const index = tableIndexForKey(YEAR_KEYS[n]?.value ?? 0);
					if (index == null) return;
					const framed = frameTriangle(index, 0);
					setTableN(index);
					animateTo({
						...framed,
						iterations: itersFor(framed.scale)
					});
				}
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overlay, {
				marks,
				view: hud,
				width: size.w,
				height: size.h,
				liveSeq,
				compare,
				pulls: visible.filter((file) => file.seq !== liveSeq),
				onPatch,
				onCompare: setCompare
			}),
			hud.scale < .55 && focus && (focus.kind === "day" || focus.kind === "file") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Peninsula, {
				day: focus.day,
				cards: peninsulaCards(visible, focus.day),
				compare,
				onCompare: setCompare,
				onFly: (file) => {
					const scale = Math.max(fileRadius(file.volume) / .42, .02);
					animateTo({
						cx: file.cx,
						cy: file.cy,
						scale,
						iterations: itersFor(scale)
					});
				}
			}) : null,
			keysOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute inset-x-0 bottom-28 z-20 mx-auto w-full max-w-3xl px-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeysPanel, {
					selected: keyN,
					onSelect: (n) => {
						setKeyN(n);
						const index = tableIndexForKey(YEAR_KEYS[n]?.value ?? 0);
						if (index == null) return;
						const framed = frameTriangle(index, 0);
						setTableN(index);
						animateTo({
							...framed,
							iterations: itersFor(framed.scale)
						});
					}
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EarthHud, {
				hintVisible,
				placing,
				placeTopic,
				radar,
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
				onPlaceTopic: setPlaceTopic,
				onAddDot: () => {
					setRadar((prev) => addSpoke(prev));
					hideHint();
				},
				tableLabel: tableEquation(tableN),
				onTable: (dir) => {
					const next = stepIndex(tableN, dir);
					const framed = frameTriangle(next, 0);
					setTableN(next);
					animateTo({
						...framed,
						iterations: itersFor(framed.scale)
					});
					hideHint();
				},
				keysOpen,
				onToggleKeys: () => setKeysOpen((open) => !open),
				crossOpen,
				onToggleCross: () => setCrossOpen((open) => !open)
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
