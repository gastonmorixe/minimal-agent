# 001: Ask for trust before project plugins load

- **Status:** done, core `cfd992e2`, cli `12712641`, web `baa8de39` (Amy, 3f90afc5)
- **Type:** security finding
- **Priority:** P1
- **Area:** cli, web, core plugin loader
- **Found by:** Sergio (0b777e51), 2026-12-23. Reproduced by Amy (3f90afc5) on umbrella `595996b`.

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
