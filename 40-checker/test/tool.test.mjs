import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkToolRegistrations, formatToolText } from '../src/tool.mjs'

function packageDir(files, manifest = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-tool-'))
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: '@acme/tool-plugin', version: '1.0.0', ...manifest }))
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(dir, name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, content)
  }
  return dir
}

test('tool: visible object-literal registration keys and capability declarations are checked', () => {
  const dir = packageDir({
    'index.ts': "export function apply(ctx) {\n  ctx.tools.register({ name: 'hello', description: 'hi', parameters: { type: 'object' }, output: { schema: {}, render() { return [] } }, execute: async () => null })\n  ctx.commands.register({ name: 'files', description: 'Use staged files', handler: () => ({ kind: 'success' }) })\n}\n",
  }, { dsh: { capabilities: ['tools:register', 'commands:register'] } })
  try {
    const report = checkToolRegistrations(dir)
    assert.equal(report.summary.tools, 1)
    assert.equal(report.summary.commands, 1)
    assert.equal(report.summary.valid, 2)
    assert.equal(report.summary.warn, 0)
    assert.match(formatToolText(report), /required object keys visible/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('tool: missing output/execute and undeclared capabilities warn; non-literal is not-checked', () => {
  const dir = packageDir({
    'index.ts': "export function apply(ctx, definition) {\n  ctx.tools.register({ name: 'missing', description: 'x', parameters: {} })\n  ctx.tools.register(definition)\n  ctx.commands.register({ name: 'cmd' })\n}\n",
  })
  try {
    const report = checkToolRegistrations(dir)
    assert.ok(report.tools.some(item => item.status === 'warn' && /output/.test(item.reasons.join(' ')) && /execute/.test(item.reasons.join(' '))))
    assert.ok(report.tools.some(item => item.status === 'not-checked' && /not an object literal/.test(item.reasons.join(' '))))
    assert.ok(report.commands.some(item => item.status === 'warn' && /handler/.test(item.reasons.join(' '))))
    assert.ok(report.capabilityWarnings.some(item => /tools:register/.test(item)))
    assert.ok(report.capabilityWarnings.some(item => /commands:register/.test(item)))
    assert.equal(report.conclusion.status, 'shape-warn')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
