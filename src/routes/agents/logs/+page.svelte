<script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';
	import Icon from '#lib/agents/Icon.svelte';

	let query = $state('');
	let level = $state('all');
	let source = $state('all');

	const sources = $derived([...new Set(store.logs.map((l) => l.source))].sort());

	const visible = $derived(
		store.logs.filter((l) => {
			if (level !== 'all' && l.level !== level) return false;
			if (source !== 'all' && l.source !== source) return false;
			const q = query.trim().toLowerCase();
			return !q || `${l.message} ${l.source}`.toLowerCase().includes(q);
		})
	);

	const time = (ts) =>
		new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });

	function exportLogs() {
		const rows = visible.map(({ ts, level, source, message }) => ({ time: new Date(ts).toISOString(), level, source, message }));
		const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'agent-logs.json';
		link.click();
		URL.revokeObjectURL(url);
	}

	function clear() {
		ui.confirm = {
			title: 'Clear all logs?',
			message: 'This removes every log entry. It cannot be undone.',
			confirmLabel: 'Clear logs',
			onconfirm: () => {
				store.clearLogs();
				ui.toast('Logs cleared');
			}
		};
	}
</script>

<header class="page-head">
	<div>
		<h1>Logs</h1>
		<p>{visible.length} of {store.logs.length} entries</p>
	</div>
	<div class="head-actions">
		<button type="button" class="btn" onclick={exportLogs} disabled={!visible.length}>
			<Icon name="download" size={16} /> Export
		</button>
		<button type="button" class="btn danger" onclick={clear} disabled={!store.logs.length}>
			<Icon name="trash" size={16} /> Clear
		</button>
	</div>
</header>

<div class="toolbar">
	<label class="filter">
		<Icon name="search" size={16} />
		<input bind:value={query} type="search" placeholder="Search logs" aria-label="Search logs" autocomplete="off" />
	</label>
	<select class="input compact" bind:value={level} aria-label="Level">
		<option value="all">All levels</option>
		<option value="info">Info</option>
		<option value="success">Success</option>
		<option value="warn">Warning</option>
		<option value="error">Error</option>
	</select>
	<select class="input compact" bind:value={source} aria-label="Source">
		<option value="all">All sources</option>
		{#each sources as name (name)}
			<option value={name}>{name}</option>
		{/each}
	</select>
</div>

{#if visible.length}
	<div class="card list" role="log" aria-label="Log entries">
		{#each visible as log (log.id)}
			<div class="entry">
				<time datetime={new Date(log.ts).toISOString()}>{time(log.ts)}</time>
				<span class="lvl {log.level}">{log.level}</span>
				<span class="src">{log.source}</span>
				<span class="msg">{log.message}</span>
			</div>
		{/each}
	</div>
{:else}
	<div class="card empty">
		<p>{store.logs.length ? 'No entries match your filters.' : 'No logs yet. Activity will show up here.'}</p>
		{#if store.logs.length}
			<button type="button" class="btn" onclick={() => ((query = ''), (level = 'all'), (source = 'all'))}>Clear filters</button>
		{/if}
	</div>
{/if}

<style>
	.list {
		padding: 4px 8px;
	}
	.entry {
		display: grid;
		grid-template-columns: 150px 78px 160px minmax(0, 1fr);
		align-items: baseline;
		gap: 12px;
		padding: 9px 8px;
		border-bottom: 1px solid var(--c-border);
		font-size: 0.85rem;
	}
	.entry:last-child {
		border-bottom: 0;
	}
	time {
		color: var(--c-muted);
		font-size: 0.8rem;
		white-space: nowrap;
	}
	.lvl {
		justify-self: start;
		padding: 1px 9px;
		border-radius: 999px;
		background: color-mix(in srgb, var(--c-accent) 12%, transparent);
		color: var(--c-accent);
		font-size: 0.72rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}
	.lvl.success {
		background: color-mix(in srgb, var(--c-ok) 14%, transparent);
		color: var(--c-ok);
	}
	.lvl.warn {
		background: color-mix(in srgb, var(--c-warn) 14%, transparent);
		color: var(--c-warn);
	}
	.lvl.error {
		background: color-mix(in srgb, var(--c-danger) 12%, transparent);
		color: var(--c-danger);
	}
	.src {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--c-muted);
	}
	.msg {
		overflow-wrap: anywhere;
	}
	@media (max-width: 800px) {
		.entry {
			grid-template-columns: auto 1fr;
			gap: 4px 10px;
		}
		.src {
			grid-column: 2;
			text-align: right;
		}
		.msg {
			grid-column: 1 / -1;
		}
	}
</style>
