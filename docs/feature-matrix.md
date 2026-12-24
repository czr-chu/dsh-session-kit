# Feature matrix

Evidence for dsh-session-kit <code>0.17.0</code>, refreshed 2026-12-24 by
reading the code and running the repository test suite. Line numbers point at the source
as of this check; tests are the authoritative coverage.

## Status legend

- **稳定** — implemented; core logic has automated tests (unit/integration or
  route-level); no known correctness gap for the documented use.
- **稳定（受限）** — works, but a documented environmental, format or size
  constraint applies.
- **实验性** — best-effort or high-risk behavior; clearly labelled in the UI and
  not guaranteed to be complete.
- **稳定（受限：客户端无自动化测试）** — UI behavior exists and the host-side
  operation is tested, but no automated browser test covers the interaction.

## Matrix

| ID | 功能 | 状态 | 实现位置 | 自动化/验证证据 | 已知限制 |
| --- | --- | --- | --- | --- | --- |
| F1 | 会话列表：按工作区分组、归档合并、子代理默认隐藏 | 稳定 | <code>lib/sessions.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/sessions.test.mjs</code>（20）、<code>test/index-manage.test.mjs</code>（/list 用例） | 全量扫描，无分页/虚拟滚动 |
| F2 | 搜索标题/id/cwd/工作区名；全部/未归档/已归档筛选；全选/反选 | 稳定（受限：客户端无自动化测试） | <code>src/client/index.js</code> | 无仓库内自动化测试；开发期临时 mock-runtime 冒烟未入库 | 匹配与分组只在浏览器端；大列表全量渲染 |
| F3 | 归档 / 恢复（单条与批量） | 稳定 | <code>lib/manage.js</code>, <code>lib/manage.js</code>, <code>index.js</code>, <code>index.js</code> | <code>test/manage.test.mjs</code>（33）、<code>test/index-manage.test.mjs</code>（19） | 运行中会话需 <code>stopActivity</code>；归档状态来自 workspace registry |
| F4 | 删除到回收站（含 subagent 后代，保留用户 fork/seeded 子会话） | 稳定 | <code>lib/manage.js</code>, <code>index.js</code> | <code>test/manage.test.mjs</code>、<code>test/index-manage.test.mjs</code>、<code>test/index-files.test.mjs</code>、<code>test/trash.test.mjs</code> | 删除时写 <code>operation.json</code> 清单；回收站需手动清理（<code>trash_purge</code>）；附件对象存储不随会话删除清理 |
| F5 | 永久删除（显式 opt-in，二次红色确认，无回收站） | 稳定（高风险，无回滚） | <code>lib/manage.js</code>（<code>deleteSession</code> 的 permanent 分支）、<code>index.js</code>, <code>src/client/index.js</code> | <code>test/manage.test.mjs</code>、<code>test/index-detail.test.mjs</code> | 不可恢复；失败时仅报告已删/未删项；无附件存储清理 |
| F6 | 相关文件推导、预览、逐文件勾选、移入回收站 | 实验性 | <code>lib/session-files.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/session-files.test.mjs</code>（4）、<code>test/index-files.test.mjs</code>（15）、<code>test/manage.test.mjs</code> | best-effort：shell 重定向、PTC/脚本产物、正文提及不可见；共享文件会影响其他会话；敏感文件若被推导到也会处理 |
| F7 | 会话详情：存储大小（含所有代际）、格式状态、归档状态、相关文件列表 | 稳定（相关文件列表为实验性） | <code>lib/sessions.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/sessions.test.mjs</code>（20）、<code>test/index-detail.test.mjs</code>（15） | 大小按后端目录统计后回退 snapshot；文件列表同 F6 的近似性 |
| F8 | 旧格式迁移（官方迁移链，单条/批量） | 稳定（受限：官方可能拒绝） | <code>lib/migrate.js</code>, <code>index.js</code> | <code>test/migrate.test.mjs</code>（9）、<code>test/index-migrate.test.mjs</code>（17） | 不强制转换；拒绝时源文件不变；开发期真实数据 38 个 v3-only 中 36 成功、2 个被官方拒绝 |
| F9 | 精简（compact，保留 system head）与压缩（compressed）导出 | 稳定（见 decisions/0001、0010） | <code>lib/compact.js</code>, <code>lib/compressed.js</code>, <code>lib/export.js</code> | <code>test/compact.test.mjs</code>（16）、<code>test/compressed.test.mjs</code>（6）、<code>test/export.test.mjs</code>（15）、<code>test/index-export.test.mjs</code>（8） | compact 有损：丢弃工具调用、推理流、chunk、job、subagent 等；compressed 保留全部事件结构，但有损：流式增量置空、超长字符串截断（默认 8 KiB/串、16 KiB/事件） |
| F10 | 全量导出、manifest、附件、按会话文件夹打包 | 稳定 | <code>lib/export.js</code>, <code>lib/zip.js</code>, <code>lib/attachments.js</code> | <code>test/export.test.mjs</code>（15）、<code>test/import.test.mjs</code>（21）、<code>test/index-export.test.mjs</code>（8，路由选项/ZIP 头）、<code>test/format.test.mjs</code>（3，header 保真） | 内存中构建 ZIP，默认 1 GiB 上限；无流式产出 |
| F11 | 跟随环境的主文件夹随包导出（敏感/构建目录排除，符号链接不跟随） | 稳定（受限） | <code>lib/workspace-files.js</code>, <code>lib/export.js</code> | <code>test/workspace-files.test.mjs</code>（13）、<code>test/export.test.mjs</code> | 目前只支持主文件夹整树，不支持只挑 touched files 或多根；受 maxExportBytes/workspaceMaxBytes 与内存约束 |
| F12 | ZIP / 裸 JSONL 导入为新会话；恢复 archived/pinned；重复预检/skipDuplicates；NDJSON 进度；可选恢复工作区文件 | 稳定 | <code>lib/import.js</code>, <code>index.js</code> | <code>test/import.test.mjs</code>（21：flags/重复/进度）、<code>test/index-import.test.mjs</code>（7：query 解析/413/503/NDJSON/真实归档端到端） | 不保留父/子会话血缘；子代理日志永不导入；要求格式版本一致（当前 v4）；重复项默认仍导入（新 id），仅 skipDuplicates 时过滤 |
| F13 | 子代理策略：默认不导出、永不导入 | 稳定 | <code>lib/export.js</code>, <code>lib/import.js</code> | <code>test/export.test.mjs</code>、<code>test/import.test.mjs</code> | 子代理转录不单独导出/导入；不恢复血缘 |
| F14 | DeepSeek 分享链接导入（可选目标工作区） | 稳定（受限：仅公开链接；网络测试为 mock） | <code>lib/deepseek-share.js</code>/<code>:178</code>/<code>:337</code>/<code>:520</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/deepseek-share.test.mjs</code>（9，全部 mock 网络）、<code>test/index-share.test.mjs</code>（15） | 只能是 <code>chat.deepseek.com/share/&lt;id&gt;</code> 或裸 id；60 s 超时、32 MiB 响应上限；真实联网未自动化 |
| F15 | Agent 工具 <code>session_kit</code>：list/export/export_workspace/import/archive/unarchive/delete/migrate/files/detail/import_share/trash_list/trash_restore/trash_purge/move/compress/workspace_archive_list/workspace_archive/workspace_restore/attachment_report | 稳定 | <code>index.js</code>（action enum 与 schema） | 各 <code>test/index-*.test.mjs</code> 中的 tool 用例；<code>detail</code> 见 <code>test/index-detail.test.mjs</code> | 工具可在 <code>confirm:true</code> 下执行破坏性操作，没有插件级人工审批 UI；<code>move</code> 默认归属调整保留 id，显式 copy 与 <code>compress</code> 才生成新 id 并把源会话移入回收站；<code>detail</code> 上限 100 个 id |
| F16 | 客户端面板整体（徽标、搜索、排序、每组渐进分页、五个工具标签页、详情、删除/迁移/工作区迁移/压缩对话框、两阶段危险确认、工作区备份（多选）、工作区归档卡片与恢复列表、回收站卡片、附件引用检查卡片、导入跳过重复项、选择集提示、运行中会话危险操作保护） | 稳定（受限：客户端无自动化测试） | <code>src/client/index.js</code> → 构建为 <code>lib/client.js</code> | 无仓库内自动化测试；<code>test/client-build.test.mjs</code> 校验构建契约，<code>test/client-guards.test.mjs</code>（6）覆盖危险操作策略，<code>test/activity.test.mjs</code>（8）覆盖 live/活动判定；<code>npm run lint</code> 用 <code>no-undef</code> 拦截重构遗留的未定义标识符（0.12.1 的 <code>workspaceSelectOptions</code> 崩溃属于此类）；0.11.0 曾在 DSH 0.2.2 做过浏览器冒烟；0.12.1 修复后用 headless Chrome 对打开面板、导入目标与迁移目标选择做过冒烟；0.13.0 对工作区归档卡片、归档对话框与归档后离开当前工作区做过 headless 冒烟；标签页与 running/legacy guard 已由 <code>test/client-build.test.mjs</code> 做源码级守卫，仍无自动化浏览器测试 | 无自动化浏览器测试；深层交互仍需手工回归；guard 只把 <code>running</code> 当活动，<code>live</code> 仅展示；后端用 <code>workspace/session-activity</code> 瀑布做最终判断；服务端搜索/排序与虚拟滚动未实现（见 decisions/0005） |
| F18 | 工作区级备份：一个 workspace 的全部主会话 + **主文件夹**树只打包一次；默认完整日志；可多选工作区，每个工作区各自一个 ZIP；导入到目标 workspace | 稳定（主目录限制） | <code>lib/workspace-backup.js</code>, <code>lib/export.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/workspace-backup.test.mjs</code>（7，含真实后端）、<code>test/index-workspace.test.mjs</code>（16）；真实 DSH 手工 e2e | 目标 workspace 必须已存在；附加环境文件夹不包含（记录 resources 并警告）；归档/置顶由导入按 manifest 尽力恢复；无会话的工作区单独失败；文件仍受排除/大小上限约束；工具批量上限 20 个；面板多选会连续触发多次下载 |
| F19 | 回收站管理：清单列表、按操作恢复、永久清理（单条/全部/按天数） | 稳定 | <code>lib/manage.js</code>, <code>lib/trash.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/trash.test.mjs</code>（6）、<code>test/index-trash.test.mjs</code>（6，路由 + 工具 + 503/403）；面板手工回归 | 旧操作目录（无 <code>operation.json</code>）可见但不可恢复，只能 purge 或手工还原；恢复依赖 <code>attachSession</code>，目标工作区不存在时目录还原但不挂回；不清理附件；不恢复子代理血缘 |
| F20 | 工作区移动：已有 <code>workspaceId</code> 默认仅调整归属（官方 detach/attach；保留 id/日志/起始目录/环境）；显式 copy 或新工作区走 copy-then-trash；新工作区只能复制 | 稳定 | <code>lib/move.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/move.test.mjs</code>（19）、<code>test/index-move.test.mjs</code>（14：路由 + 工具 + 503/403 + 新建参数）；真实 DSH 手工 e2e | 归属调整仅跳过运行中会话且两步非原子；复制产生新 id、旧 id 失效并跳过运行中/子代理/旧格式；附件共享不复制字节；批量上限 100，复制非原子；新建路径必须已存在且不是已有工作区主目录；新工作区只支持复制；全跳过会移除本次空注册 |
| F23 | 会话压缩为新的 compact（仅主对话）或 compressed（保留全部事件/工具结构，清空流式增量并截断长输出）副本，再把源会话移入回收站 | 稳定（有损、产生新 id，源可恢复） | <code>lib/compress.js</code>, <code>lib/compact.js</code>, <code>lib/compressed.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/compress.test.mjs</code>（7）、<code>test/index-compress.test.mjs</code>（11：路由 + 工具 + 503/403）；真实 DSH 手工 e2e | 不原地改写；旧 id 失效；源在回收站可恢复；活动/子代理/旧格式跳过；compact 有损丢弃工具/过程；compressed 有损清空 stream/chunks/deltas 并截断 8 KiB/串、16 KiB/事件；批量非原子，上限 100 |
| F21 | 附件引用只读检查：扫描最多 300 个会话，报告宿主文件缺失/无法验证的图片与文件引用 | 稳定（只读诊断） | <code>lib/attachment-report.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/attachment-report.test.mjs</code>（4）、<code>test/index-attachment-report.test.mjs</code>（5：路由/工具/503/403） | 只查“引用是否可解析”，不枚举孤儿附件（store 无列表/删除 API）；300 会话上限；无 hostPath 的后端记 unverifiable；不删除、不改写、不重打包 |
| F22 | 归档会话并移除工作区（Session Kit 重建记录）：<code>archiveAllSessions</code> → 写记录 → 移除注册/环境；恢复严格复用、重建环境资源、逆序 attach、恢复置顶 | 稳定（工作区/环境 id 会变化；非 DSH 原生工作区归档） | <code>lib/workspace-archive.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/workspace-archive.test.mjs</code>（14）、<code>test/index-workspace-archive.test.mjs</code>（7：三条路由 + 工具 + 503/403 + 409 ambiguity）；真实 registry API e2e；headless 面板归档冒烟 | 移除注册会删环境；重建得到新环境 id，旧会话不跟随/不获得额外文件夹；共享主目录歧义拒绝（<code>workspace-ambiguous</code>）；缺失环境目录/attach 失败保留 partial；当前工作区被移除后从侧边栏重开面板；外部会话仍跟随环境时拒绝；上限 500 条记录 |
| F17 | HTTP 路由信任栅栏（DSH 0.3 WebServer auth/Peer；旧 DSH Connection 回退）、批量上限、错误映射 | 稳定 | <code>index.js</code> | route-level 测试覆盖 <code>/export</code>、<code>/import</code>（含 NDJSON）、archive/unarchive/delete/migrate/files/session-detail/import-share/workspace-archive/workspace-restore/attachment-report/move/compress 与 403/503/413/400 分支；栅栏拒绝返回 <code>{ok:false,code:'forbidden'}</code> | 批量全失败时按首个错误码映射 404/409/503/500 |

## Cross-cutting notes

| F24 | DSH 0.4 兼容与官方委派：0.4.0-alpha.1 engines、工作区环境/多目录、archiveAllSessions、workspace delete、persistence reserveDeletion、归属优先 move、备份主目录/完整日志、工作区文件夹展示、环境连续性与严格恢复 | 稳定 | <code>package.json</code>, <code>lib/workspace-model.js</code>, <code>lib/sessions.js</code>, <code>lib/export.js</code>, <code>lib/attachment-report.js</code>, <code>lib/move.js</code>, <code>lib/workspace-archive.js</code>, <code>lib/manage.js</code>, <code>lib/trash.js</code>, <code>index.js</code>, <code>src/client/index.js</code> | <code>test/workspace-model.test.mjs</code>、<code>test/workspace-archive.test.mjs</code>、<code>test/move.test.mjs</code>、<code>test/sessions.test.mjs</code>、<code>test/export.test.mjs</code>、<code>test/session-files.test.mjs</code>、<code>test/manage.test.mjs</code>、<code>test/attachment-report.test.mjs</code>、<code>test/dsh04-compat.test.mjs</code>；真实 DSH 0.4.0-alpha.1 桌面 load/list/export/import、归属调整/复制、工作区归档/重建、官方写锁下回收站移动与恢复、reservation 永久删除冒烟通过 | 真实后端测试仍需 DSH 仓库 checkout；0.4 内部 API 仍属预稳定；workspace backup 尚未支持多根；驻留 writer 拒绝与 0.4 面板视觉交互仍需手工确认；不引入服务端全文搜索 |

- Test totals: 36 files, 438 tests. Plain <code>node --test</code> runs 429 and
  skips 9 guarded cases that need a DSH checkout through <code>tsx</code>. See
  <code>docs/self-assessment.md</code>.
- Chat UI behavior is not part of the automated suite; treat F2/F16 as manually
  verified only.
- Evidence is intentionally conservative: a feature is "稳定" only where the
  repository has automated coverage for its core path; otherwise it is marked
  limited, experimental or client-manual.