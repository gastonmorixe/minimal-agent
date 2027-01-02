---
project: "minimal-agent"
id: "056"
title: "After an overflow the failed message stays in history and is queued again"
type: finding
status: open
priority: P1
area: ["cli", "core"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-02 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
note: "Partly done: cli 6e75aa5 stops the growth after one extra copy. Core 48eae6b3 keeps attachments out of that copy."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:17:12-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-02)."
  - at: "2027-01-02T01:00:12-0500"
    session: Edward
    sid: "5dfe3fb8-9db9-4fcf-af0c-75ff95de649d"
    change: updated
    summary: "Recheck on core 99b32215 and plugins eb35c060: still 2 copies. The loss of the Intercom block is fixed by 089."
  - at: "2027-01-02T02:17:12-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on core 48eae6b3 and cli 44dfa71: smaller, the host retry still makes 2 copies of the prompt. Joined the states by commit."
---

# 056: After an overflow the failed message stays in history and is queued again

Bug **CB-02** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: critical). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`, cli `72d85f9`.

## Problem
The overflow recovery reads the full text of the failed user message, with its attachments, and the cli queues it as a new prompt. The cli then skips the rollback, so the failed message also stays in history. The next turn adds the copy to the same message, and the request grows when it is already too large. In the live session 23 % of a 34.3 MB body was copies.

## Evidence
- **Layer:** recovery policy (cli and core).
- **Status:** Verified Live, Verified Offline (1, 2, 4, 8 copies after 1, 2, 3, 4 failed turns on the old code).
- **Reports:** `R/reports/A9-queue-duplication.md`, `R/reports/V3-cli-host-repro.md` (H3).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/R1-V3-h3-recovery-guard.ts` (the real cli loop of today).
- **State on each commit:** (1) 2027-01-01, cli `72d85f9` (`R/reports/R1-recheck-new-main.md`): smaller. Cli `6e75aa5` stops after one recovery, so there are 2 copies, not 4 or 8. New risk then, Assumed: the stop rolls back the message with both copies, and the Intercom cursor moved before, so that inbox block is possibly lost. (2) 2027-01-02, core `99b32215`, cli `3d62e58`, plugins `eb35c060` (`R/reports/R4-recheck-after-089.md`): 2 copies in sends 3 and 4, then the stop. The risk is fixed for the Intercom block: the next accepted request had it one time ([089](089-inbox-block-lost-after-rollback.md)). (3) 2027-01-02, core `48eae6b3`, cli `44dfa71` by Brandon (`R/reports/R5-recheck-after-052.md`): **smaller**. 1 copy when the cut saves nothing or the core loop sends again. Still 2 copies of the prompt, and 1 of the inbox block, when only the host recovers and its cut saves space. They stay in the history after an accepted reply (`R/evidence/R5-overflow-host-accept-typed.out.txt`, script `R/scripts/R5-overflow-copies.ts`).
- **Code:** `minimal-agent-cli/src/repl-overflow.ts:57-60` (the retry with no rollback), `minimal-agent-core/src/agent/context-compact.ts:467-483`. On the older code: `minimal-agent-cli/src/repl-live-area.ts:1437-1445`.

## Proposal
No design here: the research was a diagnosis. Owner decision DEC-2 (`R/00-*-reports.md`) applies: several recovery policies, all tunable.

## Done when
- A failed turn adds no copy of its own text to the next request.
- When the recovery stops, no delivered inbox message is lost without a sign.
- A test with the real cli loop counts one copy after each failed turn. `R/scripts/R1-V3-h3-recovery-guard.ts` can become that test.

## Related
- [055](055-overflow-compaction-removes-nothing.md) (CB-01), [057](057-two-overflow-recoveries.md) (CB-03), [074](074-queue-file-full-rewrite.md) (CB-22), [052](052-intercom-flood-stalls-session.md).
- Reported: Juan (`5fa4d94e`) landed core `49b1a756` and cli `6e75aa5`. Brandon (`ddfcea85`) landed core `48eae6b3` and cli `349bf83`: marked runtime text stays out of retries.
