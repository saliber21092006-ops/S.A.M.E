<script>
	/** status: running | idle | stopped | completed | failed | cancelled */
	let { status = 'idle' } = $props();

	const LABEL = { running: 'Running', idle: 'Idle', stopped: 'Stopped', completed: 'Completed', failed: 'Failed', cancelled: 'Cancelled' };
</script>

<span class="badge {status}">
	{#if status === 'running'}<i aria-hidden="true"></i>{/if}
	{LABEL[status] ?? status}
</span>

<style>
	.badge {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 3px 10px;
		border-radius: 999px;
		border: 1px solid transparent;
		font-size: 0.75rem;
		font-weight: 600;
		line-height: 1.4;
		white-space: nowrap;
	}
	i {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: currentColor;
		animation: pulse 1.4s ease-in-out infinite;
	}
	.running,
	.completed {
		color: var(--c-ok);
		background: color-mix(in srgb, var(--c-ok) 12%, transparent);
		border-color: color-mix(in srgb, var(--c-ok) 35%, transparent);
	}
	.idle {
		color: var(--c-accent);
		background: color-mix(in srgb, var(--c-accent) 12%, transparent);
	}
	.stopped,
	.cancelled {
		color: var(--c-muted);
		background: var(--c-surface-2);
	}
	.failed {
		color: var(--c-danger);
		background: color-mix(in srgb, var(--c-danger) 12%, transparent);
	}
	@keyframes pulse {
		50% {
			opacity: 0.35;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		i {
			animation: none;
		}
	}
</style>
