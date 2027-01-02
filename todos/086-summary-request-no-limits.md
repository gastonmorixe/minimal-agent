---
project: "minimal-agent"
id: "086"
title: "The summary request sets no output limit and no effort"
type: finding
status: open
priority: P3
area: ["core compact"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-34 of research/2027-01-01-compaction-interrupt/. Seen in the network logs of a live session."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:50:01-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-34)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: confirmed on the code of today."
---

# 086: The summary request sets no output limit and no effort

Bug **CB-34** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: low). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

A turn sends the output limit and the effort that the user selected. The summary request sends neither, so the provider uses its defaults. The session ran with low effort, but one summary used 13324 characters of reasoning for a text of 11984 characters. This costs time and tokens, and the whole session waits for it. The summary request also did not use the delta proxy, so it uploaded its full body.

## Evidence

- **Layer:** compaction module.
- **Status:** Verified Live.
- **Reports:** `R/reports/A2-laura-traces.md` (S15).
- **Reproduction:** no script. The requests are in `R/evidence/A2-netdbg-index.jsonl`.
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by code reading. The delta proxy part was not checked.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S7 item 8; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **CONFIRMED LIVE**. The summary request (NET #030, `R/live/L1-join.txt:263`) has no output limit and no effort field. The turn requests have `max_completion_tokens=384000` and `reasoning_effort="low"`.
- **Code:** `minimal-agent-core/src/agent/run-compact.ts:756-765`.

## Proposal

No design here: the research was a diagnosis. Owner decision DEC-2 (`R/00-*-reports.md`) says that the compaction settings get defaults by context and can be changed by args, env and settings. The effort and the output limit of a summary are such settings.

## Done when

- The effort and the output limit of a summary have a known default, and the user can change them.
- It is decided if a summary must use the delta proxy, and the reason is in this file.
- A new test reads the summary request and finds the two values. No research script exists for it.

## Related

- [058](058-summary-input-loses-goal.md) (CB-04), [083](083-summary-quota-wait-blocks.md) (CB-31).
- No owner known on 2027-01-01.
