---
project: "minimal-agent"
id: "057"
title: "Two layers recover the same context overflow"
type: finding
status: open
priority: P1
area: ["core", "cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-03 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
note: "Partly done: cli 6e75aa5 stops the endless loop. Two layers still recover."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:17:12-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-03)."
  - at: "2027-01-02T01:00:12-0500"
    session: Edward
    sid: "5dfe3fb8-9db9-4fcf-af0c-75ff95de649d"
    change: updated
    summary: "Recheck on core 99b32215 and cli 3d62e58: still present, same numbers."
  - at: "2027-01-02T02:17:12-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on core 48eae6b3 and cli 44dfa71: smaller, 1 send and 2 compactions for each prompt. Two layers still recover."
---

# 057: Two layers recover the same context overflow

Bug **CB-03** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: critical). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`, cli `72d85f9`.

## Problem

The core loop compacts and sends again. If that fails, the cli sees the same error, compacts a second time and queues a new turn. That turn starts with fresh guards in core. So one overflow costs several refused requests and compactions. On the old code nothing counted the cycles, and the screen still said "Retrying the failed user turn once". The live session made 36 refused requests and 36 overflow compactions in 12 minutes, with no model output.

## Evidence

- **Layer:** recovery policy (core loop and cli).
- **Status:** Verified Live, Verified Offline.
- **Reports:** `R/reports/A9-queue-duplication.md` (F2, F11), `R/reports/V3-cli-host-repro.md` (H4), `R/reports/V1-compact-module-repro.md` (H1).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/R1-V3-h3-recovery-guard.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): changed, smaller. `RecoveryGuard` (cli `6e75aa5`) permits one cli recovery with no progress. One prompt now costs 4 sends and 3 compactions, then it stops. The guard is for each prompt, so each later wake starts the same cost again.
- **State on 2027-01-02** (core `99b32215`, cli `3d62e58`, `R/reports/R4-recheck-after-089.md`): still present, same script and same numbers: 4 sends and 3 compactions for each prompt, 8 and 6 after a second wake.
- **State on 2027-01-02, second landing** (core `48eae6b3`, cli `44dfa71`, `R/reports/R5-recheck-after-052.md`): **smaller**, same script: 1 send and 2 compactions for each prompt, 2 and 4 after a second wake. With a cut that saves space but not enough: 2 sends and 2 compactions (`R/evidence/R5-overflow-loop-reject-typed.out.txt`). Both layers still compact, and nothing is kept from one prompt to the next.
- **Code:** `minimal-agent-core/src/sdk/stop-policy.ts:242-250`, `minimal-agent-core/src/sdk/run-recovery.ts:62-71`, `minimal-agent-cli/src/repl-overflow.ts:36-85`, `minimal-agent-cli/src/repl-turn-record.ts:214-249`.

## Proposal

No design here: the research was a diagnosis. Owner decision DEC-2 (`R/00-*-reports.md`): stop, continue the same way, or continue with a stronger action each time are all policies. The default depends on the host context. The stop of today is one policy, not the final answer.

## Done when

- One owner decides what happens after an overflow, and it knows what was already tried for this history.
- The behavior follows the selected policy in the cli, in a sub-agent and in the SDK.
- A test with a model that always overflows counts the sends and the compactions for 2 prompts in sequence. `R/scripts/R1-V3-h3-recovery-guard.ts` can become that test.

## Related

- [055](055-overflow-compaction-removes-nothing.md) (CB-01), [056](056-failed-message-queued-again.md) (CB-02), [059](059-stub-replaces-fresh-summary.md) (CB-05), [052](052-intercom-flood-stalls-session.md).
- Reported: Juan (`5fa4d94e`) landed the guard. Brandon (`ddfcea85`) landed core `48eae6b3` and cli `349bf83`: no resend when the cut saves too little.
