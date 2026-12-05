/**
 * dsh-session-kit — authoritative session activity checks.
 *
 * A "live" session is merely resident in the DSH process: opening a
 * conversation once keeps its Session in the in-memory store until the app
 * exits, even long after the conversation was closed. That is not activity.
 * DSH's own archive admission uses the `workspace/session-activity` waterfall,
 * which reports actual running work (agent turns, subagent descendants, jobs,
 * schedules). Dangerous file operations use the same waterfall so an idle
 * session that merely remains resident is not blocked forever.
 *
 * When the waterfall is unavailable (older hosts or unit-test fakes), the
 * helper falls back to the live Agent's running flag. A missing Agent means
 * idle.
 *
 * @module @deepseek-ai/dsh-session-kit/activity
 */

import { SessionPortFormatError } from './format.js'

const ACTIVITY_EVENT = 'workspace/session-activity'

/** Return the distinct activity family names from a waterfall result. */
function activityKinds(activity) {
  const kinds = []
  for (const entry of Array.isArray(activity) ? activity : []) {
    if (entry === null || typeof entry !== 'object') continue
    if (typeof entry.kind !== 'string' || entry.kind === '') continue
    if (!kinds.includes(entry.kind)) kinds.push(entry.kind)
  }
  return kinds
}

/**
 * Ask the Host's composed activity providers whether a session still runs.
 *
 * @param {object} ctx - plugin context; may expose Cordis `waterfall`.
 * @param {string} sessionId - session to inspect.
 * @returns {Promise<string[] | undefined>} activity kinds, or undefined when
 *   no waterfall is available (caller should use the Agent fallback).
 */
export async function sessionActivityKinds(ctx, sessionId) {
  const waterfall = ctx !== null && typeof ctx === 'object' ? ctx.waterfall : undefined
  if (typeof waterfall !== 'function') return undefined
  try {
    const activity = await waterfall.call(ctx, ACTIVITY_EVENT, { sessionId }, () => Promise.resolve([]))
    if (!Array.isArray(activity)) return undefined
    const kinds = activityKinds(activity)
    // A non-empty answer without a known family is still activity; never let a
    // malformed provider entry turn into "idle".
    if (activity.length > 0 && kinds.length === 0) kinds.push('unknown')
    return kinds
  } catch {
    return undefined
  }
}

/**
 * Refuse one dangerous file operation while the session still has running work.
 *
 * @param {object} ctx - plugin context.
 * @param {string} sessionId - session about to be archived, deleted, moved or compressed.
 * @param {string} action - Chinese verb used in the error message (e.g. 删除).
 * @returns {Promise<void>}
 * @throws {SessionPortFormatError} code `active` when any activity remains.
 */
export async function assertSessionInactive(ctx, sessionId, action) {
  const kinds = await sessionActivityKinds(ctx, sessionId)
  if (kinds !== undefined && kinds.length > 0) {
    throw new SessionPortFormatError(
      'active',
      `会话 ${sessionId} 仍在活动（${kinds.join('、')}），无法${action}；请先停止运行中的任务`,
    )
  }
  // Belt and braces: the waterfall is the official source, but an Agent that is
  // running must still block even if a provider is missing or returns an empty
  // list. An idle (or absent) Agent is not activity.
  const agents = typeof ctx?.get === 'function' ? ctx.get('agents') : undefined
  const agent = typeof agents?.get === 'function' ? agents.get(sessionId) : undefined
  if (agent !== null && agent !== undefined && (agent.status === 'running' || agent.running === true)) {
    throw new SessionPortFormatError('active', `会话 ${sessionId} 有正在运行的代理，无法${action}；请先停止它`)
  }
}
