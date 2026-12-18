<!-- <script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';

	let model = $state(store.settings.defaultModel);
	let max = $state(store.settings.maxConcurrent);
	let notify = $state(store.settings.notifications);

	const dirty = $derived(
		model.trim() !== store.settings.defaultModel || Number(max) !== store.settings.maxConcurrent || notify !== store.settings.notifications
	);

	function save(event) {
		event.preventDefault();
		store.updateSettings({ defaultModel: model, maxConcurrent: max, notifications: notify });
		// show what was actually stored (the store clamps the limit to 1–10)
		model = store.settings.defaultModel;
		max = store.settings.maxConcurrent;
		ui.toast('Settings saved');
	}

	function reset() {
		ui.confirm = {
			title: 'Reset demo data?',
			message: 'Your agents, tools, apps, runs and logs go back to the sample data. This cannot be undone.',
			confirmLabel: 'Reset',
			onconfirm: () => {
				store.resetDemo();
				model = store.settings.defaultModel;
				max = store.settings.maxConcurrent;
				notify = store.settings.notifications;
				ui.toast('Demo data restored');
			}
		};
	}
</script>

<header class="page-head">
	<div>
		<h1>Settings</h1>
		<p>Defaults for your agents</p>
	</div>
</header>

<div class="stack">
	<form class="card" onsubmit={save} novalidate>
		<div class="card-head"><h2>General</h2></div>

		<div class="fields">
			<div class="field">
				<label for="st-model">Default model</label>
				<input id="st-model" class="input" bind:value={model} autocomplete="off" />
				<p class="help">Used when you create an agent without choosing a model.</p>
			</div>

			<div class="field">
				<label for="st-max">Runs at the same time</label>
				<input id="st-max" class="input narrow" type="number" min="1" max="10" bind:value={max} />
				<p class="help">1 to 10. A small local model works best with a low number.</p>
			</div>

			<div class="field row">
				<div>
					<label for="st-notify">Notification badge</label>
					<p class="help">Show the unread count on the bell.</p>
				</div>
				<button id="st-notify" type="button" class="switch" role="switch" aria-checked={notify} aria-label="Notification badge" onclick={() => (notify = !notify)}></button>
			</div>
		</div>

		<div class="actions">
			<button type="submit" class="btn primary" disabled={!dirty}>Save changes</button>
		</div>
	</form>

	<section class="card">
		<div class="card-head"><h2>Demo mode</h2></div>
		<p class="note">
			Agents, tools, apps and runs are stored in this browser and runs are simulated, because the backend has no agent endpoints yet.
			API keys are never kept: only the last 4 characters are shown.
		</p>
		<div class="actions left">
			<button type="button" class="btn danger" onclick={reset}>Reset demo data</button>
		</div>
	</section>
</div>

<style>
	.stack {
		display: grid;
		gap: 16px;
		max-width: 640px;
	}
	.fields {
		display: grid;
		gap: 18px;
	}
	.narrow {
		max-width: 120px;
	}
	.field.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	.field.row label {
		font-size: 0.85rem;
		font-weight: 500;
	}
	.field.row .help {
		margin-top: 2px;
	}
	.note {
		margin: 0 0 12px;
		color: var(--c-muted);
		font-size: 0.9rem;
	}
	.actions {
		margin-top: 16px;
	}
	.actions.left {
		justify-content: flex-start;
		margin-top: 0;
	}
</style>

 -->

<script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';

	let model = $state(store.settings.defaultModel);
	let max = $state(store.settings.maxConcurrent);
	let notify = $state(store.settings.notifications);

	const dirty = $derived(
		model.trim() !== store.settings.defaultModel || Number(max) !== store.settings.maxConcurrent || notify !== store.settings.notifications
	);

	async function save(event) {
		event.preventDefault();
		const result = await store.updateSettings({ defaultModel: model, maxConcurrent: max, notifications: notify });
		if (!result.ok) {
			ui.toast(result.error);
			return;
		}
		// show what the server actually stored (the limit is clamped to 1–10)
		model = store.settings.defaultModel;
		max = store.settings.maxConcurrent;
		notify = store.settings.notifications;
		ui.toast('Settings saved');
	}
</script>

<header class="page-head">
	<div>
		<h1>Settings</h1>
		<p>Defaults for your agents</p>
	</div>
</header>

<div class="stack">
	<form class="card" onsubmit={save} novalidate>
		<div class="card-head"><h2>General</h2></div>

		<div class="fields">
			<div class="field">
				<label for="st-model">Default model</label>
				<input id="st-model" class="input" bind:value={model} autocomplete="off" />
				<p class="help">Used when you create an agent without choosing a model.</p>
			</div>

			<div class="field">
				<label for="st-max">Runs at the same time</label>
				<input id="st-max" class="input narrow" type="number" min="1" max="10" bind:value={max} />
				<p class="help">1 to 10. A small local model works best with a low number.</p>
			</div>

			<div class="field row">
				<div>
					<label for="st-notify">Notification badge</label>
					<p class="help">Show the unread count on the bell.</p>
				</div>
				<button id="st-notify" type="button" class="switch" role="switch" aria-checked={notify} aria-label="Notification badge" onclick={() => (notify = !notify)}></button>
			</div>
		</div>

		<div class="actions">
			<button type="submit" class="btn primary" disabled={!dirty}>Save changes</button>
		</div>
	</form>

</div>

<style>
	.stack {
		display: grid;
		gap: 16px;
		max-width: 640px;
	}
	.fields {
		display: grid;
		gap: 18px;
	}
	.narrow {
		max-width: 120px;
	}
	.field.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	.field.row label {
		font-size: 0.85rem;
		font-weight: 500;
	}
	.field.row .help {
		margin-top: 2px;
	}
	.note {
		margin: 0 0 12px;
		color: var(--c-muted);
		font-size: 0.9rem;
	}
	.actions {
		margin-top: 16px;
	}
	.actions.left {
		justify-content: flex-start;
		margin-top: 0;
	}
</style>
