---
project: "minimal-agent"
id: "048"
title: "Decide if a reply that closes with no end message needs a retry limit"
type: proposal
status: rejected
priority: P2
area: ["core", "openai", "grok", "meta", "opencode"]
found-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
source: "Release work of 0.1.3: logs of one Raspberry Pi 5, an offline test with a retry marker, and the code."
note: "The user decided on 2026-12-28: no retry limit for now. Core AGENTS.md:259 stays as it is."
created-at: "2026-12-28T01:09:26-0300"
created-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
updated-at: "2026-12-28T02:31:22-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-28T01:09:26-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: created
    summary: "Added from the leftover work of release 0.1.3."
  - at: "2026-12-28T02:31:22-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: rejected
    summary: "The user decided to keep the present rule: no retry limit."
---

# 048: Decide if a reply that closes with no end message needs a retry limit

The line numbers are for core `29033741` and plugins `17793453`.

## Decision

The user decided on 2026-12-28: "i'd keep it for now". So there is no retry limit, and
nothing changes in the code. The evidence below stays for a later decision.

## Question

A provider of the OpenAI Responses type can close a reply with no end message. Core then
sends the same request again, with no limit on the number of tries. Must there be a
limit?

This is the rule, not a fault. Core `AGENTS.md:259`: "No round or retry cap exists; do
not add one." Only the user can approve an exception. For 0.1.3 the decision was: no
limit.

## Present state, by reading

- The error tag is `stream_closed_without_terminal`. It comes from
  `responses/response-stream.ts` in five plugins: openai (`:677`), grok (`:652`), meta
  (`:654`), opencode-zen (`:653`) and opencode-go (`:653`).
- `src/llm/transport/retry.ts:26-35` names this case and says: retry forever, only an
  abort stops it. `src/sdk/stop-policy.ts:52` says the same for the agent loop.
- The wait grows to a ceiling of 60 s. After reasoning it starts higher.
- An old limit of 1 retry was removed in core `defa30d6` (2026-07-12), because it stopped
  a long turn after about 33 s.
- One limit exists, for a different case: 3 retries for an unknown provider code
  ([004](004-limit-unknown-provider-error-retries.md)).

## Evidence

Measured in the logs of one computer (29 July to 27 December 2026, rows on 38 days):

- Grok closed a reply like this 3 times. It was one close each time, never two in
  sequence. OpenAI and all others: 0.
- None of the 3 has a recorded recovery. Two processes ended 0.6 s later, and one got a
  new message from the user.
- Other faults did recover after more than 3 retries: `stream_idle` after 4, 6 and 8, a
  rate limit after 4, an overload after 4.

Measured offline, with a test ceiling of 12 requests:

| Case | Now | With a limit of 3 retries |
| --- | --- | --- |
| Empty reply, or only reasoning, each time | 12 (ceiling) | 4 |
| An open tool call, each time | 12 (ceiling) | 4 |
| 1, 2 or 3 closes, then a good reply | not run | completes |

If each reply closes just after a complete tool call, the loop starts a new round each
time. It reached the ceiling with and without the marker, so this limit does not cover
that case.

Calculated wait before a stop, mean and maximum, without the time of the requests:

| Retries | Empty reply | After reasoning |
| --- | --- | --- |
| 3 | 0.8 s, 1.4 s | 8.5 s, 14 s |
| 10 | 81 s, 162 s | 186 s, 362 s |
| 20 | 382 s, 762 s | 491 s, 962 s |

## Options

1. **No limit (the present rule).** A long turn with no user survives an outage. A
   provider that always closes costs input tokens until the user stops it.
2. **A limit of 10 retries in sequence.** This is the suggestion if the user wants a
   limit. It is above the largest recovery of a similar fault (8). Cost before the stop:
   11 requests, about 1.9 million input tokens at the sizes in the logs, most of them
   from the cache. This is an analogy, not a proof.
3. **A limit of 3.** Not recommended: an outage of about 15 s can end a turn that nobody
   watches.

After a stop the run is `waiting`. By reading, it does not continue by itself.

## Not verified

- If the 3 closes came from the provider or from a stop by the user. A stop is probable.
- About 93 OpenAI bodies in the network logs stop early. If they are real closes or
  incomplete captures is unknown.
- The meta and opencode plugins with the marker, and a provider that is not of the
  Responses type.

## Done when

- The user made the decision, and it is in this file.
- No limit: set this todo to rejected, with the reason.
- A limit: core has its own constant and count for this error, a clear stop message, and
  a new sentence in `AGENTS.md`. A test stops at the limit, and a test with a good reply
  before the limit completes. The count starts again after a good reply.

## Where it is

- No branch with product code. The offline test changed no product file.
- The evidence file is `eof-limit-evidence.md` in the temporary release folder on the Pi.
  That folder is not permanent, so the important numbers are copied here.
- Related: [004](004-limit-unknown-provider-error-retries.md),
  [005](005-reply-complete-connection-open.md) (a complete reply on an open connection).
