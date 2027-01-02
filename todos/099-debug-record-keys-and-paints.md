---
project: "minimal-agent"
id: "099"
title: "A debug record of overlay keys and slow paints for live TUI tests"
type: proposal
status: open
priority: P3
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of research/2027-01-01-compaction-interrupt/ (report K1): the key at a freeze cannot be proved."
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

# 099: A debug record of overlay keys and slow paints for live TUI tests

## Problem

When a live session freezes, nobody can prove which key or paint started it. The product keeps no record of keys or paint times. The recorder of the first test saved only the last 16000 bytes of the scrollback, and no live footer or overlay. So the key at the freeze of [061](061-freeze-with-large-queue.md) is only "probable".

## Evidence

- **Status:** Verified for that one test. Source: `research/2027-01-01-compaction-interrupt/reports/K1-freeze-key.md` ("Verdict" and "What to record next time"), local and not in git.
- **Recording:** the full cast has 0 lines with `queued`, `dequeue all` or `Sending request` (same report).
- **Places:** the overlay keys are in `minimal-agent-cli/src/repl-live-area.ts:588`, and the slow layout is in `minimal-agent-cli/src/editor-controller.ts:1431-1457`.
- [061](061-freeze-with-large-queue.md) says that no key record exists, but its "Done when" does not ask for one.

## Proposal

What K1 lists: with a debug option, log the name of each overlay key and the queue length before the action, and the start, line count and time of `setBuffer` and of each paint above 100 ms. For a test today: `script -r` records keys with times, and also typed secrets.

## Done when

- With the option on, the log of a test shows the last overlay key and the last slow paint before a block, also when the block never ends.
- The record has no typed text, and it is off by default.
