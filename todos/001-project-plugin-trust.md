---
project: "minimal-agent"
id: "001"
title: "Ask for trust before project plugins load"
type: security
status: done
priority: P1
area: ["cli", "web", "core plugin loader"]
owner: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
found-by: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
source: "Reproduced by Amy on umbrella 595996b."
landed: { core: "cfd992e2", cli: "12712641", web: "baa8de39", umbrella: "76ea6c5", docs: "93f0780" }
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
    summary: "Added the finding and the proposal. Status: in progress."
  - at: "2026-12-23T16:27:52-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: done
    commit: "76ea6c5"
    summary: "Implemented and landed. Wrote the decisions, the test results and the limits. Reviewed by Sergio."
  - at: "2026-12-23T17:02:13-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: updated
    commit: "93f0780"
    summary: "Corrected the CLI help text and README (cli da199c68). This file did not change in that commit."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
---

# 001: Ask for trust before project plugins load

## Problem

This is the state before the fix. Minimal Agent loads plugins from `<cwd>/.agents/minimal-agent/plugins` and does not ask first. Plugin code runs with the full rights of the user. So a start in a cloned repo can run code of the author of that repo, before the user types a prompt.

The project tier also has the highest precedence (project, then user, then embedded). A project plugin with the id of a first-party plugin replaces it.

The Bun isolation fix (`595996b`) does not cover this. It stops Bun from reading files of the start folder before our script. This finding is about our own loader.

## Evidence

Reproduced on macOS with Bun 1.5.0, from source, with a temporary home and the test transport:

1. Make `.agents/minimal-agent/plugins/probe/manifest.json` with a `ui.setup` module entry, and a `setup.ts` that writes a marker file at import.
2. Start the CLI in that folder: `bun <cli>/src/index.ts --skip-quota`.
3. Result: the marker is written, exit 0, and the output has no trust message. The same start in a folder with no plugin writes no marker.

Sergio also got a marker from a copy of a first-party manifest (`promptTemplate` entry) through `PluginLoader.load`.

Code paths:

- `minimal-agent-cli/src/startup/plugin-roots.ts`, `computePluginRoots()`: always adds the project root, in dev mode and in install mode.
- `minimal-agent-cli/src/main.ts:388`: computes the roots for the loader.
- `minimal-agent-core/src/plugins/loader/discovery.ts:172` and `:217`: precedence and order of the tiers.
- `minimal-agent-web/server/src/main.ts`, `pluginRoots()`: passes the same project root. The module doc there tells the user to start only in a trusted directory.

Did not run project code in Sergio's tests: `ma --version`, `ma plugins`, `ma plugins list`, `ma providers`. Provider packages (`provider.json`) in the project root are not loaded.

Not tested: the compiled binary, web, ACP, sub-agents.

## Proposal

The user approved this direction on 2026-12-23.

1. Skip project plugins until the user approves the project. The check must come before the first import or subprocess of a plugin.
2. In the terminal, show the plugin ids and the folder, then ask. The default answer is no.
3. Keep the approval in the agent home, never in the project. Record the real path and a hash of all plugin files. Ask again when a file changes.
4. A start that cannot ask (`-p`, ACP, web, sub-agent) skips project plugins and prints one line about it. An explicit flag permits them for one run.
5. A project plugin that replaces a first-party id must be named in the prompt.

`ma-hooks-plugin` has a trust model for project hooks (`engine/trust.ts`, `--trust-hooks`, `MA_TRUST_HOOKS`). Examine it first and use the same model if possible.

## Decisions

- A sub-agent reads the same approval file and inherits the trust value of its lead. The flag trusts only the project where the run starts.
- A git worktree is a different path, so it needs its own approval.
- An import from outside the plugin folder is not covered, for example from the `node_modules` of the project. The CLI README says so. A manifest path outside the folder is refused.

## Done when

- An e2e test starts the CLI in a project with a plugin that is not approved, and no plugin code runs.
- The same test passes for `-p`, ACP, web, a sub-agent and the compiled binary.
- An approved plugin loads, and a changed file brings the prompt back.
- The README and the web module doc describe the new behavior.

## Result

Done on 2026-12-23. Reviewed by Sergio (0b777e51).

- Automatic tests: a REPL with no terminal, `-p`, stream-json, a host mode (the route of ACP) and the web server.
- Tested by hand on macOS before the last review fixes: the question in a terminal, and the compiled binary with a sub-agent.
- Not tested: a real ACP client, and Linux by hand.
