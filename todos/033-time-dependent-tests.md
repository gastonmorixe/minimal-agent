---
project: "minimal-agent"
id: "033"
title: "Tests that depend on the speed of the computer"
type: finding
status: open
priority: P3
area: ["ma-security-plugin", "ma-acp-plugin", "core", "delta-proxy", "ci"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Notes of the sessions of 2026-12-25, checked in the code. The failures are from the notes."
created-at: "2026-12-25T19:36:27-0500"
created-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: created
    summary: "Added from the inventory of worktrees and pending work of 2026-12-25."
---

# 033: Tests that depend on the speed of the computer

The line numbers are for core `3bd22540`, plugins `e767ecbb` and delta-proxy
`811b647`.

## Problem

Some tests pass or fail with the load of the computer, not with the code:

| Test | Time dependence | Failure seen |
| --- | --- | --- |
| `ma-security-plugin/src/rules/fix4.test.ts:175` | A regex step must take less than half of its budget. One budget is about 0.5 ms | One time, on a busy computer |
| `ma-acp-plugin/permission.wave.test.ts:107` | Waits 50 ms two times and expects that all queued work is done | None known |
| core `src/sdk/tool-call-waves.test.ts:43` | Waits three timer rounds for a module to load | None known |

Also open:

1. **A wave test of core failed 1 time in 26 runs.** Core `3bd22540` repaired two
   proven faults in the test file, but they do not explain this failure.
2. **No test has the limit of 014.** [014](014-delta-proxy-upstream-eof.md) says that
   `delta.done` comes in less than 1 s. Its test accepts 3 s
   (delta-proxy `src/main.rs:3391`).
3. **CI run 51814969138** was cancelled. The notes say that "Check core" ran for 54
   minutes. The cause is not proven. The CI steps have time limits now.

## Why it matters

A false failure costs a CI run and an examination. It also teaches people to run a
red test again, and then a real fault can pass.

## Measured and not measured

- Measured by Isabella: 60 runs with no added load and 50 runs with 40 busy loops,
  with 0 failures. So the failure of 1 in 26 is not reproduced.
- By reading: the risk in the ACP test and in `tool-call-waves.test.ts`.
- A guess: that the CI run stopped because of a test. Nothing proves it.

## Next step

1. `fix4.test.ts`: use a relative limit, or give small budgets a fixed margin.
2. The two wave tests: wait for the event, with a long limit, not for a fixed time.
   The repair in core `3bd22540` is a model.
3. delta-proxy: assert the 1 s limit of 014 on a quiet computer, or write in the test
   why it accepts 3 s.
4. If a wave test fails again, keep the full log and add it here.

## Done when

- The three tests in the table pass 50 of 50 times while 40 busy loops run.
- Each of them still fails when its feature is broken on purpose.
- The limit of 014 has a test, or a reason in the test.
- The failure of 1 in 26 has a cause, or this file says that it did not come back in
  a stated number of runs.

## Where it is

- No branch and no worktree for the open points, because no work started. The landed
  repair is core `3bd2254022947f49cfd4008a034cac241a4dfbc9`.
- Logs and scripts: `~/Projects/data-backup/wave-tests-20261225`.
- Related: [017](017-core-sse-grace-test-timing.md) (the same kind of fault, done),
  [027](027-delta-proxy-old-restart-safe.md) part 2 (two cache tests). No idea file.
