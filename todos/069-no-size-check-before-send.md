---
project: "minimal-agent"
id: "069"
title: "No size check before a send and no automatic compaction at a threshold"
type: finding
status: open
priority: P2
area: ["core"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-15 of research/2027-01-01-compaction-interrupt/. Seen in a live session and checked offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-15)."
---

# 069: No size check before a send and no automatic compaction at a threshold

Bug **CB-15** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: high). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

Core does not compare the size of a request with the context window of the model. It finds out only when the provider refuses the request. No compaction starts by itself when the context gets full. The only starts are `/compact`, the `CompactContext` tool of the model, and the recovery after an error. So a long session runs until it overflows, and the overflow path is the one with the most faults. The live session went to 475145 tokens with no compaction at a threshold.

## Evidence

- **Layer:** core loop.
- **Status:** Verified Live, Verified Offline. The absent trigger is proved by a source scan, not by a run. The absent size check is proved by a run (35000008 characters were sent with no check).
- **Reports:** `R/reports/V1-compact-module-repro.md` (H4), `R/reports/V2-loop-retry-defer-repro.md` (H1), `R/reports/A1-laura-transcript.md` (anomaly 15).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V1-run.ts 4` (scan) and `bun research/2027-01-01-compaction-interrupt/scripts/V2-h1-transient-retry.ts` (run).
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script.
- **Code:** the send at `minimal-agent-core/src/sdk/agent-core.ts:929-937`.

## Proposal

No design here: the research was a diagnosis. Owner decision DEC-2 (`R/00-*-reports.md`): the compaction methods and their settings get defaults by host context, and args, env and settings can change them. A threshold is such a setting.

## Done when

- A request that is larger than the window of the model is not sent without an action before it.
- The user can know and change when an automatic compaction starts.
- A test fills the context above the limit and sees the action before the send. `R/scripts/V2-h1-transient-retry.ts` (part A) can become that test.

## Related

- [055](055-overflow-compaction-removes-nothing.md) (CB-01), [060](060-same-oversize-body-retried.md) (CB-06), [052](052-intercom-flood-stalls-session.md) (proposal 4, for attachments only).
- No owner known on 2027-01-01.
