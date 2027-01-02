---
project: "minimal-agent"
id: "083"
title: "A summary in a quota wait holds the turn and the queue with no limit"
type: finding
status: open
priority: P3
area: ["core compact"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-31 of research/2027-01-01-compaction-interrupt/. By code reading. Not reproduced and not seen live."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-31)."
---

# 083: A summary in a quota wait holds the turn and the queue with no limit

Bug **CB-31** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: low). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

When the provider answers a summary request with a quota error, core waits until the reset and then sends again. This wait has no limit, and it can be hours. During it, the turn does not continue and each queued prompt waits behind the compaction. The wait can be intended: a turn waits for a quota in the same way. Then the open question is only what the user can see and do.

## Evidence

- **Layer:** compaction module.
- **Status:** Assumed. This is the only bug of the list with no run and no live case.
- **Reports:** `R/reports/A3-core-compaction-code.md` (B12).
- **Reproduction:** none.
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by code reading. New: a minimum wait of 2 s.
- **Code:** `minimal-agent-core/src/agent/run-compact.ts:871-883`, `minimal-agent-core/src/agent/run-compact-quota-wait.ts`.

## Proposal

No design here. First decide if the wait is the wanted behavior. The product must not give up on a quota wait in a session with no user, so a hard limit is probably wrong.

## Done when

- The decision is in this file.
- During the wait the screen names the reset time, and the user can stop only the compaction (owner decision DEC-1, `R/00-*-reports.md`).
- A new test makes a quota error in a summary and checks the wait, the status and the stop. No research script exists for it.

## Related

- [068](068-esc-stops-turn-and-compaction.md) (CB-14), [040](040-refresh-merge-and-retry.md) (a bad reset time stops the same wait), [048](048-retry-limit-no-end-message.md) (the rule on retry limits).
- Reported: Juan (`5fa4d94e`) changed the retry waits in core `49b1a756`. No plan for this wait is known.
