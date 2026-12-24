---
project: "minimal-agent"
id: "008"
title: "Keep thinking blocks, as an opt-in mode that heals itself"
type: proposal
status: in-progress
priority: P2
area: ["core", "ma-llm-anthropic-plugin"]
owner: { name: James, sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12" }
spec-author: { name: Veronica, sid: "8232d9ac-6415-47f5-be44-e09a3d1149f8" }
source: "Author of the spec."
note: "Phase 2 of the thinking and cache work."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-23T19:37:52-0500"
updated-by: { name: Shirley, sid: "c45d3426-7132-4149-bff9-51bea2746097" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T16:00:20-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: created
    commit: "cebf73a"
    summary: "Added the spec by Veronica. Status: in progress, James."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
  - at: "2026-12-23T19:37:52-0500"
    session: Shirley
    sid: "c45d3426-7132-4149-bff9-51bea2746097"
    change: updated
    summary: "Added the Progress section: what is built in James's worktree, the findings of the reviews and live probes, and why it is not in main yet. Lead session of the work (continues Veronica 8232d9ac)."
---

# 008: Keep thinking blocks, as an opt-in mode that heals itself

## Background

Phase 1 (the cache anchor marker) landed in umbrella `c94a2eb`. Veronica reports that the cost of the 17-request test went from $7.27 to $2.77.

## Proposal

1. Permit keep only for an explicit list of Claude 5.x models. Never for 4.x.
2. Save the mode and each fallback in the session. Restore them on resume, fork and sub-agent start.
3. When a session that was saved in strip mode resumes in keep mode, remove the old thinking one time. After that, only append.
4. Send no thinking blocks in a compaction request.
5. When the API rejects the thinking history, use a ladder of fallbacks: `drop_block`, then strip with the anchor, then remove all old thinking, then compact, then pause with the checkpoint kept. Each step happens one time per session and writes one log line.
6. After a compaction, try keep again one time. Wait longer after each failure.

A removed block must never come back, and no block between two kept blocks can be absent.

## Done when

- Each step of the ladder has a fault test with a real error body. The loop continues, and the next request is legal.
- Tests cover resume, fork, a session from strip mode, and the compaction request.

## Progress (2026-12-23 19:37 EST)

Not in main. All work is local in the worktree `ma_WT-thinking-cache-p2` (branch `thinking-cache-p2`), rebased on umbrella `8e8f289`. Nothing is pushed.

Built (core 9 commits, plugins 5, cli 1):

- Version gate: capability `thinkingHistoryKeep`, true only on the explicit 5.x caps objects. Ad-hoc or unknown model ids and Fable 5 / 5.1 get false.
- Compaction requests send no `thinking` and no `redacted_thinking` blocks, and no empty text block.
- A `thinking_policy` session record. Resume, fork and sub-agent start restore it. The strip-to-keep cut is saved as `keepFromAssistantIndex` and reset on compaction, rewind and history edit.
- The plugin strip heal sends a `thinkingStripped` signal. Only core latches strip (reason `provider-healed`) and saves it.
- Ladder: keep, then strip, then strip_all, then pause. At most one resend per step (2 per turn). One record and one `cache.thinking-fallback` event per step. It runs only in keep mode and never changes the request `thinking` field.
- Re-probe of keep after a compaction, with a doubling wait.
- Automatic retry after the strip_all pause: 30 s, 2 m, 10 m, cap 30 m, 4 tries, saved across a restart.

Live probes (Opus 5.6 and 5.5, adaptive thinking): `thinking: {type: "disabled"}` is a 400 on 5.6, so the ladder never turns thinking off. Removing all thinking, also before a `tool_use`, is a 200 on 5.5 and 5.6. The real 400 bodies (bad signature, missing signature, bad `redacted_thinking` data) are test fixtures.

Why it is not in main:

1. The last review (A25) failed the automatic retry on four points. An abort during the wait burns one try. The pause text shows the raw error, not "automatic retries exhausted". The wait is not clamped, so a clock jump can wait for days or skip the wait. A budget reset does not clear the saved retry time.
2. Fixing them put `agent-core.ts` at 831 lines. The limit is 810, so code must move to a helper first.
3. Each umbrella landing by another session means a new rebase, a new full gate and a wait for CI.
4. The live keep run is blocked: `anthropic-plan-oauth-4` is at its 5-hour limit until about 04:50 UTC, oauth-3 has an expired refresh token, oauth-1 and oauth-2 give 403. This does not block the landing: keep stays opt-in, and the default strip path was tested live in phase 1. The live run is a report after the landing.

Next: fix the four points and the line limit, one more review, the full root gate, then land (core, `pins:core`, plugins, cli, web, umbrella). Then the live keep run and the resume of a strip session under keep.

The full spec is in the local research folder `research/20261223T195500Z-8232d9ac-thinking-cache/` (`SPEC.md` and `FINDINGS.md`). That folder is not in git.
