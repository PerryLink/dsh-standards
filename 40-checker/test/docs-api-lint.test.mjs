import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const DOCS = [
  '31-DS-C条款.md',
  '32-DS-R条款.md',
  '33-DS-G条款.md',
  '35-三层开发建议与验收清单.md',
  '60-权限与标注规范.md',
  '93-开发建议-入门.md',
  '95-开发建议-加速.md',
  '31-DSH-ENTRY入门规范.md',
  '33-DSH-BOOST加速实践.md',
]

test('current normative docs do not present removed APIs as runnable examples', () => {
  for (const file of DOCS) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8')
    const fences = [...text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map(match => match[1])
    const bad = fences.join('\n')
    assert.equal(/ctx\.root\b/.test(bad), false, `${file}: code fence still uses ctx.root`)
    assert.equal(/ctx\.tools\.(?:schemas|definitions)\s*\(/.test(bad), false, `${file}: code fence still uses removed tools APIs`)
    assert.equal(/\bService\.resolveConfig\b/.test(bad), false, `${file}: code fence still uses Service.resolveConfig`)
  }
})

test('remediation advice and the root plugin template use the current ranges/current root API', () => {
  const remediation = fs.readFileSync(path.join(ROOT, 'spec', 'remediation.json'), 'utf8')
  assert.equal(/ctx\.root\.fiber\.await\(\)/.test(remediation), false)
  assert.equal(/>=0\.2\.2-0 <0\.3\.0"/.test(remediation), false)
  const template = fs.readFileSync(path.join(ROOT, 'examples', 'plugin-template', 'package.json'), 'utf8')
  assert.match(template, /\^0\.3\.0-rc\.3/)
})
