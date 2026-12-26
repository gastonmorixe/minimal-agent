---
project: "minimal-agent"
id: "023"
title: "A killed store write leaves a temporary file with credentials"
type: finding
status: open
priority: P3
area: ["core"]
found-by: { name: Hannah, sid: "f829f16b-1528-491a-a4e1-38daa71527b8" }
source: "Review of todo 018 (core 2295a546), with SIGKILL of two writers. Older than todo 018."
created-at: "2026-12-25T15:53:59-0500"
created-by: { name: Amanda, sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T15:53:59-0500"
    session: Amanda
    sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4"
    change: created
    summary: "Added from finding W4 of the review of todo 018."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Added the part 'Where it is'."
---

# 023: A killed store write leaves a temporary file with credentials

The line numbers are for core `850656fe`.

## Problem

`AuthStore.save` (core `src/auth/auth-store.ts:598-601`) writes the full store to
`auth.jsonc.tmp.<pid>.<time>.<random>` and then renames it. If the process gets
a SIGKILL between the two steps, the temporary file stays. Nothing removes it
later.

The file has all stored credentials. Its mode is 0600, so other users cannot
read it. But a logout does not remove it, and a user does not know that it is
there.

## Evidence

- The reviewer killed two writers with SIGKILL in 40 rounds. Temporary files
  stayed. The store itself had no damage: 0 corrupt files, 0 lost entries, mode
  0600.
- The fault is older than todo 018.

## Proposal

1. In a write, under the store lock, remove old files with the name
   `<auth file>.tmp.<pid>.*` in the same directory.
2. Remove a file only if its process is dead or the file is older than some
   minutes. An older build takes no lock, so a new file can belong to a write
   that is not complete.
3. Do the same in `clear` and `remove`, because a logout must not leave
   credentials.
4. An error in this cleanup must not stop the write.

`tryAcquire` (`src/infra/lockfile.ts:209-215`) can leave a temporary file in the
same way. That file has only a process id. Examine if the same cleanup can
remove it.

## Done when

- A test leaves a temporary file of a dead process, then writes: the file is
  gone and the store is correct.
- A new temporary file of a live process stays.
- After a logout, no old temporary file has credentials.
- No test uses a real credential.

## Where it is

- No branch, no worktree and no backup, because no work started.
- The core commit `850656fe` in this file is an old copy. On main it is `99d4cffa`.
