---
project: "minimal-agent"
id: "049"
title: "ESC that arrives in the same read as Enter does not stop the reply"
type: finding
status: open
priority: P2
area: ["cli"]
found-by: { name: Kenneth, sid: "2bc744b0-bec1-4a3e-80bd-c1be6c7cac85" }
source: "Measured with a probe on v0.1.2, v0.1.3 and cli 907de459. The cause is by reading."
created-at: "2026-12-28T02:07:07-0300"
created-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
updated-at: "2026-12-28T02:07:07-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-28T02:07:07-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: created
    summary: "Added from the leftover work of release 0.1.3 (fault P1)."
---

# 049: ESC that arrives in the same read as Enter does not stop the reply

The line numbers are for cli `611c7e5a`. Short names: KD = `src/editor/key-dispatch.ts`,
LA = `src/repl-live-area.ts`, WIR = `src/repl-compact-wiring.ts`.

## Problem

When Enter and ESC come to the cli in one read of stdin, the turn starts and the ESC does
not stop it. By reading, this is the cause:

1. Enter calls `host.submit()` and then returns from the key loop (KD:665-666, and
   KD:547-550 for an Enter in the kitty form).
2. The ESC bytes stay in `pending`. No timer starts for them.
3. The next read adds its bytes to `pending`, and only then the loop runs again (KD:295-296).

With a bare ESC, a second ESC makes the pair `ESC ESC` in `pending`. The parser drops the
pair as an unknown sequence (KD:919-920, :943-944). So the second ESC is lost too.

## Why it matters

The user wants to stop a reply, and the reply continues. It can use tokens and run tools.

A person cannot type the two keys that fast. But a blocked event loop, a slow SSH link or a
key macro can join them in one read. This list is by reading and was not measured.

## Measured and not measured

Measured with the probe `early-key-2.py`, one write to a pty for the two keys:

| Case | Result |
| --- | --- |
| Enter + bare ESC | Lost 5 of 5. A second ESC did not stop the turn in 3 s |
| Enter + kitty ESC (`ESC [27u`) | 3 of 3: the abort came only after the next key, about 506 ms after it |

- The result is the same on `v0.1.2`, on `ce04ada6` (`v0.1.3`) and on cli `907de459`, which
  has the repair of ESC during the start hooks. `611c7e5a` has the same KD and LA files.
- Control on `907de459`: a bare ESC in its own write, 5, 20, 50 or 200 ms after Enter,
  stopped the turn 20 of 20 times.
- Not measured: how often one read has the two keys in real use. Ctrl+C in the same read.

## Ideas (no reviewed design exists)

A withdrawn design (revision 3) had two parts. Part 1 opens the turn when its prompt leaves
the queue. It is on main in a changed form (`4c16c6c6`). Part 2 was for this fault:

1. In KD, replace `return` after the two `host.submit()` calls with `continue`, so the rest
   of the read is handled at once.
2. Open the turn in `enqueuePrompt`, in the same stack as the Enter, so that the key finds
   an open turn. Do this only when the source is `"user"`, the loop is at its waiter, the
   queue was empty, no compact runs and no turn is open.

**A smaller idea, by reading only:** do only step 1. A single ESC acts after the
double-ESC time of 500 ms (KD:396-414), and the turn is usually open then. But a Ctrl+C in
the kitty form acts at once, before the turn opens, and would meet an idle editor.

## Faults that the check found in part 2

The check was by reading, on code before `4c16c6c6`. The places are for `611c7e5a`.

- **The waiter test is not exact.** `resolveWaiter !== null` does not prove that the loop
  waits. `compact.idle` can continue because the compact ended (WIR:255-257). Then
  `resolveWaiter` is old and not null.
- **An unknown `/foo` opens a turn.** Only a routed slash line has no turn. `submitSlash`
  returns false for an unknown one (WIR:223-225), and it goes to `enqueuePrompt` as `"user"`
  (LA:772-773).
- **Nothing shows that a command runs.** `/history-edit` can empty the queue (LA:692) after
  an early open. The turn is then open with no item.
- **A `/compact` that starts while a turn is open does not own the abort bus**
  (`src/repl-compact-gate.ts:87-91`). If the turn closes first, ESC cannot stop the compact.
  `4c16c6c6` queues slash lines while a turn opens (WIR:232). Check if that is sufficient.
- **The order in `enqueuePrompt` matters.** Read the conditions before the item goes into the
  queue (LA:711) and before `wakeWaiter()` (LA:716), which clears `resolveWaiter`.
- **The design did not name the file** of the two `host.submit()` places. It is KD.

New with the code on main, by reading: the loop closes each open turn at its start (LA:932)
and then opens a new one (LA:960). An early turn that ESC aborted would be replaced by a
new turn with no abort. Part 2 must change these two places.

Two more limits of part 2:

- When the loop is not at its waiter and no turn is open (after a turn, during a queued
  command, at the start), a key in the same read still meets an idle editor.
- An ESC acts 500 ms or more after the key. If its turn ends in that time and a queued
  turn starts, the ESC stops the wrong turn. This is an old fault.

## Next step

1. Write the failing tests first, with one `onData` call for each: Enter with a bare ESC,
   with a kitty ESC, with a kitty Ctrl+C, and a kitty Enter with `\x03` after it.
2. Test the smaller idea. Then decide if Ctrl+C makes the early open necessary.
3. Get a review of the design before the code.

## Done when

- Each test of step 1 gives one submit, an empty `pending` and one abort, with no more keys.
- Enter + ArrowUp in one read leaves no open turn, and the prompt is not lost.
- An abort does not touch the next turn.
- The probe gives ABORTED for the two cases of the table.

## Where it is

- No branch and no worktree, because no work started.
- Not part of this todo: `\r\x03` in one read after a plain Enter. KD:653-656 reads it as
  pasted text, so it adds a new line and does not submit. It needs its own decision.
- Notes on the Pi, not permanent: `/tmp/release-0.1.3/` (`early-key-2.py`,
  `early-evidence/`, `design-early-key-fixes-r3.md`, `design-early-key-verify-cli.md`).
- Related: [050](050-early-abort-known-limits.md), the limits of the repair on main.
