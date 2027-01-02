---
project: "minimal-agent"
id: "065"
title: "Core sends no event for the start, the end or the stop of a compaction"
type: finding
status: open
priority: P2
area: ["core", "cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-11 of research/2027-01-01-compaction-interrupt/. Seen in a live transcript and reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-11)."
---

# 065: Core sends no event for the start, the end or the stop of a compaction

Bug **CB-11** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: high). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`, cli `72d85f9`.

## Problem

A host cannot know what a compaction does. Core sends 0 events for it. The hook `compact.willRun` fires when the job starts, not when it is asked for, and `compact.didRun` fires on success only. So the cli draws from its own calls and guesses. A compaction that core starts (an overflow recovery, or a `CompactContext` call of the model) has no row: the user sees only "Thinking". The transcript has no entry for a start, a stop or a failure, so nobody can find out later what happened.

## Evidence

- **Layer:** SDK events and persistence (core), then cli compact gate.
- **Status:** Verified Live (transcript), Verified Offline.
- **Reports:** `R/reports/A1-laura-transcript.md` (section 1), `R/reports/V2-loop-retry-defer-repro.md` (H6, with a table of what a host gets), `R/reports/V3-cli-host-repro.md` (H7).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/R1-V2-h6-h7-surface-and-midturn.ts` and `bun research/2027-01-01-compaction-interrupt/scripts/V3-h7-core-only-compact.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script. New in core `49b1a756`: notices for some bad results only.
- **Code:** `minimal-agent-core/src/plugins/hooks/channels.ts:169`, `minimal-agent-core/src/plugins/hooks/channels.ts:177`, `minimal-agent-core/src/sdk/compact-job.ts:86-88`, `minimal-agent-cli/src/repl-compact-gate.ts:127-132`.

## Proposal

No fix design here: the research was a diagnosis. The state contract that the UX needs is in `R/design/D1-ux-audit-and-contract.md`.

## Done when

- A host gets the facts: asked for, waits, runs, done, stopped, failed, with the origin (user, model, recovery), also outside a turn.
- The transcript shows the start and each kind of end.
- A test checks the events for a success, a stop and a failure. `R/scripts/R1-V2-h6-h7-surface-and-midturn.ts` can become that test.

## Related

- [062](062-compacting-row-while-waiting.md) (CB-08), [076](076-compact-request-single-slot.md) (CB-24), [077](077-compact-result-text-not-true.md) (CB-25), [082](082-compact-race-paid-retries.md) (CB-30).
- Reported: Juan (`5fa4d94e`) landed the notices. No plan for events is known.
