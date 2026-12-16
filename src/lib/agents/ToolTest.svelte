<script>
	import { agentsStore as store } from './agents.svelte.js';

	let { toolId, onclose } = $props();

	const tool = $derived(store.tools.find((t) => t.id === toolId));

	let input = $state('');
	let output = $state('');
	let error = $state('');
	let running = $state(false);

	async function run(event) {
		event.preventDefault();
		running = true;
		error = '';
		output = '';
		const result = await store.useTool(toolId, input);
		running = false;
		if (result.ok) output = result.output;
		else error = result.error;
	}
</script>

{#if tool}
	<form onsubmit={run} novalidate>
		<p class="desc">{tool.description || 'No description.'}</p>

		<div class="field">
			<label for="tt-input">{tool.id === 't-calc' ? 'Expression' : 'Input'}</label>
			<textarea
				id="tt-input"
				class="input"
				rows="2"
				bind:value={input}
				placeholder={tool.id === 't-calc' ? '12 * (3 + 4)' : 'What should the tool work on?'}
			></textarea>
		</div>

		{#if error}<p class="err" role="alert">{error}</p>{/if}
		{#if output}<pre class="out" aria-live="polite">{output}</pre>{/if}

		<div class="actions">
			<button type="button" class="btn" onclick={() => onclose?.()}>Close</button>
			<button type="submit" class="btn primary" disabled={running}>
				{#if running}<span class="spin" aria-hidden="true"></span> Running…{:else}Run tool{/if}
			</button>
		</div>
	</form>
{/if}

<style>
	form {
		display: grid;
		gap: 14px;
	}
	.desc {
		margin: 0;
		color: var(--c-muted);
		font-size: 0.9rem;
	}
	.out {
		margin: 0;
		padding: 12px;
		border: 1px solid var(--c-border);
		border-radius: 10px;
		background: var(--c-bg);
		font:
			0.85rem/1.5 ui-monospace,
			'SF Mono',
			Menlo,
			Consolas,
			monospace;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.spin {
		width: 14px;
		height: 14px;
		border: 2px solid color-mix(in srgb, currentColor 30%, transparent);
		border-top-color: currentColor;
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
	}
	@keyframes spin {
		to {
			rotate: 360deg;
		}
	}
</style>
