---
project: "minimal-agent"
id: "050"
title: "Known limits of the abort during the turn start hooks"
type: finding
status: open
priority: P3
area: ["cli", "core", "ma-hooks-plugin", "ma-session-info-plugin"]
found-by: { name: Kenneth, sid: "2bc744b0-bec1-4a3e-80bd-c1be6c7cac85" }
source: "By reading the code, during the design and the review of cli 4c16c6c6 and 611c7e5a. No limit was reproduced."
created-at: "2026-12-28T02:07:07-0300"
created-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
updated-at: "2026-12-28T02:07:07-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-28T02:07:07-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: created
    summary: "Added from the leftover work of release 0.1.3 (limits of the repair of fault G)."
---

# 050: Known limits of the abort during the turn start hooks

The line numbers are for cli `611c7e5a`, plugins `3541c916` and core `6df8cbb1`.

## Problem

Cli `4c16c6c6` and `611c7e5a` let ESC and Ctrl+C stop a turn while its `turn.willStart`
listeners run. Plugins `3541c916` is a part of the repair. These limits stay.

### Limits in the plugins

- **The switch note is lost.** `ma-session-info-plugin` (priority 60) runs before the hooks
  listener (50) and takes its note (`lib/target-notes.ts:76-78`). After an abort, the model
  does not get the note about a changed model or credential.
- **Context of async hooks is lost.** The hooks engine takes the queued context before it
  runs the hooks (`ma-hooks-plugin/engine/engine.ts:710`). An abort drops it.
- **A hook with `async: true` continues.** It gets the signal of its own queue, not the
  signal of the turn (`engine.ts:651-661`).
- **An abort is logged as a hook error.** The exception for a run that we stop is only for
  observation channels (`engine.ts:591`, `:596`, `:636`). With `failClosed` it also makes a
  `deny` (`:600-601`), which the hook bus drops.

### A start with no end

An abort before the run sends no `turn.aborted` and no `turn.didEnd`, because `agent.run`
did not start. A listener that saw the start then sees no end.

- The first-party listeners that need the pair are safe when the hooks listener is the slow
  one. `ma-tasks-plugin` and `ma-memory-plugin` have priority 10, so they run after it.
- A third-party listener above priority 50 that pairs start and end sees a start with no end.
- An async third-party listener below priority 10 can cause the same for tasks and memory.

### A completed chain and a stopped chain look the same

The hook bus returns `halted: false` for the two (core `src/plugins/hooks/hook-bus.ts:170`
and `:184`). If the chain completes and the signal aborts at the same moment, the cli drops
the turn, but all listeners saw its start. The comment at cli `src/repl-live-area.ts:973-974`
names this limit.

A possible core change: add `aborted: true` to the result at `:170` and `:184`. The cli can
then know that the chain completed, and send the end event.

### Limits in the cli

- **A restored queue item counts as typed.** The queue file keeps only `text`, `commitLines`
  and `submittedAt` (core `src/session/queue-store.ts:127-131`, `:196-200`). So an inject
  that comes back from disk has no `source`, and an abort puts it in the editor
  (`src/repl-turn-record.ts:96-101`). An old limit.
- **Two emit sites give no abort signal:** `src/startup/run-host-mode.ts:637` and
  `src/startup/run-non-interactive.ts:734`. As before the repair.
- **`src/repl-live-area.ts` is full.** Kenneth reports 810 lines, and the lint limit is 810
  (`max-lines`, `.oxlintrc.json:44-51`, with no blank lines and no comments). A simple count
  for this file gave 809. The next change there must move code out first.

## Tests that do not exist

- A queued command with more than one output.
- A command that was queued during a compact job, for the insert at the front of the queue.
- Ctrl+C and a bare ESC byte during the chain, as unit tests. The unit tests use only the
  kitty ESC.
- A real slow hook of the hooks plugin.
- The second ESC on a `/compact` that was queued during the chain.
- Other users of `queuePos` in `prompt.submitted`. A search found only a type in
  `ma-title-plugin/lib/host-types.ts:128`.

The list is from Kenneth. The reviewer (Veronica) accepted it as not blocking. The third
point was checked again in `src/repl-live-area.early-abort.test.ts`.

## Why it matters

Each limit is narrow: it needs an abort during the start hooks, or a restored queue. The
lost switch note and the lost hook context are the ones that change what the model knows.

## Measured and not measured

- Measured on cli `907de459` with a simulated hook of 1500 ms: a kitty ESC and a Ctrl+C,
  100 ms after Enter, stopped the turn 3 of 3 times each. The simulated hook ignores the
  signal, so the abort showed at 1506 ms, after the hook ended.
- By reading: all limits above. None was reproduced.

## Proposal

1. Core: add `aborted: true` to the chain result. Use it in the cli.
2. Hooks plugin, its own commit: put the queued context back after an abort, give the
   `async: true` hooks the two signals, and do not log an abort as an error.
3. Session-info plugin: take the note only when the turn runs, or put it back.
4. Move code out of `repl-live-area.ts` before the next change there.
5. Add the missing tests. Start with Ctrl+C and the real slow hook.

## Done when

- Each limit is repaired, or this file gives the reason to accept it.
- Each test in the list exists, or this file gives the reason why not.

## Where it is

- No branch and no worktree, because no work started.
- Related: [044](044-abort-restores-changed-text.md) (the typed text, done),
  [043](043-alt-m-mode-only-turn.md) (the Alt+M item with no text),
  [049](049-esc-with-enter-in-one-read.md) (ESC in the same read as Enter).
