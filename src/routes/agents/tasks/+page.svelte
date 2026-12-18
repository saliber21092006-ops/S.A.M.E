<!-- <script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';
	import { ago, duration } from '#lib/agents/format.js';
	import Icon from '#lib/agents/Icon.svelte';
	import StatusBadge from '#lib/agents/StatusBadge.svelte';

	let tab = $state('all');

	const tabs = [
		{ id: 'all', label: 'All', match: () => true },
		{ id: 'running', label: 'Running', match: (r) => r.status === 'running' },
		{ id: 'completed', label: 'Completed', match: (r) => r.status === 'completed' },
		{ id: 'other', label: 'Failed / Cancelled', match: (r) => r.status === 'failed' || r.status === 'cancelled' }
	];

	const count = (t) => store.runs.filter(t.match).length;
	const list = $derived(store.runs.filter(tabs.find((t) => t.id === tab).match));

	function again(run) {
		const result = store.startRun(run.agentId, run.title);
		ui.toast(result.ok ? 'Task started' : result.error);
	}

	function cancelAll() {
		ui.confirm = {
			title: 'Cancel all running tasks?',
			message: `${store.activeRuns.length} running ${store.activeRuns.length === 1 ? 'task' : 'tasks'} will stop.`,
			confirmLabel: 'Cancel tasks',
			onconfirm: () => store.cancelAll()
		};
	}
</script>

<header class="page-head">
	<div>
		<h1>Tasks &amp; Runs</h1>
		<p>{store.activeRuns.length} running · {store.settings.maxConcurrent} allowed at once</p>
	</div>
	<div class="head-actions">
		{#if store.activeRuns.length > 1}
			<button type="button" class="btn danger" onclick={cancelAll}>Cancel all</button>
		{/if}
		<button type="button" class="btn primary" onclick={() => (ui.runForm = { agentId: null })}>
			<Icon name="plus" size={16} stroke={2.2} /> New run
		</button>
	</div>
</header>

<div class="toolbar">
	<div class="tabs" role="tablist" aria-label="Filter runs">
		{#each tabs as t (t.id)}
			<button type="button" role="tab" class="tab" aria-selected={tab === t.id} onclick={() => (tab = t.id)}>
				{t.label} <small>{count(t)}</small>
			</button>
		{/each}
	</div>
</div>

{#if list.length}
	<div class="card table">
		<div class="row head" aria-hidden="true">
			<span>Task</span><span>Status</span><span>Progress</span><span>Started</span><span>Duration</span><span></span>
		</div>
		{#each list as run (run.id)}
			<div class="row">
				<div class="task">
					<strong>{run.title}</strong>
					<span>{run.agentName}</span>
				</div>
				<div class="cell"><StatusBadge status={run.status} /></div>
				<div class="cell prog">
					<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(run.progress)} aria-label="Progress of {run.title}">
						<span style="width:{run.progress}%"></span>
					</div>
					<small>{Math.round(run.progress)}%</small>
				</div>
				<div class="cell muted">{ago(run.startedAt, store.now)}</div>
				<div class="cell muted">{duration((run.endedAt ?? store.now) - run.startedAt)}</div>
				<div class="cell end">
					{#if run.status === 'running'}
						<button type="button" class="btn sm danger" onclick={() => store.cancelRun(run.id)}>
							<Icon name="stop" size={13} stroke={2.2} /> Cancel
						</button>
					{:else}
						<button type="button" class="btn sm" onclick={() => again(run)}>
							<Icon name="refresh" size={13} /> Run again
						</button>
					{/if}
				</div>
			</div>
		{/each}
	</div>
{:else}
	<div class="card empty">
		<p>{tab === 'all' ? 'No runs yet.' : 'Nothing here.'}</p>
		<button type="button" class="btn primary" onclick={() => (ui.runForm = { agentId: null })}>Start a task</button>
	</div>
{/if}

<style>
	.table {
		padding: 6px 8px;
	}
	.row {
		display: grid;
		grid-template-columns: minmax(0, 2.2fr) 110px minmax(120px, 1.2fr) 90px 90px 120px;
		align-items: center;
		gap: 14px;
		padding: 12px 10px;
		border-bottom: 1px solid var(--c-border);
	}
	.row:last-child {
		border-bottom: 0;
	}
	.row.head {
		padding-block: 8px;
		color: var(--c-muted);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.task {
		display: grid;
		min-width: 0;
		line-height: 1.3;
	}
	.task strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.93rem;
	}
	.task span {
		color: var(--c-muted);
		font-size: 0.8rem;
	}
	.cell {
		min-width: 0;
	}
	.cell.muted {
		color: var(--c-muted);
		font-size: 0.85rem;
	}
	.cell.prog {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.cell.prog .progress {
		flex: 1;
	}
	.cell.prog small {
		width: 34px;
		color: var(--c-muted);
		text-align: right;
	}
	.cell.end {
		display: flex;
		justify-content: flex-end;
	}

	@media (max-width: 900px) {
		.row.head {
			display: none;
		}
		.row {
			grid-template-columns: 1fr auto;
			gap: 8px 12px;
		}
		.task {
			grid-column: 1;
		}
		.cell:nth-of-type(1) {
			grid-column: 2;
			justify-self: end;
		}
		.cell.prog {
			grid-column: 1 / -1;
		}
		.cell.muted {
			grid-column: auto;
		}
		.cell.end {
			grid-column: 1 / -1;
			justify-content: flex-start;
		}
	}
</style>
 -->


<script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';
	import { ago, duration } from '#lib/agents/format.js';
	import Icon from '#lib/agents/Icon.svelte';
	import StatusBadge from '#lib/agents/StatusBadge.svelte';

	let tab = $state('all');

	const tabs = [
		{ id: 'all', label: 'All', match: () => true },
		{ id: 'running', label: 'Running', match: (r) => r.status === 'running' },
		{ id: 'completed', label: 'Completed', match: (r) => r.status === 'completed' },
		{ id: 'other', label: 'Failed / Cancelled', match: (r) => r.status === 'failed' || r.status === 'cancelled' }
	];

	const count = (t) => store.runs.filter(t.match).length;
	const list = $derived(store.runs.filter(tabs.find((t) => t.id === tab).match));

	async function again(run) {
		const result = await store.startRun(run.agentId, run.title);
		ui.toast(result.ok ? 'Task started' : result.error);
	}

	function cancelAll() {
		ui.confirm = {
			title: 'Cancel all running tasks?',
			message: `${store.activeRuns.length} running ${store.activeRuns.length === 1 ? 'task' : 'tasks'} will stop.`,
			confirmLabel: 'Cancel tasks',
			onconfirm: () => store.cancelAll()
		};
	}
</script>

<header class="page-head">
	<div>
		<h1>Tasks &amp; Runs</h1>
		<p>{store.activeRuns.length} running · {store.settings.maxConcurrent} allowed at once</p>
	</div>
	<div class="head-actions">
		{#if store.activeRuns.length > 1}
			<button type="button" class="btn danger" onclick={cancelAll}>Cancel all</button>
		{/if}
		<button type="button" class="btn primary" onclick={() => (ui.runForm = { agentId: null })}>
			<Icon name="plus" size={16} stroke={2.2} /> New run
		</button>
	</div>
</header>

<div class="toolbar">
	<div class="tabs" role="tablist" aria-label="Filter runs">
		{#each tabs as t (t.id)}
			<button type="button" role="tab" class="tab" aria-selected={tab === t.id} onclick={() => (tab = t.id)}>
				{t.label} <small>{count(t)}</small>
			</button>
		{/each}
	</div>
</div>

{#if list.length}
	<div class="card table">
		<div class="row head" aria-hidden="true">
			<span>Task</span><span>Status</span><span>Progress</span><span>Started</span><span>Duration</span><span></span>
		</div>
		{#each list as run (run.id)}
			<div class="row">
				<div class="task">
					<strong>{run.title}</strong>
					<span>{run.agentName}</span>
				</div>
				<div class="cell"><StatusBadge status={run.status} /></div>
				<div class="cell prog">
					<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(run.progress)} aria-label="Progress of {run.title}">
						<span style="width:{run.progress}%"></span>
					</div>
					<small>{Math.round(run.progress)}%</small>
				</div>
				<div class="cell muted">{ago(run.startedAt, store.now)}</div>
				<div class="cell muted">{duration((run.endedAt ?? store.now) - run.startedAt)}</div>
				<div class="cell end">
					{#if run.status === 'running'}
						<button type="button" class="btn sm danger" onclick={() => store.cancelRun(run.id)}>
							<Icon name="stop" size={13} stroke={2.2} /> Cancel
						</button>
					{:else}
						<button type="button" class="btn sm" onclick={() => again(run)}>
							<Icon name="refresh" size={13} /> Run again
						</button>
					{/if}
				</div>
			</div>
		{/each}
	</div>
{:else}
	<div class="card empty">
		<p>{tab === 'all' ? 'No runs yet.' : 'Nothing here.'}</p>
		<button type="button" class="btn primary" onclick={() => (ui.runForm = { agentId: null })}>Start a task</button>
	</div>
{/if}

<style>
	.table {
		padding: 6px 8px;
	}
	.row {
		display: grid;
		grid-template-columns: minmax(0, 2.2fr) 110px minmax(120px, 1.2fr) 90px 90px 120px;
		align-items: center;
		gap: 14px;
		padding: 12px 10px;
		border-bottom: 1px solid var(--c-border);
	}
	.row:last-child {
		border-bottom: 0;
	}
	.row.head {
		padding-block: 8px;
		color: var(--c-muted);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.task {
		display: grid;
		min-width: 0;
		line-height: 1.3;
	}
	.task strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.93rem;
	}
	.task span {
		color: var(--c-muted);
		font-size: 0.8rem;
	}
	.cell {
		min-width: 0;
	}
	.cell.muted {
		color: var(--c-muted);
		font-size: 0.85rem;
	}
	.cell.prog {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.cell.prog .progress {
		flex: 1;
	}
	.cell.prog small {
		width: 34px;
		color: var(--c-muted);
		text-align: right;
	}
	.cell.end {
		display: flex;
		justify-content: flex-end;
	}

	@media (max-width: 900px) {
		.row.head {
			display: none;
		}
		.row {
			grid-template-columns: 1fr auto;
			gap: 8px 12px;
		}
		.task {
			grid-column: 1;
		}
		.cell:nth-of-type(1) {
			grid-column: 2;
			justify-self: end;
		}
		.cell.prog {
			grid-column: 1 / -1;
		}
		.cell.muted {
			grid-column: auto;
		}
		.cell.end {
			grid-column: 1 / -1;
			justify-content: flex-start;
		}
	}
</style>
