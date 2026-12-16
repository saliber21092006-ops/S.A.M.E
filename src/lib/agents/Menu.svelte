<script>
	import { tick } from 'svelte';
	import Icon from './Icon.svelte';

	/** items: [{ label, icon?, danger?, onclick }] */
	let { items = [], label = 'More actions' } = $props();

	let open = $state(false);
	/** @type {HTMLDivElement | undefined} */
	let root = $state();
	/** @type {HTMLDivElement | undefined} */
	let menu = $state();

	async function toggle() {
		open = !open;
		if (open) {
			await tick();
			menu?.querySelector('button')?.focus();
		}
	}

	function choose(item) {
		open = false;
		item.onclick?.();
	}

	function onkeydown(event) {
		const buttons = [...(menu?.querySelectorAll('button') ?? [])];
		const i = buttons.indexOf(document.activeElement);
		if (event.key === 'Escape') {
			event.stopPropagation();
			open = false;
			root?.querySelector('.trigger')?.focus();
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			buttons[(i + 1) % buttons.length]?.focus();
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			buttons[(i - 1 + buttons.length) % buttons.length]?.focus();
		} else if (event.key === 'Tab') {
			open = false;
		}
	}
</script>

<svelte:window onpointerdown={(e) => open && root && !root.contains(e.target) && (open = false)} />

<div class="menu-root" bind:this={root}>
	<button type="button" class="trigger" aria-label={label} aria-haspopup="menu" aria-expanded={open} onclick={toggle}>
		<Icon name="more" size={18} stroke={2.4} />
	</button>
	{#if open}
		<div class="menu" role="menu" tabindex="-1" bind:this={menu} {onkeydown}>
			{#each items as item (item.label)}
				<button type="button" role="menuitem" class:danger={item.danger} onclick={() => choose(item)}>
					{#if item.icon}<Icon name={item.icon} size={16} />{/if}
					<span>{item.label}</span>
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.menu-root {
		position: relative;
		flex: none;
	}
	.trigger {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--c-muted);
		cursor: pointer;
	}
	.trigger:hover,
	.trigger[aria-expanded='true'] {
		background: var(--c-hover);
		color: var(--c-text);
	}
	.trigger:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	.menu {
		position: absolute;
		top: calc(100% + 4px);
		right: 0;
		z-index: 30;
		min-width: 170px;
		padding: 5px;
		border: 1px solid var(--c-border);
		border-radius: 12px;
		background: var(--c-surface);
		box-shadow: 0 8px 28px rgb(0 0 0 / 0.16);
	}
	.menu button {
		display: flex;
		align-items: center;
		gap: 9px;
		width: 100%;
		padding: 8px 10px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--c-text);
		font: inherit;
		font-size: 0.88rem;
		text-align: left;
		cursor: pointer;
	}
	.menu button:hover,
	.menu button:focus-visible {
		background: var(--c-hover);
		outline: none;
	}
	.menu .danger {
		color: var(--c-danger);
	}
</style>
