---
project: "minimal-agent"
id: "095"
title: "A sub-agent that passes its time limit gives no usable report"
type: finding
status: open
priority: P2
area: ["ma-sub-agents-plugin", "cli", "core"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of the lead session ef09d7de on 2027-01-01: 6 of 6 sub-agents that timed out. The cause is not known."
created-at: "2027-01-01T20:37:01-0500"
created-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
updated-at: "2027-01-01T20:37:01-0500"
updated-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:37:01-0500"
    session: Edward
    sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20"
    change: created
    summary: "Added from the out of scope findings of the compaction research."
---

# 095: A sub-agent that passes its time limit gives no usable report

## Problem

At the limit (`budget.deadlineSec`) the sub-agent gets one final turn to report. At about 15:35 EST, 6 of 6 sub-agents "wrote no result sentinel". The lead got one sentence from the middle of the work, for example "Noted: D1 is A13, D3 is A15. I continue the reading pass on the status row code." Files on disk stayed, the report did not. The lead must pay for the work again.

## Evidence (core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`)

- **Status:** Verified Live for the symptom (lead's report). The log ended with "SIGTERM: wrap-up started (one final turn)" (`minimal-agent-cli/src/startup/headless-wrap-up.ts:206`).
- **What the model is told:** "Your time is finished. Do not start new work. Call the SubAgentsReportResult tool now, with the results that you have. Tell which work is not complete." (`minimal-agent-cli/src/startup/headless-wrap-up.ts:60`, the tool name from `minimal-agent-plugins/ma-sub-agents-plugin/lib/spawn-plan.ts:355`).
- **Time:** 10 s to the headers, 10 s with no output, 18 s for one attempt, 40 s for all (`minimal-agent-core/src/sdk/wrap-up.ts:85-93`). The process ends after 45 s (`minimal-agent-cli/src/startup/headless-wrap-up.ts:40`), the kill comes after 60 s (`minimal-agent-plugins/ma-sub-agents-plugin/lib/supervisor.ts:234`).
- **No second try after a cut:** `minimal-agent-core/src/sdk/wrap-up.ts:285`, `:305`, from [007](007-client-cancels-at-17-seconds.md). Assumed: a large context or a long report does not fit in 18 s.

## Proposal

No design here. First find the `agent.wrap-up-failed` diagnostics of such a run, to know which limit fired.

## Done when

- The cause is known, and a test with a slow model reply at the limit gives the lead a report, or a clear reason and the list of changed files.
