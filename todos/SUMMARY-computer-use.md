---
project: "minimal-agent"
title: "Computer use: progress summary"
type: summary
status: living
created-at: "2026-12-23T17:19:16-0500"
created-by: { name: Debra, sid: "4233128d-0b03-4aee-a11a-5f522a671194" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log:
  - at: "2026-12-23T17:19:16-0500"
    session: Debra
    sid: "4233128d-0b03-4aee-a11a-5f522a671194"
    change: created
    summary: "Central summary of the super-fast computer-use work and the decision-model idea."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Compared the table with plugins main. Marked the research paths as not on the build Mac."
---

# Computer use: progress summary

One place for the super-fast computer-use work. The detail lives in
`research/2026-12-23-computer-use-gaps/`. **That folder is not on the build Mac**
(checked on 2026-12-25), and no backup was found. See
[020](020-computer-use-desktop-checks.md), "Where to continue".

## Where we are

Compared with plugins main on 2026-12-25, by commit title and message. The commits
`63b6e49e` and `6075e820` of the first version are not in the repositories on the build
Mac.

| wave | item | status | evidence |
|---|---|---|---|
| Wave 1 | P0-1 viewable screenshot | On main, `07c5007c`. The live check was on `63b6e49e` | `RESULTS.md`, `results/after-p0-3-all-2.json` |
| Wave 1 | P0-3 batch + wait | On main, `9815e779` and `cdeb3a2e`. The live check was on `6075e820` | `RESULTS.md`, `results/after-p0-3-all-2.json` |
| Wave 1 | P0-2 window targeting + flagsChanged | Window targeting is on main, `c9fce173`. flagsChanged was not compared | The old diff was in the worktree `computer-use-fast` |
| Wave 1 | compact text extraction | On main, `cc655b7c`. Its message says that no live test ran | `PLAN.md` |
| Wave 2 | Registry dedupe, ping skip, log off queue, keep-alive, pixel scroll | Not started on 2026-12-23, not compared since | `PLAN.md` |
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

Not on the build Mac, see the note at the top.

1. `research/2026-12-23-computer-use-gaps/PLAN.md`
2. `research/2026-12-23-computer-use-gaps/RESULTS.md`
3. `research/2026-12-23-computer-use-gaps/LATENCY-BENCHMARK.md`
4. `research/2026-12-23-computer-use-gaps/DECISION-MODELS-ASSESSMENT.md`
5. `research/2026-12-23-computer-use-gaps/DECISION-MODELS-SCOUT.md`
6. `research/2026-12-23-computer-use-gaps/DECISION-MODELS-EXPERIMENT.md`
7. `research/2026-12-23-computer-use-gaps/BACKGROUND-COMPUTER-USE.md`
8. `research/2026-12-23-computer-use-gaps/CONSOLIDATION-PROGRESS.md`
