---
project: "minimal-agent"
id: "059"
title: "An overflow compaction replaces a fresh summary with an empty stub"
type: finding
status: open
priority: P1
area: ["core compact"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-05 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:17:12-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-05)."
  - at: "2027-01-02T01:00:12-0500"
    session: Edward
    sid: "5dfe3fb8-9db9-4fcf-af0c-75ff95de649d"
    change: updated
    summary: "Recheck on core 99b32215: still present, same result."
  - at: "2027-01-02T02:17:12-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on core 48eae6b3: still present, the summary is lost in both cases."
---

# 059: An overflow compaction replaces a fresh summary with an empty stub

Bug **CB-05** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: critical). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

The user runs `/compact` and gets a good summary. Then a request overflows, and the recovery compacts again. Its stub drops message 0, and message 0 is the new summary. The session loses the summary and the history behind it. To the user this looks the same as an interrupted compaction. In the live session, 6 of 18 manual summaries were lost like this, 15 ms to 5.5 s after they were saved. No accepted request used any of the 6.

## Evidence

- **Layer:** compaction module and recovery policy.
- **Status:** Verified Live, Verified Offline.
- **Reports:** `R/reports/M2-reconcile.md` (section 1, the 6 cases), `R/reports/V1-compact-module-repro.md` (X1).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V1-run.ts x1`. The live count: `bun research/2027-01-01-compaction-interrupt/scripts/M2-stub-replace-count.ts`.
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script (`manualSummaryKept=false` in both cases).
- **State on 2027-01-02** (core `99b32215`, `R/reports/R4-recheck-after-089.md`): still present, same script (`manualSummaryKept=false` in both cases).
- **State on 2027-01-02, second landing** (core `48eae6b3`, `R/reports/R5-recheck-after-052.md`): still present, same script (`manualSummaryKept=false` in both cases). Now the host does not send again after it, but the stub is already saved (`R/evidence/R5-V1-x1.out.txt`).
- **Code:** `minimal-agent-core/src/agent/run-compact.ts:663-668`, `minimal-agent-core/src/sdk/run-recovery.ts:63`.

## Proposal

No design here: the research was a diagnosis. Owner decision DEC-2 (`R/00-*-reports.md`) applies to what the recovery does in place of the stub.

## Done when

- A checkpoint with a summary is still in the history after an overflow recovery, or its content is in the new checkpoint.
- A test makes a manual summary, then an overflow, and finds the summary text in the next request. `R/scripts/V1-x1-manual-then-exceeded.ts` can become that test.

## Related

- [055](055-overflow-compaction-removes-nothing.md) (CB-01), [057](057-two-overflow-recoveries.md) (CB-03), [066](066-bad-summary-committed.md) (CB-12), [081](081-adapter-without-compact.md) (CB-29), [052](052-intercom-flood-stalls-session.md).
- No owner known on 2027-01-01.
