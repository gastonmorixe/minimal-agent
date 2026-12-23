# Todos

Index of open findings and proposals. Each todo has a number and its own spec file in this folder.

| No. | Todo | Type | Priority | Status |
| --- | --- | --- | --- | --- |
| [001](001-project-plugin-trust.md) | Ask for trust before project plugins load | security | P1 | done, core `cfd992e2`, cli `12712641`, web `baa8de39` |
| [002](002-diagnostics-loads-project-typescript.md) | Diagnostics plugin runs the TypeScript package of the project | security | P1 | open |
| [003](003-plugin-subprocess-bun-isolation.md) | Isolate the Bun subprocesses of plugins from the project | security | P2 | open |
| [004](004-limit-unknown-provider-error-retries.md) | Limit the retries of unknown provider errors | finding | P2 | open |
| [005](005-reply-complete-connection-open.md) | Complete reply on an open connection can be billed two times | finding | P2 | open |
| [006](006-delta-proxy-save-latency.md) | Faster session saves in delta-proxy | performance | P3 | open |
| [007](007-client-cancels-at-17-seconds.md) | Find the source of client cancels at 17.8 seconds | finding | P2 | open |
| [008](008-thinking-keep-mode.md) | Keep thinking blocks, as an opt-in mode that heals itself | proposal | P2 | in progress, James |
| [009](009-cache-miss-causes.md) | Sort cache misses by cause and report them quietly | proposal | P3 | open |
| [010](010-thinking-keep-default.md) | Make keep the default thinking mode for Claude 5.x | proposal | P3 | blocked by 008, 009 |

Next number: **011**

Priorities: P1 = security or data loss, do it first. P2 = costs money or stops work. P3 = improvement.

## Rules

1. Take the next number and increase it here. Never use a number again and never change one.
2. Name the file `NNN-short-name.md`. Write the problem, the evidence, the proposal and "Done when". Say what is not tested.
3. Before you start a todo, set its status to `in progress` with your name, here and in its file.
4. When it is complete, set the status to `done` with the commit. When it is rejected, set `rejected` with the reason. Keep the file.
5. Do not write secrets, tokens or full paths of one machine.
