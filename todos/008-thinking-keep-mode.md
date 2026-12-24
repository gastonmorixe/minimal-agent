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
updated-at: "2026-12-23T22:17:57-0500"
updated-by: { name: James, sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12" }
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
  - at: "2026-12-23T17:28:44-0500"
    session: James
    sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12"
    change: updated
    summary: "Added Phase 2 changelog entries in core, plugins and the umbrella; status stays in-progress until landing."
  - at: "2026-12-23T22:07:56-0500"
    session: James
    sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12"
    change: updated
    summary: "Phase 2 landed (core 3b065683, plugins 54e39f25, cli d245b1db, web 3c118bb7). Rewrote Progress for the landed state; the live keep test is open, so status stays in-progress."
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

## Progress (2026-12-23 22:07 EST)

Landed in the umbrella as todo 008 Phase 2. Built and tested; the live keep test is open.

Landed:
- Core `3b065683`, plugins `54e39f25` + pin refresh `af04d733`, cli `d245b1db` + pin refresh `8d50a7f`, web pin refresh `fecdb3f` (no Phase 2 code in web; its previous commit is upstream `3c118bb7`).
- Root `bun run check` on these commits: exit 0 (core 7034 pass / 6 skip, plugins 11564 pass / 32 skip, cli 5779 pass / 7 skip, web 281 pass and 16 Playwright e2e pass; 0 fail everywhere).

Built (what is in the landed commits):

- Version gate: capability `thinkingHistoryKeep`, true only on the explicit 5.x caps objects. Ad-hoc or unknown model ids and Fable 5 / 5.1 get false. The default stays `strip`; `keep` is opt-in only.
- Compaction requests send no `thinking` and no `redacted_thinking` blocks. A turn that has only thinking gets the text block "(thinking omitted)" (in keep and in strip).
- A `thinking_policy` session record. Resume, fork and sub-agent start restore it. The strip-to-keep cut is saved as `keepFromAssistantIndex` and reset on compaction, rewind and history edit. A session that ran in keep before gets a cleaned policy record in strip.
- The plugin strip heal sends a `thinkingStripped` signal. Only core latches strip (reason `provider-healed`) and saves it.
- Ladder: keep, then strip, then strip_all, then pause. At most one resend per step (2 per turn). One record and one `cache.thinking-fallback` event per step. It runs only in keep mode and never changes the request `thinking` field.
- Re-probe of keep after a compaction, with a doubling wait (cap 64).
- Automatic retry after the strip_all pause: 30 s, 2 m, 10 m, 30 m (cap 30 m, limit 4), each starting from strip. The schedule and the count are saved across a restart. One `retrying` status event per wait with a 30 s heartbeat. A target switch or an abort ends the wait and gives the attempt back. After the fourth retry the turn pauses waiting with the error text saying that automatic retries are exhausted.
- The sub-agents plugin loads on an older core that has no `lastThinkingPolicy` export, and inherits strip from a failure-latched lead.

Reviews: A25 (FAIL on 4 points), round 2 (state FAIL / loop FAIL, 1 blocker: no heartbeat during the ladder wait), round 3 PASS on core 3932a30b + af44b84f; fixes are in the landed commits. Known accepted changes: remote compaction sends "(thinking omitted)" for a turn that has only thinking; a session that ran in keep before gets a cleaned policy record in strip.

Live probes (Opus 5.6 and 5.5, adaptive thinking): `thinking: {type: "disabled"}` is a 400 on 5.6, so the ladder never turns thinking off. Removing all thinking, also before a `tool_use`, is a 200 on 5.5 and 5.6. The real 400 bodies (bad signature, missing signature, bad `redacted_thinking` data) are test fixtures.

Open: the live keep test (phase 2 keep run against strip on the same commit). `anthropic-plan-oauth-4` is at its 5-hour limit until about 04:50 UTC; oauth-3 has an expired refresh token; oauth-1 and oauth-2 give 403. Plan: `/tmp/phase2-live-keep-plan.md` (local, not in git) and analyzer `/tmp/phase2-live-analyze.py`. Run it after the landing.

Not tested: the live keep run itself (no free credential yet). Todo 010 stays blocked by 008 (and 009); 008 is marked done only after the live keep test passes.

New finding while building: todo 015 (a failed partial write in `session-store.ts` can join the next record to the torn line; older than Phase 2).

The full spec is in the local research folder `research/20261223T195500Z-8232d9ac-thinking-cache/` (`SPEC.md` and `FINDINGS.md`). That folder is not in git.
