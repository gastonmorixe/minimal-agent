---
project: "minimal-agent"
id: "028"
title: "Move a running tool call to the background"
type: proposal
status: open
priority: P3
area: ["core", "cli", "plugins", "web"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Unfinished work of Julia (session 6424e8c3) on the branch wip/bg-promote. Found again in the inventory."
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

# 028: Move a running tool call to the background

## Problem

A long tool call, for example a build in Bash, holds the turn. The user cannot
move it to the background while it runs. The design adds Ctrl+X, `/bg` and
`/jobs`, and the model gets the result later as a job result.

## Why it matters

The agent and the user wait for a call that needs no attention. The work is also
large (93 changed files in core alone). Each week on a branch makes it more
difficult to land.

## Present state

Not on main: core main has no `src/background`. From the log of Julia
(`IMPLEMENTATION.md`) and the commits on the branch:

| Phase | Part | State |
| --- | --- | --- |
| 0, 1a | ADR 0002, control for each call, tool pairing check | Built |
| 1b | Port, policy, ledger and events in core | Part 1 built |
| 1b | Drain: give a job result to the model | Not built, two tries are in the log, no commit |
| 1b | Restore, headless wait, HostSession additions | Not built |
| 3a | Plugins `ma-jobs` and `ma-shell` | Built, disabled |
| 4 | CLI: Ctrl+X, `/bg`, `/jobs` | Built, no rows for a delivered result |
| 3b, 6 | ACP and web | Event mapping only. The web routes are a snapshot |

The last commits in core and web are snapshots of unfinished files.

## Measured and not measured

- Measured by git on 2026-12-25: the branch is behind main by 149 commits in the
  umbrella, 116 in core, 118 in cli, 198 in plugins and 70 in web.
- Reported in the log of Julia, not repeated: the gates of part 1 had 0 failures,
  and Bash in the plugin is as fast as in core (p50 3.08 and 3.09 ms).
- A guess: the largest conflicts are in the agent loop and the session files of
  core. No rebase was tried.

## Next step

1. The user decides: continue, make it smaller, or stop.
2. To continue: rebase core first and run its gate. Then build the drain, in small
   steps. `TODO-core-1b.md` has the list.
3. Land core before the plugins, the cli and the web.

## Done when

- A test moves a running call to the background. The turn continues, and the model
  gets the result exactly one time.
- A test stops the process after the move and resumes the session. The result, or
  a "lost" result, comes exactly one time.
- A run with no terminal waits for its jobs, or stops them, as its flag says.
- With no moved call, the requests to the provider do not change.

## Where it is

- Branch `origin/wip/bg-promote` in five repositories:
  - umbrella `802d2634eaf921ec3f5109f33ae00a9c0f07e8b8`
  - core `17a3c627e101ff1eb89270f1f074d0042cdd40b8`
  - cli `8e7ec5a1f97b2ec50719b4d75e9e8347b02fc6dc`
  - plugins `367b8b815e3ad6c49446e1a5bb23645b9a460dc4`
  - web `0db7cec9321ccfed4a31c9bb570548e63b91f1fe`
- Worktree: `~/Projects/ma_WT-bg-promote`. It stays until the decision.
- Notes: `~/Projects/data-backup/bg-promote-notes-20261225`. Start with
  `IMPLEMENTATION.md`, `PROPOSAL.md` (revision 6), `TODO-core-1b.md` and
  `TODO-acp-l1.md`. Git ignores the originals.
- Related: [038](038-live-portal.md) shows a job in real time. No idea file.
