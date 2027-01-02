---
project: "minimal-agent"
id: "072"
title: "Intercom wake items are not merged, and the submit queue has no limit"
type: finding
status: open
priority: P3
area: ["ma-intercom-plugin", "cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-20 of research/2027-01-01-compaction-interrupt/. Seen in a live session."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:18:48-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-20)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: not reached with one beat of 10 messages."
  - at: "2027-01-02T02:18:48-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on cli 44dfa71 and plugins eb019e8c: mostly fixed, one wake waits. Open: its count can be old."
---

# 072: Intercom wake items are not merged, and the submit queue has no limit

Bug **CB-20** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: cli `72d85f9`, plugins `4396af2a`.

## Problem

Each 5 s beat with new mail puts one more wake item into the submit queue. A wake that still waits is not replaced, so a blocked session collects hundreds of them (310 in the live session). The first turn after the block gets all the mail, and each later wake can start a paid turn with nothing new in it. The wake text also says "the full message(s) are in the intercom-inbox attachment on this turn". When the wake enters a running turn, no such attachment exists.

## Evidence

- **Layer:** Intercom plugin and cli submit queue.
- **Status:** Verified Live.
- **Reports:** `R/reports/A9-queue-duplication.md` (F8), `R/reports/A1-laura-transcript.md` (anomalies 13 and 14).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/R1-probe-new-code.ts` (3 wakes give 3 items).
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script. Cli `6a97595` merges only scheduled prompts with the delivery `latest`.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S4 round 2; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **NOT REACHED** at this load. 10 messages in one beat gave one inbox entry and one turn, with no duplicate and no empty wake (`R/live/L1-join.txt:405-415`). The fault needs many beats in one block, so this does not clear it.
- **State on 2027-01-02** (cli `44dfa71`, plugins `eb019e8c`, `R/reports/R5-recheck-after-052.md`): **mostly fixed**, by `R/scripts/R5-intercom-flood.ts`. 24 beats with new mail keep 1 item in a blocked queue, and the text now says "attachment, if present". Not proved: "it names the present count". The plugin waits 5 to 60 s between wakes, so the text said 16 messages while 30 waited. Only Intercom sends a merge key.
- **Code:** `minimal-agent-plugins/ma-intercom-plugin/lib/beat.ts:148-163`, `minimal-agent-plugins/ma-intercom-plugin/lib/wake-policy.ts:30`, `minimal-agent-cli/src/repl-prompt-inject.ts:52-72`.

## Proposal

No design here: the research was a diagnosis.

## Done when

- At most one wake of one source waits in the queue, and it names the present count.
- A wake text does not promise an attachment that the turn does not have.
- A test sends 3 beats to a blocked session and finds 1 item. `R/scripts/R1-probe-new-code.ts` can become that test.

## Related

- [052](052-intercom-flood-stalls-session.md) (CB-17 and CB-19, the inbox limits), [061](061-freeze-with-large-queue.md) (CB-07), [074](074-queue-file-full-rewrite.md) (CB-22).
- Landed on 2027-01-02 by Brandon (`ddfcea85`) and Diego (`5fe46793`), cli `349bf83` and plugins `2cd320f3`: one pending wake for each source and key (`research/pid-8970-ddfcea85/FIXES.md`).
- Reported: Lars (`4adf31d5`) landed the merge for schedules.
