# 010: Make keep the default thinking mode for Claude 5.x

- **Status:** blocked by [008](008-thinking-keep-mode.md) and [009](009-cache-miss-causes.md)
- **Type:** proposal, phase 4 of the thinking and cache work
- **Priority:** P3
- **Area:** core
- **Spec author:** Veronica (8232d9ac), 2026-12-23

## Proposal

Change the default from strip to keep for Claude 5.x only. Claude 4.x and other providers stay on strip. An explicit flag, environment value or config value still wins.

## Conditions before the change

- 008 and 009 are on `main` and their tests pass.
- A long live test on Opus 5.6 and on Sonnet 5.6: at least 50 turns, more than 200,000 tokens, heavy and interleaved thinking, and more than 250 KB of kept signatures.
- The live test has no stop and no unexplained 400 error.

## Open question

An old 400 error came at 223 KB of signatures on a 4.8 model. Its cause is not known. The live test must show if 5.x has the same limit.

## Done when

- The default is changed, and one config key changes it back.
