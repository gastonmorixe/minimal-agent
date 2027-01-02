---
project: "minimal-agent"
id: "061"
title: "A large text in the editor blocks the TUI, and a full queue froze a session"
type: finding
status: open
priority: P1
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-07 of research/2027-01-01-compaction-interrupt/. The freeze was seen one time in a live session. The editor cost is reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:26:47-0500"
updated-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-07)."
  - at: "2027-01-01T20:26:47-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: updated
    summary: "Added the quadratic cost of an editor paint (report K1). New title."
---

# 061: A large text in the editor blocks the TUI, and a full queue froze a session

Bug **CB-07** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: critical). `R/` is that folder, which is local and not in git. Line numbers: cli `72d85f9`.

## Problem

One paint of the editor is quadratic in the number of lines. To find the part that fits, it moves the top by one line and lays out all remaining lines again. So 1000 lines block the TUI for about 3 s, and 2000 lines (158 KB) for 11 s. Each path that puts a large text into the editor can cause it: "dequeue all" in the queue list, an abort that gives queued prompts back, and a large paste. A normal user can hit this.

At 12:32:55 EST on 2027-01-01 the live session stopped for good, with about 217 MB in its queue. It used 78 to 525 % CPU and 5.3 to 19.5 GB of memory, and the user had to kill it. This is a different problem from the overflow loop before it.

## Evidence

- **Layer:** cli submit queue and editor.
- **Status:** the freeze is Verified Live. The editor cost is Verified Offline, up to 2000 lines. That this cost caused the freeze is an inference. The key that started it is probably `k` (dequeue all). Who pressed it cannot be decided, because no key record exists.
- **Reports:** `R/reports/K1-freeze-key.md`, `R/reports/X1-crosscheck-todo-052.md` (section 2), `research/pid-8970-ddfcea85/REPORT.md`.
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/K1-paint-growth.ts 1000 13` (1000 messages of 2 lines, height limit 13). Output: `R/evidence/K1-paint-growth.out.txt`. With a height limit of 13 rows: 250 lines 200 ms, 500 lines 669 ms, 1000 lines 2826 ms, 2000 lines 11059 ms. With no limit, 2000 lines take 25 ms.
- **State on 2027-01-01:** the recheck did not test it (`R/reports/R1-recheck-new-main.md`). The editor file has no change since the tested commit, so the cost is still present, by code reading.
- **Code:** `minimal-agent-cli/src/editor-controller.ts:1431-1457` (the loop is at `:1440-1443`), the height limit at `minimal-agent-cli/src/startup/live-repl.ts:220`, "dequeue all" at `minimal-agent-cli/src/repl-live-area.ts:635-641`.

## Proposal

No design here: the research was a diagnosis.

## Done when

- The time of one paint does not grow with the square of the line count.
- "Dequeue all", an abort with a large queue and a large paste do not block the TUI.
- A test paints 2000 lines with a height limit of 13 rows inside a fixed count of laid out lines. `R/scripts/K1-paint-growth.ts` can become that test.

## Related

- [056](056-failed-message-queued-again.md) (CB-02, the source of the large items), [074](074-queue-file-full-rewrite.md) (CB-22), [087](087-esc-moves-queue-to-editor.md) (CB-35), [052](052-intercom-flood-stalls-session.md).
- No owner known on 2027-01-01.
