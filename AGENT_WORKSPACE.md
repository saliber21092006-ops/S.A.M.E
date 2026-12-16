# S.A.M.E Agent Workspace

The agent workspace is a modular Svelte 5 feature under `/agent`.

## Structure

- `src/routes/agent/+layout.svelte` — persistent agent navigation and workspace shell.
- `src/routes/agent/+layout.server.js` — authentication guard using the existing `access` cookie and Django user endpoint.
- `src/routes/agent/+page.svelte` — dashboard composition only.
- `src/routes/agent/{agents,tasks,tools,apps,analytics,monitoring,logs,settings}` — feature routes.
- `src/lib/agent/components/` — reusable dashboard, management and icon components.
- `src/lib/agent/stores/` — separate agent, task, tool, integration and activity store interfaces over a shared persistence layer.
- `src/lib/agent/services/agent-api.js` — opt-in Django REST adapter.

## Current persistence and execution boundary

The workspace currently persists its configuration and activity in browser `localStorage`. This makes the UI usable without inventing backend endpoints that are not present in the supplied project. Task creation currently queues a local task record; cancellation updates that local record. It does **not** execute or cancel a Python orchestrator task yet. Connected-app toggles are interface state only and do not perform OAuth or store credentials.

To enable the REST adapter, set `PUBLIC_AGENT_API_ENABLED=true` in the frontend environment and implement the endpoint contract in `src/lib/agent/services/agent-api.js` on Django. Do not expose provider API secrets to the browser. OAuth callbacks, credentials, task execution, cancellation, SSE/WebSocket progress, and analytics aggregation must be server-side.

## Suggested Django endpoint contract

- `GET/POST /api/agents/`, `GET/PATCH/DELETE /api/agents/{id}/`
- `GET/POST /api/agent-tasks/`, `POST /api/agent-tasks/run/`, `POST /api/agent-tasks/{id}/cancel/`
- `GET/POST /api/agent-tools/`, `PATCH/DELETE /api/agent-tools/{id}/`
- `GET/POST /api/connected-apps/` and provider-specific connect/disconnect flows

The API service is intentionally not enabled by default because these endpoints do not exist in the supplied backend contract yet.
