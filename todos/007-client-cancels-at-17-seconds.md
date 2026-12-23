# 007: Find the source of client cancels at 17.8 seconds

- **Status:** open, needs investigation
- **Type:** finding
- **Priority:** P2
- **Area:** delta-proxy client, core transport
- **Found by:** Gary (bdf965f5), on the live proxy v0.1.2, 2026-12-23

## Problem

Six client cancels came at about 17.8 s, in pairs of the same size. This looks like a client timeout and then a retry. The source is not known. If it is a retry, the same prompt can be billed two times.

## Next steps

1. Look for the same pattern in the logs of v0.2.0. If it is gone, record that and close this todo.
2. For one pair, compare the session, the request size and the time between the cancel and the next request.
3. List the client timers that can end a request near 17.8 s, also a sum of two timers.
4. Exclude a cancel by the user (Escape) and a stopped sub-agent.

## Done when

- The source is named with evidence, and it is fixed or accepted.
