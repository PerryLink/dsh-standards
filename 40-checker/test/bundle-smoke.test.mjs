import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SMOKE = path.join(HERE, '..', 'scripts', 'bundle-smoke.mjs')
const NAME = '@dsh-fixtures/target-row'

// A minimal host stand-in. It records whether the loader's config-project
// fallback (the path a host without node-addon-require-builtin uses) can
// resolve the target package, and reports the two target rows ACTIVE only when
// it can. That is the regression this smoke harness must keep working on a
// machine where --bare cannot reach Node's internal loader.
const HOST = `
import fs from 'node:fs'
import path from 'node:path'
const targetName = ${JSON.stringify(NAME)}
const baseRow = { id: 'base-row', name: 'cordis:base' }
function rowsOf(layers) {
  const rows = []
  for (const layer of layers) for (const patch of layer) {
    if (Array.isArray(patch.insert)) rows.push(...patch.insert)
  }
  return rows
}
export function loadOverlayPatches(binName, file) {
  if (file.endsWith('base.patch.yml')) return [{ insert: [baseRow] }]
  return [{ insert: [
    { id: 'target-row-1', name: targetName },
    { id: 'target-row-2', name: targetName },
  ] }]
}
export function composeEntries(layers) { return rowsOf(layers) }
export function getDshRuntimeVersion() { return '0.3.0-rc.3' }
export function evaluatePluginCompatibility() { return undefined }
export async function boot(binName, config, patches) {
  const scope = path.dirname(config)
  let resolvable = false
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(scope, 'package.json'), 'utf8'))
    if (pkg && fs.existsSync(path.join(scope, 'node_modules', ...targetName.split('/')))) resolvable = true
  } catch { /* no project scope, or no linked package */ }
  const entries = rowsOf([patches]).map((row) => ({
    id: 'include:' + row.id,
    name: row.name,
    fiber: { state: row.name === targetName ? (resolvable ? 2 : null) : 2 },
    disabled: false,
  }))
  return { loader: { entries: () => entries }, dispose: async () => {} }
}
`

function writeFiles(dir, files) {
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true })
    fs.writeFileSync(path.join(dir, name), content)
  }
}

function linkPackage(farm, pkgDir) {
  const [scope, name] = NAME.split('/')
  const parent = path.join(farm, 'node_modules', scope)
  fs.mkdirSync(parent, { recursive: true })
  fs.symlinkSync(pkgDir, path.join(parent, name), process.platform === 'win32' ? 'junction' : 'dir')
}

function setup({ linkInFarm = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-bundle-smoke-test-'))
  const pkg = path.join(dir, 'pkg')
  const farm = path.join(dir, 'farm')
  fs.mkdirSync(path.join(farm, 'node_modules'), { recursive: true })
  writeFiles(dir, {
    'host.mjs': HOST,
    'base.patch.yml': '- insert:\n    - id: base-row\n      name: cordis:base\n',
    'pkg/package.json': JSON.stringify({
      name: NAME,
      version: '1.0.0',
      type: 'module',
      main: './index.mjs',
      exports: { '.': './index.mjs' },
      dsh: { manifestVersion: 1, kind: 'bundle', bundle: { patch: './cordis.patch.yml' }, capabilities: [], labels: [] },
    }, null, 2),
    'pkg/cordis.patch.yml': '- insert:\n    - id: target-row-1\n      name: "@dsh-fixtures/target-row"\n',
    'pkg/index.mjs': `export const name = 'target-row'\nexport function apply() {}\n`,
  })
  if (linkInFarm) linkPackage(farm, pkg)
  return {
    dir, pkg, farm,
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true }),
  }
}

function runSmoke({ pkg, farm, bare = true }) {
  const args = [SMOKE, '--package', pkg, '--host', path.join(path.dirname(pkg), 'host.mjs'),
    '--base', path.join(path.dirname(pkg), 'base.patch.yml'), '--json', '--timeout', '10000']
  if (bare) args.push('--bare', farm)
  const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30_000 })
  let report = null
  try { report = JSON.parse(run.stdout) } catch { /* asserted below */ }
  return { ...run, report }
}

test('bundle-smoke: the config-project fallback resolves target rows from --bare', () => {
  const fixture = setup()
  try {
    const run = runSmoke(fixture)
    assert.equal(run.status, 0, `${run.stderr}\n${run.stdout}`)
    assert.ok(run.report, run.stderr)
    assert.equal(run.report.g1.targetRows, 2)
    assert.deepEqual(run.report.g3.rows.map(row => row.id).sort(), ['include:target-row-1', 'include:target-row-2'])
    assert.equal(run.report.g3.active, 2)
    assert.equal(run.report.g3.state, 'verified')
  } finally {
    fixture.cleanup()
  }
})

test('bundle-smoke: without --bare the package under test is linked into the scope', () => {
  const fixture = setup({ linkInFarm: false })
  try {
    const run = runSmoke({ ...fixture, bare: false })
    assert.equal(run.status, 0, `${run.stderr}\n${run.stdout}`)
    assert.equal(run.report?.g3.state, 'verified')
    assert.equal(run.report?.g3.active, 2)
  } finally {
    fixture.cleanup()
  }
})

test('bundle-smoke: a target package missing from the farm stays partial, never verified', () => {
  const fixture = setup({ linkInFarm: false })
  try {
    const run = runSmoke(fixture)
    assert.equal(run.status, 2, `${run.stderr}\n${run.stdout}`)
    assert.equal(run.report?.g3.state, 'partial')
    assert.equal(run.report?.g3.rows.length, 2)
    assert.equal(run.report?.g3.active, 0)
  } finally {
    fixture.cleanup()
  }
})
