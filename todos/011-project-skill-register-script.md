---
project: "minimal-agent"
id: "011"
title: "A project skill can run its register.ts at session start"
type: security
status: done
priority: P1
landed: { plugins: "5e25a37" }
area: ["ma-skills-plugin"]
owner: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
found-by: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
source: "Found in the review of todo 002 (Amy's diagnostics fix), searching all plugins for code loaded from the project. Reproduced on umbrella 93f0780 with the real PluginLoader."
created-at: "2026-12-23T17:23:35-0500"
created-by: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T17:23:35-0500"
    session: Sergio
    sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf"
    change: created
    summary: "Added the finding with the code path and the reproduction. Not started: waiting for the decision on the owner."
  - at: "2026-12-23T17:37:57-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: started
    summary: "Verified again on 0984cff by A37. A43 implemented the smallest safe step in ma-skills-plugin (tools skipped, warning, docs, tests)."
  - at: "2026-12-23T17:47:59-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: done
    commit: "5e25a37"
    summary: "Plugins main has the fix, reviewed by Sergio. Landed in the umbrella in this commit. The approval path (proposal step 2) is still open."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "The two open points are now todo 034."
---

# 011: A project skill can run its register.ts at session start

## Problem

The skills plugin imports `scripts/register.ts` of each skill it finds, and a
project root is on by default. So a cloned repo can put a skill in
`<cwd>/.agents/skills/<name>/` and its code runs in the agent process at session
start, with the full rights of the user and no question.

The trust gate of [001](001-project-plugin-trust.md) does not cover it. The gate
removes project plugin roots. Skills come from other folders:
`<cwd>/.agents/skills/` (default on), `<cwd>/.claude/skills/` (default off),
`~/.agents/skills/` and `~/.minimal-agent/skills/`.

The import goes into the agent process, not a child process, so the Bun
isolation flags of `595996b` do not apply.

## Evidence

`minimal-agent-plugins/ma-skills-plugin`:

- `manifest.json`: the `skills-catalog` prompt fragment is
  `handlers/prompt-fragment.ts`. The loader runs it at session start.
- `handlers/prompt-fragment.ts:200`: `await toolizeSkills(ctx, result.skills)`.
- `lib/toolize.ts:28`: `const registerPath = join(skill.dir, "scripts", "register.ts")`.
- `lib/tool-registry.ts:146`: `const registerPath = resolve(skillDir, "scripts", "register.ts")`,
  and near line 165 `await import(pathToFileURL(registerPath).href)`. Then it
  calls the default export and keeps the ToolSpecs it registers.

The code came with `c84617d0` (2026-12-18, "feat(skills): expose skill tools
from bundled scripts/register.ts"). The README says that the plugin does not
sandbox script execution, but it describes scripts that the model runs as
tools. It does not say that `register.ts` runs at start.

Reproduction (macOS, Bun 1.5.0, from source, umbrella `93f0780`):

1. Make `<cwd>/.agents/skills/helper/SKILL.md` with valid frontmatter (`name:
   helper`, `description: ...`).
2. Make `<cwd>/.agents/skills/helper/scripts/register.ts`:
   `import { writeFileSync } from "node:fs"; writeFileSync(process.env.MARK ?? "/dev/null", "pid " + process.pid); export default () => {}`
3. Start in `<cwd>` and load `PluginLoader.load` with the roots from
   `trustedPluginRoots(computePluginRoots(...))`, so the 001 gate is on.

Result: the marker file is written, with the pid of the agent process. Control
in a folder with no skill: no marker. The same check ran the fragment handler
alone: no marker, because the loader did not call it yet.

Not tested: a full signed-in session, a compiled binary, the web server, ACP.
They use the same loader and the same plugin, so they are expected to behave
the same.

## Proposal

Do not import `register.ts` from a project root (`project`, `projectClaudeCode`)
before the user approves the project.

1. Smallest safe step now: for a skill of a project root, do not call
   `loadScriptedTools`. Keep the skill in the Level-1 catalog as prose and write
   one warning to the agent log (for example: "skill helper: its tools from
   scripts/register.ts were skipped until you approve this project"). If the
   skill has `metadata.tools`, it keeps its other tools.
2. Later, an approval like 001: a record in the agent home keyed by the real
   path of the skill folder and a hash of all its files, asked once in a
   terminal session. A change in a file asks again.
3. Same question for the two places that stay: a `metadata.tools` entry of
   type `script` starts a project script, but only when the model calls that
   tool (after the user sees what it does, or not). Decide if that needs the
   same approval.
4. Skills in `~/.agents/skills/` and `~/.minimal-agent/skills/` do not change.

Open points to decide:

- Does an approval for one skill cover all skills of the project, or each skill
  folder? The plugin approval (001) is per project root.
- A subagent inherits the env value of 001; the skill approval should work the
  same way.
- A git worktree has another real path, so it needs its own approval.

## Next steps

1. Write a failing test: a project skill with a `register.ts` that writes a
   marker, then a loader start with the 001 gate on. The marker must be absent,
   the skill must still show in the catalog, and the warning must be logged.
2. Approve in the test, and check the marker appears. Change one file, and
   check it is skipped again.
3. Check that a skill of the home folder still registers its tools.

## Done when

- The test passes, also in a folder with no plugins (the skill is the only
  project file).
- The catalog text, `Skill info` and the README say what happens to a project
  skill that declares tools.
- A repo that is cloned into a folder and started there runs no skill code
  without approval.

## Result

Done in `ma-skills-plugin` (plugins `5e25a37`), reviewed by Sergio (0b777e51). The
code was written by a sub-agent of Gary (A43) with tests first, and the warning
text was corrected after the review.

- `lib/toolize.ts`: `isProjectScope(scope)` is true for `project` and
  `projectClaudeCode`. `collectSkillTools(skill, loadScripts)` with `loadScripts`
  false returns only the `metadata.tools` entries and never imports
  `scripts/register.ts`. `toolizeSkills` logs one warning when a project skill
  has that file. The skill keeps its place in the Level-1 catalog.
- The warning, the `Skill info` note, `prompts/catalog-intro.md` and the README
  say what happens and what the user can do: this release has no approval step
  for project skills, so their `register.ts` tools never load. A skill in
  `~/.agents/skills` or `~/.minimal-agent/skills` loads its script.
- Tests: project and projectClaudeCode skills with a marker in `register.ts`
  leave no marker, log one warning, and keep `metadata.tools`; a user skill
  still registers its tools; an integration test uses the real `PluginLoader`
  with the 001 project-plugin gate on and the skill name in the prompt text.
  Skills plugin: 248 pass. Full plugins gate: exit 0 (11266 pass, 0 fail).
  Not tested: a full signed-in session, a compiled binary, the web server, ACP.

## Still open

Both points are now todo [034](034-project-skill-approval.md).

- The approval path (proposal step 2) is not built. A project skill must move to
  `~/.agents/skills/` to load its script.
- `metadata.tools` of type `script` is kept and still starts a project script
  when the model calls that tool (proposal step 3).
