<script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';
	import { ago, dayLabel, toneOf } from '#lib/agents/format.js';
	import Icon from '#lib/agents/Icon.svelte';
	import StatCard from '#lib/agents/StatCard.svelte';
	import LineChart from '#lib/agents/LineChart.svelte';
	import Ring from '#lib/agents/Ring.svelte';
	import Menu from '#lib/agents/Menu.svelte';
	import StatusBadge from '#lib/agents/StatusBadge.svelte';
    import { onMount } from 'svelte';

	let { data } = $props();

	let range = $state(7);

	const name = $derived(data.user?.username ?? 'there');
	const stats = $derived(store.stats);
	const rows = $derived(store.range(range));
	const summary = $derived(store.summary(range));
	const labels = $derived(rows.map((r) => dayLabel(r.date)));
	const series = $derived([
		{ name: 'Tasks', color: 'var(--c-accent)', values: rows.map((r) => r.tasks) },
		{ name: 'Success Rate', color: 'var(--t2)', values: rows.map((r) => r.success), unit: '%' }
	]);

	const trend = (n) => (n > 0 ? 'up' : n < 0 ? 'down' : 'flat');
	const signed = (n) => `${n > 0 ? '+' : ''}${n}%`;

	onMount(async()=>{
		await store.getAgents()
	})
</script>

<section class="hero">
	<div class="copy">
		<span class="chip">Your AI Agent Platform</span>
		<h1>Welcome back, {name}! <span aria-hidden="true">👋</span></h1>
		<p>Your AI agents are ready to work. Monitor, manage and achieve more with your agents.</p>
		<button type="button" class="btn primary" onclick={() => (ui.agentForm = { agent: null })}>
			Create New Agent <Icon name="plus" size={16} stroke={2.2} />
		</button>
	</div>

	<svg class="art" viewBox="0 0 220 130" aria-hidden="true">
		<g class="panel">
			<rect x="14" y="30" width="58" height="42" rx="9" />
			<circle cx="29" cy="45" r="7" class="solid" />
			<path d="M26 45l2.5 2.5L33 42" class="tick" />
			<path d="M42 42h22M42 50h16" class="lines" />
		</g>
		<g class="panel">
			<rect x="150" y="14" width="56" height="40" rx="9" />
			<path d="M162 44V34M172 44V26M182 44V32M192 44V22" class="bars" />
		</g>
		<g class="panel">
			<rect x="158" y="68" width="48" height="30" rx="8" />
			<circle cx="171" cy="83" r="5" class="solid" />
			<path d="M181 80h16M181 87h10" class="lines" />
		</g>
		<path d="M110 10v14" class="stem" />
		<circle cx="110" cy="8" r="5" class="solid" />
		<rect x="76" y="24" width="68" height="52" rx="18" class="head" />
		<rect x="84" y="34" width="52" height="30" rx="12" class="face" />
		<circle cx="100" cy="49" r="5" class="eye" />
		<circle cx="120" cy="49" r="5" class="eye" />
		<rect x="68" y="42" width="8" height="18" rx="4" class="ear" />
		<rect x="144" y="42" width="8" height="18" rx="4" class="ear" />
		<rect x="88" y="82" width="44" height="34" rx="14" class="head" />
		<circle cx="110" cy="99" r="5" class="solid" />
	</svg>
</section>

<section class="stats" aria-label="Summary">
	<StatCard
		icon="bot"
		tone={1}
		label="Total Agents"
		value={stats.agents}
		delta={`+${stats.agentsDelta}`}
		trend={stats.agentsDelta > 0 ? 'up' : 'flat'}
		spark={stats.sparks.agents}
	/>
	<StatCard icon="play" tone={2} label="Running Now" value={stats.running} delta={`of ${stats.agents}`} trend="flat" spark={stats.sparks.running} />
	<StatCard
		icon="check"
		tone={4}
		label="Completed Tasks"
		value={stats.completed}
		delta={signed(stats.completedDelta)}
		trend={trend(stats.completedDelta)}
		spark={stats.sparks.completed}
	/>
	<StatCard
		icon="clock"
		tone={3}
		label="Total Runtime"
		value="{stats.hours.toFixed(1)}h"
		delta={signed(stats.hoursDelta)}
		trend={trend(stats.hoursDelta)}
		spark={stats.sparks.hours}
	/>
</section>

<div class="main-grid">
	<section class="card" aria-labelledby="h-agents">
		<div class="card-head">
			<h2 id="h-agents"><Icon name="bot" size={20} /> My Agents</h2>
			<a class="link" href="/agents/my-agents">View all <Icon name="arrow" size={14} /></a>
		</div>

		{#if store.agents.length}
			<ul class="agents">
				{#each store.agents.slice(0, 5) as agent (agent.id)}
					<li>
						<span class="tile tone-{toneOf(agent.id)}"><Icon name={agent.icon} size={20} /></span>
						<div class="info">
							<strong>{agent.name}</strong>
							<span>{agent.description || 'No description'}</span>
						</div>
						<StatusBadge status={store.statusOf(agent)} />
						<Menu items={ui.agentActions(agent)} label="Actions for {agent.name}" />
					</li>
				{/each}
			</ul>
		{:else}
			<div class="empty">
				<p>You don’t have any agents yet.</p>
				<button type="button" class="btn primary" onclick={() => (ui.agentForm = { agent: null })}>Create your first agent</button>
			</div>
		{/if}
	</section>

	<section class="card" aria-labelledby="h-perf">
		<div class="card-head">
			<h2 id="h-perf"><Icon name="chart" size={20} /> Agent Performance</h2>
			<select class="input compact" bind:value={range} aria-label="Time range">
				<option value={7}>Last 7 Days</option>
				<option value={14}>Last 14 Days</option>
				<option value={30}>Last 30 Days</option>
			</select>
		</div>

		<div class="legend">
			<span><i style="background:var(--c-accent)"></i>Tasks</span>
			<span><i style="background:var(--t2)"></i>Success Rate</span>
		</div>
		<LineChart {labels} {series} height={230} ariaLabel="Tasks and success rate for the last {range} days" />

		<div class="summary">
			<div class="sum">
				<Ring value={summary.success} size={58} stroke={6} color="var(--t2)" />
				<span>Overall<br />Success Rate</span>
			</div>
			<div class="sum col">
				<Icon name="bolt" size={20} />
				<strong>{summary.avgSeconds}s</strong>
				<span>Avg Run Time</span>
			</div>
			<div class="sum col">
				<Icon name="check" size={20} />
				<strong>{summary.completion}%</strong>
				<span>Task Completion</span>
			</div>
		</div>
	</section>

	<div class="col-stack">
		<section class="card" aria-labelledby="h-running">
			<div class="card-head">
				<h2 id="h-running"><Icon name="bolt" size={20} /> Running Tasks</h2>
				<a class="link" href="/agents/tasks">View all <Icon name="arrow" size={14} /></a>
			</div>

			{#if store.activeRuns.length}
				<ul class="runs">
					{#each store.activeRuns.slice(0, 4) as run (run.id)}
						<li>
							<Ring value={run.progress} size={46} />
							<div class="info">
								<strong>{run.title}</strong>
								<span>Started {ago(run.startedAt, store.now)} · {run.agentName}</span>
							</div>
							<button type="button" class="stop" onclick={() => store.cancelRun(run.id)} aria-label="Cancel {run.title}" title="Cancel">
								<Icon name="stop" size={14} stroke={2.2} />
							</button>
						</li>
					{/each}
				</ul>
			{:else}
				<div class="empty small">
					<p>Nothing is running.</p>
					<button type="button" class="btn sm" onclick={() => (ui.runForm = { agentId: null })}>Run a task</button>
				</div>
			{/if}
		</section>

		<section class="card" aria-labelledby="h-activity">
			<div class="card-head">
				<h2 id="h-activity"><Icon name="activity" size={20} /> Recent Activity</h2>
				<a class="link" href="/agents/logs">View all <Icon name="arrow" size={14} /></a>
			</div>
			<ul class="activity">
				{#each store.logs.slice(0, 5) as log (log.id)}
					<li>
						<i class="dot {log.level}"></i>
						<small>{ago(log.ts, store.now)}</small>
						<span>{log.message}</span>
					</li>
				{:else}
					<li class="none">No activity yet.</li>
				{/each}
			</ul>
		</section>
	</div>
</div>

<div class="bottom-grid">
	<section class="card" aria-labelledby="h-apps">
		<div class="card-head">
			<h2 id="h-apps"><Icon name="link" size={20} /> Connected Apps / APIs</h2>
			<a class="link" href="/agents/apps">Manage <Icon name="arrow" size={14} /></a>
		</div>
		<div class="tiles">
			{#each store.connectedApps.slice(0, 5) as app (app.id)}
				<a class="app" href="/agents/apps">
					<span class="logo tone-{toneOf(app.id)}">{app.name[0]}</span>
					<span class="n">{app.name}</span>
					<span class="ok">Connected</span>
				</a>
			{/each}
			<a class="app add" href="/agents/apps">
				<span class="logo"><Icon name="plus" size={18} /></span>
				<span class="n">Add More</span>
			</a>
		</div>
	</section>

	<section class="card" aria-labelledby="h-tools">
		<div class="card-head">
			<h2 id="h-tools"><Icon name="wrench" size={20} /> Available Tools</h2>
			<a class="link" href="/agents/tools">Explore All <Icon name="arrow" size={14} /></a>
		</div>
		<div class="tiles">
			{#each store.tools.filter((t) => t.enabled).slice(0, 6) as tool (tool.id)}
				<button type="button" class="app" onclick={() => (ui.toolTest = tool.id)}>
					<span class="logo tone-{toneOf(tool.id)}"><Icon name={tool.icon} size={20} /></span>
					<span class="n">{tool.name}</span>
				</button>
			{:else}
				<p class="none">All tools are turned off.</p>
			{/each}
		</div>
	</section>

	<section class="card" aria-labelledby="h-quick">
		<div class="card-head">
			<h2 id="h-quick"><Icon name="sparkle" size={20} /> Quick Actions</h2>
		</div>
		<div class="quick">
			<button type="button" onclick={() => (ui.agentForm = { agent: null })}><Icon name="bot" size={16} /> Create Agent</button>
			<button type="button" onclick={() => (ui.runForm = { agentId: null })}><Icon name="play" size={16} /> Run a Task</button>
			<a href="/agents/logs"><Icon name="file" size={16} /> View Logs</a>
			<a href="/agents/tools"><Icon name="wrench" size={16} /> Manage Tools</a>
			<a href="/agents/apps"><Icon name="link" size={16} /> Connect App</a>
		</div>
	</section>
</div>

<style>
	/* ---------- hero ---------- */
	.hero {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		margin: 6px 0 16px;
		padding: 22px 26px;
		border: 1px solid color-mix(in srgb, var(--c-accent) 25%, var(--c-border));
		border-radius: 20px;
		background:
			radial-gradient(120% 140% at 100% 0%, color-mix(in srgb, var(--c-accent) 16%, transparent), transparent 60%),
			color-mix(in srgb, var(--c-accent) 5%, var(--c-surface));
		overflow: hidden;
	}
	.copy {
		display: grid;
		gap: 8px;
		justify-items: start;
		min-width: 0;
	}
	.chip {
		padding: 3px 12px;
		border: 1px solid var(--c-border);
		border-radius: 999px;
		background: var(--c-surface);
		color: var(--c-muted);
		font-size: 0.78rem;
	}
	h1 {
		margin: 0;
		font-size: clamp(1.5rem, 3.2vw, 2.2rem);
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.copy p {
		margin: 0 0 6px;
		color: var(--c-muted);
		max-width: 52ch;
	}
	.art {
		flex: none;
		width: clamp(150px, 24vw, 260px);
		height: auto;
	}
	.art .panel rect {
		fill: var(--c-surface);
		stroke: color-mix(in srgb, var(--c-accent) 45%, var(--c-border));
		stroke-width: 1.5;
	}
	.art .solid {
		fill: var(--c-accent);
	}
	.art .tick {
		fill: none;
		stroke: var(--c-on-accent);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.art .lines,
	.art .bars {
		fill: none;
		stroke: var(--c-muted);
		stroke-width: 3;
		stroke-linecap: round;
		opacity: 0.55;
	}
	.art .bars {
		stroke: var(--c-accent);
		opacity: 0.8;
	}
	.art .stem {
		stroke: var(--c-accent);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.art .head {
		fill: var(--c-surface);
		stroke: var(--c-accent);
		stroke-width: 3;
	}
	.art .face {
		fill: color-mix(in srgb, var(--c-accent) 14%, var(--c-surface-2));
	}
	.art .eye {
		fill: var(--c-accent);
	}
	.art .ear {
		fill: var(--c-accent);
	}

	/* ---------- stats ---------- */
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
		gap: 14px;
		margin-bottom: 16px;
	}

	/* ---------- main grid ---------- */
	.main-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr) minmax(0, 0.95fr);
		gap: 16px;
		align-items: start;
		margin-bottom: 16px;
	}
	.col-stack {
		display: grid;
		gap: 16px;
		min-width: 0;
	}
	.agents,
	.runs,
	.activity {
		display: grid;
		gap: 4px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.agents li {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 4px;
		border-radius: 12px;
	}
	.agents li:hover {
		background: var(--c-hover);
	}
	.info {
		display: grid;
		flex: 1;
		min-width: 0;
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

	.legend {
		display: flex;
		justify-content: center;
		gap: 18px;
		margin-bottom: 4px;
		color: var(--c-muted);
		font-size: 0.82rem;
	}
	.legend span {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.legend i {
		width: 9px;
		height: 9px;
		border-radius: 50%;
	}
	.summary {
		display: grid;
		grid-template-columns: 1.3fr 1fr 1fr;
		gap: 8px;
		margin-top: 14px;
		padding-top: 14px;
		border-top: 1px solid var(--c-border);
	}
	.sum {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
		color: var(--c-muted);
		font-size: 0.8rem;
		line-height: 1.3;
	}
	.sum.col {
		flex-direction: column;
		justify-content: center;
		gap: 2px;
		text-align: center;
		border-left: 1px solid var(--c-border);
	}
	.sum.col :global(svg) {
		color: var(--c-accent);
	}
	.sum strong {
		color: var(--c-text);
		font-size: 1.3rem;
		font-weight: 700;
	}

	.runs li {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 4px;
	}
	.stop {
		flex: none;
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border: 1px solid var(--c-border);
		border-radius: 8px;
		background: var(--c-surface-2);
		color: var(--c-muted);
		cursor: pointer;
	}
	.stop:hover {
		border-color: var(--c-danger);
		color: var(--c-danger);
	}
	.stop:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	.activity li {
		display: grid;
		grid-template-columns: 10px 62px 1fr;
		align-items: baseline;
		gap: 10px;
		padding: 5px 2px;
		font-size: 0.85rem;
	}
	.activity small {
		color: var(--c-muted);
		white-space: nowrap;
	}
	.activity .none {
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
	.empty.small {
		padding: 14px 8px;
	}

	/* ---------- bottom row ---------- */
	.bottom-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 16px;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
		gap: 10px;
	}
	.app {
		display: grid;
		justify-items: center;
		gap: 4px;
		padding: 10px 4px;
		border: 0;
		border-radius: 12px;
		background: none;
		color: var(--c-text);
		font: inherit;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
	}
	.app:hover {
		background: var(--c-hover);
	}
	.app:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	.logo {
		display: grid;
		place-items: center;
		width: 42px;
		height: 42px;
		border-radius: 12px;
		background: color-mix(in srgb, var(--tone, var(--c-muted)) 14%, transparent);
		color: var(--tone, var(--c-muted));
		font-weight: 700;
	}
	.n {
		font-size: 0.82rem;
		line-height: 1.2;
	}
	.ok {
		color: var(--c-ok);
		font-size: 0.72rem;
		font-weight: 600;
	}
	.none {
		margin: 0;
		color: var(--c-muted);
		font-size: 0.88rem;
	}
	.quick {
		display: grid;
		gap: 8px;
	}
	.quick button,
	.quick a {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 14px;
		border: 1px solid var(--c-border);
		border-radius: 10px;
		background: var(--c-bg);
		color: var(--c-text);
		font: inherit;
		font-size: 0.9rem;
		text-decoration: none;
		cursor: pointer;
	}
	.quick button:hover,
	.quick a:hover {
		border-color: var(--c-accent);
		background: color-mix(in srgb, var(--c-accent) 7%, var(--c-surface));
	}
	.quick :global(svg) {
		color: var(--c-accent);
	}
	.quick button:focus-visible,
	.quick a:focus-visible {
		outline: 2px solid var(--c-accent);
	}

	@media (max-width: 1280px) {
		.main-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.col-stack {
			grid-column: 1 / -1;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 760px) {
		.main-grid,
		.col-stack {
			grid-template-columns: minmax(0, 1fr);
		}
		.art {
			display: none;
		}
		.hero {
			padding: 18px;
		}
		.summary {
			grid-template-columns: 1fr 1fr;
		}
		.summary .sum:first-child {
			grid-column: 1 / -1;
		}
		.summary .sum.col:nth-child(2) {
			border-left: 0;
		}
	}
</style>
