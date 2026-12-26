---
project: "minimal-agent"
id: "020"
title: "Test the computer-use helper on a Mac with a desktop"
type: finding
status: blocked
priority: P3
area: ["ma-computer-use-plugin", "cli"]
found-by: { name: Anthony, sid: "05045f9b-9d1a-4977-8a24-c88efd4768fe" }
source: "Open checks of the helper fix for a Mac with no WindowServer. Not done, because the build Mac has no desktop."
note: "Blocked until a Mac with a desktop is available. Decision of the user on 2026-12-25."
created-at: "2026-12-25T15:46:31-0500"
created-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
updated-at: "2026-12-25T19:36:27-0500"
updated-by: { name: Raymond, sid: "c1e59d91-dde9-43a6-b653-3c89711843f8" }
log: # oldest first, add new entries at the end
  - at: "2026-12-25T15:46:31-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: created
    summary: "Added after the user moved all checks that need a desktop to a later time. The list comes from Anthony."
  - at: "2026-12-25T19:36:27-0500"
    session: Raymond
    sid: "c1e59d91-dde9-43a6-b653-3c89711843f8"
    change: updated
    summary: "Named the commits on main, the full SHAs of the branch, and the result of the comparison of P0-2."
---

# 020: Test the computer-use helper on a Mac with a desktop

## Problem

The helper gets a clear error (`no_window_server`, exit code 69) for a Mac that
has no WindowServer. The Mac that we use for development has no desktop, on
purpose. So we cannot test there that a Mac **with** a desktop never gets this
error by mistake, for example over SSH or with a locked screen.

## Evidence

- The fix is on main: plugins `bf53b8b2` and cli `fcb0ceb`. The first versions,
  plugins `638f9f84` and cli `bcf2a61e`, are not in the repositories on the build Mac.
- The self-test in CI covers a normal macOS runner. It does not cover SSH, a
  locked screen or a real input.

## Proposal

Do these checks on a Mac with a desktop, for example a MacBook Pro:

1. Run `bun run bin/cud.ts build` in `ma-computer-use-plugin`. The full self-test
   must pass.
2. Do one real `Computer` input, for example a click and a short text in
   TextEdit. It must not give `no_window_server`.
3. Run the built helper with `--selftest` over SSH, while the user is logged in
   at the desktop. It must not exit with 69.
4. Run `--selftest` with the screen locked. It must not exit with 69.
5. Run `compile:dev` in the CLI without `MA_COMPILE_NO_HELPER`. It must embed the
   helper and pass its e2e checks.

For 3 and 4, also record the two facts that the helper reads: the launchd lookup
of `com.apple.windowserver.active`, and if `CGSessionCopyCurrentDictionary()` is
nil.

The program `ma-computer-use-plugin/scripts/diagnostics/ws.swift` on the branch
`computer-use-next` prints these facts. The run commands are at its top. It ran
only on a Mac with no desktop.

On a Mac with no desktop, use `MA_COMPILE_NO_HELPER=1` for development builds.

## Where to continue

- The branch `computer-use-next` in the umbrella, plugins and cli has helper 17.
  It stays after helper 17 is on main. Do not delete it.
  - umbrella `4b4aacd9d7cd6c966faa3e1f979ca952df4f5770`
  - plugins `202c9ea77a31ed467cedcd12abe7d3d6ae100f7a`
  - cli `26eb7f4241649513114106ab627a65dfa69d0e4b`
- No worktree on the build Mac is necessary: all of it is on the remote.
- The notes that `SUMMARY-computer-use.md` and todo 012 name are in
  `research/2026-12-23-computer-use-gaps/`. Git ignores that folder, and no copy
  was found on the build Mac. It is probably on the Mac where the summary was
  written, in the main checkout or in the worktree `computer-use-fast`. This is a
  guess. Copy the folder before that worktree is removed.
- The summary says that window targeting (P0-2) is an uncommitted Swift diff in
  `computer-use-fast`. Plugins main has `c9fce173`, "send input only to the window that
  the call names". The diff itself is not on the build Mac, so it was not compared.

## Done when

- All 5 checks pass, and the macOS version and the results are in this file.
- A check that fails has its own fix, with a test if one is possible in CI.
