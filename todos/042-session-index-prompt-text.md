---
project: "minimal-agent"
id: "042"
title: "The session index keeps the full text of command-line prompts"
type: finding
status: done
priority: P3
area: ["core", "cli"]
found-by: { name: Kenneth, sid: "2bc744b0-bec1-4a3e-80bd-c1be6c7cac85" }
source: "Read in the code and measured on the session store of one Raspberry Pi 5. No prompt text was printed or saved."
landed: { cli: "25016088" }
created-at: "2026-12-28T01:09:26-0300"
created-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
updated-at: "2026-12-28T02:32:55-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-28T01:09:26-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: created
    summary: "Added from the leftover work of release 0.1.3."
  - at: "2026-12-28T02:32:55-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: done
    summary: "Cli 8ce8e86c saves the length of a prompt and not its text, also for a prompt with no flag. Tests cover each flag form and the tokens that the lineage backfill reads."
---

# 042: The session index keeps the full text of command-line prompts

The line numbers are for core `29033741`, cli `ce04ada6` and plugins `17793453`.

Done in cli `8ce8e86c` and `25016088` (release 0.1.4). The user approved the proposal on 2026-12-28. The
saved form is `[12 chars]`. A prompt with no flag also becomes its length. Each other
argument is cut at 256 characters, but the `--startup-profile` path stays whole. Old
lines of the index do not change. `src/cli/redact-argv.index.test.ts` opens and forks a
session, reads the index line, and runs the lineage backfill on the new form.

Known limit: after a flag with no value (`--mode $EMPTY "text"`) the parser reads the
text as the value of that flag, so at most 256 characters of it are saved. The args
after `--host-mode <id>` are also only cut.

## Problem

Each new session adds one line to `index.jsonl`. The line has the full `argv` of the
process. So the text of `--prompt` and `-p` is in the index, with no length limit.
The sub-agents plugin gives the full task in `--prompt`
(`ma-sub-agents-plugin/lib/spawn-plan.ts:325`), so the tasks of sub-agents are there too.

This is a question of privacy and size. The session files hold the same prompts, so
the index adds a second copy, not a new type of data.

## Evidence

By reading:

- Core writes `argv` with no limit: `src/session/session-store.ts:957` (open) and
  `:1117` (fork).
- The cli gives `redactArgv(process.argv)`: `src/startup/session-store-boot.ts:161`
  and `:172`. `src/cli/redact-argv.ts:62` cuts the values of the key flags and the
  secret parts of the URL flags. It does not cut a prompt.
- One feature reads the saved `argv`: `ma sessions --backfill-lineage`
  (core `src/session/session-lineage-backfill.ts:282` and `:353`). It needs the
  `--session-id` and `--prompt` tokens, and the path after `--startup-profile`. It does
  not need the prompt text.
- The comment at `redact-argv.ts:4` says that the session meta record saves the argv.
  That is wrong: `MetaRecord` has no `argv` field. Only the index has it.

Measured on one store (`index.jsonl`, 4,117,548 bytes, 1146 lines):

| Item | Value |
| --- | --- |
| `argv`, share of the file | 95.2% |
| Prompt values, share of the file | 85.0% |
| Lines with a prompt flag | 883 (649 have the sub-agent pattern) |
| Prompt value of one line | median 2852, p95 6608, max 125,340 bytes |
| `JSON.parse` of all lines | 8.95 ms |
| The same, no `argv` | 0.55 ms |
| The same, each token cut at 256 characters | 1.74 ms, 782,882 bytes |
| Full read of the index in core | 21.09 ms |

The times are the median of 7 runs with a warm cache.

## Proposal (Kenneth and Erik)

1. Save only the length of the value of `--prompt` and `-p`. Keep the flag token, also
   in the form `--prompt=value`, because the backfill looks for it.
2. Cap each other long argument. A cap of 256 characters is the measured example. A cap
   below about 100 can cut the `--startup-profile` path (estimate).
3. Change new lines only. Old lines stay as they are. A rewrite moves the byte offsets
   that the tombstones use (core `src/session/session-index.ts:187` and `:211`).
4. Correct the comment at `redact-argv.ts:4`.

A prompt with no flag (a positional argument) is only capped by step 2. A short one
stays readable. Decide if it must also become a length.

## Decision of the user

- Is the proposal correct, or must the index keep the full text?
- Must the old lines stay? The proposal does not change them.

Other options: do not save `argv` (then `--backfill-lineage` finds no new sessions), or
move it to a second file (then the text is still on the disk).

## Not verified

- The read time with a cold cache.
- The full cost of `listSessions`. It also does a `stat` for rows.
- Users of `IndexRecord.argv` outside these repos. The type is public through
  `@minimal-agent/core/host/session-index`.
- The limit of the operating system for one argument.
- How an old build behaves with a capped `argv` (by reading only, not run).

## Done when

- The user made the decision, and it is in this file.
- If the proposal is accepted: a test opens and forks a session with a long prompt. The
  new index line has the length and not the text, for `--prompt value`,
  `--prompt=value` and `-p value`.
- A test shows that `--backfill-lineage` still finds a sub-agent line of the new form.

## Where it is

- No branch and no worktree, because no work started.
- Notes on the Pi: `~/.cache/ma-kenneth-scratch/argv-weight-facts.md`.
