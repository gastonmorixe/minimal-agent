# The stream-json format: what it is and how it compares

Status: research note, 2026-11-30. No code changed. Nothing here is a decision.

This note records what `--output-format stream-json` writes, whether it follows a standard, and how it differs from the headless JSON streams of other agent CLIs.

## 1. Short answer

1. No standard defines the event schema of an agent CLI JSON stream. Each CLI defines its own.
2. The shared part is the container: JSON Lines (JSONL), one JSON object per line, each with a `type` key.
3. Our `stream-json` is its own format. It is not a copy of Claude Code, Codex or Gemini CLI. It reuses the Claude Code flag name only.
4. The one real standard in our stack is ACP (Agent Client Protocol, JSON-RPC 2.0). It is a separate surface, started with `--host-mode acp`.
5. Our format has a version marker (`streamVersion: 1`). Codex has none, and its docs warn about schema drift.

## 2. Streaming surfaces in minimal-agent

| Surface | Wire format | Where it lives |
| --- | --- | --- |
| CLI `-p --output-format stream-json` | JSONL of `AgentEvent`, plus envelope keys | `minimal-agent-core/src/sdk/events.ts`, `minimal-agent-cli/src/startup/stream-json-writer.ts` |
| CLI `-p --output-format json` | JSONL of the legacy 9 event kinds, no envelope | same files |
| Web chat stream | SSE (`text/event-stream`), AI SDK UI message stream chunks | `minimal-agent-web/server/src/api/streams.ts` |
| Web session event log | SSE, one entry per event, `id: seq`, `retry: 1000`, `: keep-alive` comments | same file |
| Editor host (ACP) | JSON-RPC 2.0 over stdio, ACP v1 | `minimal-agent-plugins/ma-acp-plugin` |
| Session storage | Append-only JSONL in `~/.minimal-agent/sessions/` | `minimal-agent-cli/README.md` |

This note covers the first two rows. ACP and SSE are listed so the full picture is in one place.

## 3. What our stream-json writes

### 3.1 Container rules

1. One compact JSON object per line, ended by `\n`. This is JSON Lines.
2. The first key of every line is `type`.
3. Event names use snake_case, with one exception: `retry-boundary` uses a hyphen.
4. After the event keys, every line gets three envelope keys: `sessionId`, `seq`, `ts`.
5. `seq` counts lines on this stdout from 0 with no gaps. `ts` is epoch milliseconds (UTC).
6. Stdout carries JSON only. Argv and flag errors go to stderr and produce no JSON line.
7. `--output-format json` writes the same events without the envelope and without the opt-in kinds. Its stream is frozen on the legacy 9 kinds.

### 3.2 Line order

1. `session_started` (first line, `seq` 0). Written before the session opens, so it appears even when the open fails. It is not an `AgentEvent` kind.
2. Event lines, from `seq` 1.
3. `run_finished` (last event line). Exactly one per run, whatever the outcome.
4. `result` (summary line, last line of stdout). It comes after `run_finished`. A real run confirmed this (see section 3.8, example A).

A failure after argv parse still ends stdout with an `error` line and a `run_finished` line with outcome `failed`. An abort gives only `run_finished` with outcome `aborted`.

### 3.3 The session_started line

Keys in wire order: `type`, `streamVersion` (1), `sessionId`, `resumedFrom`, `model`, `provider`, `effort`, `cwd`, `version`, `outputFormat`, then `seq` (0) and `ts`.

1. `resumedFrom`, `provider`, `effort` and `version` are always present. They are `null` when unknown.
2. `resumedFrom` holds the source session id of a forked `--resume`. Then `sessionId` is the new forked id. It is `null` for a fresh run and for `--resume-same-sid`.
3. `streamVersion` is the format version. A breaking change bumps it.

### 3.4 Event kinds

| Kind | In stream-json | Opt in | Meaning |
| --- | --- | --- | --- |
| `turn_started` | yes | no | A model response begins. Has `turn` (starts at 1). |
| `item_started` | yes | no | A `text`, `tool_use` or `thinking` item opened. A `tool_use` item carries `toolName`, the old `label` alias and the full `input`. |
| `item_completed` | yes | no | The item closed. `text` holds the final body, or the tool name for `tool_use`. |
| `text_delta` | yes | `emitDeltas` | A token of assistant text. Id is `"<turn>:text"`. |
| `thinking_delta` | yes | `emitDeltas` | A token of reasoning. Id is `"<turn>:thinking"`. |
| `tool_result` | yes | no | Tool outcome: `id`, `name`, `isError`, summaries, optional `data`, `annotations`, `durationMs`. |
| `turn_completed` | yes | no | `stopReason` and `usage`. |
| `notice` | yes | no | A non-terminal condition: refusal, output budget event, stream salvage. |
| `error` | yes | no | An error ended the turn. Has `message`, optional `code`, `hint`, `error`, `recoverable`. |
| `run_finished` | yes | no | The run ended. `outcome` is `completed`, `truncated`, `failed`, `aborted` or `waiting`. |
| `block_started`, `block_stopped` | no (core only) | `emitDeltas` | Open and close of a streamed text or thinking block. |
| `retry-boundary` | no, the CLI writes a `text_delta` for it | `emitDeltas` | A retry started after streamed text. |
| `tool_call`, `tool_output` | no | `tool_output` needs a sink `kinds` entry | Model asked to run a tool, and the tool text (cut to 16 KiB). |
| `status`, `quota`, `user_message`, `ask_user` | no | no | Loop phase, quota news, user text, user question. |

The stream-json route passes the legacy 9 kinds plus `run_finished`. The deltas appear because the CLI sets `emitDeltas` for this route.

### 3.5 Join rules

1. `tool_result.id` equals the `item_started.id` of the same `tool_use` item. A test covers this with deltas on.
2. `text_delta.id` (`"<turn>:text"`) does not join to an `item_started.id`. It only groups the deltas of one turn.
3. A consumer reads either the deltas or the final `item_completed` text of a turn, not both. Both carry the same text.

### 3.6 The result line

Keys in wire order:

1. `type` ("result")
2. `text`
3. `output` (only with a schema and a valid answer)
4. `outputError` (only with a schema and a failed check)
5. `usage`, `stopReason`, `outcome`, `model`, `provider`, `durationMs`

There is no cost key, because no event carries a cost. The full contract is in `docs/stream-json-format-minimal-agent-spec.md`.

### 3.7 Stability

1. The code comments call the event shapes a stable, host-facing contract.
2. The `json` and stream-json routes are a frozen contract. ADR 0001 rejects end-order events for that reason.
3. Past stream-json changes were announced as breaking in the core changelog: the `session_started` first line, the envelope keys and the `run_finished` last line (all 2026-10-31).
4. `streamVersion` is still 1 after those changes. Whether it was bumped for them is not recorded in the changelog entries I read.

### 3.8 Examples

Each example has the label real or constructed.

1. Real: captured from `bun run src/index.ts` on 2026-11-30 with the test transport. The model reply is the fixed text `PONG`, so token counts are test values, not real usage.
2. Constructed: written with the real `serializeStreamJsonLine` from `events.ts`, with made-up values. They show the exact key order and shape. They are not output of a model run.

Long lines are shown on one line each, as on the wire.

#### A. A plain text answer (real)

Command:

```sh
MINIMAL_AGENT_TRANSPORT=test MINIMAL_AGENT_TEST_RESPONSE=PONG \
  bun run src/index.ts --skip-quota --output-format stream-json --prompt go
```

Output (exit code 0, stderr empty):

```jsonl
{"type":"session_started","streamVersion":1,"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","resumedFrom":null,"model":"qwen3.7-plus","provider":"opencode-go","effort":"high","cwd":"/path/to/minimal-agent-cli","version":"0.1.0","outputFormat":"stream-json","seq":0,"ts":1796078927887}
{"type":"turn_started","turn":1,"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":1,"ts":1796078927895}
{"type":"text_delta","id":"1:text","text":"PONG","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":2,"ts":1796078928203}
{"type":"item_started","itemType":"text","id":"1:0","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":3,"ts":1796078928204}
{"type":"item_completed","itemType":"text","id":"1:0","text":"PONG","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":4,"ts":1796078928204}
{"type":"turn_completed","turn":1,"stopReason":"end_turn","usage":{"inputTokens":0,"outputTokens":0,"cacheCreationTokens":1},"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":5,"ts":1796078928205}
{"type":"run_finished","outcome":"completed","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":6,"ts":1796078928206}
{"type":"result","text":"PONG","usage":{"inputTokens":0,"outputTokens":0,"cacheWriteTokens":1},"stopReason":"end_turn","outcome":"completed","model":"qwen3.7-plus","provider":"opencode-go","durationMs":317,"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":7,"ts":1796078928206}
```

What to read from it:

1. `seq` runs 0 to 7 with no gap. `session_started` is `seq` 0.
2. The envelope keys (`sessionId`, `seq`, `ts`) come last on each line.
3. The text appears twice: in `text_delta` and in `item_completed`. Use one of them.
4. The text delta id is `1:text`. The item id is `1:0`. They do not join.
5. `run_finished` is followed by `result`. `result` is the last line.
6. `usage` names differ between lines: `turn_completed` has `cacheCreationTokens` and `result` has `cacheWriteTokens`. This is what the real run wrote. It is a quirk a parser must handle.
7. A real model run also shows an `effort` value. Here it is `high`.

#### B. A turn with a tool call (constructed)

Two turns. Turn 1 calls a tool. Turn 2 answers. Keys and order come from the real serializer. The values (ids, tokens, times) are made up. The `session_started` line is left out for space.

```jsonl
{"type":"turn_started","turn":1,"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":1,"ts":1796078927894}
{"type":"item_started","itemType":"tool_use","id":"toolu_01A","label":"Bash","toolName":"Bash","input":{"command":"ls"},"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":2,"ts":1796078927901}
{"type":"item_completed","itemType":"tool_use","id":"toolu_01A","text":"Bash","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":3,"ts":1796078927908}
{"type":"tool_result","id":"toolu_01A","name":"Bash","isError":false,"inputSummary":"ls","outputSummary":"README.md src","durationMs":12,"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":4,"ts":1796078927915}
{"type":"turn_completed","turn":1,"stopReason":"tool_use","usage":{"inputTokens":120,"outputTokens":18},"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":5,"ts":1796078927922}
{"type":"turn_started","turn":2,"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":6,"ts":1796078927929}
{"type":"text_delta","id":"2:text","text":"Two ","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":7,"ts":1796078927936}
{"type":"text_delta","id":"2:text","text":"entries.","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":8,"ts":1796078927943}
{"type":"item_started","itemType":"text","id":"2:0","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":9,"ts":1796078927950}
{"type":"item_completed","itemType":"text","id":"2:0","text":"Two entries.","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":10,"ts":1796078927957}
{"type":"turn_completed","turn":2,"stopReason":"end_turn","usage":{"inputTokens":160,"outputTokens":6},"sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":11,"ts":1796078927964}
{"type":"run_finished","outcome":"completed","sessionId":"3b9d7e21-5c4a-4f8e-b1d2-7a6c5e4f3d2b","seq":12,"ts":1796078927971}
```

What to read from it:

1. `item_started.id` (`toolu_01A`) equals `tool_result.id`. This is the join.
2. A `tool_use` `item_started` has both `label` and `toolName` with the same value. `label` is the old alias kept on the wire.
3. `item_started` carries the full `input` of the call.
4. `item_completed.text` for a `tool_use` item is the tool name, not the output. The output summary is on `tool_result`.
5. The tool turn ends with `stopReason` `tool_use`. The next turn is `turn` 2.
6. Turn 2 has `text_delta` ids `2:text` and an item id `2:0`.
7. In a real run, a final `result` line follows `run_finished`, as in example A.

#### C. A failure before the session opens (real)

Command with an unknown provider:

```sh
MINIMAL_AGENT_PROVIDER=no-such-provider MINIMAL_AGENT_TRANSPORT=test \
  bun run src/index.ts --skip-quota --output-format stream-json --prompt go
```

Stdout (exit code 1):

```jsonl
{"type":"error","message":"unknown provider \"no-such-provider\"","sessionId":"8e2f4a6c-1b3d-4e5f-a7b9-c0d1e2f3a4b5","seq":0,"ts":1796078936689}
{"type":"run_finished","outcome":"failed","sessionId":"8e2f4a6c-1b3d-4e5f-a7b9-c0d1e2f3a4b5","seq":1,"ts":1796078936689}
```

Stderr:

```text
fatal: unknown provider "no-such-provider"
  List providers: minimal-agent providers
```

What to read from it:

1. The stream still ends with `error` then `run_finished` with outcome `failed`.
2. There is no `session_started` line here, because the model was not known. The code writes it first only when the model is known.
3. There is no `result` line on this path.
4. `seq` starts at 0 on the `error` line.
5. The error text is also on stderr. The exit code is 1.

#### D. Read the stream in a script

Only the final answer text, from the `result` line:

```sh
bun run src/index.ts -p "hi" --output-format stream-json | jq -r 'select(.type == "result") | .text'
```

Live text, from the deltas:

```sh
bun run src/index.ts -p "hi" --output-format stream-json | jq -rj 'select(.type == "text_delta") | .text'
```

Check how the run ended:

```sh
bun run src/index.ts -p "hi" --output-format stream-json | jq -r 'select(.type == "run_finished") | .outcome'
```

The three `jq` filters were run on the captured output of examples A and C. They printed `PONG`, `PONG`, then `completed` and `failed`.

## 4. How other CLIs compare

### 4.1 Claude Code

Flag: `claude -p --output-format stream-json`. The headless doc says to add `--verbose` and `--include-partial-messages` to receive tokens.

1. First line: `{"type":"system","subtype":"init", ...}` with `session_id`, `tools`, `mcp_servers`, `cwd`, `model`, `permissionMode`.
2. Messages: `{"type":"assistant"|"user","session_id":...,"message":{...}}`. The `message` holds Anthropic content blocks (`text`, `tool_use`, `tool_result`) and `usage`.
3. Token deltas: `{"type":"stream_event","event":{"delta":{"type":"text_delta","text":...}}}`.
4. Other system events: `system/api_retry`, `system/plugin_install`, hook events, `permission_denied`.
5. Subagent messages carry `parent_tool_use_id`.
6. Last line: `{"type":"result","subtype":"success", ...}` with `result`, `total_cost_usd`, `duration_ms`, `num_turns`, `usage`, `permission_denials`.
7. Keys mix snake_case (`session_id`) with camelCase (`permissionMode`, `modelUsage`).

### 4.2 OpenAI Codex CLI

Flag: `codex exec --json`.

1. Dotted event names: `thread.started`, `turn.started`, `item.started`, `item.updated`, `item.completed`, `turn.completed`, `turn.failed`, `error`.
2. Items nest under `item`, with `item.type` such as `agent_message`, `command_execution`, `reasoning`, `file_change`, `mcp_tool_call`, `web_search`, `plan_update`.
3. `turn.completed` carries `usage` with `input_tokens`, `cached_input_tokens`, `output_tokens`.
4. No token delta events in the examples I read. Items arrive whole.
5. No schema version marker. A third party reference warns that item field names changed in older versions.

### 4.3 Gemini CLI

Flag: `gemini --output-format stream-json`.

1. Flat events: `init`, `message`, `tool_use`, `tool_result`, `error`, `result`.
2. `message` has `role` and `content`. A `delta: true` flag marks chunks.
3. `tool_use` and `tool_result` pair by `tool_id`.
4. `result` carries `status` and `stats`.
5. Support status: Google replaced Gemini CLI with Antigravity CLI on 2026-06-18 for individual accounts (per the Gemini CLI docs banner). A third party tool marks the Gemini engine deprecated. The stream format of Antigravity CLI was not checked.

### 4.4 Side by side

| Topic | minimal-agent | Claude Code | Codex | Gemini CLI |
| --- | --- | --- | --- | --- |
| Flag | `--output-format stream-json` | `--output-format stream-json` | `exec --json` | `--output-format stream-json` |
| Container | JSONL | JSONL | JSONL | JSONL |
| Event naming | `snake_case` | `snake_case` with `system` subtypes | `dotted.names` | `snake_case` |
| First line | `session_started` | `system/init` | `thread.started` | `init` |
| Last line | `result` after `run_finished` | `result` | `turn.completed` | `result` |
| Tool call model | `item_started` (`tool_use`) then `tool_result`, joined by `id` | `tool_use` block in `assistant`, `tool_result` block in `user`, joined by `tool_use_id` | `item.*` with a typed item | `tool_use` then `tool_result`, joined by `tool_id` |
| Token deltas | `text_delta`, `thinking_delta` | `stream_event` (needs `--include-partial-messages`) | not seen | `message` with `delta: true` |
| Per line envelope | `sessionId`, `seq`, `ts` | `session_id` on most lines, `uuid` on some | none | `timestamp` |
| Format version | `streamVersion: 1` | `capabilities` array on `system/init` | none | none |
| Cost on result | no | `total_cost_usd` | no | optional `total_cost_usd` |
| Message shape | own events | Anthropic API blocks | own items | own messages |

### 4.5 Conclusion

1. Closest in concept: Codex. Both model a run as turns that contain items, and both put usage on the turn completion event. Names, nesting and delta support differ.
2. Closest by name: Claude Code. The flag is the same, but the schema is not. A Claude Code parser fails on our lines.
3. Gemini CLI is flat and shares only a few names such as `tool_result` and `error`. Fields differ.
4. Our `print-output.ts` says its non-interactive stdout and stderr rules follow Codex. That covers where the final answer goes. It does not cover the event schema.
5. A tool written for another CLI needs an adapter to read our stream, and the reverse also holds.

## 5. Options, for later

No option is chosen.

| Option | Effort | Gain | Risk |
| --- | --- | --- | --- |
| Keep our own format, publish this doc as the spec | Low | Clear contract, no code change | Third party tools need adapters |
| Add a Claude Code compatible mode (new value for `--output-format` or a flag) | High | Reuse of the largest set of existing consumers | Two formats to keep, mapping gaps for events with no Claude Code twin, Claude Code schema is large and moves |
| Add a Codex compatible mode | Medium | Matches our turn and item model | Smaller consumer base, Codex has no version marker |
| Write a JSON Schema for our lines | Medium | Machine checkable contract | Must track `events.ts` changes |
| Do nothing | None | None | None |

Any new mode must keep the frozen `json` and `stream-json` routes unchanged. ADR 0001 and the changelog treat them as a contract.

## 6. Open questions

1. Answered: `result` comes after `run_finished` (example A). Still open: `result` is absent on the failure path (example C). Is that intended?
2. The `usage` keys differ between `turn_completed` (`cacheCreationTokens`) and `result` (`cacheWriteTokens`). Is that intended?
3. Was `streamVersion` bumped after the 2026-10-31 breaking changes, or does it still mean "1" for all of them?
4. Does any known consumer parse our stream (web app, sub-agents plugin, scripts)? The sub-agents plugin README runs workers with `--output-format stream-json`, so at least one internal consumer exists.
5. What is the stream format of Antigravity CLI, the Gemini CLI successor?

## 7. Verification status

| Claim | Status | Evidence |
| --- | --- | --- |
| Our event kinds, envelope, `session_started` keys | Verified Offline | Read `events.ts`, core `CHANGELOG.md`, `run-non-interactive.ts` |
| `tool_result.id` joins `item_started.id` | Verified Offline | `stream-json-parity.test.ts` and `output-format-g3.e2e.test.ts` read, not run |
| Order of `result` and `run_finished`, examples A and C | Verified Live (test transport) | Real CLI runs on 2026-11-30, exit codes 0 and 1 |
| Example B | Implemented, not a model run | Made with the real `serializeStreamJsonLine`, made-up values |
| The `jq` filters in example D | Verified Live (on captured output) | Run on the files from examples A and C |
| Claude Code flag, init, result, retry and subagent fields | Verified Offline | Official headless doc |
| Claude Code message and content block shapes | Verified Offline, third party | takopi.dev cheatsheet, derived from a Go client |
| Codex event names and `usage` keys | Verified Offline | Official non-interactive doc plus a third party reference |
| Codex item types and drift warning | Verified Offline, third party | codex.danielvaughan.com |
| Gemini CLI event names | Verified Offline | Official headless doc |
| Gemini CLI field names | Verified Offline, third party | littlebearapps.com cheatsheet |
| No real model was called | n/a | The test transport returns a fixed reply. Other CLIs were not run |

## 8. Sources

1. `minimal-agent-core/src/sdk/events.ts`
2. `minimal-agent-core/docs/CHANGELOG.md` (entries dated 2026-10-31)
3. `minimal-agent-cli/src/startup/run-non-interactive.ts`
4. `minimal-agent-cli/src/startup/stream-json-writer.ts`
5. `minimal-agent-cli/src/oneshot/result-line.ts`
6. `minimal-agent-cli/src/print-output.ts`
7. `minimal-agent-cli/src/sdk-adapters/stream-json-parity.test.ts`
8. `minimal-agent-cli/src/e2e/output-format-g3.e2e.test.ts`
9. `minimal-agent-web/server/src/api/streams.ts`
10. `minimal-agent-plugins/ma-acp-plugin/README.md`
11. `docs/adr/0001-opt-in-concurrent-tool-calls.md`
12. https://code.claude.com/docs/en/headless
13. https://takopi.dev/reference/runners/claude/stream-json-cheatsheet/
14. https://developers.openai.com/codex/noninteractive
15. https://codex.danielvaughan.com/2026/04/08/codex-exec-jsonl-reference/
16. https://geminicli.com/docs/cli/headless/
17. https://littlebearapps.com/help/untether/gemini-stream-json-cheatsheet/
18. https://agentclientprotocol.com
