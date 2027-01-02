---
project: "minimal-agent"
id: "098"
title: "Glob walks the full tree also for a pattern with a folder prefix"
type: finding
status: open
priority: P3
area: ["core"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of the lead session ef09d7de on 2027-01-01 (4 times), seen again by 8f3804a4 at about 20:33 EST. Cause by code reading."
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

# 098: Glob walks the full tree also for a pattern with a folder prefix

## Problem

In the monorepo root, `Glob` with the pattern `todos/05*.md` takes 10 s and ends with "glob stopped after 10000ms: partial results". The notice says "Make the pattern narrower", but the pattern is narrow. Each such call costs 10 s, and a result can miss files.

## Evidence

- **Status:** Verified Live for the symptom. The call at 20:33 EST gave the 10 files `050` to `059`, then the notice. The cause is code reading at core `8d0333f9`.
- **No use of the prefix:** the walk starts at the root and adds each folder to its list (`minimal-agent-core/src/tools/glob-walk.ts:123`, `:159`). The pattern only tests a path after the folder was read (`:153`).
- **What it skips:** names that start with a dot, and `node_modules` and `.git` (`minimal-agent-core/src/tools/glob-walk.ts:71`, `:148`, `:152`). So `.git/modules` is not walked.
- **No `.gitignore`:** the walk does not read it. `worktrees/` is ignored by git, but has 264765 of the 288738 folders under the root that the walk can enter (counted with `find`, same skip rules).
- **Limit:** 10 s, `minimal-agent-core/src/tools/glob-walk.ts:44`.

## Proposal

No design here. A way around it today: give the folder in `path` and only the file part in `pattern`.

## Done when

- A pattern with a fixed folder prefix reads only folders that can hold a match. A test counts the folders that were read.
- It is decided if `Glob` obeys `.gitignore`, and the tool description says it.
