---
project: "minimal-agent"
id: "091"
title: "Build the merged compaction UX: one row, Esc levels, true results"
type: proposal
status: open
priority: P2
area: ["cli", "core"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Owner decisions DEC-1, DEC-3, DEC-7 and DEC-8 in research/2027-01-01-compaction-interrupt/. The demo is a mock, no product code exists."
created-at: "2027-01-01T20:37:01-0500"
created-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
updated-at: "2027-01-01T20:37:01-0500"
updated-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:37:01-0500"
    session: Edward
    sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20"
    change: created
    summary: "Added from the out of scope findings of the compaction research."
---

# 091: Build the merged compaction UX: one row, Esc levels, true results

## Problem

A user cannot see if a compaction waits, runs or blocks, what happens to a prompt, or how to stop only the compaction. The owner selected the design to build. `R/` is `research/2027-01-01-compaction-interrupt/`, local and not in git.

## Evidence (owner's words, `R/00-*-reports.md`)

- **DEC-8, the design:** "i liked the demo! not the card concept so the merged one is the way to go".
- **DEC-1, the key:** "ok yeah let's continue the Esc pattern and mechanism we already have in place".
- **DEC-3, the mark for a stop by the user:** "good question, i guess ✘ but may change my mind later".
- **DEC-7:** "the icon "✗" should always render bold" ([088](088-failed-mark-not-bold.md) has the places of today).

## Proposal

1. Reference: `R/design/D6-merged/README.md` and its `demo.ts`. Audit and core contract: `R/design/D1-ux-audit-and-contract.md`.
2. Build order: `R/design/D4-design-review.md` section 6. Step 1 is cli only, step 2 is the truth in core, step 3 is recovery and long waits. The recovery texts follow [090](090-overflow-recovery-policy.md).
3. Open for the owner: the final wording, the detail view (`/compact info`), and if the cli-only step ships first.

## Done when

- The real cli shows the states and results of the reference, and Esc stops only the compaction. Tests cover each state at 60, 80 and 120 columns.
- It closes [062](062-compacting-row-while-waiting.md), [063](063-queued-text-before-compaction.md), [064](064-esc-misses-late-compaction.md), [065](065-no-compaction-events.md), [068](068-esc-stops-turn-and-compaction.md), [070](070-repeated-compact-not-merged.md), [071](071-intercom-box-in-summary.md), [077](077-compact-result-text-not-true.md), [087](087-esc-moves-queue-to-editor.md). Check the "Done when" of each one. Step 1 also includes [073](073-slash-fragment-stays-in-input.md).
