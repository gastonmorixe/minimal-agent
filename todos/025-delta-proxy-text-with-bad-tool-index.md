---
project: "minimal-agent"
id: "025"
title: "A late chunk with a bad tool index stores text that the client does not get"
type: finding
status: open
priority: P3
area: ["delta-proxy"]
found-by: { name: Mia, sid: "eab0cf4c-9dfd-4596-94f4-2b1002c76fce" }
source: "Found in the review of todo 014, with random streams. The old commit 67716ae gives the same result."
created-at: "2026-12-25T15:58:58-0500"
created-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T15:58:58-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: created
    summary: "Added from the review of 014 by Mia. Brenda read the code path and agrees."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Added the part 'Where it is'."
---

# 025: A late chunk with a bad tool index stores text that the client does not get

## Problem

This occurs after a complete reply, for example after `finish_reason`. One chunk
has text and also a tool call with an index over the cap (`MAX_TOOL_CALLS`).
delta-proxy stores the text of that chunk, but the client does not get it. The
stored turn then has more text than the client.

`apply_delta` in `src/main.rs` appends the text before it checks the index and
returns the error. The reply is complete, so the error only ends the stream, and
the turn is saved.

## Evidence

- Mia found it with random streams on the 014 commit `27db95d` and got the same
  result on `67716ae`. So it is older than 014.
- Brenda read the path in the code and agrees. There is no test for it.
- No real provider is known to send such a chunk.

## Proposal

Check all tool indexes of a chunk before any change of the stored reply.

## Done when

- A test sends such a chunk after `finish_reason`, and it fails without the fix.
- The stored text is equal to the text that the client got.

## Where it is

- No branch, no worktree and no backup, because no work started.
