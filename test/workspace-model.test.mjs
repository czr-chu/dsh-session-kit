import assert from 'node:assert/strict'
import test from 'node:test'

import {
  environmentResources,
  workspaceDirectories,
  workspaceIdOf,
  workspaceMainDirectory,
  workspaceResources,
} from '../lib/workspace-model.js'

test('legacy workspaces keep using the single path field', () => {
  const workspace = { id: 'ws-legacy', path: '/work/project' }
  const registry = {}
  assert.equal(workspaceIdOf(workspace), 'ws-legacy')
  assert.deepEqual(workspaceResources(registry, workspace), [{ kind: 'dir', path: '/work/project' }])
  assert.equal(workspaceMainDirectory(registry, workspace), '/work/project')
  assert.deepEqual(workspaceDirectories(registry, workspace), ['/work/project'])
})

test('DSH 0.4 environments provide the ordered directory resources', () => {
  const environment = {
    resources: [
      { kind: 'dir', path: '/work/main' },
      { kind: 'dir', path: '/work/extra' },
    ],
  }
  const registry = {
    environments: {
      get(id) {
        return id === 'env-1' ? environment : undefined
      },
      mainDirectory(id) {
        return id === 'env-1' ? '/work/main' : undefined
      },
    },
  }
  const workspace = { id: 'ws-1', defaultEnvironmentId: 'env-1', path: '/stale' }
  assert.deepEqual(workspaceResources(registry, workspace), environment.resources)
  assert.equal(workspaceMainDirectory(registry, workspace), '/work/main')
  assert.deepEqual(workspaceDirectories(registry, workspace), ['/work/main', '/work/extra'])
})

test('client workspace views still resolve by workspaceId and path', () => {
  const view = { workspaceId: 'ws-view', defaultEnvironmentId: 'env-view', path: '/view/main' }
  assert.equal(workspaceIdOf(view), 'ws-view')
  assert.equal(workspaceMainDirectory({}, view), '/view/main')
})

test('environmentResources reads one environment by id and tolerates missing registries', () => {
  const env = {
    resources: [
      { kind: 'dir', path: '/env/main' },
      { kind: 'file', path: '/skip' },
    ],
  }
  const registry = { environments: { get: (id) => (id === 'env-1' ? env : undefined) } }
  assert.deepEqual(environmentResources(registry, 'env-1'), [{ kind: 'dir', path: '/env/main' }])
  assert.deepEqual(environmentResources(registry, 'missing'), [])
  assert.deepEqual(environmentResources(undefined, 'env-1'), [])
})
