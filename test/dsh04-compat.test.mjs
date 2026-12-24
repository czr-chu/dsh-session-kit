/**
 * DSH 0.4 regression tests: workspace environments and official membership.
 *
 * The 0.4 migration moves a workspace's directories behind
 * `defaultEnvironmentId` and lets a session keep the environment id recorded
 * in its log. These cases pin the compatibility behaviour that the older unit
 * tests do not exercise:
 *
 *  - environment events are retargeted for move copies and imports, but not
 *    when no target environment is known or when only regrouping membership;
 *  - regroup keeps the session id and its log on disk (no copy, no trash);
 *  - a trash manifest records the owning workspace id and restore reattaches
 *    by id, not by the recorded project directory;
 *  - a failed workspace-registration delete rolls back session archive state;
 *  - compressed copies keep environment events and attach to the source
 *    workspace by id, while compact copies keep only the last
 *    environment/change and also attach by id;
 *  - an ungrouped source stays ungrouped on 0.4 even when its cwd matches a
 *    workspace's main directory.
 *
 * Every filesystem write stays under a fresh temporary directory; persistence
 * and workspace registries are in-memory fakes.
 */

import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import test from 'node:test'

import { compressSessions } from '../lib/compress.js'
import { rewriteEnvironmentIdentity, serializeSessionLog } from '../lib/format.js'
import { importArchive } from '../lib/import.js'
import { deleteSession, encodeSegment } from '../lib/manage.js'
import { moveSessions } from '../lib/move.js'
import { listTrashOperations, restoreTrashOperation } from '../lib/trash.js'
import { archiveWorkspace } from '../lib/workspace-archive.js'

/** One fresh temp root, removed when the test finishes. */
async function tempRoot(t, label) {
  const root = await mkdtemp(join(tmpdir(), `dsh04-${label}-`))
  t.after(() => rm(root, { recursive: true, force: true }))
  return root
}

/** Create one deletable on-disk session directory and return its paths. */
async function makeSessionDir(root, id) {
  const projectDir = join(root, '--Users-charleschu-demo--')
  const sessionDir = join(projectDir, encodeSegment(id))
  await mkdir(sessionDir, { recursive: true })
  const logPath = join(sessionDir, 'session.v4.jsonl')
  await writeFile(logPath, '')
  return { sessionDir, projectDir, logPath }
}

/**
 * Compose a context for move/compress whose services are in-memory fakes.
 *
 * `resolveByPath` is recorded so a test can prove that a workspace was found
 * by session id instead of falling back to a cwd lookup.
 */
function makeMutationContext({ docs, workspaces = [], snapshots = [], environments, currentVersion = 4 }) {
  const calls = {
    attached: [],
    detached: [],
    created: [],
    archived: [],
    pinned: [],
    resolvedPaths: [],
  }
  const envs = environments ?? new Map()
  const workspaceList = workspaces.map((spec) => {
    const workspace = {
      ...spec,
      sessionIds: Array.isArray(spec.sessionIds) ? [...spec.sessionIds] : [],
      async attachSession(id) {
        calls.attached.push({ workspaceId: workspace.id, sessionId: id })
        if (!workspace.sessionIds.includes(id)) workspace.sessionIds.push(id)
      },
      async detachSession(id) {
        calls.detached.push({ workspaceId: workspace.id, sessionId: id })
        workspace.sessionIds = workspace.sessionIds.filter((entry) => entry !== id)
      },
    }
    return workspace
  })
  const mainDirectoryOf = (workspace) => {
    if (typeof workspace.defaultEnvironmentId === 'string' && envs.has(workspace.defaultEnvironmentId)) {
      return envs.get(workspace.defaultEnvironmentId).resources?.[0]?.path
    }
    return workspace.path
  }
  const registry = {
    get(id) {
      return workspaceList.find((workspace) => String(workspace.id) === String(id))
    },
    async list() {
      return workspaceList
    },
    resolveBySession(id) {
      return workspaceList.find((workspace) => workspace.sessionIds.map(String).includes(String(id)))
    },
    async resolveByPath(path) {
      calls.resolvedPaths.push(path)
      return workspaceList.find((workspace) => mainDirectoryOf(workspace) === path)
    },
    get archivedSessionIds() {
      return []
    },
    get pinnedSessionIds() {
      return []
    },
    async archiveSession(id) {
      calls.archived.push(id)
    },
    async pinSession(id) {
      calls.pinned.push(id)
    },
    async unpinSession() {},
    async unarchiveSession() {},
    environments: {
      get(id) {
        return envs.get(id)
      },
      mainDirectory(id) {
        return envs.get(id)?.resources?.[0]?.path
      },
    },
  }
  const persistence = {
    async list() {
      return snapshots
    },
    async create(header) {
      calls.created.push(header.id)
      const events = []
      docs.set(header.id, { header, events })
      return {
        async append(batch) {
          events.push(...structuredClone(batch))
        },
        async flush() {},
        async close() {},
      }
    },
  }
  const sessionQuery = {
    async listSessions() {
      return [{ header: { version: currentVersion } }]
    },
    async readSession(id) {
      const doc = docs.get(id)
      if (doc === undefined) throw new Error('session not found: ' + id)
      return { session: doc.header, events: doc.events, inheritedEventCount: 0 }
    },
  }
  const services = new Map([
    ['sessionPersistence', persistence],
    ['sessionQuery', sessionQuery],
    ['sessions', { get: () => undefined, flush: async () => {} }],
    ['agents', { get: () => undefined }],
    ['workspaceRegistry', registry],
    ['agentPresets', { resolve: async (id) => ({ id }) }],
  ])
  return {
    ctx: { get: (name) => services.get(name), logger: { warn() {} } },
    calls,
    docs,
    registry,
    workspaces: workspaceList,
  }
}

/** Build a bare-JSONL source log for the import seam. */
function sourceLog(id, events) {
  return serializeSessionLog(
    { version: 4, id, createdAt: 1000, cwd: '/source/ws', isSeeded: false, delegationDepth: 0 },
    events,
  )
}

/** Build the helper-module override `importArchive` consumes. */
function makeImportDeps({ registry, written, attached }) {
  const persistence = {
    async list() {
      return []
    },
  }
  return {
    async detectFormatVersion() {
      return 4
    },
    async resolveTargetDirectory(_ctx, { requestedCwd, sourceCwd }) {
      return requestedCwd ?? sourceCwd ?? '/fallback'
    },
    async mintSessionId() {
      return 'session-imported-env'
    },
    async attachToWorkspace(_ctx, target) {
      attached.push(target)
      return {}
    },
    async writeNewSession(_persistence, header, events) {
      written.push({ header, events })
      return { id: header.id }
    },
    servicesOf() {
      return {
        sessionPersistence: persistence,
        attachments: undefined,
        workspaceRegistry: registry,
        sessionQuery: {
          async readSession(id) {
            return { session: { id }, events: [] }
          },
        },
      }
    },
  }
}

test('DSH 0.4 environment rewrite keeps payload fields and is a pure no-op without a target', () => {
  const events = [
    { seq: 0, type: 'environment/change', time: 10, data: { id: 'env-source', keep: 'yes' } },
    { seq: 1, type: 'turn/start', time: 20, data: { turn: 1 } },
  ]
  const before = structuredClone(events)

  assert.equal(rewriteEnvironmentIdentity(events, undefined), events)
  assert.equal(rewriteEnvironmentIdentity(events, ''), events)
  assert.equal(rewriteEnvironmentIdentity(events, null), events)

  const rewritten = rewriteEnvironmentIdentity(events, 'env-target')
  assert.notEqual(rewritten, events)
  assert.deepEqual(rewritten[0].data, { id: 'env-target', keep: 'yes' })
  assert.equal(rewritten[1], events[1], 'non-environment events are carried through unchanged')
  assert.deepEqual(events, before, 'the input events are not mutated')
})

test('DSH 0.4 move copy retargets every environment/change to the target workspace default environment', async (t) => {
  const root = await tempRoot(t, 'move-env')
  const sourceId = 'session-move-env'
  const paths = await makeSessionDir(root, sourceId)
  const targetDir = join(root, 'target-workspace')
  await mkdir(targetDir, { recursive: true })
  const trashDir = join(root, 'trash')
  const header = { version: 4, id: sourceId, cwd: '/old/project', createdAt: 1000 }
  const sourceEvents = [
    { seq: 0, type: 'environment/change', time: 10, data: { id: 'env-old', keep: 'yes' } },
    { seq: 1, type: 'turn/start', time: 20, data: { turn: 1 } },
    { seq: 2, type: 'environment/change', time: 30, data: { id: 'env-other' } },
  ]
  const docs = new Map([[sourceId, { header, events: structuredClone(sourceEvents) }]])
  const environments = new Map([['env-target', { resources: [{ kind: 'dir', path: targetDir }] }]])
  const { ctx, calls } = makeMutationContext({
    docs,
    workspaces: [{ id: 'ws-target', title: 'Target', defaultEnvironmentId: 'env-target' }],
    environments,
    snapshots: [{ header, location: { kind: 'jsonl', path: paths.logPath } }],
  })

  const result = await moveSessions(ctx, { mode: 'copy', workspaceId: 'ws-target', sessionIds: [sourceId], trashDir })

  assert.equal(result.skipped.length, 0)
  assert.equal(result.moved.length, 1)
  const entry = result.moved[0]
  assert.equal(entry.sourceTrashed, true)
  assert.notEqual(entry.sessionId, sourceId)

  const copy = docs.get(entry.sessionId)
  assert.equal(copy.header.cwd, await realpath(targetDir))
  assert.deepEqual(
    copy.events.map((event) => [event.seq, event.time, event.type]),
    sourceEvents.map((event) => [event.seq, event.time, event.type]),
  )
  assert.deepEqual(
    copy.events.filter((event) => event.type === 'environment/change').map((event) => event.data.id),
    ['env-target', 'env-target'],
  )
  assert.equal(copy.events[0].data.keep, 'yes', 'environment payload fields are preserved')
  assert.deepEqual(copy.events[1], sourceEvents[1], 'non-environment events are untouched')
  assert.deepEqual(docs.get(sourceId).events, sourceEvents, 'the source log is not rewritten')
  assert.deepEqual(calls.attached, [{ workspaceId: 'ws-target', sessionId: entry.sessionId }])
  assert.equal(existsSync(paths.logPath), false, 'the source is trashed only after the copy')
})

test('DSH 0.4 regroup preserves the session id, log and environment without creating a copy or trash', async (t) => {
  const root = await tempRoot(t, 'regroup')
  const sourceId = 'session-regroup'
  const paths = await makeSessionDir(root, sourceId)
  const sourceDir = join(root, 'source-workspace')
  const targetDir = join(root, 'target-workspace')
  await mkdir(sourceDir, { recursive: true })
  await mkdir(targetDir, { recursive: true })
  const trashDir = join(root, 'trash')
  const header = { version: 4, id: sourceId, cwd: '/source/project', createdAt: 2000 }
  const sourceEvents = [
    { seq: 0, type: 'environment/change', time: 10, data: { id: 'env-source' } },
    { seq: 1, type: 'turn/start', time: 20, data: { turn: 1 } },
  ]
  const docs = new Map([[sourceId, { header, events: structuredClone(sourceEvents) }]])
  const environments = new Map([['env-target', { resources: [{ kind: 'dir', path: targetDir }] }]])
  const { ctx, calls } = makeMutationContext({
    docs,
    workspaces: [
      { id: 'ws-source', title: 'Source', path: sourceDir, sessionIds: [sourceId] },
      { id: 'ws-target', title: 'Target', defaultEnvironmentId: 'env-target' },
    ],
    environments,
    snapshots: [],
  })

  const result = await moveSessions(ctx, {
    workspaceId: 'ws-target',
    sessionIds: [sourceId],
    regroup: true,
    trashDir,
  })

  assert.equal(result.regrouped, true)
  assert.deepEqual(
    result.moved.map((entry) => [entry.sessionId, entry.sourceTrashed]),
    [[sourceId, false]],
  )
  assert.equal(result.moved[0].regrouped, true)
  assert.equal(existsSync(trashDir), false, 'regroup never creates a trash operation')
  assert.equal(existsSync(paths.logPath), true, 'the source log stays in place')
  assert.deepEqual(docs.get(sourceId).events, sourceEvents, 'regroup must not rewrite environment events')
  assert.equal(docs.size, 1, 'no copied session is created')
  assert.equal(calls.created.length, 0, 'regroup does not write a new session')
  assert.deepEqual(calls.detached, [{ workspaceId: 'ws-source', sessionId: sourceId }])
  assert.deepEqual(calls.attached, [{ workspaceId: 'ws-target', sessionId: sourceId }])
  assert.deepEqual(
    (await ctx.get('workspaceRegistry').list()).map((workspace) => [workspace.id, workspace.sessionIds]),
    [
      ['ws-source', []],
      ['ws-target', [sourceId]],
    ],
  )
  assert.equal(
    result.warnings.some((warning) => warning.includes('environment/change')),
    true,
  )
})

test('DSH 0.4 import retargets environment events when workspaceId has a default environment', async () => {
  const sourceId = 'src-env-1'
  const events = [
    { seq: 0, type: 'environment/change', time: 10, data: { id: 'env-source', keep: 'yes' } },
    { seq: 1, type: 'turn/start', time: 20, data: { turn: 1 } },
  ]
  const written = []
  const attached = []
  const registry = {
    get(id) {
      return id === 'ws-target' ? { id: 'ws-target', defaultEnvironmentId: 'env-target', sessionIds: [] } : undefined
    },
    environments: {
      mainDirectory(id) {
        return id === 'env-target' ? '/target/ws' : undefined
      },
    },
  }
  const deps = makeImportDeps({ registry, written, attached })

  const result = await importArchive(
    {},
    {
      buffer: Buffer.from(sourceLog(sourceId, events)),
      workspaceId: 'ws-target',
      deps,
    },
  )

  assert.equal(result.sessions.length, 1)
  assert.equal(result.sessions[0].sessionId, 'session-imported-env')
  assert.equal(
    result.warnings.some((warning) => warning.includes('无法确定目标工作区环境')),
    false,
  )
  assert.equal(written.length, 1)
  assert.equal(written[0].header.cwd, '/target/ws', 'the explicit workspace supplies the target cwd')
  assert.deepEqual(written[0].events[0].data, { id: 'env-target', keep: 'yes' })
  assert.equal(written[0].events[0].seq, 0)
  assert.equal(written[0].events[0].time, 10)
  assert.deepEqual(written[0].events[1], events[1], 'non-environment events are untouched')
  assert.deepEqual(attached, [{ sessionId: 'session-imported-env', workspaceId: 'ws-target', cwd: '/target/ws' }])
})

test('DSH 0.4 import without a target environment keeps the source event and warns', async () => {
  const sourceId = 'src-env-no-target'
  const events = [
    { seq: 0, type: 'environment/change', time: 10, data: { id: 'env-source', keep: 'yes' } },
    { seq: 1, type: 'turn/start', time: 20, data: { turn: 1 } },
  ]
  const written = []
  const attached = []
  const deps = makeImportDeps({ registry: undefined, written, attached })

  const result = await importArchive(
    {},
    {
      buffer: Buffer.from(sourceLog(sourceId, events)),
      cwd: '/target/ws',
      deps,
    },
  )

  assert.equal(result.sessions.length, 1)
  assert.equal(written.length, 1)
  assert.deepEqual(written[0].events, events, 'the source environment event is preserved')
  assert.equal(
    result.warnings.some((warning) => warning.includes(sourceId) && warning.includes('environment/change')),
    true,
  )
})

test('DSH 0.4 trash manifest records workspaceId and restore reattaches by id instead of path', async (t) => {
  const root = await tempRoot(t, 'trash-ws')
  const sessionId = 'session-trash-ws'
  const paths = await makeSessionDir(root, sessionId)
  const trashDir = join(root, 'trash')
  const header = {
    version: 4,
    id: sessionId,
    createdAt: 1_700_000_000_000,
    cwd: paths.projectDir,
    isSeeded: false,
    delegationDepth: 0,
  }
  const calls = { attached: [], detached: [], resolvedPaths: [], archived: [], pinned: [] }
  const workspace = {
    id: 'ws-by-id',
    defaultEnvironmentId: 'env-trash',
    sessionIds: [sessionId],
    async attachSession(id) {
      calls.attached.push({ workspaceId: workspace.id, sessionId: id })
      if (!workspace.sessionIds.includes(id)) workspace.sessionIds.push(id)
    },
    async detachSession(id) {
      calls.detached.push({ workspaceId: workspace.id, sessionId: id })
      workspace.sessionIds = workspace.sessionIds.filter((entry) => entry !== id)
    },
  }
  const decoy = {
    id: 'ws-decoy',
    sessionIds: [],
    async attachSession(id) {
      calls.attached.push({ workspaceId: 'ws-decoy', sessionId: id })
    },
  }
  const registry = {
    get(id) {
      return id === 'ws-by-id' ? workspace : undefined
    },
    async list() {
      return [workspace]
    },
    async resolveByPath(path) {
      calls.resolvedPaths.push(path)
      return decoy
    },
    async archiveSession(id) {
      calls.archived.push(id)
    },
    async pinSession(id) {
      calls.pinned.push(id)
    },
    async unpinSession() {},
    async unarchiveSession() {},
    get archivedSessionIds() {
      return []
    },
    get pinnedSessionIds() {
      return []
    },
  }
  const persistence = {
    async list() {
      return [{ header, formatStatus: 'current', location: { kind: 'jsonl', path: paths.logPath } }]
    },
  }
  const ctx = {
    get(name) {
      if (name === 'workspaceRegistry') return registry
      if (name === 'sessionPersistence') return persistence
      if (name === 'sessions') return { get: () => undefined }
      if (name === 'agents') return { get: () => undefined }
      return undefined
    },
    logger: { warn() {} },
  }

  const deleted = await deleteSession(ctx, sessionId, { trashDir })
  const operationId = basename(deleted.trashedPath)
  const manifest = JSON.parse(await readFile(join(deleted.trashedPath, 'operation.json'), 'utf8'))
  assert.equal(manifest.sessions[0].workspaceId, 'ws-by-id')
  assert.equal(manifest.sessions[0].originalDir, paths.projectDir)
  assert.deepEqual(calls.detached, [{ workspaceId: 'ws-by-id', sessionId }])

  const listed = await listTrashOperations(ctx, { trashDir })
  assert.equal(listed.operations.length, 1)
  assert.equal(listed.operations[0].sessions[0].workspaceId, 'ws-by-id')

  const restored = await restoreTrashOperation(ctx, { trashDir, operationId })

  assert.deepEqual(
    restored.restored.map((entry) => entry.id),
    [sessionId],
  )
  assert.deepEqual(restored.skipped, [])
  assert.deepEqual(calls.resolvedPaths, [], 'restore must not resolve the recorded directory by path')
  assert.deepEqual(calls.attached, [{ workspaceId: 'ws-by-id', sessionId }])
  assert.deepEqual(workspace.sessionIds, [sessionId])
  assert.equal(existsSync(paths.logPath), true)
})

test('DSH 0.4 workspace archive rolls session state back and removes its record when deleting the registration fails', async (t) => {
  const root = await tempRoot(t, 'workspace-archive-rollback')
  const workspaceDir = join(root, 'project')
  await mkdir(workspaceDir, { recursive: true })
  const archiveRoot = join(root, 'archives')
  const archived = new Set()
  const calls = []
  const workspace = {
    id: 'ws-delete-fail',
    path: workspaceDir,
    title: 'Rollback Me',
    sessionIds: ['s1', 's2'],
    async setTitle() {},
    async attachSession() {},
    async detachSession() {},
  }
  const registry = {
    get(id) {
      return id === workspace.id ? workspace : undefined
    },
    async list() {
      return [workspace]
    },
    async archiveAllSessions(id) {
      calls.push(['archiveAllSessions', id])
      archived.add('s1')
      archived.add('s2')
      return ['s1', 's2']
    },
    async archiveSession(id) {
      calls.push(['archive', id])
      archived.add(id)
    },
    async unarchiveSession(id) {
      calls.push(['unarchive', id])
      archived.delete(id)
    },
    async pinSession(id) {
      calls.push(['pin', id])
    },
    async delete(id) {
      calls.push(['delete', id])
      throw new Error('registry delete failed')
    },
    async resolveByPath() {
      return undefined
    },
    async findByMainDirectory() {
      return []
    },
    get archivedSessionIds() {
      return [...archived]
    },
    get pinnedSessionIds() {
      return []
    },
  }
  const ctx = { get: (name) => (name === 'workspaceRegistry' ? registry : undefined) }

  await assert.rejects(
    archiveWorkspace(ctx, { workspaceId: 'ws-delete-fail', confirm: true, archiveRoot }),
    (error) => {
      assert.equal(error.code, 'workspace-archive-failed')
      assert.match(error.message, /移除工作区注册失败/)
      assert.deepEqual(error.warnings, [])
      return true
    },
  )

  assert.deepEqual(
    calls.filter(([name]) => name === 'archiveAllSessions'),
    [['archiveAllSessions', 'ws-delete-fail']],
  )
  assert.deepEqual(
    calls.filter(([name]) => name === 'delete'),
    [['delete', 'ws-delete-fail']],
  )
  assert.deepEqual(
    calls
      .filter(([name]) => name === 'unarchive')
      .map(([, id]) => id)
      .sort(),
    ['s1', 's2'],
  )
  assert.deepEqual([...archived], [], 'the archive marks are rolled back')
  assert.equal((await readdir(archiveRoot).catch(() => [])).length, 0, 'the failed record is removed')
  assert.deepEqual(await registry.list(), [workspace], 'the workspace registration is left in place')
})

test('DSH 0.4 compressed copy keeps environment/change and attaches to the source workspace id', async (t) => {
  const root = await tempRoot(t, 'compress-env')
  const sourceId = 'session-compress-env'
  const paths = await makeSessionDir(root, sourceId)
  const sourceDir = join(root, 'source-workspace')
  await mkdir(sourceDir, { recursive: true })
  const decoyDir = join(root, 'cwd-decoy')
  await mkdir(decoyDir, { recursive: true })
  const trashDir = join(root, 'trash')
  const header = { version: 4, id: sourceId, cwd: decoyDir, createdAt: 3000 }
  const events = [
    { seq: 0, type: 'environment/change', time: 10, data: { id: 'env-source', keep: 'yes' } },
    { seq: 1, type: 'turn/start', time: 11, data: { turn: 1 } },
    {
      seq: 2,
      type: 'user/message',
      time: 12,
      data: { id: 'm1', role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: 'hi' }] },
    },
    { seq: 3, type: 'turn/end', time: 13, data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  const docs = new Map([[sourceId, { header, events: structuredClone(events) }]])
  const { ctx, calls } = makeMutationContext({
    docs,
    workspaces: [
      { id: 'ws-source', title: 'Source', path: sourceDir, sessionIds: [sourceId] },
      { id: 'ws-cwd-decoy', title: 'Decoy', path: decoyDir },
    ],
    snapshots: [{ header, location: { kind: 'jsonl', path: paths.logPath } }],
  })

  const result = await compressSessions(ctx, { sessionIds: [sourceId], mode: 'compressed', trashDir })

  assert.equal(result.skipped.length, 0)
  assert.equal(result.compressed.length, 1)
  const entry = result.compressed[0]
  assert.equal(entry.sourceTrashed, true)
  assert.notEqual(entry.sessionId, sourceId)
  const copy = docs.get(entry.sessionId)
  assert.equal(copy.events.length, events.length)
  assert.deepEqual(
    copy.events.map((event) => event.type),
    events.map((event) => event.type),
  )
  assert.deepEqual(
    copy.events.map((event) => [event.seq, event.time]),
    events.map((event) => [event.seq, event.time]),
  )
  assert.deepEqual(copy.events[0].data, { id: 'env-source', keep: 'yes' })
  assert.equal(copy.header.cwd, decoyDir, 'the copy keeps the source cwd')
  assert.deepEqual(calls.resolvedPaths, [], 'attachment must not fall back to a cwd lookup')
  assert.deepEqual(calls.attached, [{ workspaceId: 'ws-source', sessionId: entry.sessionId }])
})

test('DSH 0.4 compact copy of a regrouped session keeps its source environment and attaches by workspace id', async (t) => {
  const root = await tempRoot(t, 'compact-env')
  const sourceId = 'session-compact-env'
  const paths = await makeSessionDir(root, sourceId)
  const sourceDir = join(root, 'source-workspace')
  await mkdir(sourceDir, { recursive: true })
  const decoyDir = join(root, 'cwd-decoy')
  await mkdir(decoyDir, { recursive: true })
  const trashDir = join(root, 'trash')
  const header = { version: 4, id: sourceId, cwd: decoyDir, createdAt: 4000 }
  const events = [
    { seq: 0, type: 'environment/change', time: 5, data: { id: 'env-stale', stale: true } },
    { seq: 1, type: 'turn/start', time: 10, data: { turn: 1 } },
    { seq: 2, type: 'step/start', time: 11, data: { turn: 1, step: 1 } },
    {
      seq: 3,
      type: 'user/message',
      time: 12,
      data: { id: 'm1', role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: 'hi' }] },
    },
    {
      seq: 4,
      type: 'assistant/message',
      time: 13,
      data: {
        turn: 1,
        step: 1,
        message: { id: 'm2', role: 'assistant', content: [{ type: 'text', text: 'hello' }] },
        stream: [],
      },
    },
    { seq: 5, type: 'step/end', time: 14, data: { turn: 1, step: 1 } },
    { seq: 6, type: 'turn/end', time: 15, data: { turn: 1, reason: { kind: 'completed' } } },
    { seq: 7, type: 'environment/change', time: 16, data: { id: 'env-source', keep: 'yes' } },
  ]
  const docs = new Map([[sourceId, { header, events: structuredClone(events) }]])
  const environments = new Map([
    ['env-source', { resources: [{ kind: 'dir', path: sourceDir }] }],
    ['env-default', { resources: [{ kind: 'dir', path: decoyDir }] }],
  ])
  const { ctx, calls } = makeMutationContext({
    docs,
    workspaces: [
      { id: 'ws-source', title: 'Source', defaultEnvironmentId: 'env-default', sessionIds: [sourceId] },
      { id: 'ws-cwd-decoy', title: 'Decoy', path: decoyDir },
    ],
    environments,
    snapshots: [{ header, location: { kind: 'jsonl', path: paths.logPath } }],
  })

  const result = await compressSessions(ctx, { sessionIds: [sourceId], mode: 'compact', trashDir })

  assert.equal(result.skipped.length, 0)
  assert.equal(result.compressed.length, 1)
  const entry = result.compressed[0]
  assert.equal(entry.sourceTrashed, true)
  const copy = docs.get(entry.sessionId)
  const environmentsInCopy = copy.events.filter((event) => event.type === 'environment/change')
  assert.equal(environmentsInCopy.length, 1, 'only the last environment/change survives compaction')
  assert.deepEqual(environmentsInCopy[0].data, { id: 'env-source', keep: 'yes' })
  assert.equal(environmentsInCopy[0].surfaceOp, undefined, 'environment/change is host-only')
  assert.ok(
    environmentsInCopy[0].seq < copy.events.find((event) => event.type === 'turn/start').seq,
    'the environment event is in the prelude before the first turn',
  )
  assert.ok(
    copy.events.some((event) => event.type === 'system/message'),
    'compact starts with its protected system head',
  )
  assert.equal(
    copy.events.find((event) => ['system/message', 'user/message', 'assistant/message'].includes(event.type)).type,
    'system/message',
  )
  assert.deepEqual(calls.resolvedPaths, [], 'attachment must not fall back to a cwd lookup')
  assert.deepEqual(calls.attached, [{ workspaceId: 'ws-source', sessionId: entry.sessionId }])
})

test('DSH 0.4 compress copy of an ungrouped session stays ungrouped instead of joining by cwd', async (t) => {
  const root = await tempRoot(t, 'compress-ungrouped')
  const decoyDir = join(root, 'cwd-decoy')
  const envDir = join(root, 'orphan-env')
  await mkdir(decoyDir, { recursive: true })
  await mkdir(envDir, { recursive: true })

  for (const mode of ['compressed', 'compact']) {
    const sourceId = `session-${mode}-ungrouped`
    const paths = await makeSessionDir(root, sourceId)
    const trashDir = join(root, `trash-${mode}`)
    const header = { version: 4, id: sourceId, cwd: decoyDir, createdAt: 5000 }
    const events = [
      { seq: 0, type: 'environment/change', time: 5, data: { id: 'env-orphan', keep: 'yes' } },
      { seq: 1, type: 'turn/start', time: 10, data: { turn: 1 } },
      { seq: 2, type: 'step/start', time: 11, data: { turn: 1, step: 1 } },
      {
        seq: 3,
        type: 'system/message',
        time: 12,
        data: {
          turn: 1,
          step: 1,
          message: {
            id: 'sys-head',
            role: 'system',
            source: { kind: 'system-prompt' },
            content: [{ type: 'text', text: 'system head' }],
          },
        },
        surfaceOp: 'append',
      },
      {
        seq: 4,
        type: 'user/message',
        time: 13,
        data: { id: 'm1', role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: 'hi' }] },
        surfaceOp: 'append',
      },
      {
        seq: 5,
        type: 'assistant/message',
        time: 14,
        data: {
          turn: 1,
          step: 1,
          message: {
            id: 'm2',
            role: 'assistant',
            source: { kind: 'model', provider: 'p', model: 'm' },
            content: [{ type: 'text', text: 'hello' }],
          },
          stream: [],
        },
        surfaceOp: 'append',
      },
      { seq: 6, type: 'step/end', time: 15, data: { turn: 1, step: 1 } },
      { seq: 7, type: 'turn/end', time: 16, data: { turn: 1, reason: { kind: 'completed' } } },
    ]
    const docs = new Map([[sourceId, { header, events: structuredClone(events) }]])
    const environments = new Map([['env-orphan', { resources: [{ kind: 'dir', path: envDir }] }]])
    const { ctx, calls } = makeMutationContext({
      docs,
      environments,
      workspaces: [{ id: 'ws-cwd-decoy', title: 'Decoy', path: decoyDir }],
      snapshots: [{ header, location: { kind: 'jsonl', path: paths.logPath } }],
    })

    const result = await compressSessions(ctx, { sessionIds: [sourceId], mode, trashDir })

    assert.equal(result.skipped.length, 0, mode)
    assert.equal(result.compressed.length, 1, mode)
    const entry = result.compressed[0]
    assert.equal(entry.sourceTrashed, true, mode)
    assert.deepEqual(calls.attached, [], `${mode}: the cwd must not group the ungrouped copy`)
    assert.deepEqual(calls.resolvedPaths, [], `${mode}: no path lookup may be attempted`)
    assert.equal(
      (await ctx.get('workspaceRegistry').list())[0].sessionIds.includes(entry.sessionId),
      false,
      `${mode}: the copy is not added to the workspace whose path matches its cwd`,
    )
    assert.ok(
      entry.warnings.some((warning) => warning.includes('未分组')),
      `${mode}: the ungrouped outcome is reported`,
    )
    const copy = docs.get(entry.sessionId)
    assert.deepEqual(copy.events.find((event) => event.type === 'environment/change')?.data, {
      id: 'env-orphan',
      keep: 'yes',
    })
  }
})
