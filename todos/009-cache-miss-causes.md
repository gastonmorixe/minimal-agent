# 009: Sort cache misses by cause and report them quietly

- **Status:** open, not started
- **Type:** proposal, phase 3 of the thinking and cache work
- **Priority:** P3
- **Area:** core
- **Spec author:** Veronica (8232d9ac), 2026-12-23

## Problem

Each cache miss gives a warning in its turn. The user cannot see which misses are our fault, and the warnings hide the important ones.

## Proposal

| Cause | Action |
| --- | --- |
| Ours, and we can fix it (old history changed, a marker was not sent) | Change the strategy after repeated evidence, for example 3 misses with the same cause. Save it. One log line. |
| Ours, but expected (model switch, compaction, new tools or system prompt) | Accept. Info line only. |
| Not ours (expired, evicted, server fault) | Accept. Record it quietly. |
| Unknown | Accept. Keep the full diagnostics. One summary notice. |

- Replace the warning of each turn with one summary, for example "Cache: 18 misses in the last hour, about $40, cause thinking_older_entry".
- Show a loud notice only when the cause is ours and the cost is real.
- Keep the server reason, the changed index, the missed tokens and the cost.
- A miss is a cost, never an error. Never send a request again because of a miss.

## Done when

- A test for each row of the table gives the correct action.
- A long session with many misses shows one summary, not one warning for each turn.
