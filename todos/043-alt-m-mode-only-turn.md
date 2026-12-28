---
project: "minimal-agent"
id: "043"
title: "Alt+M during a turn probably does not start the mode-only turn"
type: finding
status: open
priority: P3
area: ["cli"]
found-by: { name: Kenneth, sid: "2bc744b0-bec1-4a3e-80bd-c1be6c7cac85" }
source: "By reading the code only. It was not run and not reproduced."
created-at: "2026-12-28T01:09:26-0300"
created-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
updated-at: "2026-12-28T02:07:07-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-28T01:09:26-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: created
    summary: "Added from the leftover work of release 0.1.3."
  - at: "2026-12-28T02:07:07-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: updated
    summary: "Corrected the line numbers for cli 611c7e5a. The repair of ESC during the start hooks did not change this fault."
---

# 043: Alt+M during a turn probably does not start the mode-only turn

The line numbers are for cli `611c7e5a`, file `src/repl-live-area.ts` if no other file
is named.

## Problem

Alt+M must stop the turn that runs and start a new turn that has only the mode change.
By reading, the first part works and the second part does not:

1. The handler puts an item with no text in the queue (`:214`) and asks for an abort
   (`:222`).
2. The abort path calls `abortTurn` (`:1437`). It takes each typed item out of the queue
   (`src/repl-turn-record.ts:142-145`). The Alt+M item has no `source`, so it counts as
   typed (`:96-101` there). There is no condition for Alt+M. Only the abort marker for the
   model has one (`:1416`).
3. `formatRestoredMessages` drops texts that are empty (`src/editor/queue-restore.ts:50`).

So the item is gone, and the loop waits for the next input. The comment at `:193-199`
describes the turn that does not come.

The repair of ESC during the start hooks (cli `4c16c6c6` and `611c7e5a`) did not change
this. It moved the code of step 2 to `abortTurn`, and the item is still dropped. In the
time of the start hooks Alt+M does nothing (`:207`), as before.

## Why it matters

The user presses Alt+M to continue in a different mode. If the reading is correct, the
turn stops, its prompt goes back to the editor, and nothing runs until the user presses
Enter.

## Measured and not measured

- Measured: nothing.
- By reading: the three steps above. Two sub-agents read them independently
  on cli `ce04ada6`. They were read again on `611c7e5a`.
- The test `src/repl-live-area.turn-signal.test.ts:132-134` checks only that the abort
  signal comes. It does not check the next turn.
- Not checked: if `agent.run` can take the item through `takeQueuedText` (`:1250`) after
  the abort and before `:1437`.
- Not checked: if the mode change goes out with the next prompt of the user.

## Next step

1. Write a test that changes the mode, presses Alt+M during a turn, and waits for the
   next turn.
2. If it passes, set this todo to rejected and say why the reading was wrong.
3. If it fails, decide what the abort path must do for a mode interrupt: keep the item
   with no text, and decide if the old prompt goes back to the editor or runs again.

## Done when

- The test shows that the next turn starts with the new mode and with no key press.
- Prompts that waited in the queue are not lost, and their order is tested.
- ESC and Ctrl+C behave as before.

## Where it is

- No branch and no worktree, because no work started.
- Related: [044](044-abort-restores-changed-text.md), the same abort path.
