---
project: "minimal-agent"
id: "009"
title: "Sort cache misses by cause and report them quietly"
type: proposal
status: done
priority: P3
landed: { core: "f759ff35", plugins: "0526e94d", cli: "6d29f5b" }
area: ["core"]
owner: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
spec-author: { name: Veronica, sid: "8232d9ac-6415-47f5-be44-e09a3d1149f8" }
source: "Author of the spec."
note: "Phase 3 of the thinking and cache work. The intended strategy is recorded and logged only, not saved or applied."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T18:36:05-0500"
updated-by: { name: Gary, sid: "bdf965f5-82d5-48a0-926c-0c627d353460" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T16:00:20-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: created
    commit: "cebf73a"
    summary: "Added the spec by Veronica."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
  - at: "2026-12-23T18:23:00-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: done
  - at: "2026-12-23T18:36:05-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: done
    commit: "f759ff35"
    summary: "Sergio's text-vs-behavior block fixed: the docs and comments now say the intended strategy is recorded and logged only, never saved or read. A non-thinking fixable cause no longer gets the keep_thinking_history label. Core f759ff35, plugins 0526e94d, cli 6d29f5b, pins refreshed in plugins 672f4a0b, cli 2760ede, web 0824734."
---

# 009: Sort cache misses by cause and report them quietly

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

## Result (2026-12-23)

- Core: `plugin-api/src/types/cache-break.ts` adds `CACHE_DID_SUMMARY`, `CacheMissCategory`, `CacheSummaryMiss` and `CacheSummaryPayload`. Commits `14e1daf2` (contract) and `c6c9ea80` (changelog), branch `todo-009`.
- Plugins: `ma-cache-plugin/summary.ts` (`classifyMiss`, `CacheSummaryTracker`, `summaryText`, `STRATEGY_AFTER = 3`, `realCostUSD = 0.5`), `summary.test.ts` (one test for each row of the table, plus a long-session test of one summary), `start.ts` (one tracker for each session, one bus event and one diagnostic at 1, 3, 10, 30, ... misses, per-turn `prefix_changed` and `server_miss` diagnostic lines go to info), `prompts/strategy.md`, README, CHANGELOG. `ma-acp-plugin/diag-notices.ts` adds `cache.summary`: a warning only when `loud`, one time for each `topCause` on a connection. Commits `a6dc188f` and `47a2882f`, branch `todo-009`.
- CLI: `src/ui/status/cache-summary-row.ts` and its test, wired into `src/startup/live-repl.ts` in place of the per-break rows; CHANGELOG. Commit `49e6d40`, branch `todo-009`.
- Gates after the rebase on origin/main: core `bun run check` exit 0 (6914 pass, 6 skip, 0 fail); plugins exit 0 (11277 pass, 32 skip, 0 fail); cli exit 0 (5776 pass, 7 skip, 0 fail).
- The proposal table above says "Save it" after 3 fixable misses. That is NOT
  built: the plugin records and logs the intended strategy only (never a
  thinking label for a non-thinking cause), and nothing saves or applies it.
  Saving and applying it is a follow-up; Sergio blocked the first commit on
  this text-vs-behavior gap and it is fixed.
- Limits: the summary counts `cache.didBreak` events only. It does not count the Phase 2 `cache.thinking-fallback` events, which core `main` does not emit yet. `cache.didBreak` bus events and `cache.break` diagnostics are still sent for each break (the full diagnostics stay). The `keep_thinking_history` strategy change is a log line and a field only; core does not read it yet. No live long-session test ran.
