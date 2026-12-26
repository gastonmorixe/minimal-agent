---
project: "minimal-agent"
id: "038"
title: "Live Portal: see a sub-agent or a job in real time"
type: proposal
status: open
priority: P3
area: ["cli", "core", "ma-sub-agents-plugin"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Research report in the notes of the cli repository. No product code."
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

# 038: Live Portal: see a sub-agent or a job in real time

## Problem

The user sees only a short status row for a sub-agent or a background job. To see
what it does, the user must open its log file in a different terminal.

## Why it matters

A worker that goes in a wrong direction uses quota until it ends. With a live view,
the user can see it early and stop it.

## Present state

A report with options. No code. Its recommendation:

- One generic portal with three layers: source, view and placement.
- Ctrl+O opens it. The host reads the files of the worker, and a plugin only says
  where they are.
- P0: a read-only overlay with follow and scroll. P1: docks, settings and a plugin
  API. P2: full screen.

## Measured and not measured

- By reading, in the report: the data streams, the layers of the terminal UI and
  similar tools.
- Nothing is measured. The limit of 12 updates in a second is a choice, not a result.
- The report has line numbers of an older cli. Check them again before you use them.

## Next step

1. The user answers the 9 questions in part 9 of `REPORT.md`. The important ones: is
   Ctrl+O free, and can P0 read the files of the sub-agent plugin directly for one
   phase?
2. Build only P0. Then use it for some days before P1.

## Done when

- Ctrl+O shows a running sub-agent and a running job. The view follows the end,
  scrolls, and closes with Esc.
- A terminal test covers open, scroll, Esc and Ctrl+C.
- Snapshot tests cover the widths 50, 70 and 120.
- No row of the portal goes into the scrollback.
- A question to the user or an approval stays visible while the portal is open.

## Where it is

- No branch and no worktree, because no code was written.
- Notes: `research/live-portal` in the cli repository of the main checkout. Git
  ignores that folder. Start with `REPORT.md`.
- Backup: `~/Projects/data-backup/ma-research-text-20261225/cli/live-portal`. It was
  equal to the original on 2026-12-25. The notes on the present job rows are next to
  it, in `cli/job-live-feedback`.
- Related: [028](028-background-promotion.md) adds more jobs and `/jobs`,
  [037](037-interactive-ui.md) uses the same part of the screen. No idea file.
