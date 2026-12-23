---
project: "minimal-agent"
title: "Computer use: progress summary"
type: summary
status: living
created-at: "2026-12-23T17:19:16-0500"
created-by: { name: Debra, sid: "4233128d-0b03-4aee-a11a-5f522a671194" }
updated-at: "2026-12-23T17:19:16-0500"
updated-by: { name: Debra, sid: "4233128d-0b03-4aee-a11a-5f522a671194" }
log:
  - at: "2026-12-23T17:19:16-0500"
    session: Debra
    sid: "4233128d-0b03-4aee-a11a-5f522a671194"
    change: created
    summary: "Central summary of the super-fast computer-use work and the decision-model idea."
---

# Computer use: progress summary

One place for the super-fast computer-use work. The detail lives in
`research/2026-12-23-computer-use-gaps/`.

## Where we are

| wave | item | status | evidence |
|---|---|---|---|
| Wave 1 | P0-1 viewable screenshot | Verified Live, commit `63b6e49e` | `RESULTS.md`, `results/after-p0-3-all-2.json` |
| Wave 1 | P0-3 batch + wait | Verified Live, commit `6075e820` | `RESULTS.md`, `results/after-p0-3-all-2.json` |
| Wave 1 | P0-2 window targeting + flagsChanged | In progress, uncommitted Swift diff | worktree `computer-use-fast` |
| Wave 1 | compact text extraction | Not started | `PLAN.md` |
| Wave 2 | Registry dedupe, ping skip, log off queue, keep-alive, pixel scroll | Not started | `PLAN.md` |
| Wave 3 | background use, fake cursor | Research only | `BACKGROUND-COMPUTER-USE.md` |
| Experiment | decision models | Experiment 1 done, todo 012 | `DECISION-MODELS-EXPERIMENT.md` |

## Before and after (handler level, worktree build)

| scenario | before calls | after calls | after ms |
|---|---:|---:|---:|
| navigate | 7 | 1 | 580 |
| read | 1 | 1 | 108 |
| click | 3 | 1 | 319 |
| see | 2 | 1 | 392 |
| native | 2 | 1 | 70 |

## Decision models: the idea

1. A small local model picks the next Computer call from the AX snapshot.
2. Experiment 1: pplx-decider-flash-v1.3 Q6_K is 3.2 to 3.6 s per question on
   a 3.5 KB state. Deterministic `find` is 239 ms. The model is a fallback for
   a shortlist, not a replacement.
3. Next: studio qwen4 endpoint, a paraphrased-target test, and a 2B grounding
   model. Todo: [012](012-computer-use-decision-models.md).

## Files

1. `research/2026-12-23-computer-use-gaps/PLAN.md`
2. `research/2026-12-23-computer-use-gaps/RESULTS.md`
3. `research/2026-12-23-computer-use-gaps/LATENCY-BENCHMARK.md`
4. `research/2026-12-23-computer-use-gaps/DECISION-MODELS-ASSESSMENT.md`
5. `research/2026-12-23-computer-use-gaps/DECISION-MODELS-SCOUT.md`
6. `research/2026-12-23-computer-use-gaps/DECISION-MODELS-EXPERIMENT.md`
7. `research/2026-12-23-computer-use-gaps/BACKGROUND-COMPUTER-USE.md`
8. `research/2026-12-23-computer-use-gaps/CONSOLIDATION-PROGRESS.md`
