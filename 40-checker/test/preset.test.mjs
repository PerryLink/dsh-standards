import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkPresets, extractPresets, formatPresetText } from '../src/preset.mjs'

function writeBundle(patch) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-preset-'))
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
    name: '@acme/review-preset',
    version: '1.0.0',
    dsh: { bundle: { patch: './cordis.patch.yml' } },
  }))
  fs.writeFileSync(path.join(dir, 'cordis.patch.yml'), patch)
  return dir
}

test('preset: valid declaration rows with inline and sequence plugins', () => {
  assert.deepEqual(extractPresets("- insert:\n    - id: preset-a\n      name: '@deepseek-ai/dsh-agent-preset'\n      config:\n        id: a\n        plugins: []\n", 'p.yml').map(item => [item.configId, item.plugins, item.status]), [['a', true, 'valid']])
  const dir = writeBundle("- insert:\n    - id: preset-review\n      name: '@deepseek-ai/dsh-agent-preset'\n      config:\n        id: review\n        plugins:\n          - id: persona\n            name: '@deepseek-ai/dsh-persona'\n    - id: preset-empty\n      name: '@deepseek-ai/dsh-agent-preset'\n      config:\n        id: empty\n        plugins: []\n")
  try {
    const report = checkPresets(dir)
    assert.equal(report.summary.valid, 2)
    assert.equal(report.summary.invalid, 0)
    assert.equal(report.conclusion.status, 'shape-pass')
    assert.equal(report.conclusion.runtime, 'not-run')
    assert.equal(report.presets[0].rowId, 'preset-review')
    assert.match(formatPresetText(report), /config shape ok/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('preset: invalid ids, missing config/plugins and duplicate ids fail statically', () => {
  const dir = writeBundle("- insert:\n    - id: preset-bad\n      name: '@deepseek-ai/dsh-agent-preset'\n      config:\n        id: Bad_ID\n        plugins: []\n    - id: preset-missing\n      name: '@deepseek-ai/dsh-agent-preset'\n    - id: preset-noplugins\n      name: '@deepseek-ai/dsh-agent-preset'\n      config:\n        id: noplugins\n    - id: preset-dup-a\n      name: '@deepseek-ai/dsh-agent-preset'\n      config:\n        id: dup\n        plugins: []\n    - id: preset-dup-b\n      name: '@deepseek-ai/dsh-agent-preset'\n      config:\n        id: dup\n        plugins: []\n")
  try {
    const report = checkPresets(dir)
    assert.equal(report.summary.invalid, 5)
    const detail = report.presets.map(item => item.reasons.join(' ')).join('\n')
    assert.match(detail, /must use lowercase letters/)
    assert.match(detail, /no config block/)
    assert.match(detail, /duplicate preset config\.id/)
    assert.match(detail, /config\.plugins is required/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('preset: non-bundle input is unreadable, not a preset PASS', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-preset-nobundle-'))
  try {
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'plain', version: '1.0.0' }))
    const report = checkPresets(dir)
    assert.equal(report.conclusion.status, 'unreadable')
    assert.equal(report.summary.valid, 0)
    assert.match(report.conclusion.note, /dsh\.bundle\.patch/)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
