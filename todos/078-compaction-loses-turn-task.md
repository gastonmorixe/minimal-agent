---
project: "minimal-agent"
id: "078"
title: "A compaction inside a live turn can drop the task text of that turn"
type: finding
status: open
priority: P3
area: ["core compact"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-26 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:50:01-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-26)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the two lost replies of report L1. They have other causes (063 and 068), so this bug was not reached live."
---

# 078: A compaction inside a live turn can drop the task text of that turn

Bug **CB-26** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

A compaction can run between two rounds of a turn that is not complete. It keeps the last 6 messages by count, so after a few tool rounds the prompt of the user is not one of them. The task then exists only if the summary holds it. Nothing tells the model that a turn is in progress. In the live session the model did some work a second time after such a compaction: it collected sub-agent results again and sent a digest again.

## Evidence

- **Layer:** compaction module and compact job.
- **Status:** Verified Live (the repeated work), Verified Offline (the task text is not word for word in round 5). That the compaction caused the repeated work is Assumed: no real model was tested.
- **Reports:** `R/reports/V2-loop-retry-defer-repro.md` (H7), `R/reports/A1-laura-transcript.md` (anomaly 10), `R/reports/A2-laura-traces.md` (S12).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/R1-V2-h6-h7-surface-and-midturn.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S3 and S8 run 1; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **NOT REACHED**. Two turns with a compaction between rounds never gave their last reply, but for other reasons. `DONE`: a late prompt came first ([063](063-queued-text-before-compaction.md)), and the summary still held the task. `DONE3`: Esc ended the turn ([068](068-esc-stops-turn-and-compaction.md)). No run had such a compaction with no late prompt and no Esc.
- **Code:** `minimal-agent-core/src/agent/context-compact.ts:32`, `minimal-agent-core/src/agent/context-compact.ts:502`, `minimal-agent-core/src/sdk/agent-core.ts:906-908`.

## Proposal

No design here: the research was a diagnosis.

## Done when

- After a compaction in a turn, the model still has the prompt of that turn word for word, and it knows that the turn continues.
- A test compacts after 4 tool rounds and finds the prompt in the next request. `R/scripts/R1-V2-h6-h7-surface-and-midturn.ts` can become that test.

## Related

- [058](058-summary-input-loses-goal.md) (CB-04), [063](063-queued-text-before-compaction.md) (CB-09), [070](070-repeated-compact-not-merged.md) (CB-16).
- No owner known on 2027-01-01.
