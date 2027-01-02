---
project: "minimal-agent"
id: "052"
title: "Intercom flood stalls a session in compaction and stream retries"
type: finding
status: open
priority: P2
area: ["plugins", "core"]
found-by: { name: Camila, sid: "a138f334-aefc-4892-8fc8-824ad298d347" }
source: "Flood test on Laura (sid 3fe94255, pid 8970), 2027-01-01 11:56 to 12:41 EST. Reproduced once. Reports in research/2027-01-01-laura-unresponsive/."
created-at: "2027-01-01T12:41:13-0500"
created-by: { name: Camila, sid: "a138f334-aefc-4892-8fc8-824ad298d347" }
updated-at: "2027-01-01T12:41:13-0500"
updated-by: { name: Camila, sid: "a138f334-aefc-4892-8fc8-824ad298d347" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T12:41:13-0500"
    session: Camila
    sid: "a138f334-aefc-4892-8fc8-824ad298d347"
    change: created
    summary: "Added after the flood test on Laura. Found with 5 explorer sub-agents."
---

# 052: Intercom flood stalls a session in compaction and stream retries

## Problem

A large Intercom inbox makes a session unresponsive:

1. The TUI stops painting, while the process stays at 90 to 274% CPU and 12 to 17.8 GB RSS.
2. The session loops in local compaction and pre-stream retries.
3. Model requests grow to 3.4 MB, then 32.7 MB.

Seen on Laura (sid `3fe94255`, pid `8970`, deepseek-v4.1-flash) on 2027-01-01 EST:

- 11:58 to 12:38: a flood adds 200 envelopes per second to her inbox (99 `message`, 1 `interrupt` per 100). At 12:38 the inbox has 462,013 lines and 196 MB.
- 11:56:35 to 12:14:24: 54 `compact` events. 36 came after `400 context_length_exceeded`, 18 after a manual `/compact`.
- Every one is `compactKind: "local"` with `messagesBefore: 7` and `messagesAfter: 7`: it removes nothing.
- 12:15 to 12:29: six `api.stream-stalled` and 24 `api.retry`. The pre-stream budget grows 60, 120, 240, 240, 240 s. Attempt 6 runs for 15 m 21 s.
- Last screen paint 12:32:55: `Sending request 32.7 MB`, `attempt 6 after 4.4s`, `15m 21s elapsed`. The screen does not change after that.
- Session transcript is 670 MB (394,566 lines), the queue file is 219 MB. `sample 8970` shows about 45% of samples in JIT JavaScript on the main thread. The pool threads, the GC helper and the network threads are idle.

## Cause

1. The plugin reads and parses the whole inbox on every beat and every turn. `ma-intercom-plugin/lib/inbox.ts:169-176` does `readFileSync` of the file, then `parseInbox` (`lib/envelope.ts:175-188`) splits all lines and calls `JSON.parse` on each. The cursor is applied only after the parse.
2. Measured on this Mac at 475,613 lines: 74 ms to read 196 MB and 187 ms to parse it. That is about 260 ms of main-thread work every 5 s beat, plus garbage of 200 MB or more per tick.
3. The cursor `seen` stays behind (173,213 of 462,013 lines at 12:38). So the turn attachment renders every unseen envelope into the request. Core `turn-attachments.ts` has no byte cap on the text path.
4. The beat also emits one notification per fresh envelope.
5. Local compaction returns 7 to 7 messages, so the next request sends the same oversized attachment and gets the same 400 error. This repeats 36 times.
6. Each retry keeps the growing heap and waits longer before the stream starts.

## Proposal

1. Plugin: keep a byte offset for the cursor and read only the bytes after it. Never `readFileSync` the whole inbox on a tick.
2. Plugin: cap the attachment text in bytes and summarize the overflow (count and time range).
3. Plugin: coalesce the tick notifications to one per tick.
4. Core: refuse or clamp a turn attachment above a size limit.
5. Core: do not retry a turn after a local compaction that changes no message. Drop or summarize the largest parts first.
6. Core: stop the pre-stream retry budget growth when the request size keeps growing.

## Not verified

- The exact per-thread CPU split: `bun` frames in `sample` have no symbols.
- The exact request size at 12:32:55. The screen shows 32.7 MB, the transcript stops at 17:32:55Z.
- A check with `bun --inspect` was not possible: Bun 1.5 has no attach mode.

## Done when

- A test adds 500,000 lines to an inbox and shows the beat reads only the new bytes.
- A test shows an attachment over the cap is clamped, with a summary.
- A test shows that a local compaction with no message change does not send the same request again.
- The 11:56 to 12:41 flood case recovers or stops with a clear error.
