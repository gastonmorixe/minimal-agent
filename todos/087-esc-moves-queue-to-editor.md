---
project: "minimal-agent"
id: "087"
title: "Esc on a compaction in a turn also moves the typed queue into the editor"
type: finding
status: open
priority: P3
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-35 of research/2027-01-01-compaction-interrupt/. Reproduced offline. A live session gave a different result (report L1)."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-02T02:18:48-0500"
updated-by: { name: Edward, sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-35)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1, which disagrees with the offline one: the queued prompt went into the history. Done when covers it."
  - at: "2027-01-02T02:18:48-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on cli 44dfa71: still present, same 4 results."
---

# 087: Esc on a compaction in a turn also moves the typed queue into the editor

Bug **CB-35** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: cli `72d85f9`.

## Problem

The user queues prompts, and then presses Esc to stop a compaction that waits or runs in a turn. The turn stops too, and all typed prompts go from the queue into the editor as a numbered list. Nothing is sent until someone presses Enter, and Enter sends the list as ONE message. No text is lost. But a session that nobody watches stops there. For a stop of the turn this is the designed behavior. For a stop of only the compaction it is not what the user asked for.

## Evidence

- **Layer:** cli compact gate, then the turn abort of the cli.
- **Status:** Verified Offline. The live result is different (L1, below): Verified Live, one time. With an idle `/compact`, Esc is correct: the queued prompt goes out 9 ms later in its own turn.
- **Reports:** `R/reports/V4-esc-lost-prompt.md` (cases 1 and 4).
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/V4-run.ts 10000`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script (RETURNED, SENT, RETURNED, RETURNED).
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S5; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **CHANGED**. The queued prompt did NOT go to the editor. It became a user entry in the history 4 ms after the aborted tool result, and no request answered it (`R/live/L1-join.txt:157-165`, recording 07:17). The editor held only the aborted prompt. The next prompt went out merged with it, as ONE message (row 177, NET #018).
- **The two results disagree, and no rule is decided here.** Offline (`R/reports/V4-esc-lost-prompt.md`, case 4), Esc came during a model request with a fake terminal and a fake model: the prompt went to the editor. Live, Esc came during a running tool (`sleep 75`). L1 does not give the cause. By code reading only, core takes the queued text after the tool results (`minimal-agent-core/src/sdk/agent-core-helpers.ts:383`), before the next abort check (`minimal-agent-core/src/sdk/agent-core.ts:902`).
- **State on 2027-01-02** (cli `44dfa71`, `R/reports/R5-recheck-after-052.md`): still present, same script (RETURNED, SENT, RETURNED, RETURNED).
- **Code:** `minimal-agent-cli/src/repl-turn-record.ts:196-206`, `minimal-agent-cli/src/repl-compact-gate.ts:66-72`.

## Proposal

No fix design here: the research was a diagnosis. Owner decision DEC-1 (`R/00-*-reports.md`): Esc stops only the compaction. Then the turn and the queue stay, and this bug goes away with 068. See `R/design/D6-merged/README.md` (section 4).

## Done when

- After Esc on a compaction, the queue is the same as before, and its prompts go out in order with no Enter.
- After a stop of the turn, the screen says that the prompts are in the editor and that Enter sends them as one message.
- After Esc, no queued prompt stays in the history with no answer, and none is merged with the next prompt without a sign on the screen. This is true for Esc during a model request and during a tool.
- A test queues a prompt, stops the compaction and sees the prompt go out. `R/scripts/V4-esc-queued-prompt.ts` can become that test.

## Related

- [068](068-esc-stops-turn-and-compaction.md) (CB-14), [064](064-esc-misses-late-compaction.md) (CB-10), [061](061-freeze-with-large-queue.md) (CB-07), [044](044-abort-restores-changed-text.md).
- No owner known on 2027-01-01.
