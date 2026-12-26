---
project: "minimal-agent"
id: "021"
title: "Two sessions can take the same stale lock"
type: finding
status: open
priority: P3
area: ["core"]
found-by: { name: Hannah, sid: "f829f16b-1528-491a-a4e1-38daa71527b8" }
source: "Review of todo 018 (core 2295a546). Forced with an injected function. Not seen with real processes in 1200 rounds."
created-at: "2026-12-25T15:53:59-0500"
created-by: { name: Amanda, sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T15:53:59-0500"
    session: Amanda
    sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4"
    change: created
    summary: "Added from finding W1 of the review of todo 018."
  - at: "2026-12-25T15:57:56-0500"
    session: Amanda
    sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4"
    change: updated
    summary: "Added two related faults from the review of W3: a first handle removes the second lock of its process, and a lock file that is not readable stays."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Added the part 'Where it is'."
---

# 021: Two sessions can take the same stale lock

The line numbers are for core `850656fe`.

## Problem

`tryAcquire` (core `src/infra/lockfile.ts:259-281`) reads the lock file,
decides that the lock is stale, and then removes the file by its path
(`unlinkSync(path)`, line 277). These are separate steps:

1. Sessions A and B read the same stale lock.
2. A removes it and takes the lock.
3. B removes the file too. But the file is now the live lock of A.
4. B takes the lock. A and B both hold it.

For the refresh lock (`src/auth/credential-refresh-lock.ts`), two sessions can
then send the same refresh token. For the store lock (`src/auth/auth-store.ts`),
one session can lose the change of the other.

The race is older than todo 018. But before 018 no product code used this lock,
so it had no effect.

## Related faults in the same functions

Found in the review of W3 (core `2bf4978c`, the line numbers are for that commit).
Amanda reproduced both with small tests.

**(a) A first handle removes the second lock of the same process.** The lock file
has only the process id, and `HELD_LOCKS` (`:77`) has only the path. If a
process takes the same lock again after the age limit, the first handle and the
second handle look the same. `release()` of the first one then removes the lock
of the second one (`releaseHeld`, `:279`).

**(b) A lock file that is not readable stays.** `releaseHeld` (`:279-286`)
ignores the read error and keeps the file. A peer that cannot read the file sees
it as held (`:258-262`), also when its owner is dead and the age limit is over.
Each peer then waits its full time limit: 30 s for a refresh, 2 s for a store
write. After that it continues without the lock. In the test, a peer with a limit
of 500 ms waited 503 ms and got no lock. The test removed the read permission of
the file. A cause in real use is not known.

## Evidence

- The reviewer forced the race with an injected `isAlive` that changes the file
  between the read and the removal.
- With real processes: 0 double holders in 1200 rounds. Thus it is rare.
- It needs a stale lock: the owner died, or the lock is older than its limit.

## Proposal

1. Let only one session remove a stale lock at a time: make a guard file
   `<path>.reclaim` with the flag `wx`.
2. With the guard, look at the lock again. Remove it only if its inode is the
   one that was read.
3. Remove a guard file that is older than 5 s, because its owner can die too.

The reviewer has a sketch of this. It passed the forced race and the same 1200
rounds, but it is not reviewed code. Raymond has the file (`lockfile-fixed.ts` in
the backup of review 018). Examine if step 3 has the same race for the guard.

For (a): write a unique token for each acquire after the process id, for example
`<pid> <token>`, and keep the token in the handle. Remove the file only if the
token is the same. Older code reads the process id with `parseInt`, so it can
still read this format.

For (b): only `ENOENT` means that the lock is gone. For a different read error,
use the age from `statSync`, which needs no read permission on the file.

## Done when

- A test forces the race and fails with the old code.
- After the fix, a live lock of a different session is never removed.
- A guard file of a dead process does not stop a session for more than some
  seconds.
- A first handle does not remove a later lock of the same process.
- A lock file that is not readable and older than the age limit is reclaimed.

## Not tested

- The effect with a real provider.

## Where it is

- No branch and no worktree, because no work started.
- Sketch of the reviewer: `~/Projects/data-backup/review-018/lockfile-fixed.ts`.
- The core commits `850656fe` and `2bf4978c` in this file are old copies. On main they
  are `99d4cffa` and `fc0c98dc`.
