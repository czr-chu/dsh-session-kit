/**
 * dsh-session-kit — move sessions to another workspace.
 *
 * DSH 0.4 separates a Session's workspace membership from its directory and
 * saved environment. Moving membership is therefore an official two-write
 * account change (`detachSession` on the old workspace, `attachSession` on the
 * new one): the id, log, cwd and recorded `environment/change` all stay.
 * That is the default for an existing destination workspace.
 *
 * A *copy* is still available when the conversation must actually be relocated
 * (a new id starting in the target workspace's main directory and following its
 * environment):
 *
 *   1. copy: write a NEW session (fresh id, `cwd` = target main directory,
 *      current format version, delivery markers and `environment/change`
 *      rewritten for the new owner) and read it back before anything is lost;
 *   2. trash: only after the copy is readable, move the SOURCE session
 *      directory (and its subagent transcripts) into the trash operation
 *      written by `lib/manage.js`, so the whole relocation stays reversible.
 *
 * Mode selection:
 *  - `mode: 'regroup'` or `regroup: true` = official membership change; only an
 *    existing workspace is a valid target, because a newly created workspace's
 *    environment is not what the moved Session follows.
 *  - `mode: 'copy'` or `regroup: false` = the copy-then-trash relocation above.
 *  - omitted: regroup for an existing workspace, copy for a new workspace.
 *
 * Consequences of copy mode:
 *  - the moved session is a new id; links/bookmarks to the old id stop working
 *    (restoring the trash copy brings the old id back);
 *  - subagent transcripts are not copied; they travel with the source into trash;
 *  - attachments are content-addressed in the shared store, so event references
 *    keep resolving without copying attachment bytes;
 *  - workspace-related files are never moved; only session storage changes;
 *  - archived/pinned state is best effort: the new session replays the source's
 *    membership after it is attached, and a failure becomes a warning;
 *  - a source with running work, a subagent origin, or an older format is
 *    skipped BEFORE the copy, so a bad batch cannot leave duplicates behind;
 *    a resident-but-idle Session is not skipped (DSH keeps opened sessions
 *    alive for the process lifetime; that is not activity);
 *  - a copy that cannot be read back is reported as a failure and the source is
 *    NOT trashed; a source whose trash move fails stays in place and the copy
 *    is kept (the result says `sourceTrashed: false` and warns about it);
 *  - `newWorkspace` creates the destination registration for this request at
 *    an existing directory that is not already a workspace's main directory;
 *    when every source is skipped the registration is removed again.
 *
 * @module dsh-session-kit/move
 */

import { realpath, stat } from 'node:fs/promises';
import { isAbsolute, resolve as resolvePath } from 'node:path';

import { assertSessionInactive } from './activity.js';
import { SessionPortFormatError, rewriteDeliveryIdentity, rewriteEnvironmentIdentity, rewriteSeedMarkers } from './format.js';
import { deleteSession } from './manage.js';
import {
  attachToWorkspace,
  detectFormatVersion,
  foldTitle,
  mintSessionId,
  readSessionDoc,
  servicesOf,
  writeNewSession,
} from './sessions.js';
import { workspaceMainDirectory } from './workspace-model.js';

/** Upper bound on sessions moved by one request. */
export const MAX_MOVE_SESSIONS = 100;

/**
 * Resolve and validate the destination workspace.
 * @param {object} ctx - the plugin context.
 * @param {unknown} workspaceId - requested workspace id.
 * @returns {Promise<{workspaceId: string, path: string, environmentId?: string, title?: string}>} destination.
 * @throws {SessionPortFormatError} `unavailable`, `invalid-argument` or
 *   `workspace-not-found`.
 */
async function resolveTargetWorkspace(ctx, workspaceId) {
  if (typeof workspaceId !== 'string' || workspaceId.trim() === '') {
    throw new SessionPortFormatError('invalid-argument', 'move 需要 workspaceId（目标工作区 id）');
  }
  const requested = workspaceId.trim();
  const registry = servicesOf(ctx).workspaceRegistry;
  if (registry === undefined || registry === null) {
    throw new SessionPortFormatError('unavailable', '工作区注册表不可用，无法确定目标工作区');
  }
  let workspace;
  if (typeof registry.get === 'function') {
    try {
      workspace = registry.get(requested);
    } catch {
      workspace = undefined;
    }
  }
  if (workspace === undefined && typeof registry.list === 'function') {
    let list;
    try {
      list = await registry.list();
    } catch (error) {
      throw new SessionPortFormatError('workspace-not-found', `读取工作区列表失败：${String(error)}`);
    }
    workspace = (Array.isArray(list) ? list : []).find((entry) => String(entry?.id ?? '') === requested);
  }
  if (workspace === undefined || workspace === null) {
    throw new SessionPortFormatError('workspace-not-found', `找不到工作区 ${requested}`);
  }
  const path = workspaceMainDirectory(registry, workspace) ?? '';
  if (path === '' || !isAbsolute(path)) {
    throw new SessionPortFormatError('invalid-argument', `工作区 ${requested} 没有可用的绝对目录`);
  }
  // DSH's attachSession compares the session cwd realpath with the workspace
  // path, so canonicalize here: a symlinked workspace path must not produce a
  // copy that cannot be attached.
  const canonical = await canonicalExistingDirectory(path, '目标工作区');
  return {
    workspaceId: String(workspace.id),
    path: canonical,
    ...(typeof workspace.defaultEnvironmentId === 'string' && workspace.defaultEnvironmentId !== ''
      ? { environmentId: workspace.defaultEnvironmentId }
      : {}),
    ...(typeof workspace.title === 'string' && workspace.title !== '' ? { title: workspace.title } : {}),
  };
}

/**
 * Prove one absolute path names an existing directory and return its realpath.
 * @param {string} path - absolute directory path.
 * @param {string} subject - label for the diagnostics (for example `目标工作区`).
 * @returns {Promise<string>} canonical directory path.
 * @throws {SessionPortFormatError} `workspace-not-found`.
 */
async function canonicalExistingDirectory(path, subject) {
  let info;
  try {
    info = await stat(path);
  } catch {
    throw new SessionPortFormatError('workspace-not-found', `${subject}目录不存在：${path}`);
  }
  if (!info.isDirectory()) {
    throw new SessionPortFormatError('workspace-not-found', `${subject}路径不是目录：${path}`);
  }
  try {
    return await realpath(path);
  } catch {
    throw new SessionPortFormatError('workspace-not-found', `${subject}目录无法解析：${path}`);
  }
}

/**
 * Find a registered workspace owning one canonical directory without creating
 * or mutating a workspace.
 * @param {object} registry - workspace registry.
 * @param {string} canonicalPath - canonical directory path.
 * @returns {Promise<object | undefined>} the owning workspace, when one exists.
 */
async function findRegisteredWorkspace(registry, canonicalPath) {
  if (typeof registry.findByMainDirectory === 'function') {
    try {
      const matches = await registry.findByMainDirectory(canonicalPath);
      if (Array.isArray(matches) && matches.length > 0) return matches[0];
    } catch {
      // Fall through to the older lookup shapes below.
    }
  }
  if (typeof registry.resolveByPath === 'function') {
    try {
      const resolved = await registry.resolveByPath(canonicalPath);
      if (resolved !== undefined && resolved !== null) return resolved;
    } catch {
      // resolveByPath rejects for a path it cannot realpath; the caller already
      // proved this directory exists, so fall through to the list comparison.
    }
  }
  if (typeof registry.list === 'function') {
    let list;
    try {
      list = await registry.list();
    } catch {
      return undefined;
    }
    for (const entry of Array.isArray(list) ? list : []) {
      const entryPath = workspaceMainDirectory(registry, entry);
      if (typeof entryPath !== 'string' || entryPath === '') continue;
      let known;
      try {
        known = await realpath(entryPath);
      } catch {
        known = resolvePath(entryPath);
      }
      if (known === canonicalPath) return entry;
    }
    return undefined;
  }
  return undefined;
}

/**
 * Validate one `newWorkspace` request without creating or writing anything.
 *
 * The path must be absolute, name an existing directory, and not already be
 * owned by a workspace: `registry.create` returns the existing entity for a
 * known main-directory path, so the already-registered case MUST be refused here instead of
 * silently reusing a workspace this request did not create.
 * @param {object} ctx - the plugin context.
 * @param {unknown} request - the `newWorkspace` option.
 * @returns {Promise<{path: string, title?: string}>} canonical directory and optional title.
 * @throws {SessionPortFormatError} `invalid-argument`, `unavailable`,
 *   `workspace-not-found` or `workspace-exists`.
 */
async function planNewWorkspace(ctx, request) {
  if (request === null || typeof request !== 'object' || Array.isArray(request)) {
    throw new SessionPortFormatError('invalid-argument', 'newWorkspace 必须是 {path, title?} 对象');
  }
  if (typeof request.path !== 'string' || request.path.trim() === '') {
    throw new SessionPortFormatError('invalid-argument', 'newWorkspace.path 必须是非空绝对路径');
  }
  const requested = request.path.trim();
  if (!isAbsolute(requested)) {
    throw new SessionPortFormatError('invalid-argument', `newWorkspace.path 必须是绝对路径：${requested}`);
  }
  if (request.title !== undefined && request.title !== null && typeof request.title !== 'string') {
    throw new SessionPortFormatError('invalid-argument', 'newWorkspace.title 必须是字符串');
  }
  const canonical = await canonicalExistingDirectory(requested, '新建工作区的');
  const registry = servicesOf(ctx).workspaceRegistry;
  if (registry === undefined || registry === null) {
    throw new SessionPortFormatError('unavailable', '工作区注册表不可用，无法新建工作区');
  }
  const owner = await findRegisteredWorkspace(registry, canonical);
  if (owner !== undefined && owner !== null) {
    throw new SessionPortFormatError('workspace-exists', `该目录已经是某工作区的主目录（${String(owner.id)}）：${canonical}`);
  }
  if (typeof registry.create !== 'function') {
    throw new SessionPortFormatError('unavailable', '工作区注册表不支持新建工作区');
  }
  const title = typeof request.title === 'string' && request.title.trim() !== '' ? request.title.trim() : undefined;
  return { path: canonical, ...(title !== undefined ? { title } : {}) };
}

/**
 * Create the destination workspace planned by {@link planNewWorkspace}.
 * @param {object} ctx - the plugin context.
 * @param {{path: string, title?: string}} plan - validated creation plan.
 * @returns {Promise<{workspaceId: string, path: string, title?: string, created: true}>} destination.
 * @throws {SessionPortFormatError} `workspace-create-failed`.
 */
async function createTargetWorkspace(ctx, plan) {
  const registry = servicesOf(ctx).workspaceRegistry;
  let workspace;
  try {
    workspace = await registry.create(plan.path, plan.title);
  } catch (error) {
    throw new SessionPortFormatError(
      'workspace-create-failed',
      `新建工作区失败：${error instanceof Error ? error.message : String(error)}`,
    );
  }
  if (workspace === undefined || workspace === null || workspace.id === undefined || workspace.id === null) {
    throw new SessionPortFormatError(
      'workspace-create-failed',
      `新建工作区失败：注册表没有返回工作区（目录 ${plan.path}）`,
    );
  }
  const path = workspaceMainDirectory(registry, workspace) ?? plan.path;
  const title = typeof workspace.title === 'string' && workspace.title !== '' ? workspace.title : plan.title;
  return {
    workspaceId: String(workspace.id),
    path,
    ...(typeof workspace.defaultEnvironmentId === 'string' && workspace.defaultEnvironmentId !== ''
      ? { environmentId: workspace.defaultEnvironmentId }
      : {}),
    ...(title !== undefined ? { title } : {}),
    created: true,
  };
}

/**
 * Remove the registration this request created for a batch that moved nothing.
 * The directory and its files are never touched; a failure becomes a warning
 * because the move report already carries the sessions.
 * @param {object} ctx - the plugin context.
 * @param {{workspaceId: string, path: string}} target - destination created by this call.
 * @returns {Promise<string>} warning describing the cleanup outcome.
 */
async function cleanupCreatedWorkspace(ctx, target) {
  const label = `本次新建的工作区 ${target.workspaceId}（${target.path}）没有迁入任何会话`;
  const registry = servicesOf(ctx).workspaceRegistry;
  if (registry === undefined || registry === null || typeof registry.delete !== 'function') {
    return `${label}，但注册表不支持删除，空注册保留（目录不受影响）`;
  }
  try {
    const deleted = await registry.delete(target.workspaceId);
    return deleted === false
      ? `${label}，空注册已不存在，无需清理（目录不受影响）`
      : `${label}，已移除空注册（目录保留，可随时重新添加）`;
  } catch (error) {
    return `${label}，移除空注册失败：${error instanceof Error ? error.message : String(error)}（目录保留，可在工作区列表中删除）`;
  }
}

/**
 * Refuse a source that still has running work, before any copy exists.
 * @param {object} ctx - the plugin context.
 * @param {string} sessionId - source session id.
 * @throws {SessionPortFormatError} `active`.
 */
async function assertSourceIdle(ctx, sessionId) {
  await assertSessionInactive(ctx, sessionId, '迁移');
}

/**
 * Read one registry membership set without letting an accessor failure abort a move.
 * @param {object | undefined} registry - workspace registry.
 * @param {string} name - getter name (`archivedSessionIds` / `pinnedSessionIds`).
 * @returns {Set<string>} string ids.
 */
function registrySet(registry, name) {
  try {
    const value = registry?.[name];
    return new Set(Array.isArray(value) ? value.map(String) : []);
  } catch {
    return new Set();
  }
}

/**
 * Resolve the source's agent preset on this machine. A preset that cannot be
 * resolved is dropped (with a warning) because a dangling id would leave the
 * new session unable to compose its agent, the same policy as import.
 * @param {object} ctx - the plugin context.
 * @param {unknown} requested - preset id from the source header.
 * @returns {Promise<{preset?: string, warning?: string}>} resolvable preset.
 */
async function resolveAgentPreset(ctx, requested) {
  if (typeof requested !== 'string' || requested.trim() === '') return {};
  const presets = servicesOf(ctx).agentPresets;
  if (presets === undefined || presets === null || typeof presets.resolve !== 'function') {
    return { warning: `会话预设 ${requested} 在本机不可校验，已丢弃` };
  }
  try {
    const resolved = await presets.resolve(requested);
    const id = resolved?.id;
    return { preset: typeof id === 'string' && id !== '' ? id : requested };
  } catch {
    return { warning: `会话预设 ${requested} 在本机不存在，已丢弃` };
  }
}

/**
 * Re-open one freshly written session through the query service.
 * @param {object} ctx - the plugin context.
 * @param {string} sessionId - the new session id.
 * @returns {Promise<{ok: boolean, detail?: string}>} verification result.
 */
async function verifyMovedSession(ctx, sessionId) {
  const { sessionQuery } = servicesOf(ctx);
  if (sessionQuery === undefined || typeof sessionQuery.readSession !== 'function') {
    return { ok: true };
  }
  try {
    const snapshot = await sessionQuery.readSession(sessionId);
    if (snapshot === undefined || snapshot === null || snapshot.session === undefined || snapshot.session === null) {
      return { ok: false, detail: '读回的会话没有存储头信息' };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Replay the source's archived/pinned membership on the new session.
 * Never throws: state replay is a convenience, and the copy already exists.
 * @param {object} ctx - the plugin context.
 * @param {string} newId - new session id.
 * @param {{archived: boolean, pinned: boolean}} state - source state.
 * @returns {Promise<string[]>} warnings.
 */
async function replayRegistryState(ctx, newId, state) {
  const warnings = [];
  const registry = servicesOf(ctx).workspaceRegistry;
  if (registry === undefined || registry === null) return warnings;
  if (state.archived && typeof registry.archiveSession === 'function') {
    try {
      await registry.archiveSession(newId, { stopActivity: false });
    } catch (error) {
      warnings.push(`新会话已写入，但没能保留归档状态：${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (state.pinned && typeof registry.pinSession === 'function') {
    try {
      await registry.pinSession(newId);
    } catch (error) {
      warnings.push(`新会话已写入，但没能保留置顶状态：${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return warnings;
}

/**
 * Copy one source session into the target workspace, then trash the source.
 * @param {object} ctx - the plugin context.
 * @param {string} sessionId - source session id.
 * @param {{workspaceId: string, path: string, environmentId?: string}} target - destination workspace.
 * @param {number} currentVersion - current DSH session format version.
 * @param {{trashDir?: string}} options - trash root override.
 * @returns {Promise<object>} moved entry.
 * @throws {SessionPortFormatError} `active`, `not-found`, `subagent`,
 *   `format-version`, `read-failed`, `write-failed` or `verify-failed`.
 */
async function moveOne(ctx, sessionId, target, currentVersion, options) {
  await assertSourceIdle(ctx, sessionId);
  const persistence = servicesOf(ctx).sessionPersistence;
  if (persistence === undefined || persistence === null || typeof persistence.create !== 'function') {
    throw new SessionPortFormatError('unavailable', '会话存储服务不可用，无法迁移会话');
  }
  let doc;
  try {
    doc = await readSessionDoc(ctx, sessionId);
  } catch (error) {
    throw new SessionPortFormatError(
      'read-failed',
      `读取会话 ${sessionId} 失败：${error instanceof Error ? error.message : String(error)}`,
    );
  }
  if (doc.header.origin === 'subagent') {
    throw new SessionPortFormatError('subagent', `会话 ${sessionId} 是子代理转录，不能单独迁移`);
  }
  if (doc.header.version !== currentVersion) {
    throw new SessionPortFormatError(
      'format-version',
      `会话 ${sessionId} 是格式 v${String(doc.header.version)}，当前 DSH 使用 v${currentVersion}；请先用 DSH 打开并升级它`,
    );
  }
  const registry = servicesOf(ctx).workspaceRegistry;
  const state = {
    archived: registrySet(registry, 'archivedSessionIds').has(sessionId),
    pinned: registrySet(registry, 'pinnedSessionIds').has(sessionId),
  };
  const newId = await mintSessionId(persistence);
  const warnings = [];
  const preset = await resolveAgentPreset(ctx, doc.header.agentPreset);
  if (preset.warning !== undefined) warnings.push(preset.warning);
  const header = {
    version: currentVersion,
    id: newId,
    createdAt: doc.header.createdAt,
    cwd: target.path,
    isSeeded: false,
    delegationDepth: 0,
    ...(preset.preset !== undefined ? { agentPreset: preset.preset } : {}),
  };
  let events = rewriteDeliveryIdentity(doc.events, newId, currentVersion);
  events = rewriteEnvironmentIdentity(events, target.environmentId);
  events = rewriteSeedMarkers(events);
  try {
    await writeNewSession(persistence, header, events, 0);
  } catch (error) {
    throw new SessionPortFormatError(
      'write-failed',
      `会话 ${sessionId} 复制到目标工作区失败：${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const verified = await verifyMovedSession(ctx, newId);
  if (!verified.ok) {
    throw new SessionPortFormatError(
      'verify-failed',
      `新会话 ${newId} 已写入，但读回失败：${verified.detail ?? '未知原因'}；源会话未移入回收站`,
    );
  }
  const joined = await attachToWorkspace(ctx, { sessionId: newId, workspaceId: target.workspaceId, cwd: target.path });
  if (joined !== undefined && joined !== null && joined.warning !== undefined) warnings.push(joined.warning);
  warnings.push(...(await replayRegistryState(ctx, newId, state)));
  let sourceTrashed = false;
  let trashedPath;
  try {
    const deleted = await deleteSession(ctx, sessionId, {
      ...(options.trashDir !== undefined ? { trashDir: options.trashDir } : {}),
    });
    sourceTrashed = true;
    if (typeof deleted.trashedPath === 'string') trashedPath = deleted.trashedPath;
  } catch (error) {
    warnings.push(
      `新会话 ${newId} 已写入，但源会话没有移入回收站：${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const title = foldTitle(events);
  return {
    sourceId: sessionId,
    sessionId: newId,
    sourceTrashed,
    eventCount: events.length,
    ...(title !== undefined ? { title } : {}),
    ...(trashedPath !== undefined ? { trashedPath } : {}),
    warnings,
  };
}

/** Find the workspace that currently accounts for one session. */
async function owningWorkspace(ctx, sessionId) {
  const registry = servicesOf(ctx).workspaceRegistry;
  if (registry === undefined || registry === null) return undefined;
  if (typeof registry.resolveBySession === 'function') {
    try {
      return registry.resolveBySession(sessionId);
    } catch {
      return undefined;
    }
  }
  if (typeof registry.list !== 'function') return undefined;
  try {
    for (const workspace of await registry.list()) {
      if (workspace === null || typeof workspace !== 'object') continue;
      const ids = Array.isArray(workspace.sessionIds) ? workspace.sessionIds.map(String) : [];
      if (ids.includes(sessionId)) return workspace;
    }
  } catch {
    // Fall through as ungrouped.
  }
  return undefined;
}

/**
 * Resolve the move behavior from request fields.
 *
 * Defaults are destination-aware: changing membership of an existing workspace
 * is the normal DSH 0.4 move (regroup); creating a new workspace is a copy
 * because a newly created workspace's environment is not the old environment.
 * An explicit `mode` wins over defaulting; the legacy boolean `regroup` is
 * accepted for compatibility and conflicts with an opposite `mode`.
 * @param {{mode?: unknown, regroup?: unknown, hasNewWorkspace?: boolean}} options - raw request fields.
 * @returns {'regroup' | 'copy'} resolved mode.
 * @throws {SessionPortFormatError} `invalid-argument` for an unknown mode, bad legacy boolean, conflicting fields or regroup + new workspace.
 */
export function resolveMoveMode(options = {}) {
  const { mode, regroup, hasNewWorkspace = false } = options;
  if (mode !== undefined && mode !== null && mode !== '' && mode !== 'regroup' && mode !== 'copy') {
    throw new SessionPortFormatError('invalid-argument', 'move 的 mode 必须是 "regroup" 或 "copy"');
  }
  if (regroup !== undefined && typeof regroup !== 'boolean') {
    throw new SessionPortFormatError('invalid-argument', 'move 的 regroup 必须是布尔值；新调用方建议使用 mode');
  }
  const explicitMode = mode === 'regroup' || mode === 'copy' ? mode : undefined;
  if (explicitMode !== undefined && regroup !== undefined) {
    const legacyMode = regroup ? 'regroup' : 'copy';
    if (explicitMode !== legacyMode) {
      throw new SessionPortFormatError('invalid-argument', 'move 的 mode 与 regroup 冲突，请只提供一个');
    }
  }
  const resolved = explicitMode ?? (typeof regroup === 'boolean' ? (regroup ? 'regroup' : 'copy') : hasNewWorkspace ? 'copy' : 'regroup');
  if (resolved === 'regroup' && hasNewWorkspace === true) {
    throw new SessionPortFormatError(
      'invalid-argument',
      '新建工作区目标只能使用复制模式（mode:"copy"）：归属迁移会保留会话已记录的旧环境，新工作区的环境不会被它跟随',
    );
  }
  return resolved;
}

/** Move one session's workspace membership without copying its log (DSH 0.4+). */
async function regroupOne(ctx, sessionId, target) {
  await assertSessionInactive(ctx, sessionId, '迁移');
  const registry = servicesOf(ctx).workspaceRegistry;
  const destination = registry?.get?.(target.workspaceId);
  if (destination === undefined || destination === null || typeof destination.attachSession !== 'function') {
    throw new SessionPortFormatError('workspace-not-found', `找不到目标工作区 ${target.workspaceId}`);
  }
  const source = await owningWorkspace(ctx, sessionId);
  if (source !== undefined && source !== null && String(source.id) === String(destination.id)) {
    return { sourceId: sessionId, sessionId, regrouped: true, unchanged: true, sourceTrashed: false };
  }
  if (source !== undefined && source !== null) {
    if (typeof source.detachSession !== 'function') {
      throw new SessionPortFormatError('move-failed', `原工作区 ${String(source.id)} 不支持移除会话`);
    }
    await source.detachSession(sessionId);
  }
  try {
    await destination.attachSession(sessionId);
  } catch (error) {
    if (source !== undefined && source !== null && typeof source.attachSession === 'function') {
      try {
        await source.attachSession(sessionId);
      } catch (rollbackError) {
        throw new SessionPortFormatError(
          'move-failed',
          `会话 ${sessionId} 未能加入目标工作区，且未能回到原工作区：${errorText(error)}；回滚失败：${errorText(rollbackError)}`,
        );
      }
    }
    throw new SessionPortFormatError(
      'move-failed',
      `会话 ${sessionId} 未能加入目标工作区（已尝试恢复原归属）：${errorText(error)}`,
    );
  }
  return { sourceId: sessionId, sessionId, regrouped: true, sourceTrashed: false };
}

/** One-line error text for move failures. */
function errorText(error) {
  return error instanceof Error ? error.message.split('\n')[0] : String(error);
}

/**
 * Move sessions into a target workspace.
 *
 * The destination is either an existing `workspaceId` or a `newWorkspace`
 * `{path, title?}` created for this request; exactly one is required. Each
 * session is preflighted individually; a session that cannot be copied safely
 * is reported in `skipped` and leaves the source untouched. The source is
 * trashed only after the copy reads back successfully, so a failure never loses
 * the original conversation. A batch is not atomic: earlier sessions can be
 * moved even when a later one is skipped.
 *
 * A registration created by this call is removed again when nothing was moved,
 * so a request whose sources were all skipped does not leave an empty workspace
 * in the sidebar; its directory and files are never removed.
 *
 * @param {object} ctx - the plugin context.
 * @param {object} options - move request.
 * @param {string} [options.workspaceId] - destination workspace id (existing workspace; default mode for existing targets is `regroup`).
 * @param {'regroup' | 'copy'} [options.mode] - membership-only (default for existing workspace) or copy-then-trash relocation (default for a new workspace).
 * @param {boolean} [options.regroup] - legacy alias for mode: `true` = regroup, `false` = copy.
 * @param {{path: string, title?: string}} [options.newWorkspace] - create the destination workspace at an existing directory instead of reusing one.
 * @param {string[]} options.sessionIds - source session ids.
 * @param {string} [options.trashDir] - trash root override (same as delete).
 * @returns {Promise<{mode: 'regroup'|'copy', regrouped: boolean, target: {workspaceId: string, path: string, title?: string, created: boolean}, moved: Array<object>, skipped: Array<{id: string, reason: string, message: string}>, warnings: string[]}>} move result; `target.created` is true only for a workspace this call registered.
 * @throws {SessionPortFormatError} `invalid-argument`, `unavailable`,
 *   `workspace-not-found`, `workspace-exists`, `workspace-create-failed`,
 *   `too-many-sessions`.
 */
export async function moveSessions(ctx, options = {}) {
  const sessionIds = Array.isArray(options.sessionIds) ? options.sessionIds.map((id) => String(id)) : [];
  if (sessionIds.length === 0) {
    throw new SessionPortFormatError('invalid-argument', 'move 需要至少一个 sessionIds 项（会话 id 数组）');
  }
  if (sessionIds.length > MAX_MOVE_SESSIONS) {
    throw new SessionPortFormatError(
      'too-many-sessions',
      `一次最多迁移 ${MAX_MOVE_SESSIONS} 个会话（本次 ${sessionIds.length} 个）`,
    );
  }
  const requested = typeof options.workspaceId === 'string' ? options.workspaceId.trim() : options.workspaceId;
  const hasWorkspaceId = requested !== undefined && requested !== null && requested !== '';
  const hasNewWorkspace = options.newWorkspace !== undefined && options.newWorkspace !== null;
  const moveMode = resolveMoveMode({ mode: options.mode, regroup: options.regroup, hasNewWorkspace });
  if (hasWorkspaceId && hasNewWorkspace) {
    throw new SessionPortFormatError(
      'invalid-argument',
      'move 需要 workspaceId 或 newWorkspace 之一：两者不能同时提供',
    );
  }
  if (!hasWorkspaceId && !hasNewWorkspace) {
    throw new SessionPortFormatError(
      'invalid-argument',
      'move 需要 workspaceId（目标工作区 id）或 newWorkspace（{path, title?}）之一',
    );
  }
  // Validate the destination before anything is written. A `newWorkspace`
  // check is read-only here; the registration is created after format
  // detection so a version failure cannot leave an empty registration behind.
  const plan = hasNewWorkspace ? await planNewWorkspace(ctx, options.newWorkspace) : undefined;
  const existing = hasWorkspaceId ? { ...(await resolveTargetWorkspace(ctx, requested)), created: false } : undefined;
  if (moveMode === 'regroup') {
    // resolveMoveMode guarantees regroup has an existing target.
    const target = existing;
    const moved = [];
    const skipped = [];
    for (const sessionId of sessionIds) {
      try {
        moved.push(await regroupOne(ctx, sessionId, target));
      } catch (error) {
        skipped.push({
          id: sessionId,
          reason: error instanceof SessionPortFormatError ? error.code : 'move-failed',
          message: errorText(error),
        });
      }
    }
    const warnings = [
      '仅调整工作区归属（保留会话 id）：不会复制或删除日志，也不会改变会话的 cwd、已记录的 environment/change 或工作目录；如需让会话改用目标工作区的起始目录和文件夹，请使用复制模式。',
    ];
    return { target, moved, skipped, warnings, regrouped: true, mode: 'regroup' };
  }
  let currentVersion;
  try {
    currentVersion = await detectFormatVersion(ctx, undefined);
  } catch (error) {
    throw new SessionPortFormatError(
      'unavailable',
      `无法确定当前会话格式版本：${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const target = existing ?? (await createTargetWorkspace(ctx, plan));
  const moved = [];
  const skipped = [];
  for (const sessionId of sessionIds) {
    try {
      moved.push(await moveOne(ctx, sessionId, target, currentVersion, options));
    } catch (error) {
      skipped.push({
        id: sessionId,
        reason: error instanceof SessionPortFormatError ? error.code : 'move-failed',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
  const warnings = [
    '迁移会创建新会话 id（旧 id 的链接失效），并把源会话移入回收站；子代理转录不会复制，随源目录留在回收站。',
  ];
  if (target.created === true && moved.length === 0) {
    warnings.push(await cleanupCreatedWorkspace(ctx, target));
  }
  return { target, moved, skipped, warnings, regrouped: false, mode: 'copy' };
}
