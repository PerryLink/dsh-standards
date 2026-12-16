/**
 * Static agent-preset declaration inspection (E3 static part, 1.8.0).
 *
 * Presets are ordinary `@deepseek-ai/dsh-agent-preset` rows in bundle patches.
 * This scanner intentionally handles only the common row/config shape and
 * never evaluates YAML tags or child plugins. A declaration it cannot find is
 * reported as invalid rather than guessed; a valid shape is not a claim that
 * the preset activates or that its child plugins work.
 */
import fs from 'node:fs'
import path from 'node:path'
import { loadReleases } from './compat.mjs'

const PRESET_PACKAGE = '@deepseek-ai/dsh-agent-preset'
const PRESET_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function readPatchFiles(dir) {
  const manifestFile = path.join(dir, 'package.json')
  if (!fs.existsSync(manifestFile)) return { error: 'package.json not found' }
  let manifest
  try { manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8')) } catch (error) { return { error: `cannot parse package.json: ${error.message}` } }
  const raw = manifest?.dsh?.bundle?.patch
  if (raw === undefined) return { error: 'dsh.bundle.patch is missing; this command expects a bundle patch' }
  const entries = Array.isArray(raw) ? raw : [raw]
  const files = []
  for (const entry of entries) {
    if (typeof entry !== 'string' || entry.trim() === '') return { error: 'dsh.bundle.patch must be a non-empty string or array of strings' }
    const absolute = path.resolve(dir, entry)
    const relative = path.relative(dir, absolute)
    if (relative.startsWith('..') || path.isAbsolute(relative)) return { error: `patch path escapes the bundle: ${entry}` }
    if (!fs.existsSync(absolute)) return { error: `patch file is missing: ${entry}` }
    files.push({ relative: entry, text: fs.readFileSync(absolute, 'utf8') })
  }
  return { files, manifest }
}

function indentOf(line) {
  return line.match(/^ */)[0].length
}

function scalar(value) {
  const trimmed = value.trim()
  if (trimmed.length >= 2 && ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'")))) return trimmed.slice(1, -1)
  return trimmed
}

/** Returns the preset-row facts it can prove from the line shape. */
export function extractPresets(text, file = '<patch>') {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  const presets = []
  for (let index = 0; index < lines.length; index += 1) {
    const nameMatch = /^\s*(?:-\s*)?name:\s*['"]?([^'"\s#]+)['"]?/.exec(lines[index])
    if (!nameMatch || nameMatch[1] !== PRESET_PACKAGE) continue
    const nameIndent = indentOf(lines[index])
    let rowStart = index
    for (let cursor = index - 1; cursor >= Math.max(0, index - 20); cursor -= 1) {
      if (/^\s*-\s+id:\s*/.test(lines[cursor]) || /^\s*-\s+name:\s*/.test(lines[cursor])) { rowStart = cursor; break }
    }
    let rowId = null
    for (let cursor = rowStart; cursor < index; cursor += 1) {
      const id = /^\s*(?:-\s*)?id:\s*['"]?([^'"\s#]+)['"]?/.exec(lines[cursor])
      if (id) rowId = id[1]
    }
    let configStart = -1
    for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
      if (lines[cursor].trim() === '' || lines[cursor].trim().startsWith('#')) continue
      if (indentOf(lines[cursor]) < nameIndent) break
      if (/^\s*config:\s*$/.test(lines[cursor])) { configStart = cursor; break }
    }
    const entry = {
      rowId,
      configId: null,
      plugins: false,
      file,
      line: index + 1,
      status: 'invalid',
      reasons: [],
    }
    if (configStart === -1) {
      entry.reasons.push('agent-preset row has no config block with id and plugins')
      presets.push(entry)
      continue
    }
    const configIndent = indentOf(lines[configStart])
    let configEnd = configStart + 1
    while (configEnd < lines.length) {
      const line = lines[configEnd]
      if (line.trim() !== '' && indentOf(line) <= configIndent) break
      configEnd += 1
    }
    const configLines = lines.slice(configStart + 1, configEnd)
    const idLine = configLines
      .filter(line => /^\s*id:\s*/.test(line))
      .sort((a, b) => indentOf(a) - indentOf(b))[0]
    if (idLine) entry.configId = scalar(idLine.replace(/^\s*id:\s*/, '').replace(/\s+#.*$/, ''))
    const pluginsIndex = configLines
      .map((line, index) => ({ line, index }))
      .filter(item => /^\s*plugins:\s*/.test(item.line))
      .sort((a, b) => indentOf(a.line) - indentOf(b.line))[0]?.index ?? -1
    if (pluginsIndex !== -1) {
      const after = configLines[pluginsIndex].replace(/^\s*plugins:\s*/, '').replace(/\s+#.*$/, '').trim()
      if (after === '[]' || after.startsWith('[')) entry.plugins = true
      else if (after === '') {
        const next = configLines.slice(pluginsIndex + 1).find(line => line.trim() !== '' && !line.trim().startsWith('#'))
        entry.plugins = Boolean(next && /^\s*-\s+/.test(next))
      }
    }
    if (!entry.configId) entry.reasons.push('config.id is required')
    else if (!PRESET_ID.test(entry.configId)) entry.reasons.push(`config.id ${JSON.stringify(entry.configId)} must use lowercase letters, digits and hyphens`)
    if (!entry.plugins) entry.reasons.push('config.plugins is required and must be a plugin entry list')
    if (entry.reasons.length === 0) entry.status = 'valid'
    presets.push(entry)
  }
  return presets
}

export function checkPresets(bundleDir, { releases = loadReleases() } = {}) {
  const dir = path.resolve(bundleDir)
  const read = readPatchFiles(dir)
  if (read.error) {
    return {
      schema: 'preset-shape/1',
      asOf: releases.asOf ?? null,
      subject: null,
      presets: [],
      summary: { valid: 0, invalid: 0 },
      conclusion: { status: 'unreadable', runtime: 'not-run', note: read.error },
      notClaimed: ['static preset declaration inspection, not host activation'],
    }
  }
  const presets = read.files.flatMap(file => extractPresets(file.text, file.relative))
  const ids = new Map()
  for (const preset of presets) {
    if (!preset.configId) continue
    if (!ids.has(preset.configId)) ids.set(preset.configId, [])
    ids.get(preset.configId).push(preset)
  }
  for (const [id, group] of ids) {
    if (group.length > 1) {
      for (const preset of group) {
        preset.status = 'invalid'
        preset.reasons.push(`duplicate preset config.id ${JSON.stringify(id)} fails declaration loading`)
      }
    }
  }
  const summary = { valid: presets.filter(item => item.status === 'valid').length, invalid: presets.filter(item => item.status !== 'valid').length }
  return {
    schema: 'preset-shape/1',
    asOf: releases.asOf ?? null,
    subject: { name: read.manifest?.name ?? null, version: read.manifest?.version ?? null, path: dir },
    presets,
    summary,
    conclusion: {
      status: summary.invalid > 0 ? 'shape-fail' : 'shape-pass',
      runtime: 'not-run',
      note: 'Static declaration shape only. The registry, Loader activation and child-plugin composition are not run.',
    },
    notClaimed: ['static preset declaration inspection, not host activation', 'no preset quality, tool or prompt guarantee', 'no certification, ranking, or security audit'],
  }
}

export function formatPresetText(report) {
  const lines = [`${report.schema} — ${report.subject ? `${report.subject.name ?? '?'}@${report.subject.version ?? '?'}` : report.conclusion.note}`]
  if (report.presets.length === 0 && report.conclusion.status !== 'unreadable') lines.push('no @deepseek-ai/dsh-agent-preset rows found')
  for (const preset of report.presets) lines.push(`${preset.status.toUpperCase().padEnd(7)} ${preset.configId ?? '?'} (row ${preset.rowId ?? '?'}, ${preset.file}:${preset.line}): ${preset.reasons.length ? preset.reasons.join('; ') : 'config shape ok'}`)
  lines.push('')
  lines.push(`summary: ${report.summary.valid} valid, ${report.summary.invalid} invalid`)
  lines.push(`conclusion: ${report.conclusion.status}; runtime=${report.conclusion.runtime}`)
  lines.push('Not claimed: ' + report.notClaimed.join('; '))
  return lines.join('\n') + '\n'
}

function usage() {
  return `dsh-standards preset [bundle-dir] [options]

Static agent-preset declaration inspection (preset-shape/1). Reads the bundle's
dsh.bundle.patch files and checks @deepseek-ai/dsh-agent-preset row config
fields (id, plugins). It never loads a preset or its child plugins.

Options:
  --json            print JSON
  --format text|json
  --out <file>      write JSON to a file
  --help`
}

export async function runPreset(argv = []) {
  const options = { target: '.', format: 'text', out: null }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--help' || arg === '-h') { process.stdout.write(usage()); return 0 }
    if (arg === '--json') { options.format = 'json'; continue }
    if (arg === '--out') { options.out = argv[++index]; continue }
    if (arg.startsWith('--out=')) { options.out = arg.slice('--out='.length); continue }
    if (arg === '--format') { options.format = argv[++index]; continue }
    if (arg.startsWith('--format=')) { options.format = arg.slice('--format='.length); continue }
    if (arg.startsWith('--')) { process.stderr.write(`preset: unknown option ${arg}\n`); return 3 }
    if (options.target !== '.') { process.stderr.write('preset: expected one bundle directory\n'); return 3 }
    options.target = arg
  }
  if (!['text', 'json'].includes(options.format)) { process.stderr.write(`preset: unsupported format ${options.format}\n`); return 3 }
  const report = checkPresets(options.target)
  const text = options.format === 'json' ? JSON.stringify(report, null, 2) + '\n' : formatPresetText(report)
  if (options.out) fs.writeFileSync(path.resolve(options.out), options.format === 'json' ? text : JSON.stringify(report, null, 2) + '\n')
  process.stdout.write(text)
  return report.summary.invalid > 0 ? 1 : 0
}
