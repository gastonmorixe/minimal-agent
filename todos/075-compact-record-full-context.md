---
project: "minimal-agent"
id: "075"
title: "Each compaction record stores the full new context in the transcript"
type: finding
status: open
priority: P3
area: ["core"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-23 of research/2027-01-01-compaction-interrupt/. Seen in a live session."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-23)."
---

# 075: Each compaction record stores the full new context in the transcript

Bug **CB-23** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

Each compaction writes one record with a full copy of the messages that stay. When the kept tail holds a large message, each record repeats it. In the live session, 54 records used 571.7 MB of a 660 MB transcript, and the largest one had 32.3 MB. This uses disk, and a resume must read all of it. A large write can also add to a stall (hypothesis).

## Evidence

- **Layer:** persistence (transcript).
- **Status:** Verified Live.
- **Reports:** `R/reports/A1-laura-transcript.md` (anomaly 12), `R/reports/A9-queue-duplication.md` (F10).
- **Reproduction:** no script. The count is in `R/evidence/A1-note-classes.json`.
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by code reading.
- **Code:** `minimal-agent-core/src/agent/run-compact.ts:399-414`.

## Proposal

No design here: the research was a diagnosis. Most of the size goes away when 055 and 056 are repaired. Check then if this is still necessary.

## Done when

- The transcript does not grow by the full context at each compaction, or this file gives the reason to accept it.
- A resume and a fork after a compaction still give the same history.
- A new test makes several compactions with a large kept message and checks the size of the transcript. No research script exists for it.

## Related

- [055](055-overflow-compaction-removes-nothing.md) (CB-01), [056](056-failed-message-queued-again.md) (CB-02), [065](065-no-compaction-events.md) (CB-11).
- No owner known on 2027-01-01.
