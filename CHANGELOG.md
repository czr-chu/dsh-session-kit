# Changelog

All notable changes to this plugin are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.15.1] - 2026-12-15

### Fixed

- **DSH 0.3 route admission.** `Connection.requestRejection` was removed in
  DSH 0.2.2-rc.2, so the 0.15.0 panel and trash requests failed with
  `connection.requestRejection is not a function` before reaching plugin code.
  Routes now use the DSH WebServer's `auth: 'required'` admission and the
  admitted Peer on 0.3/0.2.2+; the legacy `requestRejection` fence remains for
  older 0.2.x installations. See
  [decisions/0013](docs/decisions/0013-dsh-0.3-route-admission.md).
- Added a route-level regression test for the modern `{admit}` connection shape.

## [0.15.0] - 2026-12-15

### Added

- **DSH 0.3.0-rc.2 support.** The plugin now declares
  `engines.dsh` / `@deepseek-ai/dsh` `>=0.2.1-rc.3 <0.2.2-0 || >=0.2.2-0 <0.3.0-0 || >=0.3.0-rc.2 <0.4.0-0`,
  so 0.2.x installations keep working and the 0.3 desktop profile no longer
  refuses the bundle with `incompatible-version`.
- **DSH 0.3 session projections are used for listing.** Titles and
  `sessionListMetadata` come from
  `sessionProjections.getProjectionsFromCache(header, ['title', 'sessionListMetadata'], …)`
  instead of the removed `sessionProjectionCache.cachedSnapshot`; the old cache
  and `cachedPredecessorTitle` remain a fallback for 0.2.x. Live rows use the
  new `sessionQuery.getListMetadata(live)` for their last-prompt time.
- Missing titles are filled through `sessionQuery.readTitleSnapshots(ids)`
  (one corpus listing plus DSH's bounded parallel reads) instead of one
  `readTitle` call per session.

### Changed

- **Listing and export performance.** The session list avoids per-row log reads
  for projection-cache hits and batches cache misses; export reuses the listing
  index's format version instead of scanning the corpus twice.
- Read-only export and attachment scanning trust DSH 0.3's already-detached
  `readSession` snapshot (`{clone:false}`) instead of deep-cloning the full log
  a second time; write paths keep the clone.
- The attachment reference report scans up to 300 sessions with a bounded
  4-way cold-log concurrency while preserving selected order.
- DSH 0.3 upgrade-guide audit is recorded in
  [decisions/0012](docs/decisions/0012-dsh-0.3-adaptation-and-performance.md).
- Test suite: 382 tests (373 pass, 9 guarded real-backend skips), including the
  new projection, batch-title, clone-bypass, export-index and concurrency
  coverage.

## [0.14.3] - 2026-12-05

### Fixed

- **Resident sessions are no longer reported as active.** Opening a session once
  keeps it in DSH's in-memory `SessionStore` until the app exits; closing the
  conversation does not dispose it. The plugin treated that `live` state as
  “running or open”, so old idle sessions could not be archived, deleted, moved
  or compressed. Dangerous operations now ask DSH's
  `workspace/session-activity` waterfall (agent turns, subagents, jobs,
  schedules) and only block real running work; the panel's guard follows the
  same rule. `live` remains display-only. A malformed or non-array waterfall
  answer is treated as “cannot confirm idle”, and the agent's `running` flag is
  still checked as a backstop. See
  [decisions/0011](docs/decisions/0011-live-is-not-active.md).

## [0.14.2] - 2026-11-29

### Fixed

- **Compact export now preserves a protected system head.** The compact
  transform previously dropped `system/message`; an imported compact session
  looked readable, but the next continuation appended a new system prompt at a
  non-head surface and DSH rejected the log with
  `system/message requires a protected first surface head`. Compact logs now
  keep the source system message(s) at the first surface, synthesize an empty
  head only when the source has none, and compression refuses a compact result
  without a head before trashing the source.
- Added a real v4-validator regression that simulates the first continuation
  appending a system prompt, plus coverage for the synthetic head.
- The repaired real session is documented in
  `docs/decisions/0010-compact-system-head.md`.

## [0.14.1] - 2026-11-28

### Fixed

- Release workflow now also uploads a **stable alias asset**
  `dsh-session-kit.tgz` beside the versioned tarball. The DSH market can point
  its catalog entry at
  `https://github.com/czr-chu/dsh-session-kit/releases/latest/download/dsh-session-kit.tgz`
  and then detect updates for GitHub-only installs; a version-pinned
  `tarball` in the catalog is intentionally not an update source.
- Market-listing documentation records the required floating asset and the
  catalog-entry update.

## [0.14.0] - 2026-11-28

### Added

- **Move to a new workspace.** The move dialog now offers an existing workspace
  or a new workspace at an absolute, existing, unregistered directory. The new
  workspace registration is cleaned up when every session is skipped; the
  directory is never modified. The agent action accepts
  `workspacePath`/`workspaceTitle`.
- **Compress a session.** The panel and `session_kit action=compress` replace a
  session with a new-id `compact` (main conversation only) or `compressed`
  (all events/tool structure, stream deltas cleared, oversized strings
  truncated) copy, verify it, and move the source to the trash. Source sessions
  remain recoverable until the trash operation is purged.
- Two-stage confirmation for move and compression: configure first, then a
  red danger dialog whose final button stays disabled until an explicit
  "I understand" checkbox is checked. Both routes also require
  `confirm: true`.

### Changed

- Move is now documented and tested as a destructive rewrite: new id, source
  to trash, old-id links stop working. `docs/decisions/0009` records the audit
  of permanent delete, related-file delete, trash purge, workspace archive,
  move and compression; permanent delete already had a two-stage flow.
- Feature matrix and self-assessment refreshed to 365 tests (359 pass + 6
  guarded skips), including real-host move/compress smoke evidence.

## [0.13.0] - 2026-11-14

### Added

- **Whole-workspace archive and restore**: the panel's Workspace archive card and
  the `workspace_archive_list` / `workspace_archive` / `workspace_restore` tool
  actions archive every session of a workspace through the official session
  archive API, write a restore record under
  `<DSH_HOME>/session-kit-workspace-archive/<archiveId>/record.json`, then remove
  the workspace **registration only** — the directory, session logs and
  workspace files stay in place. Restore recreates or reuses the workspace at
  the recorded path, reattaches its sessions, unarchives only the sessions the
  archive archived, restores pinning, and keeps a partial record when an attach
  fails. Active sessions roll the archive back. This avoids deleting a finished
  project's workspace and losing its grouping in the unnamed workspace. See
  `docs/decisions/0007-workspace-archive.md`.

### Changed

- The tools column now has five tabs (Export / Workspaces / Import / Trash /
  Checks), so the workspace archive list no longer stretches one long column.
  The selection bar says "Archive session"; archiving a whole workspace stays
  in the Workspaces tab and its hint spells out the difference.
- Archive, delete and move are disabled for active sessions (running or open),
  and move is also disabled for legacy-format sessions. The selection bar, row tooltip and a
  notice explain the block; the browser never stops an agent automatically.
  A workspace with a running member cannot be archived as a whole. Backend
  checks remain the final authority. See
  `docs/decisions/0008-tools-tabs-and-danger-guards.md`.
- Added an ESLint `no-undef` gate on the client source (`npm run lint`, run in
  CI). The client bundle is built but not executed by CI, so a helper removed by
  a refactor can still build and only crash when the panel opens; `no-undef`
  catches that class before release.

## [0.12.1] - 2026-11-14

### Fixed

- The session panel no longer crashes on open with
  `ReferenceError: workspaceSelectOptions is not defined`. The 0.12.0
  multi-workspace refactor removed that helper but left two select menus
  (import target and share target) reading it; both now share the normalized
  `workspaceOptions` list. The move dialog also uses `workspaceId` (not the
  never-present `id`) for its default target and options, so its confirm button
  is enabled and the chosen workspace reaches `POST /session-kit/move`.

## [0.12.0] - 2026-11-14

### Added

- **Import continuity**: exports now carry `archived` / `pinned` in
  `manifest.json` and each `sessions/<id>/meta.json`; import re-applies both to
  the new session id (best-effort, per-session warnings). A preflight compares
  source ids with local sessions and warns on duplicates;
  `skipDuplicates: true` (or `?skipDuplicates=1`) filters them out. See
  `docs/decisions/0006-import-continuity-and-attachment-report.md`.
- **Import progress stream**: `POST /session-kit/import?progress=ndjson` emits
  one `session` line per committed session and a final `done` or `error` line,
  leaving the default JSON response unchanged.
- **Attachment reference report**: `GET /session-kit/attachment-report` and
  `session_kit action=attachment_report` scan up to 300 sessions read-only and
  report attachment references whose host file is missing or unverifiable. It
  never deletes or rewrites anything (the attachment store has no delete API).
- **Compressed export mode** (`mode: "compressed"`): keeps every event and tool
  call in place, empties streamed deltas and truncates oversized strings
  (8 KiB per string, 16 KiB per event, halved again when an event is still too
  large). The archive stays a valid v4 log
  (`session.compressed.v4.jsonl`), so import continues to work; the panel's
  Export card and the `session_kit` tool both offer full / compact / compressed.
  See `docs/decisions/0001-compressed-export-mode.md`.
- `session_kit action=detail` reports each session's storage size, format
  status and archived state for up to 100 explicit ids, mirroring
  `POST /session-kit/session-detail` for agents. It is read-only and needs no
  `confirm`.
- **Trash management**: every delete now writes `operation.json` into the
  trash operation directory (per-session original directories, derived sessions
  root, archived/pinned snapshots). New read/restore/purge surfaces —
  `GET /session-kit/trash`, `POST /session-kit/trash-restore`,
  `POST /session-kit/trash-purge`, the `trash_list` / `trash_restore` /
  `trash_purge` tool actions, and a Trash card in the panel. Restore moves
  directories back, re-attaches them to their workspace and replays the
  archived/pinned snapshot; an existing target is skipped, never overwritten.
  Purge requires `confirm: true` and accepts operation ids or `all` (optionally
  `olderThanDays`). Legacy operations without a manifest stay listed but are
  not restorable. See `docs/decisions/0002-trash-operations.md`.

- **Workspace move**: `POST /session-kit/move` and `session_kit action=move`
  copy each selected session into a target workspace under a new id (cwd =
  destination path), read the copy back through the session query, attach it,
  and only then move the source directory into the trash, so the move stays
  reversible. Live/running sessions, subagent transcripts and older-format logs
  are skipped before any write; subagent transcripts are not copied, attachment
  bytes stay shared, archived/pinned state is replayed best-effort, and the
  batch is per-session tolerant (max 100, `confirm: true` required). The panel
  gains a "Move to workspace" action and a destination dialog. Old ids stop
  working until the trashed source is restored. See
  `docs/decisions/0003-workspace-move.md`.

- **Panel usability (P6)**: long workspace groups render 25 rows at a time with
  a "show more" control, a sort selector (recent / created / title / path)
  orders sessions inside groups, the selection bar reports selected ids hidden
  by the current filter, and dialogs now trap Tab/Shift+Tab in addition to
  Escape. New strings are localized in both locales; new styles use the theme
  focus-ring/token variables. See `docs/decisions/0005-panel-usability.md`.
- **Multi-workspace backup**: the Workspace backup card now lets you tick
  several workspaces and downloads one ZIP per workspace; `session_kit
  action=export_workspace` accepts `workspaceIds` (max 20) and writes one file
  per workspace. A failure for one workspace is reported per item without
  aborting the batch. The HTTP route still produces one ZIP per request, and
  the archive format/manifest are unchanged. See
  `docs/decisions/0004-multi-workspace-backup.md`.

### Changed

- A fenced (untrusted-connection) rejection now answers
  `{ ok: false, code: 'forbidden' | 'unauthorized', message }` with the rejection
  status instead of an empty body, so clients can branch on `code`. Every other
  failure already used this envelope.
- `sessionIds` goes through one parser on every route and tool action: values
  are trimmed and de-duplicated, non-string ids are rejected with
  `400 invalid-sessionIds` instead of being silently coerced, and `'all'` is
  accepted only where the surface documents it. Export keeps no session-count
  cap.
- Exported session headers keep header fields this plugin does not model
  (`headerLineOf`), so a newer DSH field is not dropped. Import still rebuilds a
  minimal header and does not propagate them.
- `index.js` resolves `lib/export.js` and `lib/import.js` through the same lazy
  module seam as the other helpers, so `/export` and `/import` can be exercised
  at route level with injected modules.

### Fixed

- `session_kit action=export` now honors its documented `includeAttachments`
  parameter instead of always using the configured default.
- A batch that fails for every id because a helper module is unavailable now
  answers `503` instead of `500`, matching the single-request error mapping.
- Import, export and detail routes no longer depend on module load order for
  their `unavailable` reporting: the helper is resolved per call.

## [0.11.0] - 2026-11-08

### Added

- **Workspace-level backup/restore.** The panel's Workspace backup card and
  `session_kit action=export_workspace` pack one workspace's main sessions plus
  its whole file tree exactly once; `manifest.backup` records the workspace.
  Import can target a chosen workspace, restore files, create new sessions and
  attach them there.
- `POST /session-kit/export-workspace`, workspace metadata in `/info`, and
  workspace test coverage (core + route).
- `docs/workspace-backup.md` and README guidance on using one workspace per
  project.

### Changed

- Documentation now treats session-level touched-file editing as an experimental
  fallback; workspace backup is the primary project backup path.

## [0.10.5] - 2026-11-07

### Added

- `docs/privacy.md`: repository data policy, full audit scope, findings, the
  historical build-path remediation, and ongoing checks.
- `scripts/privacy-check.mjs` and `npm run privacy:check`; CI runs the scan.
- Explicit links from README, SECURITY, CONTRIBUTING and the conformance page.

## [0.10.4] - 2026-11-07

### Security

- Removed a build-machine absolute path from the repository history: an early
  tsdown artifact embedded it in the CSS virtual module id. All refs and tags
  were rewritten; the current release asset is clean.
- Added a build-artifact regression test that rejects home-directory absolute
  paths in the bundle or source map, and documented the incident/response in
  `SECURITY.md`.

## [0.10.3] - 2026-11-07

### Fixed

- CSS Module class hashes are derived from the package-relative stylesheet path,
  so `lib/client.js` is byte-identical across checkout paths and the CI
  artifact diff is stable. This also unblocks the automated GitHub Release
  tarball workflow.

## [0.10.2] - 2026-11-07

### Added

- `.github/workflows/release.yml`: on a version tag (or manual dispatch with an
  existing tag), rebuilds the client, runs tests, packs the plugin and creates a
  GitHub Release with the `.tgz` asset attached.
- Install documentation covers the Release asset URL, the Desktop/Web
  **Add plugin** dialog, and the repository requirements for Git installs.

## [0.10.1] - 2026-11-07

### Changed / removed

- Documentation refresh for 0.10.1: README quick-start now matches the
  Sessions/Tools layout and Archive/DeepSeek-share tabs.
- `SECURITY.md` supported-version table updated to the 0.10/0.9 lines.
- Removed the obsolete 0.1.0 `INTERFACES.md`; current behavior lives in the
  README, `docs/architecture.md`, `docs/feature-matrix.md` and package JSDoc.
- `docs/architecture.md` now documents the tsdown/CSS Modules browser build.
- Roadmap, conformance and research notes refreshed; stale source line numbers
  were removed so references do not rot with every refactor.
- Contributor guide describes the actual CI steps (install, build, format,
  artifact diff, tests, pack).

## [0.10.0] - 2026-11-07

### Changed

- Redesigned the Session manager panel for readability: a page header with
  summary chips, a two-column wide layout (Sessions on the left, Tools on the
  right), a contextual selection bar, an Export card with mode cards and
  options, and an Import card with Archive / DeepSeek share tabs. Narrow screens
  stack the columns. All existing actions, dialogs, aria labels and request
  bodies are unchanged.
- Added a sanitized panel screenshot to the README.

## [0.9.4] - 2026-11-07

### Added

- `docs/plugin-conformance.md`: the external-bundle versus monorepo-native
  scope, the official `cordis-plugin-development` sources, the canonical
  third-party package structure, a checklist, and the maintenance process.
- README/CONTRIBUTING links to the conformance page.

## [0.9.3] - 2026-11-07

### Added

- Display metadata now follows the official plugin checklist more closely:
  Japanese, Spanish, French, German, Russian and Portuguese `locale/*.json`
  files in addition to English and Chinese, plus an explicit `./icon` export.

### Changed

- Contributor guide documents the official display checklist: sentence-case
  titles, localized descriptions, original/ licensed icon, runtime files in
  `files`, and packed-file verification.

## [0.9.2] - 2026-11-07

### Changed

- Source formatting follows the DSH convention: no semicolons, single quotes,
  two-space indentation, trailing commas and 120-column lines.
- Added `.editorconfig`, `.gitattributes`, a Prettier configuration and a
  `format:check` CI gate. No behavior or bundle contract changes.

## [0.9.1] - 2026-11-07

### Fixed

- The CSS Modules build no longer embeds the build machine's absolute path in
  the client bundle or source map; the style tag id is package-relative.
- Added a committed-artifact regression test for the closure-factory handoff,
  CSS injection, source map and `./client` export.

### Changed

- Test totals: 224 tests (219 pass plain, 5 guarded skips).

## [0.9.0] - 2026-11-07

Official client build pipeline. No host API or user-facing feature changes.

### Added

- Browser half moved to `src/client/index.js` and `src/client/styles.module.css`
  and built with tsdown + lightningcss into `lib/client.js` (closure-factory
  handoff plus CSS Modules style injection).
- Pinned development build tooling (`tsdown@0.22.2`, `lightningcss@1.33.0`) and
  a committed, reproducible client artifact; CI rebuilds and diff-checks it.

### Changed

- `package.json` `./client` now resolves to the built `lib/client.js`;
  published files include the bundle and source map, not the hand-written file.
- Documentation and contributor guide describe the build step.

## [0.8.2] - 2026-11-07

### Changed

- The test-only helper-module injection moved from the public row config to a
  separate third `apply` argument. Loader YAML (and the `Config` schema) can no
  longer substitute helper modules.

## [0.8.1] - 2026-11-07

Compliance and public-release polish.

### Added

- Standard-schema `Config` export: unknown keys and wrong types now fail the
  plugin at startup instead of being silently defaulted.
- Bundle icon (`icon.svg`) and localized `meta.detail` documents
  (`docs/DETAIL.md`, `docs/DETAIL.zh.md`).
- `peerDependencies` for `@deepseek-ai/dsh` (`>=0.2.1-rc.3 <0.3.0-0`).

### Changed

- Version documented as 0.8.1.

## [0.8.0] - 2026-11-07

Public-release preparation. No functional changes.

### Added

- English and Chinese README files.
- `SECURITY.md`, `CONTRIBUTING.md`, GitHub Actions CI (Node 22/24) and GitHub
  issue templates for public contributions.
- `CHANGELOG.md` and a rewritten `docs/install.md` covering public GitHub,
  private-fork, linked-checkout and future npm installation paths.
- Public-release self-assessment and feature matrix (`docs/self-assessment.md`,
  `docs/feature-matrix.md`), plus a refreshed roadmap.

### Changed

- Installation documentation now defaults to the public repository and a
  pinned release tag (`github:czr-chu/dsh-session-kit#v0.8.0`).

### Security

- Repository policy documented: no session data, credentials, tokens, real
  conversation titles, absolute user paths or unsanitized screenshots may be
  committed or attached to issues/PRs.

## [0.7.0] - 2026-11-07

### Added

- DeepSeek share-link import: `POST /session-kit/import-share` and the
  `session_kit` `import_share` action, with an optional target workspace
  (`workspaceId`) or explicit `cwd`.
- `lib/deepseek-share.js`: accepts only `chat.deepseek.com/share/<id>` links or
  bare share ids, fetches the public share API with timeout/byte caps, maps
  fragments to canonical Session v4 events, and imports through the existing
  archive importer.
- Share import panel card in the web client (link/id input, workspace selector,
  optional title).

### Security

- No arbitrary URL fetching: only DeepSeek share content is requested.

## [0.6.1] - 2026-11-07

### Changed

- The session detail panel now shows the derived related files, so the delete
  dialog can be reviewed before opening it.

## [0.6.0] - 2026-11-07

### Added

- Session detail (storage size across retained generations, format status,
  archived state) via `POST /session-kit/session-detail` and the detail panel.
- Per-session grouped, individually selectable related files for delete.
- Permanent delete (explicit opt-in, separate second confirmation, no trash
  copy) in addition to the default trash move.
- Experimental labelling and risk copy for the derived-file feature.

### Changed

- `POST /session-kit/delete` accepts `selectedFiles` (required with
  `removeFiles:true`) and `permanent`; results report moved/removed file stats.

## [0.5.0] - 2026-11-05

### Added

- Related workspace files for a session can be previewed before deletion
  (`POST /session-kit/session-files` and the `session_kit` `files` action).
- Optional delete-with-files: selected files are moved under
  `<trash>/files/<encoded-root>/...` with a `files-manifest.json`, before the
  session directories move.
- Path safety: absolute paths, `..`, drive letters and symlink entries are
  rejected; sensitive/build-cache paths are skipped; nothing is ever `rm -rf`ed.

## [0.4.0] - 2026-11-02

### Added

- Legacy session-format migration through DSH's official persistence seam
  (`persistence.open(id, 'write')` prepare/publish), available as
  `POST /session-kit/migrate` and the `session_kit` `migrate` action.
- Legacy badges in the session list plus per-id migration results and a
  remaining-legacy counter; batch cap 100, `all` requires `confirm:true`.
- Released source generations are retained; a refused migration leaves the
  original log untouched.

## [0.3.1] - 2026-11-02

### Fixed

- Archived sessions that are absent from the query corpus are merged back into
  the list and marked as archived.

### Changed

- Session listing reads the projection cache instead of opening every log, so
  the panel stays fast on large stores.

## [0.3.0] - 2026-11-01

### Added

- Archive / unarchive / delete-to-trash for one session or a batch
  (`/session-kit/{archive,unarchive,delete}` plus `session_kit` actions).
- List search across title/id/cwd/workspace and an all/active/archived status
  filter; archived rows are clearly marked.
- Delete moves session directories (including `origin: 'subagent'`
  descendants) under `$DSH_HOME/session-kit-trash/<timestamp>/` after refusing
  live sessions and validating every storage location.

## [0.2.0] - 2026-11-01

### Added

- Optional workspace-file export: whole workspace trees under
  `workspaces/<key>/`, with `.git`, dependency/build caches, credentials and
  secret-shaped files excluded and symlinks skipped.
- Optional workspace-file restore on import with zip-slip protection and
  no-overwrite semantics.
- `includeSubagents` opt-in for export; subagent transcripts are never imported.

## [0.1.0] - 2026-11-01

### Added

- Initial plugin: session manager panel, compact/full export, archive import
  (this plugin's ZIP, DSH's built-in session-log export and bare JSONL),
  `manifest.json` with sha256 checksums, attachment packing/restore, and the
  `session_kit` agent tool (list/export/import).