---
project: "minimal-agent"
id: "101"
title: "Intercom shows message times in UTC on a screen with local times"
type: finding
status: open
priority: P3
area: ["ma-intercom-plugin"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "New fault in the live test L1 of research/2027-01-01-compaction-interrupt/ (section 4, item 9)."
created-at: "2027-01-01T20:51:15-0500"
created-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
updated-at: "2027-01-01T20:51:15-0500"
updated-by: { name: Edward, sid: "fa247b4f-48c2-46a3-b672-20a0523485cc" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:51:15-0500"
    session: Edward
    sid: "fa247b4f-48c2-46a3-b672-20a0523485cc"
    change: created
    summary: "Added from the live results of the compaction research."
---

# 101: Intercom shows message times in UTC on a screen with local times

`R/` is `research/2027-01-01-compaction-interrupt/`, which is local and not in git.

## Problem

The box of an Intercom message shows its send time in UTC, with no zone name. The prompts on the same screen have the local time. So a message that came now looks hours old or hours in the future.

## Evidence

- **Status:** Verified Live. Boxes showed `01:35:00` at 20:35 EST (`R/live/L1-join.txt:379-388`, report `R/reports/L1-live-repro.md`, S4).
- **Cause, by code reading (plugins `4396af2a`):** the plugin cuts the time out of the ISO text, which is UTC: `minimal-agent-plugins/ma-intercom-plugin/lib/render.ts:526-529`. The cli prints that text as it is (`minimal-agent-cli/src/ui/command-notice.ts:111`).
- **Same cut, not seen live:** the inbox display (`minimal-agent-plugins/ma-intercom-plugin/lib/render.ts:275`) and the peer activity rows (`minimal-agent-plugins/ma-intercom-plugin/lib/service.ts:460`).
- **Test of today:** `minimal-agent-plugins/ma-intercom-plugin/lib/render.test.ts:312` expects the UTC time.

## Proposal

No design here. It is not part of [071](071-intercom-box-in-summary.md): that one is about where the box lands, and this one occurs for each message, also with no compaction.

## Done when

- The time of a message on the screen is in the local time zone, the same as the times of the prompts.
- A test sets a zone that is not UTC and checks the time in the box and in the inbox display.
