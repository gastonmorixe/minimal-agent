---
project: "minimal-agent"
id: "044"
title: "After an abort the editor gets the changed prompt, not the typed one"
type: finding
status: done
priority: P3
area: ["cli"]
found-by: { name: Kenneth, sid: "2bc744b0-bec1-4a3e-80bd-c1be6c7cac85" }
source: "By reading the code only. The fault was not run before the repair."
landed: { cli: "611c7e5a" }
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
    change: done
    summary: "Cli 4c16c6c6 and 611c7e5a: both abort paths use one helper that gives back the typed text. Checked in the code and in the tests."
---

# 044: After an abort the editor gets the changed prompt, not the typed one

Done in cli `4c16c6c6` and `611c7e5a`. The line numbers in "Problem" are for cli
`ce04ada6`, before the repair. The others are for `611c7e5a`. The file is
`src/repl-live-area.ts` if no other file is named.

## Problem

A `turn.willStart` listener of a plugin or a hook can change the prompt before the model
gets it. The loop keeps the changed text (`:951`). After an abort, the echo (`:1418`)
and the editor (`:1430`) get that changed text. The user does not see the text that he
typed.

Prompts that still wait in the queue come back as typed (`:1428`), because the listeners
did not run for them. So one editor text can have both forms.

## Why it matters

The user edits text that he did not write. On the next submit the listeners run again,
on text that they already changed. If a second change does harm is not checked.

Who can see it: a user with one of these listeners, who stops a turn. Seven plugins
listen to `turn.willStart`. By reading, three can change the text: `ma-prompts-plugin`,
`ma-intercom-plugin` and `ma-hooks-plugin`. The other four do not change it.

## The repair

Both abort paths now call one helper, `abortTurn` (`src/repl-turn-record.ts:135-150`):

- The abort before the run, during the `turn.willStart` listeners: `:980`.
- The abort during the run: `:1437`.

The helper uses `item.text`, the typed text, for the echo (`:139` there) and for the
editor (`:147-149` there). The changed text (`will.text`, `:984`) goes only to the model.

The editor gets the aborted prompt, then the typed prompts that wait in the queue, then
the unsent draft. A queued command and an inject stay in the queue and run next.

## Measured and not measured

- Tests in `src/repl-live-area.early-abort.test.ts`: `:446` aborts during the run, with a
  listener that changes the text. `:389` aborts during the listener. In both, the editor
  has the typed text.
- By reading: the echo of the abort during the run has the typed text. Test `:446` counts
  the echo and does not check its text.
- By reading: a second submit starts from the typed text, so the listeners change it one
  time. No test submits it again.

## Done when

- Done: a test with a listener that changes the text aborts the turn during its run. The
  editor has the typed text.
- Done: an abort during the listener gives the typed text.
- By reading only: a second submit gives the model text that was changed one time.

## Where it is

- On main in the cli: `4c16c6c6` (the helper) and `611c7e5a` (a draft of only spaces
  stays).
- Related: [043](043-alt-m-mode-only-turn.md), the same abort path, open.
  [050](050-early-abort-known-limits.md), the known limits of the repair.
