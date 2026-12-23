---
project: "minimal-agent"
id: "007"
title: "Find the source of client cancels at 17.8 seconds"
type: finding
status: open
priority: P2
area: ["delta-proxy client", "core transport"]
found-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
source: "Seen on the live proxy v0.1.2."
note: "Needs investigation."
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
    summary: "Added the finding, from a message by Gary."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
---

# 007: Find the source of client cancels at 17.8 seconds

## Problem

Six client cancels came at about 17.8 s, in pairs of the same size. This looks like a client timeout and then a retry. The source is not known. If it is a retry, the same prompt can be billed two times.

## Next steps

1. Look for the same pattern in the logs of v0.2.0. If it is gone, record that and close this todo.
2. For one pair, compare the session, the request size and the time between the cancel and the next request.
3. List the client timers that can end a request near 17.8 s, also a sum of two timers.
4. Exclude a cancel by the user (Escape) and a stopped sub-agent.

## Done when

- The source is named with evidence, and it is fixed or accepted.
