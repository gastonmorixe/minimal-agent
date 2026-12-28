---
project: "minimal-agent"
id: "051"
title: "Options that are joined in one argument can still reach the session index"
type: finding
status: open
priority: P3
area: ["cli"]
found-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
source: "Found by a reviewer sub-agent of Erik in the last review of 0.1.4. Reproduced with a direct call of redactArgv on cli 25016088."
created-at: "2026-12-28T03:21:31-0300"
created-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
updated-at: "2026-12-28T03:21:31-0300"
updated-by: { name: Erik, sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736" }
log: # oldest first, add new entries at the end
  - at: "2026-12-28T03:21:31-0300"
    session: Erik
    sid: "ecb259c3-b7fc-48bf-948d-b9e937a2d736"
    change: created
    summary: "Added after the release of 0.1.4. The reviewer and Erik accepted it for that release."
---

# 051: Options that are joined in one argument can still reach the session index

The line numbers are for cli `25016088` (release 0.1.4).

## Problem

A script can pass more than one option as ONE argument, for example from a shell variable
that was not split. `redactArgv` (`src/cli/redact-argv.ts`) does not cut each of these forms.
At most 256 characters of the argument are then in `index.jsonl`, and they can hold a key or
the text of a prompt.

These forms stay readable (each line is one argument, or a flag and one argument):

- `"--model=opus --api-key=sk-KEY"`
- `"--model=opus --prompt my secret"`
- `"--endpoint=https://h.example/v1 --api-key=sk-KEY"`
- `--endpoint "--api-key sk-KEY"`

## Cause

The rule for a flag and its text in one token needs white space before the first `=`. The
URL rule also returns before that rule.

## Why it matters

It needs a command with wrong quotes, and the file is local. But a key can be in it. By
reading, versions before 0.1.4 have the same hole.

## Proposal

Before the URL rule, for a token after the script path that starts with `-`: save only its
length when it has white space before the first `=`, or white space and then an option
(`/^-[^\s=]*\s|\s--?[A-Za-z]/`). Do not apply it to the `--startup-profile` path.

## Not verified

- If a run with such an argument gets to the session store. Only the function was called.

## Done when

- The 4 forms above are in `src/cli/redact-argv.test.ts` and save no key and no text.
- The tests of [042](042-session-index-prompt-text.md) still pass.
