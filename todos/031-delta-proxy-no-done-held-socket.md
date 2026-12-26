---
project: "minimal-agent"
id: "031"
title: "A provider that sends no [DONE] and holds its socket delays the end of a turn"
type: finding
status: open
priority: P3
area: ["delta-proxy"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Known limit of todo 014. Read in the code of delta-proxy 811b647. Not seen with a real provider."
created-at: "2026-12-25T19:36:27-0500"
created-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: created
    summary: "Added from the inventory of worktrees and pending work of 2026-12-25."
---

# 031: A provider that sends no [DONE] and holds its socket delays the end of a turn

The line numbers are for delta-proxy `811b647` (0.3.1).

## Problem

[014](014-delta-proxy-upstream-eof.md) ends a reply 100 ms after `[DONE]`. A
`finish_reason` with no `[DONE]` does not start this time limit
(`src/main.rs:1159`). If the provider then holds its socket, the proxy reads on and
does not send `delta.done`.

## Why it matters

The client waits up to 4 s for `delta.done` (`DELTA_DONE_GRACE_MS` in core). So the
turn and its tool calls end late, and the next turn sends the full history. The text
of the reply is correct.

## Present state

Main has the small repair for `[DONE]` only. A larger version, option C, also
covers this case: it waits 3 s after `finish_reason`, to keep a late usage. It was
built, but not selected on 2026-12-25, for two reasons:

- No real provider is known that does this.
- The three design reviews agree that a session which already missed a `delta.done`
  cannot recover with option C when there is no `[DONE]`.

## Measured and not measured

- By reading: the condition for the time limit in the code.
- Measured in 014, before its repair: with a held socket after `[DONE]`, the first
  turn ended 4.1 s after the text. A guess: the time is about the same here.
- Option C is based on 0.3.0. It was not tested on 0.3.1.

## Next step

Do nothing until a real provider shows this. To find one, look for turns that end
about 4 s after the last text and have no `[DONE]`. Then design the recovery of the
session first. Do not merge option C as it is.

## Done when

- A test with a provider that sends `finish_reason`, no `[DONE]`, and holds its
  socket gets `delta.done` before the 4 s limit of the client.
- A usage chunk that comes late, but in the limit, is kept.
- The next turn is a delta, also after a turn that missed its `delta.done`.
- A reply that is cut before `finish_reason` is still not saved.

## Where it is

- Branch `fix/todo-014-upstream-eof` in delta-proxy, on no remote. It has
  `2bd137673b4b344ad6b2b1b80f722ec83d5c8a8f` and
  `e1e7daba520f63606abc40a33024b1dc125b2234`. The branch is in the repository of the
  main checkout, so it stays when the worktree goes. Do not delete it.
- Worktree: `~/Projects/delta-proxy-todo-014`.
- Backup: `~/Projects/data-backup/delta-proxy-014-branches.bundle`.
- Related: [014](014-delta-proxy-upstream-eof.md),
  [005](005-reply-complete-connection-open.md). No idea file.
