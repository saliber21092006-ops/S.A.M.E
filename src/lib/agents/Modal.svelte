<script>
	import Icon from './Icon.svelte';

	/** A native <dialog>: focus is trapped and Escape closes it. Content is only rendered while open. */
	let { open = false, title = '', onclose, width = 460, children } = $props();

	/** @type {HTMLDialogElement | undefined} */
	let el = $state();

	$effect(() => {
		if (!el) return;
		if (open && !el.open) el.showModal();
		else if (!open && el.open) el.close();
	});

	function backdrop(event) {
		if (event.target === el) onclose?.();
	}
</script>

<dialog bind:this={el} class="modal" style="--w:{width}px" onclose={() => open && onclose?.()} onclick={backdrop} aria-labelledby="modal-title">
	{#if open}
		<div class="box">
			<header>
				<h2 id="modal-title">{title}</h2>
				<button type="button" class="x" onclick={() => onclose?.()} aria-label="Close">
					<Icon name="x" size={18} />
				</button>
			</header>
			{@render children?.()}
		</div>
	{/if}
</dialog>

<style>
	.modal {
		width: min(var(--w), calc(100vw - 24px));
		max-height: calc(100dvh - 32px);
		padding: 0;
		border: 1px solid var(--c-border);
		border-radius: 18px;
		background: var(--c-surface);
		color: var(--c-text);
		box-shadow: 0 20px 60px rgb(0 0 0 / 0.3);
	}
	.modal::backdrop {
		background: rgb(0 0 0 / 0.45);
	}
	.modal[open] {
		animation: pop 0.14s ease-out;
	}
	.box {
		padding: 18px 20px 20px;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 14px;
	}
	h2 {
		margin: 0;
		font-size: 1.1rem;
		font-weight: 650;
	}
	.x {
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
	.x:hover {
		background: var(--c-hover);
		color: var(--c-text);
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(8px) scale(0.98);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.modal[open] {
			animation: none;
		}
	}
</style>
