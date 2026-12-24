# Decision records

Short, durable notes for changes where a future reader would otherwise have to
guess *why* the code behaves the way it does: lineage handling, streaming
archive production, trash restore rules, export file scope, and anything that
changes the archive format or a safety policy.

Rules:

- One file per decision: `NNNN-<short-slug>.md`, four digits, monotonically
  increasing (`0001-`, `0002-`, …). Never renumber.
- Write it in the same commit as the change.
- Keep it to one screen: context, decision, alternatives rejected,
  consequences, verification, rollback.
- If a later change supersedes it, add a new record and mark the old one
  `Status: superseded by NNNN` instead of editing history.

Template: [change-documentation.md §3](../change-documentation.md#3-decision-record-template).

| ID | Title | Status | Affects |
| --- | --- | --- | --- |
| 0001 | [压缩（compressed）导出模式](0001-compressed-export-mode.md) | 已采纳 | `lib/compressed.js`, `lib/export.js`, `lib/import.js`, `index.js`, `src/client/index.js` |
| 0002 | [回收站操作清单、恢复与永久清理](0002-trash-operations.md) | 已采纳 | `lib/manage.js`, `lib/trash.js`, `index.js`, `src/client/index.js` |
| 0003 | [把会话迁移到另一个工作区（copy-then-trash）](0003-workspace-move.md) | 已采纳 | `lib/move.js`, `index.js`, `src/client/index.js` |
| 0004 | [多工作区备份：每个工作区各自一个 ZIP](0004-multi-workspace-backup.md) | 已采纳 | `index.js`, `src/client/index.js` |
| 0005 | [面板可用性：渐进分页、排序与可访问性](0005-panel-usability.md) | 已采纳 | `src/client/index.js`, `src/client/styles.module.css` |
| 0006 | [导入连续性、重复预检、NDJSON 进度与附件引用报告](0006-import-continuity-and-attachment-report.md) | 已采纳 | `lib/export.js`, `lib/import.js`, `lib/attachment-report.js`, `index.js`, `src/client/index.js` |
| 0007 | [整个工作区归档与恢复](0007-workspace-archive.md) | 已采纳 | `lib/workspace-archive.js`, `index.js`, `src/client/index.js`, `src/client/styles.module.css` |
| 0008 | [工具面板分页与危险操作保护](0008-tools-tabs-and-danger-guards.md) | 已采纳 | `src/client/index.js`, `src/client/styles.module.css`, `test/client-build.test.mjs` |
| 0009 | [破坏性会话重写：工作区迁移与会话压缩](0009-destructive-session-rewrites.md) | 已采纳 | `lib/move.js`, `lib/compress.js`, `index.js`, `src/client/index.js` |
| 0010 | [compact 日志保留受保护的 system head](0010-compact-system-head.md) | 已采纳 | `lib/compact.js`, `lib/compress.js`, `test/compact.test.mjs`, `test/compress.test.mjs` |
| 0011 | [“live”不等于活动：危险操作改用 DSH 活动瀑布](0011-live-is-not-active.md) | 已采纳 | `lib/activity.js`, `lib/manage.js`, `lib/move.js`, `lib/compress.js`, `src/client/guards.js`, `src/client/index.js` |
| 0012 | [DSH 0.3 适配与列表/读取性能优化](0012-dsh-0.3-adaptation-and-performance.md) | 已采纳 | `package.json`, `lib/sessions.js`, `lib/export.js`, `lib/attachment-report.js`, tests |
| 0013 | [DSH 0.3 WebServer 准入取代 Connection.requestRejection](0013-dsh-0.3-route-admission.md) | 已采纳 | `index.js`, `test/index-export.test.mjs`, `docs/architecture.md` |
| 0014 | [DSH 0.4 工作区环境与官方能力委派](0014-dsh-0.4-workspaces-and-official-apis.md) | 已采纳 | `package.json`, `lib/*.js`, `index.js`, `src/client/index.js`, tests, docs |
| 0015 | [DSH 0.4：归属优先的移动，以及备份/归档的诚实契约](0015-dsh-0.4-move-and-backup-honesty.md) | 已采纳 | `lib/move.js`, `lib/import.js`, `lib/compact.js`, `lib/compress.js`, `lib/export.js`, `lib/session-files.js`, `lib/manage.js`, `lib/workspace-archive.js`, `lib/trash.js`, `lib/sessions.js`, `index.js`, `src/client/index.js`, `src/client/guards.js`, tests, docs |
