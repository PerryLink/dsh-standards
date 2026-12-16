import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { formatMigrationText, loadDeprecations, scanDeprecations } from '../src/migrate.mjs'

function tempPackage(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-migrate-'))
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(dir, name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, content)
  }
  return dir
}

test('deprecation corpus has valid first-seen tags and compilable patterns', () => {
  const corpus = loadDeprecations()
  assert.equal(corpus.schema, 'dsh-deprecations/1')
  assert.equal(corpus.anchor.dsh, '0.3.0-rc.3')
  for (const entry of corpus.entries) {
    assert.match(entry.since, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, entry.id)
    assert.ok(entry.fix && entry.evidence, entry.id)
    assert.ok(['removed', 'renamed', 'deprecated', 'behavior'].includes(entry.kind), entry.id)
    if (entry.pattern) assert.doesNotThrow(() => new RegExp(entry.pattern, 'g'), entry.id)
  }
})

test('migration scan finds deprecated APIs and renamed packages without pretending to be a verdict', () => {
  const dir = tempPackage({
    'package.json': JSON.stringify({ name: 'stale', version: '1.0.0', dependencies: { '@deepseek-ai/dsh-tool-office': '^0.2.0' } }),
    'src/index.ts': 'const root = ctx.root\nconst schemas = ctx.tools.schemas()\nconst tools = ctx.tools.setExecutor(x)\n',
  })
  try {
    const report = scanDeprecations(dir)
    const ids = new Set(report.findings.map(item => item.id))
    assert.ok(ids.has('ctx-root'))
    assert.ok(ids.has('tools-schemas-definitions'))
    assert.ok(ids.has('tools-set-executor'))
    assert.ok(ids.has('package-tool-office'))
    for (const finding of report.findings) {
      assert.ok(finding.matches.length > 0)
      assert.ok(finding.matches[0].file && finding.matches[0].line)
    }
    assert.match(formatMigrationText(report), /advisory migration hints, not a FAIL\/WARN verdict/)
    assert.match(formatMigrationText(report), /ctx-root/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('migration scan of current code has no findings, and no package.json is not a false PASS', () => {
  const clean = tempPackage({ 'src/index.ts': "export function apply(ctx) { ctx.effect(() => () => {}, 'clean')\n}\n" })
  try {
    const report = scanDeprecations(clean)
    assert.deepEqual(report.findings, [])
    assert.equal(report.subject, null)
  } finally {
    fs.rmSync(clean, { recursive: true, force: true })
  }
})
