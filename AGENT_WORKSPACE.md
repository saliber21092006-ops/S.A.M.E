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




# Agents dashboard API contract

Base: `/api/agent/` (all endpoints need the logged-in user's cookie, every query is scoped to `request.user`).
Lists may be a plain array or DRF-paginated `{results: [...]}`; the store accepts both.
Errors: any non-2xx with `{"detail": "message"}` (or DRF field errors). The `detail` text is shown to the user as is.
Times are ISO-8601 strings. IDs are UUIDs.

## Agents  (`Agent` model; GET already exists)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/agents/` | | `[Agent]` |
| POST | `/agents/` | `agent_name, agent_description, icon, model_name, system_instruction, tool_ids[], app_ids[]` | `Agent` (201) |
| PATCH | `/agents/<id>/` | any of the above, or `{is_active: bool}` to start/stop | `Agent` |
| DELETE | `/agents/<id>/` | | 204. Cancels its running tasks first |

`Agent` = `id, agent_name, agent_description, icon, model_name, system_instruction, tool_ids[], app_ids[], is_active, created_at, done_count, failed_count`
Stopping (`is_active=false`) must cancel that agent's running tasks. Duplicate name for the same user -> 400.

## Tools  (`AgentTool` model; GET already exists)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/tools/` | | `[Tool]` (built-ins + the user's own) |
| POST | `/tools/` | `name, description, type: "http"\|"prompt", endpoint` | `Tool` (201). http needs a valid http(s) `endpoint` |
| PATCH | `/tools/<id>/` | `{is_active: bool}` | `Tool` |
| DELETE | `/tools/<id>/` | | 204. 403 for built-ins. Also removes it from agents |
| POST | `/tools/<id>/test/` | `{input: string}` | `{output: string}`. Runs the tool once, counts a use |

`Tool` = `id, name, description, icon, type ("builtin"|"http"|"prompt"), endpoint, is_builtin, is_active, uses`

## Apps & APIs  (new `ConnectedApp` model: user, name, description, kind, base_url, custom, encrypted_key, key_hint, connected_at)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/apps/` | | `[App]` (catalog + the user's custom APIs, with this user's connection state) |
| POST | `/apps/` | `name, base_url, key` (custom API) | `App` (201) |
| POST | `/apps/<id>/connect/` | `{key}` for kind=apikey, `{}` for oauth | `App`; for oauth may return `{authorize_url}` |
| POST | `/apps/<id>/disconnect/` | | `App`. Also detaches it from the user's agents |
| DELETE | `/apps/<id>/` | | 204. Custom APIs only |

`App` = `id, name, description, kind ("apikey"|"oauth"), connected, key_hint ("••••a41f"), connected_at, custom, base_url`
Store keys encrypted server-side; never return them.

## Runs  (dashboard tasks; back them with `AgentTaskRecord` so `task_id` links to `/api/chat/tasks/<task_id>/events/`)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/runs/?limit=200&status=` | | `[Run]` newest first |
| POST | `/runs/` | `{agent: <id>, task: string}` | `Run` (201). Starts the agent in a background thread. 409 if agent stopped, 429 if over `max_concurrent` (message in `detail`) |
| POST | `/runs/<id>/cancel/` | | `Run`. Uses `active_tasks.cancel(...)` |
| POST | `/runs/cancel-all/` | | `{cancelled: n}` |

`Run` = `id, agent, agent_name, title, progress (0-100), status ("running"|"completed"|"failed"|"cancelled"), started_at, ended_at, task_id`
`progress`: derive it from the task events (e.g. step n of max_steps, or `tool_progress.data.progress`). It is polled every 2s while any run is running.

## Logs  (new `ActivityLog`: user, level, source, message, created_at)
| Method | Path | Returns |
|---|---|---|
| GET | `/logs/?limit=300` | `[{id, created_at, level ("info"\|"success"\|"warn"\|"error"), source, message}]` newest first |
| POST | `/logs/seen/` | `{seen_at}` (stores it as `logs_seen_at` in settings) |
| DELETE | `/logs/` | 204. Also sets `logs_seen_at` to now |

The server writes log rows itself (agent created/stopped, run started/finished/failed/cancelled, tool created, app connected...).

## Analytics
`GET /analytics/?days=90&tz=Africa/Lagos` ->
```json
{ "days": [{"date": "2026-12-17", "tasks": 12, "ok": 11, "cancelled": 1, "minutes": 9}],
  "totals": {"runtime_seconds": 175000, "avg_seconds": 38, "archived_done": 0} }
```
`date` is a local day in the given `tz`; `tasks` = finished runs that day (ok + failed + cancelled). Aggregate from run rows (no need to store daily rows).
`archived_done` = completed runs of agents that were deleted.

## Settings  (new `AgentSettings`, one row per user)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/settings/` | | `{default_model, max_concurrent, notifications, logs_seen_at}` |
| PUT | `/settings/` | `{default_model, max_concurrent (1-10), notifications}` | same shape |

## Already exist (chat app)
`GET /api/chat/tasks/<task_id>/events/` (run detail / steps), `POST /api/chat/tasks/<task_id>/cancel/`.

 