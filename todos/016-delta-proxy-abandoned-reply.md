---
project: "minimal-agent"
id: "016"
title: "An abandoned reply keeps the delta session in flight"
type: finding
status: open
priority: P3
area: ["core delta-proxy transport"]
found-by: { name: Mateo, sid: "5ad95f33-fe98-4086-bada-1886cf8343f0" }
source: "Finding A3 of the code review of the native delta proxy. Reproduced with a fake transport, not with a real provider plugin."
created-at: "2026-12-24T17:00:35-0500"
created-by: { name: Mateo, sid: "5ad95f33-fe98-4086-bada-1886cf8343f0" }
updated-at: "2026-12-26T00:03:59-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-24T17:00:35-0500"
    session: Mateo
    sid: "5ad95f33-fe98-4086-bada-1886cf8343f0"
    change: created
    summary: "Added from the code review of the native delta proxy. No installed provider plugin was found that can cause it."
  - at: "2026-12-25T15:41:51-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "Partly done in core ca3b0271: the gzip cancel, an owner id for each turn, and a debug line for a fork. Open: a reply that nobody reads or cancels, on an open socket, keeps the session in flight. A takeover was rejected, because it can lose a live reply."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Added the part 'Where it is'."
  - at: "2026-12-26T00:03:59-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "The old worktree is removed. Its code and tests are on main."
---

# 016: An abandoned reply keeps the delta session in flight

## Problem

`withDeltaProxyTransport` (core `src/network/delta-proxy-transport.ts`) sets
`inFlight` before a request. The background reader of the reply clears it at its
end: `delta.done`, the end of the body, an error, the grace after the reply, a
cancel, or an abort. If none of these comes, `inFlight` stays true. Each later
turn is then a fork with the full history. The replies are correct, but there is
no speedup, and there is no message about it.

## Evidence

A fake proxy that sends headers and then nothing, with the socket open:

| Consumer | `inFlight` after 50 ms |
| --- | --- |
| Does not read and does not cancel | true |
| Cancels before the first byte, no content encoding | false |
| Cancels before the first byte, `content-encoding: gzip` | true |

In the gzip case, `openPlaintextDeltaReader` waits for the first bytes and does
not see the cancel.

The code of the Chat adapters in `minimal-agent-plugins` was read. Each one gives
the body to `parseSse`, which cancels when the consumer stops, and passes the
abort signal of the attempt. `parseSse` cannot cancel while it waits for the first
byte, so there an abort comes first, and the abort ends the read. Tests in
`canonical-send.delta-proxy.test.ts` show that a stop, a user abort and a
watchdog limit each clear `inFlight`. So only a different adapter can cause the
problem: one that gets a good reply and then leaves it, or one that passes no
signal.

## Proposal

1. Make the cancel also stop the wait for the first bytes in the gzip case.
2. For a reply that nobody reads, do not use a time limit alone: a slow model can
   be silent for minutes, and a reset would let two turns use one state. Give each
   turn an owner id first, so that a late end of the old turn cannot change the
   state of the new one. Then a new turn can take the state and cancel the old
   reply.
3. Until then, write a debug line when a turn becomes a fork because of
   `inFlight`.

## Done when

- The two rows with `true` above are `false`, or the next turn takes the state.
- A late end of an old reply does not change the state of a newer turn.
- Two parallel turns of one session still do not share a prefix.

## Where it is

- On main: core `ca3b02718250a3e9e923ea14e9a510cef834ea1a` and the test
  `8e5d88c24a3dbe9fb63fd1affcf800cd667adc42`.
- Open: a reply that nobody reads or cancels. No work started on it.
- No worktree. `ma_WT-todo-016` was removed on 2026-12-25, its code and tests are on main.
- Backup of the old copies:
  `~/Projects/data-backup/ma-worktree-bundles/todo-016-core-every-commit.bundle`.
