---
project: "minimal-agent"
id: "090"
title: "Overflow recovery as a policy, with defaults by host context and settings"
type: proposal
status: open
priority: P2
area: ["core", "cli", "web", "plugins"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Owner decision DEC-2 in research/2027-01-01-compaction-interrupt/. The design is done, and its facts are code reading."
note: "The direction is decided. The defaults for each context are not decided by the owner."
created-at: "2027-01-01T20:37:01-0500"
created-by: { name: Edward, sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20" }
updated-at: "2027-01-02T06:38:37-0500"
updated-by: { name: Edward, sid: "96a39538-12cf-4448-b946-178fe52024b0" }
log: # oldest first, add new entries at the end
  - at: "2027-01-01T20:37:01-0500"
    session: Edward
    sid: "8f3804a4-f4ef-4e20-8f64-1cd22cd24e20"
    change: created
    summary: "Added from the out of scope findings of the compaction research."
  - at: "2027-01-02T02:18:48-0500"
    session: Edward
    sid: "5ceabb93-b7d8-4eb8-b6ab-d952a3ebd4f8"
    change: updated
    summary: "Recheck on core 48eae6b3 and cli 44dfa71: still fixed in the code, and it stops earlier. Added what an unattended session does."
  - at: "2027-01-02T06:38:37-0500"
    session: Edward
    sid: "96a39538-12cf-4448-b946-178fe52024b0"
    change: updated
    summary: "The owner keeps the recovery defaults open in this todo. Added the unattended case as the first question, with its proposal. Research paths are now in full."
---
# 090: Overflow recovery as a policy, with defaults by host context and settings

## Problem
The reaction to a full context is fixed in the code. The owner on 2027-01-01: "I think we should support the 4 options/scenarios you mentioned (stop, continue naive like now, continue smart new, stop) and decide which one to to ship as default which i also think will depend on other factors like a subagent may not have a way to ask the user about it [...] so.. it compaction methods and its settings should default depending on context and also tunnable and overridable by args/env/settings". Full text: DEC-2 in `research/2027-01-01-compaction-interrupt/00-*-reports.md` (local, not in git).

## Evidence (code reading, core `8d0333f9`, cli `72d85f9`)
- The one user setting for the recovery is `MINIMAL_AGENT_AUTO_COMPACT=0` (`minimal-agent-core/src/llm/model-error.ts:85-90`). It stops the host path (`minimal-agent-core/src/agent/context-exceeded-recovery.ts:93`), not the loop path (`minimal-agent-core/src/sdk/agent-core.ts:979-989`).
- The core loop does not get the run mode. Only the plugin host does (`minimal-agent-core/src/plugins/host/factory.ts:132`).
- D7 found no project config file (`minimal-agent-core/src/config/config.ts:262` reads one user file) and no settings schema for plugins.
- After the guard stops (`minimal-agent-cli/src/repl-turn-record.ts:237-243`), a session that nobody watches waits for a person.
- **State on 2027-01-02** (core `48eae6b3`, cli `44dfa71`, plugins `eb019e8c`, `research/2027-01-01-compaction-interrupt/reports/R5-recheck-after-052.md`): no policy and no new setting. It now stops earlier: after the first refusal when the cut saves too little. A prompt from a plugin does not go to the editor or back into the queue: one notice says that it failed (`minimal-agent-cli/src/repl-overflow.ts:66-75`). In a simulated 10 minutes after a failed wake, no second wake came for that message (`research/2027-01-01-compaction-interrupt/evidence/R5-intercom-flood.out.txt`, line U).

## Proposal
`research/2027-01-01-compaction-interrupt/design/D7-recovery-policy.md`: the policies, the default matrix, the settings, and the order of small steps. Open: the owner must decide the defaults and the other questions of its section 10.
- **Owner's decision, 2027-01-02 06:31 EST:** the recovery defaults are not decided. They stay open, and this todo holds them.
- **First question, the unattended case:** after an overflow stop, held input gets no automatic wake. The fix of [089](089-inbox-block-lost-after-rollback.md) makes no wake, and on the release of 2027-01-02 (core `48eae6b3`) a dropped plugin prompt got no second wake in a simulated 10 minutes (`research/2027-01-01-compaction-interrupt/reports/R5-recheck-after-052.md`, local).
- **Proposal for that case:** the end behavior `hold` with a timer, then `drop` (`research/2027-01-01-compaction-interrupt/design/D7-recovery-policy.md`, local).

## Done when
- The owner decided the defaults, and arguments, environment and settings can change them. Tests cover each context and the precedence.
- It closes [055](055-overflow-compaction-removes-nothing.md), [056](056-failed-message-queued-again.md), [057](057-two-overflow-recoveries.md), [059](059-stub-replaces-fresh-summary.md), [060](060-same-oversize-body-retried.md). It helps [069](069-no-size-check-before-send.md), [081](081-adapter-without-compact.md), [089](089-inbox-block-lost-after-rollback.md).
