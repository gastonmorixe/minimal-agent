---
project: "minimal-agent"
title: "Changelog"
type: changelog
status: living
scope: monorepo
working-dir: "."
created-at: "2026-07-12T20:53:58-0400"
updated-at: "2027-01-02T06:45:00-0500"
format: "Keep a Changelog (pragmatic, date-stamped) + YAML frontmatter audit trail"
latest-unreleased:
  - id: "2027-01-02-iterm2-status"
    type: fix
    status: landed
    detail: "Bump plugins 56fbdd13 and cli 583553d6. In iTerm2, the tab keeps the status working after a cd of the agent, and it shows the session title. iTerm2 reads a directory (OSC 7) as a new shell prompt and removes the status, so the CLI sends the present status again directly after each directory. The title goes out as OSC 0, for the tab and the window. Both titles come back at exit in a terminal with a title stack. Tested live in iTerm2 3.7.11. Not tested live: a second notification of iTerm2 after a repeated status. Two timing faults in the terminal status tests are corrected."
  - id: "2027-01-02-intercom-flood-recovery"
    type: fix
    status: landed
    detail: >-
      Bump core 48eae6b3, plugins eb019e8c, CLI 44dfa71f and web 4dc585a3.
      Intercom reads bounded windows, combines notices and summarizes excess mail.
      Use IntercomInbox with id, part or after to read omitted messages. Only unread
      pages move the manual read mark. A failed turn releases unconfirmed mail.
      The CLI merges pending wakes and restores typed input after failed recovery.
      Context retries exclude marked attachments and stop without progress.
      Restart running sessions to load the changes. A restart before a delivery gap
      closes can repeat an earlier message. The original mailbox stays on disk.
  - id: "2027-01-02-help-plugins-env"
    type: feat
    status: landed
    detail: "Bump cli 266a50ff. --help reads the real plugin catalog: it shows the number of enabled plugins and the names of the disabled ones, and --help --all shows all names. ENVIRONMENT has 12 new rows, for example MINIMAL_AGENT_HOME and MINIMAL_AGENT_AUTH_FILE. The CLI README tells what occurs after an empty reply. No setting changed."
  - id: "2027-01-02-empty-reply-intercom"
    type: fix
    status: landed
    detail: >-
      Bump core 99b32215, plugins eb35c060, CLI 3d62e583 and web c7eb2746.
      An eligible empty reply can trigger one extra model request with the full context.
      No empty reply retry after tool calls or on resume. An unresolved empty reply does not
      change the exit code. A worker without an answer or explicit result reports incomplete.
      Intercom offers rolled-back mail again on the next independent turn. Rollback does not
      start a wake. Without another turn, mail stays pending. A crash before confirmation or
      before an earlier delivery gap closes can repeat a message with the same ID.
      Rejected overflow attempts can still contain duplicate copies of the input (056).
  - id: "2027-01-01-write-full-read"
    type: fix
    status: landed
    detail: "Bump core 8d0333f9, plugins 4396af2a, CLI 72d85f95 and web 190c5494. With tracking enabled, Write requires a full Read of the current file. Pages count together. Edit can use a partial Read. The built-in SDK executor credits a Read after the transcript append. A custom executor that clones or omits the context can grant credit earlier and permit an overwrite after a crash."
  - id: "2027-01-01-rex-input-row"
    type: fix
    status: landed
    detail: "Bump CLI 8f1aaf1e. The CLI keeps the last character when input fills a terminal row. Offline replays covered full rows and resizing. No live test in Rex."
  - id: "2027-01-01-openai-files-websocket"
    type: feat
    status: landed
    detail: "Bump core 1173023d, plugins fffbd3bc, cli d6a04cdd and web d30b9972. Large images and files go to OpenAI one time, and later requests send only the file id (Responses API). Uploads are on by default for the API key and for the ChatGPT login. When a request has 4 MB or more of files, the plugin uploads each file of 100 KB or more. MINIMAL_AGENT_FILES_API_THRESHOLD_BYTES=<n> changes the limit. With an API key, a file has a life of 24 h. With the ChatGPT login, the files stay on the ChatGPT account, and we know no call that deletes them. To opt out for this login, set MINIMAL_AGENT_OPENAI_CHATGPT_UPLOADS=0. New and optional: MINIMAL_AGENT_OPENAI_WEBSOCKET=1 uses a WebSocket for OpenAI Responses and sends only the new items of a turn. It is off by default, it does not use HTTPS_PROXY, and MINIMAL_AGENT_TRANSPORT=fetch turns it off. The CLI --help and README show the 3 settings, the exit codes and the retries. Upgrade core before the plugins. Refresh the core pin in plugins, CLI and web."
  - id: "2027-01-01-real-reply-end"
    type: fix
    status: landed
    detail: "Bump core 49b1a756, plugins 9088221b, cli 6e75aa52 and web 05bf1540. A model reply that the server cut, refused or ended at a limit is never shown as a good end: the events, the turn hooks and the result line have the outcome and the reason, and a one-shot run that is cut or failed exits 1. A cut reply is sent again at most 3 more times in a row. A lost connection, and a reply with no content and no end mark, have no limit, with a wait of 60 s at most. A tool call with lost input never runs. A compaction summary with a bad end never replaces the history, and an automatic compaction that always fails sends 34 requests in 24 h, not 11520 (fake server and clock, one turn each minute). Web: a real session waits up to 60 s between retries, not 300 ms. The terminal shows `Finished` after a good end. Known limits: some cut memory summaries cost more requests than in 0.1.4 (31 of 209 tested cases), and a request can still hang when the connection ends before the response headers, as in 0.1.4. Known gap, not new: when the provider says that a reply is complete, but it has no text and no tool call (for example only reasoning), the turn still ends as completed, with no notice and no retry. Live test before the last rebase, with small models: Anthropic (10 requests) and OpenCode Go (9 requests), with no false cut and no false warning. GPT-4.1 through the generic endpoint, after the rebase (6 requests): no false cut and no false warning, and 3 of 4 checks passed. The output limit check continued correctly, but the answer did not have the exact lines that the test asked for. The cause is not known, because the test saves no reply text. The OpenAI plugin was not tested live. All other tests used fake servers."
  - id: "2027-01-01-schedule-delivery"
    type: feat
    status: unreleased
    detail: "The CLI keeps only the newest pending check per recurring schedule by default. Use --delivery all to queue every check. Upgrade core and CLI before the schedule plugin. Refresh the core pin in CLI, plugins and web. Web behavior does not change. See docs/schedule-delivery.md."
  - id: "2027-01-01-background-count"
    type: feat
    status: landed
    detail: "Bump plugins 8f6d1d70 and cli 531914e (tests only). After a turn, the terminal shows `Waiting for 2 background tasks` while sub-agents or background jobs run, and not the end of the turn. ma-sub-agents-plugin and ma-background-plugin now emit background.didChange. This removes the limit in the entry 2027-01-01-terminal-status that nothing emits this event. A job with a time limit of more than 1 hour, or with no limit, does not count, because it is usually a server. Tested offline in a private PTY."
  - id: "2027-01-01-terminal-status"
    type: feat
    status: landed
    detail: "Bump core 6c59cd1d, plugins 4aed2356, cli 6b607cc and web 6a035f9 (pin refresh only). Two new plugins, on by default in the REPL. ma-terminal-plugin shows in the terminal if the agent works, waits for the user or stopped with an error (OSC 7501), sets the tab title (OSC 2) and sends the directory (OSC 7). Where the terminal does not support OSC 7501, it can show a progress bar (OSC 9;4) and send a notification. ma-rex-plugin gives the Rex pane the session title and sets the previous name again at exit. Core has three new events for observation: work.didChange, wait.didChange and background.didChange. The CLI has ctx.terminal: it checks each sequence, filters the answers of the terminal and resets the terminal at exit. Known limits: a good end shows `Turn ended`, not `Finished`, until core sends the outcome of a turn. Nothing emits background.didChange yet, so a turn can show its end while sub-agents or background jobs run. Tested offline in a private PTY, with no live test in Rex or iTerm2."
  - id: "2026-12-31-web-file-records"
    type: fix
    status: landed
    detail: "Bump core 293fa0bf, plugins 6c221c0d, cli 4b459682 and web 5be4ceff. Web: Edit and Write of an existing file need a Read in the same web session, and they refuse a file that changed after that Read. Before, the web host had no Read record, so Write could replace a file that the session never read, and a change by a different session was not found. A Write of a new file needs no Read. The record stays after a change of the model or the provider. With MA_WEB_PERSIST_DIR it is also in <id>.files.jsonl in that folder, else it is in memory only. FilesStats now works in a web session. Needs the core of the same release (option fileTrackingStore of toolExecutorFor)."
  - id: "2026-12-28-release-0.1.4"
    type: release
    status: landed
    detail: "Release 0.1.4 of the umbrella, core 99b3bb00, plugins 3383d854, cli 25016088 and web 64a34e19. ESC and Ctrl+C stop a turn while its start hooks run. The session index saves the length of a prompt, not its text. The ask mode refuses the skill tools that change data. Known limit: an ESC that arrives in the same read as Enter does not stop the reply (todo 049). The changelogs of core, plugins and cli have a 0.1.4 part."
  - id: "2026-12-27-tool-group-writes"
    type: feat
    status: landed
    detail: "Bump core 6df8cbb1, plugins af0a3baf, cli aa8307c and web b862662 (pin refresh only). A skill tool declares `readOnly`, and the ask mode refuses each skill tool with `readOnly: false` or no value through the mode group `@writes`. Each tool of a project skill counts as false. A one-shot run (`-p`) starts in ask, so a script that uses a changing skill tool sets the mode or allows that tool in the config. In the user config, `allow: [\"*\", \"X\"]` now opens X, and a user deny wins over a shipped allow. It is a guard against accidents, not a sandbox. A host with no modes (web) and an ACP session with no mode have no gate."
  - id: "2026-12-27-release-0.1.3"
    type: release
    status: landed
    detail: "Release 0.1.3 of the umbrella, core 29033741, plugins 17793453, cli ce04ada6 and web 806c1900. It holds all entries below that are newer than 0.1.2. The main fixes: a tool call with broken, cut or unclear input does not run, two open calls do not swap their input, and a call that waits does not start after an abort. The changelogs of core, plugins and cli have a 0.1.3 part."
  - id: "2026-12-27-web-repeat-limit"
    type: fix
    status: landed
    detail: "Web: a turn now stops with `repeated_tool_error` after 4 consecutive identical tool failures, or after 8 identical failures in one run, also when other calls succeed between them. The counts belong to one session and to each tool adapter, and a new prompt starts new counts. Before, the web host did not stop repeated tool failures. Needs the core of the same release (ToolExecutor.refusesFaultyInput)."
  - id: "2026-12-24-native-delta-proxy"
    type: feat
    status: landed
    detail: "Bump core 6fab8628, plugins 7c05238f, cli ce5c2dda, web 01148150 (pin refresh only) and delta-proxy 3003e670 (0.3.0). Native providers through the delta proxy. --provider X with --proxy-speedup-endpoint now keeps provider X with its stored credential, headers and URL, and the proxy forwards the client headers. Upgrade order: the delta proxy first, then the CLI. Rollback order: the CLI first, then the proxy. The previous CLI (63b4f1c) with the new proxy had no regression in the tested cases. The new CLI with proxy 0.2.3 or older works in this form only for a provider that needs just Authorization: Bearer. Others fail with 400 or 401 (opencode-go: MissingSessionID), and the CLI adds a line that the proxy is possibly old. BREAKING in the CLI: with --provider X and the endpoint, --api-key is ignored, so the run can use a different account. To use the key as before, remove --provider X, and set --proxy-speedup-upstream if the proxy default is not the correct upstream. A model that does not use Chat Completions, or is not in the catalog, now fails at the start. Security: the CLI no longer saves --api-key and --proxy-speedup-key in the session index. Old index files can still hold them, so rotate a key that was used as a flag. Tested live with opencode-go through a local build of the proxy. The version pairs were tested offline with a fake upstream. The deployed proxy and an OAuth refresh were not tested."
  - id: "2026-12-24-computer-use-v8"
    type: feat
    status: landed
    detail: "Bump plugins 8e3206b0 (ma-computer-use-plugin, 9 commits, helper version 8, protocol 3). `Computer` input starts at once when the user is idle: the fixed wait of 2 s is gone. The helper draws its own cursor. A single left click on a native button, check box, radio button, disclosure triangle or empty text field does not move the mouse of the user. The other clicks and a drag move it for a short time and put it back, and move, down, up and a scroll at a point still move it. A snapshot is a short text by default. After a click on a password field, the next `type` or `key` is refused. A pull no longer makes the client stop a helper that it cannot replace. The kill switch error tells the agent to ask the user. Known limit: characters can reach a password field with no secure input when the focus moves late, up to 25 and more if the app reports its focus late. Build the helper (`cud build --if-needed`) after the update. The plugins changelog names the live tests. No core pin or bun.lock change."
  - id: "2026-12-24-computer-use-hardening"
    type: security
    status: landed
    detail: "Bump plugins 8bd498a9 (ma-computer-use-plugin, 4 commits, helper version 7, protocol 3). `type` and `key` refuse a password field that the helper can detect, and check the focus again after an action that can move it. `focusUnknown` in a result means that this check was not possible. The input of the user is no longer suppressed after the agent posts an event. An unknown modifier in a shortcut is an error. The plugin signals a process from the lock file only when its start time agrees. Known limits: up to 25 characters can reach a password field with no secure input when a page moves the focus by itself or later than 500 ms, and some apps with weak Accessibility support can refuse `type` and `key`. Rebuild the helper (`cud build`) together with the update: the new client refuses version 6. Verified offline only, no live input test. No core pin or bun.lock change."
  - id: "2026-12-24-user-rollback-draft-doubling"
    type: fix
    status: landed
    detail: "Bump core 2171275f, cli 63b4f1c1 (fix 4bd3ccd), plugins ae7957e5 and web 7448caf0 (pin refresh only). A restored draft no longer doubles after a failed turn and a resume. The new session record user_rollback names the user records of the failed turn, and a resume removes exactly those. Queued text, tool results and compacted history stay. Version 0.1.2 opens a session with this record but ignores it, so it can still show the doubled draft. Known limit: after a resume with a draft and a /continue, the unsent draft stays in the history of the next resume."
  - id: "2026-12-24-cli-release-check"
    type: ci
    status: landed
    detail: "Bump cli 227bd787 (59d0d22a and 227bd787, no change to the product code). The release check of the macOS binary expected protocol 2 of the Computer helper, but the helper speaks protocol 3, so the first build of the cli release 0.1.2 failed. The cli tag v0.1.2 is on 59d0d22a. The umbrella tag v0.1.2 records cli 5a46fed3, which differs only in that test script. The daily nightly of the cli moved to 06:23 UTC, because GitHub never started its schedule."
  - id: "2026-12-24-release-0.1.2"
    type: release
    status: landed
    detail: "Release 0.1.2 of the umbrella, core aea199a6, plugins 9dc40e12, cli 5a46fed3 and web a58e1616 (first tag of web; web had the version 0.1.0 before). It holds all entries below that are newer than 0.1.1. The changelogs of core, plugins and cli have a 0.1.2 part. The Computer input changes are tested offline only, with no live input test."
  - id: "2026-12-24-delta-proxy-0.2.3"
    type: release
    status: landed
    detail: "Bump delta-proxy a8c26968 (v0.2.3, published). It releases the faster session saves of todos 006 and 013. After the upgrade from 0.2.2, each open session sends its full history again once: 0.2.3 does not read the session and image files of 0.2.2, and deletes them at the start. A rollback has the same cost. Tested with the published 0.2.2 binary: no reply was lost."
  - id: "2026-12-24-error-tool-result-media-hoist"
    type: fix
    status: landed
    detail: "Bump core d3b16819, plugins dada2db8 (pin refresh 7b323776), cli 24c75e1 and web 3cd8344 (pin refresh only). The Anthropic Messages API rejects a tool_result with is_error true that holds an image or a document, for example a Computer batch that failed after a screenshot step. Core and the opencode-zen and opencode-go plugins now move the image and document blocks after all other blocks of the message and leave a text marker in the tool_result. Other blocks that are not text become a short text. The request for a result with no error does not change."
  - id: "2026-12-23-media-reject-recovery"
    type: fix
    status: landed
    detail: "Bump core 3c05d329, plugins 61a3e25c (pin refresh 00d444ff), cli 2dc0894 (pin refresh a8b2ac5) and web 2d061c2 (pin refresh only). When a provider rejects a request because of image, document, audio or video input, core replaces each media block in the history with a short text, shows one media_stripped notice and sends the turn again once. Not after an abort, a target change or the first output. One call sends 4 requests at most, together with the thinking ladder. The CLI and ACP show the notice. Limits: the session log keeps the media, so --resume pays one more rejected request, and a 415 for one file type (for example image/tiff) also removes all media. Written by Julia. Gate before the pin commits: root bun run check exit 0. No bun.lock change other than the core pin."
  - id: "2026-12-23-thinking-history-keep-phase-2"
    type: feat
    status: landed
    detail: "Bump core 3b065683, plugins 54e39f25 (pin refresh af04d733), cli d245b1db (pin refresh 8d50a7f), web fecdb3f (pin refresh only); todo 008. Phase 2 of thinking-cache stability. The default stays strip: keep requires the explicit Capabilities.thinkingHistoryKeep flag (with priorThinking keep-all and explicit cache markers), and every other model stays on strip. ThinkingPolicyRecord persists mode, ladderStep, reason, reprobeAfterCompactions, compactionsSinceLatch, keepFromAssistantIndex and ladder retry state (ladderRetryCount, nextLadderRetryAt, ladderRetryDelayMs, ladderRetryLimitReached) across save, resume and fork; a strip-to-keep resume removes prior assistant thinking once at that boundary, and a session that ran in keep before gets a cleaned policy record in strip. Remote compaction sends no thinking or redacted_thinking blocks; a turn that has only thinking gets the text block '(thinking omitted)' (in keep and in strip). A rejected kept history steps down the bounded ladder keep -> strip -> strip_all with at most 2 resends per turn and req.thinking unchanged; StreamedResponse.thinkingStripped latches a provider-side strip; post-compaction re-probes back off exponentially (cap 64). After strip_all exhaustion, automatic ladder retries wait 30 s, 2 min, 10 min, then 30 min (limit 4) and start each retry from strip; the schedule and count are saved across a restart, one retrying status event with a 30 s heartbeat runs during each wait, a target switch or an abort ends the wait and gives the attempt back, and after the fourth retry the turn pauses waiting with the pause error text saying that automatic retries are exhausted. Plugins add the explicit 5.x allowlist, tag message_start with thinkingStripped on the withoutThinkingBlocks heal (no plugin latch), let sub-agents inherit strip from a failure-latched lead, and load on a core that has no lastThinkingPolicy export. strip mode never starts the ladder. The live keep test passed (umbrella 2e8a1bd); todo 010 stays open."
  - id: "2026-12-23-complete-reply-kept"
    type: fix
    status: landed
    detail: "Core c7a10724, plugins 807cabb8 (fix 9c9eead7), cli b5eea956, web 3c118bb7 (todo 005 review B). A socket reset or a held socket after the end event of a reply no longer sends the request again, on chat, Responses, Anthropic, Gemini, Ollama and the delta stream. A cut before the end event is still retried. Known limits are in todo 005. Cli also has a test fix: two live-area tests read the real clock and failed in the last 400 ms of each minute. Added todo 014 (delta-proxy waits for the upstream to close before it saves a turn)."
  - id: "2026-12-23-delta-proxy-013-utimensat"
    type: perf
    status: landed
    detail: "Bump delta-proxy 25965cd (todo 013, part B of 006, files.rs only). Image touches on a session save use utimensat on a cached tenant directory descriptor with the S6 checks kept; 500 touches 13.08 ms -> 5.59 ms. Storage review by Gary: OK. Linux CI green. No delta-proxy release or restart; the gitlink only."
  - id: "2026-12-23-computer-use-test-guard"
    type: test
    status: landed
    detail: "Bump plugins 9a99f268 (ma-computer-use-plugin, tests only). One test used the real lock file of the user and could stop the live Computer helper, or a different process that now had the old PID. A preload in the root and package bunfig.toml now gives each test process a private CUD_DIR, socket and logs. Limit: bun test from the umbrella root or a different package folder does not load the preload, so run these tests from the plugins root or the package. Gate: root bun run check exit 0 on the second run. The first run had 1 failure in the cli test abort-keystroke-tmux, which passes 5 of 5 alone. No core pin or bun.lock change."
  - id: "2026-12-23-reply-open-connection-gzip-fix"
    type: fix
    status: landed
    detail: "Core b2f9846f, core pins in plugins 3b0ecd31, cli fc163d3, web a9e2c62 (todo 005 review A). The todo 005 parser change in ea652f83 reached a latent bug in replayStream.cancel: releaseLock before cancel, so a gzip chat reply that stops early threw an unhandled TypeError and the source was not cancelled. ma-llm-opencode-go-plugin passes contentEncoding, so a normal reply hit it. Review by Shirley (PASS). Core gate exit 0 (6927 pass), root check exit 0."
  - id: "2026-12-23-reply-open-connection"
    type: fix
    status: landed
    detail: "Core ea652f83, plugins 6536a828, core pins in plugins a499a6a9, cli 7426940, web 8ea5e65 (todo 005). A complete reply on a connection the provider keeps open is no longer retried: the plain chat parser stops a short grace (250 ms) after finish_reason and cancels the wire; the delta parser ends at delta.done or after a short grace from [DONE]. Before, both waited for EOF, the stream watchdog fired stream_idle, and the same request went again (the provider can bill it twice). A stream cut before its end event still fails and is retried."
  - id: "2026-12-23-computer-use-safe-input"
    type: security
    status: landed
    detail: "Bump plugins 6f130253 (ma-computer-use-plugin, 8 commits). Input goes only to the window that the call names, and a mutating call is never sent again after a timeout. Password field values are not returned or logged. Screen text is marked as untrusted. The agent stops when the user touches the Mac. Adds batch, wait and viewable screenshots. Helper protocol 3, version 6: rebuild the helper, the client refuses an older one. Input now needs the Input Monitoring permission of macOS, else no input is sent. Known limits: trackpad gestures (for example a swipe between Spaces) and media keys do not stop the agent, and one event can still go out as the user starts. A show-password field, window titles and screenshots have no filter. Gate: root bun run check exit 0. Verified offline only, no live input test. No core pin or bun.lock change."
  - id: "2026-12-23-cache-miss-summary"
    type: feat
    status: landed
    detail: "Core f759ff35, plugins 0526e94d and cli 6d29f5b, core pins in plugins 672f4a0b, cli 2760ede and web 0824734 (todo 009). Each cache miss is sorted into fixable, expected, external or unknown. The per-turn cache-miss warning becomes one summary notice per session at count milestones, loud only for a fixable miss with real cost. After 3 fixable misses with the same cause the plugin records and logs an intended strategy; nothing saves or applies it yet. No resend on a miss. Reviewed by Sergio (block fixed: the text no longer claims a save)."
  - id: "2026-12-23-session-save-hash-new-texts"
    type: performance
    status: landed
    detail: "Bump delta-proxy 613ade8 (todo 006 part A; also 521c134, 681e2c0). A session save hashes only the new texts: the store format is version 2 (texts, JSON index, index length) and each message keeps its SHA-256 state. p95 on this Mac: 20 MB text 6.4 to 11.7 ms (before 15.5), 500 images 12.5 to 14.8 ms (before 13.5). Upgrade: every v0.2.2 session file is a clean miss, so after the next proxy restart each open session does one full resend. Part B (utimensat) is todo 013."
  - id: "2026-12-23-plugin-neutral-cwd"
    type: security
    status: landed
    detail: "Core b111e6a8, plugins 5825c3ff and cli 2a85116, with core pins in plugins c47353b6, cli a240b00 and web 74540e8 (todo 003). Plugin subprocesses (tool, event, prompt fragment, live-area slot) start in a neutral empty folder, so Bun reads no tsconfig.json, jsconfig.json, bunfig.toml or .env of the project. Bun-shebang scripts start through this Bun with the isolation flags. The project folder arrives as MINIMAL_AGENT_CWD and the plugin dir as TUI_PLUGIN_DIR; ma-env-info-plugin and ma-intercom-plugin read it. Reviewed by Sergio. Third-party plugin subprocesses that read $PWD for the project must read MINIMAL_AGENT_CWD."
  - id: "2026-12-23-wrap-up-no-retry-after-cut"
    type: fix
    status: landed
    detail: "Core 06d69160 and core pins in plugins d0a5dfbe, cli 6e01f94, web e2ea520 (todo 007). The wrap-up final turn no longer retries after a watchdog cut of an attempt that was in flight (attempt_too_long, stream_idle): the provider can still bill that prompt. A pre-send failure (network_error) and a short Retry-After still retry. The 17.8 s cancels seen on delta-proxy were this retry; the same prompt was sent two times about 18 s apart. Reviewed by Sergio. No bun.lock change other than the core pin."
  - id: "2026-12-23-unknown-code-retry-limit"
    type: fix
    status: landed
    detail: "Core 2e6ae2c and plugins cc041140 (todo 004). A transient error that carries an unknown provider code after the provider ran stops after 3 retries with the code named, instead of retrying with no limit. Known transient faults (timeouts, 5xx, 429, overload, connection drops, proxy upstream_timeout/upstream_error) keep the unlimited retry. Core pins refreshed in plugins, cli and web. No bun.lock change other than the core pin."
  - id: "2026-12-23-skill-register-skip"
    type: security
    status: landed
    detail: "Bump plugins 5e25a37 (todo 011). ma-skills-plugin no longer imports scripts/register.ts of a project skill (<cwd>/.agents/skills, <cwd>/.claude/skills) at session start. The tools of that script do not load, one warning is logged, the skill keeps metadata.tools and its place in the catalog. This release has no approval step for project skills. Home skills (~/.agents/skills, ~/.minimal-agent/skills) do not change. Reviewed by Sergio. No core pin or bun.lock change."
  - id: "2026-12-23-diagnostics-no-project-typescript"
    type: security
    status: landed
    detail: "Bump plugins 436e1951 (todo 002). ma-diagnostics-plugin no longer loads the typescript package of the project into the agent process after a TypeScript edit. The tsconfig scope check now reads tsconfig.json itself, with the files/include/exclude rules of tsc 7 (not extends). A crafted pattern cannot delay it. Reviewed by Sergio. Same open item in 002 remains: diagnostics starts node_modules/.bin tools of the project after an edit, with no question."
  - id: "2026-12-23-project-plugin-trust"
    type: security
    status: landed
    detail: "Bump core cfd992e2, plugins f1ee4071, cli 12712641 and web baa8de39 (todo 001). Plugins in <cwd>/.agents/minimal-agent/plugins load only after the approval of the user. A terminal session asks, each other run skips them with one stderr line. An approval is for one real path and one content hash. New flag --trust-project-plugins (this project, one run) and env MINIMAL_AGENT_TRUST_PROJECT_PLUGINS. Gate before the pin commits: root bun run check exit 0. Follow-up cli da199c68: help and README say that the env value 1 trusts every project and the flag only the current one."
  - id: "2026-12-23-delta-proxy-022"
    type: fix
    status: landed
    detail: "Bump delta-proxy 86d7446 (v0.2.2). macOS 27 launchd changes an ExitTimeOut above 60 s to 60 s, but the proxy waited up to 120 s for active turns before it saved the cache, so launchd could kill it before the save. On macOS it now waits up to 40 s for turns and 15 s to save, and the plist has 60. Linux keeps 120 s, 15 s and 150 s. Gate: bun run check exit 0 (201 Rust, 18 installer tests), slow tests passed. No core pin or bun.lock change."
  - id: "2026-12-23-delta-proxy-021"
    type: fix
    status: landed
    detail: "Bump delta-proxy 9d6074e (tag v0.2.1). ratatui 0.29 to 0.30.2 replaces lru 0.12.5 (GHSA-rhfx-m35p-ff5j, low severity) with lru 0.18.5. Only the monitor view used lru, and it did not call the affected function. The GitHub alert is now fixed. Gate: bun run check exit 0 (200 Rust, 18 installer tests), Linux CI passed. No core pin or bun.lock change."
  - id: "2026-12-23-bun-isolation-flags"
    type: fix
    status: landed
    detail: "Security. Bump core 59907e79, plugins 08cd39e0, cli 6a16d7c6 and web a40cce1c. A start from source gives Bun --config=/dev/null, --no-env-file, --no-install and --tsconfig-override=/dev/null (core BUN_ISOLATION_FLAGS), so the tsconfig.json, jsconfig.json, bunfig.toml and .env of the start folder do not run code or set env variables before our script. Covers ma, the shebangs, sub-agents, background jobs, plugin scripts and web workers. Known limits: bun <path>/src/index.ts without the flags, and project plugins in <cwd>/.agents/minimal-agent/plugins, which loaded with no trust prompt until 2026-12-23-project-plugin-trust."
  - id: "2026-12-23-system-cache-marker-cap-2"
    type: feat
    status: landed
    detail: "Bump core 04a32b4a, plugins ee40a04d (also carries ACP test hardening 7ff3ad72), cli 98a7839 and web 34198d2. buildAgentSystemBody emits at most 2 system cache_control markers (global instructions + single per-session marker on the last per-session block), so the F1 rolling message anchor reaches the API within the 4-breakpoint limit (2 system + anchor + tail = 4). Regenerated 57 plugins request goldens and added narrow allow-rule isAfterInstructionsMarkerRemoval. Full root bun run check exit 0."
  - id: "2026-12-23-delta-proxy-020"
    type: feat
    status: landed
    detail: "Bump delta-proxy 68b34a6 (tag v0.2.0). Hybrid cache: with cache.layers ram and disk, sessions and images are also on disk and survive a restart. Off by default. The disk layer stores plaintext, 24 h after the last use by default. The monitor shows the version and commit of the server. Gate: bun run check exit 0 (200 Rust, 18 installer tests), slow tests and Linux CI passed. No core pin or bun.lock change."
  - id: "2026-12-23-computer-use-lifecycle"
    type: feat
    status: landed
    detail: "Bump core eba51240, plugins 7b1c2cb1 (pin refresh bbfe8ffa), cli 6529ffb (pin refresh 2bf598a) and web 60aa38f (pin refresh only). ma-computer-use-plugin takes screenshots in a short-lived worker process, one at a time, so the helper itself does not open the capture service of macOS. One helper runs at a time, it exits after an idle time when no session uses it, and a tool call that fails on a helper fault is tried again at most once. Core adds daemon-lease utilities, PluginLoader.dispose, a timeoutMs for each tool and a recover step for tools. On exit, the CLI runs the plugin cleanup and stops child processes with SIGTERM, then SIGKILL after 1.5 s."
  - id: "2026-12-23-acp-cancel-test-race"
    type: test
    status: landed
    detail: "Bump plugins 1ad79ce5 (ma-acp-plugin, test only). The ACP e2e case (h) cancels the second turn only when its tool runs. Before, a second answer that came 25 ms late or more gave usage 0/0/0 and failed umbrella CI. No product code, core pin or bun.lock change."
  - id: "2026-12-23-delta-client-resume"
    type: fix
    status: landed
    detail: "Bump plugins 68313fd7 (ma-llm-generic-endpoint-plugin). Before a delta resume, the client compares tool names, parsed arguments and all image fields with what the proxy stored, else it sends an earlier prefix or the full history. SSE error frames and cut streams are no longer a success. A fault after finish_reason keeps the reply. Works with delta-proxy v0.1.1 and v0.1.2. No core pin or bun.lock change."
  - id: "2026-12-23-config-event-hooks"
    type: feat
    status: landed
    detail: "Bump core a4d7952 and plugins 366bb4e. hooks.json accepts event.NAME keys for each public EventBus event (observe only, in order, at most 32 waiting). Core adds ctx.hookEvents, a private event list and the manifest field headless.privateEvents. Refresh the core pin in plugins, CLI d05a979 and web 006e5f2."
  - id: "2026-12-23-delta-proxy-012"
    type: fix
    status: landed
    detail: "Bump delta-proxy beaa1d8 (tag v0.1.2). A delta reply is committed only after [DONE] or a finish_reason. Before, an upstream error event in a 200 stream or a cut stream was saved as a complete turn. MAX_BODY_MB default 16 to 90, so a large session can do its full resend after a proxy restart. Gate: proxy bun run check exit 0 (71 Rust, 18 installer tests), Linux CI passed. No core pin or bun.lock change."
  - id: "2026-12-23-claude-56"
    type: feat
    status: landed
    detail: "Register Claude Opus 5.6 and Sonnet 5.6, make Opus 5.6 the anthropic default. Self-heal the 5.6 thinking-binding 400 (drop_block) and the schema_enforcement_failed stop reason (discard and bounded retry). Refresh the core pin in plugins, CLI and web."
  - id: "2026-12-23-resize-scrollback"
    type: fix
    status: landed
    detail: "Bump cli 3d403f4. mdstream reads COLUMNS once, at spawn, so after a terminal shrink its raw previews wrapped and each redraw left a fragment in scrollback. PreviewRowFilter cuts each preview to the live width. Accepted limit: a preview painted before the shrink can leave one wrapped fragment on a terminal that reflows. No core pin or bun.lock change."
  - id: "2026-12-22-child-launches"
    type: fix
    status: unreleased
    detail: "Pin core 9bde081 in plugins, CLI and web to restore child launches after Bun upgrades. Include ChromeCDP headless discovery and reconnect from 682d141."
  - id: "2026-12-20-subagent-unclamped-tools"
    type: feat
    status: unreleased
    detail: "Add opt-in role tool lists independent of the lead on spawn and resume. Refresh the core pin in plugins, CLI and web."
  - id: "2026-12-19-ambiguous-session-prefix"
    type: fix
    status: landed
    detail: "Bump core 4fe915b2, cli 790e310, plugins 51899461 (pins only) and web e353bcf (pins only). --resume <prefix> printed 'no saved sessions found to --resume last' when more than one saved session started with the prefix, for example a session and its -backup-01 copy. Cause: the cli treated the null of core resolveSessionTarget (ambiguous prefix, or no session for last) as one case. Core adds matchSidPrefix and matchSessionTarget, which return resolved, ambiguous (with the records) or none. The old functions keep their behavior. Cli: --resume, --resume-same-sid and --dump print the prefix, the count and the full ids, with (backup) after a backup. Tests red before the fix (resume-stream-json e2e, dump e2e). Core 2842de08 also adds a missing await in bounded-drain.test.ts: oxlint no-floating-promises failed the core lint step on a fresh install and the umbrella CI check job at c58cb7d. Gates, each exit 0: core 6538 pass, cli 5632 pass, plugins 10769 pass, web 277 pass and 16 e2e. Core pin moved in plugins, cli and web"
  - id: "2026-12-18-cli-provider-session-prime"
    type: fix
    status: landed
    detail: "Bump cli c6133c5. startProviderWarmups and the live target switch now pass providerId to primeProviderSessionInfo, so a model id shadowed by a later plugin primes the selected provider. startProviderWarmups returns its promise and main.ts marks it with void. Gate: cli bun run check exit 0, 5626 pass, 7 skip."
  - id: "2026-12-18-plugins-catalog-and-skill-tools"
    type: feat
    status: landed
    detail: "Bump plugins c84617d0. Two commits. 84260302: antigravity and wafer model catalog refresh from live 2026-12-12 lists (antigravity adds gemini-nano-banana-3 with image caps, wafer 14 to 13 models, Kimi context and microcent prices). c84617d0: ma-skills-plugin exposes skill tools from bundled scripts/register.ts. Gate: plugins bun run check exit 0, 10769 pass, 31 skip."
  - id: "2026-12-12-plugin-model-refresh"
    type: feat
    status: landed
    detail: "Bump plugins 2d93cd27 and cli 34f085b. Plugins: refresh LLM model catalogs from live 2026-12-12 lists: Ollama 22 to 27, OpenAI adds gpt-6.3-astra, Zen 87 to 118, Cursor static catalog 460 to 540, OpenRouter ling flash swap, Wafer 13 to 14 with Ergo. Anthropic 14, HuggingFace curated 8, Meta 14, Grok 13, Antigravity 23, Go 32, Generic runtime only. Gate: plugins bun run check exit 0, 10599 pass."
  - id: "2026-12-12-cli-queue-decoration"
    type: fix
    status: landed
    detail: "Bump cli 34f085b. Removed the 2-space left margin from the queue decoration block so the header, item rows, selected row, overflow tail, navigation elision rows, and hint row align at column 0. Gate: cli bun run check exit 0, 5573 pass."
  - id: "2026-12-12-task-tui-spacing"
    type: fix
    status: landed
    detail: "Bump plugins 3946bb63. Removed extra leading spaces from top-level rows, subtask rows, empty list hint, and closer footer in ma-tasks-plugin/lib/render.ts so content starts one space after the tool chrome in both renderToolDisplay and renderBlock. Gate: plugins typecheck, oxlint, biome, ste:gate, 10599 pass, exit 0."
  - id: "2026-12-08-cli-layout-timing-flake"
    type: test
    status: landed
    detail: "Bump cli 29eb30d. The cli shell layout test timed one 128 KB layout against 50 ms. CI runners took 64.7 to 169 ms, so umbrella CI failed in most runs and skipped the web gate. Red loop with all CPU cores busy: 7 of 10 runs failed. Fix: best of 5 runs against 200 ms. Same load: 0 of 10. A quadratic scan (626 ms) still fails the test. Gate: cli bun run check exit 0, 5573 pass. Research: research/2026-12-08-cli-timing-flake/ (local only)"
  - id: "2026-12-08-subagent-web-tools"
    type: fix
    status: landed
    detail: "Bump plugins aab110c. Since plugins ed00a769 (2026-11-27), a fresh typed sub-agent (explorer, worker, reviewer, integrator, log-miner) got a role tool list with no WebSearch or Fetch, and the record still said tools:all. A scan of 952 spawns found 29 hurt child sessions from 11-28 to 12-08 (curl workarounds, incomplete results, re-spawns). Fix: tool groups read, edit, web, comms in lib/library.ts. explorer, reviewer and worker get web. log-miner and integrator do not. The summary shows tools:role(N), the spawn result and AgentStatus list the tools, resume recomputes them. result-protocol.tmpl.md gives every sub-agent a rule: a missing tool means a blocker, never curl. The clamp still never exceeds the lead. Design: 4 review POVs plus 2 code reviewers. Gate: plugins bun run check exit 0, 10598 pass. Research: research/2026-12-08-subagent-tools/ (local only)"
  - id: "2026-12-08-queued-image-lost"
    type: fix
    status: landed
    detail: "Bump core e9e21b1, plugins 5a5f6c7, cli 86da18a and web 458fb4a (pins only). An image pasted while a tool ran reached the model as the bare token text [Image #id WxH SIZE], with no image block. Cause: core nextRoundContent put the text from the inputQueue port in a plain text block and skipped the media resolver. An idle submit was OK. The code is from core 3af29531 (2026-10-31). A scan of 30 days of transcripts found 13 lost images, all on queued sends. Fix: one helper (resolveUserText) resolves the turn text and the queued text. Tests: sdk/host-ports.test.ts and runtime/session.test.ts (real MediaResolverAdapter), red before the fix. Gates: core 6452 pass, cli 5573 pass, exit 0. Research: research/2026-12-08-image-queue-loss/ (local only)"
  - id: "2026-11-30-compact-no-abort"
    type: feat
    status: landed
    detail: "Bump core 9e6b023, cli 72655a5 + 0987870, plugins 0f5c9b1 (pins only), web 5fa7929 (pins only). Compaction is an exclusive job that only the user can abort. Core: one CompactJob per AgentCore (sdk/compact-job.ts). Jobs run in order (no CompactBusyError on the normal path), each with a private AbortController that no turn signal, command timer or wrap-up reaches. A compact waits for a turn safe point, a turn waits for a running compact. Re-entrant and in-step requests fail at once (CompactBusyError, new CompactInTurnError). A lost race runs again. 8 real summary failures commit the stub. New API: compacting, abortCompact(), whenCompactIdle(). CLI: CompactGate holds the REPL while a compact runs: prompts, prompt.inject and slash commands queue FIFO. Esc and Ctrl+C call abortCompact(), Alt+M is ignored, SIGTERM/SIGHUP wait, SIGINT exits. Gates: core 6450 pass, cli 5488 pass, plugins 10422 pass, all exit 0. Research: research/2026-11-29-compact-no-abort/ (local only)"
  - id: "2026-11-27-subagents-improvements"
    type: feat
    status: landed
    detail: "Bump plugins 2302ac1 (ed00a76, cd3b3f9, 2302ac1 on c829e5e). Core does not move. ma-sub-agents-plugin: the supervisor no longer leaks 2 file handles per spawn, keeps its stream cache across ticks, skips stream lines over 4 MiB, and stops a stalled worker after 5 min. StopAgent updates linked tasks and never kills a reused pid. The 6 lead-only tools are hidden in a worker, and fresh workers get only their role tools. A lead mailbox message reaches a running worker after each tool step, and ReportResult waits for an unread lead message. New Mailbox kind continue starts a stopped worker again in its own session. Workers that end in the same tick give one lead message. A fallback timer runs the supervisor in headless leads. The SubAgentsMailbox text changed in every request golden. Deferred: fork prompt-cache parity (needs env-info and core). Research: research/2026-11-27-subagents-improvements/REPORT.md (local only)"
  - id: "2026-11-27-plugin-prompt-diet"
    type: feat
    status: landed
    detail: "Bump core 337dde3, plugins 94f0edd + 2b2fe55, cli a8b16a8 and web 3f778d1 (umbrella 1449c06), then plugins 98c8e0a (umbrella f991e84). BREAKING in plugins: 13 plugins with tools (background, chrome-cdp, computer-use, diff-view, fetch, intercom, prompts, schedule, speak, sub-agents, tasks, web-search, agent-cloud) no longer add a system prompt section. Their usage text is in their tool and param descriptions. Skills, memory, ask mode, env-info, identity and emit-output add less. The system prompt is about 7,600 tokens smaller (31,412 to 23,813, in-repo estimate). The STE gate now reads the prose of each prompt fragment handler. A live A/B probe (12 scenarios, 4 of them safety) gives 12 of 12 OK. 98c8e0a fixes the per golden removals test, which failed on main after the land. Then changelog entries: core f3c4f73, plugins a835ea8, and the core pin in plugins 2fcfefd, cli 833796f and web 1b49715. Core pin moved in plugins, cli and web. Research and the scan and probe scripts: research/2026-11-27-plugin-prompt-diet (local only)"
  - id: "2026-11-19-intercom-footer-title"
    type: feat
    status: landed
    detail: "Bump core 51acc12, plugins 3656c18, cli 8ebc01a and web 64c40fe. The Intercom footer shows the saved title of this session after the roster counts, also when no peer is online. New sessions:read method title(sid) in core. The title is never written to the presence record and never goes to a peer. Core pin moved in plugins, cli and web"
  - id: "2026-11-19-sessions-catalog-and-titles"
    type: feat
    status: landed
    detail: "Bump core ff236d8, cli 4a0eaec, plugins 991a552 and web bc40dbf. Fast session catalog and new ma sessions list and detail views with a sub-agent tree. New ma-title-plugin: a short AI title for each interactive session (on by default in the REPL; MINIMAL_AGENT_TITLE=0 turns it off). Core pin moved in plugins, cli and web"
  - id: "2026-11-19-request-inspector"
    type: refactor
    status: landed
    detail: "Bump core 98644da and cli 0ae695d. Core publishes a typed llm.requestWillSend event (./host/request-inspector) instead of the text --debug dump, with zero cost and no subscriber. The cli renders the dump from the event. BREAKING in core"
  - id: "2026-11-18-workflow-docs-and-worktree-rm-fix"
    type: fix
    status: landed
    detail: "worktree:rm no longer deletes stashes, tagged or detached commits, or ignored notes, and never prunes. pins:core --commit can resume. New: bun run hooks. README and AGENTS rewritten around the workflow"
  - id: "2026-11-18-worktree-scripts"
    type: feat
    status: landed
    detail: "worktree:new makes a full umbrella worktree with every submodule and one root install. worktree:rm removes one and stops when work would be lost"
  - id: "2026-11-18-workspace-install-contexts"
    type: fix
    status: landed
    detail: "Root workspace excludes studio and inspector. New: pins (status report), pins:lock, pins:verify, catalogs:check. pins:check also compares each bun.lock with its package.json. link:reset removed"
  - id: "2026-11-15-debug-dump-order-pin-sweep"
    type: chore
    status: landed
    detail: "Bump all pins to core d0a6462 (debug dump: system before messages). Regenerate cli/web bun.lock. Add config pin approval line"
  - id: "2026-11-11-plugin-roots-three-tiers"
    type: refactor
    status: landed
    detail: "Plugin roots are project, user, embedded. Home tier ~/.agents/plugins removed. Dev mode skips the plugins clone. link:plugins removed"
  - id: "2026-11-03-cli-compile-scripts"
    type: feat
    status: landed
    detail: "Root cli:compile:dev and cli:compile:release build a standalone CLI binary. Pins bumped for compiled-binary support and Anthropic account plan"
  - id: "2026-11-01-pin-sweep-scripts"
    type: feat
    status: landed
    detail: "pins:mains sets every gitlink to origin/main. pins:check fails on a consumer core pin that differs from the core gitlink"
  - id: "2026-10-31-web-in-umbrella"
    type: feat
    status: landed
    detail: "minimal-agent-web joins the umbrella as a fourth submodule; root scripts, CI, and version tool cover it (spec S59)"
  - id: "2026-10-31-cli-in-umbrella-link-dev"
    type: feat
    status: landed
    detail: "Root scripts, CI, and version tool cover minimal-agent-cli; link:dev links local core into consumers"
  - id: "2026-10-14-writing-style-opencode-pins"
    type: chore
    status: landed
    detail: "Bump core (prompt writing-style audit) and plugins (writing-style, OpenCode catalog refresh) pins"
  - id: "2026-10-04-meta-fleet-quota-pins"
    type: fix
    status: landed
    detail: "Bump core (Cursor path aliases) and plugins (Meta Responses, fleet contextSize, quota footer, prompt-cache docs) pins"
  - id: "2026-10-01-cursor-carry-mcp-guard-compact-pins"
    type: fix
    status: landed
    detail: "Bump core (compact preamble + retry cap) and plugins (Cursor conversation carry, MCP bridge guard) pins"
  - id: "2026-09-28-cursor-allowlist-toolless-models-pin"
    type: fix
    status: landed
    detail: "Bump plugins pin for Cursor tool allowlist, tool-less hang fix, model refresh"
latest-release:
  version: "0.1.0"
  tag: "v0.1.0"
  id: "2026-07-12-v0.1.0"
related:
  - "README.md"
  - "AGENTS.md"
  - "minimal-agent-core/docs/CHANGELOG.md"
  - "minimal-agent-plugins/CHANGELOG.md"
  - "minimal-agent-cli/CHANGELOG.md"
  - "minimal-agent-web/README.md"
remotes:
  monorepo: "https://github.com/gastonmorixe/minimal-agent"
  core: "https://github.com/gastonmorixe/minimal-agent-core"
  plugins: "https://github.com/gastonmorixe/minimal-agent-plugins"
  cli: "https://github.com/gastonmorixe/minimal-agent-cli"
  web: "https://github.com/gastonmorixe/minimal-agent-web"
  config: "https://github.com/gastonmorixe/minimal-agent-config"
---

# Changelog

All notable changes to the **minimal-agent monorepo** (umbrella pins +
orchestration) are documented here.

## [Unreleased]

### Pin approvals (S46)

The lead approves each umbrella gitlink below (decision 20; D21, Q5, Q7).
Each gitlink is the full 40-character SHA of that repo's `main`.
`bun run pins:mains` rewrites only the SHAs on these lines.

<!-- pin-approvals:start -->
- Approved: `minimal-agent-core` at `4fe915b2c3a4b050a3af7bb96f93b76919421fcd` (lead, decision 20).
- Approved: `minimal-agent-plugins` at `518994619ca0a136a0b05214438512f87e81d139` (lead, decision 20).
- Approved: `minimal-agent-cli` at `790e3100427c0ff23ac94f3480db0ef2aca9df2d` (lead, decision 20).
- Approved: `minimal-agent-web` at `e353bcfda8b21461e1bce39595ec670083104eae` (lead, decision 20).
- Approved: `minimal-agent-config` at `f5d11c0f9b5f95f5bdc9d50b6cfd8bc32f9a74eb` (lead, decision 20).
<!-- pin-approvals:end -->

### Security

- 2026-12-28: **The session index no longer gets the text of your prompts**
  (todo 042). The CLI saves only the length of a prompt from its command line,
  also for the tasks of sub-agents. Old lines do not change, and the session files
  still hold the prompts.
- 2026-12-24: **The `Computer` tool refuses to type into password fields that
  it can detect (plugins `8bd498a9`, helper version 7).** It checks the focus
  again after a click, a Tab or a shortcut. Your own keyboard and mouse input
  is no longer held back after the agent posts an event. Rebuild the helper
  (`cud build`) together with the update: the new client refuses version 6.
  Known limits: up to 25 characters can reach a password field with no secure
  input when a page moves the focus by itself, or later than 500 ms. Some apps
  with weak Accessibility support can refuse `type` and `key`. No live input
  test ran.

- 2026-12-24: **The CLI no longer saves keys in the session index.** The values
  of `--api-key` and `--proxy-speedup-key` are now `[REDACTED]` there. Old index
  files can still hold them: rotate a key that you used as a flag. The delta
  proxy also redacts more credentials in upstream errors. Its changelog has the
  list and the known limits.

- 2026-12-23: **The `Computer` tool is safer, and input needs a new macOS
  permission (plugins `6f130253`).** Input goes only to the window that the
  call names. A click or typed text is never sent again after a timeout. The
  value of a password field is not returned or logged. The agent stops when
  you touch the Mac. Grant Input Monitoring to the app that runs the helper,
  else the tool can read the screen but sends no input. Rebuild the helper
  (`cud build`): the new client refuses an older one. Known limits: trackpad
  gestures (for example a swipe between Spaces) and media keys do not stop the
  agent, and one event can still go out as you start. A "show password" field,
  window titles and screenshots have no filter. No live input test ran.

- 2026-12-23: **Project plugins need your approval before they load** (todo
  001). Before, a cloned repo could run its own plugin code at startup. Now a
  session on a terminal shows the folder and the plugin ids and asks (default
  no), and asks again after a change in a file. A run that cannot ask (`-p`, a
  sub-agent, web) skips plugins with no approval and writes one line to
  stderr. `--trust-project-plugins` loads them for one run. Limit: the
  approval does not cover files outside the plugin folder, for example the
  `node_modules` of the project.
- 2026-12-23: **Bun does not run project code before Minimal Agent starts from
  source.** Core exports `BUN_ISOLATION_FLAGS`. `ma`, the shebangs, sub-agents,
  background jobs, plugin scripts and web workers use the flags. Before, a
  `tsconfig.json`, `jsconfig.json` or `bunfig.toml` in the start folder could
  run its code with no trust prompt. This does not make an untrusted folder
  safe: the tools and commands of a session still run in that folder.

### Changed

- 2026-12-24: **Native providers work through the delta proxy. Upgrade the proxy
  first, then the CLI.** For a rollback, do the CLI first, then the proxy. The
  previous CLI (`63b4f1c`) with the new proxy had no regression in the tested
  cases. The new CLI with proxy 0.2.3 or older works with `--provider` only if
  the provider needs just `Authorization: Bearer`. Others fail with 400 or 401
  (`opencode-go`: `MissingSessionID`).
  **Breaking:** `--provider X --proxy-speedup-endpoint E --api-key K` now keeps
  provider X, its stored credential and its URL, and ignores K. So the run can
  use a different account. To use K as before, remove `--provider X`, and set
  `--proxy-speedup-upstream` if the proxy default is not the correct upstream.
  A model that does not use Chat Completions, or is not in the catalog, now
  fails at the start. Tested live with `opencode-go` through a local build of
  the proxy. The deployed proxy and an OAuth refresh were not tested.

- 2026-12-23: **Image touches on a proxy session save are faster.** The touch
  goes through a cached tenant directory descriptor (delta-proxy `25965cd`).

- 2026-12-23: **A session save hashes only the new text (todo 006, delta-proxy
  `613ade8`).** The delta-proxy store format is version 2: the texts, then the
  JSON index and its length. Every session file of v0.2.2 is a clean miss, so
  after the next proxy restart each open session sends its full history once.
  Part B (the image touches) is todo
  [013](todos/013-delta-proxy-image-touch-speed.md).

- 2026-12-23: **System prompt cache markers capped at 2 (Phase 1 anchor fix).**
  `buildAgentSystemBody` keeps the global marker on `instructions` and puts the
  single per-session marker only on the last per-session block (`sessionContext`
  when present, else `afterInstructions`), freeing slot 3 so the F1 rolling
  message anchor reaches the API (`2 + anchor + tail = 4`). Also bumps plugins
  to include ACP cancel test hardening (`7ff3ad72`) and updated request goldens.

### Added

- 2026-12-23: **Thinking-history keep mode and bounded self-healing (Phase 2,
  todo 008).** Bump core `3b065683`, plugins `54e39f25` (pin refresh `af04d733`),
  cli `d245b1db` (pin refresh `8d50a7f`), web `fecdb3f` (pin refresh only).
  Core gates `keep` behind `Capabilities.thinkingHistoryKeep`, persists
  `ThinkingPolicyRecord` across resume/fork, drops thinking in compaction (a turn with only
  thinking becomes "(thinking omitted)"), adds the bounded `keep -> strip -> strip_all` ladder
  and automatic post-`strip_all` retries (30 s, 2 m, 10 m, 30 m, then a pause; persisted
  across a restart; heartbeat during the wait; a target switch or abort gives the attempt
  back). `strip` stays default and never starts the ladder. Live keep test passed (core
  `3b065683`, Opus 5.6 effort high, same commit, keep vs strip): 17 requests each, all 200,
  no ladder step; requests 2..17 keep $1.5161 against strip $2.6225, cache write 142212
  against 266661, cache read 1274052 (grows each request) against 1139894. One run of each
  mode on one read-only task; the ladder and the automatic retries are tested with simulated
  errors only, and a live resume under keep was not run. Todo 010 stays open.
- 2026-12-23: **Cache misses are sorted by cause and reported in one summary
  per session.** The warning of each turn becomes a summary notice, loud only
  when the miss is ours and the cost is real (core `f759ff35`, plugins
  `0526e94d`, cli `6d29f5b`).

- 2026-12-23: **delta-proxy v0.2.0: sessions survive a proxy restart.** A
  hybrid cache keeps sessions and images in RAM and, when the settings select
  it, also on disk as plaintext. A disk fault costs at most one full resend.
  The monitor shows the version and commit of the running server.

2026-12-23: Config hooks can run on plugin events. A `hooks.json` key
`event.NAME`, for example `event.title.saved`, runs a command for each public
event of that name. These hooks only observe. Core keeps events with raw editor
input, command text, full conversations or memory text private. The hooks plugin
has an example that sets the label of a Rex block from the session title.
Plugins, CLI and web refresh their core pins.

2026-12-23: Claude Opus 5.6 and Sonnet 5.6 are in the anthropic plugin, and
Opus 5.6 is its default model. Core and the anthropic plugin heal two new 5.6
errors without a stop: the thinking-binding 400 (resend with `drop_block`) and
the `schema_enforcement_failed` stop reason (discard, at most 2 retries, then
pause). Plugins, CLI and web refresh their core pins.

2026-12-20: The [CLI](./minimal-agent-cli/README.md) adds `--subagent-unclamped-tools`.
On spawn and resume, a sub-agent can use its role's full tool list, including tools
that the lead cannot use. The default limits stay in effect unless you opt in.
Plugins, CLI and web refresh their core pins for the new startup profile field.

- 2026-11-18: **`bun run pins:config`** moves the `@minimal-agent/config` pin
  of core, plugins and cli to the config gitlink (or to a given commit), and
  updates the `bun.lock` of core and cli. `bun run pins` now prints a "Next"
  line while a config pin is behind. Before, the pin was moved by hand in
  three repos.
- 2026-11-18: **`bun run hooks`** sets up the commit hooks in the umbrella
  and in each submodule. `bun install` does it through the `prepare` scripts,
  but not on a machine where lifecycle scripts are off (`ignore-scripts` in
  `~/.npmrc`). There, no repo had a hook and any commit message was accepted.
- 2026-11-18: **`README.md` and `AGENTS.md` are rewritten around the
  workflow.** The README starts with how the six repos and the one install
  fit together, then clone, daily work, "Commit and land a change" (a
  submodule change, a core change, getting the latest), worktrees, and the
  reference for pins and for the workspace. `AGENTS.md` starts with ten rules
  and has one "Git and Bun workflow" section with the commands in order.
  Every command in both files was run in a fresh clone.
- 2026-11-18: **`bun run worktree:new <name>` and `bun run worktree:rm
  <name>`.** `worktree:new` makes a full umbrella worktree next to the main
  checkout: the umbrella on a new branch from `origin/main`, every submodule
  checked out from the local objects, one root install, and the commit hooks.
  It ends with a check that the cli uses the core checkout of that worktree.
  `worktree:rm` removes one, and stops when the umbrella or a submodule has
  uncommitted files or commits that are on no remote, because
  `git worktree remove --force` deletes the submodule repos of a worktree.
- 2026-11-18: **Model registries refreshed from live 2026-11-18 catalogs**:
  plugins `49383be` (lead task, stored auth, no secrets logged). OpenAI
  +`gpt-6.2-astra` / +`gpt-6.2-sol` (Responses + `-chat`); OpenCode Go
  +`hy4-flash-free` / +`qwen4-max`; OpenCode Zen +`gpt-6.2-sol` /
  +`gpt-6.2-astra` / +`hy4-flash-free`, retired `-glm-5.3-flash-free` /
  `-minimax-m3.1-flash-free`; OpenRouter `gpt-6.1-sol` -> `gpt-6.2-sol`
  flagship, Kimi K3.1 Pro repriced `2/10` -> `0.2403/8.4023`; HuggingFace
  Kimi-K2.7-Code + GLM-5.3 backend repricing; Wafer 3 cache-read reprices;
  Anthropic live-models beta-header fix (400 -> 200, no registry drift).
  Meta/Grok/Ollama/Cursor/ClinePass: no drift. Details are in
  `minimal-agent-plugins/CHANGELOG.md`.
- 2026-11-18: **The prompt-cache anchor marker is on by default**: core
  `f705b0f`, plugins `92f519a`, cli `5a531dd`, web `1d102ef`. `cacheAnchor`
  is on unless something turns it off: `"cacheAnchor": false` in the config,
  `MINIMAL_AGENT_CACHE_ANCHOR=0`, or `--no-cache-anchor`. Sub-agents inherit
  an explicit off. `thinkingHistory` stays `"strip"`. With the default system
  prompt the cap of 4 cache markers drops the anchor, so those requests are
  unchanged on the wire. 11 request goldens gained the anchor marker only.
- 2026-11-18: **The cache warning no longer blames the client for a likely
  server-side cache miss**: plugins `617e0a7`. `ma-cache-plugin` fingerprints
  each request prefix. A read of 0 with an unchanged prefix (after a request
  that read its cache) is now the info code `server_miss` with the request
  id, not a `prefix_changed` warning. Real client changes still warn and name
  the changed part, including the thinking removal + cache lookback cascade.
  The server's `cache_missed_input_tokens` is shown as the "server-reported
  miss size", not as tokens lost.
- 2026-11-18: **The web follow-ups of the session identity fix**: core
  `f38d9c8`, plugins `bd666f4`, cli `01ec00f`, web `a684831`. (1) The Task
  tool takes `ctx.agent.sessionId` first, so each web session keeps its own
  board. (2) A worker that a sub-agent starts is the CLI, not a second web
  server: the web host publishes `MINIMAL_AGENT_BIN` (the sibling CLI entry)
  when the var is unset. (3) MA-02 no longer says that every session has a
  transcript file: a host can keep it in memory, and `SessionInfo` gives the
  id. Only the prompt fixtures and the request goldens change in that line.
  The details are in the changelog of each repo.
- 2026-11-18: **Each web session gives plugins its own identity**: core
  `fb25b02`, plugins `dd9df6d`, cli `3d83761`, web `22fbfdf`. A host with
  many sessions in one process (the web host) opens each session with the
  core session plugin scope, so a plugin tool (SessionInfo, ModelInfo,
  SessionHistory, tasks) reads the id, live target, model info and token
  counters of its own session, and net-dbg records each session into its
  own folder. Before, a web session showed the boot default model, the
  process sid or "unknown", agent v0.0.0, and the usage of every session.
  Web session ids are UUIDs. The CLI does not change. The details are in
  the changelog of each repo.
- 2026-11-18: **Gitlinks bumped to the mains of the day** (`bun run
  pins:mains`): core `40465ca`, plugins `a1680f7`, cli `c314a86`, web
  `aa42a02`, config `7b504c3` (unchanged). The details of each change are in
  the changelog of its repo. CI state: the push runs of the last umbrella
  commits were cancelled by the next push, so no run covers all of these
  mains together. The last complete green run is `44359890627` on `4932c28`.
  Not merged: the no-direct-stdio guard (`feat/no-direct-writes` in five
  repos) and the `ste/dictionary` branches. An OAuth token in the public
  history of core (`88af477`) and plugins (`5dc09da`) must be revoked; see
  `research/handoffs/` (git-ignored, local).

### Changed

- 2026-11-19: **Gitlinks move to core `51acc12`, plugins `3656c18`, cli
  `8ebc01a` and web `64c40fe` for the session title in the Intercom footer.**
  The Intercom footer line now ends with the saved title of this session
  (`⇆ intercom · 2 online · 1 busy · <title>`), also when no peer is online.
  Core adds `title(sid)` to `sessions:read`: a fast read of the saved title
  that does not parse the whole index. The title is never written to the
  presence record. The core pin in plugins, cli and web moves to `51acc12`.
- 2026-11-19: **Gitlinks move to core `ff236d8`, cli `4a0eaec`, plugins
  `991a552` and web `bc40dbf` for the session catalog and session titles.**
  `ma sessions` reads only the index and shows a sub-agent tree, a detail
  view and saved titles. The new `ma-title-plugin` makes one short title for
  each interactive session with the cheap model that the provider
  advertises. The core pin in plugins, cli and web moves to `ff236d8`.
- 2026-11-19: **Gitlinks move to core `98644da` and cli `0ae695d` for the
  typed request inspector.** Core no longer formats the `--debug` request
  dump. Before each attempt it publishes a typed `llm.requestWillSend` event
  on the new subpath `./host/request-inspector`, and builds it only when a
  host subscribes. The cli subscribes only with `--debug`, renders the REPL
  block from the typed event, and writes the same plain
  `transport.request-dump` rows to the session log. `DEBUG` must be `1`.
  BREAKING in core: `src/llm/transport/debug.ts` and the
  `RequestDumpRowData` type are removed. The cli `@minimal-agent/core` pin
  moves with the next `bun run pins:core`.

- 2026-11-18: **The root workspace and the standalone installs are checked
  against each other.** Inside the umbrella, an install in any submodule is
  the root install: it uses the root lockfile and the root `overrides`, and
  never reads the submodule's own `bun.lock`. Five things follow from that.
  - `minimal-agent-studio/` and `minimal-agent-inspector/` were members of
    the root workspace, because Bun does not read `.gitignore` for workspace
    globs. `workspaces` now names the five submodules
    (`minimal-agent-{core,plugins,cli,web,config}`) and no longer takes every
    `minimal-agent-*` folder. The member list is the same 71 packages.
    `catalogs:check` fails when a submodule matches no pattern.
  - New `bun run catalogs:check` (also in root `bun run check`): the tool
    versions of the core and plugins catalogs, the cli and web
    `devDependencies` and the config peers must equal the root catalog. The
    root `bun-types` and `typescript` now use `catalog:` (`bun-types` was
    `^1.3.14`).
  - The root `overrides` gains `brace-expansion ^5.0.6`. The same guard in
    core, plugins and cli applies only to their standalone installs.
  - `bun run pins:check` also fails when a committed `bun.lock` and its
    `package.json` name different SHAs for a git dependency, and prints a
    note for a config pin behind the config gitlink. It found that the core
    `bun.lock` was last regenerated on 2026-11-07: it held config `4448bfa`
    and the old tool versions, so a frozen install of a standalone core clone
    failed.
  - New `bun run pins:verify`: clone each submodule at its gitlink outside
    the umbrella and install it alone. `bun run link:reset` is removed: its
    frozen install was the root install, so the workspace link came back and
    the pin was not tested. `bun run install:all` is now `bun install`.
  - `bun run pins:core` checks the same lockfile rule before it writes
    anything. Without that, a refresh to a core commit with a stale
    `bun.lock` pushed the consumer pins and then stopped at `pins:check`,
    with the umbrella still on the old core.
  - New `bun run pins`: one report with each checkout, what the umbrella
    records, the two checks, and a numbered list of the commands to run next.
  - New `bun run pins:lock`: update the committed `bun.lock` of core, cli and
    web in a clone outside the umbrella and copy it back.

  The matching commits are in core (regenerated `bun.lock`), web
  (`@types/node ^26`, `bun-types ^1.4.4`, the `brace-expansion` guard, new
  `bun.lock`), cli and config (docs), and plugins. The plugins gate now also
  passes in a standalone clone: its tests import core source through the
  installed package directory and not from `../../minimal-agent-core`, and
  its STE audit reads the installed core when no sibling checkout exists.
  Gitlinks: core `07f723f`, plugins `8180cf3`, cli `1529ff3`, web `6eb9c58`,
  config `8c966cf`. Every consumer pins core `07f723f` (`pins:check` reports
  0 stale and no lockfile difference).
- 2026-11-15: Pins advance to core `d0a6462`, plugins `af8b38f`, cli
  `ce8726d`, and web `26eea59`. In the `--debug` request dump, the system
  block now sits directly before the messages (order: tools, system,
  messages). Every cli, plugins, and web package now pins core `d0a6462`
  (`pins:check` reports 0 stale). The cli and web `bun.lock` files were
  out of sync with their `package.json` dev dependencies (biome, oxlint,
  commitlint, config `55ba040`). Both are regenerated and pass
  `bun install --frozen-lockfile`. The pin approval block gains a
  `minimal-agent-config` line, so `pins:mains` covers all five submodules.

- 2026-11-11: Plugin roots are now 3 tiers: project
  (`<cwd>/.agents/minimal-agent/plugins`), user (`~/.minimal-agent/plugins`),
  and embedded (`<cli>/plugins` plus the `minimal-agent-plugins` checkout).
  The home tier `~/.agents/plugins` is removed, and the project path moves
  from `<cwd>/.agents/plugins`. The CLI warns about plugin packages in an old
  root and moves nothing. When a checkout holds plugin packages (dev mode),
  the CLI does not clone the plugins repo. `bun run link:plugins` and
  `scripts/link-plugins.ts` are removed. README and AGENTS.md describe the new
  roots.

- 2026-11-03: Pins advance to core `2333bfb`, plugins `48d9a93`, cli
  `383eb8b`, and web `8898e46`. Each repo gets a docs pass: CHANGELOG,
  README, and AGENTS.md now match the code. The CLI `--help` text is
  fixed (help strings only). Details are in each repo's CHANGELOG.

- 2026-11-01: `bun run start` runs the CLI (`minimal-agent-cli`). Core is a
  library and has no bin.

- 2026-10-14: Core pin advanced to `1f3dd89` (`310d6d9`..`1f3dd89`) and plugins
  pin to `973b87a` (`a4ce3af`..`973b87a`). Details are in
  `minimal-agent-core/docs/CHANGELOG.md` and `minimal-agent-plugins/CHANGELOG.md`.
  - Model-facing prose in core and plugins follows the writing-style rules.
    Prompt-audit tests in both repos now enforce no semicolons, no emoji, no
    sycophancy or signposting, and no `---` before a heading.
  - OpenCode Go and Zen catalogs are refreshed from live `/v1/models`. Some
    retired ids no longer resolve.
  - Both gates are green: core 0 lint warnings, plugins 4375 pass, 0 warnings.

### Fixed

- 2026-12-31: **Web: `Edit` and `Write` of an existing file need a Read in the same
  web session.** They also refuse a file that changed after that Read. Before, the web
  host had no Read record, so `Write` could replace a file that the session never read.
  A Read in one session gives no permission in a different session. A `Write` of a new
  file needs no Read. `FilesStats` now works in a web session. Needs the core of the
  same release.
- 2026-12-28: **ESC and Ctrl+C stop a turn while its start hooks run.** Before, a
  key that came while a slow hook ran was lost, and the request to the model went
  out. Known limit: an ESC that arrives in the same read as Enter does not stop the
  reply (todo 049).

- 2026-12-27: **Web: a turn now stops with `repeated_tool_error` after 4
  consecutive identical tool failures, or after 8 identical failures in one run,
  also when other calls succeed between them.** The counts belong to one session
  and to each tool adapter, and a new prompt starts new counts. Before, the web
  host did not stop repeated tool failures. Needs the core of the same release.

- 2026-12-24: **An image in a failed tool result made the Anthropic API reject
  the request.** For example, a `Computer` batch that failed after a screenshot
  step. The image now goes after the tool result, which keeps a text marker
  (core `d3b16819`, plugins `dada2db8`).

- 2026-12-23: **A model that rejects images no longer blocks the session.** Each
  later turn sent the same image again and failed. Now core replaces the media
  in the history with a short text, shows a notice and sends the turn again
  once (core `3c05d329`). `--resume` loads the media again and pays one more
  rejected request.

- 2026-12-23: **A gzip chat reply that stopped early could throw an unhandled
  error and exit the CLI.** `replayStream.cancel` released the reader before
  cancelling it (core `b2f9846f`).

- 2026-12-23: **A complete reply on a connection the provider kept open was sent
  again.** Both stream readers waited for EOF, so the watchdog fired
  `stream_idle` and core resent the request (core `ea652f83`, plugins
  `6536a828`).

- 2026-12-23: **Plugin subprocesses ran with the project folder as cwd, so Bun
  read the project's `tsconfig.json`, `bunfig.toml` and `.env`.** Core now starts
  plugin subprocesses in a neutral folder, with the project in
  `MINIMAL_AGENT_CWD` (core `b111e6a8`, plugins `5825c3ff`, cli `2a85116`).

- 2026-12-23: **The wrap-up final turn sent the same prompt again after its 18 s
  cut.** The watchdog cut the attempt after the prompt was already sent, and the
  wrap-up turn retried at once, so the provider could bill it twice. It no
  longer retries after an in-flight cut (core `06d69160`).

- 2026-12-23: **An unknown provider error code was retried with no limit.**
  A provider error with an unrecognized code in a stream counted as a transient
  fault and was sent again about each minute, each time possibly billed. It now
  stops after 3 retries with the code named. Known transient faults stay
  unlimited (core `2e6ae2c`, plugins `cc041140`).

- 2026-12-23: **A project skill could run `scripts/register.ts` in the agent
  process at session start, with no question.** The plugin approval of 001 did
  not cover skills. `ma-skills-plugin` now skips `scripts/register.ts` of a skill
  in a project root, logs one warning, and keeps the skill in the catalog.
  This release has no approval step for project skills. Move the skill to
  `~/.agents/skills/` to load its script.

- 2026-12-23: **delta-proxy v0.2.2: on macOS, a stop could lose the cache.**
  macOS 27 launchd changes an `ExitTimeOut` above 60 s to 60 s, but the proxy
  waited up to 120 s for active turns before it saved the cache. So launchd
  could kill it before the save. On macOS it now waits up to 40 s for turns and
  15 s to save, and the plist has 60. Linux keeps its limits.
- 2026-12-23: **delta-proxy v0.2.1: the vulnerable `lru` crate is gone.**
  `ratatui` 0.30.2 replaces the version that used `lru` 0.12.5
  (GHSA-rhfx-m35p-ff5j, low severity). Only the monitor view used `lru`, and it
  did not call the affected function.
- 2026-12-23: **The helper of the `Computer` tool is more stable, and the CLI
  exits cleanly.** Screenshots run in a short-lived worker process, and the
  helper exits after an idle time when no session uses it. On exit, the CLI runs the plugin
  cleanup and stops child processes (core `eba51240`, plugins `7b1c2cb1`, cli
  `6529ffb`).
- 2026-12-23: **An ACP end-to-end test failed when a mock answer came late.**
  The test cancelled the second turn before its answer was complete, so the
  usage was 0. It now waits until the tool of that turn runs (plugins
  `1ad79ce5`, test only).
- 2026-12-23: **The delta proxy client could continue from a history that
  differs from its own.** With broken or empty tool arguments, or a changed
  image `detail`, the provider got the version that the proxy had stored. The
  client now compares them and sends the difference again (plugins
  `68313fd7`). It also reports an error or a cut inside a stream, and keeps a
  reply that was complete before the fault.
- 2026-12-23: **delta-proxy v0.1.2: cut replies are no longer saved as complete
  turns.** The proxy confirmed a turn when the upstream sent an error event
  inside a 200 stream, or closed the stream early. It now commits only after
  `[DONE]` or a `finish_reason`. The default body limit is 90 MiB (was 16), so a
  large session can resend its history after a proxy restart.
- 2026-12-23: **Raw markdown fragments stayed in scrollback after the
  terminal became narrower.** mdstream kept its first width, so its live
  previews wrapped and each redraw left a fragment. The CLI now cuts each
  preview to the live width (cli `3d403f4`). One fragment can still stay
  when a long preview is on screen at the moment of the resize.
- 2026-12-22: Plugins, CLI and web now use core `9bde081` to recover child
  process launches after a Bun upgrade. ChromeCDP can now find headless
  Chrome and reconnect on demand.
- 2026-12-08: **Umbrella CI failed in most runs on a cli timing test.** The
  shell layout test timed one layout of a 128 KB input against 50 ms, and a
  busy CI runner took up to 169 ms. The web gate was then skipped. Now the
  test takes the best of 5 runs against 200 ms, which still catches a
  quadratic layout (cli `29eb30d`).
- 2026-12-08: **Sub-agents of a type had no WebSearch or Fetch.** Since
  2026-11-27, a fresh `explorer`, `worker`, `reviewer`, `integrator` or
  `log-miner` sub-agent got a short tool list with no web tools, and its
  record still said `tools:all`. Web research tasks failed: the sub-agents
  used `curl` instead, or stopped incomplete. Now `explorer`, `reviewer`
  and `worker` get the web tools. `log-miner` and `integrator` do not. The
  lead sees the real tool list of each sub-agent, and every sub-agent is
  told to report a blocker for a missing tool, not to use `curl` (plugins
  `aab110c`).
- 2026-12-08: **An image pasted while the agent was busy did not reach the
  model.** The CLI queues a prompt that is sent while a tool runs, and core
  adds it to the next request after the tool results. Core put that text in
  a plain text block and did not call the media resolver, so the model got
  the token text `[Image #id WxH SIZE]` and no image. A prompt sent while the
  agent was idle was not affected. Now the queued text goes through the same
  media resolver as the turn text (core `e9e21b1`). A scan of 30 days of
  transcripts found 13 lost images, all on queued sends.
- 2026-11-18: **`worktree:rm` deleted work that it reported as safe.** A
  review found seven cases, each one reproduced: a stash in a submodule; a
  commit kept only by a local tag; a commit left on a detached HEAD; a
  worktree folder that was moved by hand; a submodule that was deinitialized;
  a branch that was pushed and then deleted on the remote; an ignored file
  such as a note under `research/`. It also ran `git worktree prune`, which
  deleted the submodule repos of every other worktree whose folder was absent
  at that moment. Now it checks every submodule repo that the worktree owns
  (not only the ones checked out), fetches first, reads all refs and the
  reflog, counts a commit as safe only when a remote has it or has the same
  change, and never prunes. It no longer stops for an unpushed commit on the
  umbrella branch, because that branch is kept. 13 scenarios are tested.
- 2026-11-18: **`pins:core --commit` can finish a run that stopped after a
  consumer push.** A consumer that already pinned the target core was
  skipped, and its gitlink stayed on the old commit, so `pins:check` failed
  with all pins stale. Its gitlink is now staged with the others. The
  preflight reads a consumer with no core pin at its gitlink, as `pins:check`
  does.
- 2026-11-18: `catalogs:check` reports a submodule that matches no
  `workspaces` pattern also when it is not checked out.
- 2026-11-18: **Two tests that failed once on a busy machine have a cause and
  a fix**: plugins `cc2f4a1` and cli `82d44d9`. The cli test started a REPL
  in a fresh home, which downloaded a plugin binary on each run (6.6 s of 7 s).
  The plugins test gave a new script 300 ms, and on macOS the first run of a
  new executable file takes about 220 ms. Plugins `1581082` and cli `9d0dcae`
  also move the config pin to `8c966cf`. Core `ad4bd96` does the same and is
  on core `main`, but the umbrella still records core `07f723f`: the core
  gitlink moves with the next core pin refresh.
- 2026-11-18: **`bun run pins` and `bun run pins:config` gave advice from old
  remote refs.** They read `origin/main` of each repo with no fetch. In a
  checkout that had not fetched core, they said to move the core config pin,
  which core `main` already had: a second, duplicate core commit. In a
  checkout behind the umbrella `main`, `pins` said to record plugins and cli
  commits that the umbrella `main` had recorded already. Both now fetch
  `origin main` first (in parallel, about 3 s; `--no-fetch` skips it).
  `pins` says first when the checkout is behind the umbrella `main`, and
  does not advise to record a commit that the umbrella `main` records.
  `pins:config` stops when a fetch fails. A failed fetch in `pins` prints a
  warning with the repos it could not reach.
- 2026-11-18: Docs: the README of each submodule has a "Work in the monorepo"
  section, and its text agrees with the code again. Here, the plugin roots no
  longer name `<cli>/plugins` (the CLI does not read it), and the release
  table has the daily cli nightly.
- 2026-11-18: The config pin note of `pins:check` names the commit that it
  read, and says when the main of that repo has the new pin already. Then
  there is no pin to move: the note goes when the umbrella records that
  commit. The plain note read as "run `pins:config`".
- 2026-11-18: `bun run pins` no longer says `git add minimal-agent-core` for
  a core commit that the umbrella does not record. That step alone makes every
  consumer pin differ from the core gitlink. It names the core pin refresh.

- 2026-10-04: Core pin advanced to `8a38f10` (`c0e0256`..`8a38f10`) and plugins
  pin to `40a787d` (`cce11fe`..`40a787d`). Prior pin commit `8f7dfe7` already
  carried Meta Responses-primary to `cce11fe` (`6123ede`). Details are in
  `minimal-agent-core/docs/CHANGELOG.md` and `minimal-agent-plugins/CHANGELOG.md`.
  - Meta Muse Spark is Responses-primary (`store:false` + encrypted reasoning),
    with `muse-spark-1.3` catalog default and `prompt_cache_key` from vendor/
    metadata then `ctx.sessionId`.
  - Sub-agent fleet tokens use last-turn contextSize (`input+cacheRead+cacheCreate`)
    instead of summing billed `input+output` per turn.
  - Quota footer keeps session id and name while shrinking bars 8→4 before
    dropping identity.
  - Prompt-cache behavior documented for Meta, OpenAI, Cursor, and Grok.
  - Built-in tools accept Cursor-shaped `path` (Read/Write/Edit) and reject
    missing or mistyped required fields before filesystem work runs.

- 2026-10-01: Core pin advanced to `c0e0256` (`37c53c4`..`c0e0256`) and plugins
  pin to `35e7c8a` (`557072f`..`35e7c8a`, 3 commits, the last one a changelog
  fix). Pin commit `54d9730` carried the first plugins step (`de3743b`). Details are in
  `minimal-agent-core/docs/CHANGELOG.md` and `minimal-agent-plugins/CHANGELOG.md`.
  - Cursor no longer writes fake tool calls as text on long sessions. Each new
    prompt used to fold the whole transcript (about 500k characters, about 160
    past tool calls) into one user text, and the model copied those records
    instead of calling tools. The plugin now keeps the server's own checkpoint
    and KV blobs and sends them back on the next fresh Run with only the new
    user text, as the official CLI does. Kill switch `MA_CURSOR_CARRY=0`.
  - Cursor calls to the GetDynamicTools bridge get the real tool list on the
    wire instead of "Unknown tool".
  - `/compact` no longer hangs on plan (OAuth) auth. Compaction now sends the
    provider's system preamble and caps transport retries at 3.
  - Checks: core `bun run check` exit 0 (arch 131 pass). Plugins
    `bun run check` exit 0 (4298 pass, 0 fail). Live: Cursor e2e 6 of 6,
    including a new carry test that makes a real tool call and recalls an
    earlier tool result from a fresh Run.
  - Known issue resolved: the plugins entry from 2026-09-28 listed "no Cursor
    `conversation_state`". That is now carried.

- 2026-09-28 (later): Plugins pin advanced to `6a6cd5c` (`0ca71a6`..`6a6cd5c`,
  15 commits, the last one a changelog layout fix). Details are in `minimal-agent-plugins/CHANGELOG.md`.
  - Cursor models now see only minimal-agent tools. With MA tools on, the plugin
    sends `x-cursor-agent-allowed-tools: mcp_tool_call,get_mcp_tools_tool_call`.
    If the server demands another tool, the plugin retries once with it allowed.
    `MA_CURSOR_TOOL_FILTER=exclude` restores the old exclude list.
  - Cursor requests without tools (context compaction, titles, summaries) no
    longer hang: they now use the bidi wire. A unique session key per tool-less
    Run and cleanup on early return prevent collisions and leaked wires.
  - Cursor model catalog refreshed to CLI 2026.09.28: 471 registered ids, and all
    246 CLI ids resolve.
  - Checks: plugins `bun run check` passes in a clean worktree (4263 pass, 0 fail,
    oxlint 1.73.0). Live: e2e suite 5 of 5, a live model and mode matrix, and a
    real `/compact`.
  - Known issues are in the plugins CHANGELOG: Cursor debug mode, no Cursor
    `conversation_state`, and no per-provider auto-compaction switch.
  - Core pin unchanged.

- 2026-09-28: Plugins pin advanced to `0ca71a6`. The Cursor provider
  no longer gets stuck after one or two prompts, and the model sees and calls
  MA tools again. There are 10 plugin commits (`b8d4623`..`0ca71a6`).
  - Main fix: answer the server's new `mcp_state_exec_args` (#36) request
    with the MA MCP tool list.
  - snake_case exclude-tools header.
  - Refreshed native-tool catalog (69 oneofs).
  - A reply for unsupported execs and `interaction_query`.
  - An error for empty streams.
  - A 30 s continuation no-progress guard.
  - Retry history keeps tool pairs.
  - Checks: plugins `bun run check` 4237 pass, 0 fail. Core check green.
  - Live: e2e tool round trip, a 3-prompt TUI session, and a forced retry.
  - Open items and Assumed behavior are listed in
    `minimal-agent-plugins/CHANGELOG.md`.
  - Known issue, not from these commits: plugins CI has been red since at
    least 2026-09-16. `bun.lock` is gitignored in the plugins repo, so a
    fresh install resolves `oxlint` `^1.73.0` to 1.86.0. With
    `oxlint-tsgolint` 0.24.0, that version panics ("unknown rule
    no-generated-empty-object-type"). A clean worktree at `0ca71a6` with
    oxlint 1.73.0 passes (4232 pass, 0 fail).
  - Core pin unchanged.

- 2026-09-15: Core pin advanced to `e378f63` — provider-scoped
  system-prompt resolution. Bare ids claimed by several providers
  (e.g. `claude-opus-5`) no longer resolve through the global
  last-write-wins map for the prompt preamble, so the Anthropic billing
  block ships and plan OAuth stops getting bare 429. Includes `542cb2b`.
  Plugins pin unchanged.

- 2026-09-10: Core pin advanced to `86e5421` — multi-mode /compact landing
  (remote|tail|local|fork modes, blocking local summary, structured 7-heading
  template). Plugins pin advanced to `9d11aab` — format fix on top of
  generic json mock type fix in opencode test (`b4d1f1c`) plus lint fix
  (`528a099`).

- 2026-09-02: Core pin advanced to `6573ec1` — Write accepts Cursor-shaped
  `contents` alias for `content` and returns a field error instead of
  `Bun.write(...): expects a Blob-y thing to write`. Plugins pin unchanged.

- 2026-08-17: Umbrella pins advanced after submodule landings that closed
  Cursor chat and CLI flag gates: core `06239c1` (`--effort` no longer
  swallows `--fast`) and plugins `a2e2d9f` (Cursor AgentService/Run CLI
  headers, exploded SKU encode, bidi KV acks + heartbeats so the TUI idles
  after a turn).

- 2026-08-14: Plugins pin advanced to `37bda5c` — full offline Cursor
  AvailableModels catalog (236 host ids, `cursor-auto` default, non-fast Grok
  SKUs) plus Grok 4.6 dual-surface registration. Core remains at `4199dbc`.

- 2026-08-13: Umbrella pins advanced after submodule landings that closed the
  dirty check gates: core `4199dbc` (editor history / session write
  capabilities + picker marker coverage) and plugins `e81c90a` (quota-status
  bare model label when effort is unset). Gates green under those SHAs.

### Added

- 2026-08-07 (MA-394837 delivery): **`minimal-agent-cli`** first-party private
  repository added as a third umbrella submodule
  ([`gastonmorixe/minimal-agent-cli`](https://github.com/gastonmorixe/minimal-agent-cli)).
  Program 3A scaffold: standalone Bun package with package/tooling/CI/release
  workflows, commit hooks, injected I/O smoke tests, and AST-enforced core
  import ratchets backed by a genuine-Node preflight for the TypeScript 7
  `typescript/unstable/*` API (exact-pinned 7.0.2, `engines.node >=22.18.0`).
  The terminal client is being moved here; the executable remains transitional
  in core until the Program 3B cutover.

- 2026-08-05 (this session): Husky + Commitlint (Conventional Commits) at the
  monorepo root (`commitlint.config.js`, `.husky/commit-msg`, `prepare` →
  `husky`). CI gains a `commitlint` job; `bun run commitlint:last` for pushes.
  Agent-gated `scripts/check-agent-coauthor.sh` on `commit-msg` when
  `MINIMAL_AGENT_SESSION_ID` is set (humans unaffected).

### Changed

- 2026-08-07 (MA-394837 delivery): **core pin** bumped `5afb5cf` →
  `4d9a0c9` (agent-loop SDK refactor enabling wave + README reframing).
  Umbrella README updated to three submodules and the future-state
  "terminal client being moved to minimal-agent-cli" framing. Plugins pin
  unchanged (`1648926`).

- 2026-08-05 (this session): GitHub Actions bump — `actions/checkout@v7` (was
  v6); monorepo CI inits submodules with retries so pin bumps that briefly race
  a sibling push do not hard-fail on `not our ref`. Install steps set `HUSKY=0`.
  Root + plugins installs stay non-frozen (`bun.lock` gitignored); core keeps
  `--frozen-lockfile`. `install:all` runs root `bun install` first so umbrella
  hooks install too. Check job also installs root deps for orchestration scripts.

### Fixed

- 2026-07-24 (this session): Bump **plugins** pin through `ea943b5` —
  `ma-env-info-plugin` host snapshot uses `placement: "afterInstructions"` so
  `cwd=` / env facts survive `--no-system-session-context`.

- 2026-07-24 (this session): Bump submodule pins for Cursor provider NetworkClient
  integration + live net-dbg proof:
  - **plugins** `228673c` — `ma-llm-cursor-plugin` AgentService/Run posts via host
    `NetworkClient` with `protocol: "h2"` (base64 req capture; raw http2/curl
    are explicit fallbacks only).
  - **core** includes `be5367c` (always-register h2 transport when fetch is
    primary) and `3352f3b` (status-line Sending request activity).
    Live proof: Julia session `cf23ea06` wrote
    `net-dbg/*-minimal-agent-cf23ea06-*` with Connect+proto to
    `agentn.api5.cursor.sh` over transport `http2`/`h2`.
    Research: `private/20260723-163123-cursor-provider-taskforce/PROGRESS.md`
  * `reports/14-networkclient-netdbg-live-proof.md` (gitignored private/).

- 2026-07-24 (this session): `AGENTS.md` no longer presents the monorepo layout
  under a top-level `minimal-agent/` folder name. That label matched the GitHub
  remote and a local convenience symlink (`~/Projects/minimal-agent` →
  `…/minimal-agent-core`) and caused agents (e.g. Leon) to Grep/Read absolute
  `…/Projects/minimal-agent/src/...` instead of `./minimal-agent-core/src/...`.
  Added a **Working directory** section: prefer relative `minimal-agent-core/`
  / `minimal-agent-plugins/` paths from monorepo cwd; do not invent sibling
  absolute project roots. Layout diagram now starts at `.` (session cwd).

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/).
Product-level changes to the harness or plugins belong in the submodule
changelogs:

- [`minimal-agent-core/docs/CHANGELOG.md`](minimal-agent-core/docs/CHANGELOG.md)
- [`minimal-agent-plugins/CHANGELOG.md`](minimal-agent-plugins/CHANGELOG.md)

Longer monorepo write-ups, if needed later, can live under `docs/changes/`.

## [Unreleased]

- **CI**: pin public Bun **1.3.14** (not unreleased local 1.4.x); monorepo
  submodule checkout uses `SUBMODULES_PAT` (GITHUB_TOKEN cannot clone sibling
  private remotes); monorepo release skips submodule init (gitlinks only);
  `engines.bun` → `>=1.3.14` on monorepo/core/plugins.

## [0.1.0] — 2026-07-12

---

id: "2026-07-12-v0.1.0"
type: release
status: shipped
created-at: "2026-07-12T21:40:00-0400"
updated-at: "2026-07-12T21:45:00-0400"
version: "0.1.0"
tags:
monorepo: "v0.1.0"
core: "v0.1.0"
plugins: "v0.1.0"
commits:
monorepo: ["b780883", "6a33ed3", "f3604b3", "aafae99"]
core: ["5a03b28"]
plugins: ["61d1271", "33bf95a"]
tooling: "scripts/version.ts"
ci:

- "core: main-only CI/release, Bun 1.4, stable tag==package.json guard"
- "plugins: new CI + stable release workflows"
- "monorepo: submodule CI gate + release with pin notes"

---

First coordinated stable release across monorepo, core, and plugins.

- **package.json** `0.1.0` everywhere (monorepo root, core + plugin-api +
  tools/docs, plugins root + all `ma-*-plugin`; ask-mode was `0.3.0` → aligned).
- **git tags** `v0.1.0` on all three remotes.
- **version tool** `bun run version` / `scripts/version.ts` for future bumps.
- **CI** on all three remotes; core keeps nightlies from `package.json` version.

Includes prior Unreleased monorepo work (scaffold, rewire, renames, catalogs).

### Feat: monorepo scaffold, one-tree rewire, remote renames, public docs

---

id: "2026-07-12-monorepo-scaffold-and-rewire"
type: feat
status: shipped
created-at: "2026-07-12T20:53:58-0400"
updated-at: "2026-07-12T21:21:29-0400"
commits:

- id: "98d04b8"
  summary: "scaffold monorepo with core + plugins submodules"
- id: "6c1ab09"
  summary: "document one-tree rewire (nested .git, sibling symlinks)"
- id: "0f46485"
  summary: "track core submodule branch main (was dev-private)"
- id: "4e5c203"
  summary: "fix README remote name after branch rename"
- id: "2e2937c"
  summary: "rename core submodule path to minimal-agent-core"
- id: "92b8d2e"
  summary: "point core submodule URL at gastonmorixe/minimal-agent-core"
- id: "733c5e4"
  summary: "public monorepo README + proprietary LICENSE"
- id: "14600e9"
  summary: "bump plugins pin (README monorepo link fix)"
- id: "abf86c5"
  summary: "bump plugins pin (portable README paths)"
  remotes:
- action: "create"
  name: "gastonmorixe/minimal-agent"
  role: "monorepo (this repo)"
  private: true
- action: "rename"
  from: "gastonmorixe/minimal-agent-dev-private"
  to: "gastonmorixe/minimal-agent-core"
  role: "core harness (same GitHub repo id)"
  note: "historically also named minimal-agent before dev-private"
- action: "unchanged"
  name: "gastonmorixe/minimal-agent-plugins"
  role: "first-party plugins"
  local:
- "Submodule checkouts are the day-to-day working trees (rich trees with private/)."
- "Sibling path Projects/minimal-agent → symlink → monorepo/minimal-agent-core (name kept for tools/cwd)."
- "Nested submodule .git dirs (not absorbgitdirs) preserve existing git worktree gitdir paths."
- "Do not casually run git submodule update on a machine that develops inside the submodules."

---

Stood up `gastonmorixe/minimal-agent` as a private umbrella that pins
`minimal-agent-core` and `minimal-agent-plugins` via git submodules.

**Scaffold** (`98d04b8`):

- Root `package.json` convenience scripts (`install:all`, `check`, `start`, …).
- `scripts/link-plugins.ts` to symlink `ma-*-plugin` packages into
  `~/.agents/plugins`.
- Initial pins at then-current tips of core and plugins.

**Local one-tree rewire** (`6c1ab09` and machine state):

- Replaced thin monorepo clones with the existing rich working trees so
  gitignored local content (`private/`, installs, logs) is not lost.
- Sibling paths remain stable names via symlinks into the monorepo.
- Nested `.git` (no `absorbgitdirs`) so existing `git worktree` absolute
  gitdir pointers keep working.

**Branch + remote rename**:

- Core default branch: `dev-private` → **`main`** (local rename, push, GitHub
  default, delete remote `dev-private`). Monorepo `.gitmodules` branch pin
  follows (`0f46485`).
- Core GitHub repo: `minimal-agent-dev-private` → **`minimal-agent-core`**.
- Submodule path: `minimal-agent/` → **`minimal-agent-core/`** (`2e2937c`).
- `.gitmodules` URL updated (`92b8d2e`).
- New private monorepo remote: **`gastonmorixe/minimal-agent`** (reclaims the
  short name; core history remains the renamed repo).

**Docs + license** (`733c5e4` and related submodule docs commits):

- Monorepo README rewritten for a general audience (no machine-local layout
  section).
- Proprietary `LICENSE` (all rights reserved) on monorepo, core, and plugins;
  `package.json` → `"license": "UNLICENSED"`.
- Core README badges/clone URLs → `minimal-agent-core`; plugins README and
  product links cleaned of MIT claims and `~/Projects/...` paths.

### Chore: Bun catalogs + filter orchestration

---

id: "2026-07-12-bun-catalogs-and-filter"
type: chore
status: shipped
created-at: "2026-07-12T21:27:00-0400"
updated-at: "2026-07-12T21:29:45-0400"
commits:

- id: "44af6fb"
  summary: "monorepo: catalog docs, drop postinstall submodule update, test:plugins + submodules:init"
  submodule-commits:
  core:
  - id: "82d2ed3"
    summary: "workspaces.catalog for toolchain; tools/docs keeps TS6 for typedoc"
    plugins:
  - id: "741f431"
    summary: "catalog + test:plugins (--filter parallel) + pass-with-no-tests"
    decision:
- "No monorepo-root Bun workspaces merging core+plugins (dual remotes, self-contained plugins)."
- "Catalogs and --filter improve each submodule; root stays pin + orchestration."

---

Per-submodule Bun improvements without a mega-root install graph:

- **Catalogs** in core and plugins: single place to bump biome / oxlint /
  typescript / bun-types / etc., referenced as `"catalog:"`.
- **Plugins** `test:plugins`: parallel `bun --filter 'ma-*' test`; empty
  packages use `--pass-with-no-tests`.
- **Monorepo root**: removed surprising `postinstall` `git submodule update`;
  added `test:plugins` and `submodules:init`; README documents the model.

Verified: `bun run test:plugins` in plugins exits 0 after the filter hardening.

## Scaffold history (pre-0.1.0)

Initial monorepo commit `98d04b8` and subsequent pin/docs/catalog work landed
before the coordinated `0.1.0` tag; see entries above under **0.1.0**.
