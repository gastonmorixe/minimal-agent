---
project: "minimal-agent"
id: "071"
title: "Intercom boxes with the word interrupt draw over a compaction"
type: finding
status: open
priority: P3
area: ["cli", "ma-intercom-plugin"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-18 of research/2027-01-01-compaction-interrupt/. Boxes seen in a live session. The split of the summary is reproduced offline and live (report L1)."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:18:48-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-18)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: the split is confirmed and cosmetic. Linked 101 for the UTC times."
  - at: "2027-01-02T02:18:48-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on cli 44dfa71 and plugins eb019e8c: the split is still present, with one box for each beat."
---

# 071: Intercom boxes with the word interrupt draw over a compaction

Bug **CB-18** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: cli `72d85f9`, plugins `4396af2a`.

## Problem

When an Intercom message arrives during a compaction, its box goes to the scrollback at once. It can land in the middle of the summary text that streams there. For a message of the kind `interrupt` the title is "Intercom interrupt". The user reads this as an interrupted compaction, but nothing was aborted, and the message itself waits correctly in the queue.

## Evidence

- **Layer:** TUI render and Intercom plugin (the title word).
- **Status:** Verified Live (26 such boxes above a "Compacting context" row), Verified Offline (the split: 0 abort calls at the arrival), and the split is now Verified Live (L1, below).
- **Reports:** `R/reports/V3-cli-host-repro.md` (H5), `R/reports/A6-render-analysis.md` (section 4).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V3-h5-intercom-notice-during-compact.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S4 round 2; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **CONFIRMED LIVE, cosmetic**. 10 boxes, 2 of them "Intercom interrupt", came in 14 ms inside the summary stream (`R/live/L1-join.txt:379-388`, recording 14:26). The rest of the cut line is gone from the scrollback. The request was complete with status 200 and 0 aborts (row 401). The boxes show UTC on an EST screen: see [101](101-intercom-times-in-utc.md).
- **State on 2027-01-02** (cli `44dfa71`, plugins `eb019e8c`, `R/reports/R5-recheck-after-052.md`): the split is still present, same script, and the title is still "Intercom interrupt". Fewer boxes: 100 messages in one beat now make 1 box, not 100 (`R/evidence/R5-intercom-flood.out.txt`).
- **Code:** `minimal-agent-cli/src/repl-live-area.ts:812-821`, `minimal-agent-plugins/ma-intercom-plugin/lib/render.ts:584`.

## Proposal

No fix design here: the research was a diagnosis. The UX design keeps the summary out of the scrollback and shows one queue row for each source (`R/design/D4-design-review.md`, sections 5 and 6).

## Done when

- No notice splits the text of a summary.
- During a compaction, an arrival reads as "waits", not as an interruption of the compaction.
- A test sends an arrival between two parts of a summary and checks the order on the screen. `R/scripts/V3-h5-intercom-notice-during-compact.ts` can become that test.

## Related

- [062](062-compacting-row-while-waiting.md) (CB-08), [072](072-intercom-wakes-not-merged.md) (CB-20).
- [052](052-intercom-flood-stalls-session.md) holds CB-19 (one box for each message).
- Landed on 2027-01-02 by Brandon (`ddfcea85`) and Diego (`5fe46793`), plugins `2cd320f3`: one notice for each beat. It does not stop the split.
