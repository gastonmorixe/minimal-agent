# 004: Limit the retries of unknown provider errors

- **Status:** open
- **Type:** finding
- **Priority:** P2
- **Area:** core transport, delta client
- **Found by:** Amy (3f90afc5), in the delta client review, 2026-12-23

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
