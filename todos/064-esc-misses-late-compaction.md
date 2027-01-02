---
project: "minimal-agent"
id: "064"
title: "Esc and Ctrl+C do not stop a compaction that starts after the turn end"
type: finding
status: open
priority: P2
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-10 of research/2027-01-01-compaction-interrupt/. Reproduced offline, then in a live session (report L1)."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:50:01-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-10)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: confirmed in the one run that reached this case."
---

# 064: Esc and Ctrl+C do not stop a compaction that starts after the turn end

Bug **CB-10** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: high). `R/` is that folder, which is local and not in git. Line numbers: cli `72d85f9`.

## Problem

The user types `/compact` during a turn, and the turn ends before a safe point. Core then starts the compaction. Now Esc does nothing. The first Ctrl+C asks "Quit?", and the second one leaves the program while the compaction is still open. So the user cannot stop this compaction, and a try to stop it can end the session.

## Evidence

- **Layer:** cli compact gate. It takes the abort bus only when no turn runs at the time of the command, and the turn end clears the bus.
- **Status:** Verified Live (L1, below), Verified Offline (0 `abortCompact` calls after Esc). With no turn at the start, Esc works.
- **Reports:** `R/reports/V3-cli-host-repro.md` (H2).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V3-h2-abort-after-turn-end.ts deferred` (use `idle` for the control).
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S8 run 4; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **CONFIRMED LIVE**. Only run 4 of 4 reached this case: the other runs had a compaction in the turn, an idle one, and one that ended before the Esc. The compaction started 5 ms after the turn end. Esc had no effect, and Ctrl+C showed "Quit?" under a live "Compacting context (13s)" row. The request ran to its end (`R/live/L1-join.txt:549-577`, recording 19:38 to 19:45). The second Ctrl+C was not pressed.
- **Code:** `minimal-agent-cli/src/repl-compact-gate.ts:86-91`, `minimal-agent-cli/src/bus/abort-bus.ts:42-53`.

## Proposal

No fix design here: the research was a diagnosis. Owner decision DEC-1 (`R/00-*-reports.md`): Esc stops only the compaction, as one more level of the Esc mechanism of today, and each hint names its target. See `R/design/D6-merged/README.md` (section 5).

## Done when

- One Esc stops a compaction at any time that it waits or runs, also after the turn end.
- Ctrl+C stops the compaction before it offers to quit.
- A test ends the turn first, then sends Esc and Ctrl+C. `R/scripts/V3-h2-abort-after-turn-end.ts` can become that test.

## Related

- [068](068-esc-stops-turn-and-compaction.md) (CB-14), [087](087-esc-moves-queue-to-editor.md) (CB-35), [084](084-abort-reason-always-ctrl-c.md) (CB-32).
- [049](049-esc-with-enter-in-one-read.md) names the same limit of the gate, by reading.
- No owner known on 2027-01-01.
