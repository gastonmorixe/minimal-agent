---
project: "minimal-agent"
id: "017"
title: "A core SSE grace test fails on a slow CI runner"
type: finding
status: done
priority: P3
area: ["core tests"]
found-by: { name: Shirley, sid: "c45d3426-7132-4149-bff9-51bea2746097" }
source: "Umbrella CI run 51677574790 (PR 8), attempt 1 failed and attempt 2 passed on the same commit. Not reproduced locally: 5 of 5 local runs pass."
landed: { core: "592cbf5d" }
created-at: "2026-12-24T18:19:17-0500"
created-by: { name: Shirley, sid: "c45d3426-7132-4149-bff9-51bea2746097" }
updated-at: "2026-12-25T15:41:51-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-24T18:19:17-0500"
    session: Shirley
    sid: "c45d3426-7132-4149-bff9-51bea2746097"
    change: created
    summary: "Added after one failure of the test on the macos-latest runner (Bun 1.5.0, Node 26). Not a condition for PR 8."
  - at: "2026-12-25T15:41:51-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: done
    summary: "Each wait and the sum of the waits have a margin of 500 ms or more. No product code changed."
---

# 017: A core SSE grace test fails on a slow CI runner

## Problem

The core test `parseSse after a complete reply (todo 005 review B) > starts the
grace again for more content, up to one total limit`
(`plugin-api/src/utils/sse-parser.test.ts:668`) failed one time on the CI
runner. It expected 4 chunks and got 2. The test uses real sleeps: a finish
chunk, then 300 ms, text, 200 ms, text, 20 ms, usage, with `continueLimitMs: 600`.
The 300 + 200 + 20 ms of sleeps fit in the 600 ms limit only with less than
about 80 ms of delay from the runner.

## Evidence

| Where | Bun | Result | Time of the test |
| --- | --- | --- | --- |
| CI run 51677574790, attempt 1 | 1.5.0 | fail, 2 of 4 chunks | 602.85 ms |
| CI run 51677574790, attempt 2 | 1.5.0 | pass | 1167.79 ms |
| 5 earlier umbrella CI runs | 1.4.4 | pass | 1163 to 1197 ms |
| macstudio, 5 runs | 1.5.0 | pass | 1168 ms each |

The failed run stopped at the 600 ms total limit, so the runner delayed the
sleeps by more than the margin.

## Proposal

Give the test a larger margin: keep the steps and set `continueLimitMs` to
about 1500 ms, or keep the limit and make the steps shorter. Do not change the
limit of the product code for this.

## Done when

- The test keeps its intent (the grace starts again for more content, and one
  total limit stops an endless stream).
- The margin between the sum of the sleeps and the limit is at least 500 ms.
