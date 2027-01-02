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
updated-at: "2027-01-02T06:40:00-0500"
updated-by: { name: Edward, sid: "96a39538-12cf-4448-b946-178fe52024b0" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T12:41:13-0500"
    session: Camila
    sid: "a138f334-aefc-4892-8fc8-824ad298d347"
    change: created
    summary: "Added after the flood test on Laura. Found with 5 explorer sub-agents."
  - at: "2027-01-01T20:27:09-0500"
    session: Edward
    sid: "fe1db62b-e025-450e-af41-e947f57f63e2"
    change: updated
    summary: "Added a corrections section at the end, from the compaction research of Edward (ef09d7de). The text above it is not changed."
  - at: "2027-01-02T06:40:00-0500"
    session: Edward
    sid: "96a39538-12cf-4448-b946-178fe52024b0"
    change: updated
    summary: "Log entry for the line of 2027-01-02 in the corrections section, which session 5ceabb93 added at about 02:20 EST with no entry. No other change."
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

## Corrections from research 2027-01-01-compaction-interrupt (Edward ef09d7de, 2027-01-01)

The text above is not changed. `R/` is `research/2027-01-01-compaction-interrupt/`, which is local and not in git. The full check is `R/reports/X1-crosscheck-todo-052.md`. The state of the code of today (core `8d0333f9`, cli `72d85f9`, plugins `4396af2a`) is from `R/reports/R1-recheck-new-main.md`. The inbox read, the absent cap and the one notice per envelope are confirmed.

### Claims to correct

1. **"Every one is `compactKind: "local"` with `messagesBefore: 7` and `messagesAfter: 7`".** Not each one is 7 to 7: 35 of 36 overflow compactions and 6 of 18 manual ones. A different fault is that an overflow stub replaced 6 of the 18 manual summaries (`R/reports/A1-laura-transcript.md`, `R/reports/M2-reconcile.md`).
2. **"11:56:35 to 12:14:24 ... 36 came after `400 context_length_exceeded`".** 11:56:35 is the first manual compaction. The first overflow compaction is at 12:02:09 (`R/reports/A1-laura-transcript.md`).
3. **"12:15 to 12:29: six `api.stream-stalled`".** Five are in that period. The other one is at 12:04:22 (`R/reports/X1-crosscheck-todo-052.md`, section 3).
4. **"Attempt 6 runs for 15 m 21 s".** That is the total retry time. Each attempt has its own limit of 60 to 240 s (same section).
5. **Cause 3, "The cursor `seen` stays behind".** The cursor is not broken. It moves when the block is made, before the send. It stayed at 173213 because no new turn started after 12:14:25. A later turn would still put all unseen messages in one block, so the cap is necessary (`R/reports/A9-queue-duplication.md`).
6. **Cause 5, "the next request sends the same oversized attachment".** Not complete. The main growth was the overflow recovery of the cli: it kept the failed message in history, so each new inbox block was added to that message, and it also queued the full text again. One user message was 96.56 % of the 34.3 MB body. By message ids, 23 % was copies and 77 % was real flood. The compaction keeps the last 6 messages with no size check, so it never removed that message (`R/reports/A9-queue-duplication.md`). Changed today: cli `6e75aa5` stops after one recovery, so one extra copy stays, not 4 or 8. The overflow compaction is still 7 to 7.
7. **Problem 1, "The TUI stops painting".** The freeze at 12:32:55 EST is a separate problem. No beat ran after 12:32:54, so the inbox read does not explain it. Probable cause: `k` (dequeue all) put about 217 MB of queue text into the editor, and one editor paint is quadratic in the line count (Verified Offline up to 2000 lines: 11 s). No record of the key exists. See `R/reports/K1-freeze-key.md` and [061](061-freeze-with-large-queue.md).
8. **Proposal 6, "when the request size keeps growing".** The size was constant: attempts 108 to 113 each had 34258851 bytes. The problem is the same oversize body again, with no size check before the send. This is still so today.
9. **Not verified, "The exact request size at 12:32:55".** It is known: 34258851 bytes, which the screen shows as 32.7 MB (`R/reports/A2-laura-traces.md`).

### To add to "Proposal" and "Done when"

- Limit the text that the queue can return to the editor, and keep recovery items out of "dequeue all".
- A test shows that a failed turn adds no copy of its text to the next request.
- A test shows that "dequeue all" with a very large queue does not block the event loop.

### Related todos

- This todo is the owner of two bugs of that research: **CB-17** (no limit on an inbox block, severity high, Verified Live) and **CB-19** (each beat reads the whole inbox and makes one box, one note and one redraw for each message, severity medium, Verified Live). Both are still present today, by code reading: `minimal-agent-plugins/ma-intercom-plugin/handlers/inbox_attachment.ts:54-74`, `minimal-agent-plugins/ma-intercom-plugin/handlers/beat.ts:92`, `minimal-agent-plugins/ma-intercom-plugin/handlers/beat.ts:112-120`.
- Overflow and recovery: [055](055-overflow-compaction-removes-nothing.md), [056](056-failed-message-queued-again.md), [057](057-two-overflow-recoveries.md), [059](059-stub-replaces-fresh-summary.md).
- Retries and size: [060](060-same-oversize-body-retried.md), [067](067-compact-blocked-by-retries.md), [069](069-no-size-check-before-send.md).
- Intercom display, wakes and queue: [071](071-intercom-box-in-summary.md), [072](072-intercom-wakes-not-merged.md), [074](074-queue-file-full-rewrite.md).
- Freeze: [061](061-freeze-with-large-queue.md).
- Reported 2027-01-01: fixes exist on the local branch `laura-recovery-ddfcea85`, not landed (Brandon `ddfcea85`, Diego `5fe46793`, `research/pid-8970-ddfcea85/FIXES.md`).
- 2027-01-02: the release of 02:09 EST landed (umbrella `82e2cf62`, core `48eae6b3`, cli `44dfa71f`, plugins `eb019e8c`, web `4dc585a3`), checked offline by Edward (`R/reports/R5-recheck-after-052.md`). Addressed: claim 5 and CB-17 (a block of 500 messages has 50 messages and 35945 bytes, limit 64 KiB), and CB-19 (a beat reads only new bytes, at most 8 MiB, with one notice). In part: claim 6 (the inbox block is not copied, and an empty cut is not sent again by the cli, but a cli retry after a useful cut still has the prompt 2 times). Open: claim 7 (the freeze: "dequeue all" has no limit and still takes recovery items), claim 8 (no size check before the send), and the 3 additions above, the second one in part.
