---
project: "minimal-agent"
id: "096"
title: "A sub-agent cannot find a peer by the label that the lead gave it"
type: proposal
status: open
priority: P3
area: ["ma-sub-agents-plugin"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of the lead session ef09d7de on 2027-01-01: a sub-agent raised a blocker for this. Code reading."
created-at: "2027-01-01T20:37:01-0500"
created-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
updated-at: "2027-01-01T20:37:01-0500"
updated-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:37:01-0500"
    session: Edward
    sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20"
    change: created
    summary: "Added from the out of scope findings of the compaction research."
---

# 096: A sub-agent cannot find a peer by the label that the lead gave it

## Problem

A lead names its sub-agents with labels, and a task text can say "send it to D3". The `peers` action of `SubAgentsMailbox` shows only the id, the role and the state. With several peers of one role, the sub-agent cannot know which id is "D3". It must stop and ask the lead.

## Evidence

- **Status:** Verified Live for the blocker (lead's report). The rest is code reading at plugins `4396af2a`.
- **On purpose:** `minimal-agent-plugins/ma-sub-agents-plugin/lib/peers.ts:4-8` says that the list never shows text that a model wrote, such as `label` and `task`. The row has 4 fields (`:20-25`, `:54-59`), and a custom type shows as `custom`.
- **Advice of today:** "If multiple peers share a role or the id is unclear, send a blocker to lead. Do not guess an id." (`minimal-agent-plugins/ma-sub-agents-plugin/lib/peers.ts:73-76`).
- **Caller:** `minimal-agent-plugins/ma-sub-agents-plugin/handlers/mailbox.ts:164-174`.

## Proposal

No design here. This changes a safety decision, so decide first: show a label in a safe form, or keep the rule and tell the lead (in the spawn tool text) to write peer ids in a task.

## Done when

- A sub-agent can find the peer that its task names with no blocker, or the spawn tool text tells the lead that labels are not visible to peers.
- A test covers two peers of the same role.
