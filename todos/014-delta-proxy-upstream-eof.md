---
project: "minimal-agent"
id: "014"
title: "delta-proxy waits for the upstream to close before it saves a turn"
type: finding
status: done
priority: P3
area: ["delta-proxy", "ma-llm-generic-endpoint-plugin"]
found-by: { name: Shirley, sid: "c45d3426-7132-4149-bff9-51bea2746097" }
source: "Review B of todo 005. Older than delta-proxy v0.2.0."
landed: { "delta-proxy": "962963b" }
created-at: "2026-12-23T21:57:22-0500"
created-by: { name: Shirley, sid: "c45d3426-7132-4149-bff9-51bea2746097" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T21:57:22-0500"
    session: Shirley
    sid: "c45d3426-7132-4149-bff9-51bea2746097"
    change: created
    summary: "Split from the review of 005."
  - at: "2026-12-25T16:45:58-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "Done in delta-proxy 0.3.1 (962963b, built by Brenda, reviewed by Mia): the proxy waits 100 ms after [DONE]. Measured with a held socket: 480 of 480 clean turns, maximum 154 ms. Known limit: a provider that sends no [DONE] and holds its socket still delays delta.done."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: metadata
    summary: "Added the landed field and a link to 031 for the known limit."
---

# 014: delta-proxy waits for the upstream to close before it saves a turn

## Problem

After the upstream sends `[DONE]`, the proxy reads on until the upstream closes
its connection. Only then does it save the turn and send `delta.done`. If the
upstream keeps the connection open, `delta.done` does not come in time.

- The client waits up to 4 s, so the end of the turn and its tool calls wait too.
- The session is not clean, so the next turn sends the full history.

There is no second request to the provider.

## Evidence

Measured by two reviewers with a local upstream that holds its socket, through a
copy of the built proxy: the first turn ends 4.1 s after the text, the next
turns after 0.35 s, and every turn leaves the session dirty. The place in the
code is `src/main.rs`, about lines 840 to 884 at `25965cd` (read, not changed).
Not seen with a real provider.

## Proposal

1. Proxy: after the reply is complete, wait a short time (for example 250 ms)
   for the upstream to close, then save the turn and send `delta.done`.
2. Client, only if 1 is not sufficient: keep the `noDeltaDone` flag for each
   endpoint and not for each session (`delta-codec.ts`).

## Done when

- With an upstream that holds its socket, `delta.done` comes in less than 1 s,
  the session stays clean, and the next turn is not a full resend.
- A reply that is cut before its end is still not saved.

## Known limit

A provider that sends no `[DONE]` and holds its socket still delays `delta.done`. This
is todo [031](031-delta-proxy-no-done-held-socket.md).
