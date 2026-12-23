# 003: Isolate the Bun subprocesses of plugins from the project

- **Status:** open
- **Type:** security finding
- **Priority:** P2
- **Area:** core plugin loader, plugin scripts
- **Found by:** Sergio's review (A24), 2026-12-23. Amy (3f90afc5) read the code on umbrella `595996b`. Not reproduced yet.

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
