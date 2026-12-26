---
project: "minimal-agent"
id: "008"
title: "Keep thinking blocks, as an opt-in mode that heals itself"
type: proposal
status: done
priority: P2
area: ["core", "ma-llm-anthropic-plugin"]
owner: { name: James, sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12" }
spec-author: { name: Veronica, sid: "8232d9ac-6415-47f5-be44-e09a3d1149f8" }
source: "Author of the spec."
note: "Phase 2 of the thinking and cache work."
landed: { core: "3b065683", plugins: "54e39f25", cli: "d245b1db", umbrella: "eb94652" }
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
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
  - at: "2026-12-23T22:33:00-0500"
    session: James
    sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12"
    change: done
    summary: "Live keep test passed (core 3b065683, Opus 5.6 high, keep vs strip same commit: requests 2..17 keep $1.5161 vs strip $2.6225, no 400, no ladder step). Todo 008 done; default stays strip."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: metadata
    summary: "Added the landed field. Corrected the text about 010, which is rejected."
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

## Progress (2026-12-23 22:33 EST)

DONE. Phase 2 landed in umbrella `eb94652`; the live keep test passed on 2026-12-24 (see the table below).

Landed:
- Core `3b065683`, plugins `54e39f25` + pin refresh `af04d733`, cli `d245b1db` + pin refresh `8d50a7f`, web pin refresh `fecdb3f` (no Phase 2 code in web; its previous commit is upstream `3c118bb7`). Umbrella landing `eb94652`.
- Root `bun run check` on these commits: exit 0 (core 7034 pass / 6 skip, plugins 11564 pass / 32 skip, cli 5779 pass / 7 skip, web 281 pass and 16 Playwright e2e pass; 0 fail everywhere).

## Live keep test (2026-12-24, core `3b065683`, Opus 5.6, effort high, credential anthropic-plan-oauth-4)

Same commit, same prompt (16 `cat` calls, one read-only file list), two runs: keep first, then strip. Check request on
haiku-5-5 "say ok" -> OK, no 429. Keep: session `cf4a5574-527b-4b00-8be7-851af7d3dc9d`, net-dbg
`1798082880345-...-cf4a5574-527b-4b00-8be7-851af7d3dc9d`. Strip: session `b33c9c60-b2c2-4b24-9577-b8a791d0d31c`,
net-dbg `1798082955031-...-b33c9c60-b2c2-4b24-9577-b8a791d0d31c`. Both 17 requests, all HTTP 200, no 400, no
ladder step, no policy record in strip, one `thinking_policy` keep record in keep. Keep sent up to 25 thinking blocks,
strip never more than 2.

| n | keep cost | strip cost | keep cw | strip cw | keep cr | strip cr |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.2520 | 0.0586 | 31219 | 6424 | 0 | 24796 |
| 2 | 0.0521 | 0.0498 | 4598 | 4598 | 31219 | 31220 |
| 3 | 0.0425 | 0.0419 | 3843 | 3714 | 35817 | 35818 |
| 4 | 0.0531 | 0.0858 | 4802 | 8326 | 39660 | 35818 |
| 5 | 0.0316 | 0.0736 | 2161 | 7114 | 44462 | 39320 |
| 6 | 0.0791 | 0.1065 | 7938 | 10054 | 46623 | 44012 |
| 7 | 0.0749 | 0.1464 | 7404 | 15756 | 54561 | 45952 |
| 8 | 0.0769 | 0.1473 | 7317 | 14865 | 61965 | 53743 |
| 9 | 0.0757 | 0.1473 | 7073 | 14860 | 69282 | 60966 |
| 10 | 0.0855 | 0.1604 | 7958 | 15404 | 76355 | 68170 |
| 11 | 0.1009 | 0.1813 | 9447 | 18107 | 84313 | 75071 |
| 12 | 0.1050 | 0.2059 | 10098 | 19992 | 93760 | 82877 |
| 13 | 0.1101 | 0.2144 | 10237 | 21242 | 103858 | 92118 |
| 14 | 0.1207 | 0.2146 | 11387 | 23138 | 114095 | 101923 |
| 15 | 0.1309 | 0.2332 | 12608 | 23853 | 125482 | 112743 |
| 16 | 0.1698 | 0.2745 | 16420 | 29562 | 138090 | 123874 |
| 17 | 0.2073 | 0.3395 | 18921 | 36076 | 154510 | 136269 |
| all | 1.7681 | 2.6811 | 173431 | 273085 | 1274052 | 1164690 |
| 2..17 | 1.5161 | 2.6225 | 142212 | 266661 | 1274052 | 1139894 |

Input 36 tokens each. Output: keep 6287 (thinking 1803), strip 13166. keep cache_read grows every request 2..17;
strip repeats at n=4 (35818, 35818). Cost at 4/20/8/0.2 USD/MTok (1h cache write).

Limits: one run of each mode on one read-only task. Strip gave more output (13054 against 6175 tokens on requests
2..17), so a part of the difference is chance. No rejection occurred, so the ladder and the automatic retries are
tested only with simulated errors, not live. A live resume under keep was not run.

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


Not tested: live resume under keep; live ladder/retry rejection paths (only simulated errors). Todo 010 was rejected on 2026-12-25, so the default stays strip.

New finding while building: todo 015 (a failed partial write in `session-store.ts` can join the next record to the torn line; older than Phase 2).

The full spec is in the local research folder `research/20261223T195500Z-8232d9ac-thinking-cache/` (`SPEC.md` and `FINDINGS.md`). That folder is not in git.
