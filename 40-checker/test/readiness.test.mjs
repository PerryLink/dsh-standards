import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { buildUpgradeReadiness, formatReadinessText, loadQueue } from '../src/readiness.mjs'

function packageDir(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-readiness-'))
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(dir, name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, content)
  }
  return dir
}

test('readiness queue is a test plan and the static view reports the 0.3 target honestly', () => {
  const queue = loadQueue()
  assert.equal(queue.schema, 'dsh-upgrade-queue/1')
  assert.ok(queue.queue.includes('0.3.0-rc.3'))
  const manifest = { name: 'old-band', version: '1.0.0', engines: { dsh: '>=0.2.2-0 <0.3.0-0' } }
  const report = buildUpgradeReadiness(manifest, { targetHost: '0.3.0-rc.3' })
  assert.equal(report.schema, 'upgrade-readiness/1')
  assert.equal(report.target.status, 'not-admitted')
  assert.equal(report.conclusion.status, 'target-not-admitted')
  assert.equal(report.conclusion.runtime, 'not-run')
  assert.ok(report.queue.some(row => row.version === '0.2.2-rc.3' && row.status === 'admitted-unverified'))
  assert.match(formatReadinessText(report), /admitted-unverified/)
})

test('readiness separates declared evidence from admission and includes migration findings', () => {
  const dir = packageDir({
    'package.json': JSON.stringify({
      name: 'target-present',
      version: '1.0.0',
      engines: { dsh: '^0.3.0-rc.3' },
      dshWorkshop: { compatibility: { dshVersions: ['0.3.0-rc.3'] } },
    }),
  })
  try {
    fs.writeFileSync(path.join(dir, 'index.ts'), 'const old = ctx.root\n')
    const report = buildUpgradeReadiness({ name: 'target-present', version: '1.0.0', engines: { dsh: '^0.3.0-rc.3' }, dshWorkshop: { compatibility: { dshVersions: ['0.3.0-rc.3'] } } }, { dir, targetHost: '0.3.0-rc.3' })
    assert.equal(report.target.status, 'admitted-with-evidence')
    assert.equal(report.conclusion.status, 'target-admitted-with-evidence')
    assert.ok(report.migration.findings.some(finding => finding.id === 'ctx-root'))
    assert.equal(report.summary.migrationFindings, report.migration.findings.length)
    assert.match(formatReadinessText(report), /migration finding/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('no declaration is unconstrained, not silently excluded', () => {
  const report = buildUpgradeReadiness({ name: 'unconstrained', version: '1.0.0' })
  assert.equal(report.declared, null)
  assert.equal(report.target.status, 'admitted-unverified')
  assert.equal(report.summary.admitted, report.queue.length)
  assert.equal(report.summary.notAdmitted, 0)
})
