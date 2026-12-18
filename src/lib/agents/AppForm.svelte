<!-- <script>
	import { agentsStore as store } from './agents.svelte.js';
	import { ui } from './ui.svelte.js';

	/** appId: an app to connect, or null to add a custom API */
	let { appId = null, onclose } = $props();

	const app = $derived(store.apps.find((a) => a.id === appId));

	let name = $state('');
	let baseUrl = $state('');
	let key = $state('');
	let error = $state('');

	function submit(event) {
		event.preventDefault();
		const result = appId ? store.connectApp(appId, { key }) : store.addCustomApi({ name, baseUrl, key });
		if (!result.ok) {
			error = result.error;
			return;
		}
		ui.toast(appId ? `${app?.name ?? 'App'} connected` : 'API added');
		onclose?.();
	}
</script>

<form onsubmit={submit} novalidate>
	{#if !appId}
		<div class="field">
			<label for="ap-name">Name</label>
			<input id="ap-name" class="input" bind:value={name} maxlength="60" placeholder="e.g. Inventory API" autocomplete="off" />
		</div>
		<div class="field">
			<label for="ap-url">Base URL</label>
			<input id="ap-url" class="input" bind:value={baseUrl} type="url" placeholder="https://api.example.com/v1" autocomplete="off" />
		</div>
	{:else if app}
		<p class="desc">{app.description}</p>
	{/if}

	{#if !appId || app?.kind === 'apikey'}
		<div class="field">
			<label for="ap-key">API key</label>
			<input id="ap-key" class="input" bind:value={key} type="password" placeholder="Paste your key" autocomplete="off" spellcheck="false" />
			<p class="help">Demo mode: the key is not saved anywhere, only its last 4 characters are shown. In production, send it to your backend and store it there.</p>
		</div>
	{:else}
		<p class="help">Demo mode: this marks {app?.name} as connected. In production this button would send you to {app?.name} to approve access.</p>
	{/if}

	{#if error}<p class="err" role="alert">{error}</p>{/if}

	<div class="actions">
		<button type="button" class="btn" onclick={() => onclose?.()}>Cancel</button>
		<button type="submit" class="btn primary">{appId ? (app?.kind === 'oauth' ? 'Authorize' : 'Connect') : 'Add API'}</button>
	</div>
</form>

<style>
	form {
		display: grid;
		gap: 14px;
	}
	.desc {
		margin: 0;
		color: var(--c-muted);
	}
</style>
 -->

<script>
	import { agentsStore as store } from './agents.svelte.js';
	import { ui } from './ui.svelte.js';

	/** appId: an app to connect, or null to add a custom API */
	let { appId = null, onclose } = $props();

	const app = $derived(store.apps.find((a) => a.id === appId));

	let name = $state('');
	let baseUrl = $state('');
	let key = $state('');
	let error = $state('');

	let busy = $state(false);

	async function submit(event) {
		event.preventDefault();
		if (busy) return;
		busy = true;
		const result = await (appId ? store.connectApp(appId, { key }) : store.addCustomApi({ name, baseUrl, key }));
		busy = false;
		if (!result.ok) {
			error = result.error;
			return;
		}
		ui.toast(appId ? `${app?.name ?? 'App'} connected` : 'API added');
		onclose?.();
	}
</script>

<form onsubmit={submit} novalidate>
	{#if !appId}
		<div class="field">
			<label for="ap-name">Name</label>
			<input id="ap-name" class="input" bind:value={name} maxlength="60" placeholder="e.g. Inventory API" autocomplete="off" />
		</div>
		<div class="field">
			<label for="ap-url">Base URL</label>
			<input id="ap-url" class="input" bind:value={baseUrl} type="url" placeholder="https://api.example.com/v1" autocomplete="off" />
		</div>
	{:else if app}
		<p class="desc">{app.description}</p>
	{/if}

	{#if !appId || app?.kind === 'apikey'}
		<div class="field">
			<label for="ap-key">API key</label>
			<input id="ap-key" class="input" bind:value={key} type="password" placeholder="Paste your key" autocomplete="off" spellcheck="false" />
			<p class="help">Demo mode: the key is not saved anywhere, only its last 4 characters are shown. In production, send it to your backend and store it there.</p>
		</div>
	{:else}
		<p class="help">Demo mode: this marks {app?.name} as connected. In production this button would send you to {app?.name} to approve access.</p>
	{/if}

	{#if error}<p class="err" role="alert">{error}</p>{/if}

	<div class="actions">
		<button type="button" class="btn" onclick={() => onclose?.()}>Cancel</button>
		<button type="submit" class="btn primary" disabled={busy}>{appId ? (app?.kind === 'oauth' ? 'Authorize' : 'Connect') : 'Add API'}</button>
	</div>
</form>

<style>
	form {
		display: grid;
		gap: 14px;
	}
	.desc {
		margin: 0;
		color: var(--c-muted);
	}
</style>
