<!-- <script>
	import { onMount, tick } from 'svelte';
	// import { AIChatStore } from './ai-chat.svelte';

	let { onsend, onstop, streaming = false, placeholder = 'Message the assistant…' } = $props();

	let value = $state('');
	/**
	 * @type {any}
	 */
	let files = $state([])
	/**
     * @type {HTMLTextAreaElement}
     */
	let field;
	
	/**
	 * @type {HTMLInputElement}
	 */
	let file_field;

	const canSend = $derived(files.length > 0 || value.trim().length > 0 && !streaming);

	function resize() {
		field.style.height = 'auto';
		field.style.height = `${Math.min(field.scrollHeight, 200)}px`;
	}

	function submit() {
		if (!canSend) return;
		onsend(value.trim(), files);
		value = '';
		tick().then(resize);
	}

	/**
     * @param {{ key: string; shiftKey: any; isComposing: any; preventDefault: () => void; }} event
     */
	function onkeydown(event) {
		// Enter sends, Shift+Enter adds a newline. Ignore Enter while an IME is composing.
		if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
			event.preventDefault();
			submit();
		}
	}

	onMount(() => {
		
		// let loadMsg = new AIChatStore()
		// loadMsg.loadDBMessages()
		// console.log("COMPOSER")

		if (window.matchMedia('(hover: hover)').matches) field.focus();
	});

	const MAX_FILE_SIZE = 20 * 1024 * 1024
	const ACCEPTED_FILE_FORMATS = ['']

	function get_file_size(byte){
		if(byte < 1024) return `${byte}B`
		if (byte < 1048576) return `${(byte / 1024).toFixed(1)}KB`;
    	return `${(byte / 1048576).toFixed(1)}MB`;
	}
</script>

<form
	class="composer"
	onsubmit={(event) => {
		event.preventDefault();
		submit();
	}}
>
	<label for="file-input"><h1>+</h1></label>
	<input 
		bind:this={file_field}
		bind:files={files}
		type="file"  
		accept="*"
		multiple
		id="file-input" 
		oninput={resize}
		style="display: none;"
	>

	<textarea
		bind:this={field}
		bind:value
		rows="1"
		{placeholder}
		aria-label="Message"
		{onkeydown}
		oninput={resize}
	></textarea>

	{#if streaming}
		<button type="button" class="act" onclick={onstop} aria-label="Stop generating">
			<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
				<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" />
			</svg>
		</button>
	{:else}
		<button type="submit" class="act" disabled={!canSend} aria-label="Send message">
			<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
				<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</button>
	{/if}
</form>

<style>
	.composer {
		display: flex;
		align-items: flex-end;
		gap: 8px;
		padding: 10px 10px 10px 18px;
		border: 1px solid var(--c-border);
		border-radius: 24px;
		background: var(--c-surface);
		box-shadow: 0 2px 12px rgb(0 0 0 / 0.06);
		transition: border-color 0.15s;
	}
	.composer:focus-within {
		border-color: color-mix(in srgb, var(--c-accent) 60%, var(--c-border));
	}
	textarea {
		flex: 1;
		min-width: 0;
		padding: 8px 0;
		border: 0;
		outline: none;
		resize: none;
		background: none;
		color: var(--c-text);
		font: inherit;
		line-height: 1.5;
		max-height: 200px;
	}
	textarea::placeholder {
		color: var(--c-muted);
	}
	.act {
		flex: none;
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border: 0;
		border-radius: 50%;
		background: var(--c-accent);
		color: var(--c-on-accent);
		cursor: pointer;
		transition:
			opacity 0.15s,
			transform 0.15s;
	}
	.act:hover:not(:disabled) {
		transform: scale(1.06);
	}
	.act:focus-visible {
		outline: 2px solid var(--c-accent);
		outline-offset: 2px;
	}
	.act:disabled {
		opacity: 0.35;
		cursor: default;
	}
</style> -->


<script>
	import { onMount, tick } from 'svelte';
	import { MAX_FILE_SIZE, MAX_FILES, checkFiles, formatSize } from './file-utils.js';

	let { onsend, onstop, streaming = false, placeholder = 'Message the assistant…' } = $props();

	let value = $state('');
	/** @type {{ id: string, file: File, preview: string | null }[]} */
	let files = $state([]);
	let notice = $state('');
	let dragging = $state(false);

	/** @type {HTMLTextAreaElement} */
	let field;
	/** @type {HTMLInputElement} */
	let picker;

	let dragDepth = 0;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let noticeTimer;

	// Sending is blocked while a reply is streaming, with or without files.
	const canSend = $derived(!streaming && (value.trim().length > 0 || files.length > 0));

	function resize() {
		field.style.height = 'auto';
		field.style.height = `${Math.min(field.scrollHeight, 200)}px`;
	}

	function showNotice(text) {
		notice = text;
		clearTimeout(noticeTimer);
		noticeTimer = setTimeout(() => (notice = ''), 6000);
	}

	/** @param {FileList | File[] | null | undefined} list */
	function addFiles(list) {
		const incoming = Array.from(list ?? []);
		if (!incoming.length) return;

		const { accepted, problems } = checkFiles(
			incoming,
			files.map((f) => f.file)
		);

		if (accepted.length) {
			files = [
				...files,
				...accepted.map((file) => ({
					id: crypto.randomUUID(),
					file,
					preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
				}))
			];
		}
		if (problems.length) showNotice(problems.join(' '));
		else notice = '';
	}

	function removeFile(id) {
		const item = files.find((f) => f.id === id);
		if (item?.preview) URL.revokeObjectURL(item.preview);
		files = files.filter((f) => f.id !== id);
		notice = '';
	}

	function clearFiles() {
		for (const item of files) if (item.preview) URL.revokeObjectURL(item.preview);
		files = [];
	}

	function onpick(event) {
		const input = event.currentTarget;
		addFiles(input.files);
		input.value = ''; // so choosing the same file again still fires `change`
	}

	function submit() {
		if (!canSend) return;
		const attachments = files.map((f) => f.file);
		onsend(value.trim(), attachments);
		value = '';
		clearFiles();
		notice = '';
		tick().then(resize);
	}

	function onkeydown(event) {
		// Enter sends, Shift+Enter adds a newline. Ignore Enter while an IME is composing.
		if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
			event.preventDefault();
			submit();
		}
	}

	// Pasting a screenshot or a copied file attaches it; pasting text works as usual.
	function onpaste(event) {
		const pasted = event.clipboardData?.files;
		if (pasted?.length) {
			event.preventDefault();
			addFiles(pasted);
		}
	}

	const hasFiles = (event) => event.dataTransfer?.types?.includes('Files');

	function ondragenter(event) {
		if (!hasFiles(event)) return;
		dragDepth++;
		dragging = true;
	}
	function ondragover(event) {
		if (hasFiles(event)) event.preventDefault(); // required, or the browser refuses the drop
	}
	function ondragleave(event) {
		if (!hasFiles(event)) return;
		dragDepth = Math.max(0, dragDepth - 1);
		if (!dragDepth) dragging = false;
	}
	function ondrop(event) {
		if (!hasFiles(event)) return;
		event.preventDefault();
		dragDepth = 0;
		dragging = false;
		addFiles(event.dataTransfer.files);
	}

	onMount(() => {
		if (window.matchMedia('(hover: hover)').matches) field.focus();
		return () => {
			clearTimeout(noticeTimer);
			for (const item of files) if (item.preview) URL.revokeObjectURL(item.preview);
		};
	});
</script>

<form
	class="composer"
	class:dragging
	{ondragenter}
	{ondragover}
	{ondragleave}
	{ondrop}
	onsubmit={(event) => {
		event.preventDefault();
		submit();
	}}
>
	{#if notice}
		<p class="notice" role="alert">{notice}</p>
	{/if}

	{#if files.length}
		<ul class="files" aria-label="Attached files">
			{#each files as item (item.id)}
				<li class="file">
					{#if item.preview}
						<img src={item.preview} alt="" />
					{:else}
						<span class="ficon" aria-hidden="true">
							<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
								<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" />
							</svg>
						</span>
					{/if}
					<span class="meta">
						<span class="fname" title={item.file.name}>{item.file.name}</span>
						<span class="fsize">{formatSize(item.file.size)}</span>
					</span>
					<button type="button" class="rm" onclick={() => removeFile(item.id)} aria-label="Remove {item.file.name}">
						<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
							<path d="M6 6l12 12M18 6 6 18" />
						</svg>
					</button>
				</li>
			{/each}
		</ul>
	{/if}

	<div class="row">
		<input bind:this={picker} type="file" multiple hidden tabindex="-1" onchange={onpick} />
		<button
			type="button"
			class="attach"
			onclick={() => picker.click()}
			disabled={files.length >= MAX_FILES}
			aria-label="Attach files (up to {MAX_FILE_SIZE / (1024 * 1024)} MB each)"
			title="Attach files (up to {MAX_FILE_SIZE / (1024 * 1024)} MB each)"
		>
			<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path d="m20 11.5-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4L15 6.8" />
			</svg>
		</button>

		<textarea
			bind:this={field}
			bind:value
			rows="1"
			{placeholder}
			aria-label="Message"
			{onkeydown}
			{onpaste}
			oninput={resize}
		></textarea>

		{#if streaming}
			<button type="button" class="act" onclick={onstop} aria-label="Stop generating">
				<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
					<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" />
				</svg>
			</button>
		{:else}
			<button type="submit" class="act" disabled={!canSend} aria-label="Send message">
				<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
					<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>
		{/if}
	</div>

	{#if dragging}
		<div class="drop" aria-hidden="true">Drop files to attach</div>
	{/if}
</form>

<style>
	.composer {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 10px 10px 10px 12px;
		border: 1px solid var(--c-border);
		border-radius: 24px;
		background: var(--c-surface);
		box-shadow: 0 2px 12px rgb(0 0 0 / 0.06);
		transition: border-color 0.15s;
	}
	.composer:focus-within {
		border-color: color-mix(in srgb, var(--c-accent) 60%, var(--c-border));
	}
	.row {
		display: flex;
		align-items: flex-end;
		gap: 6px;
	}
	textarea {
		flex: 1;
		min-width: 0;
		padding: 8px 0;
		border: 0;
		outline: none;
		resize: none;
		background: none;
		color: var(--c-text);
		font: inherit;
		line-height: 1.5;
		max-height: 200px;
	}
	textarea::placeholder {
		color: var(--c-muted);
	}

	.attach {
		flex: none;
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--c-muted);
		cursor: pointer;
	}
	.attach:hover:not(:disabled) {
		background: var(--c-surface-2);
		color: var(--c-text);
	}
	.attach:focus-visible {
		outline: 2px solid var(--c-accent);
	}
	.attach:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.act {
		flex: none;
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border: 0;
		border-radius: 50%;
		background: var(--c-accent);
		color: var(--c-on-accent);
		cursor: pointer;
		transition:
			opacity 0.15s,
			transform 0.15s;
	}
	.act:hover:not(:disabled) {
		transform: scale(1.06);
	}
	.act:focus-visible {
		outline: 2px solid var(--c-accent);
		outline-offset: 2px;
	}
	.act:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.notice {
		margin: 0 4px;
		padding: 6px 10px;
		border-radius: 10px;
		background: color-mix(in srgb, var(--c-danger) 10%, transparent);
		color: var(--c-danger);
		font-size: 0.85rem;
	}

	.files {
		display: flex;
		gap: 8px;
		margin: 0;
		padding: 2px 0 4px;
		list-style: none;
		overflow-x: auto;
		overscroll-behavior-x: contain;
	}
	.file {
		flex: none;
		display: flex;
		align-items: center;
		gap: 8px;
		max-width: 230px;
		padding: 6px 6px 6px 6px;
		border: 1px solid var(--c-border);
		border-radius: 12px;
		background: var(--c-bg);
	}
	.file img,
	.ficon {
		flex: none;
		width: 36px;
		height: 36px;
		border-radius: 8px;
	}
	.file img {
		object-fit: cover;
	}
	.ficon {
		display: grid;
		place-items: center;
		background: var(--c-surface-2);
		color: var(--c-muted);
	}
	.meta {
		display: grid;
		min-width: 0;
		line-height: 1.25;
	}
	.fname {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.85rem;
		font-weight: 500;
	}
	.fsize {
		font-size: 0.75rem;
		color: var(--c-muted);
	}
	.rm {
		flex: none;
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--c-muted);
		cursor: pointer;
	}
	.rm:hover {
		background: var(--c-surface-2);
		color: var(--c-text);
	}
	.rm:focus-visible {
		outline: 2px solid var(--c-accent);
	}

	.drop {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		border: 2px dashed var(--c-accent);
		border-radius: 24px;
		background: color-mix(in srgb, var(--c-surface) 88%, var(--c-accent));
		color: var(--c-accent);
		font-weight: 600;
		pointer-events: none;
	}
</style>
