---
project: "minimal-agent"
id: "013"
title: "Touch the images of a session save with utimensat"
type: performance
status: in-progress
priority: P3
area: ["delta-proxy cache"]
owner: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
found-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
source: "Part B of todo 006. Measured on delta-proxy v0.2.0."
note: "Split from 006 when part A landed (delta-proxy 613ade8). Changes a storage safety check (S6) and needs a storage review."
created-at: "2026-12-23T18:17:00-0500"
created-by: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
updated-at: "2026-12-23T19:17:52-0500"
updated-by: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T18:17:00-0500"
    session: Sergio
    sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf"
    change: created
    summary: "Split part B out of 006 after part A landed. Not started."
  - at: "2026-12-23T19:17:52-0500"
    session: Sergio
    sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf"
    change: started
    summary: "Claimed 013: utimensat for the image touches of a session save (todo 006 part B)."
---

# 013: Touch the images of a session save with utimensat

## Problem

A session save touches each image of the session to renew its last use (S2:
last use is the file mtime). With 500 small images the touch work is about 13
ms of CPU, mainly `futimens` on a path, and much more wall time on a busy disk.
After todo 006 part A the text hashing no longer dominates, so the image
touches are most of what is left of a save.

Measured on this Mac with part A (delta-proxy `613ade8`, load 4 to 6): 500 images
p95 12.5 to 14.8 ms, before part A 13.5 to 14.7 ms. The target of 20 ms is met, so
this todo is only for margin and for slow disks.

## Cause

`Files::touch` (`src/files.rs`) opens the path and calls `set_modified`, which
resolves the full path on every call. A C test on the M1 Ultra went from 12.2 to
6.0 ms for 500 files with `lstat` and `utimensat` on the directory descriptor
(AT_FDCWD relative name, no path walk).

## Proposal

1. In `Files::touch`, open the tenant directory once per batch of touches and
   call `futimens` / `utimensat` on the relative name. Keep the full `lstat`
   check of owner, type, link count and mode for each file (S6): the speedup
   comes from no path walk, not from a weaker check.
2. Measure a batch of 500 touches on a quiet Mac, before and after, p50 and p95.
3. `store.rs` and `files.rs` had a new review (the same rule as 006).

## Done when

- 500 image touches are at least 2 times faster on a quiet Mac, in repeated runs.
- The S6 checks still run on every file: a symlink, a hard link, a wrong owner
  and a wrong mode are refused the same way as today.
- `store.rs` and `files.rs` have a review by another session.
