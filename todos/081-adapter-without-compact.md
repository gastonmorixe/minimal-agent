---
project: "minimal-agent"
id: "081"
title: "A provider adapter with no compact method gives a stub after an overflow"
type: finding
status: open
priority: P3
area: ["core compact", "ma-llm-opencode-go-plugin"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-29 of research/2027-01-01-compaction-interrupt/. The stub was seen live. The error shape is offline, with a synthetic body."
note: "Partly done: with core 49b1a756 only an overflow gives the stub."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:20:05-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-29)."
---

# 081: A provider adapter with no compact method gives a stub after an overflow

Bug **CB-29** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`, plugins `4396af2a`.

## Problem

The `compact` method of an adapter is optional, and only the OpenAI plugin has it. For the others, the overflow recovery writes a fixed stub text with no summary. A second gap is in the error mapping. The OpenCode Go adapter reads the `type` of an error before its `code`. An overflow that comes with the type `invalid_request_error` is then a permanent error, and no recovery starts.

## Evidence

- **Layer:** provider adapter contract.
- **Status:** Verified Live (the stub), Verified Offline (the error shape, with a synthetic body only). The error shape did not cause the live loop.
- **Reports:** `R/reports/V1-compact-module-repro.md` (H1, parts A and E2).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V1-run.ts 1`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): changed, smaller. Since core `49b1a756` a remote request with no `compact` method makes a local summary. Only an overflow still gives the stub. The error shape is the same.
- **Code:** `minimal-agent-core/src/agent/run-compact.ts:663-668`, `minimal-agent-plugins/ma-llm-opencode-go-plugin/adapter.ts:164-169`.

## Proposal

No design here: the research was a diagnosis. What the overflow does in place of the stub belongs to owner decision DEC-2 (`R/00-*-reports.md`).

## Done when

- An adapter with no `compact` method never causes a loss of history that the user does not see.
- Each provider plugin maps an overflow to the recovery, for each body shape that its API documents.
- A test runs the two error bodies through the real adapter. Part E of `R/scripts/V1-h1-exceeded-recovery.ts` can become that test.

## Related

- [055](055-overflow-compaction-removes-nothing.md) (CB-01), [059](059-stub-replaces-fresh-summary.md) (CB-05), [066](066-bad-summary-committed.md) (CB-12).
- Reported: Juan (`5fa4d94e`) landed core `49b1a756`. No plan for the error shape is known.
