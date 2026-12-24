# Architecture

dsh-session-kit is a DeepSeek Harness plugin bundle (host half + browser half)
that manages, exports and re-imports conversations.

## Host half

`index.js` registers /session-kit routes on the composed WebServer plus a
`session_kit` agent tool. On DSH 0.3 the route declares `auth: 'required'` and
receives the admitted Peer from WebServer; on older DSH it keeps the Connection
`requestRejection` fence. The plugin does not re-admit or own storage.

| Surface | Routes |
| --- | --- |
| Read | `GET /session-kit/info`, `GET /session-kit/list`, `POST /session-kit/session-detail`, `POST /session-kit/session-files`, `GET /session-kit/attachment-report` |
| Archive | `POST /session-kit/export`, `POST /session-kit/export-workspace`, `POST /session-kit/import`, `POST /session-kit/import-share` |
| Manage | `POST /session-kit/archive`, `POST /session-kit/unarchive`, `POST /session-kit/delete`, `POST /session-kit/migrate`, `POST /session-kit/move`, `POST /session-kit/compress` |
| Workspace archive | `GET /session-kit/workspace-archives`, `POST /session-kit/workspace-archive`, `POST /session-kit/workspace-restore` |
| Trash | `GET /session-kit/trash`, `POST /session-kit/trash-restore`, `POST /session-kit/trash-purge` |

The tool exposes the same operations as actions: `list`, `export`,
`export_workspace`, `import`, `archive`, `unarchive`, `delete`, `migrate`,
`files`, `detail`, `import_share`, `trash_list`, `trash_restore`, `trash_purge`,
`move`, `compress`, `workspace_archive_list`, `workspace_archive`, `workspace_restore`,
`attachment_report`. Routes and actions share one scope parser
(`parseSessionIdList`), so `sessionIds` is trimmed and de-duplicated everywhere
and `'all'` is accepted only where the action documents it. `move` and
`compress` both require `confirm: true`; they create a new id and trash the
source, never rewrite a committed generation. `detail` mirrors
`POST /session-kit/session-detail` for agents (same 100-id cap, same per-id
error tolerance, no writes).

A fenced rejection answers a JSON envelope
(`{ ok: false, code: 'forbidden' | 'unauthorized' }`) with the rejection status,
so a client can branch on `code`; every other failure uses the same
`{ ok, code, message }` shape. A batch that fails for every id reports the first
failure's status (404 not-found / 409 active / 503 unavailable / 500).

`index.js` resolves its helper modules through a test-only third `apply`
argument (never Loader config): `sessions`, `manage`, `migrate`, `files`,
`share`, `workspaceBackup`, `export`, `import`, `trash`, `move`,
`workspaceArchive`, `attachmentReport`. A missing member means
"unavailable" for the routes that need it. Modules resolved *inside* another lib
module stay outside that seam: `lib/workspace-backup.js` imports
`lib/export.js`, and `lib/deepseek-share.js` imports `lib/import.js`, directly.

```text
index.js                 routes + agent tool + config
lib/sessions.js          DSH service seam: list/read/title/mint/attach/write
lib/workspace-model.js    DSH 0.3/0.4 workspace directory/environment compatibility
lib/compact.js           conversation-only ("compact") log synthesis
lib/workspace-files.js   touched-file derivation + safe workspace tree walk
lib/export.js            multi-session ZIP: manifest, session folders, attachments, workspaces
lib/workspace-backup.js  one workspace: all sessions + main-directory file tree, manifest.backup
lib/import.js            archive preflight, new-session creation, workspace restore
lib/activity.js          live-vs-running activity via the workspace/session-activity waterfall
lib/manage.js            archive/unarchive, delete-to-trash with lineage and registry cleanup
lib/move.js              copy-then-trash relocation, or official detach/attach membership regroup
lib/compress.js          compact/compressed replacement copy, verify, then trash the source
lib/trash.js             trash operation manifest inventory, restore and permanent purge
lib/format.js            canonical session JSONL + attachment ref helpers
lib/zip.js               dependency-free ZIP reader/writer
lib/attachments.js       attachment packing/restore
lib/workspace-archive.js  workspace archive manifest, archive-then-deregister, restore
lib/attachment-report.js read-only missing/unverifiable attachment reference scan
```

Every DSH capability is read through `ctx.get(...)` (sessionQuery,
sessionPersistence, sessions, attachments, workspaceRegistry, agentPresets,
workingDirectory), so the bundle has no @deepseek-ai runtime imports.

## Browser half

`src/client/index.js` is bundled by tsdown into `lib/client.js`, the
`window.__ModuleLoader__.load({ id, factory })` artifact the DSH client module
system loads. Static styling lives in `src/client/styles.module.css` and is
compiled by Lightning CSS into the same factory; runtime button tones and
dynamic state stay as minimal inline styles. The panel registers through
`ctx.slots.inject` / `ctx.slots.register`, localizes through `ctx.locale`,
and talks to the Host only through the fenced `/session-kit/*` routes.
`npm run build:client` regenerates the committed artifact; CI rebuilds it and
fails when the artifact differs.

The panel loads the whole catalog once, groups sessions by workspace, and keeps
selection in a `Set`. Rendering is progressive: each group initially shows
`GROUP_PAGE_SIZE = 25` rows and a "show more" button grows every group window by
25; filtering/sorting changes reset it. A sort selector
(recent/created/title/path) orders sessions inside each group. Group checkboxes
select all filtered sessions, including rows the window has not rendered yet,
and the selection bar reports how many selected ids sit outside the current
filter. Dialogs trap Tab/Shift+Tab, close on Escape and use
`role="dialog"`/`aria-modal`. See
[decisions/0005](decisions/0005-panel-usability.md).

The right column groups its cards into five tabs (Export, Workspaces, Import,
Trash, Checks) instead of stacking all six cards. The session selection bar
only archives sessions; the Session Kit reconstruction card (archive sessions
and remove workspace) lives in the Workspaces tab and says so. Rows and batch
actions read `running`, `live` and `legacy` from the catalog; only `running`
disables archive/delete/move/compress. Legacy logs block compression only:
DSH 0.4 membership-only move does not read or rewrite the log. `live` means
the Session is resident in the Host process (DSH keeps opened Sessions until the
app exits), not that work is running, so it is display-only. The backend's
`workspace/session-activity` waterfall remains the final authority. See
[decisions/0008](decisions/0008-tools-tabs-and-danger-guards.md) and
[decisions/0011](decisions/0011-live-is-not-active.md).

## Workspace backup

DSH's file-owning unit is the workspace, not the session. The Workspace backup
card and `session_kit action=export_workspace` resolve workspace ids through
`ctx.workspaceRegistry`, take every session the registry lists for each
(filtering missing ids), and call `buildArchive` with
`includeWorkspaceFiles: true` and
`backup: { kind: 'workspace', workspaceId, title, path, environmentId?, resources? }`.
The path is the default environment's main directory
(`workspaceRegistry.environments.mainDirectory(workspace.defaultEnvironmentId)`).
The collector is pinned to that root, so each archive contains one
`workspaces/<key>/` tree, not one tree per session. DSH 0.4 environments may
have additional directories; the backup warns that those directories are not
included while workspace archive records and restores the full resource list.
The panel, route and `export_workspace` tool default to **full** session logs
for a workspace backup; an explicit `mode` still applies. The panel labels and
warns `+N folders not included` before/after the download.

One request produces one ZIP. The panel supports a multi-select of workspaces and
calls the route once per selected workspace, downloading each ZIP separately; the
tool accepts `workspaceIds` (max 20) and writes one file per workspace. A failed
workspace does not abort the rest; results are reported per workspace. The
route `POST /session-kit/export-workspace` itself stays single-workspace and
streams the ZIP with `x-session-kit-workspace*` headers. See
[decisions/0004](decisions/0004-multi-workspace-backup.md).

Restore uses the normal import path with a selected target workspace: when no
explicit cwd is supplied, the target workspace's main directory is used; the
ZIP's workspace tree is unpacked there, sessions are created there, and
`attachToWorkspace` joins them to that workspace. Imported logs have every
`environment/change` retargeted to the target workspace's default environment
(or left unchanged with a warning only when no target workspace can be
resolved), so the new sessions do not inherit another install's environment id.
A target workspace must exist first; existing files are skipped, and
archived/pinned state is not restored.

## Export model

One ZIP = one manifest plus per-session folders:

```text
manifest.json                      v1 manifest with sha256 checksums
README.md                          restore instructions
sessions/<id>/session.v4.jsonl     full mode
sessions/<id>/session.compact.v4.jsonl  compact mode
sessions/<id>/meta.json
attachments/media/<id>.<ext>
attachments/files/<2>/<digest>/<name>
workspaces/<encoded-workspace>/... main-folder tree of the followed environment (optional)
```

Compact mode keeps the visible conversation only: user messages, image/file
blocks and the final assistant answer of each turn, plus session-level config,
model request context and one title event. Tool calls, tool results, reasoning,
stream chunks, jobs, subagent events and workspace events are dropped. Event
`seq` values are renumbered and the title's `messageSeqs` are remapped so the
result is a valid v4 log that DSH can replay and continue.

`compressed` sits between `full` and `compact` (`lib/compressed.js`): every
event keeps its type, order and `seq` (so the log is still valid v4), while
`stream`/`chunks`/`deltas` arrays become `[]` and strings over 8 KiB are cut
with a visible marker; an event still over 16 KiB has its string budget halved
and is pruned again. The header is cloned verbatim. The log is stored as
`sessions/<id>/session.compressed.v4.jsonl`; import treats it as a normal log.
See [decisions/0001](decisions/0001-compressed-export-mode.md).

The written header keeps the canonical fields in a fixed order and passes
through any other header field verbatim (`headerLineOf` in `lib/format.js`), so
an export does not drop metadata a newer DSH adds. Import does not propagate
those extra fields: it rebuilds a minimal header for the new session. The
manifest and each `sessions/<id>/meta.json` also carry the registry's
`archived`/`pinned` flags when set, so a round trip can restore them.

## Listing model

`/session-kit/list` never opens a cold session log on the normal path. DSH 0.3
titles and list metadata come from the zero-I/O
`sessionProjections.getProjectionsFromCache(header, ['title',
'sessionListMetadata'])`; the older `sessionProjectionCache.cachedSnapshot` and
`cachedPredecessorTitle` hints remain a 0.2.x fallback. Live sessions use the
title service's in-memory fold and `sessionQuery.getListMetadata(live)` for
their last-prompt time. Missing titles are filled with the official batch
`sessionQuery.readTitleSnapshots(ids)` when available. Archived ids from the
registry are merged into the listing even when the session-query corpus does
not return them, so an archived conversation is always visible and marked. The
list endpoint is O(one persistence scan + rows), not O(rows × log).

Read-only scans avoid a second full-log copy: DSH 0.3's `readSession` returns
detached clones, so export and attachment inspection pass `{clone:false}` to
the plugin helper. Export derives the format generation from the listing index
it already has and performs only one corpus scan. The attachment report reads
cold logs with a bounded four-way pool while preserving selected order.

## Management model

Archive state is the registry-global set (`workspaceRegistry.archiveSession` /
`unarchiveSession`); the panel lists archived sessions with an `archived` flag
instead of hiding them. Recoverable delete never erases bytes: the session
directory and its subagent descendants are moved to
`<DSH_HOME>/session-kit-trash/<timestamp>/` after strict location validation
(jsonl backend, directory name equals the encoded session id, canonical project
directory, real non-symlink directory). User-visible fork/seeded children are
not part of the lineage closure and survive. Workspace membership, pins and the
archive flag are cleaned afterwards; cleanup failures are logged, not reported
as a failed delete. DSH 0.4's official `SessionPersistence.reserveDeletion` /
`delete()` is used for the permanent mode (after `capabilities().delete`), with
the reservations acquired before any selected file is erased; the recoverable
trash branch keeps the rename-based move because the official deletion API is
permanent and would reject a still-live idle Session.

Every delete also writes `operation.json` in the operation directory **before**
the first move: kind/version, `createdAt`, root session, one entry per moved
session (`originalDir`, `cwd`, `createdAt`, `formatVersion`), the derived
`sessionsRoot`, and the pre-delete `archived` / `pinned` snapshots. A failed move
rolls the whole batch back and removes the manifest, so a manifest always
describes a complete operation. `lib/trash.js` reads that manifest for the
Trash card and the `trash_list` action (`{trashDir}` only, up to 500
operations); a legacy directory without a manifest is listed but marked
`restorable: false` with a warning.

`trash_restore` validates the operation id as a plain directory name inside the
trash root, checks the manifest kind/version, and only moves a session back when
its recorded `originalDir` still lies inside the recorded `sessionsRoot`
(anti-tamper) and no live target exists; an existing target is skipped, never
overwritten. A restored directory is re-attached only by its recorded
workspace id or a unique main-directory match (`findByMainDirectory`); an
ambiguous or unresolved path skips reattachment with a warning. Archived/pinned
state is then replayed best-effort. Partial restores rewrite the manifest; a fully restored
operation with no `files/` subtree is removed. `trash_purge` requires
`confirm: true`, accepts explicit ids or `all` (optionally `olderThanDays`) and
`rm -rf`s only validated operation directories, returning removed ids and freed
bytes. Attachments are not touched by purge (the attachment store has no delete
API), and subagent transcripts are never imported.

## Workspace move model

DSH 0.4 no longer derives workspace membership from the Session header's `cwd`;
`Workspace.attachSession` accepts any existing unowned Session, and moving between
workspaces is officially the two-write pair `detachSession` → `attachSession`.
The plugin's **default move for an existing workspace target is this
membership-only change**: resolve the current workspace, detach then attach the
existing Session, and roll back by reattaching the source if the destination
refuses. It preserves the Session id, log, start folder, working directory and
recorded environment; it copies no log and writes no trash entry. A failure
between the two writes can leave the Session ungrouped until retried. Legacy
logs are allowed because no log is read or rewritten.

A **copy** is still available explicitly with `mode: "copy"` (or the legacy
`regroup: false`), or automatically for a `newWorkspacePath` target. It keeps
the old copy-then-trash relocation: preflight the source (running work, subagent
transcripts and older-format logs are skipped), copy it as a new Session with
`cwd` = target workspace's main directory, rewrite delivery markers and every
`environment/change` to the target workspace's default environment, read the
copy back, attach it to the destination, replay archived/pinned state
best-effort, and only then trash the source. The copy is needed when the
conversation must start work in the target directory because DSH never changes
a Session's header cwd or its recorded environment. A new workspace target is
copy-only: regrouping there would keep the old environment and leave the new
workspace's environment unused.

`mode` is destination-aware when omitted: existing `workspaceId` → `regroup`,
new `workspacePath` → `copy`. The legacy boolean `regroup` is accepted as an
alias; conflicting values are refused. See
[decisions/0003](decisions/0003-workspace-move.md),
[decisions/0014](decisions/0014-dsh-0.4-workspaces-and-official-apis.md) and
[decisions/0015](decisions/0015-dsh-0.4-move-and-backup-honesty.md).

## Workspace archive model

DSH 0.4 provides `workspaceRegistry.archiveAllSessions(workspaceId)` (one
durable write, all-or-none active refusal) and `registry.delete(id)` (removes
the registration and its environment, keeping every folder and session log).
DSH has no native workspace-level archive; Session Kit's
**Archive sessions & remove workspace** is an explicit composite on those calls
(`lib/workspace-archive.js`): write an atomic manifest under
`<DSH_HOME>/session-kit-workspace-archive/<archiveId>/record.json` recording the
workspace title, main directory, environment resources, order and each
session's prior archived/pinned state, call `archiveAllSessions` when available
(the older per-session loop is the 0.2/0.3 fallback), then delete the
registration (which also deletes its environment record). An active session or a
failed archive/delete rolls the new archive flags back and removes the manifest.
A record is written before the first mutation, so a crash can leave an
archivable record but never an unrecorded disappearance. Before any change the
archive scans non-member sessions' last `environment/change` and refuses with
`environment-in-use` when an outside session still follows the environment
being deleted. A missing main directory does not block archiving (nothing is
moved); restore still requires it.

`POST /session-kit/workspace-restore` (tool `workspace_restore`) validates the
record and directory, reuses a workspace only by exact recorded id with the
same main directory, or by a **unique** main-directory match, otherwise creates
one. Multiple matches without an exact id are refused with
`workspace-ambiguous` before any title/resource/session mutation. It replays
the recorded environment resources, attaches sessions in reverse archived order
so the final DSH order matches the record, unarchives **only** the sessions this
archive archived (pre-existing archive flags are preserved), and restores
pinning. Missing environment folders or a failed `setResources` call keep the
record partial (`pendingResourcePaths`) and the record is not deleted; attach
failures similarly set `pendingSessionIds`. Restoring usually yields a new
workspace id and always a new environment id (the old registration/environment
were deleted); session ids, logs and workspace files are untouched. DSH never
rewrites a session's recorded `environment/change`, so old sessions keep
pointing at the old environment and do not gain restored extra folders; new
sessions use the restored environment. Removing the workspace currently in use
makes DSH leave it, so the reconstruction record is reached by reopening Session
manager from the sidebar. See
[decisions/0007](decisions/0007-workspace-archive.md) and
[decisions/0014](decisions/0014-dsh-0.4-workspaces-and-official-apis.md).

## Format migration model

DSH keeps released generations immutable and migrates lazily: reading an old
session transforms it in memory, and the current generation is published only by
`SessionPersistence.open(id, 'write')` (the same path a normal continued
conversation takes). This plugin's migrate action calls only that seam, closes
the handle immediately, and verifies the result with a second `stat`; it never
decompresses or re-encodes a log itself. The old generation stays on disk, and a
refusal from the official migration leaves the source unchanged and is reported
per session. `/session-kit/list` exposes `formatStatus` / `legacy` so the panel
can badge and batch-migrate old rows.

## Session detail and permanent delete

Clicking a row loads `POST /session-kit/session-detail` (storage size from the
backend-resolved session directory, all retained generations, locks excluded)
and `POST /session-kit/session-files` (the derived related-file preview), so the
row can show both the size and its best-effort file list without opening logs The delete dialog groups
derived files by session, preselects strong evidence only, and sends an explicit
`selectedFiles` list. A separate permanent-erase mode deletes the validated
session directories and selected files after a distinct red confirmation; it has
no rollback, never uses the trash, and reports which items were removed if a
failure occurs.

## Related-file deletion

`lib/session-files.js` derives a best-effort set of workspace files from the
selected session and its subagent descendants (presented deliverables, tool
result metadata, tool arguments, working-directory hints). The plan keeps only
existing regular files under the owning workspace root, rejects symlinks and
paths outside it, and excludes the Harness home, session storage and trash.
Delete moves those files first into the operation's
`<trash>/files/<encoded-root>/<relative>` tree with a `files-manifest.json`,
then moves the session directories; any failure rolls back the moved files and
aborts before the sessions move. This is an approximation, never a complete
touched-file index, and the UI requires a second confirmation.

## DeepSeek share import

`lib/deepseek-share.js` accepts only a `chat.deepseek.com/share/<id>` link or a
bare share id, fetches the public content API with a timeout and a byte cap,
normalizes fragments (REQUEST/RESPONSE/THINK/TOOL_* citations), builds a v4
session log with turn/step pairs and the share importer's event skeleton, then
hands the canonical JSONL to the existing import path. The chosen
`workspaceId` (or cwd) becomes the new session's cwd and attach target, so the
conversation lands in the requested workspace.

## Import model

Import always creates new sessions (never mutates or deletes existing ones).
The header is rewritten (new id, no parent/origin, cwd = chosen directory),
delivery markers and inherited end-seed markers are rewritten for the new owner,
attachments are restored into the content-addressed store, and each session is
read back through `sessionQuery.readSession` as a post-write verification.
Subagent-origin transcripts are skipped. Before writing, a duplicate preflight
compares each source id with `persistence.list()`: duplicates are still imported
as new-id copies with a warning, unless `skipDuplicates` filters them (all
filtered → `no-session`). After verification, `archived`/`pinned` carried by the
manifest or `meta.json` are re-applied to the new id through the workspace
registry; a registry failure is a per-session warning, never a rollback. With
`restoreWorkspaceFiles`, the archived workspace trees are extracted under the
selected directory after path-traversal/absolute-path/symlink rejection;
existing files are skipped.

`POST /session-kit/import?progress=ndjson` writes the same operation as
newline-delimited JSON: one `{event:"session", index, total, sessionId, mode,
verified, warnings}` line per committed session, then `{event:"done", ok:true,
...result}` or `{event:"error", ok:false, code, message}`. Headers are flushed
before the archive is committed, so late failures end with an `error` line. The
default response remains a single JSON object.

## Attachment reference report

`lib/attachment-report.js` is a read-only diagnostic. It scans up to 300
sessions (newest first), collects each log's image/file attachment references
and checks the provider's host path with `stat()`. Each reference is classified
`ok`, `missing` (path absent/not a file) or `unverifiable` (no attachment
service, no host-path method, or empty path); bytes are never read. It returns
`{scannedSessions, sessionTotal, limit, truncated, totalReferences, missing,
unverifiable, warnings}` through `GET /session-kit/attachment-report` and the
`attachment_report` tool action (limit ≤ 300, positive integer). It deletes,
rewrites and repacks nothing, and it is not an orphan enumeration: the
attachment store has no list/delete API in the supported surface, so only
references that no longer resolve can be reported safely.