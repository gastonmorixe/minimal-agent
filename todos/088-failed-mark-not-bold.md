---
project: "minimal-agent"
id: "088"
title: "The failed mark ✗ is not bold in each place"
type: finding
status: open
priority: P3
area: ["cli"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of research/2027-01-01-compaction-interrupt/ (owner decision DEC-7). Code reading, not run."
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

# 088: The failed mark ✗ is not bold in each place

## Problem

The owner's rule of 2027-01-01 is: "the icon "✗" should always render bold". The cli writes the mark by hand in many files, so it has three looks: no style, red, and bold red.

## Evidence

- **Status:** code reading at cli `72d85f9`. The rule is DEC-7 in `research/2027-01-01-compaction-interrupt/00-*-reports.md` (local, not in git).
- **No style:** `minimal-agent-cli/src/commands/dispatch-submit.ts:204`, `:270`, `minimal-agent-cli/src/commands/compact-submit.ts:102`, `:125`.
- **Red, not bold:** `minimal-agent-cli/src/ui/status/scrollback.ts:433` (painted at `:444`, `:484`, `:513`), `minimal-agent-cli/src/ui/status/diagnostic-surface.ts:189`, `minimal-agent-cli/src/ui/chrome/sessions-command.ts:184`, `minimal-agent-cli/src/ui/chrome/sessions-detail.ts:107`.
- **Bold already:** `minimal-agent-cli/src/ui/chrome/login.ts:21`, `minimal-agent-cli/src/ui/chrome/auth-status.ts:64`, `minimal-agent-cli/src/ui/startup/progress-spinner.ts:95`, and `✘` at `minimal-agent-cli/src/ui/style/ansi.ts:100`.

## Proposal

No design here. Open question: does the rule include the red `✘` that plugins draw, for example `minimal-agent-plugins/ma-background-plugin/lib/panel.ts:330`? Plain text output (`minimal-agent-cli/src/print-mode.ts:175`) has no style and stays so.

## Done when

- One helper or token draws the mark bold in each styled place of the cli, and a test fails on a mark that is not bold.
- Related: [077](077-compact-result-text-not-true.md) (the result texts of a compaction).
