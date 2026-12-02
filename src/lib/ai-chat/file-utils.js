/** Shared by Composer (attaching) and ChatMessage (showing what was sent). */

export const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB per file
export const MAX_FILES = 5; // per message

/** 1536 -> "1.5 KB" */
export function formatSize(bytes) {
	if (!Number.isFinite(bytes) || bytes < 0) return '';
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Checks a batch of newly chosen files against the current selection.
 * Returns the files that can be added and a list of human-readable problems.
 *
 * @param {File[]} incoming
 * @param {File[]} existing
 * @returns {{ accepted: File[], problems: string[] }}
 */
export function checkFiles(incoming, existing = []) {
	const accepted = [];
	const problems = [];
	const same = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

	for (const file of incoming) {
		if (!file.size) {
			problems.push(`“${file.name}” is empty.`);
			continue;
		}
		if (file.size > MAX_FILE_SIZE) {
			problems.push(
				`“${file.name}” is ${formatSize(file.size)}. The limit is ${MAX_FILE_SIZE / (1024 * 1024)} MB per file.`
			);
			continue;
		}
		if ([...existing, ...accepted].some((f) => same(f, file))) continue; // already attached
		if (existing.length + accepted.length >= MAX_FILES) {
			problems.push(`You can attach up to ${MAX_FILES} files per message.`);
			break;
		}
		accepted.push(file);
	}
	return { accepted, problems };
}

/**
 * Turns whatever a message carries as `attachments` into { name, size, url } rows.
 * Works for File objects (just sent) and for objects from the API
 * ({ name | file_name | filename, size, url | file }).
 *
 * @param {any} list
 * @returns {{ name: string, size: number | null, url: string | null }[]}
 */
export function normalizeAttachments(list) {
	const items = Array.isArray(list) ? list : list ? Array.from(list) : [];
	return items.map((a) => {
		const url = typeof a?.url === 'string' ? a.url : typeof a?.file === 'string' ? a.file : null;
		let name = a?.name ?? a?.original_name ?? a?.filename;
		if (!name) {
			name = String(url ?? 'file').split('?')[0].split('/').pop() || 'file';
			try {
				name = decodeURIComponent(name);
			} catch {
				/* keep it as it is */
			}
		}
		return { name: String(name), size: typeof a?.size === 'number' ? a.size : null, url };
	});
}
