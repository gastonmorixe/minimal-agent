---
project: "minimal-agent"
id: "079"
title: "An old retry warning and an old context meter stay on the screen"
type: finding
status: open
priority: P3
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-27 of research/2027-01-01-compaction-interrupt/. Seen in a live session. Not reproduced."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-27)."
---

# 079: An old retry warning and an old context meter stay on the screen

Bug **CB-27** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git.

## Problem

Two rows under the prompt show old facts as if they were true now:

1. The retry warning keeps its text while the next attempt runs. "7m 6s elapsed" stayed for 3 minutes.
2. The context meter stayed at 48 % (475.1k tokens) in 369 of 369 samples, after the provider had refused the context as too large. So the user saw a half full context when the real problem was a context that was full.

## Evidence

- **Layer:** TUI render.
- **Status:** Verified Live.
- **Reports:** `R/reports/A6-render-analysis.md` (section 5, anomaly 6).
- **Reproduction:** no script. The samples are in `R/evidence/A6-live-samples.tsv` and `R/evidence/A6-live-samples-2.tsv`.
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): not checked. It needs a live screen.
- **Code:** no place is known. The research cites none.

## Proposal

No design here. First find which code owns the two rows.

## Done when

- A warning goes away, or shows the present time and attempt, when its state changes.
- After an overflow the meter does not show an old value as the present one.
- A new test makes a retry and an overflow and checks the two rows. No research script exists for it.

## Related

- [062](062-compacting-row-while-waiting.md) (CB-08), [069](069-no-size-check-before-send.md) (CB-15), [085](085-wrapped-repeated-warnings.md) (CB-33).
- No owner known on 2027-01-01.
