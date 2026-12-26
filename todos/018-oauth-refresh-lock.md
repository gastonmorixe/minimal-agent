---
project: "minimal-agent"
id: "018"
title: "OAuth token refresh has no lock, and unused logins expire"
type: finding
status: open
priority: P2
area: ["core", "ma-llm-anthropic-plugin"]
found-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
source: "Read in the code. The missing lock was not reproduced. The expired login was seen in real use on 2026-12-23."
created-at: "2026-12-25T15:20:59-0500"
created-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
updated-at: "2026-12-26T00:03:59-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T15:20:59-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: created
    summary: "Added after Tommy asked why Anthropic logins expire."
  - at: "2026-12-25T16:02:17-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "Steps 1 to 3 are on main (core 99d4cffa, built by Amanda). Step 4, the refresh of a login that nobody uses, is not built. Related todos: 021 to 024."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Added the part 'Where it is'."
  - at: "2026-12-26T00:03:59-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "The old worktree is removed. Its code is on main."
---

# 018: OAuth token refresh has no lock, and unused logins expire

## Problem

1. **No lock.** `buildStoredOAuthRefresh` (core `src/auth/auth-strategies.ts`)
   reads the stored credential, sends the refresh request and writes the result,
   with no lock between processes. If two sessions get a 401 at the same time,
   both can send the same refresh token. If the provider accepts that token only
   one time, the slower session gets `invalid_grant` and asks for a new login,
   although the store has a good token.
2. **The comment is wrong.** `src/auth/auth-store.ts` says that `auth.ts` puts
   each refresh under `withLock(.refresh-<id>.lock)`. No auth code calls
   `withLock` now.
3. **Unused logins expire.** A refresh starts only after a 401. A login that no
   session uses is never refreshed, so its refresh token can expire.

## Evidence

- `anthropic-plan-oauth-3`: last update 2026-12-16. On 2026-12-23 the refresh
  failed with 400 `invalid_grant`, "Refresh token expired". This is problem 3.
- A search of the session logs of the last 21 days found no failure that comes
  from problem 1.
- The 403 `oauth_not_allowed_for_organization` of other logins is a rule of the
  provider. A refresh does not repair it, and it is not part of this todo.

## Proposal

1. Take a lock for each credential around read, refresh and write. After the lock
   is taken, read the store again. If the token changed, use it and send no
   request. A lock of a dead process must not stop a session.
2. On `invalid_grant`, read the store one more time before the login message.
3. Correct the comment in `auth-store.ts`.
4. Separate step, decide first: refresh a login that was not used for some days.
   The life of a refresh token is not known. Measure or find it before a limit
   is set.

## Done when

- A test with two processes and one single-use refresh token gives one refresh
  request, and both processes continue.
- A test with a stale lock continues in a limited time.
- No test uses a real credential, and no log line has a token.

## Where it is

- On main: core `99d4cffa0eda3b45443a5540ebe2e00c45f28ced` (steps 1 to 3).
- Open: step 4, the refresh of a login that nobody uses. No work started on it.
- No worktree. `ma_WT-todo-018` was removed on 2026-12-25, its code is on main.
- The old commits `850656fe` and `2295a546` are saved as patches in
  `~/Projects/data-backup/ma-worktree-bundles`. The code is equal to `99d4cffa`.
- Related: [021](021-stale-lock-race.md), [022](022-oauth-refresh-time-limit.md),
  [023](023-auth-store-temp-files.md), [024](024-file-lock-exit-cleanup.md),
  [030](030-antigravity-probe-refresh.md).
