---
project: "minimal-agent"
id: "019"
title: "The generic delta codec has no turn owner and does not see an abort"
type: finding
status: done
priority: P3
area: ["core delta-proxy", "ma-llm-generic-endpoint-plugin"]
owner: { name: Hannah, sid: "a33fb554-1b40-4e79-a176-7686b18188f8" }
landed: { core: "a1f18d14", plugins: "e670e432" }
found-by: { name: Martha, sid: "87bf6b3e-c26b-46ab-82b5-ef3b12f981a6" }
source: "Review of 016 by Martha. Raymond found the fork fault by reading. Reproduced with tests, and with the real adapter and built proxies by Brenda. Not seen with a real provider."
created-at: "2026-12-25T15:47:32-0500"
created-by: { name: Hannah, sid: "a33fb554-1b40-4e79-a176-7686b18188f8" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T15:47:32-0500"
    session: Hannah
    sid: "a33fb554-1b40-4e79-a176-7686b18188f8"
    change: created
    summary: "Written with the fix ready for review: core ae5c2e4e and 5a3b1dfb, plugins 701ca305. Not landed."
  - at: "2026-12-25T16:17:11-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: updated
    summary: "Done: core 529d48bb and a1f18d14, plugins e670e432. The follow-up in split-sse.ts is now todo 026."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: metadata
    summary: "Added the landed field."
---

# 019: The generic delta codec has no turn owner and does not see an abort

016 repaired these faults in the native transport of core. The generic codec
(`ma-llm-generic-endpoint-plugin/delta-codec.ts`) has its own copy of that logic.

## Problem

1. **No owner.** The store can remove the state of a session while its turn is
   open (more than 256 sessions). A newer turn then makes a new state. When the
   old turn ended late, it committed, reset or ended the state of the newer turn.
2. **A fork changes the session.** A parallel `:fork:` turn with no `delta.done`
   set `noDeltaDone` on the main session. The next turns then waited only a short
   time for `delta.done`.
3. **An abort is not seen.** `readDeltaSse` did not get the abort signal. If the
   body does not react to the abort, the turn stayed open until the next byte, and
   the session stayed in flight.

## Evidence

- 16 of the 17 tests in `delta-owner.test.ts` fail with the old codec.
- Brenda (sid `369de4cc-b163-40af-a63c-de9496130510`) ran 9 cases with the real
  adapter, the real watchdog and built proxies. She removed the state with
  `clearDeltaSessions`, not with 256 sessions.

| Code | Proxy v0.3.0 | Proxy `27db95d` |
| --- | --- | --- |
| Before | 7 of 9 correct | 8 of 9 correct |
| With the fix | 9 of 9 correct | 9 of 9 correct |

Brenda ran the 9 cases again after the memory repair below: 9 of 9 correct in 3 of
3 runs with each proxy.

## Fix

1. Each turn has an owner id. A turn that is not the owner changes nothing.
2. A fork does not change `noDeltaDone`.
3. `readDeltaSse` has the optional field `signal`, and the codec gives it the
   signal of the request. After a complete reply, an abort of the stream watchdog
   still waits for `delta.done`.

### Memory growth in the first version

Brenda found it in the review. One abort promise was used for the full reply, and
each `Promise.race` added a reaction to it that kept its chunk. The abort listener
also stayed after the reply. The outer signal lives for one user turn with all its
model calls, so the memory grew with each model call of the turn.

| Heap growth, 5 MB for each reply | After 10 replies | After 20 replies |
| --- | --- | --- |
| First version | 57.3 MB | 114.5 MB |
| Repaired | 0.1 MB | 0.1 MB |

Now one listener wakes only the present race, and it goes away at each end of the
reader. Tests count the listeners after a normal end, an error, a cancel, a user
abort, the idle limit and the post-stop close.

## Follow-up, not repaired here

- Now todo 026. `split-sse.ts:115` and `:300` (core): `cancelWake` has the same pattern in the
  native transport. Brenda measured 10.3 MB of heap growth for one reply of 30000
  small chunks. It is older than this todo. By reading, the memory is free after
  the reply ends.

## Done when

- A late end of an old turn does not change a newer turn, and a fork does not
  change the session.
- An abort ends a silent reply and frees the session.
- The reader leaves no listener on the signal, and keeps no chunk in memory.
- Core is on `main` first, then the plugin with the new core pin. The plugin does
  not type-check with an older core.
- The follow-up above is repaired, or it has its own todo.
