// /**
//  * Agent platform state.
//  *
//  * DEMO MODE: there are no agent endpoints on the backend yet, so everything here lives in the
//  * browser (seed data + localStorage) and runs are simulated with a timer. When your Django API
//  * exists, replace the bodies of the action methods below with apiFetcher() calls and fill the
//  * arrays from GET endpoints. The pages only talk to this class, so they don't need to change.
//  *
//  * Never put real API keys in here: keys must be sent to the backend and stored there.
//  */

// // import { browser } from '$app/environment';
// import { apiFetcher } from '#lib/api.js';
// import { browser } from '$app/env';
// import { AGENT_ICONS, calculate, dayKey, pctChange, seededRandom } from './format.js';

// const KEY = 'same:agents:v1';
// const DAY = 86_400_000;
// const MAX_LOGS = 300;
// const MAX_RUNS = 200;

// const uid = () => crypto.randomUUID();
// const snap = (value) => $state.snapshot(value);
// const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);

// function isHttpUrl(value) {
// 	try {
// 		const url = new URL(String(value).trim());
// 		return url.protocol === 'https:' || url.protocol === 'http:';
// 	} catch {
// 		return false;
// 	}
// }

// function seedHistory(now) {
// 	const rand = seededRandom(7);
// 	const out = [];
// 	for (let i = 29; i >= 0; i--) {
// 		const d = new Date(now);
// 		d.setHours(12, 0, 0, 0);
// 		d.setDate(d.getDate() - i);
// 		const tasks = 40 + Math.floor(rand() * 45) + Math.round((29 - i) * 0.8);
// 		const success = 0.9 + rand() * 0.08;
// 		out.push({
// 			date: dayKey(d.getTime()),
// 			tasks,
// 			ok: Math.round(tasks * success),
// 			cancelled: Math.floor(rand() * 4),
// 			minutes: Math.round(tasks * (0.8 + rand() * 0.8))
// 		});
// 	}
// 	return out;
// }

// function seedData(now = Date.now()) {
// 	const m = 60_000;
// 	const agent = (id, name, description, icon, enabled, done, failed, tools, apps, age) => ({
// 		id,
// 		name,
// 		description,
// 		icon,
// 		model: 'qwen3:1.7b',
// 		instructions: '',
// 		tools,
// 		apps,
// 		enabled,
// 		createdAt: now - age * DAY,
// 		done,
// 		failed
// 	});

// 	// const agent = (id, agent_name, agent_description, icon, system_instruction, enabled, done, failed, agent_tools, apps, age, created_at) => ({
// 	// 	id,
// 	// 	name: agent_name,
// 	// 	description: agent_description,
// 	// 	icon,
// 	// 	model: 'qwen3:1.7b',
// 	// 	instructions: system_instruction,
// 	// 	tools: agent_tools,
// 	// 	apps,
// 	// 	enabled,
// 	// 	createdAt: created_at,
// 	// 	done,
// 	// 	failed
// 	// });
// 	const tool = (id, name, description, icon, uses) => ({ id, name, description, icon, type: 'builtin', endpoint: '', builtin: true, enabled: true, uses });
// 	const app = (id, name, description, kind, connected, hint = '') => ({
// 		id,
// 		name,
// 		description,
// 		kind,
// 		connected,
// 		keyHint: hint,
// 		connectedAt: connected ? now - 12 * DAY : null,
// 		custom: false,
// 		baseUrl: ''
// 	});

// 	const agents = [
// 		agent('a-math', 'Math Tutor Agent', 'Solve math problems & explain steps', 'calc', true, 120, 6, ['t-calc', 't-code'], [], 30),
// 		agent('a-research', 'Research Agent', 'Search & summarize information', 'search', true, 64, 3, ['t-search', 't-files'], ['app-google'], 24),
// 		agent('a-auto', 'Task Automator', 'Automate daily tasks & workflows', 'sliders', false, 33, 2, ['t-files', 't-code'], ['app-gmail', 'app-telegram'], 18),
// 		agent('a-biz', 'Business Assistant', 'Handle business operations', 'briefcase', true, 18, 1, ['t-data', 't-files'], ['app-notion'], 9),
// 		agent('a-write', 'Creative Writer', 'Generate content & ideas', 'pen', false, 12, 0, ['t-image'], ['app-openai'], 3)
// 	];
// 	agents[0].instructions = 'Teach step by step. Ask a guiding question before giving the answer.';

// 	return {
// 		v: 1,
// 		agents,
// 		tools: [
// 			tool('t-search', 'Web Search', 'Search the web for up-to-date information.', 'globe', 41),
// 			tool('t-code', 'Code Executor', 'Run short code snippets in a sandbox.', 'code', 27),
// 			tool('t-files', 'File Manager', 'Read, create and organise files.', 'folder', 19),
// 			tool('t-image', 'Image Analyzer', 'Describe and extract text from images.', 'image', 8),
// 			tool('t-data', 'Data Analyzer', 'Summarise tables and spot trends.', 'chart', 14),
// 			tool('t-calc', 'Calculator', 'Evaluate arithmetic expressions.', 'calc', 66)
// 		],
// 		apps: [
// 			app('app-openai', 'OpenAI', 'Language model API', 'apikey', true, '••••a41f'),
// 			app('app-google', 'Google', 'Search and Workspace', 'oauth', true),
// 			app('app-telegram', 'Telegram', 'Send and receive bot messages', 'apikey', true, '••••9c20'),
// 			app('app-gmail', 'Gmail', 'Read and draft email', 'oauth', true),
// 			app('app-github', 'GitHub', 'Repositories and issues', 'oauth', true),
// 			app('app-notion', 'Notion', 'Pages and databases', 'oauth', true),
// 			app('app-slack', 'Slack', 'Post to channels', 'oauth', false),
// 			app('app-discord', 'Discord', 'Bots and webhooks', 'apikey', false),
// 			app('app-drive', 'Google Drive', 'Files and folders', 'oauth', false),
// 			app('app-stripe', 'Stripe', 'Payments data', 'apikey', false),
// 			app('app-zapier', 'Zapier', 'Connect thousands of apps', 'apikey', false)
// 		],
// 		runs: [
// 			{ id: uid(), agentId: 'a-math', agentName: 'Math Tutor Agent', title: 'Solve quadratic equation', progress: 72, status: 'running', startedAt: now - 2 * m, endedAt: null, step: 100 / 40 },
// 			{ id: uid(), agentId: 'a-research', agentName: 'Research Agent', title: 'Analyzing market trends…', progress: 45, status: 'running', startedAt: now - 4 * m, endedAt: null, step: 100 / 55 },
// 			{ id: uid(), agentId: 'a-biz', agentName: 'Business Assistant', title: 'Generate sales report (PDF)', progress: 100, status: 'completed', startedAt: now - 7 * m, endedAt: now - 5 * m, step: 2 },
// 			{ id: uid(), agentId: 'a-research', agentName: 'Research Agent', title: 'Find sources on renewable energy', progress: 100, status: 'completed', startedAt: now - 15 * m, endedAt: now - 12 * m, step: 2 },
// 			{ id: uid(), agentId: 'a-write', agentName: 'Creative Writer', title: 'Draft a launch post', progress: 100, status: 'completed', startedAt: now - 22 * m, endedAt: now - 18 * m, step: 2 }
// 		],
// 		logs: [
// 			{ id: uid(), ts: now - 2 * m, level: 'info', source: 'Math Tutor Agent', message: 'Math Tutor Agent started a new task: Solve quadratic equation' },
// 			{ id: uid(), ts: now - 5 * m, level: 'success', source: 'Business Assistant', message: 'Report generated successfully (PDF)' },
// 			{ id: uid(), ts: now - 12 * m, level: 'info', source: 'Research Agent', message: 'Research Agent finished: Found 8 relevant sources' },
// 			{ id: uid(), ts: now - 18 * m, level: 'info', source: 'Creative Writer', message: 'Creative Writer created a draft post' }
// 		],
// 		history: seedHistory(now),
// 		settings: { defaultModel: 'qwen3:1.7b', maxConcurrent: 3, notifications: true },
// 		totals: { archivedDone: 0, runtimeSeconds: 48.6 * 3600, avgSeconds: 38 },
// 		seenAt: now - 10 * m
// 	};
// }

// export class AgentsStore {
// 	/** @type {any[]} */ agents = $state([]);
// 	/** @type {any[]} */ tools = $state([]);
// 	/** @type {any[]} */ apps = $state([]);
// 	/** @type {any[]} */ runs = $state([]);
// 	/** @type {any[]} */ logs = $state([]);
// 	/** @type {any[]} */ history = $state([]);
// 	settings = $state({ defaultModel: 'qwen3:1.7b', maxConcurrent: 3, notifications: true });
// 	totals = $state({ archivedDone: 0, runtimeSeconds: 0, avgSeconds: 38 });
// 	seenAt = $state(0);
// 	/** Ticks once a second so "2m ago" labels stay fresh. */
// 	now = $state(Date.now());
// 	ready = $state(false);

// 	/** @type {ReturnType<typeof setInterval> | null} */
// 	#timer = null;
// 	#saveAt = 0;

// 	/** Call once from the browser (the agents layout does). Loads saved data or the demo seed. */
// 	init() {
// 		if (!browser || this.ready) return;
// 		let saved = null;
// 		try {
// 			saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
// 		} catch {
// 			/* corrupt or unavailable: start fresh */
// 		}
// 		this.#apply(saved?.v === 1 ? saved : seedData());
// 		this.ready = true;
// 		this.#timer = setInterval(() => this.#tick(), 1000);
// 	}

// 	#apply(data) {
// 		this.agents = data.agents;
// 		this.tools = data.tools;
// 		this.apps = data.apps;
// 		this.runs = data.runs;
// 		this.logs = data.logs;
// 		this.history = data.history;
// 		this.settings = { defaultModel: 'qwen3:1.7b', maxConcurrent: 3, notifications: true, ...data.settings };
// 		this.totals = { archivedDone: 0, runtimeSeconds: 0, avgSeconds: 38, ...data.totals };
// 		this.seenAt = data.seenAt ?? 0;
// 	}

// 	#save() {
// 		this.#saveAt = Date.now();
// 		if (!browser) return;
// 		try {
// 			localStorage.setItem(
// 				KEY,
// 				JSON.stringify({
// 					v: 1,
// 					agents: snap(this.agents),
// 					tools: snap(this.tools),
// 					apps: snap(this.apps),
// 					runs: snap(this.runs),
// 					logs: snap(this.logs),
// 					history: snap(this.history),
// 					settings: snap(this.settings),
// 					totals: snap(this.totals),
// 					seenAt: this.seenAt
// 				})
// 			);
// 		} catch {
// 			/* storage full or blocked: keep working in memory */
// 		}
// 	}

// 	/** @param {'info'|'success'|'warn'|'error'} level */
// 	#log(level, source, message) {
// 		this.logs.unshift({ id: uid(), ts: Date.now(), level, source, message });
// 		if (this.logs.length > MAX_LOGS) this.logs.length = MAX_LOGS;
// 	}

// 	#today() {
// 		const key = dayKey();
// 		let row = this.history.find((h) => h.date === key);
// 		if (!row) {
// 			this.history.push({ date: key, tasks: 0, ok: 0, cancelled: 0, minutes: 0 });
// 			if (this.history.length > 90) this.history.splice(0, this.history.length - 90);
// 			row = this.history[this.history.length - 1];
// 		}
// 		return row;
// 	}

// 	#tick() {
// 		const now = Date.now();
// 		this.now = now;
// 		let changed = false;
// 		for (const run of this.runs) {
// 			if (run.status !== 'running') continue;
// 			run.progress = Math.min(100, run.progress + run.step * (0.6 + Math.random() * 0.8));
// 			changed = true;
// 			if (run.progress >= 100) this.#finish(run, now);
// 		}
// 		if (changed && now - this.#saveAt > 3000) this.#save();
// 	}

// 	#finish(run, now) {
// 		const agent = this.agents.find((a) => a.id === run.agentId);
// 		const ok = Math.random() < 0.93;
// 		const seconds = (now - run.startedAt) / 1000;

// 		run.status = ok ? 'completed' : 'failed';
// 		run.progress = ok ? 100 : Math.round(run.progress);
// 		run.endedAt = now;

// 		this.totals.runtimeSeconds += seconds;
// 		this.totals.avgSeconds = Math.round((this.totals.avgSeconds * 0.9 + seconds * 0.1) * 10) / 10;
// 		if (agent) {
// 			if (ok) agent.done++;
// 			else agent.failed++;
// 		}
// 		const today = this.#today();
// 		today.tasks++;
// 		if (ok) today.ok++;
// 		today.minutes += Math.round(seconds / 60);

// 		this.#log(ok ? 'success' : 'error', run.agentName, ok ? `${run.agentName} finished: ${run.title}` : `${run.agentName} failed: ${run.title}`);
// 		this.#save();
// 	}

// 	// ------------- DB LOADS ----------
// 	// ===============================================================================
// 	async getAgents(){
// 		try{
// 			const res = await apiFetcher('/api/agent/agents/', {method: 'GET'})

// 			if(!res.ok){
// 				let error = await res.json()
// 				throw new Error(`An error occured: ${error.detail}`)
// 			}

// 			const data = await res.json()
// 			this.agents = data
// 			this.#save()
// 		}
// 		catch(err){
// 			console.error("Error:", err)
// 		}
// 	}

// 	// =================================================================================
// 	// =================================================================================

// 	// ---------- reads ----------

// 	/** @returns {'running' | 'idle' | 'stopped'} */
// 	statusOf(agent) {
// 		if (!agent.enabled) return 'stopped';
// 		return this.runs.some((r) => r.agentId === agent.id && r.status === 'running') ? 'running' : 'idle';
// 	}

// 	get activeRuns() {
// 		return this.runs.filter((r) => r.status === 'running');
// 	}

// 	get connectedApps() {
// 		return this.apps.filter((a) => a.connected);
// 	}

// 	get unread() {
// 		return this.logs.filter((l) => l.ts > this.seenAt).length;
// 	}

// 	get completedTotal() {
// 		return this.totals.archivedDone + sum(this.agents, (a) => a.done);
// 	}

// 	/**
// 	 * Daily rows for the last `n` days (oldest first), with gaps filled.
// 	 * success is a percentage; on a day without tasks it repeats the previous day's value.
// 	 */
// 	range(n) {
// 		const byDay = new Map(this.history.map((h) => [h.date, h]));
// 		const out = [];
// 		let carry = 95;
// 		for (let i = 0; i < n; i++) {
// 			const d = new Date();
// 			d.setHours(12, 0, 0, 0);
// 			d.setDate(d.getDate() - (n - 1 - i));
// 			const date = dayKey(d.getTime());
// 			const row = byDay.get(date) ?? { tasks: 0, ok: 0, cancelled: 0, minutes: 0 };
// 			const success = row.tasks ? Math.round((row.ok / row.tasks) * 100) : carry;
// 			carry = success;
// 			out.push({ date, tasks: row.tasks, ok: row.ok, cancelled: row.cancelled, minutes: row.minutes, success });
// 		}
// 		return out;
// 	}

// 	/** Totals for the last `n` days. */
// 	summary(n) {
// 		const rows = this.range(n);
// 		const tasks = sum(rows, (r) => r.tasks);
// 		const ok = sum(rows, (r) => r.ok);
// 		const cancelled = sum(rows, (r) => r.cancelled);
// 		return {
// 			tasks,
// 			success: tasks ? Math.round((ok / tasks) * 100) : 0,
// 			completion: tasks ? Math.round(((tasks - cancelled) / tasks) * 100) : 0,
// 			hours: sum(rows, (r) => r.minutes) / 60,
// 			avgSeconds: this.totals.avgSeconds
// 		};
// 	}

// 	/** Numbers for the four stat cards on the dashboard. */
// 	get stats() {
// 		const rows = this.range(14);
// 		const last = rows.slice(7);
// 		const before = rows.slice(0, 7);
// 		const weekAgo = this.now - 7 * DAY;
// 		return {
// 			agents: this.agents.length,
// 			agentsDelta: this.agents.filter((a) => a.createdAt > weekAgo).length,
// 			running: this.agents.filter((a) => this.statusOf(a) === 'running').length,
// 			completed: this.completedTotal,
// 			completedDelta: pctChange(sum(last, (r) => r.ok), sum(before, (r) => r.ok)),
// 			hours: this.totals.runtimeSeconds / 3600,
// 			hoursDelta: pctChange(sum(last, (r) => r.minutes), sum(before, (r) => r.minutes)),
// 			sparks: {
// 				agents: Array.from({ length: 7 }, (_, i) => this.agents.filter((a) => a.createdAt <= this.now - (6 - i) * DAY).length),
// 				running: this.range(7).map((r) => r.tasks),
// 				completed: this.range(7).map((r) => r.ok),
// 				hours: this.range(7).map((r) => r.minutes)
// 			}
// 		};
// 	}

// 	// ---------- agents ----------

// 	#checkName(name, list, exceptId = null) {
// 		const clean = String(name ?? '').trim();
// 		if (!clean) return 'Give it a name.';
// 		if (clean.length > 60) return 'Keep the name under 60 characters.';
// 		if (list.some((x) => x.id !== exceptId && x.name.toLowerCase() === clean.toLowerCase())) return `“${clean}” already exists.`;
// 		return '';
// 	}

// 	createAgent(input) {
// 		const error = this.#checkName(input.name, this.agents);
// 		if (error) return { ok: false, error };
// 		const agent = {
// 			id: uid(),
// 			name: input.name.trim(),
// 			description: String(input.description ?? '').trim().slice(0, 140),
// 			icon: AGENT_ICONS.includes(input.icon) ? input.icon : 'bot',
// 			model: String(input.model ?? '').trim() || this.settings.defaultModel,
// 			instructions: String(input.instructions ?? '').trim().slice(0, 4000),
// 			tools: [...(input.tools ?? [])],
// 			apps: [...(input.apps ?? [])],
// 			enabled: true,
// 			createdAt: Date.now(),
// 			done: 0,
// 			failed: 0
// 		};
// 		this.agents.push(agent);
// 		this.#log('info', agent.name, `Agent created: ${agent.name}`);
// 		this.#save();
// 		return { ok: true, agent };
// 	}

// 	updateAgent(id, input) {
// 		const agent = this.agents.find((a) => a.id === id);
// 		if (!agent) return { ok: false, error: 'Agent not found.' };
// 		const error = this.#checkName(input.name, this.agents, id);
// 		if (error) return { ok: false, error };
// 		agent.name = input.name.trim();
// 		agent.description = String(input.description ?? '').trim().slice(0, 140);
// 		if (AGENT_ICONS.includes(input.icon)) agent.icon = input.icon;
// 		agent.model = String(input.model ?? '').trim() || this.settings.defaultModel;
// 		agent.instructions = String(input.instructions ?? '').trim().slice(0, 4000);
// 		agent.tools = [...(input.tools ?? [])];
// 		agent.apps = [...(input.apps ?? [])];
// 		this.#log('info', agent.name, `Agent updated: ${agent.name}`);
// 		this.#save();
// 		return { ok: true, agent };
// 	}

// 	deleteAgent(id) {
// 		const agent = this.agents.find((a) => a.id === id);
// 		if (!agent) return;
// 		this.#cancelWhere((r) => r.agentId === id);
// 		this.totals.archivedDone += agent.done;
// 		this.agents = this.agents.filter((a) => a.id !== id);
// 		this.#log('warn', 'System', `Agent deleted: ${agent.name}`);
// 		this.#save();
// 	}

// 	/** Start (true) or stop (false) an agent. Stopping cancels whatever it is running. */
// 	setEnabled(id, enabled) {
// 		const agent = this.agents.find((a) => a.id === id);
// 		if (!agent || agent.enabled === enabled) return;
// 		agent.enabled = enabled;
// 		if (!enabled) this.#cancelWhere((r) => r.agentId === id);
// 		this.#log('info', agent.name, `${agent.name} ${enabled ? 'started' : 'stopped'}`);
// 		this.#save();
// 	}

// 	// ---------- runs ----------

// 	startRun(agentId, task) {
// 		const agent = this.agents.find((a) => a.id === agentId);
// 		if (!agent) return { ok: false, error: 'Pick an agent.' };
// 		if (!agent.enabled) return { ok: false, error: `${agent.name} is stopped. Start it first.` };
// 		const title = String(task ?? '').trim();
// 		if (!title) return { ok: false, error: 'Describe what the agent should do.' };
// 		if (title.length > 200) return { ok: false, error: 'Keep the task under 200 characters.' };
// 		if (this.activeRuns.length >= this.settings.maxConcurrent) {
// 			return { ok: false, error: `Limit reached: ${this.settings.maxConcurrent} runs at once. Cancel one or raise the limit in Settings.` };
// 		}
// 		const run = {
// 			id: uid(),
// 			agentId,
// 			agentName: agent.name,
// 			title,
// 			progress: 0,
// 			status: 'running',
// 			startedAt: Date.now(),
// 			endedAt: null,
// 			step: 100 / (20 + Math.random() * 25) // finishes in 20–45 s (demo)
// 		};
// 		this.runs.unshift(run);
// 		if (this.runs.length > MAX_RUNS) this.runs.length = MAX_RUNS;
// 		this.#log('info', agent.name, `${agent.name} started a new task: ${title}`);
// 		this.#save();
// 		return { ok: true, run };
// 	}

// 	#cancelWhere(match) {
// 		const now = Date.now();
// 		for (const run of this.runs) {
// 			if (run.status !== 'running' || !match(run)) continue;
// 			run.status = 'cancelled';
// 			run.endedAt = now;
// 			const seconds = (now - run.startedAt) / 1000;
// 			this.totals.runtimeSeconds += seconds;
// 			const today = this.#today();
// 			today.tasks++;
// 			today.cancelled++;
// 			today.minutes += Math.round(seconds / 60);
// 			this.#log('warn', run.agentName, `Cancelled: ${run.title}`);
// 		}
// 	}

// 	cancelRun(id) {
// 		this.#cancelWhere((r) => r.id === id);
// 		this.#save();
// 	}

// 	cancelAll() {
// 		this.#cancelWhere(() => true);
// 		this.#save();
// 	}

// 	// ---------- tools ----------

// 	createTool(input) {
// 		const error = this.#checkName(input.name, this.tools);
// 		if (error) return { ok: false, error };
// 		const type = input.type === 'http' ? 'http' : 'prompt';
// 		const endpoint = String(input.endpoint ?? '').trim();
// 		if (type === 'http' && !isHttpUrl(endpoint)) return { ok: false, error: 'Enter a valid http(s) endpoint URL.' };
// 		const tool = {
// 			id: uid(),
// 			name: input.name.trim(),
// 			description: String(input.description ?? '').trim().slice(0, 200),
// 			icon: type === 'http' ? 'link' : 'sparkle',
// 			type,
// 			endpoint: type === 'http' ? endpoint : '',
// 			builtin: false,
// 			enabled: true,
// 			uses: 0
// 		};
// 		this.tools.push(tool);
// 		this.#log('info', 'System', `Tool created: ${tool.name}`);
// 		this.#save();
// 		return { ok: true, tool };
// 	}

// 	toggleTool(id) {
// 		const tool = this.tools.find((t) => t.id === id);
// 		if (!tool) return;
// 		tool.enabled = !tool.enabled;
// 		this.#save();
// 	}

// 	deleteTool(id) {
// 		const tool = this.tools.find((t) => t.id === id);
// 		if (!tool || tool.builtin) return;
// 		this.tools = this.tools.filter((t) => t.id !== id);
// 		for (const agent of this.agents) agent.tools = agent.tools.filter((t) => t !== id);
// 		this.#log('warn', 'System', `Tool deleted: ${tool.name}`);
// 		this.#save();
// 	}

// 	/** Try a tool by hand. Demo: only the Calculator really computes; the rest return a sample. */
// 	async useTool(id, input) {
// 		const tool = this.tools.find((t) => t.id === id);
// 		if (!tool) return { ok: false, error: 'Tool not found.' };
// 		if (!tool.enabled) return { ok: false, error: `${tool.name} is turned off.` };
// 		const text = String(input ?? '').trim();
// 		if (!text) return { ok: false, error: 'Enter some input first.' };

// 		await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 600));

// 		let output;
// 		if (tool.id === 't-calc') {
// 			const value = calculate(text);
// 			if (value === null) return { ok: false, error: 'That is not a valid arithmetic expression.' };
// 			output = `${text} = ${value}`;
// 		} else if (tool.type === 'http') {
// 			output = `Demo only, no request was sent.\nA real run would POST your input to:\n${tool.endpoint}`;
// 		} else {
// 			output = `Demo output from ${tool.name} for:\n“${text.slice(0, 120)}”`;
// 		}
// 		tool.uses++;
// 		this.#log('info', 'System', `Tool used: ${tool.name}`);
// 		this.#save();
// 		return { ok: true, output };
// 	}

// 	// ---------- apps & APIs ----------

// 	/** For API-key apps pass { key }. Only a masked hint is kept in the browser. */
// 	connectApp(id, { key = '' } = {}) {
// 		const app = this.apps.find((a) => a.id === id);
// 		if (!app) return { ok: false, error: 'App not found.' };
// 		const clean = String(key).trim();
// 		if (app.kind === 'apikey' && clean.length < 8) return { ok: false, error: 'Paste the API key (at least 8 characters).' };
// 		app.connected = true;
// 		app.connectedAt = Date.now();
// 		app.keyHint = app.kind === 'apikey' ? `••••${clean.slice(-4)}` : '';
// 		this.#log('success', 'System', `Connected ${app.name}`);
// 		this.#save();
// 		return { ok: true };
// 	}

// 	disconnectApp(id) {
// 		const app = this.apps.find((a) => a.id === id);
// 		if (!app) return;
// 		app.connected = false;
// 		app.connectedAt = null;
// 		app.keyHint = '';
// 		for (const agent of this.agents) agent.apps = agent.apps.filter((a) => a !== id);
// 		this.#log('warn', 'System', `Disconnected ${app.name}`);
// 		this.#save();
// 	}

// 	addCustomApi({ name, baseUrl, key }) {
// 		const error = this.#checkName(name, this.apps);
// 		if (error) return { ok: false, error };
// 		if (!isHttpUrl(baseUrl)) return { ok: false, error: 'Enter a valid http(s) base URL.' };
// 		const clean = String(key ?? '').trim();
// 		if (clean.length < 8) return { ok: false, error: 'Paste the API key (at least 8 characters).' };
// 		this.apps.push({
// 			id: uid(),
// 			name: name.trim(),
// 			description: new URL(baseUrl.trim()).host,
// 			kind: 'apikey',
// 			connected: true,
// 			keyHint: `••••${clean.slice(-4)}`,
// 			connectedAt: Date.now(),
// 			custom: true,
// 			baseUrl: baseUrl.trim()
// 		});
// 		this.#log('success', 'System', `Connected custom API: ${name.trim()}`);
// 		this.#save();
// 		return { ok: true };
// 	}

// 	removeApp(id) {
// 		const app = this.apps.find((a) => a.id === id);
// 		if (!app?.custom) return;
// 		this.apps = this.apps.filter((a) => a.id !== id);
// 		for (const agent of this.agents) agent.apps = agent.apps.filter((a) => a !== id);
// 		this.#log('warn', 'System', `Removed API: ${app.name}`);
// 		this.#save();
// 	}

// 	// ---------- logs, settings ----------

// 	markSeen() {
// 		this.seenAt = Date.now();
// 		this.#save();
// 	}

// 	clearLogs() {
// 		this.logs = [];
// 		this.seenAt = Date.now();
// 		this.#save();
// 	}

// 	updateSettings(patch) {
// 		const max = Math.round(Number(patch.maxConcurrent));
// 		this.settings = {
// 			defaultModel: String(patch.defaultModel ?? '').trim() || this.settings.defaultModel,
// 			maxConcurrent: Number.isFinite(max) ? Math.min(10, Math.max(1, max)) : this.settings.maxConcurrent,
// 			notifications: Boolean(patch.notifications)
// 		};
// 		this.#save();
// 	}

// 	resetDemo() {
// 		this.#apply(seedData());
// 		this.#save();
// 	}
// }

// export const agentsStore = new AgentsStore();

/**
 * Agent platform state: a thin client for the Django API under /api/agent/.
 *
 * Nothing is stored in the browser and nothing is simulated. The backend is the source of
 * truth: every list comes from a GET, every action is a request, and the lists are refreshed
 * from the server's answer. Pages call the same methods as before; the actions that used to
 * return a result immediately now return a Promise of { ok, error? }, so `await` them.
 *
 * The full endpoint contract is in AGENTS_API.md.
 * API keys are sent once over HTTPS and stored by the backend; only a masked hint comes back.
 */

import { apiFetcher } from '#lib/api.js';
import { browser } from '$app/env';
import { dayKey, pctChange } from './format.js';

const API = '/api/agent';
const DAY = 86_400_000;
const POLL_MS = 2000; // while something is running
const FULL_REFRESH_MS = 30_000; // idle refresh of everything else

const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);
const ms = (iso) => (iso ? Date.parse(iso) : null);
const rows = (data) => (Array.isArray(data) ? data : (data?.results ?? []));

// ------------------------------------------------------------------ API -> UI shapes
// One mapper per resource: this is the only place that knows the backend field names.

const agentFromApi = (a) => ({
	id: a.id,
	name: a.agent_name,
	description: a.agent_description ?? '',
	icon: a.icon || 'bot',
	model: a.model_name,
	instructions: a.system_instruction ?? '',
	tools: a.tool_ids ?? (a.agent_tools ?? []).map((t) => t.id),
	apps: a.app_ids ?? [],
	enabled: Boolean(a.is_active),
	createdAt: ms(a.created_at),
	done: a.done_count ?? 0,
	failed: a.failed_count ?? 0
});

const toolFromApi = (t) => ({
	id: t.id,
	name: t.title || t.name, // title is what people read; t.name is the identifier the LLM calls
	description: t.description ?? '',
	icon: t.icon || 'sparkle',
	type: t.type, // 'builtin' | 'http' | 'prompt'
	endpoint: t.endpoint ?? '',
	builtin: Boolean(t.is_builtin),
	enabled: Boolean(t.is_active),
	uses: t.uses ?? 0
});

const appFromApi = (a) => ({
	id: a.id,
	name: a.name,
	description: a.description ?? '',
	kind: a.kind, // 'apikey' | 'oauth'
	connected: Boolean(a.connected),
	keyHint: a.key_hint ?? '',
	connectedAt: ms(a.connected_at),
	custom: Boolean(a.custom),
	baseUrl: a.base_url ?? ''
});

const runFromApi = (r) => ({
	id: r.id,
	agentId: r.agent,
	agentName: r.agent_name,
	title: r.title,
	progress: r.progress ?? 0, // 0-100
	status: r.status, // 'running' | 'completed' | 'failed' | 'cancelled'
	startedAt: ms(r.started_at),
	endedAt: ms(r.ended_at),
	taskId: r.task_id ?? null // AgentTaskRecord id, for GET /api/chat/tasks/<id>/events/
});

const logFromApi = (l) => ({ id: l.id, ts: ms(l.created_at), level: l.level, source: l.source, message: l.message });

const settingsFromApi = (s) => ({
	defaultModel: s.default_model,
	maxConcurrent: s.max_concurrent,
	notifications: Boolean(s.notifications)
});

// ------------------------------------------------------------------ request helper

/** @returns {Promise<{ok: boolean, data: any, error: string}>} never throws */
async function call(path, { method = 'GET', body } = {}) {
	try {
		const res = await apiFetcher(`${API}${path}`, {
			method,
			headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
			body: body !== undefined ? JSON.stringify(body) : undefined
		});
		let data = null;
		if (res.status !== 204) {
			try {
				data = await res.json();
			} catch {
				/* empty or non-JSON body */
			}
		}
		if (!res.ok) return { ok: false, data, error: errorText(data, res.status) };
		return { ok: true, data, error: '' };
	} catch (err) {
		return { ok: false, data: null, error: 'Could not reach the server. Check your connection.' };
	}
}

/** DRF errors: {detail}, {field: [msgs]}, or {error}. */
function errorText(data, status) {
	if (data?.detail) return String(data.detail);
	if (data?.error) return String(data.error);
	if (data && typeof data === 'object') {
		const first = Object.entries(data)[0];
		if (first) {
			const [field, msgs] = first;
			const text = Array.isArray(msgs) ? msgs[0] : msgs;
			return field === 'non_field_errors' ? String(text) : `${field}: ${text}`;
		}
	}
	if (status === 401) return 'Please sign in again.';
	if (status === 403) return 'You do not have permission to do that.';
	if (status === 404) return 'Not found.';
	return `Request failed (${status}).`;
}

export class AgentsStore {
	/** @type {any[]} */ agents = $state([]);
	/** @type {any[]} */ available_models = $state([])
	/** @type {any[]} */ tools = $state([]);
	/** @type {any[]} */ apps = $state([]);
	/** @type {any[]} */ runs = $state([]);
	/** @type {any[]} */ logs = $state([]);
	/** Daily rows: { date, tasks, ok, cancelled, minutes } (oldest first). */
	/** @type {any[]} */ history = $state([]);
	settings = $state({ defaultModel: '', maxConcurrent: 3, notifications: true });
	totals = $state({ archivedDone: 0, runtimeSeconds: 0, avgSeconds: 0 });
	seenAt = $state(0);
	/** Ticks once a second so "2m ago" labels stay fresh. */
	now = $state(Date.now());

	ready = $state(false); // first load finished (success or not)
	loading = $state(false);
	/** Set when the initial load failed; pages can show it with a retry button. */
	loadError = $state('');

	/** @type {ReturnType<typeof setInterval> | null} */ #clock = null;
	/** @type {ReturnType<typeof setInterval> | null} */ #poller = null;
	#busy = false;
	#lastFull = 0;

	// ---------------------------------------------------------------- lifecycle

	/** Call from the browser (the agents layout does). Loads everything, then keeps runs fresh. Returns a cleanup. */
	init() {
		if (!browser) return () => {};
		if (!this.#clock) {
			this.#clock = setInterval(() => (this.now = Date.now()), 1000);
			this.#poller = setInterval(() => this.#poll(), POLL_MS);
		}
		if (!this.ready && !this.loading) this.refreshAll();
		return () => this.destroy();
	}

	destroy() {
		if (this.#clock) clearInterval(this.#clock);
		if (this.#poller) clearInterval(this.#poller);
		this.#clock = this.#poller = null;
	}

	/** (Re)load everything. Safe to call again, e.g. from a "Try again" button. */
	async refreshAll() {
		this.loading = true;
		const results = await Promise.all([
			this.getAgents(),
			this.getAvaliablemodels(),
			this.getTools(),
			this.getApps(),
			this.getRuns(),
			this.getLogs(),
			this.getAnalytics(),
			this.getSettings()
		]);
		const failed = results.find((r) => !r.ok);
		this.loadError = failed ? failed.error : '';
		this.loading = false;
		this.ready = true;
		this.#lastFull = Date.now();
	}

	async #poll() {
		if (!this.ready || this.#busy || (typeof document !== 'undefined' && document.hidden)) return;
		const running = this.runs.some((r) => r.status === 'running');
		const stale = Date.now() - this.#lastFull > FULL_REFRESH_MS;
		if (!running && !stale) return;

		this.#busy = true;
		try {
			await this.getRuns();
			if (stale) {
				await Promise.all([this.getAgents(), this.getLogs(), this.getAnalytics()]);
				this.#lastFull = Date.now();
			}
		} finally {
			this.#busy = false;
		}
	}

	// ---------------------------------------------------------------- loads (GET)

	async getAgents() {
		const r = await call('/agents/');
		if (r.ok) this.agents = rows(r.data).map(agentFromApi);
		return r;
	}

	async getAvaliablemodels(){
		const r = await call('/models/');
		if (r.ok) this.available_models = r.data.models
		return r
	}

	async getTools() {
		const r = await call('/tools/');
		if (r.ok) this.tools = rows(r.data).map(toolFromApi);
		return r;
	}

	async getApps() {
		const r = await call('/apps/');
		if (r.ok) this.apps = rows(r.data).map(appFromApi);
		return r;
	}

	async getRuns() {
		const before = new Set(this.runs.filter((x) => x.status === 'running').map((x) => x.id));
		const r = await call('/runs/?limit=200');
		if (!r.ok) return r;
		this.runs = rows(r.data).map(runFromApi);

		// a run just finished: counters, logs and analytics changed on the server too
		const finished = this.runs.some((x) => before.has(x.id) && x.status !== 'running');
		if (finished) Promise.all([this.getAgents(), this.getLogs(), this.getAnalytics()]);
		return r;
	}

	async getLogs() {
		const r = await call('/logs/?limit=300');
		if (r.ok) this.logs = rows(r.data).map(logFromApi);
		return r;
	}

	async getAnalytics(days = 90) {
		const tz = encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
		const r = await call(`/analytics/?days=${days}&tz=${tz}`);
		if (r.ok) {
			this.history = (r.data?.days ?? []).map((d) => ({
				date: d.date,
				tasks: d.tasks ?? 0,
				ok: d.ok ?? 0,
				cancelled: d.cancelled ?? 0,
				minutes: d.minutes ?? 0
			}));
			const t = r.data?.totals ?? {};
			this.totals = {
				archivedDone: t.archived_done ?? 0,
				runtimeSeconds: t.runtime_seconds ?? 0,
				avgSeconds: t.avg_seconds ?? 0
			};
		}
		return r;
	}

	async getSettings() {
		const r = await call('/settings/');
		if (r.ok) {
			this.settings = settingsFromApi(r.data);
			this.seenAt = ms(r.data.logs_seen_at) ?? 0;
		}
		return r;
	}

	// ---------------------------------------------------------------- reads (derived, no requests)

	/** @returns {'running' | 'idle' | 'stopped'} */
	statusOf(agent) {
		if (!agent.enabled) return 'stopped';
		return this.runs.some((r) => r.agentId === agent.id && r.status === 'running') ? 'running' : 'idle';
	}

	get activeRuns() {
		return this.runs.filter((r) => r.status === 'running');
	}

	get connectedApps() {
		return this.apps.filter((a) => a.connected);
	}

	get unread() {
		return this.logs.filter((l) => l.ts > this.seenAt).length;
	}

	get completedTotal() {
		return this.totals.archivedDone + sum(this.agents, (a) => a.done);
	}

	/**
	 * Daily rows for the last `n` days (oldest first), gaps filled.
	 * success is a percentage; on a day without tasks it repeats the previous day's value.
	 */
	range(n) {
		const byDay = new Map(this.history.map((h) => [h.date, h]));
		const out = [];
		let carry = 95;
		for (let i = 0; i < n; i++) {
			const d = new Date();
			d.setHours(12, 0, 0, 0);
			d.setDate(d.getDate() - (n - 1 - i));
			const date = dayKey(d.getTime());
			const row = byDay.get(date) ?? { tasks: 0, ok: 0, cancelled: 0, minutes: 0 };
			const success = row.tasks ? Math.round((row.ok / row.tasks) * 100) : carry;
			carry = success;
			out.push({ date, tasks: row.tasks, ok: row.ok, cancelled: row.cancelled, minutes: row.minutes, success });
		}
		return out;
	}

	/** Totals for the last `n` days. */
	summary(n) {
		const list = this.range(n);
		const tasks = sum(list, (r) => r.tasks);
		const ok = sum(list, (r) => r.ok);
		const cancelled = sum(list, (r) => r.cancelled);
		return {
			tasks,
			success: tasks ? Math.round((ok / tasks) * 100) : 0,
			completion: tasks ? Math.round(((tasks - cancelled) / tasks) * 100) : 0,
			hours: sum(list, (r) => r.minutes) / 60,
			avgSeconds: this.totals.avgSeconds
		};
	}

	/** Numbers for the four stat cards on the dashboard. */
	get stats() {
		const list = this.range(14);
		const last = list.slice(7);
		const before = list.slice(0, 7);
		const weekAgo = this.now - 7 * DAY;
		return {
			agents: this.agents.length,
			agentsDelta: this.agents.filter((a) => a.createdAt > weekAgo).length,
			running: this.agents.filter((a) => this.statusOf(a) === 'running').length,
			completed: this.completedTotal,
			completedDelta: pctChange(sum(last, (r) => r.ok), sum(before, (r) => r.ok)),
			hours: this.totals.runtimeSeconds / 3600,
			hoursDelta: pctChange(sum(last, (r) => r.minutes), sum(before, (r) => r.minutes)),
			sparks: {
				agents: Array.from({ length: 7 }, (_, i) => this.agents.filter((a) => a.createdAt <= this.now - (6 - i) * DAY).length),
				running: this.range(7).map((r) => r.tasks),
				completed: this.range(7).map((r) => r.ok),
				hours: this.range(7).map((r) => r.minutes)
			}
		};
	}

	// ---------------------------------------------------------------- agents

	#agentBody(input) {
		return {
			agent_name: String(input.name ?? '').trim(),
			agent_description: String(input.description ?? '').trim().slice(0, 140),
			icon: input.icon,
			model_name: String(input.model ?? '').trim() || this.settings.defaultModel,
			system_instruction: String(input.instructions ?? '').trim().slice(0, 4000),
			tool_ids: [...(input.tools ?? [])],
			app_ids: [...(input.apps ?? [])]
		};
	}

	#checkName(name) {
		const clean = String(name ?? '').trim();
		if (!clean) return 'Give it a name.';
		if (clean.length > 60) return 'Keep the name under 60 characters.';
		return '';
	}

	async createAgent(input) {
		const bad = this.#checkName(input.name);
		if (bad) return { ok: false, error: bad };
		const r = await call('/agents/', { method: 'POST', body: this.#agentBody(input) });
		if (!r.ok) return { ok: false, error: r.error };
		const agent = agentFromApi(r.data);
		this.agents = [agent, ...this.agents];
		return { ok: true, agent };
	}

	async updateAgent(id, input) {
		const bad = this.#checkName(input.name);
		if (bad) return { ok: false, error: bad };
		const r = await call(`/agents/${id}/`, { method: 'PATCH', body: this.#agentBody(input) });
		if (!r.ok) return { ok: false, error: r.error };
		const agent = agentFromApi(r.data);
		this.agents = this.agents.map((a) => (a.id === id ? agent : a));
		return { ok: true, agent };
	}

	async deleteAgent(id) {
		const r = await call(`/agents/${id}/`, { method: 'DELETE' });
		if (!r.ok) return { ok: false, error: r.error };
		this.agents = this.agents.filter((a) => a.id !== id);
		this.getRuns(); // the server cancelled its running tasks
		return { ok: true };
	}

	/** Start (true) or stop (false) an agent. Stopping cancels whatever it is running. */
	async setEnabled(id, enabled) {
		const r = await call(`/agents/${id}/`, { method: 'PATCH', body: { is_active: enabled } });
		if (!r.ok) return { ok: false, error: r.error };
		this.agents = this.agents.map((a) => (a.id === id ? agentFromApi(r.data) : a));
		if (!enabled) this.getRuns();
		return { ok: true };
	}

	// ---------------------------------------------------------------- runs

	async startRun(agentId, task) {
		const agent = this.agents.find((a) => a.id === agentId);
		if (!agent) return { ok: false, error: 'Pick an agent.' };
		const title = String(task ?? '').trim();
		if (!title) return { ok: false, error: 'Describe what the agent should do.' };
		if (title.length > 200) return { ok: false, error: 'Keep the task under 200 characters.' };

		// the server enforces "agent stopped" and the concurrency limit and says why in `detail`
		const r = await call('/runs/', { method: 'POST', body: { agent: agentId, task: title } });
		if (!r.ok) return { ok: false, error: r.error };
		const run = runFromApi(r.data);
		this.runs = [run, ...this.runs];
		this.getLogs();
		return { ok: true, run };
	}

	async cancelRun(id) {
		const r = await call(`/runs/${id}/cancel/`, { method: 'POST' });
		if (r.ok) {
			this.runs = this.runs.map((x) => (x.id === id ? runFromApi(r.data) : x));
			Promise.all([this.getLogs(), this.getAnalytics()]);
		}
		return r;
	}

	async cancelAll() {
		const r = await call('/runs/cancel-all/', { method: 'POST' });
		if (r.ok) {
			await Promise.all([this.getRuns(), this.getLogs(), this.getAnalytics()]);
		}
		return r;
	}

	// ---------------------------------------------------------------- tools

	async createTool(input) {
		const bad = this.#checkName(input.name);
		if (bad) return { ok: false, error: bad };
		const r = await call('/tools/', {
			method: 'POST',
			body: {
				title: String(input.name).trim(),
				description: String(input.description ?? '').trim().slice(0, 200),
				type: input.type === 'http' ? 'http' : 'prompt',
				endpoint: input.type === 'http' ? String(input.endpoint ?? '').trim() : ''
			}
		});
		if (!r.ok) return { ok: false, error: r.error };
		const tool = toolFromApi(r.data);
		this.tools = [...this.tools, tool];
		return { ok: true, tool };
	}

	async toggleTool(id) {
		const tool = this.tools.find((t) => t.id === id);
		if (!tool) return { ok: false, error: 'Tool not found.' };
		const r = await call(`/tools/${id}/`, { method: 'PATCH', body: { is_active: !tool.enabled } });
		if (r.ok) this.tools = this.tools.map((t) => (t.id === id ? toolFromApi(r.data) : t));
		return r;
	}

	async deleteTool(id) {
		const tool = this.tools.find((t) => t.id === id);
		if (!tool || tool.builtin) return { ok: false, error: 'Built-in tools cannot be deleted.' };
		const r = await call(`/tools/${id}/`, { method: 'DELETE' });
		if (r.ok) {
			this.tools = this.tools.filter((t) => t.id !== id);
			this.agents = this.agents.map((a) => ({ ...a, tools: a.tools.filter((t) => t !== id) }));
		}
		return r;
	}

	/** Run a tool by hand with some input. */
	async useTool(id, input) {
		const text = String(input ?? '').trim();
		if (!text) return { ok: false, error: 'Enter some input first.' };
		const r = await call(`/tools/${id}/test/`, { method: 'POST', body: { input: text } });
		if (!r.ok) return { ok: false, error: r.error };
		this.tools = this.tools.map((t) => (t.id === id ? { ...t, uses: t.uses + 1 } : t));
		return { ok: true, output: r.data?.output ?? '' };
	}

	// ---------------------------------------------------------------- apps & APIs

	/** For API-key apps pass { key }. The key goes to the server once; only a masked hint returns. */
	async connectApp(id, { key = '' } = {}) {
		const app = this.apps.find((a) => a.id === id);
		if (!app) return { ok: false, error: 'App not found.' };
		const clean = String(key).trim();
		if (app.kind === 'apikey' && clean.length < 8) return { ok: false, error: 'Paste the API key (at least 8 characters).' };
		const r = await call(`/apps/${id}/connect/`, { method: 'POST', body: app.kind === 'apikey' ? { key: clean } : {} });
		if (!r.ok) return { ok: false, error: r.error };
		// OAuth apps: the server may answer { authorize_url } to redirect the user to the provider
		if (r.data?.authorize_url && browser) {
			window.location.href = r.data.authorize_url;
			return { ok: true, redirected: true };
		}
		this.apps = this.apps.map((a) => (a.id === id ? appFromApi(r.data) : a));
		return { ok: true };
	}

	async disconnectApp(id) {
		const r = await call(`/apps/${id}/disconnect/`, { method: 'POST' });
		if (r.ok) {
			this.apps = this.apps.map((a) => (a.id === id ? appFromApi(r.data) : a));
			this.agents = this.agents.map((a) => ({ ...a, apps: a.apps.filter((x) => x !== id) }));
		}
		return r;
	}

	async addCustomApi({ name, baseUrl, key }) {
		const bad = this.#checkName(name);
		if (bad) return { ok: false, error: bad };
		const clean = String(key ?? '').trim();
		if (clean.length < 8) return { ok: false, error: 'Paste the API key (at least 8 characters).' };
		const r = await call('/apps/', {
			method: 'POST',
			body: { name: String(name).trim(), base_url: String(baseUrl ?? '').trim(), key: clean }
		});
		if (!r.ok) return { ok: false, error: r.error };
		this.apps = [...this.apps, appFromApi(r.data)];
		return { ok: true };
	}

	async removeApp(id) {
		const app = this.apps.find((a) => a.id === id);
		if (!app?.custom) return { ok: false, error: 'Only custom APIs can be removed.' };
		const r = await call(`/apps/${id}/`, { method: 'DELETE' });
		if (r.ok) {
			this.apps = this.apps.filter((a) => a.id !== id);
			this.agents = this.agents.map((a) => ({ ...a, apps: a.apps.filter((x) => x !== id) }));
		}
		return r;
	}

	// ---------------------------------------------------------------- logs, settings

	async markSeen() {
		const r = await call('/logs/seen/', { method: 'POST' });
		this.seenAt = r.ok ? (ms(r.data?.seen_at) ?? Date.now()) : Date.now();
		return r;
	}

	async clearLogs() {
		const r = await call('/logs/', { method: 'DELETE' });
		if (r.ok) {
			this.logs = [];
			this.seenAt = Date.now();
		}
		return r;
	}

	// async updateSettings(patch) {
	// 	const max = Math.round(Number(patch.maxConcurrent));
	// 	const r = await call('/settings/', {
	// 		method: 'PUT',
	// 		body: {
	// 			default_model: String(patch.defaultModel ?? '').trim() || this.settings.defaultModel,
	// 			max_concurrent: Number.isFinite(max) ? Math.min(10, Math.max(1, max)) : this.settings.maxConcurrent,
	// 			notifications: Boolean(patch.notifications)
	// 		}
	// 	});
	// 	if (r.ok) this.settings = settingsFromApi(r.data);
	// 	return r;
	// }

	async updateSettings(patch){
		const max = Math.round(Number(patch.maxConcurrent))
		const res = await fetch('http://127.0.0.1:8000/api/agent/settings/', {
			method: 'PUT',
			headers: {'Content-type': 'application/json'},
			credentials: "include",
			body: JSON.stringify({
				default_model: String(patch.defaultModel ?? '').trim() || this.settings.defaultModel,
				max_concurrent: Number.isFinite(max) ? Math.min(10, Math.max(1, max)) : this.settings.maxConcurrent,
				notifications: Boolean(patch.notifications)
			})
		});

		if(!res.ok) throw new Error("An error occured")
		
		const data = await res.json()
		this.settings = settingsFromApi(data)
		return res
	}
}

export const agentsStore = new AgentsStore();
