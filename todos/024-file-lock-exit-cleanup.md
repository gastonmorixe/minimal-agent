---
project: "minimal-agent"
id: "024"
title: "The exit cleanup of file-lock.ts removes the lock of a peer"
type: finding
status: open
priority: P3
area: ["core", "ma-file-lock-plugin"]
found-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
source: "Review of W3 of todo 018 by sub-agent A22 of Raymond, by reading. Then reproduced by Amanda with two real processes. Not seen in real use."
created-at: "2026-12-25T15:57:56-0500"
created-by: { name: Amanda, sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T15:57:56-0500"
    session: Amanda
    sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4"
    change: created
    summary: "Added from the review of W3 (core 2bf4978c), with the result of a test."
  - at: "2026-12-25T16:17:11-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "The fix of the same fault in lockfile.ts is on main as core fc0c98dc (before: 2bf4978c). file-lock.ts is not changed."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Added the part 'Where it is'."
---

# 024: The exit cleanup of file-lock.ts removes the lock of a peer

The line numbers are for core `fc0c98dc`.

## Problem

`plugin-api/src/utils/file-lock.ts` is the lock for the Edit and Write tools and
for the manifest of the binary store. Its exit cleanup (`:436-445`) removes each
path in `heldLocks` and does not check the owner:

1. Session A holds the lock of a file for longer than the age limit. The default
   is 5 minutes (`DEFAULT_STALE_AFTER_MS`, `:76`, checked at `:284`).
2. Session B takes the lock by age. This is correct.
3. A exits, or gets SIGINT or SIGTERM. The cleanup removes the lock of B.
4. Session C can take the lock while B still writes. B and C can then change the
   same file, and one change can be lost.

It is the same fault as W3 of todo 018 in `src/infra/lockfile.ts`, which core
`fc0c98dc` corrects. That commit does not change `file-lock.ts`.

`release()` of a handle has no such fault. It compares the session, the process
id and the time first (`:352-376`).

`ma-file-lock-plugin/lib/file-lock.ts:436-445` is a copy with the same cleanup.
No product code takes a lock through this copy, so it has no effect at this time.

## Evidence

A test with two real processes and an age limit of 30 ms. The first process holds
the lock, a peer takes it by age, then the first process ends.

| End of the first process | Core | Copy in the plugin |
| --- | --- | --- |
| normal exit | lock of the peer removed | lock of the peer removed |
| SIGTERM | lock of the peer removed | lock of the peer removed |
| `release()`, then exit | lock of the peer stays | lock of the peer stays |

An edit normally holds the lock for much less than 5 minutes. Thus the fault is
rare. A computer that sleeps during an edit is a possible cause, not tested.

## Proposal

1. Keep the handles in `heldLocks`, not the paths, and call `handle.release()` in
   the cleanup. The set must hold each handle, because one process can have two
   handles for one path after a reclaim by age.
2. `_heldLocksSnapshot()` (`:505`) gives paths to tests. Keep its result.
3. Examine `cur === null` in `release()` (`:357`). It also removes a file that
   cannot be parsed. A peer makes its file first and writes the content after
   that (`:347-348`), so a peer file can be empty for a very short time.
4. For the plugin: use the core module, or remove `acquireLock` from the copy.
   Its signal listeners also have no fan-out tag, as in the old core code.

## Done when

- A test with two processes fails with the old cleanup and passes with the new
  one, for a normal exit and for SIGTERM.
- A normal exit still removes the locks of the process.
- The plugin has no copy with this fault.

## Not tested

- The full sequence with a third session and a lost edit.
- SIGINT.

## Where it is

- No branch, no worktree and no backup, because no work started.
- The model for the repair is on main: core
  `fc0c98dc2e95258826657742eee2407e34b7fc4c`.
