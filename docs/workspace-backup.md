# Workspace backup and restore

DSH 0.4 separates a **workspace** (project group, title, member ids and one
environment) from the **environment's folder list**. A workspace can have
several folders; only the first is the main folder where new sessions start.
Session Kit's workspace backup currently follows the main-folder model: one ZIP
contains every main session in one workspace plus the **main-folder tree**,
collected once. Additional environment folders are **not included** and are
reported before/after the download. This is a main-folder backup, not yet a
multi-root backup.

Use it when the main folder is the project tree. For a project spanning several
repositories, put the additional repositories on the workspace (DSH 0.4
**Edit workspace…**); this release still needs a separate copy of those trees.
If one workspace mixes unrelated projects, split them; per-session file
ownership cannot be recovered reliably from DSH's event log.

## Create a backup

In the Web/Desktop panel open **Session manager → Export → Workspace backup**,
tick one or more workspaces (or **Select all workspaces**), then click
**Back up workspace**. Each selected workspace is downloaded as its own ZIP.
Workspace backup always uses **full** session logs in the panel (the full
Export card's Compact setting does not shorten it), includes the main folder,
honours the Export card's **Include attachments** option, and does not include
subagent transcripts.

The agent tool exposes the same operation:

```text
session_kit action=export_workspace workspaceIds=["<id-1>", "<id-2>"]
```

`workspaceIds` accepts at most 20 ids; a single `workspaceId` still works. The
route is `POST /session-kit/export-workspace` with
`{ "workspaceId": "...", "mode": "full" | "compact" | "compressed", "includeAttachments": true, "includeSubagents": false }`
(the HTTP route produces one ZIP per request; the panel loops over the
selection). **The route and tool default to `full` for `export_workspace`**,
independent of the general export-mode setting; an explicit `mode` still
applies. The panel always sends `full`.

The archive layout extends the normal session archive:

```text
manifest.json                     sessions + workspace files + checksums
README.md                         restore instructions
sessions/<id>/session.v4.jsonl    one folder per main session in the workspace
sessions/<id>/session.compact.v4.jsonl
sessions/<id>/session.compressed.v4.jsonl
sessions/<id>/meta.json
workspaces/<key>/...              the main-folder tree, once
```

`manifest.backup` records
`{ kind: 'workspace', workspaceId, title, path, environmentId?, resources? }`.
`path` is the default environment's main directory; only that root is packed.
`resources` is recorded when the environment has more than one directory, but
the file collection still includes only the main folder. Sensitive files,
VCS/dependency/build caches and symlinks follow the normal workspace exclusion
rules. A session whose cwd lies outside the main folder is reported as a warning
and its outside tree is not added. A backup result also warns for extra
environment folders and other per-workspace issues.

## Restore a backup

In the panel open **Import → Archive**, choose the workspace ZIP, select the
**Target workspace** (or leave it at the default target shown in the UI), and
enable **Restore workspace files**. The plugin:

1. validates the archive and restores its `workspaces/` tree into the target
   workspace's main folder without overwriting existing files;
2. creates every imported session as a **new** session in that main folder,
   retargeting its `environment/change` to the target workspace's environment;
3. attaches the new sessions to the selected target workspace;
4. verifies each written session by reading it back.

A workspace backup can also be imported with the CLI/route by supplying
`workspaceId` and `cwd`:

```text
POST /session-kit/import?workspaceId=<target-workspace-id>&cwd=<target-path>&restoreWorkspaceFiles=1
```

The target workspace must already exist (create it in DSH first). An explicit
`workspaceId` that does not exist is refused (`workspace-not-found`) instead of
falling back to cwd. Existing files are skipped with a warning; existing
sessions are never overwritten. Archived/pinned state is restored best-effort
from the manifest/meta: the new session id is archived and/or pinned when those
flags were set in the backup.

Extra source environment folders are not restored by this path. Workspace
membership/order/environment ids are not recreated from a session backup; use a
Session Kit workspace reconstruction record for a grouped workspace, or a full
DSH storage snapshot when exact environment ids must survive.

## Backup vs. workspace archive/reconstruction

A backup copies data into a ZIP and can leave the machine. The **Archive
sessions & remove workspace** action (Session Kit's composite, not a DSH core
workspace archive) keeps files in place, archives the member sessions with
`archiveAllSessions`, writes a reconstruction record with the environment
resource list, then removes the workspace registration and its environment
record. Recreating a workspace gets a new environment id; old sessions keep
their recorded old environment and do not gain restored extra folders. See
[decisions/0007-workspace-archive.md](decisions/0007-workspace-archive.md) and
[decisions/0015-dsh-0.4-move-and-backup-honesty.md](decisions/0015-dsh-0.4-move-and-backup-honesty.md).

## Limits

- Workspace backup is **main-folder only** in this release. Multi-root backup
  (every directory resource with a restore mapping) is not implemented; the
  manifest records the resource list so the limitation is visible and a future
  format can build on it.
- A workspace with no main sessions cannot be exported as a session archive;
  back up the directory with normal filesystem tooling instead.
- The backup contains user files; review it before sharing. Secrets that match
  the normal exclusion patterns are skipped, but this is not a security audit.
- Workspace files are collected in memory; very large trees are bounded by
  `maxExportBytes` / `workspaceMaxBytes`.
- Per-session related-file deletion remains experimental and is not the backup
  mechanism.
