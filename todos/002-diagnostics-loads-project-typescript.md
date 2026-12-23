# 002: Diagnostics plugin runs the TypeScript package of the project

- **Status:** open
- **Type:** security finding
- **Priority:** P1
- **Area:** `ma-diagnostics-plugin`
- **Found by:** Sergio's review (A24), 2026-12-23. Amy (3f90afc5) read the code on umbrella `595996b`. Not reproduced yet.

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
