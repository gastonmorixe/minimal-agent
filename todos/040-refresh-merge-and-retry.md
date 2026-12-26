---
project: "minimal-agent"
id: "040"
title: "A stored refresh must keep its token when a different field of the login changed"
type: finding
status: open
priority: P3
area: ["core auth", "ma-llm-antigravity-plugin", "core compact"]
found-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
source: "Second review of todo 030 by a sub-agent of Raymond. Both patches have tests that pass."
created-at: "2026-12-25T20:19:01-0500"
created-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
updated-at: "2026-12-25T20:19:01-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T20:19:01-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: created
    summary: "Three small follow-ups of 030, not urgent."
---

# 040: A stored refresh must keep its token when a different field of the login changed

The line numbers are for core `03c4be06` and plugins `21aa8cd4`.

## Problem

1. **A harmless change can lose a token.** Since todo 030, a refresh stores its result
   only when the stored login has the exact secrets that were sent
   (`src/auth/auth-strategies.ts`). If only a different field changed during the request,
   for example `project`, the new token is dropped. With a provider that changes the
   refresh token each time, the user must then log in again. No code does this today:
   only login, logout and refresh write a login.
2. **A refresh that reaches its limit shows a poor text.** After 10 s with no reply, the
   user sees only `The operation timed out.`, and the host does not try again.
3. **A reset time that is not a date can stop a compaction.**
   `src/agent/run-compact-quota-wait.ts:65` calls `toISOString()`, which throws for a time
   outside the range of `Date`. The other places were repaired in 029.

## Evidence

- Points 1 and 2: tests of the reviewer. Point 3: from the code only.

## Next step

1. Apply `core.diff`: it puts only the fields that the refresh changed into the stored
   login. Attack it with the login tests of 030 first. The most important one: it must
   never mix the tokens of two accounts.
2. Apply `plugins.diff`: a clear text, and the host tries again.
3. Add the guard of 029 to `run-compact-quota-wait.ts`, with a test.

## Done when

- A changed `project` during the refresh stays, and the new token is stored.
- All tests of `credential-refresh-lock.test.ts` pass, with no change to them that makes
  them weaker.
- A refresh with no reply gives a text that names the login, and one retry.

## Where it is

- No branch and no worktree. Patches: `~/Projects/data-backup/ma-030-followup-20261225`
  (`core.diff`, `plugins.diff`).
- Related: [022](022-oauth-refresh-time-limit.md), [030](030-antigravity-probe-refresh.md).
