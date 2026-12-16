<script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { dayLabel, toneOf } from '#lib/agents/format.js';
	import Icon from '#lib/agents/Icon.svelte';
	import LineChart from '#lib/agents/LineChart.svelte';
	import Ring from '#lib/agents/Ring.svelte';

	let range = $state(14);

	const rows = $derived(store.range(range));
	const summary = $derived(store.summary(range));
	const labels = $derived(rows.map((r) => dayLabel(r.date)));
	const series = $derived([
		{ name: 'Tasks', color: 'var(--c-accent)', values: rows.map((r) => r.tasks) },
		{ name: 'Success Rate', color: 'var(--t2)', values: rows.map((r) => r.success), unit: '%' }
	]);

	const byAgent = $derived(
		[...store.agents]
			.map((a) => ({ ...a, rate: a.done + a.failed ? Math.round((a.done / (a.done + a.failed)) * 100) : null }))
			.sort((a, b) => b.done - a.done)
	);
	const maxDone = $derived(Math.max(1, ...byAgent.map((a) => a.done)));
	const toolsByUse = $derived([...store.tools].sort((a, b) => b.uses - a.uses).slice(0, 6));
	const maxUses = $derived(Math.max(1, ...toolsByUse.map((t) => t.uses)));
</script>

<header class="page-head">
	<div>
		<h1>Analytics</h1>
		<p>How your agents performed over the last {range} days</p>
	</div>
	<div class="head-actions">
		<select class="input compact" bind:value={range} aria-label="Time range">
			<option value={7}>Last 7 Days</option>
			<option value={14}>Last 14 Days</option>
			<option value={30}>Last 30 Days</option>
		</select>
	</div>
</header>

<section class="kpis" aria-label="Key numbers">
	<div class="card kpi"><span>Tasks</span><strong>{summary.tasks}</strong></div>
	<div class="card kpi"><span>Success rate</span><strong>{summary.success}%</strong></div>
	<div class="card kpi"><span>Completion</span><strong>{summary.completion}%</strong></div>
	<div class="card kpi"><span>Runtime</span><strong>{summary.hours.toFixed(1)}h</strong></div>
	<div class="card kpi"><span>Avg run time</span><strong>{summary.avgSeconds}s</strong></div>
</section>

<section class="card chart" aria-labelledby="h-trend">
	<div class="card-head">
		<h2 id="h-trend"><Icon name="chart" size={20} /> Tasks and success rate</h2>
		<div class="legend">
			<span><i style="background:var(--c-accent)"></i>Tasks</span>
			<span><i style="background:var(--t2)"></i>Success Rate</span>
		</div>
	</div>
	<LineChart {labels} {series} height={280} ariaLabel="Tasks and success rate for the last {range} days" />
</section>

<div class="two">
	<section class="card" aria-labelledby="h-agents">
		<div class="card-head"><h2 id="h-agents"><Icon name="bot" size={20} /> By agent</h2></div>
		{#if byAgent.length}
			<ul class="bars">
				{#each byAgent as agent (agent.id)}
					<li>
						<div class="line">
							<span class="tile tone-{toneOf(agent.id)}"><Icon name={agent.icon} size={16} /></span>
							<strong>{agent.name}</strong>
							<span class="num">{agent.done} done</span>
							<span class="rate">{agent.rate === null ? '–' : `${agent.rate}%`}</span>
						</div>
						<div class="progress"><span style="width:{(agent.done / maxDone) * 100}%"></span></div>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="empty"><p>No agents yet.</p></div>
		{/if}
	</section>

	<section class="card" aria-labelledby="h-tools">
		<div class="card-head"><h2 id="h-tools"><Icon name="wrench" size={20} /> Most used tools</h2></div>
		<ul class="bars">
			{#each toolsByUse as tool (tool.id)}
				<li>
					<div class="line">
						<span class="tile tone-{toneOf(tool.id)}"><Icon name={tool.icon} size={16} /></span>
						<strong>{tool.name}</strong>
						<span class="num">{tool.uses} uses</span>
					</div>
					<div class="progress"><span style="width:{(tool.uses / maxUses) * 100}%"></span></div>
				</li>
			{/each}
		</ul>
	</section>
</div>

<section class="card health" aria-label="Overall success">
	<Ring value={summary.success} size={84} stroke={8} color="var(--t2)" />
	<div>
		<strong>{summary.success}% of tasks succeeded</strong>
		<p>{summary.tasks} tasks in {range} days, {summary.completion}% were not cancelled.</p>
	</div>
</section>

<style>
	.kpis {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 12px;
		margin-bottom: 16px;
	}
	.kpi {
		display: grid;
		gap: 2px;
	}
	.kpi span {
		color: var(--c-muted);
		font-size: 0.82rem;
	}
	.kpi strong {
		font-size: 1.7rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.chart {
		margin-bottom: 16px;
	}
	.legend {
		display: flex;
		gap: 16px;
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
	.two {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 16px;
		margin-bottom: 16px;
	}
	.bars {
		display: grid;
		gap: 14px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.line {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 6px;
		font-size: 0.9rem;
	}
	.line .tile {
		width: 30px;
		height: 30px;
		border-radius: 9px;
	}
	.line strong {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 600;
	}
	.num,
	.rate {
		color: var(--c-muted);
		font-size: 0.82rem;
		white-space: nowrap;
	}
	.rate {
		width: 38px;
		color: var(--c-ok);
		font-weight: 600;
		text-align: right;
	}
	.health {
		display: flex;
		align-items: center;
		gap: 18px;
	}
	.health strong {
		font-size: 1.1rem;
	}
	.health p {
		margin: 2px 0 0;
		color: var(--c-muted);
		font-size: 0.9rem;
	}
</style>
