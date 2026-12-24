import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import {
  WORKSPACE_ARCHIVE_KIND,
  WORKSPACE_ARCHIVE_RECORD,
  archiveWorkspace,
  listWorkspaceArchives,
  restoreWorkspace,
} from '../lib/workspace-archive.js'

function makeWorkspace(options) {
  const workspace = {
    id: options.id,
    path: options.path,
    title: options.title ?? 'Demo',
    ...(options.defaultEnvironmentId === undefined ? {} : { defaultEnvironmentId: options.defaultEnvironmentId }),
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    sessionIds: options.sessionIds ?? [],
    async setTitle(title) {
      workspace.title = title
    },
    async attachSession(id) {
      if (options.attachError?.[id] !== undefined) throw new Error(options.attachError[id])
      if (!workspace.sessionIds.includes(id)) workspace.sessionIds.unshift(id)
    },
    async detachSession(id) {
      workspace.sessionIds = workspace.sessionIds.filter((entry) => entry !== id)
    },
  }
  return workspace
}

function makeContext(options = {}) {
  const workspaces = options.workspaces ?? []
  const environments = options.environments
  const archived = new Set(options.archived ?? [])
  const pinned = new Set(options.pinned ?? [])
  const calls = []
  const registry = {
    get(id) {
      return workspaces.find((workspace) => workspace.id === id)
    },
    async list() {
      return [...workspaces]
    },
    async create(path, title) {
      const environmentId = environments === undefined ? undefined : `restored-env-${workspaces.length + 1}`
      if (environments !== undefined) {
        environments.set(environmentId, { resources: [{ kind: 'dir', path }] })
      }
      const workspace = makeWorkspace({
        id: `restored-${workspaces.length + 1}`,
        path,
        title,
        sessionIds: [],
        attachError: options.attachError,
        ...(environmentId === undefined ? {} : { defaultEnvironmentId: environmentId }),
      })
      workspaces.unshift(workspace)
      calls.push(['create', workspace.id, path, title])
      return workspace
    },
    async delete(id) {
      const index = workspaces.findIndex((workspace) => workspace.id === id)
      if (index < 0) return false
      const [removed] = workspaces.splice(index, 1)
      if (environments !== undefined && removed.defaultEnvironmentId !== undefined) {
        environments.delete(removed.defaultEnvironmentId)
      }
      calls.push(['delete', id])
      return true
    },
    ...(options.archiveAllSessions === true
      ? {
          async archiveAllSessions(workspaceId) {
            calls.push(['archiveAllSessions', workspaceId])
            const workspace = workspaces.find((entry) => entry.id === workspaceId)
            const newly = []
            for (const id of workspace?.sessionIds ?? []) {
              if (archived.has(id)) continue
              if (options.active?.includes(id)) {
                const error = new Error(`cannot archive session '${id}': the session is active (turn)`)
                error.name = 'WorkspaceActiveSessionsError'
                throw error
              }
              archived.add(id)
              pinned.delete(id)
              newly.push(id)
            }
            return newly
          },
        }
      : {}),
    async archiveSession(id) {
      calls.push(['archive', id])
      if (options.active?.includes(id)) {
        const error = new Error(`cannot archive session '${id}': the session is active (turn)`)
        error.name = 'WorkspaceActiveSessionError'
        throw error
      }
      archived.add(id)
      pinned.delete(id)
    },
    async unarchiveSession(id) {
      calls.push(['unarchive', id])
      archived.delete(id)
    },
    async pinSession(id) {
      calls.push(['pin', id])
      if (archived.has(id)) throw new Error('cannot pin an archived session')
      pinned.add(id)
    },
    async resolveByPath(path) {
      calls.push(['resolveByPath', path])
      return workspaces.find(
        (workspace) =>
          workspace.path === path || environments?.get(workspace.defaultEnvironmentId)?.resources?.[0]?.path === path,
      )
    },
    async findByMainDirectory(path) {
      calls.push(['findByMainDirectory', path])
      return workspaces.filter(
        (workspace) =>
          workspace.path === path || environments?.get(workspace.defaultEnvironmentId)?.resources?.[0]?.path === path,
      )
    },
    async insertBefore(id, beforeId) {
      calls.push(['insertBefore', id, beforeId])
    },
    get archivedSessionIds() {
      return [...archived]
    },
    get pinnedSessionIds() {
      return [...pinned]
    },
    ...(environments === undefined
      ? {}
      : {
          environments: {
            get(id) {
              return environments.get(id)
            },
            mainDirectory(id) {
              return environments.get(id)?.resources?.[0]?.path
            },
            async setResources(id, resources) {
              const environment = environments.get(id)
              if (environment === undefined) throw new Error('unknown environment')
              if (options.setResourcesError !== undefined) {
                calls.push(['setResourcesFailed', id])
                throw new Error(options.setResourcesError)
              }
              environment.resources = resources
              calls.push(['setResources', id, resources])
              return environment
            },
          },
        }),
  }
  const ctx = {
    get: (name) =>
      name === 'workspaceRegistry' ? registry : name === 'sessionPersistence' ? options.sessionPersistence : undefined,
  }
  return { ctx, registry, workspaces, archived, pinned, calls }
}

async function makeRoot(t) {
  const root = await mkdtemp(join(tmpdir(), 'dsh-workspace-archive-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const workspaceDir = join(root, 'project')
  await mkdir(workspaceDir, { recursive: true })
  await writeFile(join(workspaceDir, 'README.md'), 'keep me\n')
  const archiveRoot = join(root, 'archives')
  return { root, workspaceDir, archiveRoot }
}

test('archives every attached session, records the workspace, and removes only the registration', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const workspace = makeWorkspace({
    id: 'ws-a',
    path: workspaceDir,
    title: 'Project A',
    sessionIds: ['s1', 's2'],
  })
  const { ctx, workspaces, archived, pinned, calls } = makeContext({
    workspaces: [workspace],
    archived: ['s2'],
    pinned: ['s1'],
  })

  const result = await archiveWorkspace(ctx, {
    workspaceId: 'ws-a',
    confirm: true,
    archiveRoot,
  })

  assert.equal(result.workspaceRemoved, true)
  assert.equal(result.archivedCount, 1)
  assert.equal(result.alreadyArchivedCount, 1)
  assert.match(result.archive.archiveId, /^.*-ws-a-/)
  assert.equal(workspaces.length, 0)
  assert.deepEqual([...archived].sort(), ['s1', 's2'])
  assert.deepEqual([...pinned], [])
  assert.deepEqual(
    calls.filter((call) => call[0] === 'delete'),
    [['delete', 'ws-a']],
  )
  assert.deepEqual((await readdir(archiveRoot)).length, 1)

  const dirs = await readdir(archiveRoot)
  const record = JSON.parse(await readFile(join(archiveRoot, dirs[0], WORKSPACE_ARCHIVE_RECORD), 'utf8'))
  assert.equal(record.kind, WORKSPACE_ARCHIVE_KIND)
  assert.equal(record.workspace.path, workspaceDir)
  assert.deepEqual(
    record.sessions.map((entry) => [entry.id, entry.archived, entry.pinned]),
    [
      ['s1', false, true],
      ['s2', true, false],
    ],
  )
  assert.equal(await readFile(join(workspaceDir, 'README.md'), 'utf8'), 'keep me\n')
})

test('an active session aborts the archive, rolls back earlier sessions, and keeps the workspace', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const workspace = makeWorkspace({
    id: 'ws-active',
    path: workspaceDir,
    sessionIds: ['idle', 'busy'],
  })
  const { ctx, workspaces, archived, calls } = makeContext({
    workspaces: [workspace],
    active: ['busy'],
  })

  await assert.rejects(
    archiveWorkspace(ctx, { workspaceId: 'ws-active', confirm: true, archiveRoot }),
    (error) => error.code === 'active' && /活动会话/.test(error.message),
  )

  assert.equal(workspaces.length, 1)
  assert.deepEqual([...archived], [])
  assert.deepEqual(
    calls.filter((call) => call[0] === 'archive'),
    [
      ['archive', 'idle'],
      ['archive', 'busy'],
    ],
  )
  assert.deepEqual(
    calls.filter((call) => call[0] === 'unarchive'),
    [['unarchive', 'idle']],
  )
  assert.equal((await readdir(archiveRoot).catch(() => [])).length, 0)
})

test('restore recreates the workspace, reattaches sessions, unpins only what it archived, and clears the record', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const workspace = makeWorkspace({
    id: 'ws-restore',
    path: workspaceDir,
    title: 'Restore Me',
    sessionIds: ['plain', 'already', 'pinned'],
  })
  const archivedSetup = makeContext({
    workspaces: [workspace],
    archived: ['already'],
    pinned: ['pinned'],
  })
  await archiveWorkspace(archivedSetup.ctx, {
    workspaceId: 'ws-restore',
    confirm: true,
    archiveRoot,
  })
  const archiveId = (await readdir(archiveRoot))[0]

  const restored = makeContext({ workspaces: [], archived: ['already'] })
  const result = await restoreWorkspace(restored.ctx, { archiveId, archiveRoot })

  assert.equal(result.completed, true)
  assert.equal(result.workspace.reused, false)
  assert.equal(result.workspace.path, workspaceDir)
  assert.equal(restored.workspaces.length, 1)
  assert.equal(restored.workspaces[0].title, 'Restore Me')
  assert.deepEqual([...restored.archived], ['already'])
  assert.deepEqual([...restored.pinned], ['pinned'])
  assert.deepEqual(result.skipped, [])
  assert.deepEqual(
    restored.calls.filter((call) => call[0] === 'unarchive').map((call) => call[1]),
    ['plain', 'pinned'],
  )
  assert.deepEqual(
    restored.calls.filter((call) => call[0] === 'pin').map((call) => call[1]),
    ['pinned'],
  )
  assert.equal((await readdir(archiveRoot).catch(() => [])).length, 0)
})

test('restore keeps the record when the project directory is missing', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const workspace = makeWorkspace({ id: 'ws-missing', path: workspaceDir, sessionIds: [] })
  const setup = makeContext({ workspaces: [workspace] })
  await archiveWorkspace(setup.ctx, { workspaceId: 'ws-missing', confirm: true, archiveRoot })
  const archiveId = (await readdir(archiveRoot))[0]
  await rm(workspaceDir, { recursive: true, force: true })

  await assert.rejects(
    restoreWorkspace(makeContext().ctx, { archiveId, archiveRoot }),
    (error) => error.code === 'workspace-not-found' && /目录不存在/.test(error.message),
  )
  assert.equal((await readdir(archiveRoot)).length, 1)
})

test('a partial restore keeps the record with pending sessions', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const workspace = makeWorkspace({ id: 'ws-partial', path: workspaceDir, sessionIds: ['ok', 'bad'] })
  const setup = makeContext({ workspaces: [workspace] })
  await archiveWorkspace(setup.ctx, { workspaceId: 'ws-partial', confirm: true, archiveRoot })
  const archiveId = (await readdir(archiveRoot))[0]

  const restored = makeContext({ attachError: { bad: 'cwd does not resolve' } })
  const result = await restoreWorkspace(restored.ctx, { archiveId, archiveRoot })

  assert.equal(result.completed, false)
  assert.deepEqual(result.pendingSessionIds, ['bad'])
  assert.equal(result.skipped.length, 1)
  assert.equal(result.skipped[0].reason, 'attach-failed')
  const record = JSON.parse(await readFile(join(archiveRoot, archiveId, WORKSPACE_ARCHIVE_RECORD), 'utf8'))
  assert.deepEqual(record.pendingSessionIds, ['bad'])
  assert.equal(typeof record.restoredAt, 'string')
})

test('lists archives newest first and reports malformed records', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const workspace = makeWorkspace({ id: 'ws-list', path: workspaceDir, sessionIds: [] })
  const setup = makeContext({ workspaces: [workspace] })
  await archiveWorkspace(setup.ctx, { workspaceId: 'ws-list', confirm: true, archiveRoot })
  await mkdir(join(archiveRoot, 'broken'), { recursive: true })

  const listed = await listWorkspaceArchives(setup.ctx, { archiveRoot })
  assert.equal(listed.archives.length, 1)
  assert.equal(listed.archives[0].workspace.title, 'Demo')
  assert.equal(listed.archives[0].sessionCount, 0)
  assert.equal(listed.warnings.length, 1)
})

test('DSH 0.4 workspace archive uses archiveAllSessions and restores environment resources', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const extraDir = join(workspaceDir, '..', 'extra')
  await mkdir(extraDir, { recursive: true })
  const environments = new Map([
    [
      'env-a',
      {
        resources: [
          { kind: 'dir', path: workspaceDir },
          { kind: 'dir', path: extraDir },
        ],
      },
    ],
  ])
  const workspace = makeWorkspace({
    id: 'ws-env',
    defaultEnvironmentId: 'env-a',
    title: 'Environment Project',
    sessionIds: ['s1'],
  })
  const setup = makeContext({
    workspaces: [workspace],
    environments,
    archiveAllSessions: true,
  })
  const archived = await archiveWorkspace(setup.ctx, {
    workspaceId: 'ws-env',
    confirm: true,
    archiveRoot,
  })
  assert.equal(archived.workspaceRemoved, true)
  assert.equal(archived.archivedCount, 1)
  assert.deepEqual(
    setup.calls.filter((call) => call[0] === 'archiveAllSessions'),
    [['archiveAllSessions', 'ws-env']],
  )
  assert.equal(environments.size, 0)

  const archiveId = (await readdir(archiveRoot))[0]
  const restoredEnvironments = new Map()
  const restored = makeContext({ workspaces: [], environments: restoredEnvironments })
  const result = await restoreWorkspace(restored.ctx, { archiveId, archiveRoot })
  assert.equal(result.completed, true)
  assert.equal(result.workspace.path, workspaceDir)
  const environment = restoredEnvironments.get(restored.workspaces[0].defaultEnvironmentId)
  assert.deepEqual(environment.resources, [
    { kind: 'dir', path: workspaceDir },
    { kind: 'dir', path: extraDir },
  ])
  assert.deepEqual(restored.calls.filter((call) => call[0] === 'setResources').length, 1)
  assert.equal(result.workspace.resources.length, 2)
  assert.equal(
    result.warnings.some((warning) => warning.includes('environment/change')),
    true,
  )
})

test('archive records a workspace whose main directory is missing, while restore still requires it', async (t) => {
  const { root, archiveRoot } = await makeRoot(t)
  const missingDir = join(root, 'gone')
  const workspace = makeWorkspace({
    id: 'ws-gone',
    path: missingDir,
    title: 'Gone Project',
    sessionIds: ['s1'],
  })
  const { ctx, workspaces } = makeContext({ workspaces: [workspace] })

  const result = await archiveWorkspace(ctx, { workspaceId: 'ws-gone', confirm: true, archiveRoot })

  assert.equal(result.workspaceRemoved, true)
  assert.equal(result.archivedCount, 1)
  assert.equal(workspaces.length, 0)
  const archiveId = (await readdir(archiveRoot))[0]
  const record = JSON.parse(await readFile(join(archiveRoot, archiveId, WORKSPACE_ARCHIVE_RECORD), 'utf8'))
  assert.equal(record.workspace.path, missingDir)
  assert.equal(record.workspace.id, 'ws-gone')

  await assert.rejects(
    restoreWorkspace(makeContext().ctx, { archiveId, archiveRoot }),
    (error) => error.code === 'workspace-not-found' && /目录不存在/.test(error.message),
  )
  assert.equal((await readdir(archiveRoot)).length, 1)
})

test('restore refuses an ambiguous main directory without touching either workspace', async (t) => {
  const { root, workspaceDir, archiveRoot } = await makeRoot(t)
  const extraDir = join(root, 'extra')
  await mkdir(extraDir, { recursive: true })
  const recordedResources = [
    { kind: 'dir', path: workspaceDir },
    { kind: 'dir', path: extraDir },
  ]
  const setup = makeContext({
    workspaces: [
      makeWorkspace({
        id: 'ws-original',
        defaultEnvironmentId: 'env-original',
        title: 'Original',
        sessionIds: ['s1'],
      }),
    ],
    environments: new Map([['env-original', { resources: recordedResources }]]),
  })
  await archiveWorkspace(setup.ctx, { workspaceId: 'ws-original', confirm: true, archiveRoot })
  const archiveId = (await readdir(archiveRoot))[0]

  const restoredEnvironments = new Map([
    [
      'env-keep-a',
      {
        resources: [
          { kind: 'dir', path: workspaceDir },
          { kind: 'dir', path: extraDir },
        ],
      },
    ],
    ['env-keep-b', { resources: [{ kind: 'dir', path: workspaceDir }] }],
  ])
  const first = makeWorkspace({ id: 'ws-shared-a', defaultEnvironmentId: 'env-keep-a', title: 'Keep A' })
  const second = makeWorkspace({ id: 'ws-shared-b', defaultEnvironmentId: 'env-keep-b', title: 'Keep B' })
  const restored = makeContext({ workspaces: [first, second], environments: restoredEnvironments })

  await assert.rejects(restoreWorkspace(restored.ctx, { archiveId, archiveRoot }), (error) => {
    assert.equal(error.code, 'workspace-ambiguous')
    assert.match(error.message, /2 个工作区/u)
    assert.match(error.message, /无法确定/u)
    return true
  })

  assert.equal(restored.workspaces.length, 2)
  assert.equal(first.title, 'Keep A')
  assert.equal(second.title, 'Keep B')
  assert.deepEqual(restoredEnvironments.get('env-keep-a').resources, recordedResources)
  assert.deepEqual(restoredEnvironments.get('env-keep-b').resources, [{ kind: 'dir', path: workspaceDir }])
  assert.deepEqual(
    restored.calls.filter((call) =>
      ['create', 'setResources', 'setResourcesFailed', 'unarchive', 'pin'].includes(call[0]),
    ),
    [],
  )
  assert.equal(
    restored.calls.some((call) => call[0] === 'resolveByPath'),
    false,
    'first-match resolveByPath is not used',
  )
  assert.equal(restored.archived.has('s1'), false)
  assert.equal(await readFile(join(workspaceDir, 'README.md'), 'utf8'), 'keep me\n')
  assert.equal((await readdir(archiveRoot)).length, 1, 'the archive record stays for a later retry')
})

test('restore counts list matches when findByMainDirectory is unavailable and still refuses ambiguity', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const setup = makeContext({
    workspaces: [makeWorkspace({ id: 'ws-list-shared', path: workspaceDir, title: 'Archived', sessionIds: [] })],
  })
  await archiveWorkspace(setup.ctx, { workspaceId: 'ws-list-shared', confirm: true, archiveRoot })
  const archiveId = (await readdir(archiveRoot))[0]

  const first = makeWorkspace({ id: 'ws-keep-a', path: workspaceDir, title: 'Keep A' })
  const second = makeWorkspace({ id: 'ws-keep-b', path: workspaceDir, title: 'Keep B' })
  const restored = makeContext({ workspaces: [first, second] })
  delete restored.registry.findByMainDirectory

  await assert.rejects(restoreWorkspace(restored.ctx, { archiveId, archiveRoot }), (error) => {
    assert.equal(error.code, 'workspace-ambiguous')
    assert.match(error.message, /2 个工作区/u)
    return true
  })

  assert.equal(first.title, 'Keep A')
  assert.equal(second.title, 'Keep B')
  assert.equal(restored.workspaces.length, 2)
  assert.deepEqual(
    restored.calls.filter((call) => call[0] === 'create' || call[0] === 'resolveByPath'),
    [],
  )
  assert.equal((await readdir(archiveRoot)).length, 1)
})

test('restore reuses an exact id match even when another workspace shares the main directory', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const setup = makeContext({
    workspaces: [makeWorkspace({ id: 'ws-exact', path: workspaceDir, title: 'Archived Title', sessionIds: [] })],
  })
  await archiveWorkspace(setup.ctx, { workspaceId: 'ws-exact', confirm: true, archiveRoot })
  const archiveId = (await readdir(archiveRoot))[0]

  const exact = makeWorkspace({ id: 'ws-exact', path: workspaceDir, title: 'Old Title' })
  const other = makeWorkspace({ id: 'ws-other', path: workspaceDir, title: 'Other Title' })
  const restored = makeContext({ workspaces: [exact, other] })

  const result = await restoreWorkspace(restored.ctx, { archiveId, archiveRoot })

  assert.equal(result.completed, true)
  assert.equal(result.workspace.reused, true)
  assert.equal(result.workspace.workspaceId, 'ws-exact')
  assert.equal(exact.title, 'Archived Title')
  assert.equal(other.title, 'Other Title', 'the other workspace is left untouched')
  assert.equal(restored.workspaces.length, 2)
  assert.deepEqual(
    restored.calls.filter((call) => call[0] === 'create' || call[0] === 'resolveByPath'),
    [],
  )
  assert.equal((await readdir(archiveRoot).catch(() => [])).length, 0)
})

test('restore keeps the archive partial while a recorded environment directory is missing, then completes after it returns', async (t) => {
  const { root, workspaceDir, archiveRoot } = await makeRoot(t)
  const extraDir = join(root, 'extra')
  await mkdir(extraDir, { recursive: true })
  const recordedResources = [
    { kind: 'dir', path: workspaceDir },
    { kind: 'dir', path: extraDir },
  ]
  const workspace = makeWorkspace({
    id: 'ws-env-missing',
    defaultEnvironmentId: 'env-missing',
    title: 'Env Missing',
    sessionIds: ['s1'],
  })
  const setup = makeContext({
    workspaces: [workspace],
    environments: new Map([['env-missing', { resources: recordedResources }]]),
    archiveAllSessions: true,
  })
  await archiveWorkspace(setup.ctx, { workspaceId: 'ws-env-missing', confirm: true, archiveRoot })
  const archiveId = (await readdir(archiveRoot))[0]
  await rm(extraDir, { recursive: true, force: true })

  const restoredEnvironments = new Map()
  const restored = makeContext({ workspaces: [], environments: restoredEnvironments })
  const first = await restoreWorkspace(restored.ctx, { archiveId, archiveRoot })

  assert.equal(first.completed, false)
  assert.deepEqual(first.pendingSessionIds, [])
  assert.deepEqual(first.pendingResourcePaths, [extraDir])
  assert.deepEqual(first.restored, ['s1'])
  assert.equal(
    first.warnings.some((warning) => warning.includes('环境目录不存在') && warning.includes(extraDir)),
    true,
  )
  const restoredWorkspace = restored.workspaces[0]
  assert.equal(restoredWorkspace.sessionIds.includes('s1'), true, 'the session still attaches')
  const environment = restoredEnvironments.get(restoredWorkspace.defaultEnvironmentId)
  assert.deepEqual(
    environment.resources,
    [{ kind: 'dir', path: workspaceDir }],
    'only the existing directory is replayed',
  )
  const kept = JSON.parse(await readFile(join(archiveRoot, archiveId, WORKSPACE_ARCHIVE_RECORD), 'utf8'))
  assert.deepEqual(kept.pendingResourcePaths, [extraDir])
  assert.deepEqual(kept.pendingSessionIds, [])
  assert.equal(typeof kept.restoredAt, 'string')
  const listed = await listWorkspaceArchives(restored.ctx, { archiveRoot })
  assert.equal(listed.archives[0].status, 'partial')
  assert.deepEqual(listed.archives[0].pendingResourcePaths, [extraDir])
  assert.deepEqual(listed.archives[0].pendingSessionIds, [])

  await mkdir(extraDir, { recursive: true })
  const retry = await restoreWorkspace(restored.ctx, { archiveId, archiveRoot })
  assert.equal(retry.completed, true)
  assert.equal(retry.workspace.reused, true)
  assert.deepEqual(retry.restored, ['s1'])
  assert.deepEqual(environment.resources, recordedResources)
  assert.equal((await readdir(archiveRoot).catch(() => [])).length, 0)
})

test('restore keeps the archive partial when replaying environment resources fails', async (t) => {
  const { root, workspaceDir, archiveRoot } = await makeRoot(t)
  const extraDir = join(root, 'extra')
  await mkdir(extraDir, { recursive: true })
  const recordedResources = [
    { kind: 'dir', path: workspaceDir },
    { kind: 'dir', path: extraDir },
  ]
  const setup = makeContext({
    workspaces: [
      makeWorkspace({
        id: 'ws-env-failed',
        defaultEnvironmentId: 'env-failed',
        title: 'Env Failed',
        sessionIds: [],
      }),
    ],
    environments: new Map([['env-failed', { resources: recordedResources }]]),
  })
  await archiveWorkspace(setup.ctx, { workspaceId: 'ws-env-failed', confirm: true, archiveRoot })
  const archiveId = (await readdir(archiveRoot))[0]

  const restoredEnvironments = new Map()
  const restored = makeContext({
    workspaces: [],
    environments: restoredEnvironments,
    setResourcesError: 'environment write failed',
  })
  const result = await restoreWorkspace(restored.ctx, { archiveId, archiveRoot })

  assert.equal(result.completed, false)
  assert.deepEqual(result.pendingSessionIds, [])
  assert.deepEqual(result.pendingResourcePaths, [workspaceDir, extraDir])
  assert.equal(
    result.warnings.some(
      (warning) => warning.includes('恢复工作区环境目录失败') && warning.includes('environment write failed'),
    ),
    true,
  )
  const environment = restoredEnvironments.get(restored.workspaces[0].defaultEnvironmentId)
  assert.deepEqual(
    environment.resources,
    [{ kind: 'dir', path: workspaceDir }],
    'a failed replay leaves only the main directory created with the workspace',
  )
  const kept = JSON.parse(await readFile(join(archiveRoot, archiveId, WORKSPACE_ARCHIVE_RECORD), 'utf8'))
  assert.deepEqual(kept.pendingResourcePaths, [workspaceDir, extraDir])
  const listed = await listWorkspaceArchives(restored.ctx, { archiveRoot })
  assert.equal(listed.archives[0].status, 'partial')
})

test('archive refuses when an outside session still follows the workspace default environment', async (t) => {
  const { workspaceDir, archiveRoot } = await makeRoot(t)
  const workspace = makeWorkspace({
    id: 'ws-a',
    path: workspaceDir,
    title: 'Project A',
    defaultEnvironmentId: 'env-a',
    sessionIds: ['s1'],
  })
  const persistence = {
    async list() {
      return [{ header: { id: 's1' } }, { header: { id: 's2' } }]
    },
    async open(id) {
      return {
        header: { id },
        async read() {
          return {
            events:
              id === 's2'
                ? [{ type: 'environment/change', data: { id: 'env-a' } }]
                : [{ type: 'environment/change', data: { id: 'env-a' } }],
          }
        },
        async close() {},
      }
    },
  }
  const { ctx, workspaces, calls } = makeContext({ workspaces: [workspace], sessionPersistence: persistence })
  await assert.rejects(archiveWorkspace(ctx, { workspaceId: 'ws-a', confirm: true, archiveRoot }), (error) => {
    assert.equal(error.code, 'environment-in-use')
    assert.match(error.message, /env-a/u)
    assert.match(error.message, /s2/u)
    return true
  })
  assert.equal(workspaces.length, 1, 'the workspace registration stays in place')
  assert.deepEqual(calls, [], 'nothing is archived or deleted when an outside session still uses the environment')
})
