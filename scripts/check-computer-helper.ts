#!/usr/bin/env bun
/**
 * Compile the computer-use helper and run its `--selftest`. `bun test` does not
 * run the Swift code, so without this step a change that removes the password
 * check could pass each gate.
 *
 * It uses `buildHelper` of the plugin, the code of `cud build`, so the source
 * list, the compiler flags and the pass rule are always the same. It builds a
 * copy of `native/Sources` in a temporary folder. So it never changes
 * `native/build`, where a helper of the user can run. It starts no helper: the
 * self-test sends no input and needs no macOS permission.
 *
 * Usage
 * -----
 *   bun run scripts/check-computer-helper.ts   # macOS only. Exit 0 only when each check passed
 */
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildHelper } from "../minimal-agent-plugins/ma-computer-use-plugin/lib/build-helper.ts";
import { root } from "./pins-lib.ts";

if (process.platform !== "darwin") {
  console.error("check-computer-helper: the helper needs macOS and swiftc. Run this step on a macOS runner.");
  process.exit(1);
}

const sources = join(root, "minimal-agent-plugins", "ma-computer-use-plugin", "native", "Sources");
const packageDir = mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), "ma-helper-"));
let code = 1;
try {
  cpSync(sources, join(packageDir, "native", "Sources"), { recursive: true });
  const start = performance.now();
  // No signature: this binary is never kept.
  code = await buildHelper({ packageDir, ifNeeded: false, env: { ...process.env, MA_CU_SIGN_IDENTITY: "" } });
  const seconds = Math.round((performance.now() - start) / 1000);
  console.log(`helper build and self-test: exit ${code}, ${seconds} s`);
} finally {
  rmSync(packageDir, { recursive: true, force: true });
}
process.exit(code);
