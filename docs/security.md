# Security model

## What leaves the machine

Only what the user selects for export reaches the archive:

- session logs (canonical JSONL) for the selected main conversations,
- attachment bytes referenced by those logs (images/files uploaded into the conversation),
- optionally, the main-folder tree(s) of the environments those conversations follow (extra environment folders are not included).

`$DSH_HOME` credentials (`.credentials.yaml`), provider upload indexes, caches,
telemetry ids and any other machine state are never read.

## Workspace file exclusions

The workspace walker never reads these into an archive:

- directories: `.git`, `node_modules`, `.venv`, `venv`, `dist`, `build`,
  `.next`, `target`, `__pycache__`, `.cache`, `.pnpm-store`, `.yarn`,
  `.idea`, `.vscode`, `.ssh`, `.aws`, `.gnupg`,
- files matching: `.env`, `.env.*`, `*.pem`, `*.key`, `*.p12`, `*.keystore`,
  `id_rsa*`, `id_ed25519*`, `.npmrc`, `.netrc`, `.git-credentials`,
  `credentials*`, `secrets*`, `.DS_Store`.

Symlinks are not followed. Oversized files and files above the configured caps
are skipped with warnings, and every skip is reported in the export result and
manifest. Hosts and users should still review an archive before sharing it:
conversation text itself is user content and is exported verbatim.

## Import safety

Archives are untrusted input. The importer validates the manifest and its
sha256 checksums, rejects entries with `..`, absolute paths, drive letters or
symlinks when restoring workspace files, and refuses same-version mismatches,
duplicate ids and archives over the configured limits. It never overwrites an
existing session; workspace file conflicts are skipped with a warning.

## Repository policy

This repository contains source, tests and design notes only. It must never
contain `$DSH_HOME` data, credentials, API keys, exported archives, cookies, or
absolute user paths from a real machine beyond generic documentation. Test
fixtures are synthetic.
## Archive metadata

The manifest records the source workspace absolute paths so a user can map an
archive back to the machine it came from, plus workspace-relative touched and
presented file paths. It never records credential values, and generated
archives are excluded from this repository (`.gitignore`).
## Session deletion

Delete is a move, not an erase: the session directory (plus `origin: 'subagent'`
descendants) is moved under `$DSH_HOME/session-kit-trash/<timestamp>/` and the
workspace registry is cleaned. Before moving, the plugin refuses running sessions
(a resident-but-idle session is allowed; permanent erase may return `active` while
DSH still holds its writer handle) and verifies that every backend location is a real session directory
named after the encoded session id under a canonical project directory, without
following symlinks. A move failure rolls back already-moved directories. Users
who want permanent erasure delete the trash folder themselves.
## Session replacement (move and compression)

A **membership-only move** changes only the workspace account: the plugin uses
the official `detachSession` → `attachSession` pair, never reads or rewrites the
log, and allows legacy logs; it only refuses running sessions. The two writes
are not atomic; rollback reattaches the source if the destination refuses, and a
failure can leave the session ungrouped.

A **copy** move or compression is a copy-then-trash replacement, never an
in-place rewrite of a committed session id. The plugin preflights running,
subagent and legacy sources before writing, creates a new session, reads it
back through the session query, attaches it to the workspace, and only then
moves the source into `session-kit-trash`. A failed copy leaves the source
untouched; a failed trash move keeps both and reports `sourceTrashed: false`.
Compression and the explicit Copy mode use two dialogs (configure, then a red
confirmation with an explicit "I understand" checkbox); the Host independently
requires `confirm: true`. A membership-only move uses a neutral confirmation
without the copy acknowledgement.

A new workspace path is absolute, must already exist as a directory, and is
canonicalized with `realpath`. A path that is already the main folder of a
workspace is refused with `workspace-exists` instead of being silently reused.
A new workspace target is copy-only (regrouping there would keep the old
environment). If every session is skipped, the empty registration created by
that request is removed; the directory and its files are never touched.

## Workspace archive records

The **Archive sessions & remove workspace** action is a Session Kit composite
(DSH 0.4 has no native workspace archive). It writes
`<DSH_HOME>/session-kit-workspace-archive/<archiveId>/record.json` before its
first mutation. The record contains the workspace title and absolute path,
environment id and resource list, member session ids, order, and each session's
prior archived/pinned state. It contains no conversation content and no
credentials. The operation archives sessions and removes the workspace
registration and its environment record; it does not copy or delete
directories, files or session logs. Removing the record without restoring loses
the mapping needed to recreate the workspace grouping and its environment
folders; it does not delete sessions or files. A restore with missing
environment folders or failed attaches keeps the record partial; reconstruction
creates a new environment id and old sessions keep their recorded old
environment. Shared-main-directory ambiguity is refused (`workspace-ambiguous`)
instead of modifying an unrelated workspace. Before archiving, sessions outside
the workspace that still follow the environment being deleted make the action
refuse with `environment-in-use`.

## Format migration

Migration is delegated to DSH's official persistence seam. The plugin never
decodes, re-encodes, or rewrites a session artifact; it opens the session for
write only to trigger the official prepare/publish path, closes it, and verifies
the published generation with `stat`. Released generations are retained. When
the official migration refuses an old log (unresolved tool calls, unsupported
historical subagent descriptor, corruption), the source stays byte-identical and
the failure is reported to the user rather than forced.
## Related-file deletion

The optional delete-with-files flow moves only derived workspace files that
currently exist as regular files under the followed environment's directories
(or, for a session with no recorded environment, its workspace/header roots). Symlinks,
paths outside the root, the Harness home, session storage and the trash are
never moved. Files go to `<trash>/files/...` with a manifest; nothing is
erased, and a failed file move rolls back before session directories move. The
derivation cannot see shell redirections, PTC/script outputs, or text-only
mentions, and a file shared with other sessions is moved too; the UI states
these risks and requires an explicit second confirmation.
## Permanent delete

Permanent erase is opt-in, default off, and requires a separate second
confirmation. It validates every session directory and selected file with the
same path rules as the trash path (regular files only, inside the owning
workspace root, no symlinks, never under the Harness home/session storage/trash),
then unlinks the selected files and removes the verified session directories.
There is no trash copy and no rollback; failures report what was already erased.
## DeepSeek share import

Only `chat.deepseek.com/share/<id>` links or bare share ids are accepted; the
host never fetches an arbitrary URL. The request has a timeout and a 32 MiB
response cap, rejects non-JSON and non-zero API codes, and the fetched content
is treated as user content (public share). Importing creates a new session and
never modifies an existing one.
