/**
 * dsh-session-kit -- host-side session access helpers.
 *
 * Everything here reads DSH services through the composed plugin context
 * (ctx.get(name)), never through a direct @deepseek-ai import, so the bundle
 * stays installable from a plain workspace directory. The helpers are the one
 * place session listing, title folding, id minting, workspace attachment, and
 * new-session persistence are implemented; the route/tool/import modules call
 * them instead of re-deriving the same rules.
 *
 * @module dsh-session-kit/sessions
 */

import { randomUUID } from 'node:crypto';
import { lstat, readdir, stat } from 'node:fs/promises';
import { dirname, isAbsolute, join, resolve as resolvePath } from 'node:path';

import { SessionPortFormatError } from './format.js';
import { storedVersionOf } from './migrate.js';
import { workspaceDirectories, workspaceMainDirectory } from './workspace-model.js';

/** Format version assumed when no stored session can tell us the current one. */
export const FALLBACK_SESSION_FORMAT_VERSION = 4;

/** Event type carrying the authoritative log-backed title. */
const TITLE_EVENT = 'session/title';

/** One-line message of an arbitrary thrown value. */
function errorText(error) {
  if (error instanceof Error) return error.message.split('\n')[0];
  return String(error);
}

/**
 * Resolve the optional composed services this bundle consumes.
 * A missing member stays undefined so every caller can degrade explicitly.
 * @param {object} ctx - the plugin context.
 * @returns {object} service handles.
 */
export function servicesOf(ctx) {
  return {
    sessionQuery: ctx.get('sessionQuery'),
    sessionPersistence: ctx.get('sessionPersistence'),
    sessions: ctx.get('sessions'),
    attachments: ctx.get('attachments'),
    workspaceRegistry: ctx.get('workspaceRegistry'),
    agentPresets: ctx.get('agentPresets'),
    workingDirectory: ctx.get('workingDirectory'),
  };
}

/**
 * The session format generation this Harness writes.
 *
 * A configured override wins; otherwise the newest stored header decides,
 * because a running Harness always has at least one stored session in
 * practice. The compiled-in fallback answers a truly empty store, and an
 * unreadable corpus falls back the same way (the import path still validates
 * against the real backend).
 * @param {object} ctx - the plugin context.
 * @param {number | undefined} configured - configured override.
 * @returns {Promise<number>} the format version to require of imported logs.
 */
export async function detectFormatVersion(ctx, configured) {
  if (Number.isSafeInteger(configured) && configured > 0) return configured;
  const query = ctx.get('sessionQuery');
  try {
    const records = await query.listSessions();
    if (Array.isArray(records) && records.length > 0) {
      const versions = records
        .map((record) => (record !== null && typeof record === 'object' ? record.header?.version : undefined))
        .filter((version) => Number.isSafeInteger(version) && version >= 0);
      if (versions.length > 0) return Math.max(...versions);
    }
  } catch {
    // An unreadable corpus falls back to the compiled-in version; the import
    // itself is still validated against the real persistence backend.
  }
  return FALLBACK_SESSION_FORMAT_VERSION;
}

/**
 * Read one complete logical session log for export.
 *
 * A live session is flushed first so at least the durable prefix exists before
 * the read, then the query service returns the replay-validated snapshot the
 * built-in log export uses. Both the header and the events are detached from
 * the query's cached values so callers may rewrite them freely.
 * @param {object} ctx - the plugin context.
 * @param {string} id - the session to read.
 * @param {{clone?: boolean}} [options] - `clone:false` trusts the query service's
 *   already-detached snapshot for read-only consumers (DSH 0.3's readSession
 *   returns detached clones); the default preserves older callers' isolation.
 * @returns {Promise<{header: object, events: Array<object>, inheritedEventCount: number}>} detached log.
 * @throws {Error} when the session cannot be read.
 */
export async function readSessionDoc(ctx, id, options = {}) {
  const sessionId = String(id ?? '').trim();
  if (sessionId === '') throw new Error('缺少要读取的会话 id');
  const { sessionQuery, sessions } = servicesOf(ctx);
  if (sessionQuery === undefined || typeof sessionQuery.readSession !== 'function') {
    throw new Error('会话查询服务不可用，无法读取会话');
  }
  const live = typeof sessions?.get === 'function' ? sessions.get(sessionId) : undefined;
  if (live !== undefined && typeof sessions?.flush === 'function') {
    try {
      await sessions.flush(live);
    } catch (error) {
      throw new Error('会话的最新内容尚未写入存储：' + errorText(error));
    }
  }
  let snapshot;
  try {
    snapshot = await sessionQuery.readSession(sessionId);
  } catch (error) {
    throw new Error('读取会话 ' + sessionId + ' 失败：' + errorText(error));
  }
  if (snapshot === null || typeof snapshot !== 'object' || snapshot.session === undefined || snapshot.session === null) {
    throw new Error('会话 ' + sessionId + ' 没有存储头信息');
  }
  const events = Array.isArray(snapshot.events) ? snapshot.events : [];
  const clone = options?.clone !== false;
  return {
    header: clone ? structuredClone(snapshot.session) : snapshot.session,
    events: clone ? structuredClone(events) : events,
    inheritedEventCount: Number.isSafeInteger(snapshot.inheritedEventCount) ? snapshot.inheritedEventCount : 0,
  };
}

/** Normalize a title candidate into a non-empty trimmed string. */
function normalizeTitle(value) {
  if (typeof value !== 'string') return undefined;
  const title = value.trim();
  return title === '' ? undefined : title;
}

/**
 * Resolve one session title without opening its log.
 *
 * A live session's title service folds the in-memory log, and the persisted
 * projection cache holds the last durable title for a cold session, so the
 * listing does not pay one full-log read per row. Missing values fall through
 * to the optional batch reader in {@link listSessionEntries}, never to a
 * per-row read.
 * @param {object} ctx - the plugin context.
 * @param {object} header - listed session header.
 * @param {object | undefined} live - attached Session, when listed live.
 * @returns {{title?: string, updatedAt?: number}} folded title facts.
 */
/**
 * Resolve the optional title and projection services once per listing.
 * @param {object} ctx - plugin context.
 * @returns {{sessionTitle?: object, sessionProjections?: object, sessionProjectionCache?: object}} services.
 */
function titleServices(ctx) {
  const services = {};
  for (const [name, key] of [
    ['sessionTitle', 'sessionTitle'],
    ['sessionProjections', 'sessionProjections'],
    ['sessionProjectionCache', 'sessionProjectionCache'],
  ]) {
    try {
      services[key] = ctx.get(name);
    } catch {
      // A missing optional service simply disables that title source.
    }
  }
  return services;
}

/** Normalize a bare title string or a title snapshot into listing facts. */
function titleFactFromValue(value) {
  if (value === null || value === undefined) return {};
  if (typeof value === 'string') {
    const title = normalizeTitle(value);
    return title === undefined ? {} : { title };
  }
  if (typeof value !== 'object') return {};
  const title = normalizeTitle(value.title);
  return {
    ...(title === undefined ? {} : { title }),
    ...(Number.isSafeInteger(value.updatedAt) ? { updatedAt: value.updatedAt } : {}),
  };
}

/**
 * Normalize a zero-I/O projection block. The current API is
 * `sessionProjections.getProjectionsFromCache`; the old projection-cache
 * facade returned the same `{values}` shape with `cachedSnapshot`.
 */
function projectionTitleFact(snapshot) {
  if (snapshot === null || typeof snapshot !== 'object') return {};
  const title = normalizeTitle(snapshot.values?.title);
  const lastPromptAt = snapshot.values?.sessionListMetadata?.lastPromptAt;
  return {
    ...(title === undefined ? {} : { title }),
    ...(Number.isSafeInteger(lastPromptAt) ? { updatedAt: lastPromptAt } : {}),
  };
}

/**
 * Resolve one session title without opening its log.
 *
 * A live session's title service folds the in-memory log, and the persisted
 * projection cache holds the last durable title for a cold session. DSH 0.3
 * moved the zero-I/O read from the cache facade to
 * `sessionProjections.getProjectionsFromCache(header, keys, options)`; the
 * older facade remains a fallback for 0.2.x installations.
 * @param {object} ctx - the plugin context.
 * @param {object} header - listed session header.
 * @param {object | undefined} live - attached Session, when listed live.
 * @param {object | undefined} query - session query service for live list metadata.
 * @param {object} services - resolved optional services.
 * @returns {{title?: string, updatedAt?: number}} folded title facts.
 */
function cachedTitleFact(ctx, header, live, query, services = titleServices(ctx)) {
  let liveUpdatedAt;
  if (live !== undefined) {
    try {
      if (typeof query?.getListMetadata === 'function') {
        const metadata = query.getListMetadata(live);
        if (Number.isSafeInteger(metadata?.lastPromptAt)) liveUpdatedAt = metadata.lastPromptAt;
      }
    } catch {
      // List metadata is cosmetic; still try the title service.
    }
    try {
      const titleService = services.sessionTitle;
      if (typeof titleService?.get === 'function') {
        const snapshot = titleService.get(live);
        const title = normalizeTitle(snapshot?.title);
        if (title !== undefined) {
          const updatedAt = liveUpdatedAt
            ?? (Number.isSafeInteger(snapshot?.updatedAt) ? snapshot.updatedAt : undefined);
          return {
            title,
            ...(updatedAt === undefined ? {} : { updatedAt }),
          };
        }
      }
    } catch {
      // A title service failure is cosmetic; fall through to the cache.
    }
  }
  const withLiveUpdatedAt = (fact) =>
    liveUpdatedAt === undefined ? fact : { ...fact, updatedAt: liveUpdatedAt };
  try {
    const projections = services.sessionProjections;
    if (typeof projections?.getProjectionsFromCache === 'function') {
      let snapshot = projections.getProjectionsFromCache(header, ['title', 'sessionListMetadata']);
      let fact = projectionTitleFact(snapshot);
      if (fact.title === undefined) {
        const lower = projections.getProjectionsFromCache(header, ['title', 'sessionListMetadata'], {
          acceptLowerFormatVersion: true,
        });
        const lowerFact = projectionTitleFact(lower);
        if (lowerFact.title !== undefined) fact = { ...fact, title: lowerFact.title };
        if (fact.updatedAt === undefined && lowerFact.updatedAt !== undefined) fact = { ...fact, updatedAt: lowerFact.updatedAt };
      }
      if (fact.title !== undefined || fact.updatedAt !== undefined) return withLiveUpdatedAt(fact);
    }
    const cache = services.sessionProjectionCache;
    if (typeof cache?.cachedSnapshot === 'function') {
      const fact = projectionTitleFact(cache.cachedSnapshot(header));
      if (fact.title !== undefined || fact.updatedAt !== undefined) return withLiveUpdatedAt(fact);
    }
    // A cache checkpoint written before a format-generation migration still
    // carries the last title the old generation recorded.
    if (typeof cache?.cachedPredecessorTitle === 'function') {
      const predecessor = cache.cachedPredecessorTitle(header);
      const title = normalizeTitle(predecessor?.values?.title);
      if (title !== undefined) return withLiveUpdatedAt({ title });
    }
  } catch {
    // A projection-cache failure is cosmetic; the row keeps no title.
  }
  return liveUpdatedAt === undefined ? {} : { updatedAt: liveUpdatedAt };
}

/**
 * Read one session's latest title without failing the listing.
 *
 * The installed query service resolves a SessionTitleSnapshot object; older
 * drafts of this idea assumed a bare string. Both spellings are accepted so
 * the listing survives a contract change, and any failure means "no title".
 * @param {object} query - session query service.
 * @param {string} id - session id.
 * @param {AbortSignal | undefined} signal - cancellation.
 * @returns {Promise<{title?: string, updatedAt?: number}>} folded title facts.
 */
async function readTitleFact(query, id, signal) {
  if (typeof query.readTitle !== 'function') return {};
  try {
    return titleFactFromValue(await query.readTitle(id, signal));
  } catch {
    // Titles are cosmetic; an unreadable one must not fail the listing.
    return {};
  }
}

/**
 * Fill many missing titles with the official batch reader when available.
 *
 * `sessionQuery.readTitleSnapshots` performs one corpus listing and bounded
 * concurrent log reads; the old per-id loop remains the fallback for 0.2.x
 * query services and SDK fakes.
 * @param {object} query - session query service.
 * @param {string[]} ids - ids missing a cached title.
 * @param {AbortSignal | undefined} signal - cancellation.
 * @returns {Promise<Map<string, {title?: string, updatedAt?: number}>>} facts by id.
 */
async function readTitleFacts(query, ids, signal) {
  const facts = new Map();
  if (ids.length === 0) return facts;
  if (typeof query.readTitleSnapshots === 'function') {
    try {
      const results = await query.readTitleSnapshots(ids, signal);
      if (Array.isArray(results)) {
        for (const entry of results) {
          if (entry?.status !== 'fulfilled') continue;
          const fact = titleFactFromValue(entry.value?.title);
          if (fact.title !== undefined || fact.updatedAt !== undefined) facts.set(entry.sessionId, fact);
        }
        return facts;
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      // Fall back to the single-session reader for an older query contract.
    }
  }
  for (const id of ids) {
    signal?.throwIfAborted();
    const fact = await readTitleFact(query, id, signal);
    if (fact.title !== undefined || fact.updatedAt !== undefined) facts.set(id, fact);
  }
  return facts;
}

/**
 * List every stored workspace with the sessions it owns.
 * @param {object} ctx - the plugin context.
 * @returns {Promise<Array<{workspaceId: string, title?: string, path?: string, sessionIds: string[]}>>} workspaces.
 */
export async function listWorkspaceEntries(ctx) {
  const registry = servicesOf(ctx).workspaceRegistry;
  if (registry === undefined || typeof registry.list !== 'function') return [];
  let workspaces;
  try {
    workspaces = await registry.list();
  } catch {
    return [];
  }
  const entries = [];
  for (const workspace of Array.isArray(workspaces) ? workspaces : []) {
    if (workspace === null || typeof workspace !== 'object' || workspace.id === undefined) continue;
    const path = workspaceMainDirectory(registry, workspace);
    const directories = workspaceDirectories(registry, workspace);
    entries.push({
      workspaceId: String(workspace.id),
      ...(typeof workspace.title === 'string' ? { title: workspace.title } : {}),
      ...(typeof path === 'string' && path !== '' ? { path } : {}),
      ...(typeof workspace.defaultEnvironmentId === 'string' && workspace.defaultEnvironmentId !== ''
        ? { defaultEnvironmentId: workspace.defaultEnvironmentId }
        : {}),
      ...(directories.length > 1 ? { directories } : {}),
      sessionIds: Array.isArray(workspace.sessionIds) ? workspace.sessionIds.map(String) : [],
    });
  }
  return entries;
}

/** Read one registry membership getter into a string Set, tolerating failures. */
function membershipSet(owner, name) {
  try {
    const value = owner?.[name];
    return new Set(Array.isArray(value) ? value.map(String) : []);
  } catch {
    return new Set();
  }
}

/** Index workspaces by the session ids they own (first workspace wins). */
function workspaceIndex(workspaces) {
  const index = new Map();
  for (const workspace of workspaces) {
    for (const sessionId of workspace.sessionIds) {
      if (!index.has(sessionId)) index.set(sessionId, workspace);
    }
  }
  return index;
}

/**
 * List the sessions a user can pick in the export panel.
 *
 * This is the cheap listing path: it never opens a log, so eventCount stays 0
 * unless the record already carries it. Titles, running state, workspace
 * ownership, the registry's archived/pinned membership, and the persistence
 * format status are best-effort decorations: archived sessions remain in the
 * list (marked), not hidden, and a legacy row reports formatStatus
 * 'migration-required' plus legacy=true (with the stored generation in
 * storedVersion when the artifact name reveals it).
 * @param {object} ctx - the plugin context.
 * @param {{signal?: AbortSignal, includeSubagents?: boolean}} [options] - cancellation and subagent visibility.
 * @returns {Promise<Array<object>>} session entries.
 */
export async function listSessionEntries(ctx, options = {}) {
  const signal = options?.signal;
  const includeSubagents = options?.includeSubagents === true;
  const services = servicesOf(ctx);
  const { sessionQuery } = services;
  if (sessionQuery === undefined || typeof sessionQuery.listSessions !== 'function') {
    throw new Error('会话查询服务不可用，无法列出会话');
  }
  const agents = typeof ctx.get === 'function' ? ctx.get('agents') : undefined;
  let records;
  try {
    records = await sessionQuery.listSessions(signal);
  } catch (error) {
    throw new Error('读取会话列表失败：' + errorText(error));
  }
  const registry = services.workspaceRegistry;
  const archivedIds = membershipSet(registry, 'archivedSessionIds');
  const pinnedIds = membershipSet(registry, 'pinnedSessionIds');
  const workspaceEntries = Array.isArray(options?.workspaces)
    ? options.workspaces
    : await listWorkspaceEntries(ctx);
  const workspaceBySession = workspaceIndex(workspaceEntries);
  const sessions = services.sessions;
  const byId = new Map();
  for (const record of Array.isArray(records) ? records : []) {
    const header = record !== null && typeof record === 'object' ? record.header : undefined;
    if (header === null || typeof header !== 'object') continue;
    if (typeof header.id !== 'string' || header.id === '') continue;
    byId.set(header.id, record);
  }

  // Archived sessions are hidden from the sidebar but must stay visible (and
  // marked) here. Merge any archived id the query corpus did not return, so an
  // archived session is never silently missing from the panel.
  const persistence = services.sessionPersistence;
  if (archivedIds.size > 0) {
    for (const id of archivedIds) {
      if (byId.has(id)) continue;
      let snapshot;
      try {
        snapshot = typeof persistence?.stat === 'function' ? await persistence.stat(id, { signal }) : undefined;
      } catch {
        snapshot = undefined;
      }
      if (snapshot?.header !== undefined && snapshot.header !== null) {
        byId.set(id, {
          header: snapshot.header,
          live: false,
          persisted: true,
          ...(snapshot.formatStatus === undefined ? {} : { formatStatus: snapshot.formatStatus }),
          ...(snapshot.location === undefined ? {} : { location: snapshot.location }),
        });
      }
    }
  }

  /** @type {Array<{id: string, record: object, header: object, live: object | undefined, archived: boolean}>} */
  const candidates = [];
  for (const [id, record] of byId) {
    const header = record?.header;
    if (header === null || typeof header !== 'object') continue;
    // The panel lists human conversations by default. Subagent sessions are
    // transcript fragments of their parent; exporting them standalone is
    // possible through an explicit id or the includeSubagents option.
    if (!includeSubagents && header.origin === 'subagent') continue;
    const live = typeof sessions?.get === 'function' ? sessions.get(id) : undefined;
    candidates.push({ id, record, header, live, archived: archivedIds.has(id) });
  }

  const titleLookup = titleServices(ctx);
  const cacheAvailable =
    typeof titleLookup.sessionProjections?.getProjectionsFromCache === 'function'
    || typeof titleLookup.sessionProjectionCache?.cachedSnapshot === 'function';
  const missingTitleIds = [];
  const titleFacts = new Map();
  for (const candidate of candidates) {
    const fact = cachedTitleFact(ctx, candidate.header, candidate.live, sessionQuery, titleLookup);
    titleFacts.set(candidate.id, fact);
    if (fact.title === undefined) missingTitleIds.push(candidate.id);
  }
  // Titles missing from the projection cache (imported or freshly created
  // sessions may not have a checkpoint yet) are filled from their log with a
  // bounded fallback. Deployments without the cache keep the old full fallback;
  // the shipped profile caps it so a corpus of never-checkpointed sessions
  // cannot turn the list into N full-log reads.
  const titleFallbackIds = cacheAvailable
    ? (options?.readMissingTitles === true ? missingTitleIds : missingTitleIds.slice(0, 10))
    : missingTitleIds;
  const fallbackFacts = await readTitleFacts(sessionQuery, titleFallbackIds, signal);
  for (const [id, fact] of fallbackFacts) {
    const previous = titleFacts.get(id) ?? {};
    // Keep a live session's last-prompt time over the title snapshot's
    // event time, while taking the title that the fallback just recovered.
    titleFacts.set(id, { ...fact, ...previous });
  }

  // Legacy rows carry the stored generation when the listing already knows a
  // backend location (the archived merge does). A normal query record carries
  // only the logical current header, so the badge intentionally stays
  // version-less there: one stat per legacy row would defeat the fast listing.
  const legacyVersions = new Map();
  for (const candidate of candidates) {
    if (candidate.record?.formatStatus !== 'migration-required') continue;
    const recordLocation = candidate.record?.location;
    const version = storedVersionOf(recordLocation !== null && typeof recordLocation === 'object'
      ? recordLocation.path
      : undefined);
    if (version !== undefined) legacyVersions.set(candidate.id, version);
  }

  const entries = [];
  for (const candidate of candidates) {
    const { id, record, header, archived } = candidate;
    const titleFact = titleFacts.get(id) ?? {};
    const agent = typeof agents?.get === 'function' ? agents.get(id) : undefined;
    const workspace = workspaceBySession.get(id);
    entries.push({
      id,
      ...(titleFact.title === undefined ? {} : { title: titleFact.title }),
      ...(typeof header.cwd === 'string' && header.cwd !== '' ? { cwd: header.cwd } : {}),
      ...(workspace === undefined ? {} : { workspaceId: workspace.workspaceId }),
      ...(workspace?.title === undefined ? {} : { workspaceTitle: workspace.title }),
      createdAt: header.createdAt,
      updatedAt: Number.isSafeInteger(titleFact.updatedAt) ? titleFact.updatedAt : header.createdAt,
      running: agent?.status === 'running',
      live: candidate.live !== undefined && candidate.live !== null,
      archived,
      pinned: pinnedIds.has(id),
      formatVersion: header.version,
      ...(record?.formatStatus === 'current' || record?.formatStatus === 'migration-required'
        ? { formatStatus: record.formatStatus }
        : {}),
      legacy: record?.formatStatus === 'migration-required',
      ...(legacyVersions.has(id) ? { storedVersion: legacyVersions.get(id) } : {}),
      ...(header.origin === 'subagent' ? { origin: 'subagent' } : {}),
      eventCount: Number.isSafeInteger(record?.eventCount) ? record.eventCount : 0,
    });
  }
  return entries;
}

/** True when a path names an existing directory. */
async function isDirectory(path) {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Choose the working directory an imported session records.
 * @param {object} ctx - the plugin context.
 * @param {{requestedCwd?: string, sourceCwd?: string}} candidates - preferred absolute directories.
 * @returns {Promise<string>} an absolute existing directory.
 */
export async function resolveTargetDirectory(ctx, { requestedCwd, sourceCwd } = {}) {
  if (typeof requestedCwd === 'string' && isAbsolute(requestedCwd) && (await isDirectory(requestedCwd))) {
    return requestedCwd;
  }
  if (typeof sourceCwd === 'string' && isAbsolute(sourceCwd) && (await isDirectory(sourceCwd))) {
    return sourceCwd;
  }
  const fallback = servicesOf(ctx).workingDirectory?.defaultDirectory;
  if (typeof fallback === 'string' && fallback !== '' && (await isDirectory(fallback))) return fallback;
  return process.cwd();
}

/**
 * Mint an unused session id in the store's own spelling.
 * @param {object} persistence - the session persistence service.
 * @returns {Promise<string>} session-<uuid> that no stored session owns.
 */
export async function mintSessionId(persistence) {
  if (persistence === undefined || typeof persistence?.stat !== 'function') {
    return 'session-' + randomUUID();
  }
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const id = 'session-' + randomUUID();
    try {
      const existing = await persistence.stat(id);
      if (existing === undefined || existing === null) return id;
    } catch {
      // An unreadable store cannot prove the id is taken; create() stays the
      // authoritative uniqueness check and fails loudly if it is.
      return id;
    }
  }
  throw new Error('无法生成唯一的会话 id，请重试');
}

/**
 * Find every workspace whose main directory equals `directory`.
 *
 * Attachment infers a workspace from cwd only when the owner is unique.
 * `resolveByPath` is deliberately not used: it returns the first registration
 * at a path and can silently join an unrelated workspace when several share
 * one directory. Count through `findByMainDirectory`, or through a full list
 * scan when that API is absent (older registries).
 * @param {object} registry - the workspace registry.
 * @param {string} directory - absolute main-directory path.
 * @returns {Promise<object[] | undefined>} all matches, or undefined when no lookup is available.
 */
async function workspacesAtMainDirectory(registry, directory) {
  if (typeof registry.findByMainDirectory === 'function') {
    try {
      const found = await registry.findByMainDirectory(directory);
      if (Array.isArray(found)) return found;
    } catch {
      // Fall through to a list scan when it is available.
    }
  }
  if (typeof registry.list === 'function') {
    try {
      const list = await registry.list();
      if (Array.isArray(list)) {
        return list.filter((entry) => {
          const path = workspaceMainDirectory(registry, entry);
          return typeof path === 'string' && resolvePath(path) === resolvePath(directory);
        });
      }
    } catch {
      // An unreadable list cannot prove uniqueness.
    }
  }
  return undefined;
}

/**
 * Add one written session to the workspace whose directory it records.
 *
 * Attachment to a workspace is a convenience, not a write guarantee, so this
 * never throws: a failure becomes a caller-visible warning instead of a
 * silently missing sidebar row. An explicit workspace id must resolve to that
 * workspace; it never falls back to a cwd lookup. Without an id, cwd is only
 * used when it identifies exactly one workspace.
 * @param {object} ctx - the plugin context.
 * @param {{sessionId: string, workspaceId?: string, cwd?: string}} target - session and preferred workspace.
 * @returns {Promise<{workspaceId?: string, warning?: string}>} the workspace it joined, or why it did not.
 */
export async function attachToWorkspace(ctx, target = {}) {
  try {
    const { sessionId, workspaceId, cwd } = target;
    const registry = servicesOf(ctx).workspaceRegistry;
    if (registry === undefined || typeof sessionId !== 'string' || sessionId === '') return {};
    const requested = typeof workspaceId === 'string' && workspaceId.trim() !== '' ? workspaceId.trim() : undefined;
    let workspace;
    if (requested !== undefined) {
      if (typeof registry.get !== 'function') {
        return { warning: '找不到工作区 ' + requested + '，会话没有加入任何工作区' };
      }
      workspace = registry.get(requested);
      if (workspace === undefined || workspace === null) {
        return { warning: '找不到工作区 ' + requested + '，会话没有加入任何工作区' };
      }
    } else if (typeof cwd === 'string' && cwd !== '') {
      const matches = await workspacesAtMainDirectory(registry, cwd);
      if (matches === undefined || matches.length === 0) return {};
      if (matches.length > 1) {
        return {
          warning: '目录 ' + cwd + ' 同时属于 ' + matches.length + ' 个工作区，无法确定会话归属，会话没有加入任何工作区',
        };
      }
      workspace = matches[0];
    }
    if (workspace === undefined || workspace === null) return {};
    try {
      await workspace.attachSession(sessionId);
    } catch (error) {
      return { warning: '会话已写入，但没能加入工作区 ' + String(workspace.id) + '：' + errorText(error) };
    }
    return { workspaceId: String(workspace.id) };
  } catch (error) {
    return { warning: '会话工作区归属未能确定：' + errorText(error) };
  }
}

/**
 * Fold the latest log-backed title out of one event list.
 * @param {Array<object>} events - committed events.
 * @returns {string | undefined} the trimmed title, when any.
 */
export function foldTitle(events) {
  if (!Array.isArray(events)) return undefined;
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index];
    if (event === null || typeof event !== 'object' || event.type !== TITLE_EVENT) continue;
    const title = normalizeTitle(event.data?.title);
    if (title !== undefined) return title;
  }
  return undefined;
}

/**
 * Commit one brand-new session: create, append every event in one batch,
 * flush the durability barrier, then release write ownership.
 *
 * The session is created before anything else is written, so a later failure
 * leaves one visible session rather than unreachable attachment objects; a
 * close failure never masks the original write failure.
 * @param {object} persistence - the session persistence service.
 * @param {object} header - complete header (id already minted).
 * @param {ReadonlyArray<object>} events - dense events starting at seq 0.
 * @param {number} [inheritedEventCount] - fork-inherited prefix length.
 * @returns {Promise<{id: string}>} the stored session id.
 */
export async function writeNewSession(persistence, header, events, inheritedEventCount = 0) {
  if (persistence === undefined || typeof persistence.create !== 'function') {
    throw new Error('会话存储服务不可用，无法写入会话');
  }
  if (header === null || typeof header !== 'object' || typeof header.id !== 'string' || header.id === '') {
    throw new Error('写入会话需要带 id 的会话头');
  }
  if (!Array.isArray(events)) throw new Error('写入会话需要事件数组');
  const createOptions = header.isSeeded === true
    ? { inheritedEventCount: Number.isSafeInteger(inheritedEventCount) ? inheritedEventCount : 0 }
    : undefined;
  let handle;
  try {
    handle = await persistence.create(header, createOptions);
  } catch (error) {
    throw new Error('创建会话失败：' + errorText(error));
  }
  let failure;
  try {
    if (events.length > 0) await handle.append(events);
    await handle.flush();
  } catch (error) {
    failure = new Error('写入会话内容失败：' + errorText(error));
  }
  try {
    await handle.close();
  } catch (closeError) {
    if (failure === undefined) failure = new Error('关闭会话失败：' + errorText(closeError));
  }
  if (failure !== undefined) throw failure;
  return { id: header.id };
}

/**
 * Detached, JSON-safe summary of one session header.
 * @param {object} header - session header.
 * @returns {object} the lineage-free summary fields.
 */
export function sessionHeaderToSummary(header) {
  const record = header !== null && typeof header === 'object' ? header : {};
  return {
    id: typeof record.id === 'string' ? record.id : '',
    ...(typeof record.cwd === 'string' && record.cwd !== '' ? { cwd: record.cwd } : {}),
    createdAt: record.createdAt,
    isSeeded: record.isSeeded === true,
    ...(typeof record.parentSession === 'string' && record.parentSession !== '' ? { parentSession: record.parentSession } : {}),
    ...(record.origin === 'subagent' ? { origin: 'subagent' } : {}),
    ...(typeof record.agentPreset === 'string' && record.agentPreset !== '' ? { agentPreset: record.agentPreset } : {}),
  };
}
/**
 * Sum the regular files inside one session storage directory, recursively.
 *
 * Every retained generation counts; the append/liveness lock files never do.
 * Symbolic links and unreadable entries are skipped. A directory that cannot be
 * read at all resolves undefined so the caller can fall back to the backend's
 * recorded artifact size.
 * @param {string} directory - resolved session storage directory.
 * @returns {Promise<number | undefined>} total bytes, or undefined when unreadable.
 */
async function sessionDirectoryBytes(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return undefined;
  }
  let total = 0;
  for (const entry of entries) {
    if (entry.isSymbolicLink()) continue;
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) {
      const nested = await sessionDirectoryBytes(absolute);
      if (nested !== undefined) total += nested;
      continue;
    }
    if (!entry.isFile()) continue;
    if (entry.name.endsWith('.lock')) continue;
    try {
      const info = await lstat(absolute);
      if (info.isFile() && !info.isSymbolicLink()) total += info.size;
    } catch {
      // An unreadable entry contributes nothing; the detail stays approximate.
    }
  }
  return total;
}

/**
 * Report one session's storage size and format state without opening its log.
 *
 * The size is the sum of every regular file in the session's storage directory
 * (all retained generations, locks excluded), which is what the user has to
 * reclaim or move. When the directory has gone missing the backend's recorded
 * artifact size is the fallback. Format status, legacy flag, and archived state
 * come from persistence and the workspace registry.
 * @param {object} ctx - the plugin context.
 * @param {string} id - the session to describe.
 * @returns {Promise<{sessionId: string, sizeBytes: number, formatStatus?: string, legacy: boolean, archived: boolean}>} detail facts.
 * @throws {SessionPortFormatError} code 'invalid-argument' | 'unavailable' | 'not-found' | 'detail-failed'.
 */
export async function sessionDetail(ctx, id) {
  const sessionId = typeof id === 'string' ? id.trim() : '';
  if (sessionId === '') throw new SessionPortFormatError('invalid-argument', '需要一个非空的会话 id');
  const { sessionPersistence, workspaceRegistry } = servicesOf(ctx);
  if (sessionPersistence === null || sessionPersistence === undefined
    || typeof sessionPersistence.stat !== 'function') {
    throw new SessionPortFormatError('unavailable', '会话存储服务不可用，无法读取会话详情');
  }
  let snapshot;
  try {
    snapshot = await sessionPersistence.stat(sessionId);
  } catch (error) {
    throw new SessionPortFormatError('detail-failed', '读取会话 ' + sessionId + ' 的存储信息失败：' + errorText(error));
  }
  if (snapshot === null || snapshot === undefined
    || snapshot.header === null || snapshot.header === undefined) {
    throw new SessionPortFormatError('not-found', '会话存储里找不到会话 ' + sessionId);
  }
  const locationPath = snapshot.location !== null && typeof snapshot.location === 'object'
    ? snapshot.location.path
    : undefined;
  let sizeBytes;
  if (typeof locationPath === 'string' && locationPath !== '') {
    sizeBytes = await sessionDirectoryBytes(dirname(resolvePath(locationPath)));
  }
  if (sizeBytes === undefined) {
    sizeBytes = Number.isSafeInteger(snapshot.sizeBytes) && snapshot.sizeBytes >= 0 ? snapshot.sizeBytes : 0;
  }
  const formatStatus = snapshot.formatStatus === 'current' || snapshot.formatStatus === 'migration-required'
    ? snapshot.formatStatus
    : undefined;
  let archived = false;
  try {
    const ids = workspaceRegistry?.archivedSessionIds;
    archived = Array.isArray(ids) && ids.map(String).includes(sessionId);
  } catch {
    // A registry without readable state leaves the row unarchived.
  }
  return {
    sessionId,
    sizeBytes,
    ...(formatStatus === undefined ? {} : { formatStatus }),
    legacy: formatStatus === 'migration-required',
    archived,
  };
}
