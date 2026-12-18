<!-- <script>
	import { agentsStore as store } from './agents.svelte.js';
	import { ui } from './ui.svelte.js';

	/** agentId: preselect an agent (optional) */
	let { agentId = null, onclose } = $props();

	const choices = $derived(store.agents.filter((a) => a.enabled));

	let selected = $state(store.agents.find((a) => a.id === agentId && a.enabled)?.id ?? store.agents.find((a) => a.enabled)?.id ?? '');
	let task = $state('');
	let error = $state('');

	function submit(event) {
		event.preventDefault();
		const result = store.startRun(selected, task);
		if (!result.ok) {
			error = result.error;
			return;
		}
		ui.toast('Task started');
		onclose?.();
	}
</script>

<form onsubmit={submit} novalidate>
	{#if choices.length === 0}
		<p class="hint">Every agent is stopped. Start one from My Agents, or create a new agent first.</p>
		<div class="actions">
			<button type="button" class="btn" onclick={() => onclose?.()}>Close</button>
		</div>
	{:else}
		<div class="field">
			<label for="run-agent">Agent</label>
			<select id="run-agent" class="input" bind:value={selected}>
				{#each choices as agent (agent.id)}
					<option value={agent.id}>{agent.name}</option>
				{/each}
			</select>
		</div>

		<div class="field">
			<label for="run-task">Task</label>
			<textarea id="run-task" class="input" rows="3" bind:value={task} maxlength="200" placeholder="e.g. Summarise this week’s support tickets"></textarea>
		</div>

		{#if error}<p class="err" role="alert">{error}</p>{/if}

		<div class="actions">
			<button type="button" class="btn" onclick={() => onclose?.()}>Cancel</button>
			<button type="submit" class="btn primary">Start task</button>
		</div>
	{/if}
</form>

<style>
	form {
		display: grid;
		gap: 14px;
	}
	.hint {
		margin: 0;
		color: var(--c-muted);
	}
</style>

 -->


<script>
	import { agentsStore as store } from './agents.svelte.js';
	import { ui } from './ui.svelte.js';

	/** agentId: preselect an agent (optional) */
	let { agentId = null, onclose } = $props();

	const choices = $derived(store.agents.filter((a) => a.enabled));

	let selected = $state(store.agents.find((a) => a.id === agentId && a.enabled)?.id ?? store.agents.find((a) => a.enabled)?.id ?? '');
	let task = $state('');
	let error = $state('');

	let busy = $state(false);

	async function submit(event) {
		event.preventDefault();
		if (busy) return;
		busy = true;
		const result = await store.startRun(selected, task);
		busy = false;
		if (!result.ok) {
			error = result.error;
			return;
		}
		ui.toast('Task started');
		onclose?.();
	}
</script>

<form onsubmit={submit} novalidate>
	{#if choices.length === 0}
		<p class="hint">Every agent is stopped. Start one from My Agents, or create a new agent first.</p>
		<div class="actions">
			<button type="button" class="btn" onclick={() => onclose?.()}>Close</button>
		</div>
	{:else}
		<div class="field">
			<label for="run-agent">Agent</label>
			<select id="run-agent" class="input" bind:value={selected}>
				{#each choices as agent (agent.id)}
					<option value={agent.id}>{agent.name}</option>
				{/each}
			</select>
		</div>

		<div class="field">
			<label for="run-task">Task</label>
			<textarea id="run-task" class="input" rows="3" bind:value={task} maxlength="200" placeholder="e.g. Summarise this week’s support tickets"></textarea>
		</div>

		{#if error}<p class="err" role="alert">{error}</p>{/if}

		<div class="actions">
			<button type="button" class="btn" onclick={() => onclose?.()}>Cancel</button>
			<button type="submit" class="btn primary" disabled={busy}>Start task</button>
		</div>
	{/if}
</form>

<style>
	form {
		display: grid;
		gap: 14px;
	}
	.hint {
		margin: 0;
		color: var(--c-muted);
	}
</style>
