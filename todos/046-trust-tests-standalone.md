---
project: "minimal-agent"
id: "046"
title: "Trust and plugin tests of the cli that do not run without the plugins checkout"
type: finding
status: open
priority: P3
area: ["cli", "tests", "ci"]
found-by: { name: Kenneth, sid: "2bc744b0-bec1-4a3e-80bd-c1be6c7cac85" }
source: "Part 1 failed in a standalone clone (pins:verify --check, cli ce04ada6). Parts 2 and 3 are by reading."
created-at: "2026-12-28T01:09:26-0300"
created-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
updated-at: "2026-12-28T02:07:07-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-28T01:09:26-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: created
    summary: "Added from the leftover work of release 0.1.3."
  - at: "2026-12-28T02:07:07-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: updated
    summary: "The guard and siblingPluginOrSkip are on main. Corrected the line numbers and counts for cli 611c7e5a: 20 test files keep a plain check, 18 can skip in CI."
---

# 046: Trust and plugin tests of the cli that do not run without the plugins checkout

The line numbers are for cli `611c7e5a`, plugins `3541c916` and umbrella `9a7c22e`.

## Problem

### Part 1: the real trust routes have no test in a standalone clone

The block "the real CLI" in `src/startup/project-plugin-trust.test.ts:187-250` has 6
tests. They use the provider `opencode-go` (`:207`), which is only in the plugins
checkout. In a standalone clone all 6 failed at cli `ce04ada6`.

On main: a guard (`:35`) that skips the block when the checkout is absent. That stops
the failure, but now no test in a standalone clone starts the real cli to check the
trust gate. `src/startup/plugin-ui-routes.test.ts:122` skips there too.

### Part 2: two trust paths have no test

- `commandPluginRoots` (`src/startup/run-subcommand.ts:69-73`): the plugin roots of the
  subcommands. A subcommand cannot ask, so it must skip project plugins with no approval.
- The trust branch of `defaultHelpCatalog` (`src/startup/entry-args.ts:113`):
  `--trust-project-plugins` together with help.

### Part 3: other cli tests can skip in CI with no failure

On main: `siblingPluginOrSkip` in `src/test-utils/sibling-repo.ts:77`. When the
plugin is absent it throws if `MA_REQUIRE_PLUGINS=1`. Else it prints a warning and the
test skips. Only `project-plugin-trust.test.ts` and `plugin-ui-routes.test.ts` use it.

The other 21 users keep a plain check (`siblingPluginPresent` or `siblingRepoPresent`): 20
test files, and `src/e2e/opencode-go-live.e2e.ts`, which `bun test` does not load. The
helper modules and the test of the helper are not in this count. Two of the 20 have
their own rule and throw when `CI` is set:
`src/e2e/headless-subagent-blocker.e2e.test.ts:48` and
`src/e2e/headless-bg-wait.e2e.test.ts:40`. So 18 test files can skip in CI with no
failure.

Three helper modules must keep the plain check, because they have a fallback:
`sideband-fixture.ts:61`, `sideband-codec-root.ts:78` and
`text-fixture-providers.ts:59`, all in `src/test-utils/`. 26 test files import the
first one. A throw there makes an optional plugin necessary for all of them.

Two facts about CI:

- The comment at `.github/workflows/ci.yml:181-182` says that a missing codec fails the
  sideband byte tests. That is not true for the cli: `sideband-fixture.ts` only warns.
- The two e2e tests with their own rule throw for each `CI` value that is not empty, also
  for `CI=0`.

## Why it matters

The trust gate of [001](001-project-plugin-trust.md) stops code of an unknown project. A
fault in a path with no test is not seen. The risk of part 3 is low today: all plugin
names that the cli tests ask for exist in plugins `3541c916`.

## Measured and not measured

- Measured: the 6 failures of part 1, in the log of the release gate.
- Checked with `test -e`: the plugin names of part 3.
- By reading: parts 2 and 3. No fault is known in the two paths of part 2.

## Proposal

1. Use a small fake provider in a temporary folder, or a fixture. The cli already has
   one: `src/startup/fixtures/plugins/ma-llm-resume-fixture-plugin`. Point the child
   process at it with `MINIMAL_AGENT_PLUGIN_SIBLINGS`
   (`src/startup/plugin-roots.ts:99`). Send the design to Veronica first.
2. Add a test for each path of part 2: a project plugin with no approval, and the same
   plugin with approval.
3. Decide for each of the 20 test files if it must use `siblingPluginOrSkip`. A throw at
   load fails the full file, also its tests that need no plugin.
4. Correct the comment in `ci.yml`, and let the two e2e tests use the common rule.

## Done when

- The 6 tests run and pass in the umbrella and in a standalone clone
  (`bun run pins:verify --check`).
- Each path of part 2 has a test that fails when the trust check is removed.
- With `MA_REQUIRE_PLUGINS=1` and no plugins checkout, no cli test file skips with no
  failure, or this file names each exception and its reason.
- The comment in `ci.yml` agrees with the code.

## Where it is

- The guard of part 1 and the new function are on main in the cli: `874f7577`,
  `016db9cc` and `85288797`. No work started on the rest.
- Notes on the Pi, in `~/.cache/ma-kenneth-scratch/`: `cli-trust-tests-standalone.md`
  and `cli-sibling-helper-users.md`.
- Related: [001](001-project-plugin-trust.md) (the trust gate, done),
  [034](034-project-skill-approval.md) (approval for project skills).
