import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { scanAnchors } from '../scripts/repo-anchor-check.mjs'

function initHost() {
  const host = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-anchor-host-'))
  const run = (...args) => execFileSync('git', ['-C', host, ...args], { encoding: 'utf8' }).trim()
  run('init', '-q')
  run('config', 'user.name', 'Test')
  run('config', 'user.email', 'test@example.invalid')
  return { host, run }
}

test('repo-anchor semantic mode matches a symbol and reports a moved/changed symbol as advisory', () => {
  const { host, run } = initHost()
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-anchor-doc-'))
  try {
    fs.mkdirSync(path.join(host, 'src'))
    fs.writeFileSync(path.join(host, 'src', 'a.ts'), 'export function foo() {}\n')
    run('add', '.')
    run('commit', '-qm', 'one')
    const first = run('rev-parse', 'HEAD')
    fs.writeFileSync(path.join(root, 'doc.md'), '- `REPO/src/a.ts:1` — `foo` symbol.\n')
    const matched = scanAnchors({ host, commit: first, files: ['doc.md'], root, semantic: true })
    assert.equal(matched.docs[0].entries[0].semantic.status, 'matched')
    assert.equal(matched.semanticSummary.matched, 1)

    fs.writeFileSync(path.join(host, 'src', 'a.ts'), 'export function bar() {}\n')
    run('add', '.')
    run('commit', '-qm', 'two')
    const second = run('rev-parse', 'HEAD')
    const changed = scanAnchors({ host, commit: second, files: ['doc.md'], root, semantic: true })
    assert.equal(changed.docs[0].entries[0].semantic.status, 'mismatch')
    assert.equal(changed.drifts, 0, 'a semantic mismatch is advisory, not a structural drift')
  } finally {
    fs.rmSync(host, { recursive: true, force: true })
    fs.rmSync(root, { recursive: true, force: true })
  }
})
