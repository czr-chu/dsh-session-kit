# Session manager for DeepSeek Harness

dsh-session-kit adds a **Session manager** panel and a `session_kit` agent tool
to DeepSeek Harness. It is built for moving conversations between machines,
keeping usable local backups, and managing sessions without editing DSH's
on-disk format by hand.

## What you can do

- Use **Workspace backup** to pack one or several workspaces' sessions and each
  workspace's **main-folder** tree (one ZIP per workspace, full session logs;
  DSH 0.4 extra environment folders, sensitive files and build/dependency
  directories are reported as not included), and restore each through
  **Import → Archive → Target workspace**.
- Use **Archive sessions & remove workspace** (a Session Kit composite; DSH 0.4
  itself has per-session archive and Delete workspace but no native workspace
  archive) to archive every session with `archiveAllSessions`, write a
  reconstruction record with environment resources, then remove the workspace
  registration. Removing a workspace also deletes its environment record.
  Directories, logs and files stay in place. Reconstruction creates a new
  environment id; old sessions keep their recorded old environment and do not
  gain restored extra folders. The tools column is split into five tabs, and
  running sessions disable archive, delete and move.
- Browse sessions grouped by workspace; search titles, ids, session start
  folders and all workspace folders (plus official content search); sort by
  recent / created / title / start folder; filter active or archived; long
  groups expand 25 rows at a time and the selection bar reports ids hidden by
  the filter. Open a row for storage size, format status, archived state and the
  derived related-file list.
- Export selected sessions as one ZIP. **Compact** keeps the visible
  conversation and the final answer of each turn, and preserves the source
  system message as the protected head; **compressed** keeps every event but
  truncates oversized output; **full** keeps the complete event log and
  attachments. Add optional files from the **main folder** of each session's
  followed environment (extra folders are reported as not included); sensitive
  and build paths are excluded.
- Import an archive as **new** sessions and optionally restore its workspace
  files into the target workspace's main folder. An explicit unknown
  `workspaceId` is refused; ambiguous cwd inference never joins a workspace.
  Existing sessions are never overwritten. Archived/pinned flags travel with
  the archive and are re-applied best-effort; a duplicate preflight warns (or
  skips with **Skip duplicates**) and the API can stream NDJSON progress.
- Check attachment references read-only: the Attachment check card /
  `attachment_report` reports references whose host file is missing or cannot be
  verified, without deleting anything.
- Archive/unarchive, delete to `$DSH_HOME/session-kit-trash`, restore or
  permanently purge a trash operation from the Trash card, or explicitly erase
  permanently after a separate confirmation.
- Move selected sessions to another workspace. An existing workspace target
  defaults to the official **membership-only** `detachSession` / `attachSession`
  change: same id, log, start folder and followed folders, no trash copy, and
  legacy logs are allowed. **Copy to workspace** is an explicit second mode: a
  new id starts in the target workspace's main folder and follows its
  environment, then the source is trashed. A new workspace target is copy-only;
  a path must exist and must not already be a workspace main folder.
- Compress selected sessions to a new-id `compact` copy (main conversation only)
  or `compressed` copy (all events/tool structure, stream deltas cleared,
  oversized strings truncated), then move the source to the trash. Compact keeps
  the last `environment/change` so the copy follows the same environment; the
  source remains recoverable until its trash operation is purged. Copy and
  compression use a two-stage dialog with an explicit acknowledgement.
- Upgrade legacy logs through DSH's official migration chain; old generations
  are retained and refusals are reported.
- Import a public `chat.deepseek.com/share/<id>` conversation into a chosen
  workspace as a new session.

## Safety notes

- Related-file handling is experimental and best-effort: shell redirections,
  script outputs, and files only mentioned in text are not discoverable, and a
  shared file may be affected. The UI requires an explicit file selection and a
  second confirmation.
- Permanent delete has no trash copy and no rollback.
- **Copy** and compression create new ids and trash the sources; old-id links
  stop working until the trash is restored. A new workspace path must be an
  existing directory that is not already a workspace main folder; it is never
  created or reused implicitly. Membership-only moves keep the id and are a
  non-atomic two-write operation.
- Deleting a workspace removes its workspace/environment record without touching
  directories or logs. A workspace reconstruction gets a new environment id;
  existing sessions do not follow it. Several workspaces can share a main
  directory, so reconstruction refuses ambiguity instead of choosing one.
- Exports contain conversation content and may contain workspace files; review
  an archive before sharing it. Never commit session data or credentials.
- Workspace backup/export currently packs only the main folder (with VCS,
  dependency/build cache, symlink and credential-shaped exclusions); it is not a
  substitute for a security review and is not yet a multi-root backup.

## Install

```sh
dsh plugin --profile web add github:czr-chu/dsh-session-kit#v0.17.0
```

Restart `dsh web` after installing or upgrading. The plugin has no
`@deepseek-ai/*` runtime dependency; it reads DSH capabilities through the
composed service registry.
