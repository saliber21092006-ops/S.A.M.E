<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { apiFetcher } from '#lib/api.js';
	import { agentsStore as store } from './agents.svelte.js';
	import { ui } from './ui.svelte.js';
	import { ago } from './format.js';
	import AgentSidebar, { NAV } from './AgentSidebar.svelte';
	import Icon from './Icon.svelte';
	import Modal from './Modal.svelte';
	import AgentForm from './AgentForm.svelte';
	import RunForm from './RunForm.svelte';
	import ToolForm from './ToolForm.svelte';
	import ToolTest from './ToolTest.svelte';
	import AppForm from './AppForm.svelte';
	import ConfirmBox from './ConfirmBox.svelte';

	// TODO: point this at your real logout endpoint (same one the chat sidebar uses).
	const LOGOUT_URL = '/auth/logout/';

	/** user: { username, email? } from the layout's load() */
	let { user = null, children } = $props();

	let drawer = $state(false);
	/** '' follows the system setting */
	let theme = $state('');
	let systemDark = $state(false);
	let query = $state('');
	let searchOpen = $state(false);
	let bellOpen = $state(false);
	/** @type {HTMLInputElement | undefined} */
	let searchEl = $state();
	/** @type {HTMLDivElement | undefined} */
	let searchBox = $state();
	/** @type {HTMLDivElement | undefined} */
	let bellBox = $state();

	const dark = $derived(theme ? theme === 'dark' : systemDark);

	const results = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return [];
		const hit = (text) => text.toLowerCase().includes(q);
		return [
			...NAV.filter((n) => hit(n.label)).map((n) => ({ key: `p-${n.href}`, label: n.label, kind: 'Page', icon: n.icon, href: n.href })),
			...store.agents.filter((a) => hit(a.name)).map((a) => ({ key: `a-${a.id}`, label: a.name, kind: 'Agent', icon: a.icon, href: '/agents/my-agents' })),
			...store.tools.filter((t) => hit(t.name)).map((t) => ({ key: `t-${t.id}`, label: t.name, kind: 'Tool', icon: t.icon, href: '/agents/tools' })),
			...store.apps.filter((a) => hit(a.name)).map((a) => ({ key: `x-${a.id}`, label: a.name, kind: 'App', icon: 'link', href: '/agents/apps' }))
		].slice(0, 8);
	});

	const recent = $derived(store.logs.slice(0, 6));

	onMount(() => {
		store.init();

		try {
			const saved = localStorage.getItem('agents:theme');
			if (saved === 'light' || saved === 'dark') theme = saved;
		} catch {
			/* storage unavailable */
		}
		const mq = matchMedia('(prefers-color-scheme: dark)');
		const sync = () => (systemDark = mq.matches);
		sync();
		mq.addEventListener('change', sync);
		return () => mq.removeEventListener('change', sync);
	});

	function toggleTheme() {
		theme = dark ? 'light' : 'dark';
		try {
			localStorage.setItem('agents:theme', theme);
		} catch {
			/* storage unavailable */
		}
	}

	function openResult(result) {
		query = '';
		searchOpen = false;
		goto(result.href);
	}

	function onkey(event) {
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			searchEl?.focus();
			searchEl?.select();
		} else if (event.key === 'Escape') {
			if (searchOpen) searchOpen = false;
			else if (bellOpen) bellOpen = false;
			else if (drawer) drawer = false;
		}
	}

	function outside(event) {
		if (searchOpen && searchBox && !searchBox.contains(event.target)) searchOpen = false;
		if (bellOpen && bellBox && !bellBox.contains(event.target)) bellOpen = false;
	}

	function logout() {
		ui.confirm = {
			title: 'Log out?',
			message: 'You will need to sign in again to use your agents.',
			confirmLabel: 'Log out',
			onconfirm: async () => {
				try {
					await apiFetcher(LOGOUT_URL, { method: 'POST' });
				} catch {
					/* we still leave */
				}
				window.location.href = '/auth/login';
			}
		};
	}

	const dialogTitle = $derived(ui.agentForm?.agent ? 'Edit agent' : 'Create agent');
	const toolBeingTried = $derived(store.tools.find((t) => t.id === ui.toolTest));
	const appBeingConnected = $derived(store.apps.find((a) => a.id === ui.appForm?.appId));
</script>

<svelte:window onkeydown={onkey} onpointerdown={outside} />

<div class="ashell" data-theme={theme || undefined} class:drawer>
	<aside class="side" id="agents-sidebar" aria-label="Agents navigation">
		<AgentSidebar {user} onnavigate={() => (drawer = false)} onlogout={logout} />
	</aside>

	{#if drawer}
		<button type="button" class="scrim" aria-label="Close menu" onclick={() => (drawer = false)}></button>
	{/if}

	<div class="main">
		<header class="topbar">
			<button type="button" class="icon-btn menu-btn" onclick={() => (drawer = !drawer)} aria-label="Open menu" aria-expanded={drawer} aria-controls="agents-sidebar">
				<Icon name="menu" size={22} />
			</button>

			<div class="search" bind:this={searchBox}>
				<Icon name="search" size={18} />
				<input
					bind:this={searchEl}
					bind:value={query}
					type="search"
					placeholder="Search agents, tools, or anything…"
					aria-label="Search"
					autocomplete="off"
					onfocus={() => (searchOpen = true)}
					oninput={() => (searchOpen = true)}
					onkeydown={(e) => e.key === 'Enter' && results[0] && openResult(results[0])}
				/>
				<kbd>Ctrl + K</kbd>

				{#if searchOpen && query.trim()}
					<ul class="results" role="listbox" aria-label="Search results">
						{#each results as result (result.key)}
							<li role="option" aria-selected="false">
								<button type="button" onclick={() => openResult(result)}>
									<Icon name={result.icon} size={16} />
									<span>{result.label}</span>
									<small>{result.kind}</small>
								</button>
							</li>
						{:else}
							<li class="none">No matches for “{query.trim()}”.</li>
						{/each}
					</ul>
				{/if}
			</div>

			<div class="tools">
				<div class="bell" bind:this={bellBox}>
					<button type="button" class="icon-btn" onclick={() => (bellOpen = !bellOpen)} aria-label="Notifications{store.unread && store.settings.notifications ? `, ${store.unread} unread` : ''}" aria-haspopup="true" aria-expanded={bellOpen}>
						<Icon name="bell" size={22} />
						{#if store.unread && store.settings.notifications}<span class="count">{store.unread > 9 ? '9+' : store.unread}</span>{/if}
					</button>

					{#if bellOpen}
						<div class="pop" role="dialog" aria-label="Notifications">
							<div class="pop-head">
								<strong>Notifications</strong>
								<button type="button" class="link-btn" onclick={() => store.markSeen()} disabled={!store.unread}>Mark all read</button>
							</div>
							{#each recent as log (log.id)}
								<div class="note" class:unread={log.ts > store.seenAt}>
									<i class="dot {log.level}"></i>
									<span>{log.message}</span>
									<small>{ago(log.ts, store.now)}</small>
								</div>
							{:else}
								<p class="empty-note">Nothing yet.</p>
							{/each}
							<a class="pop-foot" href="/agents/logs" onclick={() => (bellOpen = false)}>View all logs</a>
						</div>
					{/if}
				</div>

				<button type="button" class="mode" onclick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={dark}>
					<span class:on={!dark}><Icon name="sun" size={16} /></span>
					<span class:on={dark}><Icon name="moon" size={16} /></span>
				</button>
			</div>
		</header>

		<div class="scroll">
			<div class="content">
				{@render children?.()}
			</div>
		</div>
	</div>

	<Modal open={!!ui.agentForm} title={dialogTitle} width={520} onclose={() => (ui.agentForm = null)}>
		<AgentForm agent={ui.agentForm?.agent ?? null} onclose={() => (ui.agentForm = null)} />
	</Modal>

	<Modal open={!!ui.runForm} title="Run a task" onclose={() => (ui.runForm = null)}>
		<RunForm agentId={ui.runForm?.agentId ?? null} onclose={() => (ui.runForm = null)} />
	</Modal>

	<Modal open={ui.toolForm} title="Create a tool" onclose={() => (ui.toolForm = false)}>
		<ToolForm onclose={() => (ui.toolForm = false)} />
	</Modal>

	<Modal open={!!ui.toolTest} title={toolBeingTried ? `Try ${toolBeingTried.name}` : 'Try tool'} onclose={() => (ui.toolTest = null)}>
		<ToolTest toolId={ui.toolTest} onclose={() => (ui.toolTest = null)} />
	</Modal>

	<Modal open={!!ui.appForm} title={ui.appForm?.appId ? `Connect ${appBeingConnected?.name ?? ''}` : 'Add a custom API'} onclose={() => (ui.appForm = null)}>
		<AppForm appId={ui.appForm?.appId ?? null} onclose={() => (ui.appForm = null)} />
	</Modal>

	<Modal open={!!ui.confirm} title={ui.confirm?.title ?? ''} width={400} onclose={() => (ui.confirm = null)}>
		{#if ui.confirm}
			<ConfirmBox confirm={ui.confirm} onclose={() => (ui.confirm = null)} />
		{/if}
	</Modal>

	{#if ui.toastMessage}
		<div class="toast" role="status">{ui.toastMessage}</div>
	{/if}
</div>

<style>
	/* ---------- theme tokens (same palette as the chat, plus status colours) ---------- */
	.ashell {
		--c-bg: #faf9f6;
		--c-surface: #ffffff;
		--c-surface-2: #efede8;
		--c-border: #e4e1da;
		--c-text: #1d1c1a;
		--c-muted: #6f6b63;
		--c-accent: #c2410c;
		--c-accent-hover: #a8370a;
		--c-on-accent: #ffffff;
		--c-danger: #b42318;
		--c-ok: #3f7d3a;
		--c-warn: #a16207;
		--c-sidebar: #f3f1ec;
		--c-hover: rgb(0 0 0 / 0.05);
		--c-active: rgb(0 0 0 / 0.08);
		--t1: #c2410c;
		--t2: #4d7c0f;
		--t3: #a16207;
		--t4: #7c4a2d;
		--sidebar-w: 268px;

		display: flex;
		height: 100dvh;
		overflow: hidden;
		background: var(--c-bg);
		color: var(--c-text);
		font:
			16px/1.5 system-ui,
			-apple-system,
			'Segoe UI',
			Roboto,
			sans-serif;
	}
	@media (prefers-color-scheme: dark) {
		.ashell:not([data-theme='light']) {
			--c-bg: #1b1a18;
			--c-surface: #262522;
			--c-surface-2: #322f2b;
			--c-border: #3a3733;
			--c-text: #efede8;
			--c-muted: #a09b92;
			--c-accent: #f08a5d;
			--c-accent-hover: #f39d77;
			--c-on-accent: #2a1305;
			--c-danger: #f97066;
			--c-ok: #8fbf7f;
			--c-warn: #e0b25a;
			--c-sidebar: #151412;
			--c-hover: rgb(255 255 255 / 0.06);
			--c-active: rgb(255 255 255 / 0.1);
			--t1: #f08a5d;
			--t2: #a3c76a;
			--t3: #e0b25a;
			--t4: #c79a7b;
		}
	}
	.ashell[data-theme='dark'] {
		--c-bg: #1b1a18;
		--c-surface: #262522;
		--c-surface-2: #322f2b;
		--c-border: #3a3733;
		--c-text: #efede8;
		--c-muted: #a09b92;
		--c-accent: #f08a5d;
		--c-accent-hover: #f39d77;
		--c-on-accent: #2a1305;
		--c-danger: #f97066;
		--c-ok: #8fbf7f;
		--c-warn: #e0b25a;
		--c-sidebar: #151412;
		--c-hover: rgb(255 255 255 / 0.06);
		--c-active: rgb(255 255 255 / 0.1);
		--t1: #f08a5d;
		--t2: #a3c76a;
		--t3: #e0b25a;
		--t4: #c79a7b;
	}

	/* ---------- layout ---------- */
	.side {
		flex: none;
		width: var(--sidebar-w);
		background: var(--c-sidebar);
		border-right: 1px solid var(--c-border);
	}
	.main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	.content {
		max-width: 1480px;
		margin-inline: auto;
		padding: 8px 24px 40px;
	}
	.scrim {
		display: none;
	}

	/* ---------- top bar ---------- */
	.topbar {
		flex: none;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 14px 24px 10px;
	}
	.menu-btn {
		display: none;
	}
	.icon-btn {
		position: relative;
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border: 0;
		border-radius: 12px;
		background: none;
		color: var(--c-muted);
		cursor: pointer;
	}
	.icon-btn:hover {
		background: var(--c-hover);
		color: var(--c-text);
	}
	.icon-btn:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	.search {
		position: relative;
		flex: 1;
		max-width: 520px;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 0 12px;
		border: 1px solid var(--c-border);
		border-radius: 12px;
		background: var(--c-surface);
		color: var(--c-muted);
	}
	.search:focus-within {
		border-color: var(--c-accent);
	}
	.search input {
		flex: 1;
		min-width: 0;
		padding: 11px 0;
		border: 0;
		outline: none;
		background: none;
		color: var(--c-text);
		font: inherit;
		font-size: 0.92rem;
	}
	.search input::placeholder {
		color: var(--c-muted);
	}
	kbd {
		padding: 2px 8px;
		border-radius: 6px;
		background: var(--c-surface-2);
		color: var(--c-muted);
		font: inherit;
		font-size: 0.75rem;
		white-space: nowrap;
	}
	.results {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 40;
		margin: 0;
		padding: 5px;
		list-style: none;
		border: 1px solid var(--c-border);
		border-radius: 12px;
		background: var(--c-surface);
		box-shadow: 0 8px 28px rgb(0 0 0 / 0.16);
	}
	.results button {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		padding: 8px 10px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--c-text);
		font: inherit;
		font-size: 0.9rem;
		text-align: left;
		cursor: pointer;
	}
	.results button:hover,
	.results button:focus-visible {
		background: var(--c-hover);
		outline: none;
	}
	.results small {
		margin-left: auto;
		color: var(--c-muted);
	}
	.results .none {
		padding: 10px;
		color: var(--c-muted);
		font-size: 0.88rem;
	}
	.tools {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-left: auto;
	}
	.bell {
		position: relative;
	}
	.count {
		position: absolute;
		top: 3px;
		right: 3px;
		min-width: 17px;
		padding: 0 4px;
		border-radius: 999px;
		background: var(--c-danger);
		color: #fff;
		font-size: 0.68rem;
		font-weight: 700;
		line-height: 17px;
		text-align: center;
	}
	.pop {
		position: absolute;
		top: calc(100% + 8px);
		right: 0;
		z-index: 40;
		width: min(340px, calc(100vw - 24px));
		padding: 6px;
		border: 1px solid var(--c-border);
		border-radius: 14px;
		background: var(--c-surface);
		box-shadow: 0 8px 28px rgb(0 0 0 / 0.16);
	}
	.pop-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 8px 10px;
	}
	.link-btn {
		border: 0;
		background: none;
		color: var(--c-accent);
		font: inherit;
		font-size: 0.82rem;
		cursor: pointer;
	}
	.link-btn:disabled {
		color: var(--c-muted);
		cursor: default;
	}
	.note {
		display: grid;
		grid-template-columns: 10px 1fr auto;
		align-items: start;
		gap: 10px;
		padding: 8px 10px;
		border-radius: 8px;
		font-size: 0.85rem;
	}
	.note.unread {
		background: var(--c-hover);
	}
	.note small {
		color: var(--c-muted);
		white-space: nowrap;
	}
	.dot {
		width: 8px;
		height: 8px;
		margin-top: 7px;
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
	.empty-note {
		margin: 0;
		padding: 12px 10px;
		color: var(--c-muted);
		font-size: 0.88rem;
	}
	.pop-foot {
		display: block;
		margin-top: 4px;
		padding: 9px 10px;
		border-top: 1px solid var(--c-border);
		color: var(--c-accent);
		font-size: 0.85rem;
		text-align: center;
		text-decoration: none;
	}
	.mode {
		display: flex;
		padding: 3px;
		border: 1px solid var(--c-border);
		border-radius: 999px;
		background: var(--c-surface);
		cursor: pointer;
	}
	.mode span {
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border-radius: 50%;
		color: var(--c-muted);
	}
	.mode span.on {
		background: var(--c-accent);
		color: var(--c-on-accent);
	}
	.mode:focus-visible {
		outline: 2px solid var(--c-accent);
	}

	.toast {
		position: fixed;
		left: 50%;
		bottom: 24px;
		z-index: 100;
		translate: -50% 0;
		max-width: calc(100vw - 32px);
		padding: 10px 18px;
		border-radius: 999px;
		background: var(--c-text);
		color: var(--c-bg);
		font-size: 0.9rem;
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.25);
	}

	/* ---------- phones and small tablets: sidebar becomes a drawer ---------- */
	@media (max-width: 900px) {
		.side {
			position: fixed;
			inset: 0 auto 0 0;
			z-index: 60;
			width: min(86vw, 320px);
			transform: translateX(-100%);
			visibility: hidden;
			transition:
				transform 0.22s ease,
				visibility 0.22s;
		}
		.drawer .side {
			transform: none;
			visibility: visible;
			box-shadow: 0 0 40px rgb(0 0 0 / 0.3);
		}
		.scrim {
			display: block;
			position: fixed;
			inset: 0;
			z-index: 50;
			border: 0;
			background: rgb(0 0 0 / 0.4);
		}
		.menu-btn {
			display: grid;
		}
		.topbar {
			padding: 10px 12px 6px;
		}
		.content {
			padding: 8px 14px 32px;
		}
		kbd {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.side {
			transition: none;
		}
	}

	/* ---------- shared building blocks used by every agents page ---------- */
	.ashell :global(.page-head) {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px 16px;
		margin: 10px 0 18px;
	}
	.ashell :global(.page-head h1) {
		margin: 0;
		font-size: 1.55rem;
		font-weight: 650;
		letter-spacing: -0.015em;
	}
	.ashell :global(.page-head p) {
		margin: 2px 0 0;
		color: var(--c-muted);
		font-size: 0.92rem;
	}
	.ashell :global(.page-head .head-actions) {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.ashell :global(.card) {
		padding: 16px;
		border: 1px solid var(--c-border);
		border-radius: 16px;
		background: var(--c-surface);
		min-width: 0;
	}
	.ashell :global(.card-head) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
	}
	.ashell :global(.card-head h2) {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0;
		font-size: 1.02rem;
		font-weight: 650;
	}
	.ashell :global(.card-head h2 svg) {
		color: var(--c-accent);
	}
	.ashell :global(.link) {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		border: 0;
		background: none;
		padding: 0;
		color: var(--c-accent);
		font: inherit;
		font-size: 0.84rem;
		font-weight: 500;
		text-decoration: none;
		cursor: pointer;
		white-space: nowrap;
	}
	.ashell :global(.link:hover) {
		text-decoration: underline;
	}
	.ashell :global(.btn) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 9px 16px;
		border: 1px solid var(--c-border);
		border-radius: 10px;
		background: var(--c-surface);
		color: var(--c-text);
		font: inherit;
		font-size: 0.9rem;
		font-weight: 550;
		text-decoration: none;
		cursor: pointer;
		white-space: nowrap;
	}
	.ashell :global(.btn:hover:not(:disabled)) {
		background: var(--c-surface-2);
	}
	.ashell :global(.btn:focus-visible) {
		outline: 2px solid var(--c-accent);
		outline-offset: 2px;
	}
	.ashell :global(.btn:disabled) {
		opacity: 0.5;
		cursor: default;
	}
	.ashell :global(.btn.primary) {
		border-color: transparent;
		background: var(--c-accent);
		color: var(--c-on-accent);
	}
	.ashell :global(.btn.primary:hover:not(:disabled)) {
		background: var(--c-accent-hover);
	}
	.ashell :global(.btn.danger) {
		color: var(--c-danger);
	}
	.ashell :global(.btn.danger.solid) {
		border-color: transparent;
		background: var(--c-danger);
		color: #fff;
	}
	.ashell :global(.btn.sm) {
		padding: 5px 11px;
		font-size: 0.82rem;
		border-radius: 8px;
	}
	.ashell :global(.field) {
		display: grid;
		gap: 6px;
		min-width: 0;
	}
	.ashell :global(.field > label) {
		font-size: 0.85rem;
		font-weight: 500;
	}
	.ashell :global(.input) {
		box-sizing: border-box;
		width: 100%;
		padding: 10px 12px;
		border: 1px solid var(--c-border);
		border-radius: 10px;
		background: var(--c-bg);
		color: var(--c-text);
		font: inherit;
		font-size: 0.95rem;
	}
	.ashell :global(textarea.input) {
		resize: vertical;
		min-height: 70px;
	}
	.ashell :global(.input::placeholder) {
		color: var(--c-muted);
	}
	.ashell :global(.input:focus-visible) {
		outline: none;
		border-color: var(--c-accent);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--c-accent) 20%, transparent);
	}
	.ashell :global(.err) {
		margin: 0;
		padding: 8px 12px;
		border-radius: 8px;
		background: color-mix(in srgb, var(--c-danger) 10%, transparent);
		color: var(--c-danger);
		font-size: 0.88rem;
	}
	.ashell :global(.help) {
		margin: 0;
		color: var(--c-muted);
		font-size: 0.8rem;
	}
	.ashell :global(.actions) {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
		margin-top: 4px;
	}
	.ashell :global(.tile) {
		flex: none;
		display: grid;
		place-items: center;
		width: 42px;
		height: 42px;
		border-radius: 12px;
		background: color-mix(in srgb, var(--tone, var(--t1)) 14%, transparent);
		color: var(--tone, var(--t1));
	}
	.ashell :global(.tone-1) {
		--tone: var(--t1);
	}
	.ashell :global(.tone-2) {
		--tone: var(--t2);
	}
	.ashell :global(.tone-3) {
		--tone: var(--t3);
	}
	.ashell :global(.tone-4) {
		--tone: var(--t4);
	}
	.ashell :global(.progress) {
		height: 6px;
		border-radius: 999px;
		background: var(--c-surface-2);
		overflow: hidden;
	}
	.ashell :global(.progress > span) {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: var(--c-accent);
		transition: width 0.6s ease;
	}
	.ashell :global(.tabs) {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.ashell :global(.tab) {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 6px 14px;
		border: 1px solid var(--c-border);
		border-radius: 999px;
		background: var(--c-surface);
		color: var(--c-muted);
		font: inherit;
		font-size: 0.85rem;
		cursor: pointer;
	}
	.ashell :global(.tab:hover) {
		color: var(--c-text);
	}
	.ashell :global(.tab[aria-selected='true']) {
		border-color: var(--c-accent);
		background: color-mix(in srgb, var(--c-accent) 12%, transparent);
		color: var(--c-accent);
		font-weight: 600;
	}
	.ashell :global(.tab small) {
		opacity: 0.75;
	}
	.ashell :global(.switch) {
		position: relative;
		flex: none;
		width: 38px;
		height: 22px;
		border: 0;
		border-radius: 999px;
		background: var(--c-border);
		cursor: pointer;
		transition: background 0.15s;
	}
	.ashell :global(.switch::after) {
		content: '';
		position: absolute;
		top: 3px;
		left: 3px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: #fff;
		transition: translate 0.15s;
	}
	.ashell :global(.switch[aria-checked='true']) {
		background: var(--c-accent);
	}
	.ashell :global(.switch[aria-checked='true']::after) {
		translate: 16px 0;
	}
	.ashell :global(.switch:focus-visible) {
		outline: 2px solid var(--c-accent);
		outline-offset: 2px;
	}
	.ashell :global(.empty) {
		display: grid;
		justify-items: center;
		gap: 10px;
		padding: 36px 16px;
		color: var(--c-muted);
		text-align: center;
	}
	.ashell :global(.empty p) {
		margin: 0;
	}
	.ashell :global(.grid-cards) {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 14px;
	}
	.ashell :global(.toolbar) {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 12px;
		margin-bottom: 16px;
	}
	.ashell :global(.filter) {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: 1;
		min-width: 200px;
		max-width: 360px;
		padding: 0 12px;
		border: 1px solid var(--c-border);
		border-radius: 10px;
		background: var(--c-surface);
		color: var(--c-muted);
	}
	.ashell :global(.filter input) {
		flex: 1;
		min-width: 0;
		padding: 9px 0;
		border: 0;
		outline: none;
		background: none;
		color: var(--c-text);
		font: inherit;
		font-size: 0.92rem;
	}
	.ashell :global(.filter:focus-within) {
		border-color: var(--c-accent);
	}
	.ashell :global(select.input.compact) {
		width: auto;
		padding: 7px 12px;
		font-size: 0.85rem;
	}
	.ashell :global(.up) {
		color: var(--c-ok);
	}
	.ashell :global(.down) {
		color: var(--c-danger);
	}
</style>
