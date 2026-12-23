---
project: "minimal-agent"
id: "005"
title: "Complete reply on an open connection can be billed two times"
type: finding
status: open
priority: P2
area: ["core", "delta-proxy"]
found-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
source: "Older than delta-proxy v0.2.0."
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

# 005: Complete reply on an open connection can be billed two times

## Problem

A provider can complete its reply and then not close the connection. The client then treats the turn as failed and sends the request again. The provider can bill that request two times.

## Evidence

This is Gary's report. The exact code path and a reproduction are not recorded yet. He says that the fix needs a change in core.

## Next steps

1. Write a test server that sends a complete reply, with its end event, and keeps the socket open.
2. Record which timer ends the request, and which error class it gets.
3. Proposal: when the end event of the reply arrived, the turn is complete. Close the connection from our side and do not retry.

## Done when

- The test server gets exactly one request for one turn.
- A stream that is cut before its end event is still retried.
