import { agentsStore as store } from './agents.svelte.js';

/**
 * Which dialog is open, plus a toast message. AgentShell renders every dialog once,
 * so any page can open one with e.g. `ui.agentForm = { agent: null }`.
 */
class AgentsUI {
	/** @type {{ agent: any | null } | null} create (agent null) or edit an agent */
	agentForm = $state(null);
	/** @type {{ agentId: string | null } | null} */
	runForm = $state(null);
	toolForm = $state(false);
	/** @type {string | null} id of the tool being tried */
	toolTest = $state(null);
	/** @type {{ appId: string | null } | null} appId null = add a custom API */
	appForm = $state(null);
	/** @type {{ title: string, message: string, confirmLabel?: string, onconfirm: () => void } | null} */
	confirm = $state(null);
	toastMessage = $state('');

	/** @type {ReturnType<typeof setTimeout> | undefined} */
	#toastTimer;

	toast(message) {
		this.toastMessage = message;
		clearTimeout(this.#toastTimer);
		this.#toastTimer = setTimeout(() => (this.toastMessage = ''), 3200);
	}

	/** Menu entries shared by every place that lists an agent. */
	agentActions(agent) {
		const status = store.statusOf(agent);
		return [
			...(agent.enabled ? [{ label: 'Run a task', icon: 'play', onclick: () => (this.runForm = { agentId: agent.id }) }] : []),
			{
				label: agent.enabled ? 'Stop agent' : 'Start agent',
				icon: agent.enabled ? 'stop' : 'play',
				onclick: () => {
					store.setEnabled(agent.id, !agent.enabled);
					this.toast(`${agent.name} ${agent.enabled ? 'started' : 'stopped'}`);
				}
			},
			{ label: 'Edit', icon: 'pen', onclick: () => (this.agentForm = { agent }) },
			{
				label: 'Delete',
				icon: 'trash',
				danger: true,
				onclick: () =>
					(this.confirm = {
						title: `Delete ${agent.name}?`,
						message:
							status === 'running'
								? 'Its running tasks will be cancelled. This cannot be undone.'
								: 'This cannot be undone.',
						confirmLabel: 'Delete',
						onconfirm: () => {
							store.deleteAgent(agent.id);
							this.toast('Agent deleted');
						}
					})
			}
		];
	}
}

export const ui = new AgentsUI();
