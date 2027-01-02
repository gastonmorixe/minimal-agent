---
project: "minimal-agent"
id: "060"
title: "A request with no response headers is sent again with the same oversize body"
type: finding
status: open
priority: P1
area: ["core"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-06 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:18:48-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-06)."
  - at: "2027-01-02T02:18:48-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on core 48eae6b3: still present, same result."
---

# 060: A request with no response headers is sent again with the same oversize body

Bug **CB-06** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: critical). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

When no response headers come in time, core calls the error transient and sends the same request again. This path has no link to compaction and looks at no size. If the body is too large to get an answer, each try fails in the same way. The session cannot leave this state by itself, and each try uploads the full body. In the live session, attempts 108 to 113 each sent the same 34258851 bytes.

Endless retries are a rule of the product ([048](048-retry-limit-no-end-message.md)). The fault is that nothing changes between the tries.

## Evidence

- **Layer:** core loop.
- **Status:** Verified Live, Verified Offline (300 failures in one round, one request size, no stop).
- **Reports:** `R/reports/A2-laura-traces.md` (S10), `R/reports/V2-loop-retry-defer-repro.md` (H1).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V2-h1-transient-retry.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script.
- **State on 2027-01-02** (core `48eae6b3`, `R/reports/R5-recheck-after-052.md`): still present, same script: 300 failures, 1 request size, 0 summary requests, no stop. The landing did not change this path.
- **Code:** `minimal-agent-core/src/sdk/stop-policy.ts:221-241`, `minimal-agent-core/src/sdk/agent-core.ts:990-993`.
- **Not known:** why no headers came (server, proxy or upload time).

## Proposal

No design here: the research was a diagnosis. Do not add a retry limit: the decision in 048 stays. Owner decision DEC-2 (`R/00-*-reports.md`) is about the overflow recovery, and its policies can apply here too.

## Done when

- A session with an oversize body that gets no answer can recover with no user, and a small request in an outage still retries with no limit.
- A test sends an oversize body to a server that never answers, and a later try is different. `R/scripts/V2-h1-transient-retry.ts` can become that test.

## Related

- [069](069-no-size-check-before-send.md) (CB-15), [067](067-compact-blocked-by-retries.md) (CB-13), [048](048-retry-limit-no-end-message.md), [052](052-intercom-flood-stalls-session.md) (proposal 6).
- No owner known on 2027-01-01.
