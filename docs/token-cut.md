# Prevent execution of incomplete tool calls

A length stop can close valid JSON around an incomplete shell command. A successful background launch says nothing about command completeness.

1. At `max_tokens`, reject the entire batch before dispatch if any tool lacks a separate completion signal. A stop synthesized from a length finish is not a completion signal. Preserve independently closed calls when the whole batch is complete. Do not change terminal-less recovery.
2. Remove rejected calls from model history. Keep safe text. Request smaller calls and count the response once against the existing continuation cap. Never report a successful launch for rejected work.
3. Show the output limit and explain that no call ran. Warn when a shared context budget reduces output before exhaustion. Do not force compaction.
4. Allow positive integer context and output limits for generic endpoints. Preserve codec defaults and shared accounting unless configured. Accepted input sizes do not prove a server limit.
5. Test valid JSON at length, mixed and repeated calls, normal closes, notices and configuration. Keep the argument size guard and failure breaker separate.

The chat translator marks synthetic closes on length stops. The assembler sets `truncatedToolBatch` for that marker or a tool still open at `max_tokens`. The loop checks this flag before recording the response.
