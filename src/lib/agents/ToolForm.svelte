<!-- <script>
	import { agentsStore as store } from './agents.svelte.js';
	import { ui } from './ui.svelte.js';

	let { onclose } = $props();

	let name = $state('');
	let description = $state('');
	let type = $state('http');
	let endpoint = $state('');
	let error = $state('');

	function submit(event) {
		event.preventDefault();
		const result = store.createTool({ name, description, type, endpoint });
		if (!result.ok) {
			error = result.error;
			return;
		}
		ui.toast('Tool created');
		onclose?.();
	}
</script>

<form onsubmit={submit} novalidate>
	<div class="field">
		<label for="tl-name">Name</label>
		<input id="tl-name" class="input" bind:value={name} maxlength="60" placeholder="e.g. Weather lookup" autocomplete="off" />
	</div>

	<div class="field">
		<label for="tl-desc">What does it do?</label>
		<input id="tl-desc" class="input" bind:value={description} maxlength="200" placeholder="Get the forecast for a city" autocomplete="off" />
	</div>

	<div class="field">
		<label for="tl-type">Type</label>
		<select id="tl-type" class="input" bind:value={type}>
			<option value="http">HTTP endpoint (calls your API)</option>
			<option value="prompt">Prompt tool (no endpoint)</option>
		</select>
	</div>

	{#if type === 'http'}
		<div class="field">
			<label for="tl-url">Endpoint URL</label>
			<input id="tl-url" class="input" bind:value={endpoint} type="url" placeholder="https://api.example.com/weather" autocomplete="off" />
		</div>
	{/if}

	{#if error}<p class="err" role="alert">{error}</p>{/if}

	<div class="actions">
		<button type="button" class="btn" onclick={() => onclose?.()}>Cancel</button>
		<button type="submit" class="btn primary">Create tool</button>
	</div>
</form>

<style>
	form {
		display: grid;
		gap: 14px;
	}
</style>
 -->


<script>
	import { agentsStore as store } from './agents.svelte.js';
	import { ui } from './ui.svelte.js';

	let { onclose } = $props();

	let name = $state('');
	let description = $state('');
	let type = $state('http');
	let endpoint = $state('');
	let error = $state('');

	let busy = $state(false);

	async function submit(event) {
		event.preventDefault();
		if (busy) return;
		busy = true;
		const result = await store.createTool({ name, description, type, endpoint });
		busy = false;
		if (!result.ok) {
			error = result.error;
			return;
		}
		ui.toast('Tool created');
		onclose?.();
	}
</script>

<form onsubmit={submit} novalidate>
	<div class="field">
		<label for="tl-name">Name</label>
		<input id="tl-name" class="input" bind:value={name} maxlength="60" placeholder="e.g. Weather lookup" autocomplete="off" />
	</div>

	<div class="field">
		<label for="tl-desc">What does it do?</label>
		<input id="tl-desc" class="input" bind:value={description} maxlength="200" placeholder="Get the forecast for a city" autocomplete="off" />
	</div>

	<div class="field">
		<label for="tl-type">Type</label>
		<select id="tl-type" class="input" bind:value={type}>
			<option value="http">HTTP endpoint (calls your API)</option>
			<option value="prompt">Prompt tool (no endpoint)</option>
		</select>
	</div>

	{#if type === 'http'}
		<div class="field">
			<label for="tl-url">Endpoint URL</label>
			<input id="tl-url" class="input" bind:value={endpoint} type="url" placeholder="https://api.example.com/weather" autocomplete="off" />
		</div>
	{/if}

	{#if error}<p class="err" role="alert">{error}</p>{/if}

	<div class="actions">
		<button type="button" class="btn" onclick={() => onclose?.()}>Cancel</button>
		<button type="submit" class="btn primary" disabled={busy}>Create tool</button>
	</div>
</form>

<style>
	form {
		display: grid;
		gap: 14px;
	}
</style>
