---
project: "minimal-agent"
id: "006"
title: "Faster session saves in delta-proxy"
type: performance
status: open
priority: P3
area: ["delta-proxy cache"]
found-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
source: "Measured on delta-proxy v0.2.0."
note: "Deferred from delta-proxy v0.2.0."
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
    summary: "Added the measurements and the proposal, from a message by Gary."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
---

# 006: Faster session saves in delta-proxy

## Problem

The target for a session save is 20 ms at p95. Large sessions do not meet it. A slow save delays only the end of a turn, by 3 s at most.

| Session | Save time | Meets 20 ms |
| --- | --- | --- |
| 4 MB of text | 5.3 ms | yes |
| 20 MB of text | 17 to 46 ms | no |
| 500 small images | 20 to 156 ms | no |

## Cause

Measured on an M1 Ultra at load 7 to 11:

- At 20 MB, SHA-256 of the complete payload takes 9.9 of 16.6 ms.
- 500 image touches take 13 ms of CPU, mainly `futimens`, and much more wall time on a busy disk.

## Proposal

**Part A, written, not merged.** Keep the SHA-256 state for each message, so that a save hashes only new text. The trial is `61a6fb3` on the local branch `hybrid-cache-perf`. It was not merged because the gain was not stable. It changes the file format, so raise the format version. Each session on disk is then one clean miss.

**Part B, not written.** Touch the images with `lstat` and `utimensat`. A C test went from 12.2 to 6.0 ms for 500 files. This changes a storage safety check (S6), so it needs a storage review.

## Done when

- The p95 of both large cases is below 20 ms on a quiet Mac, in repeated runs.
- Memory use is measured.
- `store.rs` and `files.rs` had a new review.
