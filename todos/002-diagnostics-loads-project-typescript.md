---
project: "minimal-agent"
id: "002"
title: "Diagnostics plugin runs the TypeScript package of the project"
type: security
status: done
landed: { plugins: "436e1951", umbrella: "eb3d0da" }
priority: P1
area: ["ma-diagnostics-plugin"]
owner: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
found-by: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
source: "Found in a review by his sub-agent A24. Amy reproduced it on 2026-12-23: a false node_modules/typescript ran in the agent process after one call of the real edit handler."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T17:52:14-0500"
updated-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T16:00:20-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: created
    commit: "cebf73a"
    summary: "Added the finding, with evidence from reading the code."
  - at: "2026-12-23T17:05:02-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: started
    summary: "Started the work, in ma-diagnostics-plugin only. Gary wrote this entry from a message by Amy."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
  - at: "2026-12-23T17:24:38-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: updated
    commit: "436e1951"
    summary: "Reproduced, fixed and reviewed by Sergio. The scope check reads tsconfig.json itself and never loads a typescript package. Still open in this todo: diagnostics starts project tools (node_modules/.bin) after an edit, with no question."
  - at: "2026-12-23T17:27:29-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: done
    commit: "436e1951"
    summary: "Plugins main has the fix. Landed in the umbrella in this session. Still open in this todo: the tools of the project."
  - at: "2026-12-23T17:33:53-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: updated
    summary: "Set landed.umbrella to eb3d0da, the umbrella commit. Gary found the placeholder on review."
  - at: "2026-12-23T17:52:14-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: updated
    summary: "The user decided: no approval question for the tools of the project. The diagnostics plugin keeps starting them after an edit. The README now names this as a limit of the plugin approval."
---

# 002: Diagnostics plugin runs the TypeScript package of the project

## Problem

The diagnostics plugin loads `typescript` from the `node_modules` of the project into the agent process. A repo can commit its own `node_modules/typescript`. Its code then runs with the full rights of the user. The trust prompt of [001](001-project-plugin-trust.md) does not cover this, because no project plugin is necessary.

## Evidence

`minimal-agent-plugins/ma-diagnostics-plugin/lib/tsconfig-scope.ts`:

- `tryLoadClassicTypescript()` calls `require("typescript")` with a resolver that starts in the given folder.
- `loadClassicTypescript(root)` tries the project first, and the copy of the plugin only after that.

The code checks the exports after the `require`. The module code ran before that check.

## Proposal

Use one of these, the first is the simplest:

1. Never load the project copy. Use the copy of the plugin, or read the tsconfig files with our own code.
2. Load the project copy only in a project that the user approved (the same approval as in 001).
3. Load it in a separate process. This protects the agent memory, but not the files of the user, so it is not sufficient alone.

## Next steps

1. Write a failing test: a project with a false `node_modules/typescript/index.js` that writes a marker, then a diagnostics run.
2. Find which tools start this path, for example an edit of a `.ts` file.
3. Look for the same pattern in other plugins: `createRequire` or `import()` with a project path.

## Result

Done in `ma-diagnostics-plugin`. Reviewed by Sergio (0b777e51).

- Reproduced before the fix: a project with a false `node_modules/typescript`, then one call of the real `on_tool_did_invoke` handler for an Edit. The code of the project ran in the agent process.
- Fix: `lib/tsconfig-scope.ts` loads no `typescript` package any more. It reads `tsconfig.json` itself with the `files`, `include` and `exclude` rules of tsc (`outDir`, `declarationDir`, `${configDir}`). A pattern that goes above the project is ignored, as tsc does. The pattern match has a time limit, so a crafted pattern cannot stop the agent.
- Limit: it does not follow `extends`. A config that extends a base and has no own `include` counts as in-project, which can skip the extra check for a child config.
- Compared with `tsc 7.0.2 --listFilesOnly` by Sergio: 51 configs, 1014 answers the same, 0 bad-config throws. Remaining wrong answers: a folder whose case differs from a case-insensitive pattern, and `extends`.

## Decision: the tools of the project

Reproduced by Amy before the fix: after one Edit of `src/a.ts`, the same handler also started `node_modules/.bin/tsgo` and `node_modules/.bin/biome` of the project as separate processes, with no question. That is the purpose of the plugin.

The user decided on 2026-12-23: no approval question for these tools. The diagnostics plugin keeps starting them after an edit, also in a repo that was never approved. The CLI README now names this as a limit of the plugin approval. To turn it off, set `MINIMAL_AGENT_DIAGNOSTICS_DISABLED=1`.

## Done when

- The test shows that the marker is not written in a project that is not approved.
- Diagnostics still find the correct files of a project with TypeScript 6 and with TypeScript 7.
