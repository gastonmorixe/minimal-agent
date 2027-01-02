---
project: "minimal-agent"
id: "097"
title: "The spawn tool says that no type gets all tools, but Intercom is always off"
type: finding
status: open
priority: P3
area: ["ma-sub-agents-plugin"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of the lead session ef09d7de on 2027-01-01, about 20:20 EST: a sub-agent raised a blocker. Cause by code reading."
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

# 097: The spawn tool says that no type gets all tools, but Intercom is always off

## Problem

The description of the spawn tool promises the lead that a sub-agent with no type gets all its tools. A lead then gave a sub-agent a task with Intercom. The sub-agent answered: "the tools IntercomPeers and IntercomSend are not in my tool list". The code is right, and the description is not.

## Evidence

- **Status:** Verified Live for the blocker (lead's report). The cause is code reading at plugins `4396af2a`.
- **The text:** "`planner` and no type get all your tools." (`minimal-agent-plugins/ma-sub-agents-plugin/manifest.json:79`). The table in `minimal-agent-plugins/ma-sub-agents-plugin/README.md:198` says the same.
- **The code:** the plugin `intercom` is off for each sub-agent, with the reason in the comment: a sub-agent must not message real peers (`minimal-agent-plugins/ma-sub-agents-plugin/lib/spawn-plan.ts:55-63`, `:322`). `minimal-agent-plugins/ma-sub-agents-plugin/README.md:231` says this, but a model does not read the README.

## Proposal

Correct the description, not the code. A change of a tool description also changes the request goldens in `minimal-agent-plugins/tests/request-golden/goldens/`.

## Done when

- The description names the tools that no sub-agent gets, and says that the lead must send Intercom messages itself.
- A test compares the description with `SUBAGENT_DISABLED_PLUGINS`, or each new entry there has a check for the text.
- Related: [096](096-mailbox-peers-no-labels.md) (the mailbox, which sub-agents use in place of Intercom).
