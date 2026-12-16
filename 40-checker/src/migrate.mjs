/**
 * Migration/removal scan derived from spec/deprecations.json (E7, 1.8.0).
 *
 * Findings are migration advice, not a conformance verdict. The scan is
 * textual and advisory: it cannot prove a symbol is the one a pattern names,
 * and it may find stale text in fixtures, examples or comments. Report the
 * file and line so a human can decide.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { regexHits } from './util.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const CORPUS_PATH = path.join(ROOT, 'spec', 'deprecations.json')
const SOURCE_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.mts', '.cts'])
const SKIP = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', '.tmp', '.cache', 'vendor'])

export function loadDeprecations(file = CORPUS_PATH) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (data?.schema !== 'dsh-deprecations/1' || !Array.isArray(data.entries)) {
    throw new Error(`deprecations file is not dsh-deprecations/1: ${file}`)
  }
  return data
}

function compile(entry) {
  if (!entry.pattern) return null
  if (typeof entry.pattern !== 'string') throw new Error(`entry ${entry.id}: pattern must be a string`)
  // The corpus uses word boundaries and alternation; no flags are needed.
  return new RegExp(entry.pattern, 'g')
}

function readManifest(root) {
  try { return { file: path.join(root, 'package.json'), text: fs.readFileSync(path.join(root, 'package.json'), 'utf8') } } catch { return null }
}

function listFiles(root, scope) {
  const files = []
  const walk = (directory) => {
    let entries
    try { entries = fs.readdirSync(directory, { withFileTypes: true }) } catch { return }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.name.startsWith('.') || SKIP.has(entry.name)) continue
      const absolute = path.join(directory, entry.name)
      if (entry.isDirectory()) { walk(absolute); continue }
      if (!entry.isFile()) continue
      const extension = path.extname(entry.name)
      if (scope === 'source' && !SOURCE_EXTENSIONS.has(extension)) continue
      if (scope === 'patch' && !['.yml', '.yaml'].includes(extension)) continue
      files.push(absolute)
    }
  }
  walk(root)
  return files.map(file => ({ relative: path.relative(root, file).split(path.sep).join('/'), text: fs.readFileSync(file, 'utf8') }))
}

export function scanDeprecations(root, { corpus = loadDeprecations() } = {}) {
  const manifest = readManifest(root)
  const cache = new Map()
  const sources = (scope) => {
    if (!cache.has(scope)) cache.set(scope, listFiles(root, scope))
    return cache.get(scope)
  }
  const findings = []
  const guidance = []
  for (const entry of corpus.entries) {
    const expression = compile(entry)
    if (!expression) { guidance.push({ id: entry.id, since: entry.since, kind: entry.kind, severity: entry.severity, fix: entry.fix, evidence: entry.evidence }); continue }
    const files = []
    if (entry.scope === 'manifest' || entry.scope === 'any') {
      if (manifest) files.push({ relative: 'package.json', text: manifest.text })
    }
    if (entry.scope === 'source' || entry.scope === 'any' || entry.scope === 'patch') {
      files.push(...sources(entry.scope === 'patch' ? 'patch' : 'source'))
    }
    if (entry.scope === 'patch' || entry.scope === 'any') files.push(...sources('patch'))
    // Deduplicate package.json/patches across scope branches.
    const seen = new Set()
    const unique = files.filter(file => {
      const key = file.relative
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    const hits = regexHits(unique, expression)
    if (hits.length > 0) findings.push({ ...entry, matches: hits })
  }
  return {
    schema: 'dsh-migration-findings/1',
    generatedAt: corpus.asOf,
    anchor: corpus.anchor,
    subject: manifest ? (() => { try { const parsed = JSON.parse(manifest.text); return { name: parsed.name ?? null, version: parsed.version ?? null } } catch { return null } })() : null,
    findings,
    guidance,
    notClaimed: [
      'findings are advisory migration hints, not a FAIL/WARN verdict',
      'a textual match can be in a comment, fixture, dependency name, or an unrelated symbol',
      'no runtime/API compatibility is proven by a clean scan',
    ],
  }
}

export function formatMigrationText(report) {
  const lines = []
  lines.push(`${report.schema} — ${report.subject ? `${report.subject.name}@${report.subject.version ?? '?'}` : 'unidentified package'}`)
  lines.push(`corpus anchor: dsh ${report.anchor.dsh} / cordis ${report.anchor.cordis}`)
  if (report.findings.length === 0) lines.push('no advisory findings')
  for (const finding of report.findings) {
    lines.push('')
    lines.push(`${finding.id} (${finding.kind}; since ${finding.since}; ${finding.severity}) — ${finding.matches.length} match(es)`)
    lines.push(`  fix: ${finding.fix}`)
    lines.push(`  evidence: ${finding.evidence}`)
    for (const match of finding.matches.slice(0, 5)) lines.push(`  ${match.file}:${match.line}: ${String(match.text ?? '').slice(0, 160)}`)
    if (finding.matches.length > 5) lines.push(`  ... ${finding.matches.length - 5} more`)
  }
  if (report.guidance.length > 0) {
    lines.push('')
    lines.push('Guidance (not scanned):')
    for (const item of report.guidance) lines.push(`  - ${item.id} (${item.kind}, since ${item.since}): ${item.fix}`)
  }
  lines.push('')
  lines.push('Not claimed: ' + report.notClaimed.join('; '))
  return lines.join('\n') + '\n'
}

export async function runMigrate(argv = []) {
  const options = { target: '.', format: 'text', out: null, strict: false }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--help' || arg === '-h') {
      process.stdout.write(`dsh-standards migrate [package-dir] [options]

Scan source, package.json and cordis patches for APIs/packages known to be removed or deprecated at the current anchor.

Options:
  --json            print dsh-migration-findings/1 JSON
  --format text|json
  --out <file>      write JSON to a file
  --strict          exit 1 when advisory findings exist
  --help

Findings are advisory, never a conformance verdict.`)
      return 0
    }
    if (arg === '--json') { options.format = 'json'; continue }
    if (arg === '--strict') { options.strict = true; continue }
    if (arg === '--out') { options.out = argv[++index]; continue }
    if (arg.startsWith('--out=')) { options.out = arg.slice('--out='.length); continue }
    if (arg === '--format') { options.format = argv[++index]; continue }
    if (arg.startsWith('--format=')) { options.format = arg.slice('--format='.length); continue }
    if (arg.startsWith('--')) { process.stderr.write(`migrate: unknown option ${arg}\n`); return 3 }
    if (options.target !== '.') { process.stderr.write('migrate: expected one package directory\n'); return 3 }
    options.target = arg
  }
  if (!['text', 'json'].includes(options.format)) { process.stderr.write(`migrate: unsupported format ${options.format}\n`); return 3 }
  const dir = path.resolve(options.target)
  const report = scanDeprecations(dir)
  const text = options.format === 'json' ? JSON.stringify(report, null, 2) + '\n' : formatMigrationText(report)
  if (options.out) fs.writeFileSync(path.resolve(options.out), options.format === 'json' ? text : JSON.stringify(report, null, 2) + '\n')
  process.stdout.write(text)
  return options.strict && report.findings.length > 0 ? 1 : 0
}
