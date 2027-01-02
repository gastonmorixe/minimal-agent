---
project: "minimal-agent"
id: "074"
title: "The queue file is written in full at each change and loses the item source"
type: finding
status: open
priority: P3
area: ["core", "cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-22 of research/2027-01-01-compaction-interrupt/. Seen in a live session."
note: "Partly done: core e5f5fc3f keeps injectSource, ownTurn and schedule. Core 48eae6b3 keeps the sources recovery and inject."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:18:48-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-22)."
  - at: "2027-01-02T02:18:48-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on core 48eae6b3 and cli 44dfa71: the file keeps the sources recovery and inject. The full write stays."
---

# 074: The queue file is written in full at each change and loses the item source

Bug **CB-22** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: core `8d0333f9`.

## Problem

Three faults of the submit queue on disk and on the screen:

1. Each change writes the complete file again. In the live session that was about 219 MB every 5 s.
2. The file does not keep the `source` of an item. After a resume, a recovery item then looks like text that the user typed.
3. An item that holds an attachment shows its raw tags in the queue rows, for example `<ma::agent::intercom-inbox count="9600">`.

## Evidence

- **Layer:** persistence (queue store).
- **Status:** Verified Live. The effect of the lost `source` after a resume is Assumed.
- **Reports:** `R/reports/A9-queue-duplication.md` (section 1, F9, F12), `R/reports/A6-render-analysis.md` (anomaly 7), `R/reports/A7-process-health.md`.
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/R1-probe-new-code.ts` (the file fields and the rows on the code of today).
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): changed, smaller. Core `e5f5fc3f` keeps `injectSource`, `ownTurn` and `schedule`, but still drops `source`. The full write and the raw tags stay. New, Assumed: the recovery guard of cli `6e75aa5` does not see a restored item as a recovery.
- **State on 2027-01-02** (core `48eae6b3`, cli `44dfa71`, `R/reports/R5-recheck-after-052.md`): **smaller**, by `R/scripts/R5-intercom-flood.ts`. Part 2 is mostly fixed: `recovery` and `inject` stay after a load, `expand` is lost. Code reading: the guard sees a restored recovery item. Part 1 stays: one small item added to 2000 items wrote all 2148962 bytes. Part 3 stays for a text that holds a tag, but a recovery item no longer gets the marked attachment. The row preview now reads at most 4096 characters.
- **Code:** `minimal-agent-core/src/session/queue-store.ts:120-144`, `minimal-agent-core/src/session/queue-store.ts:268-279`, `minimal-agent-core/src/session/queue-store.ts:330-340`, `minimal-agent-cli/src/ui/chrome/queue-decoration.ts:115-130`.

## Proposal

No design here: the research was a diagnosis.

## Done when

- A restored item has the same source as before the exit, and the recovery guard sees it.
- A small change to a large queue does not write all of it again, or the queue cannot become that large.
- A queue row shows no raw tag.
- A test saves and loads one item of each source. `R/scripts/R1-probe-new-code.ts` can become that test.

## Related

- [056](056-failed-message-queued-again.md) (CB-02), [057](057-two-overflow-recoveries.md) (CB-03), [061](061-freeze-with-large-queue.md) (CB-07), [050](050-early-abort-known-limits.md) (a restored item counts as typed).
- Reported: Lars (`4adf31d5`) landed core `e5f5fc3f`. Brandon (`ddfcea85`) landed core `48eae6b3`, which saves the retry origin.
