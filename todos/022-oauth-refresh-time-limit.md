---
project: "minimal-agent"
id: "022"
title: "An OAuth refresh has no time limit and ignores a user abort"
type: finding
status: open
priority: P2
area: ["core", "provider plugins"]
found-by: { name: Hannah, sid: "f829f16b-1528-491a-a4e1-38daa71527b8" }
source: "Review of todo 018 (core 2295a546). The wait after an abort was measured with a probe. A provider that hangs was not seen in real use."
created-at: "2026-12-25T15:53:59-0500"
created-by: { name: Amanda, sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4" }
updated-at: "2026-12-25T20:19:01-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T15:53:59-0500"
    session: Amanda
    sid: "94d2b429-445b-42df-9d7f-0cf83e7844a4"
    change: created
    summary: "Added from finding W2 of the review of todo 018."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Added the part 'Where it is'."
  - at: "2026-12-25T20:19:01-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "Antigravity has a limit of 10 s now (plugins 8e4e0a6f). The other plugins are still open."
---

# 022: An OAuth refresh has no time limit and ignores a user abort

The line numbers are for core `850656fe` and for the plugins at `9bef2db7`.

## Problem

1. **No abort signal.** `buildStoredOAuthRefresh` (core
   `src/auth/auth-strategies.ts:513-515`) gives only `networkClient` to
   `refreshCredential`. The type `OAuthCredentialRefreshContext`
   (`plugin-api/src/llm/provider-plugin.ts:637`) has no `signal`, and
   `ProviderAuth.refresh` (`plugin-api/src/llm/provider-auth.ts:40`) takes no
   argument.
2. **No time limit.** Core sets none, and the network client has no default.
   See the table for the plugins.
3. **Other sessions wait.** Since todo 018, a refresh holds the lock of its
   credential. If the request hangs, each other session with that credential
   waits up to 30 s (`REFRESH_LOCK_WAIT_MS`,
   `src/auth/credential-refresh-lock.ts:22`). `acquireLock` takes no signal, so
   a user abort does not stop this wait.

| Plugin | Refresh request | Time limit | Reads `ctx.signal` |
| --- | --- | --- | --- |
| anthropic | `oauth-login.ts:237` | none | no |
| antigravity | `oauth-login.ts:203` | 10 s, since plugins `8e4e0a6f` | yes |
| openai | `auth.ts:318` | none | yes |
| grok | `oauth-login.ts:407` | none | yes |
| clinepass | `oauth-login.ts:409` | none | yes |
| opencode-go | `oauth-login.ts:363` | 15 s | no |
| opencode-zen | `oauth-login.ts:363` | 15 s | no |
| cursor | `auth.ts:142`, called from `oauth-login.ts:267` | none | no |

Core gives no signal, so "yes" has no effect at this time.

## Evidence

- Probe of the reviewer: a lock wait of 3 s with an abort after 200 ms. The turn
  ended after 3004 ms, not after 200 ms.
- The table comes from the code. No request that hangs was tested.

## Proposal

1. Add an optional `signal` to `OAuthCredentialRefreshContext` and to
   `ProviderAuth.refresh`. Old plugins and hosts must continue to work.
2. Core makes the signal from the turn signal and a time limit. Then each plugin
   that reads `ctx.signal` gets the two. Use it in the other plugins too.
3. Give the turn signal to the callers: `src/llm/transport/auth-refresh.ts:137`
   and `src/agent/run-compact.ts:1058`.
4. Give the signal to `acquireLock`, so that an abort ends the wait.
5. Keep the time limit shorter than the 30 s lock wait and the 120 s age limit
   of the lock.

**Decide first:** can a user abort stop a request that was already sent? The
provider can use the refresh token while the client drops the reply. Then the
new token is lost, and the user must log in again. A safe option is: an abort
ends the wait of the turn, but the request continues to its time limit and
stores its result.

## Done when

- A test with a token server that never replies ends in the time limit, and a
  second session continues.
- A test with an abort during the lock wait ends the turn immediately.
- An abort during the request loses no new token.
- No test uses a real credential, and no log line has a token.

## Where it is

- No branch, no worktree and no backup, because no work started.
- The core commit `850656fe` in this file is an old copy. On main it is `99d4cffa`.
- The Antigravity quota probe uses the refresh of core since
  [030](030-antigravity-probe-refresh.md).
- The wait for the refresh lock also keeps the process alive for up to 30 s after the
  work is done. An abort or the end of the process must stop this wait.
- Related: [040](040-refresh-merge-and-retry.md).
