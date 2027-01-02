---
project: "minimal-agent"
id: "067"
title: "A waiting /compact cannot start while the loop retries a request"
type: finding
status: open
priority: P2
area: ["core", "cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-13 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:18:48-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-13)."
  - at: "2027-01-02T02:18:48-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on core 48eae6b3: still present, same result."
---

# 067: A waiting /compact cannot start while the loop retries a request

Bug **CB-13** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: high). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

A compaction in a turn starts only at a safe point. The retry path has none, not even in the wait between two tries. So when a request is too large and fails again and again, the one action that can help cannot start. The screen says "Compacting context" for all that time. Each later `/compact` goes to the submit queue, behind hundreds of items, where the user does not see it.

## Evidence

- **Layer:** core loop (no safe point in the retry path) and compact job.
- **Status:** Verified Live, Verified Offline (0 summary requests during 299 retries, with `compacting=true`).
- **Reports:** `R/reports/V2-loop-retry-defer-repro.md` (H2), `R/reports/A6-render-analysis.md` (episodes C3 and C5), `R/reports/A7-process-health.md`.
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V2-h2-defer-behind-retry.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script.
- **State on 2027-01-02** (core `48eae6b3`, `R/reports/R5-recheck-after-052.md`): still present, same script: 0 summary requests during 299 retries, and none in the wait between two tries.
- **Code:** safe points at `minimal-agent-core/src/sdk/agent-core.ts:906` and `minimal-agent-core/src/sdk/agent-core.ts:983`, the retry wait at `minimal-agent-core/src/sdk/agent-core.ts:993`, the waiting list at `minimal-agent-core/src/sdk/compact-job.ts:131-132`.

## Proposal

No fix design here: the research was a diagnosis. The design review puts this in build step 3 and wants a row that says "waits for a request with no answer" (`R/design/D4-design-review.md`, sections 4 and 6).

## Done when

- A `/compact` that the user types during retries starts before the next try, and the next try uses the new history.
- A test asks for a compaction during a retry wait and counts one summary request before the next attempt. `R/scripts/V2-h2-defer-behind-retry.ts` can become that test.

## Related

- [060](060-same-oversize-body-retried.md) (CB-06), [062](062-compacting-row-while-waiting.md) (CB-08), [070](070-repeated-compact-not-merged.md) (CB-16), [052](052-intercom-flood-stalls-session.md).
- No owner known on 2027-01-01.
