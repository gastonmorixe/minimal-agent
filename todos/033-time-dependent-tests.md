---
project: "minimal-agent"
id: "033"
title: "Tests that depend on the speed of the computer"
type: finding
status: open
priority: P3
area: ["ma-security-plugin", "ma-acp-plugin", "core", "cli", "delta-proxy", "ci"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Notes of the sessions of 2026-12-25, checked in the code. The failures are from the notes."
created-at: "2026-12-25T19:36:27-0500"
created-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
updated-at: "2026-12-28T02:07:07-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: created
    summary: "Added from the inventory of worktrees and pending work of 2026-12-25."
  - at: "2026-12-28T01:09:26-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: updated
    summary: "Added the cli tests that depend on speed: child processes on the default limit of 5 s, and asserts on elapsed time. Found by Kenneth (2bc744b0), by reading only."
  - at: "2026-12-28T02:07:07-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: updated
    summary: "Added the measured time of the cli gate: 160.78 s for 5889 tests, the slowest 9653 ms."
---

# 033: Tests that depend on the speed of the computer

The line numbers are for core `3bd22540`, plugins `e767ecbb` and delta-proxy
`811b647`. The line numbers of the cli part are for cli `ce04ada6`.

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

### The cli tests (added 2026-12-28)

**Child processes on the default limit.** About 46 cli tests start the full cli, or a
similar process, and have the default limit of 5 s. In most of these files the kill time
of the child is longer than the limit of the test, so the test fails first. All paths
start at `src/`:

| Test file | Tests | Kill time of the child |
| --- | --- | --- |
| `e2e/output-format-g3.e2e.test.ts` | 7 | 8 s |
| `e2e/output-mode.e2e.test.ts` | 5 | 8 s |
| `e2e/dump-command.e2e.test.ts` | 8 | none |
| `e2e/e2e-smoke.test.ts:49`, `:138` | 2 | 20 s |
| `e2e/startup-errors.e2e.test.ts` | 7 | 15 s |
| `e2e/open-responses.e2e.test.ts` | 5 | 15 s |
| `e2e/resume-stream-json.e2e.test.ts` | 4 | 20 s |
| `e2e/stream-json-session.e2e.test.ts:85` | 1 | 20 s |
| `index.test.ts:104`, `:113`, `:119`, `:138` | 4 | 30 s |
| `startup/embedded-plugins.test.ts:141` | 1 | 30 s |
| `oneshot/or-input.test.ts:343`, `:349` | 2 | none |

Two more files start a different process on the default limit:
`architecture/core-boundary.test.ts:267` (a Node check of all sources) and
`update/install-sh.test.ts` (the install script, kill time 30 s).

**Asserts on elapsed time.** 11 cli test files have one. The tightest are:

| Test | Assert |
| --- | --- |
| `host-countdown.test.ts:46` | Less than 20 ms |
| `startup/startup-plugin-rows-emit.test.ts:48` | Less than 200 ms, with a budget of 20 ms |
| `input/editor-buffer.spans.test.ts:263` | Less than 200 ms, processor speed |
| `cli/shell-layout/corpus.test.ts:70` | Best run less than 200 ms, processor speed |
| `e2e/headless-bg-wait.e2e.test.ts:229` | A real process ends in less than 1.5 s |
| `repl.abort.test.ts:572` | Less than 4 s, and its poll (`:566`) has the same limit |

The others have a limit of 500 ms or more: `startup/headless-wrap-up.spawn.test.ts`,
`terminal/nerd-glyph-width.test.ts`, `ui/term-caps.test.ts`,
`startup/graceful-shutdown.test.ts` and `ui/command-table-width.test.ts`.

## Why it matters

A false failure costs a CI run and an examination. It also teaches people to run a
red test again, and then a real fault can pass.

## Measured and not measured

- Measured by Isabella: 60 runs with no added load and 50 runs with 40 busy loops,
  with 0 failures. So the failure of 1 in 26 is not reproduced.
- By reading: the risk in the ACP test and in `tool-call-waves.test.ts`.
- A guess: that the CI run stopped because of a test. Nothing proves it.
- By reading, for the cli: the limits, the kill times and the asserts. The count of 46 is
  the number of tests in files that use a spawn helper. Not each test body was read.
- Measured, for the cli: the gate at cli `85288797` on a Raspberry Pi 5 (2026-12-28) ran
  5889 tests in 160.78 s. The slowest test took 9653 ms (`stream-json large output`, about
  8 MB of stdout).
- Not measured, for the cli: a failure under load.

## Next step

1. `fix4.test.ts`: use a relative limit, or give small budgets a fixed margin.
2. The two wave tests: wait for the event, with a long limit, not for a fixed time.
   The repair in core `3bd22540` is a model.
3. delta-proxy: assert the 1 s limit of 014 on a quiet computer, or write in the test
   why it accepts 3 s.
4. If a wave test fails again, keep the full log and add it here.
5. cli child processes: give each test an explicit limit of 30 s, and each child a kill
   time below it, for example 20 s. Give `core-boundary.test.ts:267` 60 s.
6. cli elapsed time: use an injected clock, or assert the event and not the time. For
   `headless-bg-wait.e2e.test.ts` keep the assert on stderr (`:228`) as the proof and make
   the time limit longer. A CPU time assert, as in `e2e/e2e-smoke.test.ts:46`, is a model
   for processor speed.

## Done when

- The three tests in the table pass 50 of 50 times while 40 busy loops run.
- Each of them still fails when its feature is broken on purpose.
- No cli test that starts a child process has the default limit of 5 s, and each kill time
  is below the limit of its test.
- Each elapsed-time assert of the cli is replaced, or has a reason in the test.
- The limit of 014 has a test, or a reason in the test.
- The failure of 1 in 26 has a cause, or this file says that it did not come back in
  a stated number of runs.

## Where it is

- No branch and no worktree for the open points, because no work started. The landed
  repair is core `3bd2254022947f49cfd4008a034cac241a4dfbc9`.
- Logs and scripts: `~/Projects/data-backup/wave-tests-20261225`.
- The cli inventory is on the Pi: `~/.cache/ma-kenneth-scratch/cli-tmux-tests-inventory.md`.
- Related: [045](045-tmux-tests-without-drivers.md) (two tmux tests that never run),
  [047](047-slow-core-tests.md) (slow core tests),
  [017](017-core-sse-grace-test-timing.md) (the same kind of fault, done),
  [027](027-delta-proxy-old-restart-safe.md) part 2 (two cache tests). No idea file.
