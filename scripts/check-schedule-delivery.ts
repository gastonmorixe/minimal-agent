import assert from "node:assert/strict"
import { EventEmitter } from "node:events"
import { existsSync, mkdirSync, mkdtempSync } from "node:fs"
import { join } from "node:path"
import { EditorController } from "../minimal-agent-cli/src/editor-controller.ts"
import { type ReplAgentLike, runRepl } from "../minimal-agent-cli/src/repl.ts"
import { Compositor } from "../minimal-agent-cli/src/ui/compositor.ts"
import { EventBus } from "../minimal-agent-core/src/host-public/event-bus.ts"
import { PluginLoader } from "../minimal-agent-core/src/host-public/plugin-loader.ts"
import {
  loadQueue,
  type QueueItem,
  QueueStore,
  queueFilePath,
} from "../minimal-agent-core/src/host-public/queue-store.ts"
import { StatusBus } from "../minimal-agent-core/src/host-public/status-bus.ts"
import type { CronEntry } from "../minimal-agent-plugins/ma-schedule-plugin/lib/store.ts"
import { runTick } from "../minimal-agent-plugins/ma-schedule-plugin/lib/tick.ts"

// Run separately. The first REPL stays blocked while the second restores its queue.
const research = join(import.meta.dir, "..", "research")
mkdirSync(research, { recursive: true })
const sessionsDir = mkdtempSync(join(research, "schedule-delivery-"))
const sessionId = crypto.randomUUID()
const path = queueFilePath(sessionId, sessionsDir)
assert(!existsSync(path))
const disk = () => loadQueue(sessionId, sessionsDir)
let pending: readonly QueueItem[] = []
const save = QueueStore.prototype.save
QueueStore.prototype.save = function (items) {
  assert.equal(this.path, path)
  pending = structuredClone(items)
  save.call(this, items)
}

const flush = () => new Promise<void>((resolve) => setImmediate(resolve))
async function until(label: string, ready: () => boolean) {
  await flush()
  const deadline = performance.now() + 3000
  while (!ready() && performance.now() < deadline) await Bun.sleep(10)
  assert(ready(), `${label}: ${JSON.stringify(disk())}`)
}

async function open() {
  const bus = new EventBus()
  const missing = join(sessionsDir, "missing")
  const loader = await PluginLoader.load({
    bus,
    sessionId,
    embeddedDir: missing,
    roots: { project: [missing], user: [missing] },
    logger: () => {},
  })
  const turns: string[] = []
  let release: () => void = () => assert.fail("no active turn")
  let take: () => string | null = () => assert.fail("no input port")
  let signal: AbortSignal | undefined
  const agent: ReplAgentLike = {
    pluginLoader: () => loader as never,
    async *run(text, opts) {
      const gate = Promise.withResolvers<void>()
      release = gate.resolve
      signal = opts?.signal
      take = () => opts?.inputQueue?.take() ?? null
      turns.push(text)
      yield "ok\n"
      await gate.promise
      return { blocks: [], text: "ok", stopReason: "end_turn" } as never
    },
  }
  const stdin = Object.assign(new EventEmitter(), {
    isTTY: true, setEncoding() {}, resume() {}, pause() {}, setRawMode() {},
  })
  const output = { isTTY: true, columns: 80, rows: 24, write: () => true } as never
  const compositor = new Compositor({ output })
  const editor = new EditorController({
    compositor, stdin: stdin as never, output, prompt: "> ", continuationPrompt: "  ", exitFn() {},
  })
  void runRepl(agent, {
    compositor, editor, output, statusBus: new StatusBus(), statusRenderer: null,
    useLiveArea: true, sessionId, sessionsDir,
  }).then(() => assert.fail("unexpected REPL exit"))
  await flush()
  return { bus, turns, release: () => release(), take: () => take(), aborted: () => signal?.aborted }
}

const start = Date.UTC(2026, 0, 1, 12, 0, 45)
const key = crypto.randomUUID()
function recurring(id: string, instanceKey = crypto.randomUUID()): CronEntry {
  return {
    id, instanceKey, prompt: "same", pace: "fixed", recurs: true,
    createdAt: start - 60000, cron: "* * * * *",
  }
}
const all = { ...recurring("S3"), delivery: "all" as const }
let entries = [recurring("S1", key), { ...recurring("S2"), cron: "*/5 * * * *" }, all]
const store = {
  sessionId,
  load: () => entries,
  replaceAll(next: CronEntry[]) { entries = next },
}
const cancel = { sessionId, id: "S1", instanceKey: key }
const sources = () => pending.map((item) => item.schedule?.id ?? item.text)
const fired: string[] = []
let late: unknown
async function tick(bus: EventBus, minute: number, prompt: string, firstTick = false) {
  entries = entries.map((entry) => entry.id === "S1" ? { ...entry, prompt } : entry)
  const now = start + minute * 60000
  runTick({
    store, now, firstTick,
    emit(channel, payload) {
      assert.equal(channel, "prompt.inject")
      const event = payload as { source: string }
      const job = entries.find((entry) => event.source === `cron:${entry.id}`)
      assert(job)
      assert.deepEqual(payload, {
        source: `cron:${job.id}`, text: job.prompt, sessionId,
        schedule: {
          id: job.id, instanceKey: job.instanceKey, delivery: job.delivery ?? "latest", triggeredAt: now,
        },
      })
      fired.push(event.source)
      if (event.source === "cron:S1") late = payload
      bus.emit(channel, payload)
    },
  })
  await flush()
}

async function check() {
  const first = await open()
  first.bus.emit("prompt.inject", { text: "busy", source: "control" })
  await until("blocked", () => first.turns.length === 1)
  first.bus.emit("prompt.inject", { text: "restart barrier", source: "control" })
  await tick(first.bus, 0, "same", true)
  const initial = pending[1]?.schedule?.firstQueuedAt
  assert.equal(pending[1]?.schedule?.coalescedCount, 0)
  first.bus.emit("prompt.inject", { text: "same", source: "cron:S1" })
  await tick(first.bus, 1, "changed")
  await tick(first.bus, 2, "newest")
  assert.deepEqual(fired, ["cron:S1", "cron:S2", "cron:S3", "cron:S1", "cron:S3", "cron:S1", "cron:S3"])
  assert.deepEqual(sources(), ["restart barrier", "S1", "S2", "S3", "same", "S3", "S3"])
  assert.equal(typeof initial, "number")
  assert.equal(pending[1].schedule?.firstQueuedAt, initial)
  assert.equal(pending[1].schedule?.coalescedCount, 2)
  assert.equal(pending[1].text, "newest")
  assert.deepEqual(first.turns, ["busy"])
  await until("persist before restart", () => disk()[1]?.schedule?.coalescedCount === 2 && disk().length === 7)
  assert.deepEqual(disk().map((row) => row.schedule), pending.map((row) => row.schedule))

  const next = await open()
  const { bus } = next
  await until("restored barrier", () => next.turns.length === 1)
  assert.deepEqual(next.turns, ["restart barrier"])
  await tick(bus, 3, "after restart", true)
  assert.deepEqual(sources(), ["S1", "S2", "S3", "same", "S3", "S3", "S3"])
  assert.deepEqual(pending[0].schedule, {
    id: "S1", instanceKey: key, delivery: "latest", triggeredAt: start + 180000,
    firstQueuedAt: initial, coalescedCount: 3,
  })
  const before = pending
  for (const target of [undefined, "other"]) {
    bus.emit("prompt.inject", { ...(late as object), sessionId: target, text: "foreign" })
    bus.emit("schedule.cancel", { ...cancel, sessionId: target })
  }
  await flush()
  assert.deepEqual(pending, before)
  next.release()
  await until("fresh turn", () => next.turns.length === 2)
  assert.equal(next.turns[1], "after restart")

  entries = entries.filter((entry) => entry.id === "S1")
  bus.emit("schedule.cancel", { sessionId, id: all.id, instanceKey: all.instanceKey })
  await tick(bus, 4, "again")
  await tick(bus, 5, "boundary")
  assert.deepEqual(sources(), ["S2", "S3", "same", "S3", "S3", "S3", "S1"])
  assert.equal(pending.at(-1)?.schedule?.coalescedCount, 1)
  assert.equal(next.take(), [...Array(6).fill("same"), "boundary"].join("\n\n"))
  assert.equal(next.take(), null)
  await tick(bus, 6, "discard")
  assert.equal(pending[0].schedule?.coalescedCount, 0)
  await until("pending before cancel", () => disk()[0]?.text === "discard")
  entries = []
  bus.emit("schedule.cancel", cancel)
  queueMicrotask(() => bus.emit("prompt.inject", late))
  await flush()
  assert.deepEqual(sources(), [])
  assert.equal(next.aborted(), false)
  await until("cancel snapshot", () => !existsSync(path))
  entries = [recurring("S1")]
  await tick(bus, 7, "replacement")
  assert.equal(pending[0].schedule?.instanceKey, entries[0].instanceKey)
  assert.equal(pending[0].schedule?.coalescedCount, 0)
  next.release()
  await until("replacement turn", () => next.turns.length === 3)
  assert.deepEqual(next.turns, ["restart barrier", "after restart", "replacement"])
  await until("drained snapshot", () => !existsSync(path))
  console.log("PASS: recurring delivery, disk restart, session isolation, both drains, cancel, ID reuse")
}
try {
  await check()
  process.exit(0)
} catch (error) {
  console.error(error, { path, fired, pending: sources() })
  process.exit(1)
}
