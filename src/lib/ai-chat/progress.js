// Turns raw agent progress events into a short, readable list of steps.
// A step: { id, label, state: 'active' | 'done' | 'error', progress?: 0-100, detail?: string }
// Pure functions (no Svelte) so they are easy to test.

const SKIP = new Set(['task_started', 'task_completed', 'task_running', 'task_cancellation_requested']);

const prettyTool = (name = '') => String(name).replace(/_/g, ' ');

function finishActive(steps, state = 'done') {
	for (const s of steps) if (s.state === 'active') s.state = state;
}

function lastActiveTool(steps, tool) {
	for (let i = steps.length - 1; i >= 0; i--) {
		if (steps[i].tool === tool && steps[i].state === 'active') return steps[i];
	}
	return null;
}

/** Mutates `steps` (a plain array or a Svelte $state array) for one event. */
export function applyProgress(steps, ev) {
	if (!ev || !ev.type || SKIP.has(ev.type)) return;
	const data = ev.data || {};

	switch (ev.type) {
		case 'status': {
			// "Planning...", "Retrieving memories...", "Generating final response..."
			if (steps.length && steps[steps.length - 1].state === 'active' && steps[steps.length - 1].label === ev.message) return;
			finishActive(steps);
			steps.push({ id: ev.event_id || crypto.randomUUID(), label: ev.message, state: 'active' });
			return;
		}
		case 'plan': {
			if (data.action === 'tool') {
				finishActive(steps);
				steps.push({
					id: ev.event_id || crypto.randomUUID(),
					label: `Decided to use ${prettyTool(data.tool)}`,
					detail: data.reason || '',
					state: 'done'
				});
			}
			return;
		}
		case 'tool_start': {
			finishActive(steps);
			steps.push({
				id: ev.event_id || crypto.randomUUID(),
				tool: data.tool,
				label: `Running ${prettyTool(data.tool)}`,
				state: 'active'
			});
			return;
		}
		case 'tool_progress': {
			const s = lastActiveTool(steps, data.tool);
			if (s) {
				if (typeof data.progress === 'number') s.progress = Math.max(0, Math.min(100, data.progress));
				if (ev.message) s.detail = ev.message;
			}
			return;
		}
		case 'tool_complete': {
			const s = lastActiveTool(steps, data.tool);
			if (s) {
				s.state = 'done';
				s.progress = undefined;
			}
			return;
		}
		case 'tool_error': {
			const s = lastActiveTool(steps, data.tool);
			if (s) {
				s.state = 'error';
				s.detail = ev.message || data.error || '';
			}
			return;
		}
		case 'file_created': {
			steps.push({ id: ev.event_id || crypto.randomUUID(), label: ev.message, state: 'done' });
			return;
		}
		case 'error': {
			finishActive(steps, 'error');
			return;
		}
		default:
			return;
	}
}

/** Call when the stream ends: nothing may stay "active" forever. */
export function finalizeSteps(steps, outcome = 'done') {
	finishActive(steps, outcome === 'error' ? 'error' : 'done');
}
