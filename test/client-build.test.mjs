import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const bundle = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
const map = JSON.parse(readFileSync(new URL('../lib/client.js.map', import.meta.url), 'utf8'))
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

test('the committed client bundle uses the official closure-factory handoff', () => {
  assert.match(bundle, /^window\.__ModuleLoader__\.load\(\{/)
  assert.match(bundle, /id: "dsh-session-kit"/)
  assert.match(bundle, /factory: \(require\) => \{/)
  assert.match(bundle, /return module\.exports;/)
  assert.equal(manifest.exports['./client'], './lib/client.js')
})

test('the client bundle carries the CSS Modules style injection', () => {
  assert.match(bundle, /data-plugin-css/)
  assert.match(bundle, /tag\.dataset\.plugin = "dsh-session-kit"/)
  assert.equal(map.file, 'client.js')
  assert.ok(map.sources.includes('../src/client/index.js'))
})

test('the client artifact does not embed build-machine absolute paths', () => {
  const artifacts = [bundle, JSON.stringify(map.sources), ...(map.sourcesContent ?? [])]
  for (const text of artifacts) {
    assert.doesNotMatch(text, /\/home\/[A-Za-z0-9._-]+\//)
    assert.doesNotMatch(text, /[A-Za-z]:\\\\Users\\\\/i)
  }
})

test('tools panel tabs and dangerous-action guards stay wired', () => {
  const source = readFileSync(new URL('../src/client/index.js', import.meta.url), 'utf8')
  assert.match(source, /const \[toolsTab, setToolsTab\]/)
  assert.match(source, /styles\.toolsTabs/)
  assert.match(source, /toolsTab === 'workspaces'/)
  assert.match(source, /function dangerMessages\(/)
  assert.match(source, /function refuseDangerous\(/)
  assert.match(source, /refuseDangerous\(target\.sessionIds, 'workspace-archive'\)/)
  assert.match(source, /styles\.selectionGuard/)
  assert.match(source, /panel\.guardActive/)
})

test('workspace selects use the normalized workspace options helper', () => {
  const source = readFileSync(new URL('../src/client/index.js', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /workspaceSelectOptions/)
  assert.match(source, /const workspaceOptions = catalog\.workspaces\s*\n\s*\.filter\(/)
  assert.ok((source.match(/\.\.\.workspaceOptions/g) ?? []).length >= 3)
  assert.doesNotMatch(bundle, /workspaceSelectOptions/)
})

test('the move flow is membership-first and keeps copy relocation explicit', () => {
  const source = readFileSync(new URL('../src/client/index.js', import.meta.url), 'utf8')
  assert.match(source, /const \[moveMode, setMoveMode\] = React\.useState\('regroup'\)/)
  assert.match(source, /const moveRegroup = moveMode === 'regroup'/)
  assert.match(source, /setMoveMode\(moveWorkspaces\.length > 0 \? 'regroup' : 'copy'\)/)
  assert.match(source, /moveModeCard\('regroup', 'panel\.moveModeRegroup'\)/)
  assert.match(source, /moveModeCard\('copy', 'panel\.moveModeCopy'\)/)
  assert.match(source, /tr\(moveRegroup \? 'panel\.moveRegroupHint' : 'panel\.moveCopyHint'\)/)
  assert.match(source, /danger: !moveRegroup/)
  assert.match(source, /tr\(moveRegroup \? 'panel\.moveConfirmRegroup' : 'panel\.moveConfirm'\)/)
  assert.doesNotMatch(source, /checked: moveRegroup/, 'membership mode must not use the copy-mode checkbox')
  assert.doesNotMatch(source, /panel\.moveRegroupLabel/)
})

test('workspace labels preserve folders and disambiguate duplicate title/path choices', () => {
  const source = readFileSync(new URL('../src/client/index.js', import.meta.url), 'utf8')
  assert.match(source, /defaultEnvironmentId: pickString\(record\.defaultEnvironmentId\)/)
  assert.match(source, /function workspaceChoiceLabel\(workspace, allWorkspaces = \[\]\)/)
  assert.match(
    source,
    /ambiguous \? `\$\{withFolders\} · \$\{shortWorkspaceId\(workspace\.workspaceId\)\}` : withFolders/,
  )
  assert.match(source, /group\.folders\.length > 1/)
  assert.match(source, /panel\.moreFolders/)
  assert.doesNotMatch(source, /Live sessions, subagent transcripts/)
})

test('workspace restore client forwards pending resource paths to the partial notice', () => {
  const source = readFileSync(new URL('../src/client/index.js', import.meta.url), 'utf8')
  assert.match(source, /pendingResourcePaths: Array\.isArray\(payload\.pendingResourcePaths\)/)
  assert.match(source, /result\.pendingResourcePaths\.length > 0/)
  assert.match(source, /panel\.workspaceArchiveRestoreResourcePartial/)
})
