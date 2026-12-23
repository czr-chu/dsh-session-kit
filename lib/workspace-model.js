/**
 * DSH workspace model compatibility helpers.
 *
 * DSH 0.4 moved a workspace's directories into an environment owned by the
 * workspace (`workspace.defaultEnvironmentId`); the old `workspace.path` field
 * is gone. DSH 0.2/0.3 workspaces expose a single `.path` directly. These
 * helpers keep the plugin's file-facing features working with both shapes while
 * preferring the official 0.4 environment API.
 *
 * @module dsh-session-kit/workspace-model
 */

/**
 * Registry/id spelling shared by Workspace entities and client views.
 * @param {object | undefined} workspace - workspace entity or view.
 * @returns {string | undefined} workspace id.
 */
export function workspaceIdOf(workspace) {
  const id = workspace?.id ?? workspace?.workspaceId;
  return typeof id === 'string' && id !== '' ? id : undefined;
}

/**
 * Read the ordered directory resources of one environment id.
 * @param {object | undefined} registry - workspace registry.
 * @param {string | undefined} environmentId - environment id.
 * @returns {Array<{kind: 'dir', path: string}>} valid directory resources.
 */
export function environmentResources(registry, environmentId) {
  if (typeof environmentId !== 'string' || environmentId === '') return [];
  try {
    const environment = registry?.environments?.get?.(environmentId);
    if (!Array.isArray(environment?.resources)) return [];
    const resources = [];
    for (const resource of environment.resources) {
      if (resource === null || typeof resource !== 'object') continue;
      if (resource.kind !== 'dir' || typeof resource.path !== 'string' || resource.path === '') continue;
      resources.push({ kind: 'dir', path: resource.path });
    }
    return resources;
  } catch {
    return [];
  }
}

/**
 * Read the directories a workspace environment owns.
 *
 * On 0.4, `registry.environments.get(workspace.defaultEnvironmentId)` is the
 * authoritative source and preserves order (the first directory is the main
 * one). Older DSH workspaces have exactly one directory in `workspace.path`.
 * @param {object | undefined} registry - workspace registry.
 * @param {object | undefined} workspace - workspace entity.
 * @returns {Array<{kind: 'dir', path: string}>} valid directory resources.
 */
export function workspaceResources(registry, workspace) {
  const environmentId = workspace?.defaultEnvironmentId;
  const resources = environmentResources(registry, environmentId);
  if (resources.length > 0) return resources;
  if (typeof workspace?.path === 'string' && workspace.path !== '') {
    return [{ kind: 'dir', path: workspace.path }];
  }
  return [];
}

/**
 * Resolve the directory new sessions in a workspace start in.
 * @param {object | undefined} registry - workspace registry.
 * @param {object | undefined} workspace - workspace entity.
 * @returns {string | undefined} main directory path.
 */
export function workspaceMainDirectory(registry, workspace) {
  const environmentId = workspace?.defaultEnvironmentId;
  if (typeof environmentId === 'string' && environmentId !== '') {
    try {
      if (typeof registry?.environments?.mainDirectory === 'function') {
        const path = registry.environments.mainDirectory(environmentId);
        if (typeof path === 'string' && path !== '') return path;
      }
    } catch {
      // Fall through to the resources/legacy path.
    }
  }
  return workspaceResources(registry, workspace)[0]?.path;
}

/**
 * All directories a workspace can work in, main first.
 * @param {object | undefined} registry - workspace registry.
 * @param {object | undefined} workspace - workspace entity.
 * @returns {string[]} valid directory paths.
 */
export function workspaceDirectories(registry, workspace) {
  return workspaceResources(registry, workspace).map((resource) => resource.path);
}
