# 005: Complete reply on an open connection can be billed two times

- **Status:** open
- **Type:** finding
- **Priority:** P2
- **Area:** core, delta-proxy
- **Found by:** Gary (bdf965f5), 2026-12-23. Older than delta-proxy v0.2.0.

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
