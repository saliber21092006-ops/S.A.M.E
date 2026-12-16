<script>
	/**
	 * steps: [{ id, label, state: 'active'|'done'|'error', progress?, detail? }]
	 * generating: true while the agent is still working on this message
	 * stopped: the user stopped the run
	 */
	let { steps = [], generating = false, stopped = false } = $props();

	let manual = $state(null); // null = automatic, true/false = the user's choice

	// Open while working, collapse to a one-line summary once the answer is there
	const open = $derived(manual ?? generating);

	const active = $derived(steps.find((s) => s.state === 'active'));
	const failed = $derived(steps.some((s) => s.state === 'error'));

	const title = $derived(
		generating
			? (active?.label ?? 'Working…')
			: stopped
				? 'Stopped'
				: failed
					? 'Finished with errors'
					: `Worked through ${steps.length} step${steps.length === 1 ? '' : 's'}`
	);
</script>

{#if steps.length}
	<div class="steps" class:live={generating}>
		<button
			type="button"
			class="head"
			aria-expanded={open}
			onclick={() => (manual = !open)}
		>
			<span class="lead" aria-hidden="true">
				{#if generating}
					<i class="spin"></i>
				{:else if failed}
					<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 8v5M12 17h.01" /></svg>
				{:else}
					<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10" /></svg>
				{/if}
			</span>
			<span class="title" class:shimmer={generating}>{title}</span>
			<svg class="chev" class:flip={open} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
		</button>

		{#if open}
			<ol class="list" aria-live="polite">
				{#each steps as s (s.id)}
					<li class={s.state}>
						<span class="dot" aria-hidden="true">
							{#if s.state === 'active'}<i class="spin sm"></i>{/if}
						</span>
						<div class="body">
							<span class="label">{s.label}</span>
							{#if s.detail}<span class="detail">{s.detail}</span>{/if}
							{#if s.state === 'active' && typeof s.progress === 'number'}
								<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={s.progress}>
									<span style:width="{s.progress}%"></span>
								</div>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
		{/if}
	</div>
{/if}

<style>
	.steps {
		margin: 0 0 10px;
		font-size: 0.88rem;
		color: var(--c-muted);
	}
	.head {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		max-width: 100%;
		padding: 4px 8px 4px 4px;
		margin-left: -4px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	.head:hover {
		background: var(--c-surface-2);
		color: var(--c-text);
	}
	.head:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	.lead {
		display: grid;
		place-items: center;
		width: 18px;
		height: 18px;
		flex: none;
	}
	.title {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.title.shimmer {
		background: linear-gradient(90deg, var(--c-muted) 30%, var(--c-text) 50%, var(--c-muted) 70%);
		background-size: 200% 100%;
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
		animation: shimmer 1.8s linear infinite;
	}
	.chev {
		flex: none;
		transition: transform 0.15s;
	}
	.chev.flip {
		transform: rotate(180deg);
	}

	.list {
		list-style: none;
		margin: 6px 0 0 8px;
		padding: 0 0 0 14px;
		border-left: 1px solid var(--c-border, rgba(0, 0, 0, 0.12));
		display: grid;
		gap: 8px;
	}
	li {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		animation: in 0.2s ease-out;
	}
	.dot {
		position: relative;
		flex: none;
		display: grid;
		place-items: center;
		width: 12px;
		height: 12px;
		margin-top: 4px;
		margin-left: -21px;
		border-radius: 50%;
		background: var(--c-bg, #fff);
	}
	li.done .dot::before,
	li.error .dot::before {
		content: '';
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--c-accent);
	}
	li.error .dot::before {
		background: #c0392b;
	}
	li.error .label {
		color: #c0392b;
	}
	li.active .label {
		color: var(--c-text);
	}
	.body {
		display: grid;
		gap: 2px;
		min-width: 0;
	}
	.label {
		overflow-wrap: anywhere;
	}
	.detail {
		font-size: 0.8rem;
		opacity: 0.8;
		overflow-wrap: anywhere;
	}
	.bar {
		height: 4px;
		margin-top: 4px;
		border-radius: 2px;
		background: var(--c-surface-2);
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
		background: var(--c-accent);
		transition: width 0.25s ease;
	}

	.spin {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		border: 2px solid var(--c-surface-2, #ddd);
		border-top-color: var(--c-accent);
		animation: rot 0.8s linear infinite;
	}
	.spin.sm {
		width: 11px;
		height: 11px;
		border-width: 2px;
	}

	@keyframes rot {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes shimmer {
		to {
			background-position: -200% 0;
		}
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(2px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.spin,
		.title.shimmer {
			animation: none;
		}
	}
</style>
