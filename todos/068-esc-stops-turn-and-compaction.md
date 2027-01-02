---
project: "minimal-agent"
id: "068"
title: "One Esc in a turn stops the turn and each compaction together"
type: finding
status: open
priority: P2
area: ["cli", "core"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-14 of research/2027-01-01-compaction-interrupt/. Reproduced offline, then in a live session (report L1)."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:50:01-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-14)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: confirmed for a waiting and for a running compaction."
---

# 068: One Esc in a turn stops the turn and each compaction together

Bug **CB-14** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: high). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`, cli `72d85f9`.

## Problem

Core has two separate calls: one stops the turn, one stops the compaction. The cli joins them, because its compact gate listens on the abort bus of the turn. So a user who wants to stop only the compaction also loses the turn, and a user who wants to stop the turn also loses the compaction. The core call has no target either: it drops each running and waiting compaction at once, and nothing tries them again.

## Evidence

- **Layer:** cli compact gate (it joins the calls) and compact job (it cannot select a request).
- **Status:** Verified Live (L1, below), Verified Offline.
- **Reports:** `R/reports/V4-esc-lost-prompt.md` (cases 1 and 4), `R/reports/V2-loop-retry-defer-repro.md` (H4).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V3-h7-core-only-compact.ts esc`. Core part: `bun research/2027-01-01-compaction-interrupt/scripts/V2-h4-user-abort.ts`.
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script. One Esc gives both aborts.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S5 and S8 run 1; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **CONFIRMED LIVE**, two times.
  1. Waiting compaction: one Esc stopped the tool, the turn and the compaction, with 0 compaction requests (`R/live/L1-join.txt:157-165`, recording 07:17).
  2. Running compaction in a turn: one Esc cut the request and ended the turn, so the reply `DONE3` was never sent (rows 437 to 442).
- **Code:** `minimal-agent-cli/src/repl-compact-gate.ts:66-72`, `minimal-agent-cli/src/repl-compact-gate.ts:113-116`, `minimal-agent-core/src/sdk/compact-job.ts:100-112`.

## Proposal

No fix design here: the research was a diagnosis. Owner decision DEC-1 (`R/00-*-reports.md`): Esc stops only the compaction, as one more level of the Esc mechanism of today, and each hint names its target. Open point: in the overflow recovery, Esc also stops the turn. See `R/design/D6-merged/README.md` (sections 4 and 5) and `R/design/D4-design-review.md` (section 3).

## Done when

- The first Esc stops the compaction, and the turn and the queue stay. The next Esc stops the turn.
- The hint on the screen names what Esc stops.
- A test sends one Esc during a compaction in a turn, and the turn completes. `R/scripts/V3-h7-core-only-compact.ts` can become that test.

## Related

- [064](064-esc-misses-late-compaction.md) (CB-10), [087](087-esc-moves-queue-to-editor.md) (CB-35), [076](076-compact-request-single-slot.md) (CB-24), [050](050-early-abort-known-limits.md).
- No owner known on 2027-01-01.
