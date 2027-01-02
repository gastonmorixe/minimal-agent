---
project: "minimal-agent"
id: "080"
title: "SDK calls during a compaction or a turn can mix their messages"
type: finding
status: open
priority: P3
area: ["core"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-28 of research/2027-01-01-compaction-interrupt/. Reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-28)."
---

# 080: SDK calls during a compaction or a turn can mix their messages

Bug **CB-28** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

A program that uses the SDK can break the order of one history in three ways:

1. `send()` does not wait for a compaction. Its request goes out during the summary request.
2. A second `run()` waits for the compaction, but not for the first turn. Two turns then run on one history, and the text of the second one goes into a tool result message of the first one.
3. A `run()` that is aborted while it waits leaves its prompt in the history, with no answer.

The cli does not use these paths in this way. The summary request itself is safe in all three.

## Evidence

- **Layer:** SDK.
- **Status:** Verified Offline.
- **Reports:** `R/reports/V2-loop-retry-defer-repro.md` (H3, rows A4, A8 and B5).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V2-h3-disturb-matrix.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script, all 3 gaps.
- **Code:** `minimal-agent-core/src/sdk/agent-core.ts:1168-1173`, `minimal-agent-core/src/sdk/agent-core.ts:746`, `minimal-agent-core/src/sdk/compact-job.ts:141-150`.

## Proposal

No design here: the research was a diagnosis. Decide first if a second `run()` must wait or must fail at once.

## Done when

- Two calls on one agent never put their messages into one another, or the second one fails with a clear error.
- An aborted `run()` that never started leaves no text in the history.
- The SDK docs say what each call does during a compaction.
- Tests cover the three cases. Rows A4, A8 and B5 of `R/scripts/V2-h3-disturb-matrix.ts` can become these tests.

## Related

- [063](063-queued-text-before-compaction.md) (CB-09), [065](065-no-compaction-events.md) (CB-11).
- No owner known on 2027-01-01.
