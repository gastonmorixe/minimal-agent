---
project: "minimal-agent"
id: "026"
title: "The native delta reader keeps each chunk in memory until the reply ends"
type: finding
status: open
priority: P3
area: ["core delta-proxy"]
found-by: { name: Brenda, sid: "369de4cc-b163-40af-a63c-de9496130510" }
source: "Review of 019 by Brenda, measured. Not seen as a problem in real use."
created-at: "2026-12-25T16:17:11-0500"
created-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T16:17:11-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: created
    summary: "Moved here from the follow-up of 019."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Added the part 'Where it is'."
---

# 026: The native delta reader keeps each chunk in memory until the reply ends

The line numbers are for core `fc0c98dc`.

## Problem

`plugin-api/src/llm/delta-proxy/split-sse.ts` makes one promise, `cancelWake`, for
the full reply (`:115`). Each read uses it again in `Promise.race` (`:300`). Each
race adds a reaction to that promise, and the reaction keeps its chunk.

019 repaired the same pattern in the generic codec (`sse.ts`, core `a1f18d14`).

## Evidence

- Brenda measured 10.3 MB of heap growth for one reply of 30000 small chunks.
- By reading, the memory is free after the reply ends. This is not measured.

## Proposal

Use the pattern of `sse.ts`: one wake function for the present race only.

## Done when

- A test shows that the heap does not grow with the number of chunks in a reply.
- A cancel still ends a silent reply immediately.

## Where it is

- No branch, no worktree and no backup, because no work started.
- The model for the repair is on main: core
  `a1f18d14ad7798751abbf8cafade0e6741c50d43`.
