---
project: "minimal-agent"
id: "008"
title: "Keep thinking blocks, as an opt-in mode that heals itself"
type: proposal
status: in-progress
priority: P2
area: ["core", "ma-llm-anthropic-plugin"]
owner: { name: James, sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12" }
spec-author: { name: Veronica, sid: "8232d9ac-6415-47f5-be44-e09a3d1149f8" }
source: "Author of the spec."
note: "Phase 2 of the thinking and cache work."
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
    summary: "Added the spec by Veronica. Status: in progress, James."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
---

# 008: Keep thinking blocks, as an opt-in mode that heals itself

## Background

Phase 1 (the cache anchor marker) landed in umbrella `c94a2eb`. Veronica reports that the cost of the 17-request test went from $7.27 to $2.77.

## Proposal

1. Permit keep only for an explicit list of Claude 5.x models. Never for 4.x.
2. Save the mode and each fallback in the session. Restore them on resume, fork and sub-agent start.
3. When a session that was saved in strip mode resumes in keep mode, remove the old thinking one time. After that, only append.
4. Send no thinking blocks in a compaction request.
5. When the API rejects the thinking history, use a ladder of fallbacks: `drop_block`, then strip with the anchor, then remove all old thinking, then compact, then pause with the checkpoint kept. Each step happens one time per session and writes one log line.
6. After a compaction, try keep again one time. Wait longer after each failure.

A removed block must never come back, and no block between two kept blocks can be absent.

## Done when

- Each step of the ladder has a fault test with a real error body. The loop continues, and the next request is legal.
- Tests cover resume, fork, a session from strip mode, and the compaction request.

The full spec is in the local research folder `research/20261223T195500Z-8232d9ac-thinking-cache/` (`SPEC.md` and `FINDINGS.md`). That folder is not in git.
