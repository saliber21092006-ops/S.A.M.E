<script>
	import AgentShell from '#lib/agents/AgentShell.svelte';

	let { data, children } = $props();
</script>

<svelte:head>
	<title>S.A.M.E - Agents</title>
</svelte:head>

<AgentShell user={data.user}>
	{@render children()}
</AgentShell>
