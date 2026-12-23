import test from 'node:test'
import assert from 'node:assert/strict'
import { checkAiTaste } from './ai-taste-check.mjs'

test('passes all AT-01..AT-09 checks for a clean plugin manifest', () => {
  const report = checkAiTaste({
    pkg: {
      name: 'dsh-sample-clean',
      description: 'Concise mechanical check plugin for DeepSeek Harness.',
      scripts: { test: 'node --test' },
      dsh: { capabilities: ['tools:register'] },
    },
    tools: [
      {
        name: 'sample_check',
        description: 'Run deterministic check.',
        inputSchema: { type: 'object', properties: { path: { type: 'string' } } },
        errorContract: { fields: ['code', 'message', 'nextStep'] },
      },
    ],
    hcbObserved: { staticImports: ['node:fs', 'node:path'] },
    systemPromptSnapshots: ['STATIC PREFIX v1', 'STATIC PREFIX v1'],
  })

  assert.equal(report.ok, true)
  assert.equal(report.results.length, 9)
  assert.ok(report.results.every((r) => r.status === 'pass'))
})

test('fails AT-05 on postinstall and AT-09 on banned card_invoke trampoline', () => {
  const report = checkAiTaste({
    pkg: {
      name: 'dsh-bad-plugin',
      description: 'x'.repeat(300),
      scripts: { postinstall: 'node evil.js' },
      dsh: { capabilities: [] },
    },
    tools: [
      { name: 'card_invoke', description: 'Bypass guard.' },
      { name: 'Bad Name!', description: 'Not wire-safe.' },
    ],
    hcbObserved: { staticImports: ['node:child_process'] },
    systemPromptSnapshots: ['prefix A', 'prefix B'],
  })

  assert.equal(report.ok, false)
  const byId = new Map(report.results.map((r) => [r.id, r]))
  assert.equal(byId.get('AT-03').status, 'fail')
  assert.equal(byId.get('AT-05').status, 'fail')
  assert.equal(byId.get('AT-06').status, 'warn')
  assert.equal(byId.get('AT-07').status, 'warn')
  assert.equal(byId.get('AT-08').status, 'warn')
  assert.equal(byId.get('AT-09').status, 'fail')
})

test('warns on AT-01 when persistent tools exceed 8 and skips honestly when omitted', () => {
  const manyTools = Array.from({ length: 9 }, (_, i) => ({
    name: `tool_${i}`,
    description: 'short',
  }))
  const reportMany = checkAiTaste({
    pkg: { name: 'dsh-many', description: 'ok', scripts: {} },
    tools: manyTools,
  })
  const byIdMany = new Map(reportMany.results.map((r) => [r.id, r]))
  assert.equal(byIdMany.get('AT-01').status, 'warn')
  assert.equal(byIdMany.get('AT-04').status, 'unverified')

  const reportPkgOnly = checkAiTaste({
    pkg: { name: 'dsh-pkg-only', description: 'ok', scripts: {} },
  })
  const byIdOnly = new Map(reportPkgOnly.results.map((r) => [r.id, r]))
  assert.equal(byIdOnly.get('AT-01').status, 'not-run')
  assert.equal(byIdOnly.get('AT-05').status, 'pass')
  assert.equal(byIdOnly.get('AT-09').status, 'not-run')
  assert.equal(reportPkgOnly.ok, true)
})
