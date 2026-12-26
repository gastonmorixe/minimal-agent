---
project: "minimal-agent"
id: "030"
title: "The Antigravity quota probe refreshes a token with no lock and does not store it"
type: finding
status: done
priority: P3
area: ["ma-llm-antigravity-plugin"]
landed: { core: "42b38ab6", plugins: "8e4e0a6f" }
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Read in the code of plugins e767ecbb. Not reproduced."
created-at: "2026-12-25T19:36:27-0500"
created-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
updated-at: "2026-12-25T20:19:01-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: created
    summary: "Added from the inventory of worktrees and pending work of 2026-12-25."
  - at: "2026-12-25T20:19:01-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "Done: core 04c5b6ae and 42b38ab6, plugins 8b5afa98 and 8e4e0a6f. The review found that a refresh could write over a new login or a logout: repaired in core 42b38ab6. Two follow-ups are in todo 040."
---

# 030: The Antigravity quota probe refreshes a token with no lock and does not store it

The line numbers are for plugins `e767ecbb`.

## Problem

When the host gives no login, the quota probe of the Antigravity plugin reads the
stored one. If its access token is expired, it calls `refreshTokens` directly
(`ma-llm-antigravity-plugin/session-info.ts:152-161`). It uses the new token for
the probe and then drops it:

1. It takes no refresh lock, so it goes around the repair of
   [018](018-oauth-refresh-lock.md).
2. It does not write the new token to the store. The next request or probe does
   the same refresh again.

## Why it matters

Each session with an expired token sends its own refresh. If the provider gives a
new refresh token in the reply, the probe loses it, and the stored one can become
invalid. Then the user must log in again.

## Present state

No work started. A comment in `oauth-login.ts` says that a reply normally has no new
refresh token. So the loss of a login is improbable, and the priority is P3.

## Measured and not measured

- By reading: the path above. The probe runs at boot, and again when a redraw finds
  data older than 60 s.
- A guess: that the provider can give a new refresh token. No capture shows it.
- Not measured: how frequently a probe finds an expired token.

## Next step

Decide between two options:

1. The probe never refreshes. With an expired token it shows no new quota data, and
   the next model request does the refresh with the lock. This is the smaller change.
2. The probe uses the locked refresh of core and stores the result. The plugin API
   must give this function first. Look at [022](022-oauth-refresh-time-limit.md) for
   the time limit.

## Done when

- A test with an expired token and a fake token server passes: option 1 sends no
  refresh request, option 2 sends one for two parallel sessions and stores the
  result.
- The status bar still starts with no error when there is no quota data.
- No test uses a real credential, and no log line has a token.

## Where it is

- No branch, no worktree and no backup, because no work started.
- Related: [018](018-oauth-refresh-lock.md), [022](022-oauth-refresh-time-limit.md).
  No idea file.
