<script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';
	import { ago, toneOf } from '#lib/agents/format.js';
	import Icon from '#lib/agents/Icon.svelte';
	import Ring from '#lib/agents/Ring.svelte';
	import StatusBadge from '#lib/agents/StatusBadge.svelte';

	const used = $derived(Math.min(100, (store.activeRuns.length / store.settings.maxConcurrent) * 100));
	const online = $derived(store.agents.filter((a) => a.enabled).length);
	const errors24h = $derived(store.logs.filter((l) => l.level === 'error' && l.ts > store.now - 86_400_000).length);
	const runOf = (agent) => store.activeRuns.find((r) => r.agentId === agent.id);
</script>

<header class="page-head">
	<div>
		<h1>Monitoring</h1>
		<p>Live view of what your agents are doing right now</p>
	</div>
	<div class="head-actions">
		<span class="live"><i></i> Live</span>
	</div>
</header>

<section class="health" aria-label="System health">
	<div class="card h">
		<span>Capacity</span>
		<strong>{store.activeRuns.length} / {store.settings.maxConcurrent}</strong>
		<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(used)} aria-label="Run slots in use"><span style="width:{used}%"></span></div>
	</div>
	<div class="card h"><span>Agents online</span><strong>{online} / {store.agents.length}</strong></div>
	<div class="card h"><span>Errors (24h)</span><strong class:bad={errors24h > 0}>{errors24h}</strong></div>
	<div class="card h"><span>Default model</span><strong class="model">{store.settings.defaultModel}</strong></div>
</section>

<h2 class="section">Agents</h2>
{#if store.agents.length}
	<div class="grid-cards">
		{#each store.agents as agent (agent.id)}
			{@const run = runOf(agent)}
			<article class="card agent">
				{#if run}
					<Ring value={run.progress} size={52} />
				{:else}
					<span class="tile tone-{toneOf(agent.id)}"><Icon name={agent.icon} size={22} /></span>
				{/if}
				<div class="info">
					<strong>{agent.name}</strong>
					<span>{run ? run.title : agent.enabled ? 'Waiting for work' : 'Stopped'}</span>
				</div>
				<StatusBadge status={store.statusOf(agent)} />
			</article>
		{/each}
	</div>
{:else}
	<div class="card empty">
		<p>No agents to monitor yet.</p>
		<button type="button" class="btn primary" onclick={() => (ui.agentForm = { agent: null })}>Create agent</button>
	</div>
{/if}

<div class="two">
	<section class="card" aria-labelledby="h-live">
		<div class="card-head"><h2 id="h-live"><Icon name="bolt" size={20} /> Live runs</h2></div>
		{#if store.activeRuns.length}
			<ul class="list">
				{#each store.activeRuns as run (run.id)}
					<li>
						<div class="info">
							<strong>{run.title}</strong>
							<span>{run.agentName} · started {ago(run.startedAt, store.now)}</span>
							<div class="progress"><span style="width:{run.progress}%"></span></div>
						</div>
						<span class="pct">{Math.round(run.progress)}%</span>
						<button type="button" class="btn sm danger" onclick={() => store.cancelRun(run.id)}>Cancel</button>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="empty"><p>No runs in progress.</p></div>
		{/if}
	</section>

	<section class="card" aria-labelledby="h-feed">
		<div class="card-head">
			<h2 id="h-feed"><Icon name="activity" size={20} /> Event feed</h2>
			<a class="link" href="/agents/logs">All logs <Icon name="arrow" size={14} /></a>
		</div>
		<ul class="feed">
			{#each store.logs.slice(0, 8) as log (log.id)}
				<li>
					<i class="dot {log.level}"></i>
					<span>{log.message}</span>
					<small>{ago(log.ts, store.now)}</small>
				</li>
			{:else}
				<li class="none">No events yet.</li>
			{/each}
		</ul>
	</section>
</div>

<style>
	.live {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 5px 12px;
		border: 1px solid var(--c-border);
		border-radius: 999px;
		color: var(--c-ok);
		font-size: 0.82rem;
		font-weight: 600;
	}
	.live i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--c-ok);
		animation: pulse 1.4s ease-in-out infinite;
	}
	@keyframes pulse {
		50% {
			opacity: 0.3;
		}
	}
	.health {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
		gap: 12px;
		margin-bottom: 8px;
	}
	.h {
		display: grid;
		gap: 4px;
	}
	.h span {
		color: var(--c-muted);
		font-size: 0.82rem;
	}
	.h strong {
		font-size: 1.5rem;
		font-weight: 700;
	}
	.h strong.model {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 1.15rem;
	}
	.h strong.bad {
		color: var(--c-danger);
	}
	.section {
		margin: 22px 0 12px;
		font-size: 1rem;
		font-weight: 650;
	}
	.agent {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.info {
		display: grid;
		flex: 1;
		min-width: 0;
		gap: 2px;
		line-height: 1.3;
	}
	.info strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.93rem;
	}
	.info span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--c-muted);
		font-size: 0.8rem;
	}
	.two {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 16px;
		margin-top: 16px;
	}
	.list,
	.feed {
		display: grid;
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.list li {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.list .progress {
		margin-top: 4px;
	}
	.pct {
		width: 38px;
		color: var(--c-muted);
		font-size: 0.85rem;
		text-align: right;
	}
	.feed li {
		display: grid;
		grid-template-columns: 10px 1fr auto;
		align-items: baseline;
		gap: 10px;
		font-size: 0.85rem;
	}
	.feed small {
		color: var(--c-muted);
		white-space: nowrap;
	}
	.feed .none {
		display: block;
		color: var(--c-muted);
	}
	.dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--c-accent);
	}
	.dot.success {
		background: var(--c-ok);
	}
	.dot.warn {
		background: var(--c-warn);
	}
	.dot.error {
		background: var(--c-danger);
	}
	@media (prefers-reduced-motion: reduce) {
		.live i {
			animation: none;
		}
	}
</style>
