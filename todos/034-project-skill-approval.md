---
project: "minimal-agent"
id: "034"
title: "Approval step for the scripts of a project skill"
type: security
status: open
priority: P2
area: ["ma-skills-plugin"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Open points of todo 011. Read in the code of plugins e767ecbb."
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

# 034: Approval step for the scripts of a project skill

## Problem

[011](011-project-skill-register-script.md) stopped the worst case: a project skill
no longer runs `scripts/register.ts` at session start. Two points stayed open:

1. **No approval.** The user cannot approve a project skill. Its `register.ts` tools
   never load. The only way is to move the skill to `~/.agents/skills`.
2. **`metadata.tools` of type `script` still runs.** `collectSkillTools`
   (`ma-skills-plugin/lib/toolize.ts`) keeps these entries for a project skill. When
   the model calls such a tool, a script of the project starts. The user gave no
   approval for that script.

## Why it matters

A cloned repository can bring a skill with a tool. Its description can tell the model
to call it. Then code of that repository runs with the rights of the user. This is
less direct than 011, because the model must call the tool, so it is P2 and not P1.

## Present state

No work started. The README of the plugin describes both points.

## Measured and not measured

- By reading: the kept `metadata.tools`, and the check that the script path stays in
  the skill folder. That check does not ask the user.
- Not tested: an attack with a real model, and what a permission mode or a hook
  shows before the call.

## Next step

Decide first:

- Does one approval cover all skills of a project, or one skill folder?
- Does a tool of type `script` need the same approval? The recommendation is yes.

Then build it as in [001](001-project-plugin-trust.md): a record in the agent home,
with the real path of the folder and a hash of all its files. Ask one time in a
terminal session. A changed file asks again. A run with no terminal skips the script
and writes one line. A sub-agent gets the decision of its lead.

## Done when

- A test with a project skill that has both kinds of script: before the approval,
  neither can run, and the skill stays in the catalog as text.
- After the approval both work. After a change of one file, neither runs.
- A run with no terminal never asks and never runs them.
- A skill in the home folder works as before.

## Where it is

- No branch, no worktree and no backup, because no work started. The first step is on
  main as plugins `5e25a37`.
- Related: [011](011-project-skill-register-script.md) (parts "Proposal" and "Still
  open"), [001](001-project-plugin-trust.md). No idea file.
