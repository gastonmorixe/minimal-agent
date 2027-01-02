---
project: "minimal-agent"
id: "053"
title: "Control characters in Bash output can change the terminal display"
type: security
status: open
priority: P1
area: ["cli"]
found-by: { name: Steven, sid: "734cb9a5-de52-430f-ad39-1ce405f306df" }
source: "Edit review, KNOWN-ISSUES.md, X1. Deferred from the Edit work. Not reproduced here."
created-at: "2027-01-01T16:24:27-0500"
created-by: { name: Steven, sid: "734cb9a5-de52-430f-ad39-1ce405f306df" }
updated-at: "2027-01-01T16:24:27-0500"
updated-by: { name: Steven, sid: "734cb9a5-de52-430f-ad39-1ce405f306df" }
log:
  - at: "2027-01-01T16:24:27-0500"
    session: Steven
    sid: "734cb9a5-de52-430f-ad39-1ce405f306df"
    change: created
    summary: "Recorded the Bash output issue from the Edit review. Todo 052 covers Intercom."
---

# 053: Control characters in Bash output can change the terminal display

## Problem

The terminal can interpret untrusted Bash output from `stdout` or `stderr` as commands.
For example, displaying a file with `cat` can clear the screen, change the terminal title
or replace a warning with false text.

## Evidence

The Edit review records this risk in `minimal-agent-cli/research/edit-improvement/review/KNOWN-ISSUES.md`,
entry `X1`. The preview fixes for `Read`, `Grep`, `Write` and `Edit` did not cover Bash output.
This todo covers only Bash output in terminal displays, not tool headers or other tools.

## Proposal

Show control characters as visible text when the CLI prepares Bash output for display.
Do this before the UI adds its own formatting. Keep ordinary line breaks readable.

## Not verified

No live terminal test or separate test of either stream ran for this report.

## Done when

1. Tests capture both output streams in memory during a run and when displaying completed or saved results.
2. Control sequences, including ones split across chunks, carriage returns and backspaces, appear as visible text.
3. Bash output cannot move the cursor, erase text or set the title. Trusted UI colors and layout still work.
4. The raw Bash result, the data sent to the model and the saved session data stay unchanged.
