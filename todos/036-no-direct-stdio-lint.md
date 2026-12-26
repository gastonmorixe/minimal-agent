---
project: "minimal-agent"
id: "036"
title: "Lint rule against direct writes to stdout and stderr"
type: proposal
status: open
priority: P3
area: ["core", "cli", "plugins", "web"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Finished but not landed work of Carlos (session 26d5cabf) of 2026-11-18, on the branch feat/no-direct-writes."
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

# 036: Lint rule against direct writes to stdout and stderr

## Problem

A direct `console.log` or `process.stderr.write` in the CLI or in a plugin puts its text
between the replies on the screen, and it does not go to the diagnostic log. In a run
with JSON output, a direct write to stdout can break the JSON. Only core has a check
against it.

The terminal UI has a protection at run time (cli `src/ui/stdio-interceptor.ts`). It
keeps the live area correct, but it still shows the text.

## Why it matters

The fault is easy to add and difficult to see in a review. A plugin runs in the
process of the CLI, so one line in a plugin is sufficient.

## Present state

- **On main:** `src/architecture/no-direct-writes.test.ts` in core. It scans only the
  engine, and it has no allowlist. The cli, plugins and web have no such guard.
- **On the branch:** an oxlint rule `ma/no-direct-stdio` for all four repositories,
  with an allowlist for each. The number of allowed writes can only go down. The
  branch also moves some direct writes of the cli and the plugins to the diagnostic
  log.

The umbrella commit says: "Not for main as is".

## Measured and not measured

- Reported by Carlos, not repeated: the rule finds 42 of 42 forms in its test, with 0
  false positives.
- Measured by git on 2026-12-25: the branch is behind main by 274 commits in the
  umbrella, 219 in core, 261 in cli, 378 in plugins and 134 in web.
- A guess: that a direct write breaks the JSON output. No case was tested.
- A guess: the rule file is easy to use again, but the allowlists and the moved
  writes must be made again.

## Next step

1. Decide if the core test and the lint rule must both stay. One rule for all
   repositories is simpler. The recommendation is to keep the core test until the
   rule covers the same files.
2. Take the rule and its checker from the core branch. Do not rebase the full branch.
3. Make new allowlists from the present main, first for the cli and the plugins.

## Done when

- A new `console.log` in a file of the cli, the plugins or the web makes the check of
  that repository fail.
- A file with fewer writes than its allowlist also fails, until the list is updated.
- The check fails when the rule is off.
- The four gates pass.

## Where it is

- Branch `origin/feat/no-direct-writes` in five repositories:
  - umbrella `d1db5e5e00e82ae175e1a5fc69a8d72379ffc13d`
  - core `e59f088e7eec8ad41b489d2698680cbc4012ec37`
  - cli `85db8bafb1b56202d756fadaf926bc9eb942f024`
  - plugins `7f429d7f943d30e0ab0b96b8bf42023f475c370f`
  - web `375f0fc519577d23410994685b7ef154b8ce644d`
- No worktree and no other backup. The remote branch is the only copy that is known:
  do not delete it.
- No related todo or idea file.
