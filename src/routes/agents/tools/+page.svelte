<script>
	import { agentsStore as store } from '#lib/agents/agents.svelte.js';
	import { ui } from '#lib/agents/ui.svelte.js';
	import { toneOf } from '#lib/agents/format.js';
	import Icon from '#lib/agents/Icon.svelte';

	let query = $state('');

	const list = $derived(
		store.tools.filter((t) => `${t.name} ${t.description}`.toLowerCase().includes(query.trim().toLowerCase()))
	);

	const usedBy = (tool) => store.agents.filter((a) => a.tools.includes(tool.id)).length;

	function remove(tool) {
		ui.confirm = {
			title: `Delete ${tool.name}?`,
			message: 'Agents that use it will lose access. This cannot be undone.',
			confirmLabel: 'Delete',
			onconfirm: () => {
				store.deleteTool(tool.id);
				ui.toast('Tool deleted');
			}
		};
	}
</script>

<header class="page-head">
	<div>
		<h1>Tools &amp; Integrations</h1>
		<p>{store.tools.filter((t) => t.enabled).length} of {store.tools.length} tools turned on</p>
	</div>
	<div class="head-actions">
		<button type="button" class="btn primary" onclick={() => (ui.toolForm = true)}>
			<Icon name="plus" size={16} stroke={2.2} /> Create tool
		</button>
	</div>
</header>

<div class="toolbar">
	<label class="filter">
		<Icon name="search" size={16} />
		<input bind:value={query} type="search" placeholder="Search tools" aria-label="Search tools" autocomplete="off" />
	</label>
</div>

{#if list.length}
	<div class="grid-cards">
		{#each list as tool (tool.id)}
			<article class="card tool" class:off={!tool.enabled}>
				<div class="top">
					<span class="tile tone-{toneOf(tool.id)}"><Icon name={tool.icon} size={22} /></span>
					<div class="who">
						<h2>{tool.name}</h2>
						<span class="kind">{tool.builtin ? 'Built-in' : tool.type === 'http' ? 'Custom · HTTP' : 'Custom · Prompt'}</span>
					</div>
					<button
						type="button"
						class="switch"
						role="switch"
						aria-checked={tool.enabled}
						aria-label="{tool.name} {tool.enabled ? 'on' : 'off'}"
						onclick={() => store.toggleTool(tool.id)}
					></button>
				</div>

				<p class="desc">{tool.description || 'No description.'}</p>
				{#if tool.endpoint}<p class="endpoint" title={tool.endpoint}>{tool.endpoint}</p>{/if}

				<div class="foot">
					<span class="muted">{tool.uses} uses · {usedBy(tool)} {usedBy(tool) === 1 ? 'agent' : 'agents'}</span>
					<div class="btns">
						<button type="button" class="btn sm" disabled={!tool.enabled} onclick={() => (ui.toolTest = tool.id)}>Try it</button>
						{#if !tool.builtin}
							<button type="button" class="btn sm danger" onclick={() => remove(tool)} aria-label="Delete {tool.name}">
								<Icon name="trash" size={14} />
							</button>
						{/if}
					</div>
				</div>
			</article>
		{/each}
	</div>
{:else}
	<div class="card empty">
		<p>No tools match “{query.trim()}”.</p>
	</div>
{/if}

<style>
	.tool {
		display: grid;
		gap: 10px;
		align-content: start;
	}
	.tool.off .top,
	.tool.off .desc {
		opacity: 0.6;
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
		line-height: 1.3;
	}
	h2 {
		margin: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 1.02rem;
		font-weight: 650;
	}
	.kind {
		color: var(--c-muted);
		font-size: 0.78rem;
	}
	.desc {
		margin: 0;
		color: var(--c-muted);
		font-size: 0.88rem;
	}
	.endpoint {
		margin: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--c-muted);
		font:
			0.78rem ui-monospace,
			'SF Mono',
			Menlo,
			Consolas,
			monospace;
	}
	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding-top: 10px;
		border-top: 1px solid var(--c-border);
	}
	.muted {
		color: var(--c-muted);
		font-size: 0.8rem;
	}
	.btns {
		display: flex;
		gap: 6px;
	}
</style>
