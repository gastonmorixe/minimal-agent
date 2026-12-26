---
project: "minimal-agent"
id: "029"
title: "Show a long quota wait in days, with the reset time"
type: proposal
status: done
priority: P3
area: ["core", "cli"]
landed: { core: "49b58bf2", cli: "be8c1ae" }
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Unfinished work on the branch wip/long-wait-format (Brandon, session 49916bfb). Read in the code of main."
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
    summary: "Done: core 49b58bf2 and 18da0baa, cli be8c1ae and 6001ca8. The old branch wip/long-wait-format was not used."
---

# 029: Show a long quota wait in days, with the reset time

## Problem

Two texts do not say how long a quota wait is:

- Print mode (cli `src/print-mode.ts:223`) prints only `waiting for quota reset`
  and the cause.
- The warning `api.retry` (core `src/llm/transport/retry.ts`) gives seconds, for
  example `after 475200.0s` for 5 days and 12 hours.

The terminal UI is correct. Its rows show the date, the time and the time left
(`formatQuotaReset` in cli `src/ui/status/format.ts`).

## Why it matters

A person or a script that reads a run with no terminal cannot see if the wait is
one minute or five days.

## Present state

A small change is on a branch, not on main. The core commit has a test. The cli
commit is a snapshot, and its message says "not finished and not tested".

The branch has a fault: it shows only the clock time, for example `at 14:05`. For a
reset in 5 days, that text does not say which day.

## Measured and not measured

- By reading: the two texts above on main, and the fault of the branch.
- Not run: the tests of the branch, and a real quota wait in print mode.

## Next step

1. Apply the core commit again on main. It is one function and one test.
2. In the cli, use `formatQuotaReset`, so that print mode and the terminal UI show
   the same text with the date. Do not add the second formatter of the branch.
3. For the core text, add the date when the reset is not today.

## Done when

- A test in the cli gives a wait of 5 days and 12 hours. The line has the date, the
  time and the time left.
- A test in core shows no `475200.0s` in the warning.
- A wait with no reset time still prints a correct line.

## Where it is

- Branch `origin/wip/long-wait-format`, only in two repositories:
  - core `7f784e6e8d4988d7870daa958142b62ed476e025`
  - cli `81a796c72cb46dc15c038ef01a561b574ea88db4`
- Worktree: `~/Projects/ma_WT-ag-phase0` (umbrella
  `8664ea2330f198866418b4478bdb7a9f478948f9`, which is on main). Its two changed cli
  files are equal to the cli commit. It stays until the decision.
- Backup of the cli part:
  `~/Projects/data-backup/worktree-archive-20261225/ma_WT-ag-phase0--cli-uncommitted.patch`.
- No related todo or idea file.
