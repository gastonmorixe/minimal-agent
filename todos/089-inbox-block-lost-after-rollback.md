---
project: "minimal-agent"
id: "089"
title: "An Intercom inbox block is not delivered again after its turn is rolled back"
type: finding
status: done
priority: P2
area: ["ma-intercom-plugin", "core", "cli"]
owner: { name: Juan, sid: "5fa4d94e-0390-47ee-9a01-ad7995fda164" }
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of research/2027-01-01-compaction-interrupt/. Reproduced offline on 2027-01-01 by Juan (5fa4d94e), not seen live."
note: "Owner: Juan (5fa4d94e), agreed with Megan (f7e19c9f) on 2027-01-01. Two limits stay: no wake (090), and a possible replay after a crash."
landed: { core: "99b32215", plugins: "eb35c060", umbrella: "914b84dc" }
created-at: "2027-01-01T20:37:01-0500"
created-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
updated-at: "2027-01-02T06:38:37-0500"
updated-by: { name: Edward, sid: "96a39538-12cf-4448-b946-178fe52024b0" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:37:01-0500"
    session: Edward
    sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20"
    change: created
    summary: "Added from the out of scope findings of the compaction research."
  - at: "2027-01-01T22:07:19-0500"
    session: Edward
    sid: "df609c9a-dd41-4dcf-b56f-2690f8b89b56"
    change: updated
    summary: "Juan (5fa4d94e) reproduced the fault offline: added the evidence, its limits and the owner."
  - at: "2027-01-02T01:00:12-0500"
    session: Edward
    sid: "5dfe3fb8-9db9-4fcf-af0c-75ff95de649d"
    change: done
    summary: "The fix of Juan landed. Each Done when line is proved offline with the real Intercom producer in the real cli loop. The old evidence is now one shorter item."
  - at: "2027-01-02T02:18:48-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on core 48eae6b3 and plugins eb019e8c: still proved, no regression. The tool text no longer names repeated ids."
  - at: "2027-01-02T06:38:37-0500"
    session: Edward
    sid: "96a39538-12cf-4448-b946-178fe52024b0"
    change: updated
    summary: "Corrected limit 2: nothing guards against a replay after a crash, also not the tool text. Research paths are now in full."
---
# 089: An Intercom inbox block is not delivered again after its turn is rolled back

## Problem
Before the fix, the Intercom plugin moved its `seen` cursor when it made the inbox block, before the model got it. When the turn then failed or the user stopped it before a reply, the rollback removed the user message with the block. The plugin did not know this, so no later turn got those messages. The sender saw no error. The data stayed in the inbox file. [056](056-failed-message-queued-again.md) names this risk for one case, the stop of the overflow recovery. This todo is about the delivery contract, for each rollback.

## Evidence
- **Before** (Verified Offline by Juan at umbrella `0989bdac`, `research/juan-overflow-inbox/before.log:3-31`, script `research/juan-overflow-inbox/repro.ts`, local; not seen live): the cursor went to `seen: 1` with message A. After the overflow stop, A was not in the history or the editor, and the next accepted request had the new message B and not A. Rollback: `minimal-agent-cli/src/repl-live-area.ts:1413` (user abort), `:1445` (error, also after the `RecoveryGuard`).
- **After** (Verified Offline on 2027-01-02, core `99b32215`, plugins `eb35c060`, `research/2027-01-01-compaction-interrupt/reports/R4-recheck-after-089.md`): `research/2027-01-01-compaction-interrupt/scripts/R4-089-real-inbox.ts` with an overflow stop, a fatal error and Esc. Each time `seen` stayed 0, the next accepted request had A and B one time, and the request after it had no second copy. Tests in the repos: `minimal-agent-plugins/ma-intercom-plugin/empty-reply.integration.test.ts` (run, 2 pass), `minimal-agent-plugins/ma-intercom-plugin/handlers.test.ts:222` and `minimal-agent-core/src/agent/agent.turn-attachments.test.ts:160` (read, not run).
- **Limits that stay:** (1) No wake: after a rollback the mail waits for the next turn, which belongs to the recovery policy ([090](090-overflow-recovery-policy.md)). (2) A possible replay after a crash: a normal rollback does not deliver a message two times (proved by script), but a crash before the confirmation gives the same message ids again (run), and so does a crash before a gap closes (code reading). Nothing guards against this replay: no code checks for a repeated id, and since plugins `2cd320f3` the tool text of `IntercomInbox` no longer tells the model that an id can come again (`minimal-agent-plugins/ma-intercom-plugin/manifest.json:111`). **Recheck on 2027-01-02, second landing** (core `48eae6b3`, cli `44dfa71`, plugins `eb019e8c`, `research/2027-01-01-compaction-interrupt/reports/R5-recheck-after-052.md`): same script, 4 cases, 0 failed checks. Also different: a body above 16 KiB now shows its start and how to read the rest (`minimal-agent-plugins/ma-intercom-plugin/lib/attachment-body.ts:234-244`).

## Proposal
Landed. Core tells the producer `answered` (first text or tool call, or a completed turn) or `discarded` (the block left the history): `minimal-agent-core/src/sdk/turn-input.ts:26-40`. Only `answered` moves `seen`: `minimal-agent-plugins/ma-intercom-plugin/handlers/inbox_attachment.ts:134-158`. Also new: a block has at most 64 KiB and 50 messages. A body above 16 KiB becomes `id=... (body omitted)`, and the model reads it with `IntercomInbox`, scope `recent` (`:29-56`). Related: [052](052-intercom-flood-stalls-session.md) (the size of a block), [072](072-intercom-wakes-not-merged.md) (the wakes).

## Done when
- A test rolls back a turn with an inbox block, and the next turn gets those messages again or a list that names them. **Proved.**
- A turn with a model reply does not deliver them a second time. **Proved**, in one process.
