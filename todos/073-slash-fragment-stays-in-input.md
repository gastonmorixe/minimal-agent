---
project: "minimal-agent"
id: "073"
title: "A slash command from the menu leaves its typed text in the input"
type: finding
status: open
priority: P3
area: ["ma-slash-menu-plugin", "cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "CB-21 of research/2027-01-01-compaction-interrupt/. Seen in a live session and reproduced offline."
created-at: "2027-01-01T20:20:05-0500"
created-by: { name: Edward, sid: "fe1db62b-e025-450e-af41-e947f57f63e2" }
updated-at: "2027-01-01T20:50:01-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:20:05-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: created
    summary: "Added from the bug list of the compaction research (CB-21)."
  - at: "2027-01-01T20:50:01-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: updated
    summary: "Added the live result of report L1: confirmed, Tab leaves no residue, and the residue joins the next prompt."
---

# 073: A slash command from the menu leaves its typed text in the input

Bug **CB-21** of `research/2027-01-01-compaction-interrupt/01-bug-list.md` (severity: medium). `R/` is that folder, which is local and not in git. Line numbers: cli `72d85f9`, plugins `4396af2a`.

## Problem

The user types `/comp` and presses Enter on the menu row `/compact`. The command runs, but `/comp` stays in the input. The next Enter sends `/comp` to the model as a prompt. In the live session the model answered "`/com` is not a command I recognize", and that text stayed in the context. It happens when idle too, and for each command that opens no overlay.

## Evidence

- **Layer:** the contract between the slash menu plugin and the cli host. The plugin stops the key and runs the command, and each side expects the other one to clear the input.
- **Status:** Verified Live, Verified Offline (7 of 12 cases leave text).
- **Reports:** `R/reports/A8-slash-input-residue.md`.
- **Reproduction:** `bun research/2027-01-01-compaction-interrupt/scripts/A8-residue-repro.ts`
- **State on 2027-01-01** (`R/reports/R1-recheck-new-main.md`): still present, by script. The output is identical.
- **Live on 2027-01-01** (`R/reports/L1-live-repro.md`, S1 to S3; core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`): **CONFIRMED LIVE**. `/comp` stayed in the input during and after the compaction (`R/live/L1-join.txt:36-47`, recording 02:30). The same occurs with the full name `/compact` and the menu open. With Tab to complete and then Enter, the input is empty (rows 89 to 100). Text typed after the residue joins it: `/compactLate prompt: ...` went to the model as a prompt (row 126).
- **Code:** `minimal-agent-plugins/ma-slash-menu-plugin/lib/overlay.ts:254-262`, `minimal-agent-plugins/ma-slash-menu-plugin/handlers/on_key.ts:153-158`, `minimal-agent-cli/src/repl-live-area.ts:832-838`.
- **Tests of today:** the plugin test expects the text to stay, and the cli test uses a fake menu that clears it. So no test covers the real pair.

## Proposal

No fix design here. The report lists two places for a fix and a risk for plugins that restore a draft (`R/reports/A8-slash-input-residue.md`, section 9).

## Done when

- After Enter on a command row the input is empty, when idle and when busy.
- A draft that a plugin restores on purpose stays.
- One test joins the real menu handlers to the real editor. `R/scripts/A8-residue-repro.ts` can become that test.

## Related

- [062](062-compacting-row-while-waiting.md) (CB-08). `R/design/D4-design-review.md` has this in build step 1.
- No owner known on 2027-01-01.
