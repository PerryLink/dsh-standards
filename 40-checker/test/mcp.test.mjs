import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkMcpBundle, extractMcpEntries, formatMcpText } from '../src/mcp.mjs'

function writeBundle(patch) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-mcp-'))
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
    name: '@acme/mcp-bundle', version: '1.0.0', dsh: { bundle: { patch: './cordis.patch.yml' } },
  }))
  fs.writeFileSync(path.join(dir, 'cordis.patch.yml'), patch)
  return dir
}

test('mcp: valid stdio and streamable-http rows are recognized', () => {
  const dir = writeBundle("- insert:\n    - id: mcp-web\n      name: '@deepseek-ai/dsh-mcp-client'\n      config:\n        serverName: web\n        transport: streamable-http\n        url: https://example.invalid/mcp\n    - id: mcp-files\n      name: '@deepseek-ai/dsh-mcp-client'\n      config:\n        serverName: files\n        transport: stdio\n        command: npx\n        args: ['-y', '@modelcontextprotocol/server-filesystem']\n")
  try {
    const report = checkMcpBundle(dir)
    assert.equal(report.schema, 'mcp-bundle/1')
    assert.equal(report.summary.valid, 2)
    assert.equal(report.summary.invalid, 0)
    assert.equal(report.conclusion.status, 'shape-pass')
    assert.equal(report.conclusion.runtime, 'not-run')
    assert.match(formatMcpText(report), /runtime not-run/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('mcp: duplicate names, bad transport and inline secrets are reported', () => {
  const dir = writeBundle("- insert:\n    - id: mcp-a\n      name: '@deepseek-ai/dsh-mcp-client'\n      config:\n        serverName: dup\n        transport: stdio\n        command: npx\n        env:\n          GITHUB_TOKEN: ghp_literal\n    - id: mcp-b\n      name: '@deepseek-ai/dsh-mcp-client'\n      config:\n        serverName: dup\n        transport: websocket\n")
  try {
    const report = checkMcpBundle(dir)
    assert.equal(report.summary.invalid, 2)
    const detail = report.entries.map(entry => entry.reasons.join(' ')).join('\n')
    assert.match(detail, /duplicate MCP serverName/)
    assert.match(detail, /transport/)
    assert.match(detail, /inline secret/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('mcp: a non-bundle input is unreadable', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-mcp-plain-'))
  try {
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'plain', version: '1.0.0' }))
    const report = checkMcpBundle(dir)
    assert.equal(report.conclusion.status, 'unreadable')
    assert.equal(report.entries.length, 0)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
  assert.deepEqual(extractMcpEntries('name: other\n'), [])
})
