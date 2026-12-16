<script>
	/** confirm: { message, confirmLabel?, onconfirm } */
	let { confirm, onclose } = $props();

	function accept() {
		confirm.onconfirm();
		onclose?.();
	}
</script>

<p class="msg">{confirm.message}</p>
<div class="actions">
	<button type="button" class="btn" onclick={() => onclose?.()}>Cancel</button>
	<button type="button" class="btn danger solid" onclick={accept}>{confirm.confirmLabel ?? 'Confirm'}</button>
</div>

<style>
	.msg {
		margin: 0 0 16px;
		color: var(--c-muted);
	}
</style>
