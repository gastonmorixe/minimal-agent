---
project: "minimal-agent"
id: "047"
title: "Make the slow core tests faster"
type: performance
status: open
priority: P3
area: ["core", "tests"]
found-by: { name: Kenneth, sid: "2bc744b0-bec1-4a3e-80bd-c1be6c7cac85" }
source: "Times from one core gate log on a quiet Raspberry Pi 5, and 3 profile runs of the scan. The gains are estimates."
note: "Decision of Erik on 2026-12-28: not in the 0.1.3 work."
created-at: "2026-12-28T01:09:26-0300"
created-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
updated-at: "2026-12-28T01:09:26-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-28T01:09:26-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: created
    summary: "Added from the leftover work of release 0.1.3."
---

# 047: Make the slow core tests faster

The line numbers are for core `29033741`. The times are from a Raspberry Pi 5 with a load
of 1.2 to 1.5.

## Problem

The 7,918 timed core tests take 153 s in total. Two groups take much of it.

### Part 1: tests that wait on real timers

| Test file in `src/llm/transport/` | Time |
| --- | --- |
| `watchdog.test.ts` | 27.2 s |
| `canonical-send.timeouts.test.ts` | 18.1 s |
| `retry.test.ts` | 8.2 s |
| `terminal-less-recovery.integration.test.ts` | 5.2 s |

`src/network/delta-proxy-transport.watchdog.test.ts` adds 4.0 s.

The watchdog reads `Date.now()` and checks its limits in a `setInterval` of 1000 ms
(`src/llm/transport/watchdog.ts:306` and `:359-394`). It has no clock parameter. So each
test of a limit waits for at least one real tick. `canonical-send.timeouts.test.ts`
already moves the system clock (`:121`), but it also waits for the tick. The retry code
does have a clock parameter (`src/llm/transport/retry.ts:155` and `:278`).

### Part 2: the same scan of all core files runs 4 times

- `src/architecture/zero-baselines.test.ts:67` and `:89`
- `src/architecture/no-direct-writes.test.ts:84`
- `src/architecture/public-closure.test.ts:142`

Each scan starts a Node process through `scanSourcesWithTypeScript`
(`src/architecture/sdk-port-boundaries-scan.ts:606`). Nothing keeps the result.

## Measured and not measured

- Measured: the test times above. One scan takes 1.9 to 2.1 s in the two tests of
  `zero-baselines.test.ts`. The 578 files of the first scan are all in the 604 files of
  the second one.
- Not measured: the scans in the two other files.
- Estimate for part 1: about 60 s less, from the sums of the table.
- Estimate for part 2: about 2 s in `zero-baselines.test.ts`. About 6 s in total, but only
  if `bun test` shares module state between test files. That is not verified.
- Not checked: if the fake timers of Bun control `setInterval` and `Date.now()` together
  with async streams. No test in core uses `useFakeTimers` now.

## Risk today

Low. Most of the slow timer tests have an explicit limit of 10 to 30 s, and a timer wait
does not grow with the load. The tests in `delta-proxy-transport.watchdog.test.ts` take
2.0 s on the default limit of 5 s. The two scan tests get an explicit limit of 20 s in
the landing of 2026-12-28.

## Next step

1. Part 1: try fake timers in one watchdog test. If they do not work, give the watchdog a
   clock parameter, as the retry code has. The watchdog is protected code: core
   `AGENTS.md` forbids a change to it as a side effect, so make it a change of its own.
2. Part 2: keep the scan result in the scan module. Put the file content in the key, so
   that a fixture folder does not get an old result. First check if `bun test` shares
   module state between files.

## Done when

- The gate log of the same computer shows the time before and after.
- No watchdog test waits for a real tick, or this file gives the reason for each one that
  does.
- Each changed test still fails when its feature is broken on purpose.
- For part 2: a test changes one file of a fixture folder and gets a new scan result.

## Where it is

- No branch and no worktree, because no work started.
- Notes on the Pi, in `~/.cache/ma-kenneth-scratch/`: `slowest-core-tests.txt` and
  `zero-baselines-cost.md`.
- Related: [033](033-time-dependent-tests.md), tests that fail on a slow computer.
