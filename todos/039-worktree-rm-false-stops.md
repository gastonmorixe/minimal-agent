---
project: "minimal-agent"
id: "039"
title: "worktree:rm stops when nothing can be lost"
type: finding
status: open
priority: P3
area: ["umbrella scripts"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Inventory of the worktrees on 2026-12-25, by reading scripts/worktree.ts and with git patch-id. The command itself was not run for these cases."
created-at: "2026-12-25T19:36:27-0500"
created-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
updated-at: "2026-12-26T00:03:59-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: created
    summary: "Added from the inventory of worktrees and pending work of 2026-12-25."
  - at: "2026-12-26T00:03:59-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "The example worktrees are removed with --force, after a backup. The worktree of 035 was one more false stop. The test needs made worktrees now."
---

# 039: worktree:rm stops when nothing can be lost

## Problem

`bun run worktree:rm <name>` stops when a worktree has work that is nowhere else.
That is correct. But it also stops in three cases where nothing can be lost:

1. **Build output of Rust.** `target/` is not in `GENERATED_DIRS`
   (`scripts/worktree.ts`). So each worktree in which delta-proxy was built stops.
2. **A landed commit with a different changelog.** The guard compares the patch id.
   A landing that changes only the context in `CHANGELOG.md` gives a new patch id.
3. **Two commits that landed as one.** No single commit on the remote has the same
   patch id.

The command also accepts only a folder with the name `ma_WT-<name>`. It cannot remove
a worktree of one submodule, for example `~/Projects/delta-proxy-todo-014`.

## Why it matters

The only way past the guard is `--force`, which checks nothing. A guard that stops
too frequently teaches people to use `--force`, and then real work can be lost.

## Measured and not measured

| Case | Example | Result |
| --- | --- | --- |
| 1 | `ma_WT-bun-150` | Has `minimal-agent-delta-proxy/target` |
| 2 | core `850656fe` and `99d4cffa` (018) | Different patch ids. The range-diff shows only author, trailer and changelog |
| 2 | plugins `294b48f7` and `e670e432` (019) | Different patch ids. The range-diff shows only message and changelog |
| 3 | core `a12bef74` with `6d0e1eaa`, and `ca3b0271` (016) | The two together have the patch id of the landed commit |

By reading: the guard stops in these cases. It was not run.

## Next step

1. Add `target` to the generated folders, but only when a `Cargo.toml` is next to it.
2. For cases 2 and 3, decide between two options:
   - Push the old commits to an `archive/*` branch on the remote. The guard then
     passes with no change of code.
   - Add `--saved <bundle>`: the guard accepts a commit only if that git bundle has it.
     This is the recommendation, because the remote stays clean.
3. Do not ignore changelog changes in the comparison: a text that is only there would
   be lost.
4. Worktrees of one submodule: a separate step, or a line in the README that
   `git worktree remove` without `--force` is correct for them.

## Done when

- A test makes a worktree with a `target/` folder next to a `Cargo.toml`. The guard
  passes. A folder `target/` with no `Cargo.toml` still stops it.
- A test with a commit that is only local stops. With a bundle that has the commit,
  it passes. With a different bundle, it stops.
- A worktree whose commits are on main in a rebased form, as with 016, 018, 019 and 035,
  can be removed with no `--force`. Make one for the test, the real ones are gone.

## Where it is

- No branch and no worktree for the repair, because no work started.
- The examples `ma_WT-bun-150`, `ma_WT-todo-016`, `ma_WT-todo-018`, `ma_WT-todo-019`
  and `ma_WT-todo-035` were removed on 2026-12-25. The last four needed `--force`.
- Copies of the old commits: `~/Projects/data-backup/ma-worktree-bundles`.
- Related: [016](016-delta-proxy-abandoned-reply.md),
  [018](018-oauth-refresh-lock.md), [019](019-delta-codec-turn-owner.md). No idea file.
