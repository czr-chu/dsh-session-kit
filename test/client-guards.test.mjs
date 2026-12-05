import assert from 'node:assert/strict'
import test from 'node:test'

import { dangerBlocks } from '../src/client/guards.js'

test('archive and delete block only running sessions', () => {
  const sessions = [{ running: true }, { live: true }, { running: false }, { legacy: true }]
  assert.deepEqual(dangerBlocks(sessions, 'archive'), [{ reason: 'active', count: 1 }])
  assert.deepEqual(dangerBlocks(sessions, 'delete'), [{ reason: 'active', count: 1 }])
})

test('a resident-but-idle session does not block dangerous actions', () => {
  const sessions = [{ live: true, running: false }]
  for (const action of ['archive', 'delete', 'move', 'compress', 'workspace-archive']) {
    assert.deepEqual(dangerBlocks(sessions, action), [])
  }
})

test('move adds a legacy block on top of running', () => {
  const sessions = [{ running: true }, { legacy: true }, { legacy: true }]
  assert.deepEqual(dangerBlocks(sessions, 'move'), [
    { reason: 'active', count: 1 },
    { reason: 'legacy', count: 2 },
  ])
})

test('compress blocks running sessions and legacy formats', () => {
  const sessions = [{ running: true }, { live: true }, { legacy: true }, { legacy: false }]
  assert.deepEqual(dangerBlocks(sessions, 'compress'), [
    { reason: 'active', count: 1 },
    { reason: 'legacy', count: 1 },
  ])
})

test('legacy alone only blocks move and compress, not archive or delete', () => {
  const sessions = [{ legacy: true }]
  assert.deepEqual(dangerBlocks(sessions, 'archive'), [])
  assert.deepEqual(dangerBlocks(sessions, 'delete'), [])
  assert.deepEqual(dangerBlocks(sessions, 'move'), [{ reason: 'legacy', count: 1 }])
  assert.deepEqual(dangerBlocks(sessions, 'compress'), [{ reason: 'legacy', count: 1 }])
})

test('safe sessions and malformed input produce no blocks', () => {
  assert.deepEqual(dangerBlocks([{ running: false, live: false, legacy: false }], 'move'), [])
  assert.deepEqual(dangerBlocks([{ running: false, live: false, legacy: false }], 'compress'), [])
  assert.deepEqual(dangerBlocks([], 'workspace-archive'), [])
  assert.deepEqual(dangerBlocks(null, 'delete'), [])
  assert.deepEqual(dangerBlocks([null, 1, 'x'], 'delete'), [])
})
