---
project: "minimal-agent"
id: "093"
title: "A TUI session that was stopped looks gone, and only fg brings it back"
type: finding
status: open
priority: P3
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of research/2027-01-01-compaction-interrupt/. Seen one time in a live session."
created-at: "2027-01-01T20:37:01-0500"
created-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
updated-at: "2027-01-01T20:37:01-0500"
updated-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:37:01-0500"
    session: Edward
    sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20"
    change: created
    summary: "Added from the out of scope findings of the compaction research."
---

# 093: A TUI session that was stopped looks gone, and only fg brings it back

## Problem

After `kill -STOP` of a TUI session the shell takes the terminal and shows its prompt, so the session looks gone. `kill -CONT` started it again as a background job. Then it stopped a second time, and 4 more `kill -CONT` did not help. `fg` in the shell did.

## Evidence

- **Status:** Verified Live, one time, 2027-01-01 12:01:38 to 12:04:24 EST, with the fish shell. Source: `research/2027-01-01-compaction-interrupt/reports/A5-camila-records.md` (test timeline, and the notes on the pause test), local and not in git.
- **Second stop:** Assumed SIGTTIN or SIGTTOU, because a background job that reads the terminal or sets its mode is stopped. No record of the signal exists.
- **Code:** on SIGCONT the cli only sends the last plugin terminal states again (`minimal-agent-cli/src/ui/terminal/terminal-signals.ts:335-340`, `:514`). A text search of core, cli and plugins found no handler for SIGTSTP, SIGTTIN or SIGTTOU. Raw mode is set at the editor start (`minimal-agent-cli/src/editor-controller.ts:678`).

## Proposal

No design here. Open question: must the TUI handle SIGTSTP, SIGCONT, SIGTTIN and SIGTTOU, and put the terminal back in its mode with a full paint? Part of this is normal shell job control.

## Done when

- A test in a real pty stops a session, continues it with `fg`, and finds raw mode and a correct screen.
- The behavior after `kill -CONT` with no `fg` is decided and written down.
