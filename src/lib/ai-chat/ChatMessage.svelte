<!-- <script>
	import Markdown from './Markdown.svelte';

	/**
	 * message: { id, role, content }
	 * generating: true while THIS message is the one being streamed
	 * canRegenerate: show the regenerate action (last assistant message only)
	 */
	let { message, generating = false, canRegenerate = false, onregenerate } = $props();

	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(message.content);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			/* clipboard unavailable */
		}
	}

	async function delMessage(msg_id){
		if(!confirm("Delete this message?")) return

		try{
			const res = await fetch(`http://127.0.0.1:8000/api/chat/message/${msg_id}/delete/`, {
				method: 'DELETE',
				credentials: 'include'
			})

			let result = await res.json()

			if(!res.ok){
				console.error(result.message)
				return
			}

			alert(`${result.message}`)
			window.location.reload()
		}
		catch(err){
			throw new Error(`Error while deleting, ${err}`)
		}
	}
</script> -->

<!-- <close>
{#if message.role === 'user'}
	<div class="msg user">
		<div class="bubble">{message.content}</div>
		
	</div>
{:else}
	<div class="msg assistant">
		{#if generating && !message.content}
			<div class="thinking" role="status" aria-label="Assistant is thinking"><i></i><i></i><i></i></div>
		{:else}
			<div class="answer" class:streaming={generating}>
				<Markdown content={message.content} />
			</div>
		{/if}

		{#if !generating && message.content}
			<div class="actions">
				<button type="button" onclick={copy} aria-label="Copy response">{copied ? 'Copied' : 'Copy'}</button>
				{#if canRegenerate}
					<button type="button" onclick={onregenerate} aria-label="Regenerate response">Retry</button>
				{/if}
				<button type="button" onclick={()=> delMessage(message.id)} aria-label="Delete response">Delete</button>
			</div>
		{/if}
	</div>
{/if}
</close> -->

<!-- <style>
	.msg {
		animation: in 0.2s ease-out;
	}
	.user {
		display: flex;
		justify-content: flex-end;
	}
	.bubble {
		max-width: min(85%, 560px);
		padding: 10px 16px;
		border-radius: 20px;
		border-bottom-right-radius: 6px;
		background: var(--c-user);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.assistant {
		min-width: 0;
	}
	/* Blinking caret at the end of the text while streaming */
	.answer.streaming :global(.md > :last-child)::after {
		content: '';
		display: inline-block;
		width: 8px;
		height: 1.05em;
		margin-left: 3px;
		vertical-align: text-bottom;
		border-radius: 2px;
		background: var(--c-accent);
		animation: blink 1s steps(2) infinite;
	}
	.thinking {
		display: flex;
		gap: 5px;
		padding: 10px 0;
	}
	.thinking i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--c-muted);
		animation: bounce 1.2s infinite ease-in-out;
	}
	.thinking i:nth-child(2) {
		animation-delay: 0.15s;
	}
	.thinking i:nth-child(3) {
		animation-delay: 0.3s;
	}
	.actions {
		display: flex;
		gap: 4px;
		margin-top: 6px;
		margin-left: -8px;
	}
	.actions button {
		padding: 4px 10px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--c-muted);
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
	}
	.actions button:hover {
		background: var(--c-surface-2);
		color: var(--c-text);
	}
	.actions button:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
	@keyframes bounce {
		0%,
		60%,
		100% {
			transform: translateY(0);
			opacity: 0.5;
		}
		30% {
			transform: translateY(-4px);
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.msg,
		.thinking i,
		.answer.streaming :global(.md > :last-child)::after {
			animation: none;
		}
	}
</style> -->


<script>
	import Markdown from './Markdown.svelte';
	import ProgressSteps from './ProgressSteps.svelte';
	import { formatSize, normalizeAttachments } from './file-utils.js';

	/**
	 * message: { id, role, content }
	 * generating: true while THIS message is the one being streamed
	 * canRegenerate: show the regenerate action (last assistant message only)
	 */
	let { message, generating = false, canRegenerate = false, onregenerate, ondelete } = $props();

	let copied = $state(false);

	// Files that came with a user message (File objects just sent, or objects from the API)
	const attachments = $derived(message.role === 'user' ? normalizeAttachments(message.attachments) : []);

	// AI uploaded files 
	const ai_attachments = $derived(message.role === 'assistant' ? normalizeAttachments(message.attachments): [])

	async function copy() {
		try {
			await navigator.clipboard.writeText(message.content);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			/* clipboard unavailable */
		}
	}

	async function download_file(message_id){
		const req = await fetch(`http://127.0.0.1:8000/api/chat/download/${message_id}/`, {
			method: 'GET',
			credentials: 'include'
		})

		if(!req.ok){
			throw new Error("An error occured. Please try again.")
		}

		//download file
		// const blob = await req.data
		// const filename = req.headers.get("content-disposition")
        //     ?.split("filename=")[1]
        //     ?.replace(/"/g, "") || "file";
		// // console.log('[DATA]', data, '[RES]', req, req.headers)

		// const url = URL.createObjectURL(blob);

		// const link = document.createElement("a");

		// link.href = url;

		// link.download = filename;

		// document.body.appendChild(link);

		// link.click();

		// link.remove();

		// URL.revokeObjectURL(url);
		
	}

</script>

{#snippet fileChip(a)}
	<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" />
	</svg>
	<span class="cmeta">
		<span class="cname" title={a.name}>{a.name}</span>
		{#if a.size !== null}<span class="csize">{formatSize(a.size)}</span>{/if}
	</span>
{/snippet}

{#if message.role === 'user'}
	<div class="msg user">
		<div class="stack">
			{#if attachments.length}
				<ul class="attached" aria-label="Attached files">
					{#each attachments as a, i (i)}
						<li>
							{#if a.url}
								<a class="chip" href={a.url} target="_blank" rel="noopener noreferrer" download={a.name}>
									{@render fileChip(a)}
								</a>
							{:else}
								<span class="chip">{@render fileChip(a)}</span>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
			{#if message.content}
				<div class="bubble">{message.content}</div>
			{/if}
		</div>
		<!-- <div class="actions">
			<button type="button" aria-label="Delete response">Delete</button>
		</div> -->
	</div>
{:else}
	<div class="msg assistant">
		{#if message.steps?.length}
			<ProgressSteps steps={message.steps} {generating} stopped={message.stopped} />
		{/if}
		{#if generating && !message.content && !message.steps?.length}
			<div class="thinking" role="status" aria-label="Assistant is thinking"><i></i><i></i><i></i></div>
		{:else if message.content || ai_attachments.length}
			<div class="answer" class:streaming={generating}>
				<Markdown content={message.content} />
				{#if ai_attachments.length}
				<ul class="ai-attached" aria-label="Attached files">
					{#each ai_attachments as a, i (i)}
						<li>
							{#if a.url}
								<a 
								class="chip"
								href={a.url}
								target="_blank"
								rel="noopener noreferrer"
								download={a.name}
								onclick={async(event) =>{
									event.preventDefault()
									await download_file(message.id)
								}}
								>
									{@render fileChip(a)}
								</a>
							{:else}
								<span class="chip">{@render fileChip(a)}</span>
							{/if}
						</li>
					{/each}
				</ul>
				{/if}
			</div>
		{/if}
		{#if message.stopped && !generating}
			<p class="stopped">Response stopped.</p>
		{/if}


		{#if !generating && message.content}
			<div class="actions">
				<button type="button" onclick={copy} aria-label="Copy response">{copied ? 'Copied' : 'Copy'}</button>
				{#if canRegenerate}
					<button type="button" onclick={onregenerate} aria-label="Regenerate response">Retry</button>
				{/if}
				<button type="button" onclick={ondelete} aria-label="Delete response">Delete</button>
			</div>
		{/if}
	</div>
{/if}

<style>
	.msg {
		animation: in 0.2s ease-out;
	}
	.user {
		display: flex;
		justify-content: flex-end;
	}
	.stack {
		display: grid;
		justify-items: end;
		gap: 6px;
		max-width: min(85%, 560px);
		min-width: 0;
	}
	.attached {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.ai-attached {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-start;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.chip {
		display: flex;
		align-items: center;
		gap: 8px;
		max-width: 240px;
		padding: 7px 12px 7px 10px;
		border: 1px solid var(--c-border);
		border-radius: 12px;
		background: var(--c-surface);
		color: var(--c-text);
		text-decoration: none;
	}
	a.chip:hover {
		background: var(--c-surface-2);
	}
	.chip svg {
		flex: none;
		color: var(--c-muted);
	}
	.cmeta {
		display: grid;
		min-width: 0;
		line-height: 1.25;
	}
	.cname {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.85rem;
		font-weight: 500;
	}
	.csize {
		font-size: 0.75rem;
		color: var(--c-muted);
	}
	.bubble {
		max-width: 100%;
		padding: 10px 16px;
		border-radius: 20px;
		border-bottom-right-radius: 6px;
		background: var(--c-user);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.assistant {
		min-width: 0;
	}
	/* Blinking caret at the end of the text while streaming */
	.answer.streaming :global(.md > :last-child)::after {
		content: '';
		display: inline-block;
		width: 8px;
		height: 1.05em;
		margin-left: 3px;
		vertical-align: text-bottom;
		border-radius: 2px;
		background: var(--c-accent);
		animation: blink 1s steps(2) infinite;
	}
	.thinking {
		display: flex;
		gap: 5px;
		padding: 10px 0;
	}
	.thinking i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--c-muted);
		animation: bounce 1.2s infinite ease-in-out;
	}
	.thinking i:nth-child(2) {
		animation-delay: 0.15s;
	}
	.thinking i:nth-child(3) {
		animation-delay: 0.3s;
	}
	.stopped {
		margin: 4px 0 0;
		color: var(--c-muted);
		font-size: 0.82rem;
		font-style: italic;
	}
	.actions {
		display: flex;
		gap: 4px;
		margin-top: 6px;
		margin-left: -8px;
	}
	.actions button {
		padding: 4px 10px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--c-muted);
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
	}
	.actions button:hover {
		background: var(--c-surface-2);
		color: var(--c-text);
	}
	.actions button:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
	@keyframes bounce {
		0%,
		60%,
		100% {
			transform: translateY(0);
			opacity: 0.5;
		}
		30% {
			transform: translateY(-4px);
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.msg,
		.thinking i,
		.answer.streaming :global(.md > :last-child)::after {
			animation: none;
		}
	}
</style>
