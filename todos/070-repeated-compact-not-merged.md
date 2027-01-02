---
project: "minimal-agent"
id: "070"
title: "Repeated /compact commands are not merged, and their checkpoints stack"
type: finding
status: open
priority: P3
area: ["core compact", "cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-16 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-16)."
---

# 070: Repeated /compact commands are not merged, and their checkpoints stack

Bug **CB-16** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`, cli `72d85f9`.

## Problem

A second `/compact` during a compaction waits and then runs, also when nothing new came between the two. It costs one more paid summary request. A history of 6 messages or fewer is all kept tail, so the new checkpoint goes in front of the old one. The history then grows from 6 to 7 messages and has 2 checkpoints, and the same facts are in the context two times.

## Evidence

- **Layer:** compact job and compaction module.
- **Status:** Verified Live (2 times 6 to 7 messages), Verified Offline.
- **Reports:** `R/reports/A1-laura-transcript.md` (anomaly 9), `R/reports/A2-laura-traces.md` (S9), `R/reports/V1-compact-module-repro.md` (X1.2).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/R1-V1-h2-summary-input.ts` (part D).
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script (6 to 7 messages, 2 checkpoints).
- **Code:** `minimal-agent-core/src/agent/context-compact.ts:228-230`, `minimal-agent-core/src/sdk/compact-job.ts:217-233`, `minimal-agent-cli/src/repl-compact-wiring.ts:251-264`.

## Proposal

No fix design here: the research was a diagnosis. The UX design does not add a second `/compact` and tells the user so (`R/design/D4-design-review.md`, section 4).

## Done when

- A second `/compact` with no new message between does not send a second summary request, and the user sees why.
- The history never has more than one checkpoint after a compaction.
- A test runs two compactions in sequence and checks both. Part D of `R/scripts/R1-V1-h2-summary-input.ts` can become that test.

## Related

- [058](058-summary-input-loses-goal.md) (CB-04), [063](063-queued-text-before-compaction.md) (CB-09), [067](067-compact-blocked-by-retries.md) (CB-13), [076](076-compact-request-single-slot.md) (CB-24).
- No owner known on 2027-01-01.
