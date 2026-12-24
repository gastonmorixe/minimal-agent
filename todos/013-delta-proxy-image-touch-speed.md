---
project: "minimal-agent"
id: "013"
title: "Touch the images of a session save with utimensat"
type: performance
status: done
priority: P3
landed: { "delta-proxy": "25965cd" }
area: ["delta-proxy cache"]
owner: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
found-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
source: "Part B of todo 006. Measured on delta-proxy v0.2.0."
note: "Split from 006 when part A landed (delta-proxy 613ade8). Changes a storage safety check (S6) and needs a storage review."
created-at: "2026-12-23T18:17:00-0500"
created-by: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
updated-at: "2026-12-23T20:30:53-0500"
updated-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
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
  - at: "2026-12-23T20:30:53-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: done
    commit: "25965cd"
    summary: "Storage review by Gary: OK, no blocker (S6 checks kept, cached fd pins the tenant inode, Linux CI green). Sergio's session was gone, so Shirley asked Gary to land it: delta-proxy gitlink 613ade8 -> 25965cd in the umbrella. No delta-proxy release or restart."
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

## Result

Done in delta-proxy `25965cd` (files.rs only), written by Sergio (0b777e51),
storage review by Gary (bdf965f5): OK, no blocker. The umbrella records the
gitlink; no delta-proxy release or restart.

- `Files` keeps up to 16 open tenant directory descriptors. `touch` sets the
  time with `utimensat(fd, name, ..., AT_SYMLINK_NOFOLLOW)` by name, with no
  path walk. `tenant_fd` `lstat`s the tenant path on each touch and uses the
  cached descriptor only while it is still a real directory of this user with
  the same dev/ino; else it reopens with `O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`.
  `fstatat` checks regular file, one link, own uid; a wrong mode is repaired.
- Measured: 500 touches p50 13.08 ms -> 5.59 ms (2.34x). Tests: symlink in place
  of the file refused, second hard link refused, wrong modes repaired, tenant
  dir replaced -> Ok(false), symlink tenant after warming the cache ->
  Fault::Io. Linux CI ran cargo test --locked and passed.
- Known narrow windows (same class as before, not new): between `fstatat` and
  `utimensat` the name inside our own 0700 tenant dir could be swapped, and the
  rare wrong-mode repair uses `fs::set_permissions` on the path. A negative
  cache (S6 rule: delete nothing on a permission error): its expired data stays
  until it is readable.
