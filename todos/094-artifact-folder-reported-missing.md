---
project: "minimal-agent"
id: "094"
title: "A sub-agent artifact that is a folder is reported as missing"
type: finding
status: open
priority: P3
area: ["ma-sub-agents-plugin"]
found-by: { name: Edward, sid: "ef09d7de-b96d-4a72-bdc9-817455c2aefc" }
source: "Side finding of the lead session ef09d7de on 2027-01-01, seen 5 times. The cause is code reading."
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

# 094: A sub-agent artifact that is a folder is reported as missing

## Problem

When a sub-agent lists a folder in `artifacts`, its result starts with a false warning. Example: "⚠ 1/4 declared artifact(s) missing: .../design/D2-concept-inline/frames", while that folder had 24 files. The lead then checks work that is complete, or learns to ignore the warning.

## Evidence

- **Status:** Verified Live for the symptom (lead's report, 5 times). The cause is code reading at plugins `4396af2a`.
- **Cause:** `isContractedFilePresent` is true only for a regular file with a size above 0 (`minimal-agent-plugins/ma-sub-agents-plugin/lib/report.ts:233-236`). The warning uses the same check for the list that the sub-agent declared (`minimal-agent-plugins/ma-sub-agents-plugin/lib/spawn.ts:350-356`, `:722`).
- **On purpose for the contract:** a unit test expects `false` for a folder (`minimal-agent-plugins/ma-sub-agents-plugin/lib/report.test.ts:220`). The rule is for `expectArtifacts`, where the lead asks for files.
- **Text:** the tool asks for "the full paths of the files that you made or changed" (`minimal-agent-plugins/ma-sub-agents-plugin/manifest.json:164`). It does not say that a folder is refused.

## Proposal

No design here. Decide if a folder is a valid declared artifact, or if the text and the warning must say that only files count.

## Done when

- A folder with files in it is never called "missing".
- A path that does not exist, and an empty file, still give the warning. Tests cover the 3 cases.
