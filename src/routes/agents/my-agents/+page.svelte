<script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';
	import { toneOf } from '#lib/agents/format.js';
	import Icon from '#lib/agents/Icon.svelte';
	import Menu from '#lib/agents/Menu.svelte';
	import StatusBadge from '#lib/agents/StatusBadge.svelte';

	let query = $state('');
	let filter = $state('all');

	const tabs = [
		{ id: 'all', label: 'All' },
		{ id: 'running', label: 'Running' },
		{ id: 'idle', label: 'Idle' },
		{ id: 'stopped', label: 'Stopped' }
	];

	const count = (id) => (id === 'all' ? store.agents.length : store.agents.filter((a) => store.statusOf(a) === id).length);

	const list = $derived(
		store.agents.filter((a) => {
			const matchesTab = filter === 'all' || store.statusOf(a) === filter;
			const text = `${a.name} ${a.description}`.toLowerCase();
			return matchesTab && text.includes(query.trim().toLowerCase());
		})
	);

	const rate = (a) => (a.done + a.failed ? Math.round((a.done / (a.done + a.failed)) * 100) : null);
</script>

<header class="page-head">
	<div>
		<h1>My Agents</h1>
		<p>{store.agents.length} {store.agents.length === 1 ? 'agent' : 'agents'} · {count('running')} running</p>
	</div>
	<div class="head-actions">
		<button type="button" class="btn primary" onclick={() => (ui.agentForm = { agent: null })}>
			<Icon name="plus" size={16} stroke={2.2} /> Create agent
		</button>
	</div>
</header>

<div class="toolbar">
	<label class="filter">
		<Icon name="search" size={16} />
		<input bind:value={query} type="search" placeholder="Search agents" aria-label="Search agents" autocomplete="off" />
	</label>
	<div class="tabs" role="tablist" aria-label="Filter by status">
		{#each tabs as tab (tab.id)}
			<button type="button" role="tab" class="tab" aria-selected={filter === tab.id} onclick={() => (filter = tab.id)}>
				{tab.label} <small>{count(tab.id)}</small>
			</button>
		{/each}
	</div>
</div>

{#if list.length}
	<div class="grid-cards">
		{#each list as agent (agent.id)}
			{@const status = store.statusOf(agent) || agent.status}
			<article class="card agent">
				<!-- <div class="top">
					<span class="tile tone-{toneOf(agent.id)}"><Icon name={agent.icon} size={22} /></span>
					<div class="who">
						<h2>{agent.name}</h2>
						<StatusBadge {status} />
					</div>
					<Menu items={ui.agentActions(agent)} label="Actions for {agent.name}" />
				</div> -->

				<div class="top">
					<span class="tile tone-{toneOf(agent.id)}"><Icon name={agent.icon} size={22} /></span>
					<div class="who">
						<h2>{agent.agent_name}</h2>
						<StatusBadge {status} />
					</div>
					<Menu items={ui.agentActions(agent)} label="Actions for {agent.agent_name}" />
				</div>

				<!-- <p class="desc">{agent.description || 'No description yet.'}</p> -->
				<p class="desc">{agent.agent_description || 'No description yet.'}</p>

				<ul class="meta" aria-label="Details">
					<!-- <li><Icon name="cpu" size={14} /> {agent.model}</li> -->
					<li><Icon name="cpu" size={14} /> {agent.model_name}</li>

					<!-- <li><Icon name="wrench" size={14} /> {agent.tools.length} {agent.tools.length === 1 ? 'tool' : 'tools'}</li>
					<li><Icon name="link" size={14} /> {agent.apps.length} {agent.apps.length === 1 ? 'app' : 'apps'}</li> -->
					<li><Icon name="wrench" size={14} /> {agent.agent_tools.length} {agent.agent_tools.length === 1 ? 'tool' : 'tools'}</li>
					<!-- <li><Icon name="link" size={14} /> {agent.apps.length} {agent.apps.length === 1 ? 'app' : 'apps'}</li> -->
				</ul>

				<div class="stats">
					<span><strong>{agent.done}</strong> completed</span>
					<span><strong>{rate(agent) ?? '–'}{rate(agent) === null ? '' : '%'}</strong> success</span>
				</div>

				<div class="foot">
					<button type="button" class="btn sm primary" disabled={!agent.enabled} onclick={() => (ui.runForm = { agentId: agent.id })} title={agent.enabled ? '' : 'Start the agent first'}>
						<Icon name="play" size={14} /> Run task
					</button>
					<button type="button" class="btn sm" onclick={() => ui.agentActions(agent).find((a) => /agent$/.test(a.label))?.onclick()}>
						{agent.enabled ? 'Stop' : 'Start'}
					</button>
				</div>
			</article>
		{/each}
	</div>
{:else}
	<div class="card empty">
		{#if store.agents.length === 0}
			<p>No agents yet. Create one to get started.</p>
			<button type="button" class="btn primary" onclick={() => (ui.agentForm = { agent: null })}>Create agent</button>
		{:else}
			<p>No agents match your filters.</p>
			<button type="button" class="btn" onclick={() => ((query = ''), (filter = 'all'))}>Clear filters</button>
		{/if}
	</div>
{/if}

<style>
	.agent {
		display: grid;
		gap: 12px;
		align-content: start;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.who {
		display: grid;
		flex: 1;
		min-width: 0;
		justify-items: start;
		gap: 4px;
	}
	h2 {
		margin: 0;
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 1.02rem;
		font-weight: 650;
	}
	.desc {
		margin: 0;
		min-height: 2.9em;
		color: var(--c-muted);
		font-size: 0.88rem;
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		margin: 0;
		padding: 0;
		list-style: none;
		color: var(--c-muted);
		font-size: 0.8rem;
	}
	.meta li {
		display: flex;
		align-items: center;
		gap: 5px;
	}
	.stats {
		display: flex;
		gap: 18px;
		padding-top: 10px;
		border-top: 1px solid var(--c-border);
		color: var(--c-muted);
		font-size: 0.82rem;
	}
	.stats strong {
		color: var(--c-text);
		font-size: 1rem;
	}
	.foot {
		display: flex;
		gap: 8px;
	}
</style>
