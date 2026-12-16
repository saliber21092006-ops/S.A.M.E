/** Small formatting and chart helpers. Plain JS, no Svelte, easy to test. */

/** Icons an agent can use as its avatar (names from Icon.svelte). */
export const AGENT_ICONS = ['bot', 'calc', 'search', 'sliders', 'briefcase', 'pen', 'code', 'chart', 'globe', 'mail', 'folder', 'sparkle'];

/** Stable accent tone (1–4) for an id, so each agent keeps its colour. */
export const toneOf = (id) => 1 + ([...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % 4);

/** 125000 -> "2m ago" */
export function ago(ts, now = Date.now()) {
	if (!ts) return '';
	const s = Math.max(0, Math.round((now - ts) / 1000));
	if (s < 10) return 'just now';
	if (s < 60) return `${s}s ago`;
	const m = Math.floor(s / 60);
	if (m < 60) return `${m}m ago`;
	const h = Math.floor(m / 60);
	if (h < 24) return `${h}h ago`;
	const d = Math.floor(h / 24);
	return d === 1 ? 'Yesterday' : `${d}d ago`;
}

/** 95000 -> "1m 35s" */
export function duration(ms) {
	const s = Math.max(0, Math.round(ms / 1000));
	if (s < 60) return `${s}s`;
	const m = Math.floor(s / 60);
	if (m < 60) return `${m}m ${s % 60}s`;
	return `${Math.floor(m / 60)}h ${m % 60}m`;
}

/** "ada.lovelace" -> "AL" */
export function initials(name) {
	return (
		String(name ?? '')
			.split(/[\s._-]+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w[0])
			.join('')
			.toUpperCase() || '?'
	);
}

/** Rounded percentage change of `now` against `before`; 0 when there is nothing to compare with. */
export function pctChange(now, before) {
	return before > 0 ? Math.round(((now - before) / before) * 100) : 0;
}

/** "Dec 12" for a YYYY-MM-DD key. */
export function dayLabel(key) {
	const [y, m, d] = key.split('-').map(Number);
	return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Local YYYY-MM-DD */
export function dayKey(ts = Date.now()) {
	const d = new Date(ts);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Axis scale with `ticks` even steps: niceScale(92) -> { max: 100, step: 25 } */
export function niceScale(maxValue, ticks = 4) {
	if (!(maxValue > 0)) return { max: ticks, step: 1 };
	const raw = maxValue / ticks;
	const exp = Math.pow(10, Math.floor(Math.log10(raw)));
	const step = [1, 2, 2.5, 5, 10].map((m) => m * exp).find((s) => s >= raw) ?? 10 * exp;
	return { max: step * ticks, step };
}

/** Smooth SVG path through points (Catmull-Rom converted to cubic Béziers). */
export function smoothPath(pts, minY = -Infinity, maxY = Infinity) {
	if (!pts.length) return '';
	const clamp = (v) => Math.min(maxY, Math.max(minY, v));
	let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
	for (let i = 0; i < pts.length - 1; i++) {
		const p0 = pts[i - 1] ?? pts[i];
		const p1 = pts[i];
		const p2 = pts[i + 1];
		const p3 = pts[i + 2] ?? p2;
		const c1x = p1.x + (p2.x - p0.x) / 6;
		const c1y = clamp(p1.y + (p2.y - p0.y) / 6);
		const c2x = p2.x - (p3.x - p1.x) / 6;
		const c2y = clamp(p2.y - (p3.y - p1.y) / 6);
		d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
	}
	return d;
}

/** Small deterministic random generator so demo data looks the same on every reload. */
export function seededRandom(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Evaluates a plain arithmetic expression (digits and + - * / ^ % ( ) . only). Returns null if invalid. */
export function calculate(expression) {
	const text = String(expression ?? '').trim();
	if (!text || text.length > 200 || !/^[0-9+\-*/^%().\s]+$/.test(text)) return null;
	try {
		const value = Function(`"use strict"; return (${text.replace(/\^/g, '**')});`)();
		return typeof value === 'number' && Number.isFinite(value) ? value : null;
	} catch {
		return null;
	}
}
