/**
 * Static MCP configuration-bundle inspection (E4, 1.8.0).
 *
 * MCP entries are ordinary @deepseek-ai/dsh-mcp-client rows. This checks the
 * public config shape at 0.3.0-rc.3: serverName, transport, required transport
 * field, duplicate names, and obvious inline secret literals. It never connects
 * to an MCP server and never claims that tools are available.
 */
import fs from 'node:fs'
import path from 'node:path'
import { loadReleases } from './compat.mjs'

const MCP_PACKAGE = '@deepseek-ai/dsh-mcp-client'
const SERVER_NAME = /^[A-Za-z0-9_-]{1,32}$/
const TRANSPORTS = new Set(['stdio', 'streamable-http'])

function readPatches(dir) {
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

function indentOf(line) { return line.match(/^ */)[0].length }
function scalar(value) {
  const trimmed = value.trim().replace(/\s+#.*$/, '')
  if (trimmed.length >= 2 && ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'")))) return trimmed.slice(1, -1)
  return trimmed
}

export function extractMcpEntries(text, file = '<patch>') {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  const entries = []
  for (let index = 0; index < lines.length; index += 1) {
    const nameMatch = /^\s*(?:-\s*)?name:\s*['"]?([^'"\s#]+)['"]?/.exec(lines[index])
    if (!nameMatch || nameMatch[1] !== MCP_PACKAGE) continue
    let rowStart = index
    for (let cursor = index - 1; cursor >= Math.max(0, index - 20); cursor -= 1) {
      if (/^\s*(?:-\s+)?id:\s*/.test(lines[cursor]) || /^\s*(?:-\s+)?name:\s*/.test(lines[cursor])) { rowStart = cursor; break }
    }
    let rowId = null
    for (let cursor = rowStart; cursor < index; cursor += 1) {
      const id = /^\s*(?:-\s*)?id:\s*['"]?([^'"\s#]+)['"]?/.exec(lines[cursor])
      if (id) rowId = id[1]
    }
    const nameIndent = indentOf(lines[index])
    let configStart = -1
    for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
      if (lines[cursor].trim() === '' || lines[cursor].trim().startsWith('#')) continue
      if (indentOf(lines[cursor]) < nameIndent) break
      if (/^\s*config:\s*$/.test(lines[cursor])) { configStart = cursor; break }
    }
    const entry = { rowId, file, line: index + 1, serverName: null, transport: null, command: null, url: null, args: false, env: false, headers: false, failOnStartupError: null, status: 'invalid', reasons: [] }
    if (configStart === -1) {
      entry.reasons.push('MCP row has no config block')
      entries.push(entry)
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
    const top = (key) => configLines.find(line => new RegExp(`^\\s*${key}:\\s*`).test(line) && indentOf(line) === Math.min(...configLines.filter(item => item.trim() !== '').map(indentOf)))
    const field = (key) => {
      const line = top(key)
      if (!line) return null
      const raw = line.replace(new RegExp(`^\\s*${key}:\\s*`), '').trim()
      return raw
    }
    entry.serverName = field('serverName') === null ? null : scalar(field('serverName'))
    entry.transport = field('transport') === null ? null : scalar(field('transport'))
    entry.command = field('command') === null ? null : scalar(field('command'))
    entry.url = field('url') === null ? null : scalar(field('url'))
    entry.args = configLines.some(line => /^\s*args:\s*/.test(line))
    entry.env = configLines.some(line => /^\s*env:\s*/.test(line))
    entry.headers = configLines.some(line => /^\s*headers:\s*/.test(line))
    if (field('failOnStartupError') !== null) entry.failOnStartupError = scalar(field('failOnStartupError'))
    if (!entry.serverName) entry.reasons.push('config.serverName is required')
    else if (!SERVER_NAME.test(entry.serverName)) entry.reasons.push(`config.serverName ${JSON.stringify(entry.serverName)} must match [A-Za-z0-9_-]{1,32}`)
    if (!entry.transport) entry.reasons.push('config.transport is required')
    else if (!TRANSPORTS.has(entry.transport)) entry.reasons.push(`config.transport ${JSON.stringify(entry.transport)} must be stdio or streamable-http`)
    if (entry.transport === 'stdio' && !entry.command) entry.reasons.push('stdio requires config.command')
    if (entry.transport === 'streamable-http' && !entry.url) entry.reasons.push('streamable-http requires config.url')
    if (entry.url && !/^https?:\/\//.test(entry.url)) entry.reasons.push('config.url must be an http(s) URL')
    const inlineSecret = configLines.find(line => /(?:authorization|token|api[_-]?key|password|secret)/i.test(line) && !/!!js|\$\{credential:/.test(line))
    if (inlineSecret) entry.reasons.push(`config may contain an inline secret (${inlineSecret.trim().slice(0, 80)}); reference !!js process.env or ${'${credential:REF}'} instead`)
    if (entry.failOnStartupError !== null && !['true', 'false'].includes(entry.failOnStartupError)) entry.reasons.push('config.failOnStartupError must be a boolean literal')
    if (entry.reasons.length === 0) entry.status = 'valid'
    entries.push(entry)
  }
  return entries
}

export function checkMcpBundle(bundleDir, { releases = loadReleases() } = {}) {
  const dir = path.resolve(bundleDir)
  const read = readPatches(dir)
  if (read.error) {
    return {
      schema: 'mcp-bundle/1',
      asOf: releases.asOf ?? null,
      subject: null,
      entries: [],
      summary: { valid: 0, invalid: 0 },
      conclusion: { status: 'unreadable', runtime: 'not-run', note: read.error },
      notClaimed: ['static MCP configuration inspection, not a server connection'],
    }
  }
  const entries = read.files.flatMap(file => extractMcpEntries(file.text, file.relative))
  const names = new Map()
  for (const entry of entries) {
    if (!entry.serverName) continue
    if (!names.has(entry.serverName)) names.set(entry.serverName, [])
    names.get(entry.serverName).push(entry)
  }
  for (const [name, group] of names) {
    if (group.length > 1) {
      for (const entry of group) {
        entry.status = 'invalid'
        entry.reasons.push(`duplicate MCP serverName ${JSON.stringify(name)} inside one registration scope`)
      }
    }
  }
  const summary = { valid: entries.filter(entry => entry.status === 'valid').length, invalid: entries.filter(entry => entry.status !== 'valid').length }
  return {
    schema: 'mcp-bundle/1',
    asOf: releases.asOf ?? null,
    subject: { name: read.manifest?.name ?? null, version: read.manifest?.version ?? null, path: dir },
    entries,
    summary,
    conclusion: {
      status: summary.invalid > 0 ? 'shape-fail' : 'shape-pass',
      runtime: 'not-run',
      note: 'Static configuration only. Connection, tool availability, auth and approvals are not run.',
    },
    notClaimed: ['static MCP configuration inspection, not a server connection', 'tool naming availability is not tested', 'no security audit of MCP servers'],
  }
}

export function formatMcpText(report) {
  const lines = [`${report.schema} — ${report.subject ? `${report.subject.name ?? '?'}@${report.subject.version ?? '?'}` : report.conclusion.note}`]
  if (report.entries.length === 0 && report.conclusion.status !== 'unreadable') lines.push('no @deepseek-ai/dsh-mcp-client rows found')
  for (const entry of report.entries) lines.push(`${entry.status.toUpperCase().padEnd(7)} ${entry.serverName ?? '?'} (${entry.transport ?? '?'}, row ${entry.rowId ?? '?'}, ${entry.file}:${entry.line}): ${entry.reasons.length ? entry.reasons.join('; ') : 'config shape ok; runtime not-run'}`)
  lines.push('')
  lines.push(`summary: ${report.summary.valid} valid, ${report.summary.invalid} invalid`)
  lines.push(`conclusion: ${report.conclusion.status}; runtime=${report.conclusion.runtime}`)
  lines.push('Not claimed: ' + report.notClaimed.join('; '))
  return lines.join('\n') + '\n'
}

function usage() {
  return `dsh-standards mcp [bundle-dir] [options]

Static MCP configuration-bundle inspection (mcp-bundle/1). Reads the bundle's
dsh.bundle.patch files and checks @deepseek-ai/dsh-mcp-client row config:
serverName, transport, required transport field, duplicates and obvious inline
secret literals. It never connects to an MCP server.

Options:
  --json            print JSON
  --format text|json
  --out <file>      write JSON to a file
  --help`
}

export async function runMcp(argv = []) {
  const options = { target: '.', format: 'text', out: null }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--help' || arg === '-h') { process.stdout.write(usage()); return 0 }
    if (arg === '--json') { options.format = 'json'; continue }
    if (arg === '--out') { options.out = argv[++index]; continue }
    if (arg.startsWith('--out=')) { options.out = arg.slice('--out='.length); continue }
    if (arg === '--format') { options.format = argv[++index]; continue }
    if (arg.startsWith('--format=')) { options.format = arg.slice('--format='.length); continue }
    if (arg.startsWith('--')) { process.stderr.write(`mcp: unknown option ${arg}\n`); return 3 }
    if (options.target !== '.') { process.stderr.write('mcp: expected one bundle directory\n'); return 3 }
    options.target = arg
  }
  if (!['text', 'json'].includes(options.format)) { process.stderr.write(`mcp: unsupported format ${options.format}\n`); return 3 }
  const report = checkMcpBundle(options.target)
  const text = options.format === 'json' ? JSON.stringify(report, null, 2) + '\n' : formatMcpText(report)
  if (options.out) fs.writeFileSync(path.resolve(options.out), options.format === 'json' ? text : JSON.stringify(report, null, 2) + '\n')
  process.stdout.write(text)
  return report.summary.invalid > 0 ? 1 : 0
}
