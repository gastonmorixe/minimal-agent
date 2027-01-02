---
project: "minimal-agent"
id: "062"
title: "The screen says Compacting context while the compaction only waits"
type: finding
status: open
priority: P2
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-08 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:50:01-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-08)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: confirmed in part, and the row is not stable. Done when covers a running tool and the timer."
---

# 062: The screen says Compacting context while the compaction only waits

Bug **CB-08** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: high). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`, cli `72d85f9`.

## Problem

`/compact` during a turn must wait for a safe point. But the cli shows "Compacting context" when it accepts the command. The turn goes on under that row: it runs tools, streams text and takes messages. Later the turn takes the row back, with no result of a compaction. The user sees a compaction that starts, gets interrupted and goes away. In the live session this row was on the screen at 12:20:56 EST, and no compaction ran after 12:14:24.

## Evidence

- **Layer:** cli compact gate and TUI render.
- **Status:** Verified Live, Verified Offline (the row showed for 1.2 s with 0 summary requests). That the next request attempt took the row back is Assumed.
- **Reports:** `R/reports/A6-render-analysis.md` (episode C3), `R/reports/V3-cli-host-repro.md` (H1).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V3-h1-compact-during-turn.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S3 and S5; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **CONFIRMED LIVE in part**. The row of a waiting `/compact` is not stable:
  1. Typed during "Sending request": "Compacting context" shows at once, with 0 compaction requests (`R/live/L1-join.txt:115-127`).
  2. While a tool runs, the tool row replaces it. Typed during a running tool, no row shows that a compaction waits (S5).
  3. The timer counts from the key press: "Compacting context (1m 16s)" for a request that was 0.3 s old.
- **Code:** `minimal-agent-cli/src/repl-compact-gate.ts:86-93`, `minimal-agent-core/src/sdk/compact-job.ts:131-132`, `minimal-agent-core/src/bus/status.ts:203-204`.

## Proposal

No fix design here: the research was a diagnosis. The UX design has one row with different texts for "waits" and "runs": `R/design/D6-merged/README.md`, `R/design/D4-design-review.md`.

## Done when

- The row says that a compaction waits, and for what, until the summary request starts. It stays until the compaction ends, and then a result shows.
- This is also true while a tool runs, and the time of the compaction counts from its request.
- A test types `/compact` during a tool run and checks the row before and after the start. `R/scripts/V3-h1-compact-during-turn.ts` can become that test.

## Related

- [063](063-queued-text-before-compaction.md) (CB-09), [065](065-no-compaction-events.md) (CB-11), [067](067-compact-blocked-by-retries.md) (CB-13), [071](071-intercom-box-in-summary.md) (CB-18), [079](079-stale-status-rows.md) (CB-27).
- No owner known on 2027-01-01.
