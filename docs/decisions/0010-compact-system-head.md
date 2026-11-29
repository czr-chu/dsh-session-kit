# 0010 — Compact logs preserve a protected system head

Date: 2026-11-29
Status: accepted
Scope: `lib/compact.js`, `lib/compress.js`, `test/compact.test.mjs`, `test/compress.test.mjs`

## Context

A real session was imported from a **compact** archive and then continued. The
first continuation appended a new `system/message` after the compact log had
already started its surface. DSH rejected the stored log with:

```text
SessionFormatError: system/message requires a protected first surface head
```

The compact transform kept user/assistant messages but silently dropped
`system/message`. A compact log therefore looked readable, but was not
continuable: the v4 relationship validator requires the first surface event to
be a system message, which becomes the protected head.

This also affected `session_kit action=compress` in `compact` mode: it writes
the same compact transform, and then moves the source to the trash.

## Decision

1. **Preserve source system messages.** `compactSession` collects every
   `system/message` from the source and emits them at the start of the first
   compact turn, before any user/assistant surface event. Their original turn
   and step coordinates are rewritten to the compact turn/step, while their
   message payloads are preserved.
2. **Synthesize only when the source has none.** If the source has at least one
   turn surface but no system message, emit a minimal empty
   `system/message` head with a stable id and `surfaceOp: 'append'`. This keeps
   later continuations valid; the runtime appends the current real prompt as a
   later system message. An empty conversation still produces no synthetic
   event.
3. **Defense in depth in compression.** `compressSessions` refuses a compact
   transform whose first surface is not a system message before it writes a
   copy or trashes the source. This is a guard against future transform
   regressions; normal source sessions now get a head.
4. **Regression coverage.** Tests assert the first surface is a system message,
   and the real DSH v4 validator accepts a compact log after a simulated
   continuation that appends a new system prompt.

## Alternatives rejected

- **Do nothing; document "compact logs cannot continue".** Rejected: compact is
  used for backups and imports, and DSH sessions are continuable by default.
  Producing a log that corrupts on first use is unsafe.
- **Always synthesize a nonempty system prompt.** Rejected: it would inject
  invented model instructions. Source content is preserved when present; the
  empty fallback is only for sources that had no head.
- **Rewrite the same session id in place.** Rejected: log generations are
  immutable; compression already uses the safe copy-then-trash model.

## Verification

- `test/compact.test.mjs` covers source-system preservation, synthetic head,
  and continuation through the real v4 artifact validator/replay.
- `test/compress.test.mjs` covers compact replacement with a source system and
  the synthetic-head fallback.
- The repaired real session `session-3820...` now loads and passes the v4
  validator; its corrupt pre-repair log remains in
  `~/.dsh/session-repair-backups/`.

## Consequences

Compact archives are slightly larger because they keep the system prompt
(and any later system updates), but remain continuable. A compact log without a
source system gets an empty protected head rather than a corrupt continuation.
`compressed` mode was never affected because it preserves the full event set.
