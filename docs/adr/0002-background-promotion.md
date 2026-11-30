---
status: accepted
---

# A running tool call can be promoted to the background, and its result returns as user content

The loop blocks on the tool round. A user who starts `npm test` cannot talk to the agent until it ends, and Esc rolls back the whole turn. We now let any opted-in tool call move to the background while it runs. The turn continues at once. Core closes the call with one handle `tool_result` in the next message, and the real result comes later as a `job-result` block in user content. Core stays small: it referees and does not own jobs. A job service plugin (`ma-jobs`) owns them. The design is approved as revision 6 of [the proposal](../../minimal-agent-cli/research/background-promotion/PROPOSAL.md). That research folder is gitignored in the cli repo, so this ADR is self-contained. The proposal adds file and line detail only.

## Context

- The turn waits on `runToolCalls`. One turn-wide `AbortSignal` reaches every call. There is no per-call controller, and a wave slot is released only at the `ran` gate (ADR 0001).
- Providers pair calls and results strictly. Each `tool_use` needs exactly one `tool_result`, in the next user message. Anthropic Messages returns 400 for an unpaired or misplaced result. OpenAI Chat rejects a tool message that does not follow its call. OpenAI Responses rejects an output with no matching call. Gemini requires equal counts of call and response parts. Ollama gives no error, but the model behavior is undefined. So a second result or a late result cannot carry the answer.
- Our restore code agrees with the providers. It drops an assistant turn whose calls lack results, and it drops results whose id is not live. A late result is lost on resume, and a duplicate fails the next send.
- Bash lives in core. `BackgroundRun` lives in `ma-bg`, with its own detached runner, log format and env. The two tools do the same work in two code paths.
- The input queue is text only, and only the CLI host loop starts a run while idle. Web, ACP and headless runs have no queue file.

## Decision

### Per-call control

- Core makes one `CallControl` per call at admission. It has two channels: `abort` (this call only) and `promote`. The abort signal follows the turn signal until promote. Then core removes that link, so Esc does not kill the job.
- The race lives in the tool-round pipeline, after `tool.willInvoke`, approval and admission, and before the `ran` gate. It does not live in `runToolCalls`, which cannot see approval or free a slot.
- Triggers are `user`, `policy` (auto-promote timer) and `model` (`background: true` on a tool that allows it). All call the same path. The public entry is `AgentCore.promoteToolCall(callId)`. It is async: a refusal settles at once, and an accepted request settles when the race of the call ends (`ok` with the job id after the adopter took the call and the handle is on disk, else `already-settled` or `no-background-port`).
- A refusal is only `unknown-call`, `not-running`, `not-promotable`, `no-background-port` or `already-settled`. Never a count, time or resource reason. `adopt` has no refusal.

### Settle on promote, one handle

- At promote, core releases the run slot, detaches the wave gates from the running promise and hands the promise to a `BackgroundPort`. The tool handler promise always resolves with the final result, never with a handle.
- Core writes one honest handle `tool_result` in the call's normal call-order slot. The handle record is saved at promote time, as ONE line with a `promoted { jobId, trigger }` field, so a crash keeps the handle and the mark together. A resume keeps a cut-off tool round that has a promoted call, also in round 1 with no round checkpoint, and the next run closes the other calls of that round. The handle says who moved the call, the job id, the elapsed time, that the result arrives by itself, and not to poll. It is not an error, because models retry errored calls and run the work twice.
- If the tool ends between the promote request and `adopt`, the real result wins.

### Pairing invariant

- In every outgoing request, each `tool_use_id` has exactly one `tool_result`, in the next user message. No result exists for an id that is not in the previous assistant message.
- `enforceToolPairing(messages)` runs before the request goes to the model port, after history repair, and before a compaction summary request. With `MINIMAL_AGENT_DEBUG_PAIRING=1` it throws. Core's test preload sets that flag, so it is on in core tests only. No other variable (no `NODE_ENV`) changes the mode, so the tests of cli, web and plugins run like production. In production (warn mode) it writes one `tool-pairing.violation` warn diagnostic with the kind, the first `toolUseId` and the message index, and sends the request unchanged. It never repairs in memory: a live repair that is not on disk gives a history that differs after a resume. A compaction request always uses warn mode. Core never builds a `tool_result` for a job. A property test checks every request over scripted runs (promote, abort, crash, resume, compaction).

### Per-turn handle map

- Core keeps a map `callId -> handle` for the turn. Orphan repair and the abort path use the stored handle for a promoted id. So Esc while a sibling call still runs never writes "aborted" for a call whose job runs.

### Job results as sidecar user content

- A job result is a user-content text block `<ma::agent::job-result job call tool status ms>`. It names the call id and points to `JobOutput` for the full body. It is never a `tool_result`.
- `ma-jobs` posts a `JobCompletion` to a core sink. Core runs the completion pipeline once (clamp at 64_000 bytes, raw blob, transforms, `job.didSettle`), keeps the body in `<sid>.jobresults/`, appends `job_settled` and queues a reference in its job-result queue.
- `InputQueuePort` stays text only. One drain function merges host text and job results. It runs at the next round boundary, at turn start, and after the stop gate. If the agent is idle, core emits `job_pending`, and the host starts a run with no text.
- Every result is delivered in full up to the clamp. Many results go out in FIFO order over consecutive messages under a token budget. Nothing is digested or dropped. A result larger than the headroom is fitted, and the full body stays in `JobOutput`.

### Exactly-once delivery

- `job_settled` is the durable pending entry. A result is delivered when one complete `user` record with a `jobDelivered` field holds its block. Text and job results of one message use a single append.
- On resume, pending is settled minus delivered, minus later `turn_rolled_back` ids. Each block has a sideband mark, so a trailing carrier is never turned into an editor draft. `post` is idempotent by `jobId`.

### Ordering in one user message

- Tool results come first, in call order (ADR 0001). Then queued user text. Then job results, sorted by `(settledAt, seq)`. Providers need the tool results first, and the tail is cache-safe.

### Prompt cache

- Job results and the `<ma::agent::jobs>` attachment go at the tail, never in the system prefix. The attachment is saved as sent, and old messages are never rebuilt with a new list. A run that a result starts after the cache TTL pays a full prefix once.

### Background policy

- A tool opts in with a manifest `background` object: `promotable` (default false), `autoPromoteAfterMs` (default off), `allowModelRequest` (default false) and `jobTimeoutMs`. An interactive tool cannot be promotable.
- The user config can change it. The user can turn a flag off. The user can turn it on only if the manifest declares a policy object.
- `effective = clamp(user ?? manifest ?? default, coreMin, coreMax)`. Hard caps exist for resource values only: bytes into the context, bytes on disk and the auto-promote floor of 30 s. There is no cap on the number of jobs, on job lifetime or on runs without user input.
- Auto-promote is off by default. When on, it counts from the start of the run and has a 30 s floor.

### Job service plugin

- Core exposes `BackgroundPort.adopt` and `JobsClient` (`start`, `status`, `stop`, `list`) as public plugin API (`@minimal-agent/core/plugin-api/types/background`, the repo convention for types. The phase 1a types `PromoteTrigger`, `PromoteRequest`, `PromoteOutcome`, `RunningCallInfo` and `ToolPromotion` are in the same module). One plugin provides them per session. Core does not read or enforce job settings.
- `ma-jobs` is `ma-bg` made generic. It mints job ids, keeps a small active index and an append-only archive, writes logs and results to disk, and offers `JobStatus`, `JobOutput`, `JobStop` and `JobWait`. Nothing deletes a result of an undelivered job.

### Bash and BackgroundRun merged

- One function, `superviseJob`, runs every Bash call. Foreground Bash uses an in-process host with no runner process, so it adds no latency. A runner per call costs about 12 ms. The detached host is for background at start.
- Promote means "stop waiting". Foreground Bash keeps a 64 KiB ring buffer in memory and writes the log only at promote. `BackgroundRun` becomes Bash with `background: true`, and the old name stays as an alias for one minor release.

### Built-in tools leave core

- Bash, the file tools and Mode move to plugins that use only public plugin API. Core exposes the seams they need (call context, env, cwd, file lock, output, media). At the end core registers zero tools.

### Jobs die with the harness

- A job never outlives the harness process. The detached runner stops on stdin EOF. After a crash, a job that was running gets a final `lost` result on resume (or `stopped` for a detached one), and the model receives it. Moving a running promise to another process is not possible, so a promoted Grep also dies with the harness.

### Delivery hold on Esc

- When Esc ends a run, the host calls `holdJobResults()`. Later settles still queue and are saved, but core emits no `job_pending`. The next user submit ends the hold, and that run drains the queue first. The footer shows how many results wait.
- The hold is a user action, not a cap. It has no counter and no timer, and it lives in memory only. Headless runs have no Esc, so they never hold.

### Headless runs

- Print, stream-json and sub-agent runs wait for all promoted jobs by default, with no deadline. Core owns the wait, not a stop hook. `--jobs-on-exit stop` and `--jobs-wait-max` opt out. stream-json sends a `job_wait` heartbeat every 60 s. A sub-agent worker applies `stop` 60 s before its deadline.

### Hosts

- **CLI.** `Ctrl+X` (byte `0x18`) promotes the focused running call. It is the only Ctrl+letter free in the tty, tmux, screen and common terminals. The key is configurable (`keys.promote`). `/bg` always works, and `/jobs` lists jobs. The CLI starts a run with no text on `job_pending`.
- **ACP v1.** The promote is one `tool_call_update` with status `completed`, the handle text and the title `<old title> (background jN)`. A result is a new `tool_call` with id `job:<jobId>`, never a `user_message_chunk`. v1 cannot start a turn, so an idle result gives a `notice` and goes out with the next `session/prompt`. `session/cancel` never stops a job. The triggers are auto-promote (`--auto-promote-after`) and the model flag.

## Consequences

- With no `BackgroundPort` registered, nothing changes for users. `promoteToolCall` returns `no-background-port`. Outgoing requests are byte-identical to before: the pairing check only warns in production.
- Phase 1a changes three things with no adopter. (a) A request that breaks the pairing invariant now writes one `tool-pairing.violation` warn diagnostic, which a host can show. The request itself does not change. (b) `repairOrphanedToolUse` now also acts when the history ends in a user message of only tool results after an assistant message with more calls: the cut-off round that a load kept (a round checkpoint) and that the user follows with a new prompt instead of `/continue`. Before, it returned nothing, and that request had a missing result (a 400 on strict providers). Now each missing call gets the "aborted" result, on disk too. (c) A host executor gets a per-call signal, not the turn signal. It aborts with the same reason at the same time, but it is a different object.
- ADR 0001 is amended. A promoted call frees its wave slot at promote, and a promoted serial call frees its barrier.
- Core gains the per-call controller, a job-result queue, the `promoted` field on a handle `tool_result` record, and new records (`job_settled`, `jobDelivered`, `turn_rolled_back`). Events are additive. A host with an exhaustive event switch must map them in the same change.
- Plugins and hosts get new public contract subpaths, so core, plugin and pin changes land together.
- A session can run for months with no user input. Only OS and resource limits remain, with clear errors and backpressure.
- A user who presses Esc and never writes again leaves results undelivered. They stay on disk and arrive with the next message.
- Cross-restart jobs are out of scope. A user who needs one runs it outside the harness.
- Delivery is in phases, and each phase ships alone. Phase 0 is this ADR and the amendment. No product code changes with it.

## Alternatives rejected

Late delivery has no provider path. Anthropic, OpenAI Chat and Responses, and Gemini reject a second or late result for one id (see Context). Only OpenAI Realtime, Gemini Live and MCP tasks have a native "later", and we use none of them on the model wire.

- **A second or late `tool_result`.** Rejected by the providers. Our restore drops a late result and keeps a duplicate that fails the next send.
- **A placeholder result, then a history rewrite.** It breaks the prompt cache from that point, it is a hidden second result, and the model already reasoned on the placeholder.
- **A synthetic error result.** It lies, and models retry errored calls.
- **UI-only background.** The turn still waits, so the user's message waits for the tool.
- **An invented assistant `tool_use` and `tool_result` pair.** It makes up assistant turns and conflicts with thinking signatures and server state.
- **A separate completion inbox and drain.** Two queue concepts for one loop. The existing drain points and host run loop are enough.
- **Free text through `prompt.inject`.** No dedupe, no structure, it renders as a user prompt, and Esc moves it back into the editor.
- **A job registry in core.** It breaks the thin-core rule. The plugin owns jobs.
- **A detached runner for every Bash call.** About 12 ms more per call.
- **Count caps, idle-run caps and digest lines.** They break long sessions and "every result in full".
- **A headless wait inside a `turn.willStop` hook.** An unbounded wait there is not safe, because the process can exit mid-chain.
- **`Ctrl+B` or byte `0x0A` as the promote key.** `Ctrl+B` is the tmux prefix. `0x0A` is LF and Shift+Enter, and editors bind it.
- **ACP v1 `in_progress` until the job ends, or `user_message_chunk` for a result.** Zed keeps a spinner forever, and a job result is not a user echo.
