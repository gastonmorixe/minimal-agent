---
project: "minimal-agent"
id: "055"
title: "The overflow compaction removes nothing and reports success"
type: finding
status: open
priority: P1
area: ["core compact"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-01 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:17:12-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-01)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live size of the kept tail from report L1. The overflow itself was not reached live."
  - at: "2027-01-02T01:00:12-0500"
    session: Edward
    sid: "5dfe3fb8-9db9-4fcf-af0c-75ff95de649d"
    change: updated
    summary: "Recheck on core 99b32215: still present, same numbers."
  - at: "2027-01-02T02:17:12-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on core 48eae6b3: partly fixed, the host does not send again after an empty cut. Joined the states by commit."
---

# 055: The overflow compaction removes nothing and reports success

Bug **CB-01** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: critical). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem
After `context_length_exceeded`, core compacts with no mode. When the provider has no remote compaction, the result is a fixed stub text plus the last 6 messages. The tail is counted in messages, not in size. If the large message is one of the last 6, it stays, and the request does not get smaller. Core still returns success, so the same oversize request goes out again. The dropped part, if there is one, has no summary.

## Evidence
- **Layer:** compaction module. **Status:** Verified Live (35 of 36 overflow compactions were 7 to 7 messages), Verified Offline (3622973 bytes before, 3622991 after, 0 summary requests).
- **Reports:** `R/reports/A1-laura-transcript.md`, `R/reports/V1-compact-module-repro.md` (H1). **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V1-run.ts 1`
- **State on each commit**, same script: (1) 2027-01-01, core `8d0333f9` (`R/reports/R1-recheck-new-main.md`): present. New in core `49b1a756`: a warning notice `context_cut_no_summary`. (2) 2027-01-02, core `99b32215` (`R/reports/R4-recheck-after-089.md`): present, same numbers. (3) 2027-01-02, core `48eae6b3` by Brandon (`R/reports/R5-recheck-after-052.md`): **partly fixed**. The cut is the same, 7 to 7 and 0 summary requests. But core now measures the bytes saved, and the host does not send again when they are not more than the retry text. Still present: the screen says "Auto-compacted context (local): 7 -> 7 messages", and the core loop sends again after a cut of 15 bytes in 3.4 MB (`R/evidence/R5-loop-threshold.out.txt`).
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S7; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): the overflow was not reached, but a manual `/compact` shows the same tail rule. One full tool result of 32714 characters stayed in the kept tail, while the summary input cuts each result to about 500. The request went from 252653 to 147509 bytes, and about 106 KB of that is the fixed system text and tools (`R/live/L1-join.txt:252-276`).
- **Code:** `minimal-agent-core/src/sdk/run-recovery.ts:63`, `minimal-agent-core/src/agent/run-compact.ts:666`, `minimal-agent-core/src/agent/context-compact.ts:228-230`. New on `48eae6b3`: `minimal-agent-core/src/sdk/run-recovery.ts:67`, `minimal-agent-core/src/agent/run-compact.ts:399-402`, `minimal-agent-core/src/agent/context-compact.ts:525-537`.

## Proposal
No design here: the research was a diagnosis. Owner decision DEC-2 (`R/00-*-reports.md`): the overflow recovery supports several policies, with a default by host context, and all of it is tunable by args, env and settings. That design is in progress.

## Done when
- A compaction that does not make the request smaller is not reported as a success.
- A test has an oversize message inside the kept tail, and the next request is smaller or the result says that nothing was gained. `R/scripts/V1-h1-exceeded-recovery.ts` can become that test.

## Related
- [056](056-failed-message-queued-again.md) (CB-02), [057](057-two-overflow-recoveries.md) (CB-03), [059](059-stub-replaces-fresh-summary.md) (CB-05), [081](081-adapter-without-compact.md) (CB-29), [052](052-intercom-flood-stalls-session.md) (cause 5 and proposal 5). Notes of Brandon (`ddfcea85`): `research/pid-8970-ddfcea85/FIXES.md`.
