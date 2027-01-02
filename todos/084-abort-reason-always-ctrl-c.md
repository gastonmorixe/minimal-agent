---
project: "minimal-agent"
id: "084"
title: "The abort reason is always Ctrl+C, also for Esc"
type: finding
status: open
priority: P3
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-32 of research/2027-01-01-compaction-interrupt/. Reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-32)."
---

# 084: The abort reason is always Ctrl+C, also for Esc

Bug **CB-32** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: low). `R/` is that folder, which is local and not in git. Line numbers: cli `72d85f9`.

## Problem

The abort event has a field for the key, `Esc` or `Ctrl+C`. The editor always writes `Ctrl+C`. So a log cannot show which key stopped a turn, and no listener can give the two keys a different meaning. The effect today is small. It becomes important when Esc stops only the compaction and Ctrl+C stops all.

## Evidence

- **Layer:** cli host.
- **Status:** Verified Offline (an Esc is logged as `Ctrl+C`).
- **Reports:** `R/reports/V3-cli-host-repro.md` (H2), `R/reports/A4-tui-cli-interrupt-code.md` (B12).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V3-h2-abort-after-turn-end.ts idle`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script.
- **Code:** `minimal-agent-cli/src/editor-controller.ts:488`, the type at `minimal-agent-cli/src/bus/abort-bus.ts:21`.

## Proposal

No design here: the research was a diagnosis. Owner decision DEC-1 (`R/00-*-reports.md`) gives Esc its own scope, so do this before or with 068.

## Done when

- The abort reason names the key that the user pressed.
- A test sends Esc and Ctrl+C and checks the reason of each. `R/scripts/V3-h2-abort-after-turn-end.ts` can become that test.

## Related

- [068](068-esc-stops-turn-and-compaction.md) (CB-14), [064](064-esc-misses-late-compaction.md) (CB-10).
- No owner known on 2027-01-01.
