# 0011 — “live” 不等于活动：危险操作改用 DSH 活动瀑布


> DSH 0.4 的 `SessionPersistence.reserveDeletion()` 使用写锁；驻留会话在进程内仍持有写句柄时，永久删除会返回 `active` 并建议重启，而可恢复的 trash 保留手工移动兼容路径。详见 [0014](0014-dsh-0.4-workspaces-and-official-apis.md)。

- **Status:** 已采纳
- **Date:** 2026-12-05
- **Affects:** `lib/activity.js`, `lib/manage.js`, `lib/move.js`, `lib/compress.js`, `src/client/guards.js`, `src/client/index.js`, `test/activity.test.mjs`, `test/client-guards.test.mjs`

## 背景

0.14.2 及更早版本把 `sessions.get(id)` 命中当作“会话正在活动”，并据此拒绝归档、删除、迁移与压缩。用户报告几天没有打开的会话仍然收到“1 个选中的会话处于活动状态（运行中或已打开）”。

核对 DSH 源码后确认：`SessionStore.get(id)` 只表示 Session 仍驻留在 Host 进程的 `SessionStore` 中。会话被打开一次（`sessions.create` / `agents.resume`）就会进入这个表，直到进程退出或创建者调用 `AgentHandle.dispose()`；客户端关闭会话只释放客户端 manager/scope，不会 dispose Host 的 Session，也没有公开的按 id detach API。因此“live”是**驻留**，不是“有任务在跑”。进程不重启，一个早已关闭的会话会一直 live。

DSH 官方的活动语义是 `workspace/session-activity` 瀑布：`WorkspaceRegistry.archiveSession` 用它做准入，提供者覆盖 agent turn、运行中的子代理后代、jobs 和 schedule。它不会把 live 驻留算作活动。

## 决策

1. 新增 `lib/activity.js`：
   - `sessionActivityKinds(ctx, id)` 调用
     `ctx.waterfall('workspace/session-activity', { sessionId }, () => Promise.resolve([]))`，
     返回活动种类（`turn`、`job` 等），无活动返回 `[]`。
   - 没有 waterfall（旧 Host 或单元测试 fake）时返回 `undefined`，由
     `assertSessionInactive` 回退到 `agents.get(id)` 的 `running/status`。
   - 瀑布返回非数组、抛错，或返回了非空但无法识别的条目时，一律按“无法确认空闲”
     处理：回退 Agent；非空未知活动记为 `unknown` 并拒绝。
   - 即使瀑布返回空数组，也会再检查 Agent 的 `running`，防止某个 provider 未注册
     时把运行中的 turn 放行。
2. `deleteSession`、`moveSessions`、`compressSessions` 改用
   `assertSessionInactive`；正在运行的 turn/job 仍以 `active` 拒绝，驻留但空闲的
   live 会话允许操作。归档继续走 registry 自带的官方检查，不重复实现。
3. 客户端 `dangerBlocks` 只把 `running === true` 当作活动；行按钮、选择栏和工作区
   归档目标统计同步。`live` 仍由列表返回，但只用于标题折叠/展示，不阻塞操作。
   文案从“运行中或已打开”改为“正在运行”。
4. `lib/migrate.js` 保持拒绝 live：迁移是**原地改写**同一份日志，需要独占文件；
   删除/迁移/压缩是复制后验证、再把源目录移入回收站，风险模型不同。

## 备选与否决

- **继续把 live 当活动**：会让任何打开过的会话永久不可操作，已证实是 bug。
- **增加“关闭会话”按钮**：Host 没有公开的按 id detach API，插件拿不到
  `AgentHandle`；只能建议用户重启 DSH，侵入性太大。
- **live 时只警告仍执行**：与直接允许相同，但提示会反复出现；改为在文档中说明
  驻留语义，危险操作照常执行。
- **只修归档、不修删除/迁移/压缩**：官方 `archiveSession` 本来就不看 live，用户
  仍会在删除时遇到同一误报。

## 后果

- 空闲但驻留的会话可以归档、删除、迁移、压缩；真正的运行中任务仍被拒绝。
- 删除/迁移/压缩后，Host 内存里可能仍留着该 Session 对象直到重启；磁盘目录已经
  移入回收站/新会话已写入。列表以持久化目录为准，但驻留对象本身不会立刻消失。
- 活动检查与真正移动目录之间存在固有的 TOCTOU 窗口（DSH 自己的 `archiveSession`
  也一样）；本插件在检查后立即执行复制/移动，且不提供“检查后延迟执行”。
- 列表的 `live` 字段保留，供 UI 显示“已驻留”或标题折叠使用；不再作为安全门。
- 不再需要用户为了删除一个旧会话而重启 DSH。

## 验证

- `test/activity.test.mjs`（8）：瀑布活动种类、空闲放行、运行中拒绝、无瀑布回退
  Agent、瀑布抛错回退、非数组回退、未知 kind 阻止、瀑布为空但 Agent running 仍阻止。
- `test/client-guards.test.mjs`（6）：live-only 不阻塞；running 仍阻塞；legacy 只阻塞
  move/compress。
- `test/manage.test.mjs`：删除驻留但空闲的会话成功；running 后代仍整体拒绝。
- `test/move.test.mjs`、`test/compress.test.mjs`：live 空闲源可迁移/压缩；running 源
  仍在写入副本前跳过。
- 全量 `npm test` 376 tests / 367 pass / 0 fail / 9 skip；`npm run lint`、
  `npm run build:client`、`npm run format:check` 通过。

## 回滚

删除 `lib/activity.js`，把 `assertNotActive`/`assertSourceIdle` 恢复为直接读
`sessions.get`；`guards.js` 把 `running || live` 加回 active。此变更只影响准入判断，
不改变任何存储格式或清单，可整段回滚。