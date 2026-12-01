#!/usr/bin/env bun
/**
 * Latency check of the two Bash paths, in one process (PROPOSAL 9.7, phase 3a).
 *
 * The paths
 * ---------
 *   core    `executeTool("Bash", ...)` of minimal-agent-core (`src/tools/tools.ts`).
 *   plugin  `runBash(...).foreground` of ma-shell-plugin (`lib/bash.ts`), on the job
 *           host `superviseJob`.
 *
 * Both run the same foreground command with the same cwd (`process.cwd()`), the same
 * base env and no text resolver. Two sets run per path:
 *   - `true`     `--n` calls (default 200). This set is gated.
 *   - `echo hi`  `--echo-n` calls (default 20). It checks that the output path works
 *                and it is gated in the same way.
 * Each path first runs a warm-up (`--warmup` calls, default 20, not counted). The two
 * paths alternate call by call (core, plugin, core, ...), so a slow moment of the host
 * hits both paths and does not make a false delta.
 *
 * The check prints p50, p95 and p99 per path and the delta (plugin minus core). It
 * exits 1 when the plugin p50 is more than `--budget-ms` (default 2) above the core
 * p50 in any set. It exits 2 when a call gives a wrong result (not an error exit code
 * of the command: a wrong text, or an error result), because then the times mean
 * nothing.
 *
 * `MA_SKIP_PERF=1` skips the check (a slow host) and exits 0.
 *
 * The script is at the umbrella root, so it may load the code of two submodules by
 * relative path. No plugin or core file imports the other repo this way.
 *
 * Usage
 * -----
 *   bun run bash:latency
 *   bun run bash:latency --n 500 --budget-ms 3
 *   bun run scripts/bash-latency.ts --help
 */
import { join } from "node:path";

import { runBash } from "../minimal-agent-plugins/ma-shell-plugin/lib/bash.ts";
import type { CwdPort } from "../minimal-agent-plugins/ma-shell-plugin/lib/deps.ts";
import { executeTool } from "../minimal-agent-core/src/tools/tools.ts";

const root = join(import.meta.dir, "..");

const USAGE = `Usage: bun run scripts/bash-latency.ts [--n N] [--echo-n N] [--warmup N] [--budget-ms MS]

  --n N          foreground \`true\` calls per path (default 200)
  --echo-n N     foreground \`echo hi\` calls per path (default 20)
  --warmup N     uncounted calls per path and set before the timed run (default 20)
  --budget-ms MS largest allowed plugin p50 minus core p50, in ms (default 2)
  --help         print this text

Exit 0: inside the budget (or MA_SKIP_PERF=1). Exit 1: over the budget.
Exit 2: a bad flag, or a call gave a wrong result.`;

interface Options {
  n: number;
  echoN: number;
  warmup: number;
  budgetMs: number;
}

/** Parse the flags. Print the reason and exit 2 on a bad flag. */
function parseArgs(argv: string[]): Options {
  const opts: Options = { n: 200, echoN: 20, warmup: 20, budgetMs: 2 };
  const fail = (msg: string): never => {
    console.error(`bash-latency: ${msg}\n\n${USAGE}`);
    process.exit(2);
  };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i] ?? "";
    if (flag === "--help" || flag === "-h") {
      console.log(USAGE);
      process.exit(0);
    }
    const key = { "--n": "n", "--echo-n": "echoN", "--warmup": "warmup", "--budget-ms": "budgetMs" }[flag] as
      | keyof Options
      | undefined;
    if (!key) return fail(`unknown flag ${flag}`);
    const raw = argv[++i];
    const value = Number(raw);
    if (raw === undefined || raw === "" || !Number.isFinite(value)) return fail(`${flag} needs a number`);
    // A negative budget is legal: it demands that the plugin is faster. It forces the exit 1 path.
    if (key !== "budgetMs" && (!Number.isInteger(value) || value < (key === "warmup" ? 0 : 1))) {
      return fail(`${flag} is out of range: ${raw}`);
    }
    opts[key] = value;
  }
  return opts;
}

/** One finished call: the milliseconds, and the text and error flag of the result. */
interface Sample {
  ms: number;
  content: string;
  isError: boolean;
}

type PathName = "core" | "plugin";

const cwd: CwdPort = { get: () => process.cwd(), set: () => undefined };

/** Time one foreground call through one path. */
async function callOnce(path: PathName, command: string): Promise<Sample> {
  const start = Bun.nanoseconds();
  if (path === "core") {
    const r = await executeTool("Bash", { command });
    const ms = (Bun.nanoseconds() - start) / 1e6;
    return { ms, content: r.content, isError: r.is_error === true };
  }
  const fg = await runBash({ command }, { cwd, processEnv: process.env }).foreground;
  const ms = (Bun.nanoseconds() - start) / 1e6;
  if (fg.kind !== "result") throw new Error("a foreground call was promoted");
  return { ms, content: fg.result.content, isError: fg.result.isError === true };
}

/** Nearest-rank percentile of a sorted array. */
function pct(sorted: number[], p: number): number {
  const rank = Math.max(1, Math.ceil((p / 100) * sorted.length));
  return sorted[rank - 1] ?? Number.NaN;
}

interface Stats {
  p50: number;
  p95: number;
  p99: number;
}

function stats(times: number[]): Stats {
  const sorted = [...times].sort((a, b) => a - b);
  return { p50: pct(sorted, 50), p95: pct(sorted, 95), p99: pct(sorted, 99) };
}

interface SetResult {
  label: string;
  count: number;
  core: Stats;
  plugin: Stats;
}

/** Run one set: warm-up, then `count` timed calls per path, the two paths alternating. */
async function runSet(label: string, command: string, expected: string, count: number, warmup: number): Promise<SetResult> {
  const times: Record<PathName, number[]> = { core: [], plugin: [] };
  const check = (path: PathName, s: Sample): void => {
    if (s.isError || s.content.trim() !== expected) {
      console.error(
        `bash-latency: wrong result from ${path} for \`${command}\`: isError=${s.isError} content=${JSON.stringify(s.content)} (want ${JSON.stringify(expected)})`,
      );
      process.exit(2);
    }
  };
  const order: PathName[] = ["core", "plugin"];
  for (let i = 0; i < warmup; i++) {
    for (const path of i % 2 === 0 ? order : [...order].reverse()) check(path, await callOnce(path, command));
  }
  for (let i = 0; i < count; i++) {
    // Swap who goes first on each round, so neither path always follows the other.
    for (const path of i % 2 === 0 ? order : [...order].reverse()) {
      const s = await callOnce(path, command);
      check(path, s);
      times[path].push(s.ms);
    }
  }
  return { label, count, core: stats(times.core), plugin: stats(times.plugin) };
}

const f = (n: number): string => n.toFixed(2).padStart(8);

function printTable(results: SetResult[]): void {
  console.log(`${"set".padEnd(12)}${"path".padEnd(8)}${"p50".padStart(8)}${"p95".padStart(8)}${"p99".padStart(8)}   (ms)`);
  for (const r of results) {
    const set = `${r.label} x${r.count}`;
    console.log(`${set.padEnd(12)}${"core".padEnd(8)}${f(r.core.p50)}${f(r.core.p95)}${f(r.core.p99)}`);
    console.log(`${"".padEnd(12)}${"plugin".padEnd(8)}${f(r.plugin.p50)}${f(r.plugin.p95)}${f(r.plugin.p99)}`);
    const d = (k: keyof Stats): number => r.plugin[k] - r.core[k];
    console.log(`${"".padEnd(12)}${"delta".padEnd(8)}${f(d("p50"))}${f(d("p95"))}${f(d("p99"))}`);
  }
}

async function main(): Promise<number> {
  const opts = parseArgs(process.argv.slice(2));
  if (process.env.MA_SKIP_PERF === "1") {
    console.log("bash-latency: skipped (MA_SKIP_PERF=1)");
    return 0;
  }
  // A user BASH_ENV or ENV file runs in every `bash -c`. It is the same cost on both
  // paths, but it adds noise. Both paths read `process.env` at each call.
  delete process.env.BASH_ENV;
  delete process.env.ENV;

  console.log(`bash latency: root ${root}`);
  console.log(`n=${opts.n} echo-n=${opts.echoN} warmup=${opts.warmup} budget=${opts.budgetMs} ms (plugin p50 minus core p50)`);
  const started = Bun.nanoseconds();
  const results = [
    await runSet("true", "true", "", opts.n, opts.warmup),
    await runSet("echo hi", "echo hi", "hi", opts.echoN, opts.warmup),
  ];
  printTable(results);

  let failed = false;
  for (const r of results) {
    const delta = r.plugin.p50 - r.core.p50;
    const over = delta > opts.budgetMs;
    if (over) failed = true;
    console.log(`${over ? "FAIL" : "ok  "} ${r.label}: p50 delta ${delta.toFixed(2)} ms, budget ${opts.budgetMs} ms`);
  }
  console.log(`done in ${((Bun.nanoseconds() - started) / 1e9).toFixed(1)} s`);
  return failed ? 1 : 0;
}

process.exit(await main());
