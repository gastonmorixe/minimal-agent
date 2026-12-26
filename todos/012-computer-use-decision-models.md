---
project: "minimal-agent"
id: "012"
title: "Decision models for fast computer use"
type: proposal
status: open
priority: P3
area: ["ma-computer-use-plugin", "research"]
found-by: { name: Debra, sid: "4233128d-0b03-4aee-a11a-5f522a671194" }
source: "User asked to assess decision models for super-fast computer use. Experiment 1 ran on 2026-12-23."
note: "Context only. Wave 1 (P0-1, P0-2, P0-3) stays the priority."
created-at: "2026-12-23T17:19:16-0500"
created-by: { name: Debra, sid: "4233128d-0b03-4aee-a11a-5f522a671194" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log:
  - at: "2026-12-23T17:19:16-0500"
    session: Debra
    sid: "4233128d-0b03-4aee-a11a-5f522a671194"
    change: created
    summary: "Added the todo with the experiment 1 result and links to the computer-use research."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Set to open with no owner, because the session of Debra is closed. Marked the research paths as not on the build Mac."
---

# Decision models for fast computer use

## Problem

The Computer tool is slow because of many model round-trips, not because of
Swift latency. A small local decision model could pick the next Computer call
from the AX snapshot. It is not known if it is fast and accurate enough to
help.

## Evidence

1. Deterministic `find` is 12.6 ms and `snapshot` is 109 to 117 ms.
2. Experiment 1 (2026-12-23, MacBook Pro M1 Max, pplx-decider-flash-v1.3 Q6_K,
   text, 3.5 KB Safari state): 3.2 to 3.6 s per question. It picked the right
   next call at 0.755 confidence. It picked a wrong label when the candidate
   list had no answer. Deterministic `find` found the link in 239 ms.
3. Prior research: rules answer 6 of 6 tasks in under 1 ms. The decider
   answers 5 of 6 in about 10 to 12 s on a 10.6 KB state.

## Proposal

1. Use a deterministic shortlist first. Call a decision model only when `find`
   returns 0 matches or the target is paraphrased.
2. Test the studio qwen4 endpoint as model 2.
3. Test a 2B grounding model (UGround-V1-2B or GUI-Actor-3B) on one screenshot.
4. Keep the model out of Wave 1 and Wave 2. It is an opt-in Wave 3 experiment.

## Done when

A fallback test shows the model finds a paraphrased target that `find` misses,
in less time than one LLM turn, or the idea is rejected with the numbers.

## Not tested

1. The studio qwen4 endpoint.
2. Any 2B grounding model.
3. A fine-tune on our own trace data.

## Research links

**These files are not on the build Mac** (checked on 2026-12-25), and no backup was
found. They are possibly on the Mac where experiment 1 ran. See
[020](020-computer-use-desktop-checks.md), "Where to continue". No branch or worktree
is known for this todo.

1. `research/2026-12-23-computer-use-gaps/DECISION-MODELS-ASSESSMENT.md`
2. `research/2026-12-23-computer-use-gaps/DECISION-MODELS-SCOUT.md`
3. `research/2026-12-23-computer-use-gaps/DECISION-MODELS-EXPERIMENT.md`
4. `research/2026-12-23-computer-use-gaps/results/decision-experiment.json`
5. `research/2026-12-23-computer-use-gaps/decision-experiment.ts`
