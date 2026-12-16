<script>
	import { niceScale, smoothPath } from './format.js';

	/**
	 * labels: x labels, one per point
	 * series: [{ name, color, values: number[], area?: boolean, unit?: string }]
	 */
	let { labels = [], series = [], height = 240, ariaLabel = 'Line chart' } = $props();

	const uid = Math.random().toString(36).slice(2, 8);
	const PAD = { l: 34, r: 12, t: 12, b: 26 };

	let width = $state(0);
	/** @type {number | null} */
	let hover = $state(null);

	const scale = $derived(niceScale(Math.max(0, ...series.flatMap((s) => s.values)), 4));
	const iw = $derived(Math.max(0, width - PAD.l - PAD.r));
	const ih = $derived(height - PAD.t - PAD.b);
	const ticks = $derived(Array.from({ length: 5 }, (_, i) => i * scale.step));
	const every = $derived(Math.max(1, Math.ceil(labels.length / Math.max(1, Math.floor(iw / 56)))));

	const x = (i) => PAD.l + (labels.length > 1 ? (i * iw) / (labels.length - 1) : iw / 2);
	const y = (v) => PAD.t + ih - (v / scale.max) * ih;

	const lines = $derived(
		series.map((s) => {
			const pts = s.values.map((v, i) => ({ x: x(i), y: y(v) }));
			const d = smoothPath(pts, PAD.t, PAD.t + ih);
			const area = pts.length > 1 ? `${d}L${pts[pts.length - 1].x.toFixed(1)},${y(0)}L${pts[0].x.toFixed(1)},${y(0)}Z` : '';
			return { ...s, pts, d, area };
		})
	);

	function move(event) {
		if (!labels.length || !iw) return;
		const box = event.currentTarget.getBoundingClientRect();
		const ratio = (event.clientX - box.left - PAD.l) / iw;
		hover = Math.min(labels.length - 1, Math.max(0, Math.round(ratio * (labels.length - 1))));
	}

	const tipLeft = $derived(hover === null ? 0 : Math.min(Math.max(x(hover), 70), width - 70));
</script>

<div class="chart" bind:clientWidth={width} style="height:{height}px">
	{#if width > 0}
		<svg {width} {height} role="img" aria-label={ariaLabel}>
			<defs>
				{#each lines as line, i (i)}
					<linearGradient id="g-{uid}-{i}" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" style="stop-color:{line.color};stop-opacity:0.28" />
						<stop offset="100%" style="stop-color:{line.color};stop-opacity:0" />
					</linearGradient>
				{/each}
			</defs>

			{#each ticks as tick (tick)}
				<line class="grid" x1={PAD.l} x2={width - PAD.r} y1={y(tick)} y2={y(tick)} />
				<text class="ylab" x={PAD.l - 8} y={y(tick)} dy="0.32em" text-anchor="end">{tick}</text>
			{/each}

			{#each labels as label, i (i)}
				{#if i % every === 0 || i === labels.length - 1}
					<text class="xlab" x={x(i)} y={height - 6} text-anchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}>{label}</text>
				{/if}
			{/each}

			{#each lines as line, i (i)}
				{#if line.area && line.area !== ''}
					{#if i === 0}<path d={line.area} fill="url(#g-{uid}-{i})" />{/if}
				{/if}
				<path d={line.d} class="line" style="stroke:{line.color}" />
			{/each}

			{#if hover !== null}
				<line class="cursor" x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + ih} />
				{#each lines as line, i (i)}
					{#if line.pts[hover]}
						<circle cx={line.pts[hover].x} cy={line.pts[hover].y} r="4.5" class="dot" style="stroke:{line.color}" />
					{/if}
				{/each}
			{/if}

			<rect class="hit" x={PAD.l} y="0" width={iw} {height} onpointermove={move} onpointerleave={() => (hover = null)} role="presentation" />
		</svg>

		{#if hover !== null}
			<div class="tip" style="left:{tipLeft}px" role="status">
				<strong>{labels[hover]}</strong>
				{#each series as s (s.name)}
					<span><i style="background:{s.color}"></i>{s.values[hover]}{s.unit ?? ''} {s.name.toLowerCase()}</span>
				{/each}
			</div>
		{/if}
	{/if}
</div>

<style>
	.chart {
		position: relative;
		width: 100%;
		min-width: 0;
	}
	svg {
		display: block;
		overflow: visible;
	}
	.grid {
		stroke: var(--c-border);
		stroke-width: 1;
		stroke-dasharray: 3 4;
	}
	.ylab,
	.xlab {
		fill: var(--c-muted);
		font-size: 11px;
	}
	.line {
		fill: none;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.cursor {
		stroke: var(--c-muted);
		stroke-width: 1;
		stroke-dasharray: 4 4;
	}
	.dot {
		fill: var(--c-surface);
		stroke-width: 2.4;
	}
	.hit {
		fill: transparent;
		touch-action: pan-y;
	}
	.tip {
		position: absolute;
		top: 0;
		translate: -50% 0;
		display: grid;
		gap: 2px;
		padding: 8px 10px;
		border: 1px solid var(--c-border);
		border-radius: 10px;
		background: var(--c-surface);
		box-shadow: 0 6px 20px rgb(0 0 0 / 0.14);
		font-size: 0.78rem;
		white-space: nowrap;
		pointer-events: none;
	}
	.tip span {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--c-muted);
	}
	.tip i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}
</style>
