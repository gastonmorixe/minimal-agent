---
project: "minimal-agent"
id: "085"
title: "One retry event makes 4 warning lines, and some of them wrap"
type: finding
status: open
priority: P3
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-33 of research/2027-01-01-compaction-interrupt/. Seen in a live session. Not reproduced."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-33)."
---

# 085: One retry event makes 4 warning lines, and some of them wrap

Bug **CB-33** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: low). `R/` is that folder, which is local and not in git.

## Problem

When a request stalls and core tries again, the screen shows the same event in 4 lines: `api.stream-stalled`, `api.retry`, a "Retrying after" line, and the warning under the prompt. At 89 columns two of them wrap and leave only `)` or `35)` on a line of its own. The screen gets noisy when the user most needs a clear state. Also, 1 of 370 samples showed a frame that was not complete. That can be the capture and not the product.

## Evidence

- **Layer:** TUI render.
- **Status:** Verified Live.
- **Reports:** `R/reports/A6-render-analysis.md` (section 5, anomalies 8 and 10), `R/evidence/A6-episodes.md` (E3 and E4, with the screen text).
- **Reproduction:** no script.
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): not checked. It needs a live screen. Cli `8f1aaf1` changed full live rows in `minimal-agent-cli/src/ui/compositor.ts`, and its effect on this bug is not known.
- **Code:** no place is known. The research cites none.

## Proposal

No design here. First check on the code of today if the lines still wrap and repeat.

## Done when

- One retry event gives one line in the scrollback and one present state in the live area.
- No warning leaves a part of a word or a lone `)` on its own line at 60, 80 and 120 columns.
- A new test draws one stall and one retry at these widths. No research script exists for it.

## Related

- [079](079-stale-status-rows.md) (CB-27).
- No session is known to work on the repeated lines. Cli `8f1aaf1` is the only landed commit that is possibly related.
