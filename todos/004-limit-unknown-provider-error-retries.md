---
project: "minimal-agent"
id: "004"
title: "Limit the retries of unknown provider errors"
type: finding
status: open
priority: P2
area: ["core transport", "delta client"]
found-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
source: "Found in the delta client review."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T17:05:47-0500"
updated-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T16:00:20-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: created
    commit: "cebf73a"
    summary: "Added the finding and the proposal."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
---

# 004: Limit the retries of unknown provider errors

## Problem

Core retries each transient error with no limit. A provider error with an unknown code, for example `content_policy_violation` inside a 200 stream, gets the transient class. The client then sends the same request again without end, about one time each minute. Each try can cost money.

## Evidence

- `minimal-agent-core/src/llm/transport/retry.ts`: no attempt limit, on purpose.
- `minimal-agent-core/src/sdk/stop-policy.ts`
- `deltaFrameError` in `minimal-agent-plugins/ma-llm-generic-endpoint-plugin/delta-errors.ts`

## Proposal

1. Keep the unlimited retry for known transient faults. Long autonomous work must heal itself.
2. Add a small limit, for example 3, only for an error that has an unknown code and came after the provider ran.
3. Then stop with a clear message that names the code.

## Decisions to make

- Which providers send unknown codes for real outages? A limit there stops an agent that must wait.

## Done when

- A test sends an unknown code in a stream again and again, and the client stops at the limit.
- A test with a known transient fault still retries with no limit.
