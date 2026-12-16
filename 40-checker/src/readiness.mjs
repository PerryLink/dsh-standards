/**
 * Upgrade-readiness view (E8 static half, 1.8.0).
 *
 * Combines three facts that must not be collapsed:
 *   1. what the declared range admits across the release queue;
 *   2. whether the package itself carries evidence for the exact host;
 *   3. whether a textual migration scan finds removed/deprecated APIs.
 *
 * It never boots a host. A range that admits a host is a claim, not a test;
 * an admitted host without evidence is "admitted-unverified", never PASS.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { admittedBy, declaredRanges, evidenceByHost, loadReleases, rangeBoundaryWarnings } from './compat.mjs'
import { scanDeprecations } from './migrate.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const QUEUE_PATH = path.join(ROOT, 'spec', 'upgrade-queue.json')

function levelOf(levels) {
  if (levels.includes('tested')) return 'tested'
  if (levels.includes('checked')) return 'checked'
  if (levels.includes('declared')) return 'declared'
  return 'not-run'
}

export function loadQueue(file = QUEUE_PATH) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (data?.schema !== 'dsh-upgrade-queue/1' || !Array.isArray(data.queue)) throw new Error(`upgrade queue is not dsh-upgrade-queue/1: ${file}`)
  return data
}

function queueRow(manifest, releases, evidence, version, hostRecord) {
  const admission = admittedBy(manifest, version)
  const record = evidence.get(version)
  const evidenceStatus = record ? levelOf(record.levels) : 'not-run'
  let status = 'admitted-unverified'
  if (!admission.evaluable) status = 'not-evaluable'
  else if (admission.admitted === false) status = 'not-admitted'
  else if (evidenceStatus !== 'not-run') status = 'admitted-with-evidence'
  return {
    version,
    released: Boolean(hostRecord),
    publishedAt: hostRecord?.publishedAt ?? null,
    cordis: hostRecord?.cordis ?? null,
    upstreamCordis: hostRecord?.upstreamCordis ?? null,
    node: hostRecord?.node ?? null,
    admitted: admission.admitted,
    evaluable: admission.evaluable,
    unconstrained: admission.unconstrained === true,
    evidence: evidenceStatus,
    status,
  }
}

export function buildUpgradeReadiness(manifest, {
  dir = null,
  targetHost = null,
  releases = loadReleases(),
  queue = loadQueue(),
  scan = null,
} = {}) {
  const evidence = evidenceByHost(manifest)
  const rows = queue.queue.map(version => queueRow(manifest, releases, evidence, version, releases.releases.find(item => item.version === version)))
  const targetVersion = targetHost ?? releases.current?.version ?? null
  const targetRelease = targetVersion ? releases.releases.find(item => item.version === targetVersion) ?? null : null
  const targetAdmission = targetVersion ? admittedBy(manifest, targetVersion) : null
  const target = targetVersion ? queueRow(manifest, releases, evidence, targetVersion, targetRelease) : null
  const migration = scan ?? (dir ? scanDeprecations(dir) : null)
  const migrationFindings = migration?.findings ?? []
  let status = 'target-unavailable'
  if (target) {
    if (target.status === 'not-evaluable') status = 'target-not-evaluable'
    else if (target.status === 'not-admitted') status = 'target-not-admitted'
    else if (target.status === 'admitted-with-evidence') status = 'target-admitted-with-evidence'
    else status = 'target-admitted-unverified'
  }
  const declared = declaredRanges(manifest)
  const suggestions = []
  if (target?.status === 'not-admitted') suggestions.push(`the declared range does not admit ${targetVersion}; change the range deliberately or keep the exclusion`)
  if (target?.status === 'admitted-unverified') suggestions.push(`${targetVersion} is admitted by the range but has no package-declared evidence; run it or narrow the range`)
  if (target?.status === 'admitted-with-evidence') suggestions.push(`${targetVersion} has declared evidence; verify the evidence anchor and scope rather than treating it as runtime`)
  if (migrationFindings.length > 0) suggestions.push(`${migrationFindings.length} migration advisory finding(s) need code validation; a range change alone does not fix removed APIs`)
  if (declared && declared.source === 'engines.dsh') {
    for (const warning of rangeBoundaryWarnings(declared)) suggestions.push(warning.message)
  }
  const summary = {
    queue: rows.length,
    admitted: rows.filter(row => row.admitted === true).length,
    admittedWithEvidence: rows.filter(row => row.status === 'admitted-with-evidence').length,
    admittedUnverified: rows.filter(row => row.status === 'admitted-unverified').length,
    notAdmitted: rows.filter(row => row.status === 'not-admitted').length,
    notEvaluable: rows.filter(row => row.status === 'not-evaluable').length,
    migrationFindings: migrationFindings.length,
  }
  return {
    schema: 'upgrade-readiness/1',
    asOf: releases.asOf ?? queue.asOf ?? null,
    subject: manifest?.name ? { name: manifest.name, version: manifest.version ?? null } : null,
    declared: declared ? { source: declared.source, range: declared.range } : null,
    current: releases.current ? { version: releases.current.version, cordis: releases.current.cordis ?? null, node: releases.current.node ?? null } : null,
    target,
    queue: rows,
    summary,
    migration: {
      findings: migrationFindings.map(item => ({ id: item.id, since: item.since, kind: item.kind, severity: item.severity, matches: item.matches.length })),
      guidance: migration?.guidance?.map(item => ({ id: item.id, since: item.since, kind: item.kind })) ?? [],
    },
    suggestions,
    conclusion: {
      status,
      runtime: 'not-run',
      event: 'static-upgrade-readiness',
      note: 'Admission, evidence and migration findings are separate; none of these is a host boot.',
    },
    notClaimed: [
      'range admission is a SemVer claim, not a compatibility test',
      'package-declared evidence is not independently verified runtime evidence',
      'migration findings are advisory textual hints, not a FAIL/WARN verdict',
      'no certification, ranking, or security audit',
    ],
  }
}

export function formatReadinessText(report) {
  const lines = [`${report.schema} — ${report.subject ? `${report.subject.name}@${report.subject.version ?? '?'}` : 'unidentified package'}`]
  lines.push(`declared: ${report.declared ? `${report.declared.source} = ${report.declared.range}` : 'none (no constraint)'}`)
  lines.push(`current: ${report.current?.version ?? '?'}`)
  if (report.target) lines.push(`target: ${report.target.version} (released=${report.target.released}; admitted=${report.target.admitted === null ? 'not-evaluable' : report.target.admitted}; evidence=${report.target.evidence})`)
  lines.push('')
  lines.push('release queue:')
  for (const row of report.queue) lines.push(`  ${row.version.padEnd(16)} ${row.status.padEnd(24)} evidence=${row.evidence}`)
  lines.push('')
  lines.push(`summary: ${report.summary.admitted} admitted, ${report.summary.admittedUnverified} admitted-unverified, ${report.summary.admittedWithEvidence} with evidence, ${report.summary.notAdmitted} not admitted, ${report.summary.migrationFindings} migration finding(s)`)
  for (const item of report.suggestions) lines.push(`  - ${item}`)
  lines.push(`conclusion: ${report.conclusion.status}; runtime=${report.conclusion.runtime}`)
  lines.push('Not claimed: ' + report.notClaimed.join('; '))
  return lines.join('\n') + '\n'
}

function usage() {
  return `dsh-standards readiness [package-dir] [options]

Static upgrade-readiness view (upgrade-readiness/1): declared range admission
across spec/upgrade-queue.json, package-declared evidence for the exact host,
and the advisory migration scan. It never boots a host.

Options:
  --target-host <v>  target host (default: releases.json current)
  --json             print JSON
  --format text|json
  --out <file>       write JSON to a file
  --help`
}

export async function runReadiness(argv = []) {
  const options = { target: '.', format: 'text', out: null, targetHost: null }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--help' || arg === '-h') { process.stdout.write(usage()); return 0 }
    if (arg === '--json') { options.format = 'json'; continue }
    if (arg === '--out') { options.out = argv[++index]; continue }
    if (arg.startsWith('--out=')) { options.out = arg.slice('--out='.length); continue }
    if (arg === '--format') { options.format = argv[++index]; continue }
    if (arg.startsWith('--format=')) { options.format = arg.slice('--format='.length); continue }
    if (arg === '--target-host') { options.targetHost = argv[++index]; continue }
    if (arg.startsWith('--target-host=')) { options.targetHost = arg.slice('--target-host='.length); continue }
    if (arg.startsWith('--')) { process.stderr.write(`readiness: unknown option ${arg}\n`); return 3 }
    if (options.target !== '.') { process.stderr.write('readiness: expected one package directory\n'); return 3 }
    options.target = arg
  }
  if (!['text', 'json'].includes(options.format)) { process.stderr.write(`readiness: unsupported format ${options.format}\n`); return 3 }
  const dir = path.resolve(options.target)
  let manifest
  try { manifest = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')) } catch (error) {
    process.stderr.write(`readiness: cannot read ${path.join(dir, 'package.json')}: ${error.message}\n`)
    return 4
  }
  const report = buildUpgradeReadiness(manifest, { dir, targetHost: options.targetHost })
  const text = options.format === 'json' ? JSON.stringify(report, null, 2) + '\n' : formatReadinessText(report)
  if (options.out) fs.writeFileSync(path.resolve(options.out), options.format === 'json' ? text : JSON.stringify(report, null, 2) + '\n')
  process.stdout.write(text)
  return 0
}
