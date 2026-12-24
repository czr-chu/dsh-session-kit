/**
 * Pure dangerous-action policy shared by the browser panel and its tests.
 *
 * The panel reads `running`, `live` and `legacy` from `GET /session-kit/list`.
 * Only a running agent counts as active. `live` means the Session is resident
 * in the DSH process (it was opened at some point); DSH keeps such Sessions in
 * memory until the app exits, so treating that as activity blocks idle
 * conversations forever. The backend uses the same rule: the
 * `workspace/session-activity` waterfall, not the in-memory store. Legacy rows
 * block compress because a rewrite requires the current event format; a
 * membership-only move does not read or rewrite the log, so it can regroup a
 * legacy Session (copy move may still skip it in the backend). These blocks
 * only keep the controls honest before a request is
 * sent; no block ever stops an agent.
 */

/** @typedef {{ reason: 'active' | 'legacy', count: number }} DangerBlock */

/**
 * @param {Array<{running?: boolean, live?: boolean, legacy?: boolean}>} sessions
 * @param {'archive' | 'delete' | 'move' | 'compress' | 'workspace-archive'} action
 * @returns {DangerBlock[]}
 */
export function dangerBlocks(sessions, action) {
  const list = Array.isArray(sessions) ? sessions : []
  const active = list.filter(
    (session) => session !== null && typeof session === 'object' && session.running === true,
  ).length
  const legacy = list.filter(
    (session) => session !== null && typeof session === 'object' && session.legacy === true,
  ).length
  const blocks = []
  if (active > 0) blocks.push({ reason: 'active', count: active })
  if (action === 'compress' && legacy > 0) blocks.push({ reason: 'legacy', count: legacy })
  return blocks
}
