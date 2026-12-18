<!-- <script>
	import { agentsStore as store } from './agents.svelte.js';
	import { ui } from './ui.svelte.js';
	import Icon from './Icon.svelte';
	import { AGENT_ICONS } from './format.js';

	/** agent: null to create, or the agent to edit */
	let { agent = null, onclose } = $props();

	let name = $state(agent?.name ?? '');
	let description = $state(agent?.description ?? '');
	let icon = $state(agent?.icon ?? 'bot');
	let model = $state(agent?.model ?? store.settings.defaultModel);
	let instructions = $state(agent?.instructions ?? '');
	let tools = $state([...(agent?.tools ?? [])]);
	let apps = $state([...(agent?.apps ?? [])]);
	let error = $state('');

	function submit(event) {
		event.preventDefault();
		const input = { name, description, icon, model, instructions, tools, apps };
		const result = agent ? store.updateAgent(agent.id, input) : store.createAgent(input);
		if (!result.ok) {
			error = result.error;
			return;
		}
		ui.toast(agent ? 'Agent updated' : 'Agent created');
		onclose?.();
	}
</script>

<form onsubmit={submit} novalidate>
	<div class="field">
		<label for="ag-name">Name</label>
		<input id="ag-name" class="input" bind:value={name} maxlength="60" placeholder="e.g. Math Tutor Agent" autocomplete="off" />
	</div>

	<div class="field">
		<label for="ag-desc">What does it do?</label>
		<input id="ag-desc" class="input" bind:value={description} maxlength="140" placeholder="Solve math problems & explain steps" autocomplete="off" />
	</div>

	<div class="field">
		<span class="label" id="ag-icon">Icon</span>
		<div class="icons" role="radiogroup" aria-labelledby="ag-icon">
			{#each AGENT_ICONS as option (option)}
				<button type="button" role="radio" aria-checked={icon === option} aria-label={option} class:on={icon === option} onclick={() => (icon = option)}>
					<Icon name={option} size={18} />
				</button>
			{/each}
		</div>
	</div>

	<div class="field">
		<label for="ag-model">Model</label>
		<input id="ag-model" class="input" bind:value={model} list="ag-models" autocomplete="off" />
		<datalist id="ag-models">
			<option value="qwen3:1.7b"></option>
			<option value="qwen3:4b"></option>
			<option value="llama3.2:3b"></option>
		</datalist>
	</div>

	<div class="field">
		<label for="ag-inst">Instructions <span class="opt">(optional)</span></label>
		<textarea id="ag-inst" class="input" rows="3" bind:value={instructions} maxlength="4000" placeholder="How should it behave?"></textarea>
	</div>

	<fieldset class="field">
		<legend>Tools</legend>
		<div class="checks">
			{#each store.tools.filter((t) => t.enabled) as tool (tool.id)}
				<label class="check"><input type="checkbox" value={tool.id} bind:group={tools} /> {tool.name}</label>
			{:else}
				<p class="hint">No tools are turned on.</p>
			{/each}
		</div>
	</fieldset>

	<fieldset class="field">
		<legend>Connected apps</legend>
		<div class="checks">
			{#each store.connectedApps as app (app.id)}
				<label class="check"><input type="checkbox" value={app.id} bind:group={apps} /> {app.name}</label>
			{:else}
				<p class="hint">No apps connected yet. Connect one under Apps &amp; APIs.</p>
			{/each}
		</div>
	</fieldset>

	{#if error}<p class="err" role="alert">{error}</p>{/if}

	<div class="actions">
		<button type="button" class="btn" onclick={() => onclose?.()}>Cancel</button>
		<button type="submit" class="btn primary">{agent ? 'Save changes' : 'Create agent'}</button>
	</div>
</form>

<style>
	form {
		display: grid;
		gap: 14px;
		max-height: calc(100dvh - 140px);
		overflow-y: auto;
		padding: 2px;
	}
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	legend,
	.label {
		padding: 0;
		margin-bottom: 6px;
		font-size: 0.85rem;
		font-weight: 500;
	}
	.opt {
		color: var(--c-muted);
		font-weight: 400;
	}
	.icons {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.icons button {
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border: 1px solid var(--c-border);
		border-radius: 10px;
		background: var(--c-bg);
		color: var(--c-muted);
		cursor: pointer;
	}
	.icons button:hover {
		color: var(--c-text);
	}
	.icons button.on {
		border-color: var(--c-accent);
		background: color-mix(in srgb, var(--c-accent) 12%, transparent);
		color: var(--c-accent);
	}
	.icons button:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	.checks {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 0.88rem;
		cursor: pointer;
	}
	.check input {
		accent-color: var(--c-accent);
	}
	.hint {
		margin: 0;
		color: var(--c-muted);
		font-size: 0.85rem;
	}
</style> -->


<script>
	import { agentsStore as store } from './agents.svelte.js';
	import { ui } from './ui.svelte.js';
	import Icon from './Icon.svelte';
	import { AGENT_ICONS } from './format.js';

	/** agent: null to create, or the agent to edit */
	let { agent = null, onclose } = $props();

	let name = $state(agent?.name ?? '');
	let description = $state(agent?.description ?? '');
	let icon = $state(agent?.icon ?? 'bot');
	let model = $state(agent?.model ?? store.settings.defaultModel);
	let instructions = $state(agent?.instructions ?? '');
	let tools = $state([...(agent?.tools ?? [])]);
	let apps = $state([...(agent?.apps ?? [])]);
	let error = $state('');

	let busy = $state(false);

	async function submit(event) {
		event.preventDefault();
		if (busy) return;
		const input = { name, description, icon, model, instructions, tools, apps };
		busy = true;
		const result = await (agent ? store.updateAgent(agent.id, input) : store.createAgent(input));
		busy = false;
		if (!result.ok) {
			error = result.error;
			return;
		}
		ui.toast(agent ? 'Agent updated' : 'Agent created');
		onclose?.();
	}
</script>

<form onsubmit={submit} novalidate>
	<div class="field">
		<label for="ag-name">Name</label>
		<input id="ag-name" class="input" bind:value={name} maxlength="60" placeholder="e.g. Math Tutor Agent" autocomplete="off" />
	</div>

	<div class="field">
		<label for="ag-desc">What does it do?</label>
		<input id="ag-desc" class="input" bind:value={description} maxlength="140" placeholder="Solve math problems & explain steps" autocomplete="off" />
	</div>

	<div class="field">
		<span class="label" id="ag-icon">Icon</span>
		<div class="icons" role="radiogroup" aria-labelledby="ag-icon">
			{#each AGENT_ICONS as option (option)}
				<button type="button" role="radio" aria-checked={icon === option} aria-label={option} class:on={icon === option} onclick={() => (icon = option)}>
					<Icon name={option} size={18} />
				</button>
			{/each}
		</div>
	</div>

	<div class="field">
		<label for="ag-model">Model</label>
		<input id="ag-model" class="input" bind:value={model} list="ag-models" autocomplete="off" />
		<datalist id="ag-models">
			<!-- <option value="qwen3:1.7b"></option>
			<option value="qwen3:4b"></option>
			<option value="llama3.2:3b"></option> -->
			{#each store.available_models as model}
			<option value="{model}"></option>
			{/each}
		</datalist>
	</div>

	<div class="field">
		<label for="ag-inst">Instructions <span class="opt">(optional)</span></label>
		<textarea id="ag-inst" class="input" rows="3" bind:value={instructions} maxlength="4000" placeholder="How should it behave?"></textarea>
	</div>

	<fieldset class="field">
		<legend>Tools</legend>
		<div class="checks">
			{#each store.tools.filter((t) => t.enabled) as tool (tool.id)}
				<label class="check"><input type="checkbox" value={tool.id} bind:group={tools} /> {tool.name}</label>
			{:else}
				<p class="hint">No tools are turned on.</p>
			{/each}
		</div>
	</fieldset>

	<fieldset class="field">
		<legend>Connected apps</legend>
		<div class="checks">
			{#each store.connectedApps as app (app.id)}
				<label class="check"><input type="checkbox" value={app.id} bind:group={apps} /> {app.name}</label>
			{:else}
				<p class="hint">No apps connected yet. Connect one under Apps &amp; APIs.</p>
			{/each}
		</div>
	</fieldset>

	{#if error}<p class="err" role="alert">{error}</p>{/if}

	<div class="actions">
		<button type="button" class="btn" onclick={() => onclose?.()}>Cancel</button>
		<button type="submit" class="btn primary" disabled={busy}>{agent ? 'Save changes' : 'Create agent'}</button>
	</div>
</form>

<style>
	form {
		display: grid;
		gap: 14px;
		max-height: calc(100dvh - 140px);
		overflow-y: auto;
		padding: 2px;
	}
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	legend,
	.label {
		padding: 0;
		margin-bottom: 6px;
		font-size: 0.85rem;
		font-weight: 500;
	}
	.opt {
		color: var(--c-muted);
		font-weight: 400;
	}
	.icons {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.icons button {
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border: 1px solid var(--c-border);
		border-radius: 10px;
		background: var(--c-bg);
		color: var(--c-muted);
		cursor: pointer;
	}
	.icons button:hover {
		color: var(--c-text);
	}
	.icons button.on {
		border-color: var(--c-accent);
		background: color-mix(in srgb, var(--c-accent) 12%, transparent);
		color: var(--c-accent);
	}
	.icons button:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	.checks {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 0.88rem;
		cursor: pointer;
	}
	.check input {
		accent-color: var(--c-accent);
	}
	.hint {
		margin: 0;
		color: var(--c-muted);
		font-size: 0.85rem;
	}
</style>
