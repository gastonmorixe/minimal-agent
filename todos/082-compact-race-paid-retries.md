---
project: "minimal-agent"
id: "082"
title: "An edit of old history during a summary can cost 3 requests with no result"
type: finding
status: open
priority: P3
area: ["core compact"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-30 of research/2027-01-01-compaction-interrupt/. Reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-30)."
---

# 082: An edit of old history during a summary can cost 3 requests with no result

Bug **CB-30** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: low). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

If a message before the end of the history changes while the summary request runs, core throws the summary away and sends a new one. After 3 requests it gives up with `CompactRaceError`, and nothing is compacted. The user pays for 3 summaries and gets none. No event tells the host that a second or third request went out. New messages at the end are not a problem: core keeps them.

## Evidence

- **Layer:** compact job (core).
- **Status:** Verified Offline. A rollback by the cli as the trigger is Assumed, and no live case is known.
- **Reports:** `R/reports/V2-loop-retry-defer-repro.md` (H5), `R/reports/A4-tui-cli-interrupt-code.md` (B9).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V2-h5-race-rerun.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script.
- **Code:** `minimal-agent-core/src/sdk/compact-job.ts:46`, `minimal-agent-core/src/sdk/compact-job.ts:235-243`, `minimal-agent-core/src/agent/run-compact.ts:389-392`.

## Proposal

No design here: the research was a diagnosis. First find if the cli can cause it.

## Done when

- It is known if a rollback in the cli can change the history during a summary. If yes, it waits for the end of the compaction.
- A host can see that a summary request runs again, and why.
- A test makes a rollback in the cli at that time and counts one summary request. `R/scripts/V2-h5-race-rerun.ts` can become the core part of that test.

## Related

- [065](065-no-compaction-events.md) (CB-11), [063](063-queued-text-before-compaction.md) (CB-09).
- No owner known on 2027-01-01.
