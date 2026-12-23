---
project: "minimal-agent"
id: "007"
title: "Find the source of client cancels at 17.8 seconds"
type: finding
status: done
priority: P2
area: ["delta-proxy client", "core transport"]
owner: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
found-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
source: "Seen on the live proxy v0.1.2."
note: "Root cause: the wrap-up final turn retried a hard attempt timeout. Fixed in core 06d69160."
landed: { core: "06d69160" }
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T18:00:01-0500"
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
  - at: "2026-12-23T17:52:47-0500"
    session: Gary
    sid: "7a4016c3-5acb-4b12-981d-dc0155bc25b3"
    change: done
    summary: "Named the source and fixed it in core 06d69160: the wrap-up final turn no longer retries a watchdog cut of an attempt that was in flight. Added the findings, the fix and the test results."
  - at: "2026-12-23T18:00:01-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: done
    commit: "06d69160"
    summary: "Core 06d69160 is on main (rebased onto 2e6ae2c3 after 004), pins refreshed in plugins d0a5dfbe, cli 6e01f94 and web e2ea520, reviewed by Sergio. Landing in the umbrella."
---

# 007: Find the source of client cancels at 17.8 seconds

## Problem

Six client cancels came at about 17.8 s, in pairs of the same size. This looks like a client timeout and then a retry. The source is not known. If it is a retry, the same prompt can be billed two times.

## Findings

The source is the core **wrap-up turn** (A41, verified by the lead).

- `minimal-agent-core/src/sdk/wrap-up.ts` sets `WRAP_UP_ATTEMPT_TIMEOUT_MS = 18_000` and
  `WRAP_UP_MAX_ATTEMPTS = 2` (one send and one retry). The wrap-up is the final
  short turn after a host wrap-up abort (a SIGTERM in a headless worker), see
  commit `493dd124`.
- The watchdog cuts the attempt at 18 s and throws `attempt_too_long`. The
  watchdog starts with the attempt, after the request body is in the network
  client, so the full prompt already went to the provider.
- `attempt_too_long` is a transient tag (`TRANSIENT_TAGS` in
  `src/llm/transport/retry-policy.ts`). `wrapUpRetryWaitMs` returned a wait of
  0 ms, so the final turn sent the same prompt again at once, with the same
  bytes.
- Evidence in `~/ma.log`: `api.stream-stalled error-type="attempt_too_long"
  elapsed-ms="18027..18061" budget-ms="18000"`.
- Evidence in the proxy monitor: pairs of CANCEL rows at about 17.6 to 17.9 s
  with the same sizes. v0.1.2 had six cancels. v0.2.2 had the pair 170/171:
  CANCEL 17837 and 17858 ms, INPUT 83475, FULL 83301. The two INPUT rows have
  the same bytes and are about 18.04 s apart.
- The same prompt sent two times can be billed two times, because the provider
  can still finish the first request after the client stopped it.

## Fix

Core `06d69160` (branch `todo-007`): `wrapUpRetryWaitMs` returns `undefined`
for the watchdog cut tags `attempt_too_long` and `stream_idle`
(`IN_FLIGHT_CUT_TAGS` in `src/sdk/wrap-up.ts`). A watchdog cut of an attempt
that was in flight does not prove that the provider got no request, so the
final turn does not send that prompt again.

Not changed:

- A transient failure before any request byte went out (for example
  `network_error`, a connect failure) still retries, inside the 40 s deadline.
- A short `Retry-After` still retries, as before.
- `stream_truncated` has no error class, so it never retried.
- The 18 s attempt limit, the 10 s header and idle limits, the 40 s deadline
  and `WRAP_UP_MAX_ATTEMPTS = 2` stay as they are.
- The fix is in the wrap-up turn only. The main loop is not changed.

## Tests

`minimal-agent-core/src/sdk/wrap-up.test.ts`:

- A hard attempt timeout after the request went out is not retried: one final
  request (`sent.length === 2`). Failed before the fix.
- A mid-stream idle cut of the final request is not retried. Failed before the
  fix.
- A safe pre-send failure (`network_error`) still retries: one retry.
- The pure `wrapUpRetryWaitMs` cases for the three tags.

Results: `bun test src/sdk/wrap-up.test.ts` was 28 pass, 2 fail before the fix,
and 30 pass, 0 fail after it. Core gate `bun run check` exit 0: 6899 pass,
6 skip, 0 fail, 61222 expect() calls, 6905 tests in 584 files.

## Limits

- This stops our second send. It does not stop the provider from billing the
  first request that our watchdog cut at 18 s. The headless worker exits with
  143 after `WRAP_UP_GRACE_MS = 45_000` (cli), and the final turn ends at the
  earlier of 40 s and the host `deadlineAt`.
- Per the task, the fix is not verified against a live provider.

## Done when

- The source is named with evidence, and it is fixed or accepted. Done: fixed
  in core `06d69160`.
