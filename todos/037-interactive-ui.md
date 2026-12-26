---
project: "minimal-agent"
id: "037"
title: "A tool to ask the user during a turn, and secrets as handles"
type: proposal
status: open
priority: P3
area: ["core", "cli", "plugins", "web"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Design by Christina (session 1cc6667f), December 2026. No product code."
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

# 037: A tool to ask the user during a turn, and secrets as handles

## Problem

The model has no tool to ask the user during a turn. It must end the turn and ask in
text. Core has only a narrow question before a turn (`AskUserPort`), and the model
cannot start it.

There is also no safe way to get a secret. A sudo password or an API token that the
user types goes into the history, and possibly into the logs.

## Why it matters

A choice from a list is faster and clearer than a question in text. For a secret, the
present way is a security risk.

## Present state

Design only, with a review. The main points:

- Two tools: `AskUser` (select, multiselect, input, confirm, note, group, wizard) and
  `RequestSecret`.
- A secret goes only to a fixed target. The model gets a handle, never the value.
- The questions appear above the prompt, not on a full screen.
- When no person is there, the tools are hidden or fail immediately with a reason.

The smallest useful version is the phases I0 to I2: `AskUser` in the terminal UI.
Secrets are phase I3. The other hosts are phase I4.

## Measured and not measured

- Nothing is measured, because nothing is built.
- By reading, in the design: no other studied agent sends free questions of a
  sub-agent to the user. They send only approvals.
- A guess in the design: the check of the process that asks for the sudo password
  works on macOS and Linux. The design asks for an early prototype.

## Next step

1. The user answers the 25 questions in `QUESTIONS.md`. Each one has a recommended
   answer, so a short "yes to all, except" is sufficient.
2. Correct the design documents with the answers.
3. Write a spec for I0 to I2, and make separate todos from it.

## Done when

- The 25 questions have an answer in the notes.
- I0 to I2 are on main: a test with a fake model asks a question with `AskUser` in
  the terminal UI, and the answer comes back in the same turn.
- In a run with no person, the call never waits.
- I3 has its own todo, with a test that a secret is in no history, log or capture.

## Where it is

- No branch and no worktree, because no code was written.
- Notes: `research/interactive-ui` in the main checkout of the umbrella. Git ignores
  that folder. Start with `README.md` and `QUESTIONS.md`.
- Backup: `~/Projects/data-backup/ma-research-text-20261225/umbrella/interactive-ui`.
  It was equal to the original on 2026-12-25.
- Related: [038](038-live-portal.md) uses the same part of the screen. The design
  also refers to `tui-design-system`, next to it in the same backup. No idea file.
