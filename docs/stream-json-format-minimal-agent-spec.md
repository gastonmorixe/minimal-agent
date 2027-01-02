# Specification: minimal-agent stream-json, version 1

Status: descriptive specification. Date: 2026-11-30. Format version: `streamVersion` 1.

This document describes what `minimal-agent --output-format stream-json` writes to stdout. It is written from the code and from two real runs. It does not change the code. The research and the comparison with other CLIs are in `docs/stream-json-format.md`.

## 1. Scope

1. This spec covers the stdout of a non-interactive run: `-p <text> --output-format stream-json`.
2. This spec does not cover `--output-format json`. That route writes the same events with no envelope and with fewer kinds.
3. This spec does not cover the web SSE streams. It does not cover ACP.
4. A program that reads the stream is a reader. The CLI process that writes the stream is the writer.

## 2. Terms

| Term | Meaning |
| --- | --- |
| Run | One execution of the CLI with one prompt. A run ends with one `run_finished` line. |
| Turn | One model response. A run has one or more turns. |
| Item | One content block of a turn. The kinds are `text`, `tool_use` and `thinking`. |
| Line | One JSON object, written on one text line, ended by `\n`. |
| Event | A line that has an `AgentEvent` type. |
| Envelope | The keys `sessionId`, `seq` and `ts`. The writer adds them to every line. |
| Session | The stored conversation. A run uses one session. |

## 3. Requirement words

1. MUST means the writer always does it. A reader can rely on it.
2. MUST NOT means the writer never does it.
3. SHOULD means the writer does it in the normal case. A reader must still handle the other case.
4. MAY means the writer can do it or not.
5. A reader rule uses the same words. It states what a reader must do to read the stream well.

## 4. Transport rules

1. The writer MUST write the stream to stdout. It MUST NOT write any other text to stdout.
2. The writer MUST write each line as compact JSON, then `\n`. A line has no inner newline. A newline in a string is escaped as `\n`.
3. The text encoding MUST be UTF-8.
4. Each line MUST be one JSON object. The first key of each line MUST be `type`.
5. The writer MUST add the envelope keys after the event keys.
6. A key whose value is `undefined` MUST be absent. It is not `null`. This is a property of `JSON.stringify`.
7. Argv errors and flag errors MUST go to stderr only. They give no line on stdout.
8. Human text, such as a fatal error message, goes to stderr.
9. The writer flushes the stream before the process exits.

## 5. Envelope rules

1. `sessionId` is the id of the session of the run.
2. `seq` is the number of the line on this stdout. The first line is 0. The next line is 1. There is no gap.
3. A reader can find a lost line by a gap in `seq`.
4. `ts` is the time in milliseconds since the Unix epoch (UTC).
5. `ts` is the time the session log took the event. For `session_started`, `ts` is the time the host wrote the line.
6. `ts` is not strictly increasing. Two lines can have the same `ts`.
7. In a forked resume, `sessionId` is the new forked id. It is not the source id.

## 6. Line order

A successful run writes lines in this order.

1. `session_started`. It has `seq` 0.
2. Zero or more event lines.
3. `run_finished`. It is the last event line.
4. `result`. It is the last line.

A failed run writes lines in this order.

1. `session_started`. The writer writes it only when it knows the model.
2. Zero or more event lines.
3. `error`, when the failure is not an abort.
4. `run_finished`, with outcome `failed`. After an abort, outcome `aborted`.

Rules for the order:

1. `session_started` MUST be the first line when it is written.
2. A run MUST have exactly one `run_finished` line.
3. After `run_finished`, the writer MUST write at most one `result` line, and no other line.
4. `result` is not on every path. A real failed run (unknown provider) wrote no `result`. See section 13.
5. Inside a turn, the writer SHOULD write the deltas before the item lines. See section 9.

## 7. Contracts

All types in this section are TypeScript. They describe the JSON on the wire. The names match the core module `@minimal-agent/core/sdk/events`, with the exceptions in the notes.

### 7.1 Shared types

```ts
/** Canonical stop reasons. The adapter of each provider maps its own values to these. */
export type StopReason =
  | "end_turn"
  | "tool_use"
  | "max_tokens"
  | "stop_sequence"
  | "refusal"
  | "pause_turn"
  | "context_window_exceeded"
  | "content_filter"
  | "error"

/** How a run ended. */
export type TurnOutcome = "completed" | "truncated" | "failed" | "aborted" | "waiting"

/** The kind of a content item. */
export type ItemType = "text" | "tool_use" | "thinking"

/** Token usage of one turn. A missing key means the provider did not report it. */
export interface EventUsage {
  inputTokens: number
  outputTokens: number
  cacheReadTokens?: number
  /** Note: this key is `cacheCreationTokens` here, and `cacheWriteTokens` in ResultUsage. */
  cacheCreationTokens?: number
  /** Thinking tokens. They are a part of outputTokens, not extra. */
  reasoningTokens?: number
}
```

### 7.2 Envelope

```ts
/** The keys the writer adds to every line, after the event keys. */
export interface StreamJsonEnvelope {
  readonly sessionId: string
  /** Line number on this stdout. First line is 0. No gap. */
  readonly seq: number
  /** Milliseconds since the Unix epoch (UTC). */
  readonly ts: number
}
```

### 7.3 The session_started line

```ts
/**
 * The first line. The writer writes it before the session opens.
 * Every key is always present. An unknown value is null.
 * Keys are in this order on the wire.
 */
export interface SessionStartedLine {
  readonly type: "session_started"
  /** The format version. A breaking change bumps it. This spec is version 1. */
  readonly streamVersion: 1
  readonly sessionId: string
  /**
   * The source session id of a forked --resume. In that case sessionId is the new id.
   * Null for a fresh run and for --resume-same-sid.
   */
  readonly resumedFrom: string | null
  readonly model: string
  readonly provider: string | null
  readonly effort: string | null
  readonly cwd: string
  /** The CLI version. */
  readonly version: string | null
  readonly outputFormat: "stream-json"
}
```

### 7.4 Events on the wire

The stream-json route passes these eleven kinds, and no other kind. Nine are the legacy kinds. The other two are `status` and `run_finished`.

```ts
/** A model response begins. */
export interface TurnStartedEvent {
  type: "turn_started"
  /** Starts at 1. A resumed run continues from the saved round. */
  turn: number
}

/**
 * A content item opened.
 * The writer emits it after the model response ends, from the final blocks.
 * It is not live. The deltas of the turn come first.
 */
export interface ItemStartedEvent {
  type: "item_started"
  itemType: ItemType
  /**
   * For tool_use: the tool call id. The same id is on the matching tool_result.
   * For text and thinking: an id made from the turn and the block index, for example "1:0".
   */
  id: string
  /** Old alias of toolName. Same value. Present on a tool_use item only. Written just before toolName. */
  label?: string
  /** The tool name. On a tool_use item only. */
  toolName?: string
  /** The exact input the model sent. On a tool_use item only. No size limit. */
  input?: Record<string, unknown>
}

/** A content item closed. */
export interface ItemCompletedEvent {
  type: "item_completed"
  itemType: ItemType
  /** Same id as the matching item_started. */
  id: string
  /**
   * For text and thinking: the whole accumulated body.
   * For tool_use: the tool name. The input is on item_started.
   */
  text?: string
}

/** One token (or a few tokens) of assistant text, written live. */
export interface TextDeltaEvent {
  type: "text_delta"
  /** "<turn>:text". Groups the text deltas of one turn. It does not join to an item id. */
  id: string
  text: string
}

/** One token (or a few tokens) of model reasoning, written live. */
export interface ThinkingDeltaEvent {
  type: "thinking_delta"
  /** "<turn>:thinking". */
  id: string
  text: string
}

/** One annotation of a tool result. Kind and attributes only. No offsets. No text. */
export interface ToolResultEventAnnotation {
  kind: string
  attrs?: Readonly<Record<string, string | number | boolean>>
}

/** The result of one tool call. */
export interface ToolResultEvent {
  type: "tool_result"
  /** The tool call id. Equal to the id of the matching tool_use item_started. */
  id: string
  name: string
  isError: boolean
  /** One line that summarizes the input. */
  inputSummary?: string
  /** One line that summarizes the output the model got. */
  outputSummary?: string
  /** Structured data of the outcome. Metadata. The model does not see it. */
  data?: unknown
  annotations?: readonly ToolResultEventAnnotation[]
  /** Run time of the tool, in ms. */
  durationMs?: number
}

/** A turn ended. */
export interface TurnCompletedEvent {
  type: "turn_completed"
  turn: number
  /** Null when the provider reported no stop reason. */
  stopReason: StopReason | null
  usage: EventUsage
}

/** Severity of a notice. */
export type NoticeSeverity = "error" | "warn" | "info"

/** One target in a notice. An absent effort is the model default. */
export interface NoticeTarget {
  credentialName?: string
  providerId?: string
  model: string
  effort?: string
}

/** The notice union. Narrow on `kind`. */
export type TurnNotice =
  | { kind: "refusal" | "content_filter"; severity: "error"; category: string | null; message: string | null }
  | { kind: "output_budget_reduced"; severity: "warn"; modelMax: number; maxTokens: number }
  | { kind: "max_tokens_tool_rejected"; severity: "warn"; maxTokens?: number }
  | { kind: "max_tokens_salvaged"; severity: "warn" }
  | { kind: "max_tokens_continuing"; severity: "warn"; attempt: number; cap: number; droppedToolCall?: true }
  | { kind: "max_tokens_capped"; severity: "warn"; cap: number }
  | { kind: "stream_interrupted_salvaged"; severity: "warn"; completedToolCalls: number }
  | { kind: "stream_interrupted_continuing"; severity: "warn"; attempt: number; cap: number; droppedToolCall?: true }
  | { kind: "tool_calls_not_run_continuing"; severity: "warn"; reason: string; attempt: number; cap: number }
  | { kind: "tool_calls_not_run_stopped"; severity: "warn"; reason: string; attempts: number }
  | { kind: "stream_interrupted_capped"; severity: "warn"; cap: number }
  | { kind: "ask_denied"; severity: "warn"; code: string; title: string }
  | {
      kind: "model_adopted"
      severity: "info"
      from: string
      to: string
      effortReset: boolean
      effortFrom: string | null
      fromTarget?: NoticeTarget
      toTarget?: NoticeTarget
    }
  | { kind: "model_adopt_failed"; severity: "warn"; model: string; requested: string; reason: string }
  | { kind: "stop_hook_capped"; severity: "warn"; cap: number }
  | { kind: "media_stripped"; severity: "warn"; model: string; count: number }
  | {
      kind: "reply_incomplete"
      severity: "warn"
      reason: "context_window_exceeded" | "pause_turn" | "response_incomplete"
      detail: string | null
    }
  | { kind: "stop_reason_unknown"; severity: "warn"; stopReason: string | null }
  | {
      kind: "context_cut_no_summary"
      severity: "warn"
      keptMessages: number
      transcriptSaved: boolean
      sessionId?: string
    }
  | {
      kind: "summary_input_cut"
      severity: "warn"
      omittedMessages: number
      missingChars: number
      transcriptSaved: boolean
      sessionId?: string
    }
  | { kind: "compaction_failed"; severity: "warn"; category: string; type: string | null }

/** A condition the run met. The run goes on, or ends with a later turn_completed. */
export interface NoticeEvent {
  type: "notice"
  notice: TurnNotice
}

/** An error ended the turn. */
export interface ErrorEvent {
  type: "error"
  message: string
  /** A stable machine code, when the error has one. */
  code?: string
  /** One line that tells the user the next step, when the error has one. */
  hint?: string
  /** Structured facts, when the error is a CoreError. */
  error?: { readonly kind: string; readonly fields: Readonly<Record<string, unknown>> }
  /** False means the run paused on a permanent error. Then the outcome is "waiting". */
  recoverable?: boolean
}

/** What the run does now, or what it waits for. */
export interface StatusEvent {
  type: "status"
  phase: "sending" | "receiving" | "running_tool" | "retrying" | "waiting_for_quota" | "waiting_for_host"
  /** The tool that runs. With running_tool only. */
  toolName?: string
  /** Number of the attempt that starts after the wait. */
  attempt?: number
  /** Wait before that attempt, in ms. On a heartbeat: the time that is left. */
  nextDelayMs?: number
  /** Quota reset time, in ms since the Unix epoch. With waiting_for_quota only. */
  resetAt?: number
  /** Short cause code. */
  cause?: string
  /** With retrying only. "empty_reply": the server sent a reply with nothing in it. */
  detail?: "empty_reply"
  /** True on a line that only repeats the phase, to show that the process is alive. */
  heartbeat?: boolean
}

/** The run ended. Exactly one per run. */
export interface RunFinishedEvent {
  type: "run_finished"
  outcome: TurnOutcome
}
```

### 7.5 The result line

```ts
/** Token usage summed over every turn of the run. */
export interface ResultUsage {
  inputTokens: number
  outputTokens: number
  /** Present only when a turn reported it. */
  cacheReadTokens?: number
  /** Present only when a turn reported it. Note: the turn event calls this cacheCreationTokens. */
  cacheWriteTokens?: number
}

/** The check of an --output-schema answer failed. */
export interface ResultOutputError {
  message: string
}

/**
 * The summary line. The last line of a successful run.
 * It has no cost key, because no event carries a cost.
 * Keys are in this order on the wire.
 */
export interface ResultLine {
  type: "result"
  /** The assistant text of the last model response. */
  text: string
  /** The parsed answer. Present only with a schema and a valid answer. */
  output?: unknown
  /** Present only with a schema and a failed check. */
  outputError?: ResultOutputError
  usage: ResultUsage
  /**
   * The stop reason of the last turn_completed, or null. A truncated run is different, unless a
   * SIGTERM ended it: then it is the stop reason of the last reply ("max_tokens" at the output
   * limit), and null when a cut stream ended the run.
   */
  stopReason: string | null
  /** The outcome of run_finished, or "failed" when none was seen. */
  outcome: string
  /** Present only if the last turn emitted reply_empty. This does not change the outcome or exit code. */
  emptyReply?: true
  /** Present only when a cut stream or an incomplete reply ended the run. The exit code is then 1. */
  truncatedReason?: "interrupted_text" | "context_window_exceeded" | "pause_turn" | "response_incomplete"
  model: string | null
  provider: string | null
  /** Run time of the whole run, in ms. */
  durationMs: number
}
```

### 7.6 The line union

```ts
/** An event that can appear on the stream-json route. */
export type StreamJsonEvent =
  | TurnStartedEvent
  | ItemStartedEvent
  | ItemCompletedEvent
  | TextDeltaEvent
  | ThinkingDeltaEvent
  | ToolResultEvent
  | TurnCompletedEvent
  | NoticeEvent
  | ErrorEvent
  | StatusEvent
  | RunFinishedEvent

/** Every line the reader can get. Narrow on `type`. */
export type StreamJsonLine = (SessionStartedLine | StreamJsonEvent | ResultLine) & StreamJsonEnvelope

/** Every `type` value of this version. */
export const STREAM_JSON_TYPES = [
  "session_started",
  "turn_started",
  "item_started",
  "item_completed",
  "text_delta",
  "thinking_delta",
  "tool_result",
  "turn_completed",
  "notice",
  "error",
  "status",
  "run_finished",
  "result",
] as const
```

Note: `SessionStartedLine` and `ResultLine` are not `AgentEvent` kinds. The core exports `SessionStartedLine`. The CLI defines `ResultLine`. The core union `StreamJsonLine` has no `result` member. This spec adds it, because the CLI writes it.

## 8. Key order

1. `type` is the first key of every line.
2. The event keys come next, in the order the interface above lists them.
3. `sessionId`, `seq` and `ts` come last. In `session_started`, `sessionId` keeps its own place, and only `seq` and `ts` follow the event keys.
4. A reader MUST NOT depend on key order. The order is stable, but JSON objects have no order by definition.

## 9. Event rules

### 9.1 Turn

1. `turn_started.turn` starts at 1. It grows by 1 for each model response.
2. Each `turn_started` SHOULD have a matching `turn_completed` with the same `turn`.
3. A run can end with no `turn_completed` for the last `turn_started`, for example after an abort, at the output limit, or after a cut stream.
4. A turn that calls tools ends with `stopReason` `tool_use`. The next turn follows.

### 9.2 Deltas and items

1. The writer sets `emitDeltas` for this route. So `text_delta` and `thinking_delta` lines appear.
2. The deltas of a turn come before its `item_started` and `item_completed` lines.
3. The `item_*` lines are written from the final blocks, after the model response ends. They are not live.
4. A turn can have many text blocks, and all share one delta id, `<turn>:text`.
5. The concatenation of all `text_delta.text` of a turn equals the streamed text of that turn.
6. `item_completed.text` of a `text` item holds the whole body of that block.
7. A reader MUST use the deltas or the `item_completed` text of a turn, not both. Both carry the same text.
8. `text_delta.id` and `thinking_delta.id` do not join to any item id.

### 9.3 Tool calls

1. A tool call has three lines: `item_started` (`tool_use`), `item_completed` (`tool_use`) and `tool_result`.
2. All three share one id: the tool call id.
3. A reader MUST join them by `id`. A reader MUST NOT join them by line position.
4. The `input` of a call is on `item_started` only.
5. The `item_completed.text` of a `tool_use` item is the tool name. It is not the output.
6. The output summary is `tool_result.outputSummary`. The full tool output is not on this route.
7. `tool_result.isError` is true when the tool reported an error. The run goes on.

### 9.4 Notice and error

1. A `notice` is not an end. The run goes on, or a later `turn_completed` ends the turn. The notices `reply_incomplete` and `stop_reason_unknown` come after the last `turn_completed`, before `run_finished`.
2. A reader SHOULD route on `notice.kind` and `notice.severity`.
3. An `error` ends a turn. It does not always end the run.
4. When `error.recoverable` is `false`, the run is paused and not over. The final outcome is `waiting`.
5. A fatal error outside the run (for example a failed session open) gives `error` and then `run_finished` with outcome `failed`.
6. `droppedToolCall: true` says that the reply ended inside a tool call. That call does not run. The text of this reply came before a tool call, so the next reply is not a next piece of it. The key is absent when no call was dropped.
7. Three notices tell what an automatic compaction did. `context_cut_no_summary`: older messages were removed with no summary, and the model gets the last `keptMessages` messages. `summary_input_cut`: the summary does not have `omittedMessages` older messages and `missingChars` characters of one more message. `compaction_failed`: there is no usable summary, and the history did not change. Its `category` is `incomplete_summary` or `request_failed`.

### 9.5 Run end

1. `run_finished.outcome` has one of five values.

| Outcome | Meaning |
| --- | --- |
| `completed` | The model ended the run with no tool call. |
| `truncated` | A guard ended the run. The model kept hitting a limit or kept closing with no end. Or the provider ended the last reply before it was complete. |
| `failed` | An error ended the run. |
| `aborted` | The user or the host stopped the run. |
| `waiting` | A permanent error paused the run. The host can fix the cause and send a new run on the same session. |

2. An abort gives `run_finished` with outcome `aborted`. It gives no `error` line from the failure path.
3. `run_finished` closes the event stream. A `result` line can follow it.

### 9.6 Status

1. A `status` line is not an end. The next `status` line replaces it.
2. `detail` tells more than `cause`. Its only value is `empty_reply`: the server sent a reply with nothing in it, for example because the URL is wrong. The key is absent for each other cause.
3. The retries after an empty reply have no limit. `nextDelayMs` on the first line of each such wait is 2000 or more.
4. A heartbeat of the same wait repeats `detail`.

```json
{"type":"status","phase":"retrying","attempt":2,"nextDelayMs":2000,"cause":"stream_closed_without_terminal","detail":"empty_reply","sessionId":"f0e2da2d-a7bd-4735-aae0-e5e2b7b8d286","seq":2,"ts":1798782704123}
```

## 10. Reader rules

1. A reader MUST read the stream line by line and parse each line as JSON.
2. A reader MUST ignore a key it does not know. The writer can add keys with no version bump.
3. A reader MUST skip a line whose `type` it does not know. The writer can add kinds. See section 12.
4. A reader SHOULD check `streamVersion` on `session_started`. When the value is not 1, it SHOULD stop and tell the user.
5. A reader MUST NOT expect `session_started` to be the first line. On a failure before the model is known, it is absent.
6. A reader MUST NOT expect a `result` line. Use `run_finished` to find the end of the events.
7. A reader MUST NOT expect `turn_started` to be the first line, and MUST NOT expect `turn_completed` or `error` to be the last line.
8. A reader SHOULD use `seq` to find a lost line.
9. A reader SHOULD read stdout until EOF. Do not stop at `run_finished`, because `result` can follow.

A minimal reader in TypeScript:

```ts
export interface RunSummary {
  sessionId: string | null
  text: string
  outcome: TurnOutcome | "unknown"
  errors: string[]
}

export function readStreamJson(raw: string): RunSummary {
  const summary: RunSummary = { sessionId: null, text: "", outcome: "unknown", errors: [] }
  let expectedSeq = 0
  for (const rawLine of raw.split("\n")) {
    if (rawLine.length === 0) continue
    const line = JSON.parse(rawLine) as StreamJsonLine
    if (line.seq !== expectedSeq) throw new Error(`gap in seq: expected ${expectedSeq}, got ${line.seq}`)
    expectedSeq = line.seq + 1
    switch (line.type) {
      case "session_started":
        if (line.streamVersion !== 1) throw new Error(`unsupported streamVersion ${String(line.streamVersion)}`)
        summary.sessionId = line.sessionId
        break
      case "text_delta":
        summary.text += line.text
        break
      case "error":
        summary.errors.push(line.message)
        break
      case "run_finished":
        summary.outcome = line.outcome
        break
      default:
        // Ignore every other kind, and every kind this version does not know.
        break
    }
  }
  return summary
}
```

## 11. Version and change rules

1. `streamVersion` names the format version. This spec is version 1.
2. The code says a breaking change bumps `streamVersion`.
3. These changes are breaking:
   1. Remove a key.
   2. Rename a key.
   3. Change the type of a key.
   4. Remove a kind.
   5. Change the meaning of a value.
   6. Change the line order.
4. These changes are not breaking:
   1. Add a key.
   2. Add a kind that the route does not pass today.
5. The core changelog lists three changes of 2026-10-31 as breaking for readers: the `session_started` first line, the envelope keys and the `run_finished` last line. `streamVersion` is still 1. This spec takes the post-change format as version 1.
6. The `json` route is frozen. It keeps the legacy kinds and has no envelope.
7. A change to this route needs a change to this spec in the same commit.

## 12. Kinds not on the wire

The core has more event kinds. The stream-json route does not write them today. A future version can add them. A reader MUST skip them.

| Kind | Opt in | Meaning |
| --- | --- | --- |
| `block_started`, `block_stopped` | `emitDeltas` | A streamed text or thinking block opens and closes. |
| `retry-boundary` | `emitDeltas` | A retry started after streamed text. The CLI writes a `text_delta` line for it. This was not checked in a live run. |
| `tool_call` | none | The model asked to run a tool. |
| `tool_output` | sink `kinds` entry | The tool output text, cut to 16 KiB. |
| `quota` | none | Provider quota news. |
| `user_message` | none | The text the user sent, or text queued during the run. |
| `ask_user` | none | The loop asks the user a question. |

## 13. Known gaps

These are facts of the current writer. They are not decisions. The owners can decide to keep them or fix them.

1. A failed run (unknown provider) writes no `result` line. A successful run writes one. The behavior for `aborted`, `truncated` and `waiting` was not checked.
2. The turn event calls a usage key `cacheCreationTokens`. The `result` line calls the same value `cacheWriteTokens`.
3. `streamVersion` is 1 even after the three breaking changes of 2026-10-31.
4. The core type `StreamJsonLine` has no `result` member. The CLI defines `ResultLine`.
5. `item_started` carries the full tool `input` with no size limit. A large write call gives a very large line.
6. The `item_*` lines are not live. A reader that wants live progress must use the deltas and `tool_result`.

## 14. Examples

A real run. The test transport gave the fixed reply `PONG`, so the token counts are test values.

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

A real failed run (unknown provider). Exit code 1. The run writes no `session_started` and no `result`.

```jsonl
{"type":"error","message":"unknown provider \"no-such-provider\"","sessionId":"8e2f4a6c-1b3d-4e5f-a7b9-c0d1e2f3a4b5","seq":0,"ts":1796078936689}
{"type":"run_finished","outcome":"failed","sessionId":"8e2f4a6c-1b3d-4e5f-a7b9-c0d1e2f3a4b5","seq":1,"ts":1796078936689}
```

A tool call example, made with the real serializer and made up values, is in `docs/stream-json-format.md`, section 3.8, example B.

## 15. Verification status

| Claim | Status | Evidence |
| --- | --- | --- |
| Types of events, envelope and `session_started` | Verified Offline | Read from `events.ts`, `stream-json-writer.ts` and the core changelog |
| The TypeScript blocks compile under `strict` | Verified Offline | `tsc` exit 0 on the extracted blocks, 2026-11-30 |
| The spec event types accept the core `AgentEvent` kinds, `SessionStartedLine` and the CLI `ResultLine` | Verified Offline | `tsc` exit 0 on a two way assignability check. A negative control (narrowed `outcome`) failed as expected |
| The reader in section 10 gives the right result | Verified Live (on captures) | Run on the two real captures: `completed` with text `PONG`, and `failed` with one error |
| Line order of a successful run and of an unknown provider failure | Verified Live (test transport) | Two real CLI runs on 2026-11-30 |
| `ResultLine` keys | Verified Offline and Live | `result-line.ts` and one real run |
| Order for `aborted`, `truncated` and `waiting` runs | Assumed | Not run |
| Key order of a `tool_use` `item_started` | Verified Offline | Made with the real serializer |
| Live tool call run | Not verified | The test transport cannot make a tool call |

## 16. Sources

1. `minimal-agent-core/src/sdk/events.ts`
2. `minimal-agent-core/src/sdk/stop-policy.ts`
3. `minimal-agent-core/src/agent/turn-notice.ts`
4. `minimal-agent-core/plugin-api/src/llm/canonical-events.ts`
5. `minimal-agent-core/src/llm/error-hint.ts`
6. `minimal-agent-core/docs/CHANGELOG.md` (entries of 2026-10-31)
7. `minimal-agent-cli/src/startup/stream-json-writer.ts`
8. `minimal-agent-cli/src/startup/run-non-interactive.ts`
9. `minimal-agent-cli/src/oneshot/result-line.ts`
10. `minimal-agent-cli/src/e2e/stream-json-session.e2e.test.ts`
11. `minimal-agent-core/src/bus/status-port.ts`
