import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkProfile, formatProfileText, patchRowNames } from '../src/profile.mjs'

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

function profileFixture({ bundles = ['@acme/a'], nodeModules = true, patch = '- insert:\n    - id: demo\n      name: some-plugin\n', engine = '^0.3.0-rc.3' } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-profile-'))
  write(path.join(dir, 'package.json'), JSON.stringify({
    name: 'dsh-profile-demo',
    private: true,
    dependencies: { '@acme/a': '1.0.0' },
    dsh: { profile: { bundles } },
  }, null, 2))
  if (patch !== null) write(path.join(dir, 'cordis.patch.yml'), patch)
  if (nodeModules) {
    write(path.join(dir, 'node_modules', '@acme', 'a', 'package.json'), JSON.stringify({
      name: '@acme/a',
      version: '1.0.0',
      engines: { dsh: engine },
      dependencies: { 'some-plugin': '1.0.0' },
      dsh: { bundle: { patch: './cordis.patch.yml' } },
    }, null, 2))
    write(path.join(dir, 'node_modules', '@acme', 'a', 'cordis.patch.yml'), '- insert:\n    - id: demo\n      name: some-plugin\n')
  }
  return dir
}

test('profile: structural bundle list, patch resolution, rows and target compatibility', () => {
  const dir = profileFixture()
  try {
    const report = checkProfile(dir, { targetHost: '0.3.0-rc.3' })
    assert.equal(report.schema, 'profile-conformance/1')
    assert.equal(report.targetHost.version, '0.3.0-rc.3')
    assert.equal(report.conclusion.status, 'structural-pass')
    assert.equal(report.conclusion.runtime, 'not-run')
    assert.equal(report.summary.fail, 0)
    assert.ok(report.layers[0].rows.some(row => row.name === 'some-plugin'))
    assert.match(formatProfileText(report), /runtime=not-run/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('profile: missing node_modules is not-run, never a fabricated structural pass', () => {
  const dir = profileFixture({ nodeModules: false })
  try {
    const report = checkProfile(dir)
    assert.equal(report.summary.fail, 0)
    assert.ok(report.checks.some(check => check.id === 'P-3' && check.result === 'not-run'))
    assert.ok(report.checks.some(check => check.id === 'P-8' && check.result === 'not-run'))
    assert.equal(report.conclusion.status, 'structural-incomplete')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('profile: range, duplicate rows, empty profile patch and malformed exemptions are reported', () => {
  const dir = profileFixture({ engine: '>=0.2.2-0 <0.3.0-0', patch: '# only a comment\n' })
  try {
    write(path.join(dir, 'node_modules', '@acme', 'b', 'package.json'), JSON.stringify({
      name: '@acme/b', version: '1.0.0', dependencies: { 'some-plugin': '1.0.0' }, dsh: { bundle: { patch: './cordis.patch.yml' } },
    }))
    write(path.join(dir, 'node_modules', '@acme', 'b', 'cordis.patch.yml'), '- insert:\n    - id: other\n      name: some-plugin\n')
    write(path.join(dir, 'package.json'), JSON.stringify({
      name: 'dsh-profile-demo', private: true, dependencies: { '@acme/a': '1.0.0', '@acme/b': '1.0.0' },
      dsh: { profile: { bundles: ['@acme/a', '@acme/b'] } },
    }))
    write(path.join(dir, 'compatibility.json'), '{ not json')
    const report = checkProfile(dir, { targetHost: '0.3.0-rc.3' })
    assert.ok(report.checks.some(check => check.id === 'P-4' && check.result === 'warn'))
    assert.ok(report.checks.some(check => check.id === 'P-5' && /some-plugin/.test(check.detail)))
    assert.ok(report.checks.some(check => check.id === 'P-6' && check.result === 'fail'))
    assert.ok(report.checks.some(check => check.id === 'P-7' && check.result === 'warn'))
    assert.equal(report.conclusion.status, 'structural-fail')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('profile: missing manifest and patch parser shape are explicit', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-profile-empty-'))
  try {
    const report = checkProfile(dir)
    assert.equal(report.conclusion.status, 'structural-fail')
    assert.match(report.checks[0].detail, /cannot read package\.json/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
  assert.deepEqual(patchRowNames('- insert:\n    - id: demo\n      name: some-plugin\n'), [{ id: 'demo', name: 'some-plugin', line: 3 }])
})
