/**
 * Route- and tool-level tests for the workspace move surface
 * (`POST /session-kit/move` and the `move` tool action).
 *
 * `lib/move.js` is injected through the test-only third `apply` argument, so
 * these cases pin the request/response contract (confirm, destination choice,
 * explicit ids, forwarding the configured trash directory, error mapping)
 * without touching a real session store.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { apply, name } from '../index.js'
import { SessionPortFormatError } from '../lib/format.js'
import { resolveMoveMode } from '../lib/move.js'

/** Build a response object whose end() settles a promise. */
function makeResponse() {
  const res = {
    statusCode: 0,
    headers: {},
    body: undefined,
    writeHead(status, headers) {
      this.statusCode = status
      Object.assign(this.headers, headers ?? {})
    },
  }
  let resolveDone
  res.done = new Promise((resolve) => {
    resolveDone = resolve
  })
  res.end = (body) => {
    res.body = body
    resolveDone()
  }
  return res
}

/** One canned move result into an existing workspace. */
const OUTCOME = {
  mode: 'copy',
  regrouped: false,
  target: { workspaceId: 'ws-1', path: '/tmp/ws-1', title: 'Target' },
  moved: [{ sourceId: 'session-a', sessionId: 'session-b', sourceTrashed: true, eventCount: 2, warnings: [] }],
  skipped: [{ id: 'session-c', reason: 'active', message: '仍然是活动会话' }],
  warnings: [],
}

/** One canned membership-only move result into an existing workspace. */
const REGROUP_OUTCOME = {
  mode: 'regroup',
  regrouped: true,
  target: { workspaceId: 'ws-1', path: '/tmp/ws-1', title: 'Target' },
  moved: [{ sourceId: 'session-a', sessionId: 'session-a', regrouped: true, sourceTrashed: false }],
  skipped: [{ id: 'session-c', reason: 'active', message: '仍然是活动会话' }],
  warnings: [],
}

/** One canned move result into a workspace this request created. */
const CREATED_OUTCOME = {
  mode: 'copy',
  regrouped: false,
  target: { workspaceId: 'ws-new', path: '/tmp/new-ws', title: 'New WS', created: true },
  moved: [{ sourceId: 'session-a', sessionId: 'session-x', sourceTrashed: true, eventCount: 3, warnings: [] }],
  skipped: [],
  warnings: [],
}

/**
 * Create one Host-half harness with a mocked move module.
 * @param {object} [options] - behavior overrides.
 * @returns {object} harness.
 */
function createHarness(options = {}) {
  const state = { route: undefined, tool: undefined, rejection: undefined, calls: [] }
  const move = {
    resolveMoveMode,
    async moveSessions(ctx, moveOptions) {
      state.calls.push(['move', moveOptions])
      if (options.failure !== undefined) throw options.failure
      return options.outcome ?? (moveOptions.mode === 'regroup' ? REGROUP_OUTCOME : OUTCOME)
    },
  }
  const webServer = {
    register(route) {
      state.route = route
      return () => {}
    },
  }
  const tools = {
    register(definition) {
      state.tool = definition
      return () => {}
    },
  }
  const connection = { requestRejection: () => state.rejection }
  const sessions = {
    async detectFormatVersion() {
      return 4
    },
    servicesOf() {
      return {}
    },
    async listSessionEntries() {
      return []
    },
    async listWorkspaceEntries() {
      return []
    },
  }
  const services = new Map([
    ['tools', tools],
    ['webServer', webServer],
    ['connection', connection],
  ])
  const ctx = {
    get: (service) => services.get(service),
    inject(deps, callback) {
      if (deps.every((dep) => services.has(dep))) {
        callback({ get: (service) => services.get(service), effect: (fn) => fn() })
      }
      return () => {}
    },
    effect: (fn) => fn(),
  }
  const modules = { sessions }
  if (options.omitMove !== true) modules.move = move
  apply(ctx, options.config ?? {}, { modules })
  return {
    state,
    async call(req) {
      const res = makeResponse()
      state.route.handler(req, res)
      await res.done
      return res
    },
  }
}

/** Build one JSON request accepted by the prefix handler. */
function jsonRequest(method, path, payload) {
  const body = payload === undefined ? Buffer.alloc(0) : Buffer.from(JSON.stringify(payload), 'utf8')
  return {
    method,
    url: path,
    async *[Symbol.asyncIterator]() {
      yield body
    },
  }
}

/** Decode a JSON response body. */
function jsonBody(res) {
  return JSON.parse(Buffer.from(res.body).toString('utf8'))
}

test('POST /move requires confirm, a destination and explicit session ids', async () => {
  const harness = createHarness({ config: { trashDir: '/custom-trash' } })

  const unconfirmed = await harness.call(
    jsonRequest('POST', '/session-kit/move', { workspaceId: 'ws-1', sessionIds: ['session-a'] }),
  )
  assert.equal(unconfirmed.statusCode, 400)
  assert.equal(jsonBody(unconfirmed).code, 'confirm-required')

  const noWorkspace = await harness.call(
    jsonRequest('POST', '/session-kit/move', { sessionIds: ['session-a'], confirm: true }),
  )
  assert.equal(noWorkspace.statusCode, 400)
  assert.equal(jsonBody(noWorkspace).code, 'invalid-body')

  const noIds = await harness.call(jsonRequest('POST', '/session-kit/move', { workspaceId: 'ws-1', confirm: true }))
  assert.equal(noIds.statusCode, 400)
  assert.equal(jsonBody(noIds).code, 'invalid-argument')

  const allIds = await harness.call(
    jsonRequest('POST', '/session-kit/move', { workspaceId: 'ws-1', sessionIds: 'all', confirm: true }),
  )
  assert.equal(allIds.statusCode, 400)
  assert.equal(jsonBody(allIds).code, 'invalid-sessionIds')

  const res = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      mode: 'copy',
      workspaceId: 'ws-1',
      sessionIds: ['session-a'],
      confirm: true,
    }),
  )
  assert.equal(res.statusCode, 200)
  const body = jsonBody(res)
  assert.equal(body.ok, true)
  assert.equal(body.moved[0].sessionId, 'session-b')
  assert.deepEqual(harness.state.calls, [
    ['move', { sessionIds: ['session-a'], mode: 'copy', workspaceId: 'ws-1', trashDir: '/custom-trash' }],
  ])
})

test('POST /move creates a new workspace from newWorkspacePath/newWorkspaceTitle', async () => {
  const harness = createHarness({ outcome: CREATED_OUTCOME })

  const res = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      newWorkspacePath: '/tmp/new-ws',
      newWorkspaceTitle: 'New WS',
      sessionIds: ['session-a'],
      confirm: true,
    }),
  )
  assert.equal(res.statusCode, 200)
  const body = jsonBody(res)
  assert.equal(body.ok, true)
  assert.equal(body.target.created, true)
  assert.equal(body.target.path, '/tmp/new-ws')
  assert.deepEqual(harness.state.calls, [
    ['move', { sessionIds: ['session-a'], mode: 'copy', newWorkspace: { path: '/tmp/new-ws', title: 'New WS' } }],
  ])
})

test('POST /move omits an absent newWorkspaceTitle', async () => {
  const harness = createHarness({ outcome: CREATED_OUTCOME })
  const res = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      newWorkspacePath: '/tmp/new-ws',
      sessionIds: ['session-a'],
      confirm: true,
    }),
  )
  assert.equal(res.statusCode, 200)
  assert.deepEqual(harness.state.calls, [
    ['move', { sessionIds: ['session-a'], mode: 'copy', newWorkspace: { path: '/tmp/new-ws' } }],
  ])
})

test('POST /move refuses two destinations or a title without a path', async () => {
  const harness = createHarness()

  const both = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      workspaceId: 'ws-1',
      newWorkspacePath: '/tmp/new-ws',
      sessionIds: ['session-a'],
      confirm: true,
    }),
  )
  assert.equal(both.statusCode, 400)
  assert.equal(jsonBody(both).code, 'invalid-argument')

  const titleOnly = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      newWorkspaceTitle: 'New WS',
      sessionIds: ['session-a'],
      confirm: true,
    }),
  )
  assert.equal(titleOnly.statusCode, 400)
  assert.equal(jsonBody(titleOnly).code, 'invalid-body')

  const titleWithoutPath = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      workspaceId: 'ws-1',
      newWorkspaceTitle: 'New WS',
      sessionIds: ['session-a'],
      confirm: true,
    }),
  )
  assert.equal(titleWithoutPath.statusCode, 400)
  assert.equal(jsonBody(titleWithoutPath).code, 'invalid-argument')
  assert.equal(harness.state.calls.length, 0)
})

test('POST /move maps core failures to stable statuses', async () => {
  const cases = [
    ['workspace-exists', 400],
    ['invalid-argument', 400],
    ['workspace-not-found', 404],
    ['unavailable', 503],
  ]
  for (const [code, status] of cases) {
    const harness = createHarness({ failure: new SessionPortFormatError(code, `core says ${code}`) })
    const res = await harness.call(
      jsonRequest('POST', '/session-kit/move', {
        newWorkspacePath: '/tmp/new-ws',
        sessionIds: ['session-a'],
        confirm: true,
      }),
    )
    assert.equal(res.statusCode, status, code)
    assert.equal(jsonBody(res).code, code)
  }
})

test('POST /move answers 413 for an oversized request body', async () => {
  const harness = createHarness()
  const res = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      newWorkspacePath: '/tmp/new-ws',
      sessionIds: ['session-a'],
      confirm: true,
      padding: 'x'.repeat(1024 * 1024 + 1),
    }),
  )
  assert.equal(res.statusCode, 413)
  assert.equal(jsonBody(res).code, 'too-large')
  assert.equal(harness.state.calls.length, 0)
})

test('/move answers 503 without the module and 403 behind the fence', async () => {
  const missing = createHarness({ omitMove: true })
  const missingRes = await missing.call(
    jsonRequest('POST', '/session-kit/move', { workspaceId: 'ws-1', sessionIds: ['session-a'], confirm: true }),
  )
  assert.equal(missingRes.statusCode, 503)
  assert.equal(jsonBody(missingRes).code, 'unavailable')

  const fenced = createHarness()
  fenced.state.rejection = 403
  const fencedRes = await fenced.call(
    jsonRequest('POST', '/session-kit/move', { workspaceId: 'ws-1', sessionIds: ['session-a'], confirm: true }),
  )
  assert.equal(fencedRes.statusCode, 403)
  assert.equal(jsonBody(fencedRes).code, 'forbidden')
  assert.equal(fenced.state.calls.length, 0)
})

test('/info advertises the move and compress rewrite surfaces', async () => {
  const harness = createHarness()
  const res = await harness.call(jsonRequest('GET', '/session-kit/info'))
  assert.equal(res.statusCode, 200)
  const body = jsonBody(res)
  assert.equal(body.capabilities.move, true)
  assert.equal(body.capabilities.compress, true)
  assert.deepEqual(body.capabilities.compressModes, ['compact', 'compressed'])
  assert.equal(body.capabilities.destructiveSessionRewrite, true)
  assert.equal(body.move.newWorkspace, true)
  assert.match(body.compress.note, /compact/u)
  assert.match(body.compress.note, /compressed/u)
})

test('the tool exposes move and summarizes moved and skipped sessions', async () => {
  const harness = createHarness()
  const action = harness.state.tool.parameters.properties.action
  assert.ok(action.enum.includes('move'))
  assert.match(action.description, /move: by default change workspace membership/u)
  assert.match(harness.state.tool.description, /action=move/u)
  assert.match(
    harness.state.tool.parameters.properties.workspaceId.description,
    /move: an existing destination workspace/u,
  )
  assert.match(harness.state.tool.parameters.properties.confirm.description, /move: must be true/u)
  assert.match(harness.state.tool.parameters.properties.workspacePath.description, /NEW workspace/u)
  assert.match(harness.state.tool.parameters.properties.workspaceTitle.description, /workspacePath/u)
  assert.deepEqual(harness.state.tool.parameters.properties.mode.enum, [
    'full',
    'compact',
    'compressed',
    'regroup',
    'copy',
  ])
  assert.equal(harness.state.tool.parameters.properties.mode.type, 'string')
  assert.equal(harness.state.tool.parameters.properties.regroup.type, 'boolean')

  const text = await harness.state.tool.execute(
    { action: 'move', mode: 'copy', workspaceId: 'ws-1', sessionIds: ['session-a'], confirm: true },
    {},
  )
  assert.match(text, /目标工作区：Target（ws-1）→ \/tmp\/ws-1/u)
  assert.match(text, /复制到工作区（新 id）：成功 1 个，跳过 1 个/u)
  assert.match(text, /session-a → session-b/u)
  assert.match(text, /跳过 session-c：正在运行的会话/u)
})

test('the move tool forwards a new workspace path and marks the new registration', async () => {
  const harness = createHarness({ outcome: CREATED_OUTCOME })
  const text = await harness.state.tool.execute(
    {
      action: 'move',
      workspacePath: '/tmp/new-ws',
      workspaceTitle: 'New WS',
      sessionIds: ['session-a'],
      confirm: true,
    },
    {},
  )
  assert.match(text, /目标工作区：New WS（ws-new）→ \/tmp\/new-ws（本次新建工作区）/u)
  assert.match(text, /session-a → session-x/u)
  assert.deepEqual(harness.state.calls, [
    ['move', { sessionIds: ['session-a'], mode: 'copy', newWorkspace: { path: '/tmp/new-ws', title: 'New WS' } }],
  ])
})

test('the move tool refuses a missing confirm, workspace or ids', async () => {
  const harness = createHarness()
  await assert.rejects(
    () => harness.state.tool.execute({ action: 'move', workspaceId: 'ws-1', sessionIds: ['session-a'] }, {}),
    /move 需要 confirm:true/u,
  )
  await assert.rejects(
    () => harness.state.tool.execute({ action: 'move', sessionIds: ['session-a'], confirm: true }, {}),
    /move 需要 workspaceId/u,
  )
  await assert.rejects(
    () => harness.state.tool.execute({ action: 'move', workspaceId: 'ws-1', confirm: true }, {}),
    /move 需要 sessionIds/u,
  )
  await assert.rejects(
    () =>
      harness.state.tool.execute(
        { action: 'move', workspaceId: 'ws-1', workspacePath: '/tmp/new-ws', sessionIds: ['session-a'], confirm: true },
        {},
      ),
    /只能二选一/u,
  )
  await assert.rejects(
    () =>
      harness.state.tool.execute(
        { action: 'move', workspaceTitle: 'New WS', sessionIds: ['session-a'], confirm: true },
        {},
      ),
    /move 需要 workspaceId/u,
  )
  await assert.rejects(
    () =>
      harness.state.tool.execute(
        { action: 'move', workspaceId: 'ws-1', workspaceTitle: 'New WS', sessionIds: ['session-a'], confirm: true },
        {},
      ),
    /workspaceTitle 只能与 workspacePath 一起使用/u,
  )
  assert.equal(name, 'dsh-session-kit')
})

test('POST /move and the tool expose official membership regroup', async () => {
  const harness = createHarness({
    outcome: {
      target: { workspaceId: 'ws-1', path: '/tmp/ws-1', title: 'Target' },
      moved: [{ sourceId: 'session-a', sessionId: 'session-a', regrouped: true, sourceTrashed: false }],
      skipped: [],
      warnings: [],
      regrouped: true,
    },
  })
  const res = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      workspaceId: 'ws-1',
      sessionIds: ['session-a'],
      confirm: true,
      regroup: true,
    }),
  )
  assert.equal(res.statusCode, 200)
  assert.equal(harness.state.calls[0][1].mode, 'regroup')
  assert.equal(harness.state.tool.parameters.properties.regroup.type, 'boolean')

  const text = await harness.state.tool.execute(
    { action: 'move', workspaceId: 'ws-1', sessionIds: ['session-a'], confirm: true, regroup: true },
    {},
  )
  assert.match(text, /调整工作区归属（保留 id）/u)
  assert.match(text, /session-a 已调整到目标工作区/u)
})

test('an existing workspace destination defaults to membership change through route and tool', async () => {
  const harness = createHarness()
  const res = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      workspaceId: 'ws-1',
      sessionIds: ['session-a'],
      confirm: true,
    }),
  )
  assert.equal(res.statusCode, 200)
  assert.equal(harness.state.calls[0][1].mode, 'regroup')
  assert.equal(jsonBody(res).mode, 'regroup')

  const text = await harness.state.tool.execute(
    { action: 'move', workspaceId: 'ws-1', sessionIds: ['session-a'], confirm: true },
    {},
  )
  assert.equal(harness.state.calls[1][1].mode, 'regroup')
  assert.match(text, /调整工作区归属（保留 id）/u)
  assert.match(text, /session-a 已调整到目标工作区/u)
  assert.equal(harness.state.calls[1][1].mode, 'regroup')
})

test('route refuses new workspace membership mode and conflicting mode/regroup fields', async () => {
  const harness = createHarness({ outcome: CREATED_OUTCOME })
  const newRegroup = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      newWorkspacePath: '/tmp/new-ws',
      sessionIds: ['session-a'],
      confirm: true,
      mode: 'regroup',
    }),
  )
  assert.equal(newRegroup.statusCode, 400)
  assert.equal(jsonBody(newRegroup).code, 'invalid-argument')
  assert.match(jsonBody(newRegroup).message, /新建工作区目标只能使用复制模式/u)

  const conflict = await harness.call(
    jsonRequest('POST', '/session-kit/move', {
      workspaceId: 'ws-1',
      sessionIds: ['session-a'],
      confirm: true,
      mode: 'copy',
      regroup: true,
    }),
  )
  assert.equal(conflict.statusCode, 400)
  assert.equal(jsonBody(conflict).code, 'invalid-argument')
  assert.match(jsonBody(conflict).message, /冲突/u)
  assert.equal(harness.state.calls.length, 0)
})
