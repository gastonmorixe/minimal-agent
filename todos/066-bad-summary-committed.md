---
project: "minimal-agent"
id: "066"
title: "Some failed summaries still replace the history with a stub"
type: finding
status: open
priority: P2
area: ["core compact"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-12 of research/2027-01-01-compaction-interrupt/. Reproduced offline."
note: "Mostly done in core 49b1a756: a failed, empty or partial summary keeps the history."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-12)."
---

# 066: Some failed summaries still replace the history with a stub

Bug **CB-12** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: high). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

On the old code, a summary that failed, was empty or was cut in the middle became the checkpoint, and the result looked like a success. The session lost its history for a text such as `## 1. Go`. This is now repaired for these three cases. Three other causes still replace the history with a fixed stub text: a plugin policy that denies the send, an unknown model, and a context overflow.

## Evidence

- **Layer:** compaction module.
- **Status:** Verified Offline.
- **Reports:** `R/reports/V1-compact-module-repro.md` (H3).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V1-run.ts 3`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): changed, mostly fixed by core `49b1a756`. Cases S1, S2, S3, S4 and S6 now throw, the history stays at 16 messages, and the note says `history kept`. The repair is Verified Offline only.
- **Code:** `minimal-agent-core/src/agent/run-compact.ts:568-591`, `minimal-agent-core/src/agent/run-compact.ts:651-656`.

## Proposal

No design here: the research was a diagnosis. Decide first if a policy deny and an unknown model must keep the history too. The overflow case belongs to 055 and to owner decision DEC-2 (`R/00-*-reports.md`).

## Done when

- No failed compaction removes messages without a summary, or this file gives the reason for each case that still does.
- A test covers the policy deny and the unknown model. `R/scripts/V1-h3-stub-partial-commit.ts` can become that test.

## Related

- [055](055-overflow-compaction-removes-nothing.md) (CB-01), [058](058-summary-input-loses-goal.md) (CB-04), [059](059-stub-replaces-fresh-summary.md) (CB-05), [081](081-adapter-without-compact.md) (CB-29).
- Reported: Juan (`5fa4d94e`) landed core `49b1a756`. No plan for the remaining causes is known.
