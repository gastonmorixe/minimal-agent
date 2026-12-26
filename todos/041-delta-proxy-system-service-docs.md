---
project: "minimal-agent"
id: "041"
title: "The restart command in the delta-proxy README fails for a LaunchDaemon"
type: finding
status: open
priority: P3
area: ["delta-proxy"]
found-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
source: "Found on a Mac that runs the proxy as a LaunchDaemon. Checked with launchctl print, no restart was made."
created-at: "2026-12-26T00:03:59-0500"
created-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
updated-at: "2026-12-26T00:03:59-0500"
updated-by: { name: Raymond, sid: "33c2c465-8b28-47d0-9575-19df0ac3debe" }
log: # oldest first, add new entries at the end
  - at: "2026-12-26T00:03:59-0500"
    session: Raymond
    sid: "33c2c465-8b28-47d0-9575-19df0ac3debe"
    change: created
    summary: "Added after a check of the service before a planned restart."
---

# 041: The restart command in the delta-proxy README fails for a LaunchDaemon

## Problem

The macOS part of the README has commands only for a LaunchAgent in the domain
`user/$(id -u)`. At its end, the README recommends a LaunchDaemon in
`/Library/LaunchDaemons` for a start at boot with no login. A LaunchDaemon is in the
domain `system`, so the commands to stop, restart and print the service do not find it.

## Evidence

On a Mac with the LaunchDaemon:

- `launchctl print system/com.gaston.delta-proxy` shows the running service.
- `launchctl print user/$(id -u)/com.gaston.delta-proxy` says "Could not find service".

NOT TESTED: the restart commands themselves.

## Proposal

Add the LaunchDaemon form beside each command:

- Restart: `sudo launchctl kickstart -k system/com.gaston.delta-proxy`
- Stop: `sudo launchctl bootout system/com.gaston.delta-proxy`
- Status: `launchctl print system/com.gaston.delta-proxy`

Add one line that tells which form is correct: the domain in which `launchctl print`
finds the service. Check also if `deploy/deploy.sh` knows only the `user` domain.

## Done when

- The README has the correct commands for the LaunchAgent and for the LaunchDaemon.
- Each command was run one time on a Mac with that form.

## Where it is

- No branch and no worktree, because no work started.
- Related: [027](027-delta-proxy-old-restart-safe.md), the check before a restart.
