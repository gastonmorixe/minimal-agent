---
project: "minimal-agent"
id: "045"
title: "Two cli tmux tests never run because their drivers are absent"
type: finding
status: open
priority: P3
area: ["cli", "tests"]
found-by: { name: Kenneth, sid: "2bc744b0-bec1-4a3e-80bd-c1be6c7cac85" }
source: "By reading the tests. A search of the git history and of the build Pi found no driver."
note: "Decision of Erik on 2026-12-28: no change in the 0.1.3 work."
created-at: "2026-12-28T01:09:26-0300"
created-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
updated-at: "2026-12-28T01:09:26-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-28T01:09:26-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: created
    summary: "Added from the leftover work of release 0.1.3."
---

# 045: Two cli tmux tests never run because their drivers are absent

The line numbers are for cli `ce04ada6`.

## Problem

Two tests start a driver script in a `tmp/` folder that git ignores. The scripts are
absent, so the tests skip:

| Test | Driver | Skip condition |
| --- | --- | --- |
| `src/e2e/quota-footer-tmux.test.ts:34` | `src/tmp/quota-footer-tmux-driver.ts` | `:31` |
| `src/e2e/truncation-tmux.test.ts:17` | `tmp/truncation-tmux-driver.ts` | `:14` |

They have a second fault. Their polls are longer than the limit of the test, which is
the default 5 s:

- Quota footer: 1.5 s and then 5 s (`:60`, `:74`).
- Truncation: 8 s (`:40`).

So they can fail on a slow computer if the drivers come back.

## Why it matters

The gate shows no failure, but nobody tests these two screens in a real terminal: the
quota footer that must not move the prompt, and the notice for cut tool output.

## Measured and not measured

- Checked: the cli history has no commit that adds or removes one of the drivers. The
  home folder of the build Pi has no copy.
- By reading: the skip conditions and the polls.
- A guess: the tests also skip in CI. A clone cannot have the drivers. No CI log was read.
- Not checked: a copy on a different computer.

## Options

1. **Write the drivers again and commit them**, for example in
   `src/test-utils/fixtures/`, where the driver of the quit test is. Give each test an
   explicit limit above its polls. Cost: the drivers must be written from the tests.
2. **Remove the two tests.** Cost: the two screens have no tmux test.

Option 1 is better if the two screens are still important. A test that always skips is
the worst of the three.

## Done when

- Option 1: both tests run in a fresh clone that has tmux, and each one fails when its
  feature is broken on purpose.
- Option 2: the two files are removed, and this file says which other tests cover the
  two features.

## Where it is

- No branch and no worktree, because no work started.
- Related: [033](033-time-dependent-tests.md), the other cli tests with time limits.
