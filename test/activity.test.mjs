import assert from 'node:assert/strict'
import test from 'node:test'

import { assertSessionInactive, sessionActivityKinds } from '../lib/activity.js'

/** Build a context exposing the waterfall and optional services. */
function context({ activity, waterfall = true, agent, throwWaterfall = false } = {}) {
  const services = new Map([['agents', { get: () => agent }]])
  const ctx = { get: (name) => services.get(name) }
  if (waterfall) {
    ctx.waterfall = async (event, input, next) => {
      if (throwWaterfall) throw new Error('waterfall unavailable')
      assert.equal(event, 'workspace/session-activity')
      assert.deepEqual(input, { sessionId: 'session-a' })
      return typeof activity === 'function' ? activity() : (activity ?? next())
    }
  }
  return ctx
}

test('sessionActivityKinds returns the distinct activity families', async () => {
  const kinds = await sessionActivityKinds(
    context({ activity: [{ kind: 'turn' }, { kind: 'job' }, { kind: 'turn' }] }),
    'session-a',
  )
  assert.deepEqual(kinds, ['turn', 'job'])
})

test('idle resident sessions are not blocked when the waterfall reports no activity', async () => {
  const ctx = context({ activity: [] })
  await assert.doesNotReject(assertSessionInactive(ctx, 'session-a', '删除'))
})

test('running work is refused with the activity families', async () => {
  const ctx = context({ activity: [{ kind: 'turn' }, { kind: 'subagent' }] })
  await assert.rejects(assertSessionInactive(ctx, 'session-a', '迁移'), (error) => {
    assert.equal(error.code, 'active')
    assert.match(error.message, /仍在活动（turn、subagent）/u)
    assert.match(error.message, /迁移/u)
    return true
  })
})

test('a missing waterfall falls back to the running Agent flag', async () => {
  const running = context({ waterfall: false, agent: { status: 'running' } })
  await assert.rejects(assertSessionInactive(running, 'session-a', '压缩'), /正在运行的代理/u)
  const idle = context({ waterfall: false, agent: { status: 'idle' } })
  await assert.doesNotReject(assertSessionInactive(idle, 'session-a', '压缩'))
})

test('a broken waterfall falls back to the Agent instead of allowing blindly', async () => {
  const running = context({ throwWaterfall: true, agent: { running: true } })
  await assert.rejects(assertSessionInactive(running, 'session-a', '删除'), /正在运行的代理/u)
})

test('a malformed non-array waterfall answer falls back to the Agent', async () => {
  const ctx = context({
    activity: undefined,
    agent: { status: 'running' },
  })
  // Simulate a provider returning a non-array instead of the default [].
  ctx.waterfall = async () => undefined
  await assert.rejects(assertSessionInactive(ctx, 'session-a', '删除'), /正在运行的代理/u)
})

test('an activity entry without a known kind still blocks', async () => {
  const ctx = context({ activity: [{ detail: 'opaque provider' }] })
  await assert.rejects(assertSessionInactive(ctx, 'session-a', '归档'), /仍在活动（unknown）/u)
})

test('the Agent flag still blocks when the waterfall reports no activity', async () => {
  const ctx = context({ activity: [], agent: { status: 'running' } })
  await assert.rejects(assertSessionInactive(ctx, 'session-a', '压缩'), /正在运行的代理/u)
})
