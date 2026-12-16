<script>
	import { smoothPath } from './format.js';

	let { values = [], color = 'var(--c-accent)', height = 36 } = $props();

	const W = 100;

	const d = $derived.by(() => {
		if (values.length < 2) return '';
		const min = Math.min(...values);
		const max = Math.max(...values);
		const span = max - min || 1;
		const pts = values.map((v, i) => ({
			x: (i / (values.length - 1)) * W,
			y: 4 + (1 - (v - min) / span) * (height - 8)
		}));
		return smoothPath(pts, 2, height - 2);
	});
</script>

<svg viewBox="0 0 {W} {height}" preserveAspectRatio="none" {height} aria-hidden="true">
	{#if d}
		<path {d} style="stroke:{color}" />
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	path {
		fill: none;
		stroke-width: 2.2;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
	}
</style>
