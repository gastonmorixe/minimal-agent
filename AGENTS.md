Orientation for agents working in this **umbrella** repository. User-facing
overview lives in [`README.md`](README.md); the audit trail of monorepo-level
changes lives in [`CHANGELOG.md`](CHANGELOG.md).

This tree is **not** the agent harness source. It records one commit of each of
the submodules in [`.gitmodules`](.gitmodules), runs one Bun
workspace over them, and holds thin orchestration scripts. Almost all product
code, tests, and gates live **inside** the submodules.

## Working directory (read this first)

- Your session **cwd is this monorepo root** (the directory that contains
  `minimal-agent-core/`, `minimal-agent-plugins/`, `minimal-agent-cli/`, and
  `minimal-agent-web/`).
  Prefer **relative** paths from that cwd: `minimal-agent-core/...`,
  `minimal-agent-plugins/...`, `minimal-agent-cli/...`, `minimal-agent-web/...`.
- Product code is **not** at a sibling `src/` under the monorepo root. Do not
  search or edit `src/...` at the monorepo root.
- Do **not** invent absolute paths like `~/Projects/minimal-agent` or
  `/Users/.../Projects/minimal-agent`. On some machines that name is only a
  convenience symlink into `minimal-agent-core` and will mislead Grep/Read
  into the wrong tree. Trust `SessionInfo` / env snapshot `cwd=` when you
  need an absolute path.
- GitHub remote name for this umbrella may still be `minimal-agent`; that is
  the **remote**, not the on-disk monorepo folder name and not a path prefix
  for tools.

## The workflow in ten rules

Read these before you change anything. "Git and Bun workflow" below has the
commands, and "Pins" in `README.md` has the reference tables.

1. **One root install.** The umbrella records one commit SHA per submodule
   (a gitlink). `bun install` links local core into plugins, cli and web.
2. **You do not touch pins to write code.** Edit, then run. An edit in core is
   live in plugins, cli and web with no commit and no pin.
3. **Run `bun run pins` first for pin questions.** It fetches and reports.
   Its suggestions are not authorization. Check fresh state before you act.
4. **Do not work in the shared checkout when other sessions use it.** Make a
   full worktree with `bun run worktree:new <name>`. A folder with only some
   repos and no umbrella root is a set of standalone installs: plugins there
   uses the pinned core, and your core edit is not tested.
5. **Branch before committing on a detached HEAD.** Run `git switch -c <branch>`
   in each submodule you change.
6. **Push only with explicit user authorization.** Verify each child on its
   remote before staging its gitlink. Push the umbrella last. The landing agent
   owns [local sync and verification](#landing-and-local-handoff), not the user.
7. **Tell active sessions before `bun run pins:core`.** Never run concurrent
   core pin landings. Coordinate changes to the same consumers or gitlinks.
   Independent work does not need to wait.
8. **After a dependency change in core, cli or web, run `bun run pins:lock`.**
   The root install never writes a submodule's own `bun.lock`.
9. **Inside the umbrella you cannot test a standalone install.** Use
   `bun run pins:verify`. A frozen install in a submodule here tests the root
   lockfile.
10. **Report the exit code of a gate, not the last line of its output.**
    `bun run check | tail` exits with the code of `tail`.

## Layout

```
.                                   # monorepo root (session cwd)
├── minimal-agent-core/             # submodule → gastonmorixe/minimal-agent-core
├── minimal-agent-plugins/          # submodule → gastonmorixe/minimal-agent-plugins
├── minimal-agent-cli/              # submodule → gastonmorixe/minimal-agent-cli
├── minimal-agent-web/              # submodule → gastonmorixe/minimal-agent-web
├── minimal-agent-config/           # submodule → gastonmorixe/minimal-agent-config
├── package.json                    # workspace root, tool catalog, orchestration scripts
├── scripts/                        # pin, catalog, worktree and version scripts
├── AGENTS.md                       # you are here
├── CHANGELOG.md
├── LICENSE                         # proprietary, all rights reserved
└── README.md
```

| Path                     | What it is                               | Where to work                         |
| ------------------------ | ---------------------------------------- | ------------------------------------- |
| `minimal-agent-core/`    | Harness, plugin-api, agent loop, TUI     | Core PRs / `bun run check` **here**   |
| `minimal-agent-plugins/` | First-party plugins (`ma-*-plugin`)      | Plugin PRs / `bun run check` **here** |
| `minimal-agent-cli/`     | Terminal host; TUI moves here at cutover | CLI PRs / `bun run check` **here**    |
| `minimal-agent-web/`     | Bun server + Vite/React frontend over core | Web PRs / `bun run check` **here**  |
| `minimal-agent-config/`  | Shared Biome, oxlint and tsconfig bases  | Config changes, then each consumer's `bun run check` |
| monorepo root (`.`)      | Workspace root, tool catalog, submodule pins | Catalog bumps, pin bumps, scripts |

Each submodule keeps its own git history, `bun.lock` (or local install), CI, and
`AGENTS.md`. Read those before changing product code:

- [`minimal-agent-core/AGENTS.md`](minimal-agent-core/AGENTS.md)
- [`minimal-agent-plugins/AGENTS.md`](minimal-agent-plugins/AGENTS.md)
- [`minimal-agent-cli/AGENTS.md`](minimal-agent-cli/AGENTS.md)
- [`minimal-agent-web/AGENTS.md`](minimal-agent-web/AGENTS.md)
- [`minimal-agent-config/README.md`](minimal-agent-config/README.md)

## Build, test, lint (monorepo)

The root is a Bun **workspace root**, so one install links every consumer to the
local core. Root scripts `cd` into each tree for the gates.

Every day:

```bash
bun install              # the one install: links local core into plugins, cli and web
bun run hooks            # once after a clone: commit hooks in the umbrella and in each submodule
bun run start            # CLI entrypoint (core is a library, no bin)
bun run check            # pin report, tool versions, then core, plugins, cli and web check
bun run test             # core test && plugins test && cli test && web test
bun run test:plugins     # plugins only: parallel per-package via --filter
bun run pins             # START HERE for pins: state of every pin and the next command (changes nothing)
```

Worktrees:

```bash
bun run worktree:new <name>   # a full worktree: umbrella + every submodule + one root install
bun run worktree:rm <name>    # remove it; stops on uncommitted files, stashes, and commits that are on no remote
```

When you land a change:

```bash
bun run pins:check       # fail if a core pin differs from the core gitlink, or a committed bun.lock from its package.json
bun run catalogs:check   # fail if a repo declares a tool version that differs from the root catalog
bun run pins:lock        # update the committed bun.lock of core, cli and web after a dependency change
bun run pins:config      # move the config pin of core, plugins and cli to the config gitlink (or <sha>); commits nothing
bun run pins:core        # rewrite consumer pins and stage core at a verified SHA. Preview with --dry-run
bun run pins:verify      # install each submodule alone, in a clone outside the umbrella (--check also runs its gate)
bun run pins:mains       # set every gitlink to origin/main, print old -> new (DETACHES each submodule)
```

Other:

```bash
bun run cli:compile:dev      # standalone binary, working-tree core -> minimal-agent-cli/dist/
bun run cli:compile:release  # standalone binary, the core commit the CLI pins
bun run link:status      # linked or pinned, per consumer
bun run link:dev         # DEPRECATED: the workspace already links core for dev
bun run submodules:status
bun run submodules:init  # git submodule update --init --recursive
```

`bun run install:all` is an alias of `bun install`. Inside the umbrella, an
install in any submodule is the root install, so there is nothing more to run.
`bun run link:reset` is removed: it prints a pointer to `pins:verify`.

### Gates that must stay green

- **Core:** `bun run --cwd minimal-agent-core check`  
  (typecheck, oxlint, format, biome, docs, arch tests, full suite)
- **Plugins:** `bun run --cwd minimal-agent-plugins check`  
  (typecheck, oxlint, format, biome, STE audit, tests)
- **CLI:** `bun run --cwd minimal-agent-cli check`  
  (typecheck, oxlint, format, biome, architecture preflight, tests)
- **Web:** `bun run --cwd minimal-agent-web check`  
  (typecheck, oxlint, format, biome, tests, build, Playwright e2e)

Root `bun run check` runs the pin report and `catalogs:check`, then the four
gates in that order. The `check` job of the umbrella CI runs the same four gates,
and then the self-test of the computer-use helper
(`bun run scripts/check-computer-helper.ts`, macOS only). These gates run on the
root install, so they use the local core checkout. `bun run pins:verify --check` runs each gate in a standalone clone,
on the pinned core. It runs fewer tests: the tests that need a sibling checkout
skip themselves.

### Plugin roots (dev mode)

- The CLI reads 3 plugin roots. Precedence: project, then user, then embedded.
- Project: `<cwd>/.agents/minimal-agent/plugins`. User: `~/.minimal-agent/plugins`.
  Embedded: the `../minimal-agent-plugins` checkout next to the CLI, or the
  dirs in `MINIMAL_AGENT_PLUGIN_SIBLINGS` (colon separated).
- Dev mode: a checkout dir holds at least one plugin package (a subdir with
  `manifest.json` or `provider.json`). Then the user tier is empty and the CLI
  does not clone the plugins repo. Edit `minimal-agent-plugins/` and run
  `bun run start` again. No symlink is necessary.
- Install mode (no checkout, for example the compiled binary): the CLI clones
  `minimal-agent-plugins` into `~/.minimal-agent/plugins` on the first
  interactive start when that dir is empty. `MINIMAL_AGENT_NO_PLUGIN_SYNC=1`
  stops the clone. The web server never clones.
- Project plugins load only after the user approved them (todo 001). A session
  on a terminal asks. Each other run skips them with one stderr line, unless
  `--trust-project-plugins` or `MINIMAL_AGENT_TRUST_PROJECT_PLUGINS=1` is set.
- The CLI does not read `~/.agents/plugins` or `<cwd>/.agents/plugins`. If one
  holds plugin packages, the CLI prints an "ignored legacy plugin root"
  warning. It moves nothing. Move the packages to
  `<cwd>/.agents/minimal-agent/plugins` yourself.

## Git and Bun workflow

### Start work

Run this example from the main checkout. From another checkout, use the
absolute path that `worktree:new` prints instead of the relative `cd` below.

```bash
bun run worktree:new my-fix                      # worktrees/my-fix, umbrella branch my-fix
cd worktrees/my-fix
git -C minimal-agent-plugins switch -c my-fix    # in each submodule that you will change
```

`worktree:new` checks out every submodule at the commit the umbrella records,
runs the root install, and sets up the commit hooks. It ends with a check that
the cli uses the core of that worktree. Keep it until handoff is complete.

### Change, test, commit

1. Edit in the submodule. Run that repo's gate: `bun run check` in it.
2. If you changed a dependency of core, cli or web, run `bun run pins:lock`
   at the umbrella root and add the new `bun.lock` to the commit.
3. Commit in the submodule, on your branch. The commit hooks check the commit
   format and the agent trailer (see "Git commits" below).

### Landing and local handoff

The landing agent owns both the remote landing and the shared `main` sync.
For a local update only, start at step 4 and omit the pushed SHA test.

1. **Set the push rule for steps 2 and 3.** Require explicit user authorization
   for each repo and branch, including script pushes. Otherwise stop before
   push. For each push, save the full SHA from `git rev-parse HEAD` as
   `<reviewed-sha>`. Review outgoing commits through that SHA and run the
   required gates on that clean checkout. Run `git fetch origin main` and
   require `git merge-base --is-ancestor FETCH_HEAD <reviewed-sha>` to pass.
   Recheck that `git rev-parse HEAD` still equals `<reviewed-sha>` and the
   checkout is clean. Push with `git push origin <reviewed-sha>:refs/heads/main`.
   Fetch again and require `git merge-base --is-ancestor <reviewed-sha> FETCH_HEAD`
   to pass. Record that exact SHA as `<pushed-sha>`, not a later tip.
2. **Land children first.** Apply step 1 to each changed child, including pin
   consumers. Require its HEAD and staged gitlink to match its saved
   `<reviewed-sha>` (example: `git add minimal-agent-plugins`). For umbrella-only
   docs, skip child pushes and stage only the intended files.
3. **Land the umbrella last.** Commit the intended changes and apply step 1.
   During review, compare each changed `git ls-tree <reviewed-sha> <path>`
   gitlink with the child's saved published SHA. Require `bun run pins:check`
   and `bun run check` before pushing. Keep the umbrella SHA for the local check.
4. **Locate and coordinate.** Use `git worktree list --porcelain` to find the
   unique `branch refs/heads/main`. Confirm its path, branch and origin. Never
   switch the task worktree to `main`. Coordinate with active users first.
   Only this authorized handoff may touch shared `main` from another worktree,
   not development. Stop on competing use or an uncertain target. For work
   directly on an exclusive `main`, check the same checkout.
5. **Preflight there before moving anything.** Run `git fetch origin main`.
   Save `git rev-parse FETCH_HEAD` as `<target>`. Require both
   `git merge-base --is-ancestor HEAD <target>` and
   `git merge-base --is-ancestor <pushed-sha> <target>` to pass. Inspect the
   full incoming range, including later pushes and child gitlink changes.
   In the umbrella and each initialized child recursively, check
   `git status --ignore-submodules=none` and pending operations. In each child
   run `git fetch origin main` and `git merge-base --is-ancestor HEAD FETCH_HEAD`,
   even on detached HEAD. Stop on failed checks, local-only commits, conflicts,
   pending operations, tracked or staged edits, unexplained gitlink differences
   or a dirty child that would move. Compare incoming paths in each repo with
   untracked and ignored files. Stop on overlap or uncertainty. Preserve
   unrelated untracked files. They alone do not block sync. Non-overlap never
   waives the shared checkout's tracked-change rule.
6. **Sync the verified target.** Recheck ownership, branch, HEAD and status.
   If behind, run `git merge --ff-only <target>` without another pull. When
   children need initialization or alignment, run
   `git submodule update --init --recursive --checkout` at the recorded commits,
   never `--remote` or `pins:mains`. Run `bun install` at the shared root.
   Skip needless moves on an already synced checkout, not verification.
7. **Check the result there.** Require `bun run pins:check` and `bun run pins`
   to pass. Stop on fetch warnings. Report outstanding advice. `Next: Nothing`
   alone proves neither sync nor CI. Confirm `git rev-parse HEAD` equals
   `<target>` and fresh `git rev-parse origin/main`. Compare each child HEAD
   to its parent's `git ls-tree HEAD <path>` and check
   `git submodule status --recursive` for missing entries or `-`, `+`, `U`
   prefixes. Require a match and recheck branch and status in each repo.
   Report remote SHAs, local path and SHA, checks and exit codes, and CI for
   the pushed SHA separately. Notify affected peers of the result, including
   any local block or pending CI.

> **Warning:** On drift, rejection or partial failure, stop and report what
> landed, the exact blocker and the next safe step. Never force, stash, clean,
> reset or discard work. Restart from the relevant preflight with fresh refs.
> Reconcile only your unpublished work, rerun affected gates and skip verified
> successes. Do not repeat successful pushes or hand sync commands to the user.

### Pin examples for step 2

For config, verify and stage the config gitlink first. Preview with
`bun run pins:config --dry-run`, then run `bun run pins:config`. For each
`ok on origin/main` skip, fetch main and save its full published SHA. Verify
its config pin and any tracked lockfile against the config gitlink. Apply
step 5's child checks to that task checkout. Only fast-forward a clean
checkout to the saved SHA. Stop on divergence or overwrite risk. Verify HEAD
and stage its gitlink without a duplicate push.

Check core, plugins and cli pins and tracked lockfiles. `pins:lock` updates
standalone lockfiles only. Run `bun install` at the task worktree root before
gates. Commit changed consumers and apply steps 1 and 2. Use the verified
core SHA for the refresh below, even if config skipped core.

For core, tell active sessions and exclude concurrent core pin landings.
After verifying the published core SHA, use the manual path even on `main`:

```bash
bun run pins:core <verified-core-sha> --dry-run
bun run pins:core <verified-core-sha>         # stages core and edits consumers
bun run pins:lock cli web
```

Resolve warnings first. Commit changes in plugins, cli and web and apply
steps 1 and 2. Stage the final gitlinks, including skipped consumers. For a
config refresh, verify each recorded consumer commit pins the config gitlink.
Stop on mismatch. The config check in `bun run pins:check` is advisory.
Use `bun run pins:verify --check` for standalone gates.

### Get the latest

Use the [local handoff](#landing-and-local-handoff) from step 4. Do not move
another session's worktree. A clean child at its previous recorded commit
can still need alignment after a partial sync. Verify that history first.

### Git rules for submodules

A gitlink (mode `160000`) must refer to a published commit or clones and CI
can fail with `not our ref`. Checkout updates can detach HEAD. Protect even a
clean detached checkout with the preflight above.

Git references: [worktrees](https://git-scm.com/docs/git-worktree),
[push](https://git-scm.com/docs/git-push), [fetch](https://git-scm.com/docs/git-fetch),
[revisions](https://git-scm.com/docs/git-rev-parse),
[ancestry](https://git-scm.com/docs/git-merge-base),
[changes](https://git-scm.com/docs/git-diff), [gitlinks](https://git-scm.com/docs/git-ls-tree),
[status](https://git-scm.com/docs/git-status),
[fast-forward](https://git-scm.com/docs/git-merge) and
[submodules](https://git-scm.com/docs/git-submodule).

- **`bun run pins:mains` also detaches HEAD** (`git checkout --detach
  origin/main`) in every submodule, with no prompt. Commit on a branch first.
- **Do not use `git worktree remove --force`** on a worktree with submodules.
  It deletes the submodule repos of that worktree and everything that is only
  there. Use `bun run worktree:rm <name>`. It stops on an uncommitted or
  untracked file, on an ignored file that no tool makes again (a note under
  `research/`), on a stash, and on a commit that is on no remote. It fetches
  first, so it needs the remotes. `--force` overrides reports of unsaved work,
  not path checks. Do not use it to bypass a stop you do not understand.
- **Do not run `git worktree prune`** while the folder of another worktree is
  absent (moved, or on a disk that is not mounted). It deletes the data of
  that worktree, with the repos of its submodules.
- **Before you move a checkout that is not yours** (the shared checkout, a
  worktree of another session), check that it has no tracked changes and no
  commit that is on no remote, in the umbrella and in each submodule.
- Nested `.git/` directories inside submodules (not absorbed into
  `.git/modules/`) are intentional when local `git worktree` layouts need a
  stable absolute gitdir path through a sibling symlink.

## Bun workspaces

The monorepo root `package.json` is a Bun workspace root. It runs one install
graph over all five submodules.

- **Root `workspaces` names the five submodules, and every entry is a glob.**
  The first entry is `minimal-agent-{core,plugins,cli,web,config}`. A plain
  directory name for a missing directory fails the install with
  `error: Workspace not found`, and the umbrella `commitlint` job runs
  `bun install` at the root with no submodule checkout. A brace list is a glob:
  it matches nothing and passes.
- **Do not widen the list to `minimal-agent-*`.** Bun does not read
  `.gitignore` for workspace globs. A wide pattern also takes local projects
  next to the submodules (`minimal-agent-studio/`, `minimal-agent-inspector/`)
  into the root install. To add a submodule, add its name to the first entry:
  `bun run catalogs:check` fails while a submodule matches no pattern.
- **Nested members must be listed too.** Listing `minimal-agent-plugins` is not
  enough: `minimal-agent-plugins/ma-*` must also appear, or the plugin packages
  keep the pinned core. The same holds for `minimal-agent-web/{app,server}` and
  `minimal-agent-core/tools/*`.
- **`overrides` carries `"@minimal-agent/core": "workspace:*"`.** Every consumer
  that declares core then resolves it to the local checkout, with no commit and
  no re-pin. A plain `bun install` inside a submodule keeps working: it is the
  root install, with the root lockfile.
- **Bun reads `overrides` only from the root of an install.** The `overrides`
  in a submodule `package.json` apply to its standalone install and are ignored
  here. So a version guard must be in both places: `brace-expansion` is in the
  root and in core, plugins, cli and web. `@types/node` is forced to `^26` at
  the root (web's old `^24` broke the cli typecheck), and every repo that
  declares it must declare `^26`.
- **The root lockfile is gitignored.** A fresh resolve follows the catalog
  ranges, so pin a tool exactly in the catalog when an upgrade must be
  deliberate. The root `catalog` declares the tool versions for the root
  install. The catalogs of core and plugins, the literal versions in cli and
  web, and the `@minimal-agent/config` peers hold the same versions for the
  standalone installs. `bun run catalogs:check` fails when they differ.
- **`catalog:` resolves only against the root of an install.** A repo that
  writes `catalog:` needs its own `workspaces.catalog`, or its standalone
  install fails with `catalogs require a "workspaces" field`. Core and plugins
  have one. Cli and web write literal versions.
- **Inside the umbrella you cannot test a standalone install.** An install in
  any submodule is the root install: it never reads that submodule's
  `bun.lock`, and `--frozen-lockfile` there tests the root lockfile. The
  umbrella CI `check` job has the same limit. Use `bun run pins:verify`, which
  installs each submodule in a clone outside the umbrella. To update a
  submodule lockfile after a dependency change, run `bun run pins:lock` and
  commit the new `bun.lock` in that repo.

Per submodule:

- **Core** workspaces: `tools/docs`. `plugin-api/` is a folder inside the
  `@minimal-agent/core` package (exported as `@minimal-agent/core/plugin-api/*`),
  not a workspace package.  
  Toolchain versions live under its own `workspaces.catalog` and are referenced
  as `"catalog:"` from its `devDependencies`. `tools/docs` keeps TypeScript 6
  for typedoc; only `bun-types` is catalogued there.
- **Plugins** workspaces: `ma-*-plugin` and `ma-*-kit`. Same catalog pattern.
  Its `bun.lock` is gitignored, so its standalone install is not frozen.  
  `bun run test:plugins` runs `bun --filter 'ma-*' test` in parallel. Per-package
  `test` scripts use `bun test --pass-with-no-tests` so empty packages do not
  fail the fan-out.
- **CLI** has no workspaces of its own. It declares `@minimal-agent/core` by a
  git URL pin, which the root `overrides` replaces with the local workspace
  during a root install. It writes literal tool versions, and commits its
  `bun.lock`.
- **Web** workspaces: `server`, `app`. It declares `@minimal-agent/core` by a
  git URL the same way the CLI does, writes literal tool versions, and commits
  its `bun.lock`.

The committed pins stay. A standalone clone of one repo and the cli release
build resolve the pinned core, because they have no monorepo root above them.
The umbrella CI `check` job does have the root above it, so it runs the gates
on the core gitlink checkout, not on the pinned git copy.

A test that needs a core module with no public subpath imports it through the
installed package directory (`../node_modules/@minimal-agent/core/src/x.ts`),
never from the sibling checkout (`../../minimal-agent-core/src/x.ts`). The
second form exists only in the umbrella, and a plugins guard test rejects it.

## Shared tool config

`minimal-agent-config` publishes `@minimal-agent/config`. Core, cli and plugins
extend it for Biome, oxlint and TypeScript, and keep only what is repo-specific:

- **biome**: `$schema`, `files.includes`, and any local `assist` override in
  OBJECT form. The shorthand `"organizeImports": "on"` does not override the
  base groups.
- **oxlint**: `categories`, `settings`, `jsPlugins`, `ignorePatterns`,
  `overrides`, the jsdoc rules, `max-lines`, and every `tsdoc/*` rule. Only
  `plugins`, `options` and `rules` are inherited, and jsPlugin specifiers
  resolve from the repo root, not from the config package.
- **tsconfig**: `include`, `exclude`, and any extra compiler flags. The base
  holds `compilerOptions` only.

See `minimal-agent-config/README.md` for the exact lines.

Two facts about how config installs:

- The root `overrides` has no entry for `@minimal-agent/config`. Core, plugins
  and cli install the git copy at their own config pin, also inside the
  umbrella. An edit in `minimal-agent-config/` reaches them only after a
  config commit and a new pin in each repo. `bun run pins:config` moves the
  pins, and `bun run pins` says when one is behind the config gitlink.
- The `peerDependencies` of `@minimal-agent/config` are one of the places that
  hold the tool versions. `bun run catalogs:check` compares them with the root
  catalog.

## License and public docs

All remotes (`minimal-agent`, `minimal-agent-core`, `minimal-agent-plugins`,
`minimal-agent-cli`, `minimal-agent-web`) are **proprietary**: Copyright Gaston Morixe, all
rights reserved (`LICENSE`, `package.json` → `"license": "UNLICENSED"`). Do not
add MIT/Apache badges or “open source” language. READMEs are written as if the
repos may be public someday: no machine-local paths (`~/Projects/...`), no
personal worktree rewire notes.

## Git commits (Conventional Commits)

Commit subjects follow [Conventional Commits](https://www.conventionalcommits.org/)
(`feat:`, `fix:`, `chore:`, …). Husky + Commitlint enforce this on `commit-msg`
in this repo and in core, plugins, cli and web (`commitlint.config.js`,
`.husky/commit-msg`). `minimal-agent-config` has no hook: follow the same
format there.

`bun run hooks` sets the hooks up in the umbrella and in each submodule. Run it
once after a clone. `bun install` also does it, through each `prepare` script,
but not on a machine where lifecycle scripts are off (`ignore-scripts` in
`~/.npmrc`, which Bun reads). `bun run worktree:new` sets them up for a new
worktree. To check: `git -C <repo> config --get core.hooksPath` prints
`.husky/_`. A repo with no hook accepts any commit message, so check before
you commit.
CI also runs a `commitlint` job (`bun run commitlint:last` on push; range lint
on PRs). Local check: `echo 'feat: ok' | bun run commitlint`.

## Git commits (agent Co-authored-by trailer)

Every commit made by an agent must include a `Co-authored-by` trailer for the
**current session** (name + short session id). This is a **local audit trail**
("which agent session authored this commit"). It is **not** a GitHub co-author,
not a second GitHub user, and not GitHub contributor attribution.

Format:

```
Co-authored-by: {Name} <{short-sid}@minimal-agent>
```

- `{Name}` — session name (`MINIMAL_AGENT_AGENT_NAME` / `SessionInfo` / TUI),
  e.g. `Veronica`
- `{short-sid}` — first 8 hex characters of `MINIMAL_AGENT_SESSION_ID`, e.g.
  `1a2b3c4d` from `1a2b3c4d-…`

Example:

```
Co-authored-by: Veronica <1a2b3c4d@minimal-agent>
```

Put the trailer on its own line at the end of the commit message with a blank
line before it. Prefer a HEREDOC so git keeps the trailer:

```bash
git commit -m "$(cat <<'EOF'
fix: explain the change briefly.

Co-authored-by: Veronica <1a2b3c4d@minimal-agent>
EOF
)"
```

Or append with Git's native flag:

```bash
git commit -m "fix: explain the change briefly." \
  --trailer "Co-authored-by: Veronica <1a2b3c4d@minimal-agent>"
```

**Enforcement:** when `MINIMAL_AGENT_SESSION_ID` is set, `.husky/commit-msg`
runs `scripts/check-agent-coauthor.sh` after Commitlint. Missing or wrong
trailers (sid / name) fail the commit. Human commits (env unset) are not gated.
Agents must not bypass with `--no-verify`.

## What not to do here

- Don’t implement harness features in the monorepo root.
- Don’t commit secrets, credentials, or `private/` research (those stay
  gitignored inside core).
- Don’t rewrite submodule history from the monorepo; work in the child repo.
- Don’t force-push any `main`.
- Don’t move pins by hand. `bun run pins` names the command.
- Don’t run `bun install --frozen-lockfile` in a submodule to test its
  lockfile: inside the umbrella that tests the root lockfile. Use
  `bun run pins:verify`.

## Versioning and releases

This section is the tracked process summary. The longer process doc moved to
the gitignored `research/` folder in `cc89102`.

**Scheme**

| Kind           | Where                                                                         | Form                                           |
| -------------- | ----------------------------------------------------------------------------- | ---------------------------------------------- |
| package.json   | monorepo, core (+ tools/docs), plugins root + every `ma-*-plugin`, cli        | `0.1.0` (semver)                               |
| Stable git tag | each of the four remotes                                                      | `v0.1.0` (must match that repo’s package.json) |
| Core nightlies | core `release.yml`, on each push to `main`: a source tarball                  | `v0.1.0-nightly.<UTC-stamp>`                   |
| Cli nightlies  | cli `release.yml`, one time each day: the compiled binaries (newest 7 kept)   | `v0.1.0-nightly.<UTC-stamp>`                   |

Keep the four remotes on the **same** stable version when cutting a coordinated
release. Nightlies are pre-releases of core and of the cli. They do not bump
package.json.

**Tooling** (from monorepo root):

```bash
bun run version:status                 # drift + tags at a glance
bun run version -- set 0.2.0           # write package.json everywhere
bun run version -- set 0.2.0 --tag     # + annotated tags
bun run version -- set 0.2.0 --tag --push
bun run version -- set 0.2.0 --targets core --tag --push
bun run version -- tag 0.2.0 --push    # tag only (package.json already set)
```

`scripts/version.ts` stages only the package.json files it rewrites. Unrelated
WIP blocks the commit unless you pass `--allow-dirty`. After core/plugins
commits, it also commits monorepo submodule pin bumps.

**CI (GitHub Actions)**

| Repo     | Workflows                                                                                                              |
| -------- | ---------------------------------------------------------------------------------------------------------------------- |
| core     | `ci.yml` (commitlint only), `release.yml` (nightly on main + stable on `v*`, tag must match package.json, no gate)     |
| plugins  | `ci.yml` (commitlint only), `release.yml` (stable `v*` only)                                                           |
| cli      | `ci.yml` (commitlint only), `release.yml` (daily nightly + stable on `v*`: compiled binaries, no gate, binary e2e)     |
| web      | `ci.yml` (commitlint only)                                                                                             |
| monorepo | `ci.yml` (commitlint + submodule retry + core, plugins, cli, web checks + helper self-test), `release.yml` (stable `v*` + pin notes)     |

**The monorepo CI is the only full gate.** Core, cli, plugins and web depend on
private git repos (`@minimal-agent/core`, `@minimal-agent/config`), and each
repo's own `GITHUB_TOKEN` cannot read another private repo. So their standalone
workflows install only the pinned `@commitlint/*` packages (a `jq` filter of
package.json) and lint the commit message. No deploy keys and no per-repo
secrets. To gate a submodule change, push it, then bump its gitlink here: the
monorepo `ci.yml` runs all four `bun run check` gates on that commit, and the
self-test of the computer-use helper. The job
installs at the root, so it uses the core gitlink checkout and does not read
the committed lockfiles of the submodules. `bun run pins:verify` tests those.

Private submodule clones in monorepo CI use the `minimal-agent-ci` GitHub App
(contents:read + metadata:read, installed on all six repos). The `check` job
runs `actions/create-github-app-token@v3` with `vars.MA_APP_ID` and
`secrets.MA_APP_PRIVATE_KEY` to mint an installation token (1h lifetime)
scoped to core, config, plugins, cli and web. `actions/checkout@v7` takes
`token: ${{ steps.app-token.outputs.token }}`, then
`git submodule update --init --recursive` runs with retries; the same token
(as `https://x-access-token:<token>@github.com/`) also rewrites the `git+ssh`
URLs the cli, plugins, and web use to install `@minimal-agent/core` and
`@minimal-agent/config`. Default `GITHUB_TOKEN` cannot clone
other private repos, which is why only the monorepo runs the full gate. CI pins public Bun **1.5.0** and Node **26** (the current LTS), the same as
local, and `engines.bun` requires `>=1.5.0`. Local canary/patched Bun is not what workflows
download. Action majors: `actions/checkout@v7`, `actions/setup-node@v7`, `oven-sh/setup-bun@v2`,
`actions/upload-artifact@v7` (core release), `softprops/action-gh-release@v3`.

## Related remotes

| Role          | GitHub                                                |
| ------------- | ----------------------------------------------------- |
| This monorepo | https://github.com/gastonmorixe/minimal-agent         |
| Core harness  | https://github.com/gastonmorixe/minimal-agent-core    |
| Plugins       | https://github.com/gastonmorixe/minimal-agent-plugins |
| CLI           | https://github.com/gastonmorixe/minimal-agent-cli     |
| Web           | https://github.com/gastonmorixe/minimal-agent-web     |
| Shared config | https://github.com/gastonmorixe/minimal-agent-config  |
