<script>
	import Icon from './Icon.svelte';
	import Sparkline from './Sparkline.svelte';

	/** tone: 1–4, picks the accent colour. trend: 'up' | 'down' | 'flat' */
	let { icon, tone = 1, label, value, delta = '', trend = 'up', spark = [] } = $props();
</script>

<div class="stat tone-{tone}">
	<span class="icon-tile"><Icon name={icon} size={26} /></span>
	<div class="body">
		<span class="label">{label}</span>
		<div class="val">
			<strong>{value}</strong>
			{#if delta}
				<span class="delta {trend}">
					{#if trend !== 'flat'}<Icon name={trend === 'down' ? 'down' : 'up'} size={13} stroke={2.4} />{/if}
					{delta}
				</span>
			{/if}
		</div>
	</div>
	<div class="spark"><Sparkline values={spark} color="var(--tone)" /></div>
</div>

<style>
	.stat {
		display: flex;
		align-items: center;
		gap: 14px;
		min-width: 0;
		padding: 16px;
		border: 1px solid color-mix(in srgb, var(--tone) 22%, var(--c-border));
		border-radius: 16px;
		background: color-mix(in srgb, var(--tone) 6%, var(--c-surface));
	}
	.icon-tile {
		flex: none;
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		border-radius: 50%;
		background: color-mix(in srgb, var(--tone) 16%, transparent);
		color: var(--tone);
	}
	.body {
		display: grid;
		min-width: 0;
		line-height: 1.25;
	}
	.label {
		color: var(--c-muted);
		font-size: 0.85rem;
		white-space: nowrap;
	}
	.val {
		display: flex;
		align-items: baseline;
		gap: 8px;
		flex-wrap: wrap;
	}
	strong {
		font-size: 1.9rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.delta {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		font-size: 0.78rem;
		font-weight: 600;
		white-space: nowrap;
	}
	.delta.up {
		color: var(--c-ok);
	}
	.delta.down {
		color: var(--c-danger);
	}
	.delta.flat {
		color: var(--c-muted);
	}
	.spark {
		flex: 1;
		min-width: 40px;
		max-width: 130px;
		margin-left: auto;
	}
</style>
