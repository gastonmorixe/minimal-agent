---
project: "minimal-agent"
id: "100"
title: "The checkpoint text grows at each compaction and has no size limit"
type: finding
status: open
priority: P3
area: ["core compact", "ma-turn-recovery-plugin"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "New fault in the live test L1 of research/2027-01-01-compaction-interrupt/ (section 4, item 6)."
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

# 100: The checkpoint text grows at each compaction and has no size limit

`R/` is `research/2027-01-01-compaction-interrupt/`, which is local and not in git.

## Problem

Each summary takes the old checkpoint and adds to it. It copies each user prompt word for word, also the ones that are complete. So the checkpoint only grows, each turn pays for it, and the user waits longer for the next summary.

## Evidence

- **Status:** Verified Live, one session, 8 compactions. Core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`. Report: `R/reports/L1-live-repro.md`.
- **Size:** 1403, 2392, 3501, 6221, 7269, 8806, 9979, 10191 characters (`summaryChars` in `R/live/L1-join.txt:44-579`).
- **Time of the request:** 3.5 s for the first and 19.0 s for the last, but not longer each time (13.4 s for the second). The history was also different each time, so the size is not proved as the only cause. Not tested: if the growth stops in a longer session.
- **Prompt:** `minimal-agent-plugins/ma-turn-recovery-plugin/prompts/compact-summary-system.md:17-19` asks for a word for word copy of the user constraints. It gives no size limit and no rule to drop completed prompts.

## Proposal

No design here. [058](058-summary-input-loses-goal.md) needs the old checkpoint to stay, so a limit must not drop the goal. [086](086-summary-request-no-limits.md) is about the output limit of the request, and [070](070-repeated-compact-not-merged.md) is about two checkpoints in one history.

## Done when

- After many compactions of one session, the checkpoint stays below a known size, and the goal and the open tasks are still in it.
- A completed prompt does not stay word for word in each later checkpoint.
