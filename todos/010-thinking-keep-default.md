---
project: "minimal-agent"
id: "010"
title: "Make keep the default thinking mode for Claude 5.x"
type: proposal
status: rejected
priority: P3
area: ["core"]
spec-author: { name: Veronica, sid: "8232d9ac-6415-47f5-be44-e09a3d1149f8" }
source: "Author of the spec."
note: "Rejected by Tommy: default stays strip. Keep remains opt-in via --thinking-history keep, MINIMAL_AGENT_THINKING_HISTORY=keep, or config.jsonc, with a TUI reminder on repeated thinking-strip cache misses for keep-capable models."
created-at: "2026-12-23T16:00:20-0500"
created-by: { name: Amy, sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1" }
updated-at: "2026-12-25T14:57:51-0500"
updated-by: { name: Debra, sid: "30728083-7109-4442-8d2a-c5741b5acb51" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T16:00:20-0500"
    session: Amy
    sid: "3f90afc5-6087-496e-9e95-4edaa7c9cfd1"
    change: created
    commit: "cebf73a"
    summary: "Added the spec by Veronica. Status: blocked by 008 and 009."
  - at: "2026-12-23T17:05:47-0500"
    session: Gary
    sid: "bdf965f5-82d5-48a0-926c-0c627d353460"
    change: metadata
    summary: "Added this frontmatter. Moved the Status, Type, Priority, Area and Found by lines into it. The text of the spec did not change."
  - at: "2026-12-23T22:33:12-0500"
    session: James
    sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12"
    change: updated
    summary: "Changed status from blocked to open: 008 and 009 are done. The default stays strip; the conditions of this todo (long live test on Opus 5.6 and Sonnet 5.6) are not met. The user decides if that test runs."
  - at: "2026-12-25T14:57:51-0500"
    session: Debra
    sid: "30728083-7109-4442-8d2a-c5741b5acb51"
    change: rejected
    summary: "Rejected per Tommy's decision: default stays strip and keep stays opt-in (--thinking-history keep, MINIMAL_AGENT_THINKING_HISTORY=keep, or config.jsonc). Added a TUI reminder when repeated thinking-strip cache misses happen in strip mode on a keep-capable model."
---

# 010: Make keep the default thinking mode for Claude 5.x

## Proposal

Change the default from strip to keep for Claude 5.x only. Claude 4.x and other providers stay on strip. An explicit flag, environment value or config value still wins.

## Conditions before the change

- 008 and 009 are on `main` and their tests pass. Done: 008 landed in umbrella `eb94652`, 009 landed earlier.
- Open, not met: the long live test below. With 008 and 009 done, the status is open; the user decides if the live test runs.
- A long live test on Opus 5.6 and on Sonnet 5.6: at least 50 turns, more than 200,000 tokens, heavy and interleaved thinking, and more than 250 KB of kept signatures.
- The live test has no stop and no unexplained 400 error.

## Open question

An old 400 error came at 223 KB of signatures on a 4.8 model. Its cause is not known. The live test must show if 5.x has the same limit.

## Done when

- The default is changed, and one config key changes it back.

## Decision

Rejected by Tommy on 2026-12-25.

- The default thinking-history mode stays `strip` for all models, including Claude 5.x.
- `keep` stays opt-in through `--thinking-history keep`, `MINIMAL_AGENT_THINKING_HISTORY=keep`, or `"thinkingHistory": "keep"` in `config.jsonc`.
- Instead of changing the default, the TUI shows a reminder when repeated thinking-strip cache misses happen in `strip` mode on a model that supports `keep` (and has not latched a 400 fallback).
