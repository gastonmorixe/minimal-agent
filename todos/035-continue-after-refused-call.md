---
project: "minimal-agent"
id: "035"
title: "Continue the turn one time after the engine refused a tool call"
type: proposal
status: open
priority: P2
area: ["core", "ma-llm-generic-endpoint-plugin"]
found-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
source: "Design by Amanda in ~/Projects/ideas/mtplx-refused-call-recovery.md, point 4. The client code was read again on core 3bd22540."
created-at: "2026-12-25T19:36:27-0500"
created-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: created
    summary: "Added from the inventory of worktrees and pending work of 2026-12-25."
---

# 035: Continue the turn one time after the engine refused a tool call

**Do this one early.** The engine that can cause it is live now, and it is our daily
local model.

The line numbers are for core `3bd22540`.

## Problem

The MTPLX engine `6e05597d` refuses a tool call when the call has a parameter that
the tool does not have. It then writes a notice into the reply. If no other call is
left, the reply is only that notice, with `finish_reason: stop`.

Our client takes this as a normal end: row 13 in `src/sdk/stop-policy.ts:235`. The
agent stops in the middle of its work and waits for the next user message.

## Why it matters

An autonomous run stops with no error. The only sign is the notice in the text, so
nobody sees it until a person looks. The engine is live on port 8001 since 2026-12-25
19:16.

## Present state

No work started in `ma`. The engine sends the facts next to `finish_reason`, in
`mtplx_stats`: `tool_calls_dropped` and `tool_calls_dropped_reason`. No file in core
or in the generic endpoint plugin reads `mtplx_stats`, so the client drops them.

A narrower rule in the engine (point 1 of the design) was stopped on 2026-12-25. So
the client is the only protection.

## Measured and not measured

- Measured with saved replies: 2 of 1647 complete real replies end this way. Both
  are calls of `Computer`.
- Measured by Amanda: the fields in the last stream event, and that the next request
  has only the notice, not the refused call.
- A guess: that the model then sends a correct call. `resend_check.py` tests this
  with the real model. It did not run yet. If the model does not correct the call, a
  continuation costs one more request and helps nothing.
- Not checked: that the fields arrive through delta-proxy, and what a sub-agent does.

## Next step

1. Run `resend_check.py` against the live engine.
2. Map the fields in `translateOpenAIChatStream`
   (`plugin-api/src/llm/openai-chat.ts`) to
   `stopDetails: { type: "tool_calls_not_run", message: reason }`. Then core knows no
   MTPLX name. Do not search for the text of the notice: a model can write it too.
3. Add a row to the stop policy. Continue only if the turn ended normally, has no
   tool call, and the reason is in a fixed list. Start with `undeclared_parameter`
   only. Never use `text_behind_call`, `cut_off_in_thinking` or `left_in_reasoning`:
   those calls can be an example or a draft.
4. Continue one time for each user turn. Use a new counter, and do not set it back
   after a good call. The present `interrupted` counter goes back to 0 there.
5. After the maximum, end the turn as now and show a warning.

## Done when

- A fake server refuses each time. The client sends exactly one more request, then
  stops and shows the warning.
- `stop-policy.test.ts` covers the new row, its maximum, each excluded reason, and a
  reply that also has a good call.
- `openai-chat.test.ts` covers the field, and one test sends it through delta-proxy.
- A provider with no `mtplx_stats` gets the same requests as before.
- A sub-agent with a refused call also continues one time.

## Where it is

- No branch and no worktree in `ma`, because no work started.
- Design: `~/Projects/ideas/mtplx-refused-call-recovery.md`, point 4.
- Engine: MTPLX `6e05597d61672a5df59e0dabd75eaf032e03799c`, branch
  `origin/fix/tool-calls-v19`. The live server runs from
  `~/Projects/MTPLX-qsa-gqa8`. The commit is also in `qwen4`, the default branch of the
  fork since 2026-12-25 (`d9e1334ae8eeeb087a023655bc8bb4b693c53603`).
- Check script: `~/Projects/mtplx-kv-bench-20261224/resend_check.py`.
- Backup of the evidence: `~/Projects/data-backup/mtplx-v19-20261225`.
- Related ideas: `mtplx-tool-call-followups.md` and `mtplx-text-behind-last-call.md`
  in `~/Projects/ideas`. No related todo.
