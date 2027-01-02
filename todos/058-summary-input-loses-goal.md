---
project: "minimal-agent"
id: "058"
title: "The summary of a long session does not get the goal and the old checkpoint"
type: finding
status: open
priority: P1
area: ["core compact"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-04 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
note: "Partly done: with core 49b1a756 the input is no longer empty."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:50:01-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-04)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: the loss was not reached at a small load."
---

# 058: The summary of a long session does not get the goal and the old checkpoint

Bug **CB-04** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: critical). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

The summary model gets at most 120000 characters of the history, filled from the newest message back. The oldest part is left out first, and that part holds the goal of the user and the earlier checkpoint. After the compaction they are in no message, so the session forgets its task. Tool inputs are never in the summary input, and each tool result is cut at 500 characters. A normal long session hits this, with no flood.

## Evidence

- **Layer:** compaction module.
- **Status:** Verified Live (5 summary requests had 0 characters of history), Verified Offline.
- **Reports:** `R/reports/A2-laura-traces.md` (S3, S4), `R/reports/V1-compact-module-repro.md` (H2).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/R1-V1-h2-summary-input.ts` (the copy for the code of today. Its fixed "Result:" sentences are old, so read the computed lines).
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): changed, smaller. Core `49b1a756` no longer sends an empty input, and it tells the model and the user how many messages were left out. The long session case still gives `hasUserGoal=false`.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S7; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **NOT REACHED**. The goal stayed in 8 of 8 compact records. But the input of the S7 summary had only 9030 characters (NET #030, `R/live/L1-join.txt:263`), because each tool result is cut to about 500. This does not clear the bug for a history above the limit of 120000 characters.
- **Code:** `minimal-agent-core/src/agent/context-compact.ts:497-617`.

## Proposal

No design here: the research was a diagnosis.

## Done when

- The goal of the user and the earlier checkpoint are in the summary input, or stay in the new history, for a session of any length.
- The summary model can know which files the tools changed.
- A test uses a history of more than 120000 characters with an old checkpoint and checks both. Part C of `R/scripts/R1-V1-h2-summary-input.ts` can become that test.

## Related

- [059](059-stub-replaces-fresh-summary.md) (CB-05), [066](066-bad-summary-committed.md) (CB-12), [070](070-repeated-compact-not-merged.md) (CB-16), [078](078-compaction-loses-turn-task.md) (CB-26).
- Reported: Juan (`5fa4d94e`) landed core `49b1a756`. No plan for the remaining part is known.
