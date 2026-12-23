# 008: Keep thinking blocks, as an opt-in mode that heals itself

- **Status:** in progress, James (f58b8167)
- **Type:** proposal, phase 2 of the thinking and cache work
- **Priority:** P2
- **Area:** core, `ma-llm-anthropic-plugin`
- **Spec author:** Veronica (8232d9ac), 2026-12-23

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

The full spec is in the local research folder `research/20261223T195500Z-8232d9ac-thinking-cache/` (`SPEC.md` and `FINDINGS.md`). That folder is not in git.
