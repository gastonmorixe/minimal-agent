---
project: "minimal-agent"
id: "004"
title: "Limit the retries of unknown provider errors"
type: finding
status: done
priority: P2
landed: { core: "2e6ae2c", plugins: "cc041140" }
area: ["core transport", "delta client"]
owner: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
found-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
source: "Found in the delta client review."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T17:56:58-0500"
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
  - at: "2026-12-23T17:49:38-0500"
    session: Gary
    sid: "267d9e2d-03c6-46e6-93dc-564a192482d6"
    change: started
    commit: "2e6ae2c"
    summary: "A39 implemented the limit in core (2e6ae2c) and the plugin (cc041140): an error with an unknown provider code after the provider ran stops after 3 retries. Known faults stay unlimited."
  - at: "2026-12-23T17:56:58-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: done
    commit: "2e6ae2c"
    summary: "Core 2e6ae2c and plugins cc041140 are on main, with pins refreshed. Landing in the umbrella."
---

# 004: Limit the retries of unknown provider errors

## Problem

Core retries each transient error with no limit. A provider error with an unknown code, for example `content_policy_violation` inside a 200 stream, gets the transient class. The client then sends the same request again without end, about one time each minute. Each try can cost money.

## Evidence

- `minimal-agent-core/src/llm/transport/retry.ts`: no attempt limit, on purpose.
- `minimal-agent-core/src/sdk/stop-policy.ts`
- `deltaFrameError` in `minimal-agent-core/plugin-api/src/llm/delta-proxy/errors.ts`

## Proposal

1. Keep the unlimited retry for known transient faults. Long autonomous work must heal itself.
2. Add a small limit, for example 3, only for an error that has an unknown code and came after the provider ran.
3. Then stop with a clear message that names the code.

## Decisions to make

- Which providers send unknown codes for real outages? A limit there stops an agent that must wait.

## Done when

- A test sends an unknown code in a stream again and again, and the client stops at the limit.
- A test with a known transient fault still retries with no limit.

## Result

Done. Core `2e6ae2c` and plugins `cc041140`, written by a sub-agent of Gary
(A39) with tests first, reviewed by Gary.

- The limit lives in core, which counts the attempts of a round. The delta
  client only marks the error: `deltaFrameError` in
  `minimal-agent-core/plugin-api/src/llm/delta-proxy/errors.ts` sets `unknownProviderCode`
  on an error frame whose code is neither a known core class nor a delta proxy
  transient code (`upstream_timeout`, `upstream_error`, `upstream_too_large`).
- `retry-policy.ts`: `MAX_UNKNOWN_PROVIDER_CODE_RETRIES = 3`. An error that
  carries `unknownProviderCode` is counted in `withRetry` (throws after the
  fourth failure) and in the agent loop (`unknownCodeRetries` in
  `stop-policy.ts` and `agent-core-runaway.ts`, reset on a target change and on
  a wait that woke). Then the loop stops `waiting` with the row 11 message:
  `Stopped after 3 retries: the provider error code "<code>" is not a known
  transient fault.` and an `error` event with `code` set.
- Everything without `unknownProviderCode` stays unlimited: timeouts, 5xx, 429,
  overload, connection drops and the proxy transient codes.
- Tests: unknown code stops after 3 retries (4 calls) with the message and the
  code; a known transient (`overloaded_error`) retries 50 times and completes;
  0..2 retries continue and 3 stop; the plugin marks an unknown code and not
  `overloaded_error` or `upstream_timeout`. Core gate: exit 0 (6904 pass).
  Plugins gate: exit 0 (11268 pass).
- Limits: a provider that names a real outage with an unlisted code (for
  example a vendor-specific 5xx code) now stops after 3 retries instead of
  waiting. `upstream_too_large` stays unlimited although it repeats.
