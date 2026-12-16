import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkSkills, formatSkillText, parseSkillFrontmatter } from '../src/skill.mjs'

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

test('skill: valid directory and flat skills plus null invocation defaults', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skills-'))
  try {
    write(path.join(root, 'alpha', 'SKILL.md'), '---\nname: alpha\ndescription: Use when testing alpha.\nuser-invocable: false\ndisable-model-invocation: 1\n---\n# Alpha\n')
    write(path.join(root, 'beta.md'), '---\nname: beta\ndescription: >\n  A long description\n  over two lines.\n---\n# Beta\n')
    const report = checkSkills(root)
    assert.equal(report.schema, 'skill-shape/1')
    assert.equal(report.summary.valid, 2)
    const alpha = report.candidates.find(candidate => candidate.name === 'alpha')
    assert.equal(alpha.invocation.modelInvocable, false)
    assert.equal(alpha.invocation.userInvocable, false)
    assert.match(formatSkillText(report), /2 valid/)
    assert.equal(parseSkillFrontmatter('---\nname: x\ndescription: y\n---\n').fields.description, 'y')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('skill: required fields, kebab-case, legacy and bad boolean grammar are reported', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skills-bad-'))
  try {
    write(path.join(root, 'bad-name', 'SKILL.md'), '---\nname: Bad_Name\ndescription: x\n---\n')
    write(path.join(root, 'legacy', 'SKILL.md'), '---\nname: legacy\ndescription: x\ndisableModelInvocation: true\n---\n')
    write(path.join(root, 'bad-bool', 'SKILL.md'), '---\nname: bad-bool\ndescription: x\nuser-invocable: maybe\n---\n')
    write(path.join(root, 'missing.md'), '# no frontmatter\n')
    const report = checkSkills(root)
    assert.equal(report.summary.invalid, 4)
    const names = report.candidates.map(candidate => candidate.reasons.join(' ')).join('\n')
    assert.match(names, /not kebab-case/)
    assert.match(names, /unsupported; use disable-model-invocation/)
    assert.match(names, /must be a YAML boolean/)
    assert.match(names, /missing YAML frontmatter/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('skill: nested skills and duplicate names are warnings, never silently accepted', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skills-warn-'))
  try {
    write(path.join(root, 'one', 'nested', 'SKILL.md'), '---\nname: nested\ndescription: x\n---\n')
    write(path.join(root, 'dup', 'SKILL.md'), '---\nname: dup\ndescription: x\n---\n')
    write(path.join(root, 'dup.md'), '---\nname: dup\ndescription: y\n---\n')
    write(path.join(root, 'renamed', 'SKILL.md'), '---\nname: other\ndescription: x\n---\n')
    const report = checkSkills(root)
    assert.equal(report.summary.invalid, 0)
    assert.ok(report.summary.warning >= 2)
    assert.ok(report.candidates.some(candidate => /nested SKILL.md is not discovered/.test(candidate.reasons.join(' '))))
    assert.ok(report.candidates.some(candidate => /duplicate skill name/.test(candidate.reasons.join(' '))))
    assert.ok(report.candidates.some(candidate => /differs from frontmatter name/.test(candidate.reasons.join(' '))))
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
