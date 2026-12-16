// The agents area keeps its state in the browser for now (see lib/agents/agents.svelte.js),
// so it is rendered on the client only. This also avoids hydration mismatches for "2m ago" labels.
export const ssr = false;
