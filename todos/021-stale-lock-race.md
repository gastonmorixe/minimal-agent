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
updated-at: "2026-12-25T15:53:59-0500"
updated-by: { name: Amanda, sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T15:53:59-0500"
    session: Amanda
    sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4"
    change: created
    summary: "Added from finding W1 of the review of todo 018."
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

## Done when

- A test forces the race and fails with the old code.
- After the fix, a live lock of a different session is never removed.
- A guard file of a dead process does not stop a session for more than some
  seconds.

## Not tested

- The effect with a real provider.
