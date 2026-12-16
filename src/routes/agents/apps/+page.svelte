<script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';
	import { ago, toneOf } from '#lib/agents/format.js';
	import Icon from '#lib/agents/Icon.svelte';

	let query = $state('');

	const match = (a) => `${a.name} ${a.description}`.toLowerCase().includes(query.trim().toLowerCase());
	const connected = $derived(store.apps.filter((a) => a.connected && match(a)));
	const available = $derived(store.apps.filter((a) => !a.connected && match(a)));

	function disconnect(app) {
		ui.confirm = {
			title: `Disconnect ${app.name}?`,
			message: 'Agents that use it will lose access until you connect it again.',
			confirmLabel: 'Disconnect',
			onconfirm: () => {
				store.disconnectApp(app.id);
				ui.toast(`${app.name} disconnected`);
			}
		};
	}

	function remove(app) {
		ui.confirm = {
			title: `Remove ${app.name}?`,
			message: 'This custom API will be deleted from your account.',
			confirmLabel: 'Remove',
			onconfirm: () => {
				store.removeApp(app.id);
				ui.toast('API removed');
			}
		};
	}
</script>

{#snippet logo(app)}
	<span class="logo tone-{toneOf(app.id)}" aria-hidden="true">{app.name[0]}</span>
{/snippet}

<header class="page-head">
	<div>
		<h1>Apps &amp; APIs</h1>
		<p>{store.connectedApps.length} connected · give your agents access to the services you use</p>
	</div>
	<div class="head-actions">
		<button type="button" class="btn primary" onclick={() => (ui.appForm = { appId: null })}>
			<Icon name="plus" size={16} stroke={2.2} /> Add custom API
		</button>
	</div>
</header>

<div class="toolbar">
	<label class="filter">
		<Icon name="search" size={16} />
		<input bind:value={query} type="search" placeholder="Search apps" aria-label="Search apps" autocomplete="off" />
	</label>
</div>

<h2 class="section">Connected <small>{connected.length}</small></h2>
{#if connected.length}
	<div class="grid-cards">
		{#each connected as app (app.id)}
			<article class="card app">
				<div class="top">
					{@render logo(app)}
					<div class="who">
						<h3>{app.name}</h3>
						<span class="ok">Connected{app.keyHint ? ` · ${app.keyHint}` : ''}</span>
					</div>
				</div>
				<p class="desc">{app.description}</p>
				<div class="foot">
					<span class="muted">{app.connectedAt ? `Since ${ago(app.connectedAt, store.now)}` : ''}</span>
					<div class="btns">
						{#if app.custom}
							<button type="button" class="btn sm danger" onclick={() => remove(app)}>Remove</button>
						{:else}
							<button type="button" class="btn sm danger" onclick={() => disconnect(app)}>Disconnect</button>
						{/if}
					</div>
				</div>
			</article>
		{/each}
	</div>
{:else}
	<p class="none">{query.trim() ? 'No connected apps match.' : 'Nothing connected yet.'}</p>
{/if}

<h2 class="section">Available <small>{available.length}</small></h2>
{#if available.length}
	<div class="grid-cards">
		{#each available as app (app.id)}
			<article class="card app">
				<div class="top">
					{@render logo(app)}
					<div class="who">
						<h3>{app.name}</h3>
						<span class="muted">{app.kind === 'oauth' ? 'Sign in to authorize' : 'API key'}</span>
					</div>
				</div>
				<p class="desc">{app.description}</p>
				<div class="foot">
					<span></span>
					<button type="button" class="btn sm primary" onclick={() => (ui.appForm = { appId: app.id })}>Connect</button>
				</div>
			</article>
		{/each}
	</div>
{:else}
	<p class="none">{query.trim() ? 'No available apps match.' : 'Everything is connected.'}</p>
{/if}

<style>
	.section {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 22px 0 12px;
		font-size: 1rem;
		font-weight: 650;
	}
	.section small {
		padding: 1px 8px;
		border-radius: 999px;
		background: var(--c-surface-2);
		color: var(--c-muted);
		font-size: 0.75rem;
		font-weight: 600;
	}
	.app {
		display: grid;
		gap: 10px;
		align-content: start;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.logo {
		flex: none;
		display: grid;
		place-items: center;
		width: 42px;
		height: 42px;
		border-radius: 12px;
		background: color-mix(in srgb, var(--tone, var(--t1)) 14%, transparent);
		color: var(--tone, var(--t1));
		font-size: 1.1rem;
		font-weight: 700;
	}
	.who {
		display: grid;
		min-width: 0;
		line-height: 1.3;
	}
	h3 {
		margin: 0;
		font-size: 1rem;
		font-weight: 650;
	}
	.ok {
		color: var(--c-ok);
		font-size: 0.78rem;
		font-weight: 600;
	}
	.muted {
		color: var(--c-muted);
		font-size: 0.78rem;
	}
	.desc {
		margin: 0;
		color: var(--c-muted);
		font-size: 0.88rem;
	}
	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding-top: 10px;
		border-top: 1px solid var(--c-border);
	}
	.none {
		margin: 0;
		color: var(--c-muted);
		font-size: 0.9rem;
	}
</style>
