---
project: "minimal-agent"
id: "063"
title: "Queued text goes into the turn before a compaction that waits"
type: finding
status: open
priority: P2
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-09 of research/2027-01-01-compaction-interrupt/. Reproduced offline, then in a live session (report L1)."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:50:01-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-09)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: confirmed, and the reply of the running turn was lost. Done when covers that reply."
---

# 063: Queued text goes into the turn before a compaction that waits

Bug **CB-09** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: high). `R/` is that folder, which is local and not in git. Line numbers: cli `72d85f9`.

## Problem

The user types `/compact` during a turn, then a prompt or an Intercom message arrives. The screen says "1 queued". But at the next tool boundary the cli gives that text to the running turn, just before the compaction starts. So the text goes into the part that is summarized, and the model possibly never sees it word for word. The rule of the owner, "always queued during a compaction", is broken. Text behind a second slash line does wait.

## Evidence

- **Layer:** cli submit queue.
- **Status:** Verified Live (L1, below), Verified Offline (the turn took the text 1 to 3 ms before the compaction started). Not seen in the first live session, because the transcript does not record when a compaction was asked for.
- **Reports:** `R/reports/V3-cli-host-repro.md` (H1), `R/reports/V2-loop-retry-defer-repro.md` (B4).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V3-h1-compact-during-turn.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script. The order is the same.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S3; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **CONFIRMED LIVE**. The late prompt entered the history at 01:25:59.565 UTC, and the compaction request started at 01:25:59.566 with that text in its input (`R/live/L1-join.txt:126-127`).
- **Lost reply in the same run:** the first prompt asked for `DONE` after the tool. The model answered only the late prompt (`LATE`, row 134), and `DONE` was never sent. The summary did hold it as a pending task (`R/live/L1-S3-final.txt`).
- **Code:** `minimal-agent-cli/src/repl-live-area.ts:1231-1257`, `minimal-agent-cli/src/repl-compact-wiring.ts:289-293`.

## Proposal

No fix design here: the research was a diagnosis. The UX design needs this order to be correct before the hint `enter queues` can ship (`R/design/D4-design-review.md`, section 6).

## Done when

- Text that arrives after `/compact` goes to the model only after the compaction, for each source: user, Intercom, schedule, sub-agent and background job.
- The reply that the running turn still owes is not lost: the user gets it after the compaction.
- A test sends a prompt while `/compact` waits for a tool, and the prompt is not in the summary input. `R/scripts/V3-h1-compact-during-turn.ts` can become that test.

## Related

- [062](062-compacting-row-while-waiting.md) (CB-08), [065](065-no-compaction-events.md) (CB-11), [070](070-repeated-compact-not-merged.md) (CB-16), [080](080-sdk-turn-compaction-gaps.md) (CB-28).
- No owner known on 2027-01-01.
