---
project: "minimal-agent"
id: "005"
title: "Complete reply on an open connection can be billed two times"
type: finding
status: done
priority: P2
landed: { core: "ea652f83", plugins: "6536a828" }
area: ["core", "delta-proxy"]
owner: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
found-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
source: "Older than delta-proxy v0.2.0."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T19:51:01-0500"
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
  - at: "2026-12-23T19:51:01-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: done
    commit: "ea652f83"
    summary: "Found, fixed and tested. Core ea652f83 (parseSse stops after finish_reason and cancels the open wire) and plugins 6536a828 (parseDeltaSse ends at delta.done or after a grace from [DONE]; every plain-chat provider passes the stop condition). Core pins refreshed (plugins a499a6a9, cli 7426940, web 8ea5e65)."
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

## Result

Done. Core `ea652f83` and plugins `6536a828`, found by A40/A45, finished by Gary.

- **Why it billed twice.** Both stream translators read until EOF. A plain chat
  reply ends at `finish_reason` and a delta reply at `delta.done`, but a
  provider that keeps the socket open after that left the reader waiting. The
  stream watchdog then fired `stream_idle` (300 s), classified it as transient,
  and core sent the same request again.
- **Plain chat (core).** `parseSse` has two new options: `stopAfter` (true at
  the chunk with `finish_reason`: `chatReplyComplete`) and `stopGraceMs`
  (`CHAT_REPLY_GRACE_MS` 250 ms). After `finish_reason` it reads at most that
  grace for a trailing usage chunk or `[DONE]`, then cancels the wire.
  `parseSse` also cancels the wire on a consumer stop (the `[DONE]` return).
  All 11 plain-chat call sites pass the stop condition.
- **Delta (plugins).** `parseDeltaSse` ends at `delta.done`, or after
  `DELTA_DONE_GRACE_MS` (250 ms) from `[DONE]`, then cancels the wire.
- **A stream cut before its end event still fails and is retried.** Tests:
  core `openai-chat.open-reply.test.ts` (3) and plugin
  `open-reply-connection.test.ts` (3), plus `delta-errors.test.ts` updated for
  the new rule that a fault after `delta.done` is not read. Core gate exit 0
  (6917 pass), plugins gate exit 0 (11478 pass).
- **No new raw timers**: the grace uses `AbortSignal.timeout`, which the core
  timer inventory (S43) allows.
- **Limits.** A provider that sends `finish_reason` and then a usage chunk more
  than 250 ms later loses the usage for that turn (tokens show 0). A fault
  after `delta.done` is no longer seen; the proxy has already committed the
  turn, so the client keeps it. Not tested with a real provider.
