<script>
	/** Circular progress. value is 0–100. */
	let { value = 0, size = 46, stroke = 5, color = 'var(--c-accent)', label = '', children } = $props();

	const r = $derived((size - stroke) / 2);
	const c = $derived(2 * Math.PI * r);
	const clamped = $derived(Math.min(100, Math.max(0, value)));
</script>

<div
	class="ring"
	style="width:{size}px;height:{size}px"
	role="progressbar"
	aria-valuemin="0"
	aria-valuemax="100"
	aria-valuenow={Math.round(clamped)}
	aria-label={label || undefined}
>
	<svg width={size} height={size} viewBox="0 0 {size} {size}" aria-hidden="true">
		<circle class="track" cx={size / 2} cy={size / 2} {r} stroke-width={stroke} />
		<circle
			class="bar"
			cx={size / 2}
			cy={size / 2}
			{r}
			stroke-width={stroke}
			stroke-dasharray={c}
			stroke-dashoffset={c * (1 - clamped / 100)}
			style="stroke:{color}"
		/>
	</svg>
	<span class="text">{#if children}{@render children()}{:else}{Math.round(clamped)}%{/if}</span>
</div>

<style>
	.ring {
		position: relative;
		flex: none;
	}
	svg {
		display: block;
		rotate: -90deg;
	}
	circle {
		fill: none;
	}
	.track {
		stroke: var(--c-surface-2);
	}
	.bar {
		stroke-linecap: round;
		transition: stroke-dashoffset 0.6s ease;
	}
	.text {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: 0.72rem;
		font-weight: 650;
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			transition: none;
		}
	}
</style>
