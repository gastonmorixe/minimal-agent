---
project: "minimal-agent"
id: "092"
title: "Decide if the new retry limits are approved exceptions to the no limit rule"
type: proposal
status: open
priority: P2
area: ["core", "core compact"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of research/2027-01-01-compaction-interrupt/. Code and changelog reading, not run."
note: "Needs a decision of the user."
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

# 092: Decide if the new retry limits are approved exceptions to the no limit rule

## Problem

`minimal-agent-core/AGENTS.md:259` says: "No round or retry cap exists; do not add one." The user kept that rule on 2026-12-28 ([048](048-retry-limit-no-end-message.md): "i'd keep it for now"). Core `49b1a756` (2027-01-01) added limits. No approval was found in the commit message, the two changelogs, `todos/`, or a search of `research/` for the new code names. Session transcripts were not searched.

## Evidence (core `8d0333f9`)

- **3 retries, wider use:** `minimal-agent-core/src/llm/transport/retry-policy.ts:81`. The limit is from [004](004-limit-unknown-provider-error-retries.md), for unknown provider codes. It now also stops a reply that the server closed with no answer (`minimal-agent-core/plugin-api/src/llm/openai-chat-end.ts:56`) or in a tool call (`minimal-agent-core/src/llm/codec/stream-assembler.ts:583`). Then the turn waits.
- **2 retries, new:** a summary with a bad end, `minimal-agent-core/src/agent/run-compact-summary-end.ts:36`.
- **8 failures, older:** a summary with transient faults, `minimal-agent-core/src/agent/run-compact.ts:273`, from core `9e6b0234` (2026-11-30). New on 2027-01-01: later automatic rounds get one try, with pauses of 5 to 60 minutes.
- **Still no limit:** a lost connection and a reply with no content (`minimal-agent-core/docs/CHANGELOG.md`, entries `2026-12-31-sure-end-retry-limit` and `2026-12-31-chat-no-end-mark`).

## Proposal

Question for the user: keep these limits as exceptions, or remove them? For a limit: each try can be billed and can give the same result. Against it: a turn that nobody watches stops and waits.

## Done when

- The decision is in this file, and `AGENTS.md` and the code say the same.
