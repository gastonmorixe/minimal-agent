---
project: "minimal-agent"
id: "076"
title: "A CompactContext request can run in a later turn or for a different agent"
type: finding
status: open
priority: P3
area: ["core", "ma-compact-plugin"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-24 of research/2027-01-01-compaction-interrupt/. Reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-24)."
---

# 076: A CompactContext request can run in a later turn or for a different agent

Bug **CB-24** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

When the model calls `CompactContext`, the request goes into one slot for the whole process, with no session and no agent id:

1. If the turn is aborted before the next round, the request stays. It then runs in a later turn, with the old focus text.
2. With two agents in one process, one agent can run the request of the other one.
3. If Esc stops the compaction, or it fails, the model is not told. The tool already said that the harness compacts, so the model continues with a false belief.

## Evidence

- **Layer:** plugin API.
- **Status:** Verified Offline.
- **Reports:** `R/reports/V1-compact-module-repro.md` (H5), `R/reports/V4-esc-lost-prompt.md` (question 5).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V1-run.ts 5`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script. The model still gets no failure text.
- **Code:** `minimal-agent-core/src/plugins/host/providers/context-compact.ts:16`, `minimal-agent-core/src/plugins/host/providers/context-compact.ts:32-36`, `minimal-agent-core/src/sdk/drain-pending-compact.ts:43-55`.

## Proposal

No design here: the research was a diagnosis.

## Done when

- A request belongs to one agent and one turn, and it ends with that turn.
- The model gets a message when its compaction was stopped or failed.
- A test aborts a turn after the call and sees no compaction in the next turn, and a second test uses two agents. `R/scripts/V1-h5-pending-slot.ts` can become that test.

## Related

- [065](065-no-compaction-events.md) (CB-11), [068](068-esc-stops-turn-and-compaction.md) (CB-14), [070](070-repeated-compact-not-merged.md) (CB-16).
- No owner known on 2027-01-01.
