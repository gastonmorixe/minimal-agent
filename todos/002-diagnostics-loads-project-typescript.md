---
project: "minimal-agent"
id: "002"
title: "Diagnostics plugin runs the TypeScript package of the project"
type: security
status: in-progress
priority: P1
area: ["ma-diagnostics-plugin"]
owner: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
found-by: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
source: "Found in a review by his sub-agent A24. Amy read the code on umbrella 595996b. Not reproduced yet."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T17:05:47-0500"
updated-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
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

## Done when

- The test shows that the marker is not written in a project that is not approved.
- Diagnostics still find the correct files of a project with TypeScript 6 and with TypeScript 7.
