<script module>
	/** Product name shown at the top. Change it here. */
	export const BRAND = 'S.A.M.E';
	export const NAV = [
		{ href: '/agents', label: 'Dashboard', icon: 'home', exact: true },
		{ href: '/agents/my-agents', label: 'My Agents', icon: 'bot' },
		{ href: '/agents/tasks', label: 'Tasks & Runs', icon: 'play' },
		{ href: '/agents/tools', label: 'Tools & Integrations', icon: 'wrench' },
		{ href: '/agents/apps', label: 'Apps & APIs', icon: 'link' },
		{ href: '/agents/analytics', label: 'Analytics', icon: 'chart' },
		{ href: '/agents/monitoring', label: 'Monitoring', icon: 'activity' },
		{ href: '/agents/logs', label: 'Logs', icon: 'file' },
		{ href: '/agents/settings', label: 'Settings', icon: 'sliders' }
	];
</script>

<script>
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { agentsStore as store } from './agents.svelte.js';
	import { initials } from './format.js';
	import Icon from './Icon.svelte';

	/**
	 * user:       { username, email? }
	 * onnavigate: a link was used (the shell closes the mobile drawer)
	 * onlogout:   Log Out was clicked
	 */
	let { user = null, onnavigate, onlogout } = $props();

	let upgradeHidden = $state(false);
	let menuOpen = $state(false);
	/** @type {HTMLDivElement | undefined} */
	let userBox = $state();
	/** @type {HTMLButtonElement | undefined} */
	let trigger = $state();

	const name = $derived(user?.username ?? user?.name ?? 'Account');
	const path = $derived(page.url.pathname.replace(/\/$/, '') || '/');
	const isActive = (item) => (item.exact ? path === item.href : path === item.href || path.startsWith(`${item.href}/`));

	onMount(() => {
		try {
			upgradeHidden = localStorage.getItem('agents:upgrade-hidden') === '1';
		} catch {
			/* storage unavailable */
		}
	});

	function hideUpgrade() {
		upgradeHidden = true;
		try {
			localStorage.setItem('agents:upgrade-hidden', '1');
		} catch {
			/* storage unavailable */
		}
	}

	async function go(href) {
		menuOpen = false;
		onnavigate?.();
		await goto(href);
	}

	async function toggleMenu() {
		menuOpen = !menuOpen;
		if (menuOpen) {
			await tick();
			userBox?.querySelector('[role="menuitem"]')?.focus();
		}
	}

	function onmenukey(event) {
		const items = [...(userBox?.querySelectorAll('[role="menuitem"]') ?? [])];
		const i = items.indexOf(document.activeElement);
		if (event.key === 'Escape') {
			event.stopPropagation();
			menuOpen = false;
			trigger?.focus();
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			items[(i + 1) % items.length]?.focus();
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			items[(i - 1 + items.length) % items.length]?.focus();
		} else if (event.key === 'Tab') {
			menuOpen = false;
		}
	}
</script>

<svelte:window onpointerdown={(e) => menuOpen && userBox && !userBox.contains(e.target) && (menuOpen = false)} />

<div class="side">
	<a class="brand" href="/agents" onclick={() => onnavigate?.()}>
		<span class="logo"><Icon name="bot" size={24} /></span>
		<span class="words">
			<strong>{BRAND}</strong>
			<small>Build • Run • Automate</small>
		</span>
	</a>

	<nav aria-label="Agents">
		{#each NAV as item (item.href)}
			<a href={item.href} class:active={isActive(item)} aria-current={isActive(item) ? 'page' : undefined} onclick={() => onnavigate?.()} data-sveltekit-preload-data="hover">
				<Icon name={item.icon} size={20} />
				<span>{item.label}</span>
				{#if item.href === '/agents/tasks' && store.activeRuns.length}
					<em aria-label="{store.activeRuns.length} running">{store.activeRuns.length}</em>
				{/if}
			</a>
		{/each}
		<a class="chat" href="/chat" onclick={() => onnavigate?.()}>
			<Icon name="chat" size={20} />
			<span>Back to chat</span>
		</a>
	</nav>

	<div class="bottom">
		{#if !upgradeHidden}
			<div class="upgrade">
				<button type="button" class="dismiss" onclick={hideUpgrade} aria-label="Dismiss">
					<Icon name="x" size={14} />
				</button>
				<p class="title"><Icon name="crown" size={20} /> Pro Plan</p>
				<p class="copy">Upgrade for more power and premium features.</p>
				<button type="button" class="btn primary block" onclick={() => go('/upgrade')}>Upgrade Now</button>
			</div>
		{/if}

		<div class="user" bind:this={userBox}>
			{#if menuOpen}
				<div class="menu" role="menu" tabindex="-1" onkeydown={onmenukey}>
					<button type="button" role="menuitem" onclick={() => go('/agents/settings')}><Icon name="sliders" size={16} /> Settings</button>
					<button type="button" role="menuitem" onclick={() => go('/chat')}><Icon name="chat" size={16} /> Back to chat</button>
				</div>
			{/if}
			<button type="button" class="who" bind:this={trigger} aria-haspopup="menu" aria-expanded={menuOpen} onclick={toggleMenu}>
				<span class="avatar">{initials(name)}</span>
				<span class="meta">
					<strong>{name}</strong>
					{#if user?.email}<small>{user.email}</small>{/if}
				</span>
				<Icon name="chevron" size={16} />
			</button>
		</div>

		<button type="button" class="logout" onclick={() => onlogout?.()}>
			<Icon name="logout" size={20} />
			<span>Log Out</span>
		</button>
	</div>
</div>

<style>
	.side {
		display: flex;
		flex-direction: column;
		height: 100%;
		box-sizing: border-box;
		padding: 16px 12px 12px;
		gap: 12px;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 2px 6px 8px;
		color: var(--c-text);
		text-decoration: none;
	}
	.logo {
		display: grid;
		place-items: center;
		width: 42px;
		height: 42px;
		border-radius: 13px;
		background: var(--c-accent);
		color: var(--c-on-accent);
	}
	.words {
		display: grid;
		line-height: 1.2;
	}
	.words strong {
		font-size: 1.35rem;
		font-weight: 700;
		letter-spacing: -0.01em;
	}
	.words small {
		color: var(--c-muted);
		font-size: 0.72rem;
	}

	nav {
		display: grid;
		gap: 2px;
		flex: 1;
		align-content: start;
	}
	nav a {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 11px 14px;
		border-radius: 12px;
		color: var(--c-text);
		text-decoration: none;
		font-size: 0.95rem;
	}
	nav a :global(svg) {
		flex: none;
		color: var(--c-muted);
	}
	nav a:hover {
		background: var(--c-hover);
	}
	nav a.active {
		background: var(--c-accent);
		color: var(--c-on-accent);
		font-weight: 600;
	}
	nav a.active :global(svg) {
		color: inherit;
	}
	nav a:focus-visible {
		outline: 2px solid var(--c-accent);
		outline-offset: 2px;
	}
	nav em {
		margin-left: auto;
		min-width: 20px;
		padding: 0 6px;
		border-radius: 999px;
		background: var(--c-accent);
		color: var(--c-on-accent);
		font-size: 0.72rem;
		font-style: normal;
		font-weight: 700;
		text-align: center;
		line-height: 20px;
	}
	nav a.active em {
		background: var(--c-on-accent);
		color: var(--c-accent);
	}
	nav .chat {
		margin-top: 10px;
		border-top: 1px solid var(--c-border);
		border-radius: 0 0 12px 12px;
		padding-top: 14px;
	}

	.bottom {
		display: grid;
		gap: 10px;
	}
	.upgrade {
		position: relative;
		padding: 14px;
		border: 1px solid color-mix(in srgb, var(--c-accent) 35%, var(--c-border));
		border-radius: 14px;
		background: color-mix(in srgb, var(--c-accent) 7%, var(--c-surface));
	}
	.upgrade .title {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0 0 6px;
		font-weight: 650;
		color: var(--c-accent);
	}
	.upgrade .copy {
		margin: 0 0 12px;
		color: var(--c-muted);
		font-size: 0.85rem;
	}
	.dismiss {
		position: absolute;
		top: 8px;
		right: 8px;
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border: 0;
		border-radius: 6px;
		background: none;
		color: var(--c-muted);
		cursor: pointer;
	}
	.dismiss:hover {
		background: var(--c-hover);
	}
	.block {
		width: 100%;
	}

	.user {
		position: relative;
		padding-top: 10px;
		border-top: 1px solid var(--c-border);
	}
	.who {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		padding: 8px;
		border: 0;
		border-radius: 12px;
		background: none;
		color: var(--c-text);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.who:hover,
	.who[aria-expanded='true'] {
		background: var(--c-hover);
	}
	.who:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	.avatar {
		flex: none;
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border-radius: 50%;
		background: var(--c-accent);
		color: var(--c-on-accent);
		font-size: 0.85rem;
		font-weight: 700;
	}
	.meta {
		flex: 1;
		min-width: 0;
		display: grid;
		line-height: 1.25;
	}
	.meta strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.92rem;
	}
	.meta small {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--c-muted);
		font-size: 0.75rem;
	}
	.who :global(svg) {
		color: var(--c-muted);
	}
	.menu {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(100% - 2px);
		z-index: 10;
		padding: 5px;
		border: 1px solid var(--c-border);
		border-radius: 12px;
		background: var(--c-surface);
		box-shadow: 0 8px 28px rgb(0 0 0 / 0.16);
	}
	.menu button {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		padding: 9px 10px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--c-text);
		font: inherit;
		font-size: 0.9rem;
		text-align: left;
		cursor: pointer;
	}
	.menu button:hover,
	.menu button:focus-visible {
		background: var(--c-hover);
		outline: none;
	}

	.logout {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 10px 14px;
		border: 0;
		border-radius: 12px;
		background: none;
		color: var(--c-text);
		font: inherit;
		font-size: 0.95rem;
		cursor: pointer;
	}
	.logout :global(svg) {
		color: var(--c-muted);
	}
	.logout:hover {
		background: var(--c-hover);
		color: var(--c-danger);
	}
	.logout:hover :global(svg) {
		color: var(--c-danger);
	}
	.logout:focus-visible {
		outline: 2px solid var(--c-accent);
	}
</style>
