# Recurring schedule delivery in the CLI

A busy session can collect stale checks faster than it can run them. The CLI
keeps the newest pending check by default. This limits the backlog without
changing timer cadence, jitter, missed runs, retries or batching.

## Choose a policy

1. `latest`: Keep one pending row per recurring schedule instance in a session.
2. `all`: Append every emitted check in order. Use this when each check matters.
   The queue can grow without a limit. A batch can run in one turn.

Put `--delivery latest` or `--delivery all` before the cadence in `/loop` or
`/schedule`. For example, use `/loop --delivery all 5m poll`. For `CronCreate`,
set `delivery` on a recurring task. Invalid policies fail at creation. The
schedule list shows the policy. Rescheduling keeps the policy and instance key.
One-shot prompts do not participate.

## Match and consume pending checks

The plugin sends `prompt.inject` with `sessionId`, `text`, `source` and a
`schedule` object with `id`, `instanceKey`, `delivery` and `triggeredAt`.
The CLI rejects invalid schedule tags and missing or foreign session targets.
It matches the ID and instance key within the session, never prompt text or
`cron:<id>`. A new instance gets a new key even if it reuses the display ID.

For `latest`, keep the first queue position and `firstQueuedAt`. Start
`coalescedCount` at zero. Count each extra emission, not elapsed intervals.
An older event increments the count but cannot replace newer text or time.
Queue depth counts rows. The displayed trigger total includes the first event.
Only the prompt text goes to the agent.

A new turn or a tool boundary can consume the row. After dequeue, the next
trigger starts a new row. It cannot change active input. Discarding a row
leaves its timer running. A prompt taken for editing loses schedule ownership.

Cancellation stops the timer. The CLI uses `schedule.cancel` with `sessionId`,
`id` and `instanceKey` to remove the matching pending `latest` row. It ignores
late events for that instance while the listener lives. Active work, manual
prompts and queued `all` rows survive.

## Restore and upgrade

Core saves schedule tags, counts and times with pending prompts. On resume,
the CLI can match restored rows before they drain. Legacy recurring schedules
default to `latest` and derive a missing key as `legacy:<id>:<createdAt>`.
Valid prompts with missing or malformed snapshot tags stay ordinary prompts.
Review old backlogs manually. Untagged injections still append independently.

Upgrade core and CLI before the plugin. Drain tagged rows before downgrading
readers. A crash after dequeue can lose work before the transcript records it.

## Regression check

From the installed umbrella workspace, run this [Bun command][bun] separately:

```sh
bun run scripts/check-schedule-delivery.ts
```

The check drives plugin ticks through the event bus into a blocked CLI with a
fake agent. It checks order, counts, isolation, both drain paths, cancellation
and ID reuse. A second REPL reads the core snapshot under `research` while the
first stays blocked. This simulates resume, not a process crash. The check
does not test live model calls, web routing or interactive editor controls.

[bun]: https://bun.sh/docs/runtime
