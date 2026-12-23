---
project: "minimal-agent"
id: "003"
title: "Isolate the Bun subprocesses of plugins from the project"
type: security
status: done
owner: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
priority: P2
landed: { core: "b111e6a8", plugins: "5825c3ff", cli: "2a85116" }
area: ["core plugin loader", "plugin scripts"]
found-by: { name: Sergio, sid: "0b777e51-10bb-4eb5-bb90-75d0d4fc45bf" }
source: "Found in a review by his sub-agent A24. Amy read the code on umbrella 595996b. Not reproduced yet."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T18:04:54-0500"
updated-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T16:00:20-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: created
    commit: "cebf73a"
    summary: "Added the finding, with evidence from reading the code."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
  - at: "2026-12-23T18:00:11-0500"
    session: Gary
    sid: "f1b71def-734e-4e30-8e60-2d7726de5ba1"
    change: started
    commit: "0984cff"
    summary: "Implementing: core starts plugin subprocesses in a neutral folder with MINIMAL_AGENT_CWD, Bun shebang scripts run with the isolation flags. Tests in core src/plugins/loader/subprocess-isolation.test.ts. Core 3b07515b, plugins ac20e986, cli 2c02d28, not pushed."
  - at: "2026-12-23T18:04:54-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: done
    commit: "b111e6a8"
    summary: "Rebased onto 06d69160 (core), d0a5dfbe (plugins) and 6e01f94 (cli); conflicts only in the changelogs. Core b111e6a8 and plugins 5825c3ff, cli 2a85116 pushed; the core pins refreshed (plugins c47353b6, cli a240b00, web 74540e8). Reviewed by Sergio. Landing in the umbrella."
---

# 003: Isolate the Bun subprocesses of plugins from the project

## Problem

Core starts the subprocess commands of a plugin with the agent cwd, which is the project folder. Bun reads `tsconfig.json`, `bunfig.toml` and `.env` of its start folder before the first line of a script. So a plugin script with a plain `#!/usr/bin/env bun` line can run code of the project, also when the plugin itself is safe.

The fix in `595996b` gives isolation flags to our own starts from source. A third-party script does not have these flags.

## Evidence

`minimal-agent-core/src/plugins/loader/fragments.ts`, near line 221: `Bun.spawn` with `cwd: process.cwd()`. The comment there gives the reason: probes such as env-info must describe the folder of the agent.

Some first-party scripts also have a Bun shebang, for example `cli.ts` in `ma-tasks-plugin`, `ma-history-plugin` and `ma-file-lock-plugin`. It is not checked which of them have the isolation flags or start in the project folder.

## Proposal

1. Start Bun scripts in a neutral folder, and give the project folder in an environment variable. Do this in addition to the isolation flags.
2. A probe that needs the project folder reads that variable. This changes the plugin contract, so list the plugins that use `$PWD` first.
3. For a script with a Bun shebang, core can start Bun itself with the isolation flags.

## Next steps

1. Write a failing test: a project with a `bunfig.toml` preload that writes a marker, and a plugin with a Bun subprocess.
2. Examine each first-party script that has a Bun shebang.

## Done when

- The test passes for `tsconfig.json`, `jsconfig.json`, `bunfig.toml` and `.env`.
- The environment probes still report the project folder.

## Result

Done. Core `b111e6a8`, plugins `5825c3ff`, cli `2a85116`, reviewed by Sergio.
Written by a sub-agent of Gary (A38) with tests first.

- `plugin-api/src/utils/self-spawn.ts`: `PROJECT_CWD_ENV` (`MINIMAL_AGENT_CWD`),
  `PLUGIN_DIR_ENV` (`TUI_PLUGIN_DIR`), `pluginNeutralCwd()`, `hasBunShebang()`,
  `pluginExecArgv()`. `buildHandlerEnv` sets `MINIMAL_AGENT_CWD`.
- Core loader `helpers.ts` (tool subprocess), `fragments.ts` (prompt fragment)
  and `event-subs.ts` (event subprocess) start in a neutral empty folder, pass
  `MINIMAL_AGENT_CWD` and `TUI_PLUGIN_DIR`, and start a Bun-shebang script
  through this Bun with `BUN_ISOLATION_FLAGS`.
- Plugins: `ma-env-info-plugin/gather.sh` and `ma-intercom-plugin/lib/service.ts`
  read `MINIMAL_AGENT_CWD` before `$PWD`. Cli: live-area slot subprocesses
  (`src/plugins-ui/resolve-slot.ts`) use the same neutral folder.
- Tests: a project with `tsconfig.json`, `jsconfig.json`, a `bunfig.toml`
  preload and `.env`, plus a plugin with a plain Bun shebang: the marker is not
  written, `MINIMAL_AGENT_CWD` is set, and the env-info probe still reports the
  project folder and git branch. Core gate exit 0 (6903 pass), plugins gate
  exit 0 (11242 pass), cli gate exit 0 (5769 pass).
- Limits: a third-party plugin subprocess that reads `$PWD` for the project now
  gets the neutral folder and must read `MINIMAL_AGENT_CWD`. `minimal-agent-hooks`
  still starts a project hook in the project folder on the explicit
  `--trust-hooks` path. The neutral folder lives for the process. Not tested on
  Linux, a compiled binary or a real TUI live-area slot.
