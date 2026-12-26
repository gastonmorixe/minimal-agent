---
project: "minimal-agent"
id: "032"
title: "The stream watchdog does not remove its abort listener"
type: finding
status: done
priority: P3
area: ["core"]
landed: { core: "f0687789" }
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Read in the code of core 3bd22540. The memory was not measured."
created-at: "2026-12-25T19:36:27-0500"
created-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
updated-at: "2026-12-25T20:19:01-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: created
    summary: "Added from the inventory of worktrees and pending work of 2026-12-25."
  - at: "2026-12-25T20:19:01-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "Done: core f0687789."
---

# 032: The stream watchdog does not remove its abort listener

The line numbers are for core `3bd22540`.

## Problem

`withStreamWatchdog` (core `src/llm/transport/watchdog.ts:300`) adds an `abort`
listener to the signal of the caller. The file has no `removeEventListener`. The
option `once` removes the listener only if the abort occurs. The `finally` block at
the end clears only the timer.

## Why it matters

The signal of the caller lives for one user turn, with all its model calls. Each
attempt adds one more listener, and each listener keeps its `AbortController`. A
long autonomous turn has many attempts.

[019](019-delta-codec-turn-owner.md) had the same kind of fault. There, each
listener also kept data of the reply, so the memory grew by about the size of each
reply.

## Present state

No work started. The fault is on main.

## Measured and not measured

- By reading: the listener is never removed after a normal end or an error.
- A guess: each listener keeps little memory, because the closure holds only the
  controller. But code that listens to the inner signal can keep more. Measure it.

## Next step

Give the listener a name and remove it in the `finally` block. Then look for the same
pattern in the other files of `src/llm/transport`.

## Done when

- A test counts the listeners on the signal of the caller. The count is 0 after a
  normal end, an error, a watchdog limit, a post-stop close and an early stop of the
  consumer. It fails with the old code.
- A user abort during the stream still stops the request.

## Where it is

- No branch, no worktree and no backup, because no work started.
- Related: [019](019-delta-codec-turn-owner.md) (the same pattern, repaired),
  [026](026-split-sse-cancel-wake.md) (memory in the native reader). No idea file.
