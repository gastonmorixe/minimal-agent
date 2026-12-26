---
project: "minimal-agent"
id: "027"
title: "The delta-proxy monitor can show an old restart_safe with no age"
type: finding
status: open
priority: P3
area: ["delta-proxy"]
found-by: { name: Mia, sid: "eab0cf4c-9dfd-4596-94f4-2b1002c76fce" }
source: "Review of delta-proxy f745126b. Older than that commit. Shown with a test, not seen in real use."
created-at: "2026-12-25T16:39:16-0500"
created-by: { name: Mia, sid: "eab0cf4c-9dfd-4596-94f4-2b1002c76fce" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T16:39:16-0500"
    session: Mia
    sid: "eab0cf4c-9dfd-4596-94f4-2b1002c76fce"
    change: created
    summary: "Added from the review of f745126b. Part 2 has the time limits of two cache tests, one from a note by Brenda."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Added the part 'Where it is'."
---

# 027: The delta-proxy monitor can show an old restart_safe with no age

The line numbers are for delta-proxy `811b647` (0.3.1).

## Problem

`Cache::report` (`src/cache.rs:1177`) does not wait for the state lock. If the lock
is busy, it returns the last snapshot. The report does not say that it is a
snapshot, or how old it is.

The proxy makes a snapshot only when a monitor asks for a report. So if the last
request was an hour ago, its `restart_safe=yes` can come again now. A person or a
script can then restart the proxy during a turn, or before a session is saved.

The `active_turns` value in the first line is from the snapshot too. `In flight` and
the `LIVE` rows are not: `src/monitor.rs` reads them for each request.

## Evidence

Mia made a snapshot of an idle cache, then saved a session on a disk that hangs,
and asked for a report while a test held the lock:

| Report | First line, without `unsaved_bytes` |
| --- | --- |
| Shown | `restart_safe=yes reason=none unsaved_sessions=0 active_turns=0` |
| Real state | `restart_safe=no reason=saving unsaved_sessions=1 active_turns=1` |

The next report, with a free lock, was correct. How frequently the lock is busy in
real use is not measured.

## Until this is repaired

Before a restart, read `delta-proxy monitor --once` three times with some seconds
between, and make sure that there are no `LIVE` rows.

## Proposal

1. Keep the time of each snapshot. When the lock is busy, show the age.
2. When the lock is busy, never show `yes`: show `restart_safe=no reason=busy`. Add
   the reason to the table in the README.

The report must still not wait for the lock (O4 in `docs/HYBRID-CACHE.md`).

## Part 2: time limits in two cache tests

These change only tests, so they do not need their own todo.

- `t3_resume_during_the_deletion_job` (`src/cache.rs:2263`): the deletion takes
  200 ms in the first case, and the test must see it in that time. By reading, a
  busy computer can miss it. `f745126b` repaired a different limit in this test.
- `s4_late_bad_read_keeps_the_newer_session` (`src/cache.rs:2477`): the turn waits
  3 s for a read of 3.6 s, so the margin is 0.6 s (note by Brenda). The test limit
  for `hung` is 4 s, only 0.4 s above the read. No failure is known: the test also
  passed when Brenda stopped the turn for 1.5 s after its wait.

The gate `closed` of the fake store, from `f745126b`, can possibly replace these
times.

## Done when

- A test holds the lock after a `yes` snapshot and changes the real state. The report
  does not say `yes`, and the test fails without the fix.
- The report shows the age of an old snapshot.
- The two tests in part 2 do not need a time window, or a comment in each test
  says why its margin is sufficient.

## Where it is

- No branch and no worktree, because no work started.
- Copy of the first text of this file:
  `~/Projects/data-backup/027-delta-proxy-old-restart-safe.md`.
