/**
 * Compatibility range × released-host × evidence matrix (E1, 1.8.0).
 *
 * A declared `engines.dsh` (or DSH peer) range admits a set of released DSH
 * versions under the host's `includePrerelease: true` semantics. Admission is
 * a claim, not a test; this module keeps the two separate and reports which
 * admitted versions have package-declared evidence and which do not.
 *
 * It never installs a host, never executes plugin code, and never turns
 * absence of evidence into PASS. The output is `dsh-compat-matrix/1`.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { satisfies, validRange } from './semver.mjs'
import { resolveDshInstall } from './cli.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const RELEASES_PATH = path.join(ROOT, 'spec', 'releases.json')

/** DSH package names whose peer ranges the host accepts as a weaker declaration. */
const DSH_PEER = /^@deepseek-ai\/dsh(?:-|$)/

export function loadReleases(file = RELEASES_PATH) {
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (parsed?.schema !== 'dsh-releases/1' || !Array.isArray(parsed.releases)) {
    throw new Error(`releases file is not dsh-releases/1: ${file}`)
  }
  return parsed
}

/**
 * Read the actually installed host's identity. DSH's npm dependency allows
 * `@deepseek-ai/cordis` patch updates, so the resolved package version can
 * differ from the tagged vendor version; record what is really installed.
 */
export function hostFingerprint({ env = process.env } = {}) {
  const install = resolveDshInstall({ env })
  if (!install) return null
  const read = (file) => {
    try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null }
  }
  const dsh = read(path.join(install, 'package.json'))
  const cordisCandidates = [
    path.join(install, 'node_modules', '@deepseek-ai', 'cordis', 'package.json'),
    path.join(install, '..', '..', '@deepseek-ai', 'cordis', 'package.json'),
    path.join(install, '..', 'cordis', 'package.json'),
  ]
  let cordis = null
  for (const file of cordisCandidates) {
    cordis = read(file)
    if (cordis) break
  }
  return {
    source: 'installed dsh',
    installDir: install,
    dshVersion: dsh?.version ?? null,
    cordisVersion: cordis?.version ?? null,
    nodeVersion: process.version,
    platform: `${process.platform}-${process.arch}`,
  }
}

/**
 * Return the declared DSH range(s) and where they came from.
 * `engines.dsh` alone decides; DSH peers are used only when it is absent,
 * matching app-boot's `evaluatePluginCompatibility` rule.
 */
export function declaredRanges(manifest) {
  const engines = manifest && typeof manifest.engines === 'object' && manifest.engines !== null
    ? manifest.engines
    : {}
  if (typeof engines.dsh === 'string' && engines.dsh.trim() !== '') {
    return {
      source: 'engines.dsh',
      range: engines.dsh.trim(),
      ranges: [engines.dsh.trim()],
      valid: validRange(engines.dsh.trim()),
      workspace: engines.dsh.trim().startsWith('workspace:'),
    }
  }
  const peers = manifest && typeof manifest.peerDependencies === 'object' && manifest.peerDependencies !== null
    ? Object.entries(manifest.peerDependencies).filter(([name, range]) => DSH_PEER.test(name) && typeof range === 'string')
    : []
  if (peers.length > 0) {
    const ranges = peers.map(([, range]) => range.trim())
    const workspace = ranges.some(range => range.startsWith('workspace:'))
    return {
      source: 'dsh-peers',
      range: ranges.join(' || '),
      ranges,
      valid: ranges.every(range => validRange(range) || range.startsWith('workspace:')),
      workspace,
      peers: peers.map(([name, range]) => ({ name, range: range.trim() })),
    }
  }
  return null
}

/**
 * Whether one released version is admitted by the declaration. A workspace:
 * peer is the host's special runtime placeholder, so the matrix marks it
 * not-evaluable instead of pretending it has a universal range.
 */
export function admittedBy(manifest, version) {
  const declaration = declaredRanges(manifest)
  if (!declaration) {
    // DSH's evaluatePluginCompatibility returns undefined (compatible) when
    // neither engines.dsh nor a DSH peer range is declared. Admission is not
    // evidence, but the matrix must not present the package as excluded.
    return { admitted: true, evaluable: true, unconstrained: true, declaration: null, reason: 'no engines.dsh or DSH peer range declared; DSH imposes no constraint' }
  }
  if (declaration.workspace) {
    return { admitted: null, evaluable: false, declaration, reason: 'workspace: range cannot be enumerated as a released-version set' }
  }
  if (!declaration.valid) {
    return { admitted: false, evaluable: true, declaration, reason: 'declared range is not valid SemVer' }
  }
  if (declaration.source === 'engines.dsh') {
    return {
      admitted: satisfies(version, declaration.range),
      evaluable: true,
      declaration,
      reason: null,
    }
  }
  const admitted = declaration.ranges.every(range => satisfies(version, range))
  return { admitted, evaluable: true, declaration, reason: null }
}

/** Extract package-declared host evidence without executing the package. */
export function evidenceByHost(manifest) {
  const evidence = new Map()
  const put = (version, record) => {
    if (typeof version !== 'string' || version === '' || version === 'not-run') return
    const previous = evidence.get(version) ?? { version, levels: [], records: [] }
    previous.levels.push(record.level)
    previous.records.push(record)
    evidence.set(version, previous)
  }
  const compatum = manifest?.dsh?.compatum
  if (Array.isArray(compatum?.evidence)) {
    for (const record of compatum.evidence) {
      if (record?.host?.name !== 'dsh') continue
      put(record.host.version, {
        source: 'dsh.compatum.evidence',
        level: record.level ?? 'declared',
        result: record.result ?? null,
        checkedAt: record.checkedAt ?? null,
        reportPath: record.reportPath ?? null,
      })
    }
  }
  const workshopVersions = manifest?.dshWorkshop?.compatibility?.dshVersions
  if (Array.isArray(workshopVersions)) {
    for (const version of workshopVersions) {
      put(version, {
        source: 'dshWorkshop.compatibility.dshVersions',
        level: 'declared',
        result: null,
        checkedAt: null,
        reportPath: null,
      })
    }
  }
  return evidence
}

function evidenceLevel(levels) {
  if (levels.includes('tested')) return 'tested'
  if (levels.includes('checked')) return 'checked'
  if (levels.includes('declared')) return 'declared'
  return 'not-run'
}

/**
 * Explain the prerelease-boundary trap in a declared range.
 * This is advisory text, never a verdict.
 */
export function rangeBoundaryWarnings(declaration) {
  if (!declaration || declaration.source !== 'engines.dsh' || !declaration.valid) return []
  const warnings = []
  for (const match of declaration.range.matchAll(/<\s*(\d+)\.(\d+)\.(\d+)(?!-)/g)) {
    const [full, major, minor, patch] = match
    warnings.push({
      code: 'upper-bound-includes-prereleases',
      message: `The upper bound ${full.trim()} admits ${major}.${minor}.${patch}-rc.* under includePrerelease: true; use <${major}.${minor}.${patch}-0 to close this line.`,
    })
  }
  const rcMatch = /^\s*\^0\.(\d+)\.0-rc\.\d+\s*$/.exec(declaration.range)
    || /^\s*>=\s*0\.(\d+)\.0-rc\.\d+\s+<\s*0\.(\d+)\.0-0\s*$/.exec(declaration.range)
  if (rcMatch && (rcMatch[2] === undefined || Number(rcMatch[2]) === Number(rcMatch[1]) + 1)) {
    warnings.push({
      code: 'narrow-rc-range',
      message: `This range is deliberately anchored to a tested rc release; it excludes earlier prereleases of 0.${rcMatch[1]}.0.`,
    })
  }
  return warnings
}

/**
 * Build the full matrix. `hostVersion` is optional prose context; it does not
 * change admission or evidence.
 */
export function buildCompatMatrix(manifest, { releases: data = loadReleases(), hostVersion = null, targetHost: requestedTarget = null, fingerprint = null } = {}) {
  const declaration = declaredRanges(manifest)
  const evidence = evidenceByHost(manifest)
  const rows = data.releases.map(release => {
    const admission = admittedBy(manifest, release.version)
    const record = evidence.get(release.version)
    return {
      version: release.version,
      publishedAt: release.publishedAt ?? null,
      cordis: release.cordis ?? null,
      upstreamCordis: release.upstreamCordis ?? null,
      node: release.node ?? null,
      admitted: admission.admitted,
      evaluable: admission.evaluable,
      evidence: record ? {
        status: evidenceLevel(record.levels),
        sources: [...new Set(record.records.map(item => item.source))],
        results: record.records.map(item => item.result).filter(Boolean),
      } : { status: 'not-run', sources: [], results: [] },
    }
  })
  const admitted = rows.filter(row => row.admitted === true)
  const notAdmitted = rows.filter(row => row.admitted === false)
  const notEvaluable = rows.filter(row => row.admitted === null)
  const withEvidence = admitted.filter(row => row.evidence.status !== 'not-run')
  const withoutEvidence = admitted.filter(row => row.evidence.status === 'not-run')
  const current = data.current
  const currentRow = current ? rows.find(row => row.version === current.version) : null
  const targetRow = requestedTarget ? rows.find(row => row.version === requestedTarget) : null
  const targetEvidence = requestedTarget ? evidence.get(requestedTarget) : null
  const targetRelease = requestedTarget ? data.releases.find(release => release.version === requestedTarget) : null
  const targetAdmission = requestedTarget ? admittedBy(manifest, requestedTarget) : null
  return {
    schema: 'dsh-compat-matrix/1',
    generatedAt: data.asOf,
    subject: manifest?.name ? { name: manifest.name, version: manifest.version ?? null } : null,
    declared: declaration,
    current: current ? {
      version: current.version,
      admitted: currentRow?.admitted ?? null,
      evidence: currentRow?.evidence.status ?? 'not-run',
    } : null,
    hostVersion: hostVersion ?? null,
    hostFingerprint: fingerprint,
    targetHost: requestedTarget ? {
      version: requestedTarget,
      released: Boolean(targetRelease),
      publishedAt: targetRelease?.publishedAt ?? null,
      cordis: targetRelease?.cordis ?? null,
      node: targetRelease?.node ?? null,
      admitted: targetAdmission?.admitted ?? null,
      evaluable: targetAdmission?.evaluable ?? null,
      evidence: targetEvidence ? evidenceLevel(targetEvidence.levels) : 'not-run',
    } : null,
    counts: {
      released: rows.length,
      admitted: admitted.length,
      admittedWithEvidence: withEvidence.length,
      admittedWithoutEvidence: withoutEvidence.length,
      notAdmitted: notAdmitted.length,
      notEvaluable: notEvaluable.length,
    },
    admitted,
    notAdmitted,
    notEvaluable,
    boundaryWarnings: rangeBoundaryWarnings(declaration),
    notClaimed: [
      'admission is a semver claim, not a boot or runtime result',
      'package-declared evidence is author-declared unless an independently verified record is linked',
      'no compatibility certification, endorsement, security audit, or ranking',
    ],
  }
}

function usage() {
  return `dsh-standards compat [package-dir] [options]

Show which released DSH hosts a package's engines.dsh/DSH-peer range admits,
and which of those admitted hosts carry package-declared evidence.

Options:
  --json                 print dsh-compat-matrix/1 JSON
  --out <file>           write JSON to a file
  --format text|json     output format (default: text)
  --host-version <v>     record the currently considered host version (does not change admission)
  --target-host <v>      evaluate admission for one target (may be unreleased; shown separately)
  --help                 show this help

Exit codes: 0 matrix produced; 3 usage/unreadable input; 4 package.json missing.
The command never installs a host and never executes plugin code.`
}

export function formatCompatText(matrix) {
  const lines = []
  lines.push(`${matrix.schema} — ${matrix.subject ? `${matrix.subject.name}@${matrix.subject.version ?? '?'}` : 'unidentified package'}`)
  if (!matrix.declared) {
    lines.push('declared: none (no engines.dsh or @deepseek-ai/dsh* peer range)')
  } else {
    lines.push(`declared: ${matrix.declared.source} = ${matrix.declared.range}`)
  }
  lines.push(`released hosts inspected: ${matrix.counts.released} (${matrix.generatedAt})`)
  lines.push(`admitted: ${matrix.counts.admitted}; admitted with evidence: ${matrix.counts.admittedWithEvidence}; admitted without evidence: ${matrix.counts.admittedWithoutEvidence}; not admitted: ${matrix.counts.notAdmitted}; not evaluable: ${matrix.counts.notEvaluable}`)
  if (matrix.current) {
    lines.push(`current release: ${matrix.current.version}; admitted=${matrix.current.admitted === null ? 'not-evaluable' : matrix.current.admitted}; evidence=${matrix.current.evidence}`)
  }
  if (matrix.hostVersion) lines.push(`host version supplied: ${matrix.hostVersion}`)
  if (matrix.targetHost) lines.push(`target host: ${matrix.targetHost.version} (released=${matrix.targetHost.released}; admitted=${matrix.targetHost.admitted === null ? 'not-evaluable' : matrix.targetHost.admitted}; evidence=${matrix.targetHost.evidence})`)
  if (matrix.hostFingerprint) {
    const f = matrix.hostFingerprint
    lines.push(`installed host fingerprint: dsh ${f.dshVersion ?? '?'} / cordis ${f.cordisVersion ?? '?'} / node ${f.nodeVersion} / ${f.platform}`)
  }
  if (matrix.counts.admittedWithoutEvidence > 0) {
    lines.push('')
    lines.push('Admitted without package-declared evidence:')
    for (const row of matrix.admitted.filter(item => item.evidence.status === 'not-run')) {
      lines.push(`  - ${row.version} (cordis ${row.cordis ?? '?'})`)
    }
  }
  if (matrix.counts.admittedWithEvidence > 0) {
    lines.push('')
    lines.push('Admitted with declared/checked/tested evidence:')
    for (const row of matrix.admitted.filter(item => item.evidence.status !== 'not-run')) {
      lines.push(`  - ${row.version}: ${row.evidence.status} (${row.evidence.sources.join(', ') || 'unknown source'})`)
    }
  }
  if (matrix.boundaryWarnings.length > 0) {
    lines.push('')
    lines.push('Range-boundary advisories:')
    for (const warning of matrix.boundaryWarnings) lines.push(`  - ${warning.message}`)
  }
  lines.push('')
  lines.push('Not claimed: ' + matrix.notClaimed.join('; '))
  return lines.join('\n') + '\n'
}

export async function runCompat(argv = []) {
  const options = { target: '.', format: 'text', out: null, hostVersion: null, targetHost: null }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--help' || arg === '-h') { process.stdout.write(usage()); return 0 }
    if (arg === '--json') { options.format = 'json'; continue }
    if (arg === '--out') { options.out = argv[++index]; continue }
    if (arg.startsWith('--out=')) { options.out = arg.slice('--out='.length); continue }
    if (arg === '--format') { options.format = argv[++index]; continue }
    if (arg.startsWith('--format=')) { options.format = arg.slice('--format='.length); continue }
    if (arg === '--host-version') { options.hostVersion = argv[++index]; continue }
    if (arg.startsWith('--host-version=')) { options.hostVersion = arg.slice('--host-version='.length); continue }
    if (arg === '--target-host') { options.targetHost = argv[++index]; continue }
    if (arg.startsWith('--target-host=')) { options.targetHost = arg.slice('--target-host='.length); continue }
    if (arg.startsWith('--')) { process.stderr.write(`compat: unknown option ${arg}\n`); return 3 }
    if (options.target !== '.') { process.stderr.write('compat: expected one package directory\n'); return 3 }
    options.target = arg
  }
  if (!['text', 'json'].includes(options.format)) { process.stderr.write(`compat: unsupported format ${options.format}\n`); return 3 }
  const dir = path.resolve(options.target)
  let manifest
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
  } catch (error) {
    process.stderr.write(`compat: cannot read ${path.join(dir, 'package.json')}: ${error.message}\n`)
    return 4
  }
  const matrix = buildCompatMatrix(manifest, {
    hostVersion: options.hostVersion,
    targetHost: options.targetHost,
    fingerprint: hostFingerprint(),
  })
  const text = options.format === 'json' ? JSON.stringify(matrix, null, 2) + '\n' : formatCompatText(matrix)
  if (options.out) fs.writeFileSync(path.resolve(options.out), options.format === 'json' ? text : JSON.stringify(matrix, null, 2) + '\n')
  process.stdout.write(text)
  return 0
}
