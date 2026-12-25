---
project: "minimal-agent"
id: "015"
title: "A failed partial session write can swallow the next record"
type: finding
status: done
priority: P2
area: ["core"]
source: "Found by a reviewer of todo 008 with a simulated torn write. Older than Phase 2."
landed: { core: "cb107238" }
created-at: "2026-12-23T22:07:27-0500"
created-by: { name: James, sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12" }
updated-at: "2026-12-25T15:41:51-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-23T22:07:27-0500"
    session: James
    sid: "f58b8167-b3b5-493e-a9ea-bdd56c61de12"
    change: created
    summary: "Added 015: a torn partial write in session-store.ts lets the next record join the torn line."
  - at: "2026-12-25T15:41:51-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: done
    summary: "A record after a torn line starts on its own line. The index files of the store have the same protection."
---

# 015: A failed partial session write can swallow the next record

## Problem

`SessionStore.write` (`minimal-agent-core/src/session/session-store.ts`, about line 1538) appends
one line with `appendFileSync(this.path, JSON.stringify(rec) + "\n")`. If that write fails part
way (for example ENOSPC or a kill), the file ends with a torn line that has no newline. The
next write appends its JSON straight onto the torn line, so the two form one invalid line. On
reload the reader skips it, and the next (valid) record is lost with the torn one.

## Evidence

A reviewer of todo 008 reproduced it with a simulated torn write: a failed partial append,
then the next record, then a reload drops that next record. The defect is older than Phase 2
(it is in the store that Phase 2 writes its `thinking_policy` records through).

## Proposal

Before appending a new record, if the file does not end with a newline (or is empty), write a
leading `\n` first (or open once and write `\n` + the record). A torn line then stays alone
and only that record is lost; the next record is valid. Add a test with a simulated partial
write.

## Done when

- A test writes a torn line (no trailing newline), then a valid record, then reloads: the valid
  record is read.
- The normal append path writes exactly one line per record (no extra newline when the file
  ends cleanly).
