---
project: "minimal-agent"
id: "009"
title: "Sort cache misses by cause and report them quietly"
type: proposal
status: open
priority: P3
area: ["core"]
spec-author: { name: Veronica, sid: "8232d9ac-6415-47f5-be44-e09a3d1149f8" }
source: "Author of the spec."
note: "Phase 3 of the thinking and cache work. Not started."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T17:05:47-0500"
updated-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T16:00:20-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: created
    commit: "cebf73a"
    summary: "Added the spec by Veronica."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
---

# 009: Sort cache misses by cause and report them quietly

## Problem

Each cache miss gives a warning in its turn. The user cannot see which misses are our fault, and the warnings hide the important ones.

## Proposal

| Cause | Action |
| --- | --- |
| Ours, and we can fix it (old history changed, a marker was not sent) | Change the strategy after repeated evidence, for example 3 misses with the same cause. Save it. One log line. |
| Ours, but expected (model switch, compaction, new tools or system prompt) | Accept. Info line only. |
| Not ours (expired, evicted, server fault) | Accept. Record it quietly. |
| Unknown | Accept. Keep the full diagnostics. One summary notice. |

- Replace the warning of each turn with one summary, for example "Cache: 18 misses in the last hour, about $40, cause thinking_older_entry".
- Show a loud notice only when the cause is ours and the cost is real.
- Keep the server reason, the changed index, the missed tokens and the cost.
- A miss is a cost, never an error. Never send a request again because of a miss.

## Done when

- A test for each row of the table gives the correct action.
- A long session with many misses shows one summary, not one warning for each turn.
