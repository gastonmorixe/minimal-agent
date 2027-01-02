---
project: "minimal-agent"
id: "077"
title: "The result text of a compaction is not true"
type: finding
status: open
priority: P3
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-25 of research/2027-01-01-compaction-interrupt/. Seen in a live session (7 to 7) and reproduced offline (cancel)."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:50:01-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-25)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: confirmed, with two different texts for a stop by the user."
---

# 077: The result text of a compaction is not true

Bug **CB-25** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: cli `72d85f9`.

## Problem

The user cannot learn from the screen what a compaction did:

1. "Auto-compacted context (local): 7 -> 7 messages." reads as a success, but nothing got smaller.
2. When the user stops a compaction, the cli says "compact failed: The compaction was aborted." A stop by the user is not a failure.
3. No text says how many tokens were freed. Core sets no token count.

## Evidence

- **Layer:** cli compact gate and TUI.
- **Status:** Verified Live (7 to 7, and the cancel in L1, below), Verified Offline (cancel).
- **Reports:** `R/reports/A6-render-analysis.md` (episode C2), `R/reports/V3-cli-host-repro.md` (H2).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V3-h2-abort-after-turn-end.ts idle`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present in the live cli, by script. The other REPL (`minimal-agent-cli/src/repl.ts`) now says "you stopped it".
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S1, S2, S5, S6; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **CONFIRMED LIVE** (rows of `R/live/L1-join.txt`):
  1. `compact (local): 4 → 5 messages` reads as a success, with one message more than before (row 45).
  2. `compact (local): 19 → 6 messages` has no token count (row 100).
  3. A stop by the user reads "compact failed", with two texts: "The compaction was aborted." for a waiting one (row 164) and "The operation was aborted." for a running one (row 191).
- **Code:** `minimal-agent-cli/src/commands/compact.ts:89-93`, `minimal-agent-cli/src/commands/compact.ts:120`, `minimal-agent-cli/src/startup/core-text.ts:437`.

## Proposal

No fix design here: the research was a diagnosis. Owner decision DEC-3 (`R/00-*-reports.md`): the mark for "stopped by the user" is `✘` for now. The text set is in `R/design/D4-design-review.md` (section 4), which still has the older mark `○`, and in `R/design/D6-merged/README.md`.

## Done when

- A compaction that freed no space says so.
- A stop by the user reads as stopped, with the mark of DEC-3, and says if the history, the turn and the queue stay.
- The result shows the size before and after, when core knows it.
- A test checks the text of each end. `R/scripts/V3-h2-abort-after-turn-end.ts` (`idle`) can become the test for the stop.

## Related

- [055](055-overflow-compaction-removes-nothing.md) (CB-01), [065](065-no-compaction-events.md) (CB-11), [068](068-esc-stops-turn-and-compaction.md) (CB-14).
- Reported: Juan (`5fa4d94e`) changed some compaction texts in cli `6e75aa5`.
