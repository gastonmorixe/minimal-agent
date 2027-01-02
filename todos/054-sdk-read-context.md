---
project: "minimal-agent"
id: "054"
title: "A custom SDK executor can credit Read before the SDK saves the result"
type: finding
status: open
priority: P1
area: ["core"]
found-by: { name: Juan, sid: "5fa4d94e-0390-47ee-9a01-ad7995fda164" }
source: "Juan's code review of D1b. Reproduced offline with a forced append failure."
created-at: "2027-01-01T17:40:28-0500"
created-by: { name: Steven, sid: "734cb9a5-de52-430f-ad39-1ce405f306df" }
updated-at: "2027-01-01T17:41:34-0500"
updated-by: { name: Steven, sid: "734cb9a5-de52-430f-ad39-1ce405f306df" }
log:
  - at: "2027-01-01T17:41:34-0500"
    session: Steven
    sid: "734cb9a5-de52-430f-ad39-1ce405f306df"
    change: created
    summary: "Recorded Juan's D1b finding and the offline append failure test."
---

# 054: A custom SDK executor can credit Read before the SDK saves the result

## Problem

A custom executor that passes `{...context}` or omits `context` loses the key to the private `WeakMap`.
Without its own store, `ToolExecutorAdapter` can then credit `Read` before the SDK appends the result.
If the append fails, `Write` after resume may overwrite bytes the model never saw.
No known first-party case.

## Evidence

The offline safety check exited `1`. With copied or omitted context, `Write` replaced the file.
With unchanged context, `Write` refused a partial read and preserved the original bytes.
Direct reads and `Write` passed with `{ text }` and in a separate test without context.
The test forced an append error, not a process crash.
See `minimal-agent-core/src/sdk/read-delivery.ts`, `minimal-agent-core/src/sdk/tool-calls.ts`
and `minimal-agent-core/src/loops/assemble.ts` in D1b.

## Reproduction

In `worktrees/bash-todo-steven/tmp/clone-context` (temporary probe, not shipped),
run `TMPDIR="$PWD" bun test ./context.test.ts` to keep test files in local scratch.

1. Use a fresh directory and session per variant. Create `input.txt` with `FIRST-PAGE\nHIDDEN-PAGE\n`.
2. Use `runToolCalls` with `SessionStorePersistence`. Give `ToolExecutorAdapter` an explicit `FileTrackingStore` and `store: null`.
3. Use the same wrapper for both reads: forward the original context, a copy or no context. Save `Read` with `offset: 0, limit: 1`.
4. In a new answer, read `offset: 1, limit: 1`. Make `appendToolResult` throw before saving that page.
5. Reopen the same session ID and directory. Check that history contains `FIRST-PAGE` but not `HIDDEN-PAGE`.
6. Without another read, call `Write` in a new answer with `replacement\n`. Check for refusal and unchanged bytes.

## Proposal

Identify SDK calls independently of context identity. If the SDK context is missing or unrecognized,
withhold new coverage unless the SDK confirms that it saved the matching successful result.
Compatibility cost: treating every call without context as a failure would also block intentional direct callers.

## Done when

1. Extend `minimal-agent-core/src/loops/read-delivery.test.ts` for all variants. Lost, failed or mismatched results never add coverage. Prior coverage stays valid.
2. Saving only the missing page later permits replacement in a later answer, never in the same answer.
3. Intentional direct calls still work without context. An adapter with its own store still saves each result once.
