/**
 * Static skill-frontmatter inspection (E3 static part, 1.8.0).
 *
 * The rules mirror DSH's skill-filesystem provider at 0.3.0-rc.3: top-level
 * directory bundles (`<name>/SKILL.md`) and flat files (`<name>.md`), required
 * `name`/`description`, kebab-case names, and the documented boolean grammar.
 * Nested skills are not discovered. This does not run the provider or prove
 * that the skill is useful.
 */
import fs from 'node:fs'
import path from 'node:path'
import { loadReleases } from './compat.mjs'

const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const BOOLEAN_TRUE = new Set(['true', 'yes', 'on', '1'])
const BOOLEAN_FALSE = new Set(['false', 'no', 'off', '0'])
const LEGACY_KEYS = new Map([
  ['disableModelInvocation', 'disable-model-invocation'],
  ['modelInvocable', 'disable-model-invocation'],
  ['userInvocable', 'user-invocable'],
])

function unquote(value) {
  const trimmed = value.trim()
  if (trimmed.length >= 2 && ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'")))) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

/**
 * Parse the top-level YAML fields this check needs. Nested maps and unknown
 * fields are kept as opaque values; malformed required fields are reported.
 */
export function parseSkillFrontmatter(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  if (lines[0]?.trim() !== '---') return { error: 'missing YAML frontmatter (first line must be ---)' }
  let closing = -1
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].trim() === '---') { closing = index; break }
  }
  if (closing === -1) return { error: 'unterminated YAML frontmatter' }
  const fields = {}
  const raw = lines.slice(1, closing)
  for (let index = 0; index < raw.length; index += 1) {
    const line = raw[index]
    if (line.trim() === '' || line.trim().startsWith('#')) continue
    if (/^\s/.test(line)) continue
    const match = /^([^:\s]+):\s*(.*)$/.exec(line)
    if (!match) return { error: `frontmatter line ${index + 2} is not a key: value pair` }
    const key = match[1]
    let value = match[2].trim()
    if (/^[|>][+-]?$/.test(value)) {
      const block = []
      let cursor = index + 1
      while (cursor < raw.length && (/^\s/.test(raw[cursor]) || raw[cursor].trim() === '')) {
        block.push(raw[cursor].replace(/^ {1,}/, ''))
        cursor += 1
      }
      value = value.startsWith('|') ? block.join('\n').trim() : block.map(item => item.trim()).filter(Boolean).join(' ')
      index = cursor - 1
    }
    fields[key] = unquote(value)
  }
  return { fields, body: lines.slice(closing + 1).join('\n') }
}

function parseBoolean(raw, key) {
  if (raw === undefined) return { value: undefined, error: null }
  const normalized = unquote(raw).trim().toLowerCase()
  if (BOOLEAN_TRUE.has(normalized)) return { value: true, error: null }
  if (BOOLEAN_FALSE.has(normalized)) return { value: false, error: null }
  return { value: undefined, error: `${key} must be a YAML boolean or one of true/false, yes/no, on/off, 1/0` }
}

function inspectCandidate(entry, file, text) {
  const parsed = parseSkillFrontmatter(text)
  const reasons = []
  let name = null
  let description = null
  let invocation = { modelInvocable: true, userInvocable: true }
  if (parsed.error) {
    reasons.push(parsed.error)
  } else {
    for (const [legacy, canonical] of LEGACY_KEYS) {
      if (Object.hasOwn(parsed.fields, legacy)) reasons.push(`frontmatter field ${legacy} is unsupported; use ${canonical}`)
    }
    name = parsed.fields.name ?? null
    description = parsed.fields.description ?? null
    if (!name) reasons.push('frontmatter requires name')
    else if (!SKILL_NAME.test(name)) reasons.push(`skill name ${JSON.stringify(name)} is not kebab-case`)
    if (!description) reasons.push('frontmatter requires description')
    const disableModel = parseBoolean(parsed.fields['disable-model-invocation'], 'disable-model-invocation')
    const user = parseBoolean(parsed.fields['user-invocable'], 'user-invocable')
    if (disableModel.error) reasons.push(disableModel.error)
    if (user.error) reasons.push(user.error)
    if (!disableModel.error && disableModel.value === true) invocation.modelInvocable = false
    if (!user.error && user.value === false) invocation.userInvocable = false
    if (name && entry !== name) {
      // The provider keys the skill by the frontmatter name. A different entry
      // name is not an error, but authors often expect them to match.
      reasons.push(`entry name ${JSON.stringify(entry)} differs from frontmatter name ${JSON.stringify(name)}`)
    }
  }
  return {
    entry,
    file,
    name,
    description: description ? description.slice(0, 160) : null,
    invocation,
    status: parsed.error || reasons.some(reason => !/differs from frontmatter name/.test(reason)) ? 'invalid' : reasons.length > 0 ? 'warning' : 'valid',
    reasons,
  }
}

export function checkSkills(root, { releases = loadReleases() } = {}) {
  const dir = path.resolve(root)
  const candidates = []
  let entries = []
  try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch (error) {
    return {
      schema: 'skill-shape/1',
      asOf: releases.asOf ?? null,
      root: dir,
      candidates: [],
      summary: { valid: 0, warning: 0, invalid: 0 },
      conclusion: { status: 'unreadable', runtime: 'not-run', note: error.message },
      notClaimed: ['static skill-frontmatter inspection, not a provider discovery or skill-quality review'],
    }
  }
  const top = entries.filter(entry => !entry.name.startsWith('.')).sort((a, b) => a.name.localeCompare(b.name))
  for (const entry of top) {
    const absolute = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      const skill = path.join(absolute, 'SKILL.md')
      if (fs.existsSync(skill)) {
        candidates.push(inspectCandidate(entry.name, `${entry.name}/SKILL.md`, fs.readFileSync(skill, 'utf8')))
      } else {
        const nested = fs.readdirSync(absolute, { withFileTypes: true }).some(child => child.isDirectory() && fs.existsSync(path.join(absolute, child.name, 'SKILL.md')))
        if (nested) candidates.push({ entry: entry.name, file: `${entry.name}/**/SKILL.md`, name: null, description: null, invocation: null, status: 'warning', reasons: ['nested SKILL.md is not discovered; move the skill to the root of the skills directory'] })
      }
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      candidates.push(inspectCandidate(entry.name.replace(/\.md$/, ''), entry.name, fs.readFileSync(absolute, 'utf8')))
    }
  }
  const byName = new Map()
  for (const candidate of candidates) {
    if (!candidate.name) continue
    if (!byName.has(candidate.name)) byName.set(candidate.name, [])
    byName.get(candidate.name).push(candidate)
  }
  for (const [name, group] of byName) {
    if (group.length > 1) {
      for (const candidate of group) {
        candidate.status = candidate.status === 'invalid' ? 'invalid' : 'warning'
        candidate.reasons.push(`duplicate skill name ${JSON.stringify(name)} in one root`)
      }
    }
  }
  const summary = { valid: 0, warning: 0, invalid: 0 }
  for (const candidate of candidates) summary[candidate.status] += 1
  const status = summary.invalid > 0 ? 'shape-fail' : summary.warning > 0 ? 'shape-warn' : 'shape-pass'
  return {
    schema: 'skill-shape/1',
    asOf: releases.asOf ?? null,
    root: dir,
    candidates,
    summary,
    conclusion: {
      status,
      runtime: 'not-run',
      note: 'Static shape only; DSH discovery, invocation, and prompt quality are not tested. Never a PASS for runtime.',
    },
    notClaimed: [
      'static skill-frontmatter inspection, not a provider discovery or skill-quality review',
      'the 8192-character preset tool-result pruner threshold is not a skill-format limit',
      'no certification, ranking, or security audit',
    ],
  }
}

export function formatSkillText(report) {
  const lines = [`${report.schema} — ${report.root}`]
  if (report.candidates.length === 0) lines.push('no top-level skill candidates found')
  for (const candidate of report.candidates) {
    lines.push(`${candidate.status.toUpperCase().padEnd(7)} ${candidate.entry}: ${candidate.reasons.length > 0 ? candidate.reasons.join('; ') : 'frontmatter ok'}`)
  }
  lines.push('')
  lines.push(`summary: ${report.summary.valid} valid, ${report.summary.warning} warning, ${report.summary.invalid} invalid`)
  lines.push(`conclusion: ${report.conclusion.status}; runtime=${report.conclusion.runtime}`)
  lines.push('Not claimed: ' + report.notClaimed.join('; '))
  return lines.join('\n') + '\n'
}

function usage() {
  return `dsh-standards skill [skills-root] [options]

Static skill frontmatter/path inspection (skill-shape/1). The root is a DSH
skills directory (for example a package's skills/ directory). Nested SKILL.md
files are not discovered by DSH and are reported as warnings.

Options:
  --json            print JSON
  --format text|json
  --out <file>      write JSON to a file
  --help`
}

export async function runSkill(argv = []) {
  const options = { target: '.', format: 'text', out: null }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--help' || arg === '-h') { process.stdout.write(usage()); return 0 }
    if (arg === '--json') { options.format = 'json'; continue }
    if (arg === '--out') { options.out = argv[++index]; continue }
    if (arg.startsWith('--out=')) { options.out = arg.slice('--out='.length); continue }
    if (arg === '--format') { options.format = argv[++index]; continue }
    if (arg.startsWith('--format=')) { options.format = arg.slice('--format='.length); continue }
    if (arg.startsWith('--')) { process.stderr.write(`skill: unknown option ${arg}\n`); return 3 }
    if (options.target !== '.') { process.stderr.write('skill: expected one skills directory\n'); return 3 }
    options.target = arg
  }
  if (!['text', 'json'].includes(options.format)) { process.stderr.write(`skill: unsupported format ${options.format}\n`); return 3 }
  const report = checkSkills(options.target)
  const text = options.format === 'json' ? JSON.stringify(report, null, 2) + '\n' : formatSkillText(report)
  if (options.out) fs.writeFileSync(path.resolve(options.out), options.format === 'json' ? text : JSON.stringify(report, null, 2) + '\n')
  process.stdout.write(text)
  return report.summary.invalid > 0 ? 1 : 0
}
