/**
 * Agent platform state.
 *
 * DEMO MODE: there are no agent endpoints on the backend yet, so everything here lives in the
 * browser (seed data + localStorage) and runs are simulated with a timer. When your Django API
 * exists, replace the bodies of the action methods below with apiFetcher() calls and fill the
 * arrays from GET endpoints. The pages only talk to this class, so they don't need to change.
 *
 * Never put real API keys in here: keys must be sent to the backend and stored there.
 */

// import { browser } from '$app/environment';
import { apiFetcher } from '#lib/api.js';
import { browser } from '$app/env';
import { AGENT_ICONS, calculate, dayKey, pctChange, seededRandom } from './format.js';

const KEY = 'same:agents:v1';
const DAY = 86_400_000;
const MAX_LOGS = 300;
const MAX_RUNS = 200;

const uid = () => crypto.randomUUID();
const snap = (value) => $state.snapshot(value);
const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);

function isHttpUrl(value) {
	try {
		const url = new URL(String(value).trim());
		return url.protocol === 'https:' || url.protocol === 'http:';
	} catch {
		return false;
	}
}

function seedHistory(now) {
	const rand = seededRandom(7);
	const out = [];
	for (let i = 29; i >= 0; i--) {
		const d = new Date(now);
		d.setHours(12, 0, 0, 0);
		d.setDate(d.getDate() - i);
		const tasks = 40 + Math.floor(rand() * 45) + Math.round((29 - i) * 0.8);
		const success = 0.9 + rand() * 0.08;
		out.push({
			date: dayKey(d.getTime()),
			tasks,
			ok: Math.round(tasks * success),
			cancelled: Math.floor(rand() * 4),
			minutes: Math.round(tasks * (0.8 + rand() * 0.8))
		});
	}
	return out;
}

function seedData(now = Date.now()) {
	const m = 60_000;
	const agent = (id, name, description, icon, enabled, done, failed, tools, apps, age) => ({
		id,
		name,
		description,
		icon,
		model: 'qwen3:1.7b',
		instructions: '',
		tools,
		apps,
		enabled,
		createdAt: now - age * DAY,
		done,
		failed
	});

	// const agent = (id, agent_name, agent_description, icon, system_instruction, enabled, done, failed, agent_tools, apps, age, created_at) => ({
	// 	id,
	// 	name: agent_name,
	// 	description: agent_description,
	// 	icon,
	// 	model: 'qwen3:1.7b',
	// 	instructions: system_instruction,
	// 	tools: agent_tools,
	// 	apps,
	// 	enabled,
	// 	createdAt: created_at,
	// 	done,
	// 	failed
	// });
	const tool = (id, name, description, icon, uses) => ({ id, name, description, icon, type: 'builtin', endpoint: '', builtin: true, enabled: true, uses });
	const app = (id, name, description, kind, connected, hint = '') => ({
		id,
		name,
		description,
		kind,
		connected,
		keyHint: hint,
		connectedAt: connected ? now - 12 * DAY : null,
		custom: false,
		baseUrl: ''
	});

	const agents = [
		agent('a-math', 'Math Tutor Agent', 'Solve math problems & explain steps', 'calc', true, 120, 6, ['t-calc', 't-code'], [], 30),
		agent('a-research', 'Research Agent', 'Search & summarize information', 'search', true, 64, 3, ['t-search', 't-files'], ['app-google'], 24),
		agent('a-auto', 'Task Automator', 'Automate daily tasks & workflows', 'sliders', false, 33, 2, ['t-files', 't-code'], ['app-gmail', 'app-telegram'], 18),
		agent('a-biz', 'Business Assistant', 'Handle business operations', 'briefcase', true, 18, 1, ['t-data', 't-files'], ['app-notion'], 9),
		agent('a-write', 'Creative Writer', 'Generate content & ideas', 'pen', false, 12, 0, ['t-image'], ['app-openai'], 3)
	];
	agents[0].instructions = 'Teach step by step. Ask a guiding question before giving the answer.';

	return {
		v: 1,
		agents,
		tools: [
			tool('t-search', 'Web Search', 'Search the web for up-to-date information.', 'globe', 41),
			tool('t-code', 'Code Executor', 'Run short code snippets in a sandbox.', 'code', 27),
			tool('t-files', 'File Manager', 'Read, create and organise files.', 'folder', 19),
			tool('t-image', 'Image Analyzer', 'Describe and extract text from images.', 'image', 8),
			tool('t-data', 'Data Analyzer', 'Summarise tables and spot trends.', 'chart', 14),
			tool('t-calc', 'Calculator', 'Evaluate arithmetic expressions.', 'calc', 66)
		],
		apps: [
			app('app-openai', 'OpenAI', 'Language model API', 'apikey', true, '••••a41f'),
			app('app-google', 'Google', 'Search and Workspace', 'oauth', true),
			app('app-telegram', 'Telegram', 'Send and receive bot messages', 'apikey', true, '••••9c20'),
			app('app-gmail', 'Gmail', 'Read and draft email', 'oauth', true),
			app('app-github', 'GitHub', 'Repositories and issues', 'oauth', true),
			app('app-notion', 'Notion', 'Pages and databases', 'oauth', true),
			app('app-slack', 'Slack', 'Post to channels', 'oauth', false),
			app('app-discord', 'Discord', 'Bots and webhooks', 'apikey', false),
			app('app-drive', 'Google Drive', 'Files and folders', 'oauth', false),
			app('app-stripe', 'Stripe', 'Payments data', 'apikey', false),
			app('app-zapier', 'Zapier', 'Connect thousands of apps', 'apikey', false)
		],
		runs: [
			{ id: uid(), agentId: 'a-math', agentName: 'Math Tutor Agent', title: 'Solve quadratic equation', progress: 72, status: 'running', startedAt: now - 2 * m, endedAt: null, step: 100 / 40 },
			{ id: uid(), agentId: 'a-research', agentName: 'Research Agent', title: 'Analyzing market trends…', progress: 45, status: 'running', startedAt: now - 4 * m, endedAt: null, step: 100 / 55 },
			{ id: uid(), agentId: 'a-biz', agentName: 'Business Assistant', title: 'Generate sales report (PDF)', progress: 100, status: 'completed', startedAt: now - 7 * m, endedAt: now - 5 * m, step: 2 },
			{ id: uid(), agentId: 'a-research', agentName: 'Research Agent', title: 'Find sources on renewable energy', progress: 100, status: 'completed', startedAt: now - 15 * m, endedAt: now - 12 * m, step: 2 },
			{ id: uid(), agentId: 'a-write', agentName: 'Creative Writer', title: 'Draft a launch post', progress: 100, status: 'completed', startedAt: now - 22 * m, endedAt: now - 18 * m, step: 2 }
		],
		logs: [
			{ id: uid(), ts: now - 2 * m, level: 'info', source: 'Math Tutor Agent', message: 'Math Tutor Agent started a new task: Solve quadratic equation' },
			{ id: uid(), ts: now - 5 * m, level: 'success', source: 'Business Assistant', message: 'Report generated successfully (PDF)' },
			{ id: uid(), ts: now - 12 * m, level: 'info', source: 'Research Agent', message: 'Research Agent finished: Found 8 relevant sources' },
			{ id: uid(), ts: now - 18 * m, level: 'info', source: 'Creative Writer', message: 'Creative Writer created a draft post' }
		],
		history: seedHistory(now),
		settings: { defaultModel: 'qwen3:1.7b', maxConcurrent: 3, notifications: true },
		totals: { archivedDone: 0, runtimeSeconds: 48.6 * 3600, avgSeconds: 38 },
		seenAt: now - 10 * m
	};
}

export class AgentsStore {
	/** @type {any[]} */ agents = $state([]);
	/** @type {any[]} */ tools = $state([]);
	/** @type {any[]} */ apps = $state([]);
	/** @type {any[]} */ runs = $state([]);
	/** @type {any[]} */ logs = $state([]);
	/** @type {any[]} */ history = $state([]);
	settings = $state({ defaultModel: 'qwen3:1.7b', maxConcurrent: 3, notifications: true });
	totals = $state({ archivedDone: 0, runtimeSeconds: 0, avgSeconds: 38 });
	seenAt = $state(0);
	/** Ticks once a second so "2m ago" labels stay fresh. */
	now = $state(Date.now());
	ready = $state(false);

	/** @type {ReturnType<typeof setInterval> | null} */
	#timer = null;
	#saveAt = 0;

	/** Call once from the browser (the agents layout does). Loads saved data or the demo seed. */
	init() {
		if (!browser || this.ready) return;
		let saved = null;
		try {
			saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		} catch {
			/* corrupt or unavailable: start fresh */
		}
		this.#apply(saved?.v === 1 ? saved : seedData());
		this.ready = true;
		this.#timer = setInterval(() => this.#tick(), 1000);
	}

	#apply(data) {
		this.agents = data.agents;
		this.tools = data.tools;
		this.apps = data.apps;
		this.runs = data.runs;
		this.logs = data.logs;
		this.history = data.history;
		this.settings = { defaultModel: 'qwen3:1.7b', maxConcurrent: 3, notifications: true, ...data.settings };
		this.totals = { archivedDone: 0, runtimeSeconds: 0, avgSeconds: 38, ...data.totals };
		this.seenAt = data.seenAt ?? 0;
	}

	#save() {
		this.#saveAt = Date.now();
		if (!browser) return;
		try {
			localStorage.setItem(
				KEY,
				JSON.stringify({
					v: 1,
					agents: snap(this.agents),
					tools: snap(this.tools),
					apps: snap(this.apps),
					runs: snap(this.runs),
					logs: snap(this.logs),
					history: snap(this.history),
					settings: snap(this.settings),
					totals: snap(this.totals),
					seenAt: this.seenAt
				})
			);
		} catch {
			/* storage full or blocked: keep working in memory */
		}
	}

	/** @param {'info'|'success'|'warn'|'error'} level */
	#log(level, source, message) {
		this.logs.unshift({ id: uid(), ts: Date.now(), level, source, message });
		if (this.logs.length > MAX_LOGS) this.logs.length = MAX_LOGS;
	}

	#today() {
		const key = dayKey();
		let row = this.history.find((h) => h.date === key);
		if (!row) {
			this.history.push({ date: key, tasks: 0, ok: 0, cancelled: 0, minutes: 0 });
			if (this.history.length > 90) this.history.splice(0, this.history.length - 90);
			row = this.history[this.history.length - 1];
		}
		return row;
	}

	#tick() {
		const now = Date.now();
		this.now = now;
		let changed = false;
		for (const run of this.runs) {
			if (run.status !== 'running') continue;
			run.progress = Math.min(100, run.progress + run.step * (0.6 + Math.random() * 0.8));
			changed = true;
			if (run.progress >= 100) this.#finish(run, now);
		}
		if (changed && now - this.#saveAt > 3000) this.#save();
	}

	#finish(run, now) {
		const agent = this.agents.find((a) => a.id === run.agentId);
		const ok = Math.random() < 0.93;
		const seconds = (now - run.startedAt) / 1000;

		run.status = ok ? 'completed' : 'failed';
		run.progress = ok ? 100 : Math.round(run.progress);
		run.endedAt = now;

		this.totals.runtimeSeconds += seconds;
		this.totals.avgSeconds = Math.round((this.totals.avgSeconds * 0.9 + seconds * 0.1) * 10) / 10;
		if (agent) {
			if (ok) agent.done++;
			else agent.failed++;
		}
		const today = this.#today();
		today.tasks++;
		if (ok) today.ok++;
		today.minutes += Math.round(seconds / 60);

		this.#log(ok ? 'success' : 'error', run.agentName, ok ? `${run.agentName} finished: ${run.title}` : `${run.agentName} failed: ${run.title}`);
		this.#save();
	}

	// ------------- DB LOADS ----------
	// ===============================================================================
	async getAgents(){
		try{
			const res = await apiFetcher('/api/agent/agents/', {method: 'GET'})

			if(!res.ok){
				let error = await res.json()
				throw new Error(`An error occured: ${error.detail}`)
			}

			const data = await res.json()
			this.agents = data
			this.#save()
		}
		catch(err){
			console.error("Error:", err)
		}
	}

	// =================================================================================
	// =================================================================================

	// ---------- reads ----------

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
	 * Daily rows for the last `n` days (oldest first), with gaps filled.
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
		const rows = this.range(n);
		const tasks = sum(rows, (r) => r.tasks);
		const ok = sum(rows, (r) => r.ok);
		const cancelled = sum(rows, (r) => r.cancelled);
		return {
			tasks,
			success: tasks ? Math.round((ok / tasks) * 100) : 0,
			completion: tasks ? Math.round(((tasks - cancelled) / tasks) * 100) : 0,
			hours: sum(rows, (r) => r.minutes) / 60,
			avgSeconds: this.totals.avgSeconds
		};
	}

	/** Numbers for the four stat cards on the dashboard. */
	get stats() {
		const rows = this.range(14);
		const last = rows.slice(7);
		const before = rows.slice(0, 7);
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

	// ---------- agents ----------

	#checkName(name, list, exceptId = null) {
		const clean = String(name ?? '').trim();
		if (!clean) return 'Give it a name.';
		if (clean.length > 60) return 'Keep the name under 60 characters.';
		if (list.some((x) => x.id !== exceptId && x.name.toLowerCase() === clean.toLowerCase())) return `“${clean}” already exists.`;
		return '';
	}

	createAgent(input) {
		const error = this.#checkName(input.name, this.agents);
		if (error) return { ok: false, error };
		const agent = {
			id: uid(),
			name: input.name.trim(),
			description: String(input.description ?? '').trim().slice(0, 140),
			icon: AGENT_ICONS.includes(input.icon) ? input.icon : 'bot',
			model: String(input.model ?? '').trim() || this.settings.defaultModel,
			instructions: String(input.instructions ?? '').trim().slice(0, 4000),
			tools: [...(input.tools ?? [])],
			apps: [...(input.apps ?? [])],
			enabled: true,
			createdAt: Date.now(),
			done: 0,
			failed: 0
		};
		this.agents.push(agent);
		this.#log('info', agent.name, `Agent created: ${agent.name}`);
		this.#save();
		return { ok: true, agent };
	}

	updateAgent(id, input) {
		const agent = this.agents.find((a) => a.id === id);
		if (!agent) return { ok: false, error: 'Agent not found.' };
		const error = this.#checkName(input.name, this.agents, id);
		if (error) return { ok: false, error };
		agent.name = input.name.trim();
		agent.description = String(input.description ?? '').trim().slice(0, 140);
		if (AGENT_ICONS.includes(input.icon)) agent.icon = input.icon;
		agent.model = String(input.model ?? '').trim() || this.settings.defaultModel;
		agent.instructions = String(input.instructions ?? '').trim().slice(0, 4000);
		agent.tools = [...(input.tools ?? [])];
		agent.apps = [...(input.apps ?? [])];
		this.#log('info', agent.name, `Agent updated: ${agent.name}`);
		this.#save();
		return { ok: true, agent };
	}

	deleteAgent(id) {
		const agent = this.agents.find((a) => a.id === id);
		if (!agent) return;
		this.#cancelWhere((r) => r.agentId === id);
		this.totals.archivedDone += agent.done;
		this.agents = this.agents.filter((a) => a.id !== id);
		this.#log('warn', 'System', `Agent deleted: ${agent.name}`);
		this.#save();
	}

	/** Start (true) or stop (false) an agent. Stopping cancels whatever it is running. */
	setEnabled(id, enabled) {
		const agent = this.agents.find((a) => a.id === id);
		if (!agent || agent.enabled === enabled) return;
		agent.enabled = enabled;
		if (!enabled) this.#cancelWhere((r) => r.agentId === id);
		this.#log('info', agent.name, `${agent.name} ${enabled ? 'started' : 'stopped'}`);
		this.#save();
	}

	// ---------- runs ----------

	startRun(agentId, task) {
		const agent = this.agents.find((a) => a.id === agentId);
		if (!agent) return { ok: false, error: 'Pick an agent.' };
		if (!agent.enabled) return { ok: false, error: `${agent.name} is stopped. Start it first.` };
		const title = String(task ?? '').trim();
		if (!title) return { ok: false, error: 'Describe what the agent should do.' };
		if (title.length > 200) return { ok: false, error: 'Keep the task under 200 characters.' };
		if (this.activeRuns.length >= this.settings.maxConcurrent) {
			return { ok: false, error: `Limit reached: ${this.settings.maxConcurrent} runs at once. Cancel one or raise the limit in Settings.` };
		}
		const run = {
			id: uid(),
			agentId,
			agentName: agent.name,
			title,
			progress: 0,
			status: 'running',
			startedAt: Date.now(),
			endedAt: null,
			step: 100 / (20 + Math.random() * 25) // finishes in 20–45 s (demo)
		};
		this.runs.unshift(run);
		if (this.runs.length > MAX_RUNS) this.runs.length = MAX_RUNS;
		this.#log('info', agent.name, `${agent.name} started a new task: ${title}`);
		this.#save();
		return { ok: true, run };
	}

	#cancelWhere(match) {
		const now = Date.now();
		for (const run of this.runs) {
			if (run.status !== 'running' || !match(run)) continue;
			run.status = 'cancelled';
			run.endedAt = now;
			const seconds = (now - run.startedAt) / 1000;
			this.totals.runtimeSeconds += seconds;
			const today = this.#today();
			today.tasks++;
			today.cancelled++;
			today.minutes += Math.round(seconds / 60);
			this.#log('warn', run.agentName, `Cancelled: ${run.title}`);
		}
	}

	cancelRun(id) {
		this.#cancelWhere((r) => r.id === id);
		this.#save();
	}

	cancelAll() {
		this.#cancelWhere(() => true);
		this.#save();
	}

	// ---------- tools ----------

	createTool(input) {
		const error = this.#checkName(input.name, this.tools);
		if (error) return { ok: false, error };
		const type = input.type === 'http' ? 'http' : 'prompt';
		const endpoint = String(input.endpoint ?? '').trim();
		if (type === 'http' && !isHttpUrl(endpoint)) return { ok: false, error: 'Enter a valid http(s) endpoint URL.' };
		const tool = {
			id: uid(),
			name: input.name.trim(),
			description: String(input.description ?? '').trim().slice(0, 200),
			icon: type === 'http' ? 'link' : 'sparkle',
			type,
			endpoint: type === 'http' ? endpoint : '',
			builtin: false,
			enabled: true,
			uses: 0
		};
		this.tools.push(tool);
		this.#log('info', 'System', `Tool created: ${tool.name}`);
		this.#save();
		return { ok: true, tool };
	}

	toggleTool(id) {
		const tool = this.tools.find((t) => t.id === id);
		if (!tool) return;
		tool.enabled = !tool.enabled;
		this.#save();
	}

	deleteTool(id) {
		const tool = this.tools.find((t) => t.id === id);
		if (!tool || tool.builtin) return;
		this.tools = this.tools.filter((t) => t.id !== id);
		for (const agent of this.agents) agent.tools = agent.tools.filter((t) => t !== id);
		this.#log('warn', 'System', `Tool deleted: ${tool.name}`);
		this.#save();
	}

	/** Try a tool by hand. Demo: only the Calculator really computes; the rest return a sample. */
	async useTool(id, input) {
		const tool = this.tools.find((t) => t.id === id);
		if (!tool) return { ok: false, error: 'Tool not found.' };
		if (!tool.enabled) return { ok: false, error: `${tool.name} is turned off.` };
		const text = String(input ?? '').trim();
		if (!text) return { ok: false, error: 'Enter some input first.' };

		await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 600));

		let output;
		if (tool.id === 't-calc') {
			const value = calculate(text);
			if (value === null) return { ok: false, error: 'That is not a valid arithmetic expression.' };
			output = `${text} = ${value}`;
		} else if (tool.type === 'http') {
			output = `Demo only, no request was sent.\nA real run would POST your input to:\n${tool.endpoint}`;
		} else {
			output = `Demo output from ${tool.name} for:\n“${text.slice(0, 120)}”`;
		}
		tool.uses++;
		this.#log('info', 'System', `Tool used: ${tool.name}`);
		this.#save();
		return { ok: true, output };
	}

	// ---------- apps & APIs ----------

	/** For API-key apps pass { key }. Only a masked hint is kept in the browser. */
	connectApp(id, { key = '' } = {}) {
		const app = this.apps.find((a) => a.id === id);
		if (!app) return { ok: false, error: 'App not found.' };
		const clean = String(key).trim();
		if (app.kind === 'apikey' && clean.length < 8) return { ok: false, error: 'Paste the API key (at least 8 characters).' };
		app.connected = true;
		app.connectedAt = Date.now();
		app.keyHint = app.kind === 'apikey' ? `••••${clean.slice(-4)}` : '';
		this.#log('success', 'System', `Connected ${app.name}`);
		this.#save();
		return { ok: true };
	}

	disconnectApp(id) {
		const app = this.apps.find((a) => a.id === id);
		if (!app) return;
		app.connected = false;
		app.connectedAt = null;
		app.keyHint = '';
		for (const agent of this.agents) agent.apps = agent.apps.filter((a) => a !== id);
		this.#log('warn', 'System', `Disconnected ${app.name}`);
		this.#save();
	}

	addCustomApi({ name, baseUrl, key }) {
		const error = this.#checkName(name, this.apps);
		if (error) return { ok: false, error };
		if (!isHttpUrl(baseUrl)) return { ok: false, error: 'Enter a valid http(s) base URL.' };
		const clean = String(key ?? '').trim();
		if (clean.length < 8) return { ok: false, error: 'Paste the API key (at least 8 characters).' };
		this.apps.push({
			id: uid(),
			name: name.trim(),
			description: new URL(baseUrl.trim()).host,
			kind: 'apikey',
			connected: true,
			keyHint: `••••${clean.slice(-4)}`,
			connectedAt: Date.now(),
			custom: true,
			baseUrl: baseUrl.trim()
		});
		this.#log('success', 'System', `Connected custom API: ${name.trim()}`);
		this.#save();
		return { ok: true };
	}

	removeApp(id) {
		const app = this.apps.find((a) => a.id === id);
		if (!app?.custom) return;
		this.apps = this.apps.filter((a) => a.id !== id);
		for (const agent of this.agents) agent.apps = agent.apps.filter((a) => a !== id);
		this.#log('warn', 'System', `Removed API: ${app.name}`);
		this.#save();
	}

	// ---------- logs, settings ----------

	markSeen() {
		this.seenAt = Date.now();
		this.#save();
	}

	clearLogs() {
		this.logs = [];
		this.seenAt = Date.now();
		this.#save();
	}

	updateSettings(patch) {
		const max = Math.round(Number(patch.maxConcurrent));
		this.settings = {
			defaultModel: String(patch.defaultModel ?? '').trim() || this.settings.defaultModel,
			maxConcurrent: Number.isFinite(max) ? Math.min(10, Math.max(1, max)) : this.settings.maxConcurrent,
			notifications: Boolean(patch.notifications)
		};
		this.#save();
	}

	resetDemo() {
		this.#apply(seedData());
		this.#save();
	}
}

export const agentsStore = new AgentsStore();
