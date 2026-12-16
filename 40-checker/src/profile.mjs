/**
 * Static DSH profile / bundle composition inspection (E4, 1.8.0).
 *
 * This is deliberately a *static* check of the profile directory. It does not
 * boot a host, import a plugin, or claim that a composed configuration is
 * runnable. The launcher's layer order, whole-config replacement, resolution
 * graph and `skippedBundles` decision remain a host run (`--dump-config` or a
 * real profile boot) and are reported as not-run.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { admittedBy, declaredRanges, loadReleases } from './compat.mjs'

const PACKAGE_NAME = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/
const EXACT_VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/
const ROW_NAME = /^\s*name:\s*['"]?([^'"\s#]+)['"]?/

function readJson(file) {
  try { return { value: JSON.parse(fs.readFileSync(file, 'utf8')), error: null } } catch (error) { return { value: null, error: error.message } }
}

function hash(file) {
  try { return `sha256:${crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}` } catch { return null }
}

function inside(root, absolute) {
  const relative = path.relative(root, absolute)
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative))
}

/** Extract row names from the common patch shape; advisory, not a YAML parser. */
export function patchRowNames(text) {
  const rows = []
  const lines = text.split(/\r?\n/)
  let lastId = null
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const id = /^\s*(?:-\s*)?id:\s*['"]?([^'"\s#]+)['"]?/.exec(line)
    if (id) lastId = id[1]
    const name = ROW_NAME.exec(line)
    if (name) rows.push({ id: lastId, name: name[1], line: index + 1 })
  }
  return rows
}

function packageNameOfSpecifier(specifier) {
  if (!specifier || specifier.startsWith('.') || specifier.startsWith('/') || specifier.includes(':') || specifier.includes('$')) return null
  if (specifier.startsWith('@')) {
    const parts = specifier.split('/')
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : null
  }
  return specifier.split('/')[0] || null
}

function bundleCompatibility(manifest, targetVersion, releaseVersion) {
  const declaration = declaredRanges(manifest)
  if (!declaration) return { status: 'pass', detail: 'no engines.dsh or DSH peer constraint', admitted: null }
  if (!declaration.valid || declaration.workspace) return { status: 'warn', detail: `declared range is ${declaration.workspace ? 'a workspace: value' : 'not valid SemVer'}; DSH treats it as incompatible`, admitted: false }
  const admission = admittedBy(manifest, targetVersion)
  if (admission.evaluable && admission.admitted === false) {
    return { status: 'warn', detail: `${declaration.source} range ${declaration.range} does not admit ${releaseVersion}`, admitted: false, declaration: declaration.range }
  }
  return { status: 'pass', detail: `${declaration.source} range ${declaration.range} admits ${releaseVersion}`, admitted: true, declaration: declaration.range }
}

function patchShape(bundleDir, manifest) {
  const raw = manifest?.dsh?.bundle?.patch
  const files = []
  const problems = []
  if (raw === undefined) {
    problems.push('dsh.bundle.patch is missing; the package would install as a plain dependency and activate no layer')
  } else {
    const entries = Array.isArray(raw) ? raw : [raw]
    for (const entry of entries) {
      if (typeof entry !== 'string' || entry.trim() === '') { problems.push('dsh.bundle.patch must be a non-empty string or array of strings'); continue }
      if (path.isAbsolute(entry) || entry.startsWith('~') || entry.includes('$') || entry.split(/[\\/]/).includes('..')) {
        problems.push(`patch path escapes the bundle: ${entry}`)
        continue
      }
      const absolute = path.resolve(bundleDir, entry)
      if (!inside(bundleDir, absolute)) { problems.push(`patch path escapes the bundle: ${entry}`); continue }
      if (!fs.existsSync(absolute)) { problems.push(`patch file is missing: ${entry}`); continue }
      files.push(entry)
    }
  }
  const platforms = manifest?.dsh?.bundle?.platforms
  const platformProblems = []
  if (platforms !== undefined) {
    if (!Array.isArray(platforms) || platforms.length === 0) platformProblems.push('dsh.bundle.platforms must be a non-empty string array')
    else if (platforms.some(value => typeof value !== 'string' || !/^(?:aix|android|darwin|freebsd|linux|openbsd|sunos|win32|wsl)$/.test(value))) {
      platformProblems.push('dsh.bundle.platforms values must be Node platform names or "wsl"')
    }
  }
  if (manifest?.dsh?.bundle?.listedByDefault !== undefined && typeof manifest.dsh.bundle.listedByDefault !== 'boolean') platformProblems.push('dsh.bundle.listedByDefault must be a boolean')
  return { raw, files, problems, platformProblems }
}

function findBundle(profileDir, name) {
  if (!PACKAGE_NAME.test(name)) return { dir: null, reason: 'bundle name is not a valid package name' }
  const dir = path.join(profileDir, 'node_modules', ...name.split('/'))
  const manifest = path.join(dir, 'package.json')
  if (fs.existsSync(manifest)) return { dir, manifest: readJson(manifest).value, reason: null }
  return { dir: null, manifest: null, reason: `not installed at node_modules/${name}; node_modules may be missing` }
}

export function checkProfile(profileDir, { targetHost = null, releases = loadReleases() } = {}) {
  const dir = path.resolve(profileDir)
  const manifestFile = path.join(dir, 'package.json')
  const parsed = readJson(manifestFile)
  const checks = []
  const hashes = {}
  const add = (id, title, result, detail, evidence = []) => checks.push({ id, title, result, detail, evidence })
  if (!parsed.value || typeof parsed.value !== 'object' || Array.isArray(parsed.value)) {
    return {
      schema: 'profile-conformance/1',
      subject: { name: null, version: null, path: dir },
      targetHost,
      checks: [{ id: 'P-1', title: 'profile manifest', result: 'fail', detail: `cannot read package.json: ${parsed.error}`, evidence: ['package.json'] }],
      summary: { pass: 0, warn: 0, fail: 1, notRun: 0 },
      conclusion: { status: 'structural-fail', runtime: 'not-run' },
      layers: [],
      hashes,
      notClaimed: ['static profile inspection, not a host boot', 'no certification, ranking, or security audit'],
    }
  }
  const manifest = parsed.value
  hashes['package.json'] = hash(manifestFile)
  const profile = manifest?.dsh?.profile
  const bundles = profile?.bundles
  add('P-1', 'profile manifest', profile && typeof profile === 'object' && !Array.isArray(profile) ? 'pass' : 'fail',
    profile && typeof profile === 'object' && !Array.isArray(profile) ? 'dsh.profile is present' : 'dsh.profile must be an object',
    ['package.json#dsh.profile'])
  if (!Array.isArray(bundles)) {
    add('P-2', 'ordered bundle list', 'fail', 'dsh.profile.bundles must be an array of package names', ['package.json#dsh.profile.bundles'])
    bundles || []
  } else {
    const invalid = bundles.filter(name => typeof name !== 'string' || !PACKAGE_NAME.test(name))
    const duplicates = bundles.filter((name, index) => typeof name === 'string' && bundles.indexOf(name) !== index)
    add('P-2', 'ordered bundle list', invalid.length ? 'fail' : duplicates.length ? 'warn' : 'pass',
      invalid.length ? `invalid bundle name(s): ${invalid.slice(0, 5).join(', ')}` : duplicates.length ? `duplicate bundle(s): ${[...new Set(duplicates)].join(', ')}` : `${bundles.length} bundle(s), no duplicates`,
      ['package.json#dsh.profile.bundles'])
  }
  const target = targetHost ?? releases.current?.version ?? null
  const release = releases.releases.find(row => row.version === target) ?? null
  const layerRows = []
  const rowOwners = new Map()
  const layers = []
  if (Array.isArray(bundles)) {
    for (const name of bundles) {
      if (typeof name !== 'string') continue
      const found = findBundle(dir, name)
      if (!found.manifest) {
        add('P-3', 'bundle package', 'not-run', `${name}: ${found.reason}`, [`node_modules/${name}/package.json`])
        layers.push({ name, resolved: false, reason: found.reason })
        continue
      }
      const bundleDir = path.dirname(path.join(dir, 'node_modules', ...name.split('/'), 'package.json'))
      const bundleManifest = found.manifest
      const shape = patchShape(bundleDir, bundleManifest)
      const compat = target ? bundleCompatibility(bundleManifest, target, release?.version ?? target) : { status: 'not-run', detail: 'no target host' }
      const declared = new Set([
        ...Object.keys(bundleManifest.dependencies ?? {}),
        ...Object.keys(bundleManifest.optionalDependencies ?? {}),
        ...Object.keys(bundleManifest.peerDependencies ?? {}),
        ...Object.keys(bundleManifest.devDependencies ?? {}),
      ])
      const rows = []
      for (const file of shape.files) {
        const absolute = path.resolve(bundleDir, file)
        hashes[`node_modules/${name}/${file}`] = hash(absolute)
        const names = patchRowNames(fs.readFileSync(absolute, 'utf8'))
        for (const row of names) {
          rows.push({ ...row, file: `node_modules/${name}/${file}` })
          layerRows.push({ bundle: name, name: row.name })
          if (!rowOwners.has(row.name)) rowOwners.set(row.name, [])
          rowOwners.get(row.name).push(name)
          const packageName = packageNameOfSpecifier(row.name)
          if (packageName && !declared.has(packageName) && !row.name.startsWith('.') && !row.name.startsWith('/')) {
            // DSH 0.2.3-alpha.2 prefers the bundle's own dependencies for inserted rows.
            add('P-5', 'row package ownership', 'warn', `${name}: row ${row.name} is not declared in the bundle's dependencies/optional/peer/dev dependencies`, [`node_modules/${name}/${file}:${row.line}`])
          }
        }
      }
      if (shape.problems.length > 0) add('P-3', 'bundle patch', 'fail', `${name}: ${shape.problems.join('; ')}`, shape.files.map(file => `node_modules/${name}/${file}`))
      else if (shape.files.length === 0 && shape.raw !== undefined) add('P-3', 'bundle patch', 'warn', `${name}: no patch file resolved`, [])
      if (shape.platformProblems.length > 0) add('P-3', 'bundle metadata', 'fail', `${name}: ${shape.platformProblems.join('; ')}`, [`node_modules/${name}/package.json#dsh.bundle`])
      if (compat.status === 'warn') add('P-4', 'bundle target-host compatibility', 'warn', `${name}: ${compat.detail}`, [`node_modules/${name}/package.json#engines`])
      if (bundleManifest?.dsh?.profile) add('P-1', 'profile/bundle roles', 'warn', `${name}: package declares both dsh.bundle and dsh.profile; the host treats bundle and profile as separate roles`, [`node_modules/${name}/package.json`])
      layers.push({ name, version: bundleManifest.version ?? null, resolved: true, patch: shape.files, rows, compatibility: compat.status, listedByDefault: bundleManifest?.dsh?.bundle?.listedByDefault ?? null })
    }
  }
  const duplicates = [...rowOwners.entries()].filter(([, owners]) => new Set(owners).size > 1).map(([name, owners]) => ({ name, bundles: [...new Set(owners)] }))
  if (duplicates.length > 0) add('P-5', 'row names across bundles', 'warn', duplicates.map(item => `${item.name} in ${item.bundles.join(', ')}`).join('; '), [])
  const profilePatch = path.join(dir, 'cordis.patch.yml')
  if (!fs.existsSync(profilePatch)) {
    add('P-6', 'profile patch', 'warn', 'cordis.patch.yml is absent; the launcher can create it, but its composition is not inspected', ['cordis.patch.yml'])
  } else {
    hashes['cordis.patch.yml'] = hash(profilePatch)
    const text = fs.readFileSync(profilePatch, 'utf8').replace(/^\uFEFF/, '')
    const meaningful = text.split(/\r?\n/).filter(line => line.trim() !== '' && !line.trim().startsWith('#')).join('\n').trim()
    if (meaningful === '') add('P-6', 'profile patch', 'fail', 'cordis.patch.yml is empty or comments-only; DSH fails boot (use [] to disable the layer)', ['cordis.patch.yml'])
    else if (meaningful === '[]') add('P-6', 'profile patch', 'pass', 'explicit empty layer []', ['cordis.patch.yml'])
    else if (!meaningful.startsWith('-') && !meaningful.startsWith('[')) add('P-6', 'profile patch', 'fail', 'cordis.patch.yml must be a YAML sequence (or [])', ['cordis.patch.yml'])
    else add('P-6', 'profile patch', 'pass', 'profile patch is present; layer semantics need a host run', ['cordis.patch.yml'])
  }
  const compatFile = path.join(dir, 'compatibility.json')
  if (fs.existsSync(compatFile)) {
    hashes['compatibility.json'] = hash(compatFile)
    const parsedCompat = readJson(compatFile)
    if (!parsedCompat.value || typeof parsedCompat.value !== 'object' || Array.isArray(parsedCompat.value)) {
      add('P-7', 'compatibility exemptions', 'warn', 'compatibility.json is malformed; the host starts and reports rejected records', ['compatibility.json'])
    } else {
      const bad = []
      for (const [key, value] of Object.entries(parsedCompat.value)) {
        const match = /^((?:@[^/]+\/)?[^@]+)@(.+)$/.exec(key)
        if (!match || !PACKAGE_NAME.test(match[1]) || !EXACT_VERSION.test(match[2])) bad.push(`key ${key}`)
        if (!Array.isArray(value) || value.some(item => typeof item !== 'string' || !EXACT_VERSION.test(item))) bad.push(`values for ${key}`)
      }
      add('P-7', 'compatibility exemptions', bad.length ? 'warn' : 'pass', bad.length ? `rejected/malformed exemption(s): ${bad.slice(0, 5).join('; ')}` : `${Object.keys(parsedCompat.value).length} exact exemption(s)`, ['compatibility.json'])
    }
  } else {
    add('P-7', 'compatibility exemptions', 'pass', 'no compatibility.json (no exemptions)', [])
  }
  add('P-8', 'host composition', 'not-run', 'layer order, whole-config replacement, resolution graph, skippedBundles and plugin-manager effects require `dsh --profile ... --dump-config` or a host run', [])
  const summary = { pass: 0, warn: 0, fail: 0, notRun: 0 }
  for (const check of checks) {
    if (check.result === 'pass') summary.pass += 1
    else if (check.result === 'warn') summary.warn += 1
    else if (check.result === 'not-run') summary.notRun += 1
    else summary.fail += 1
  }
  const bundleNotRun = checks.some(check => check.id === 'P-3' && check.result === 'not-run')
  const conclusion = summary.fail > 0 ? 'structural-fail' : summary.warn > 0 ? 'structural-warn' : bundleNotRun ? 'structural-incomplete' : 'structural-pass'
  return {
    schema: 'profile-conformance/1',
    asOf: releases.asOf ?? null,
    subject: { name: manifest.name ?? null, version: manifest.version ?? null, path: dir },
    targetHost: target ? { version: target, released: Boolean(release), cordis: release?.cordis ?? null, node: release?.node ?? null } : null,
    checks,
    summary,
    conclusion: {
      status: conclusion,
      runtime: 'not-run',
      note: 'Static inspection only; no host profile was booted and no plugin was imported.',
    },
    layers,
    rowCount: layerRows.length,
    hashes,
    notClaimed: [
      'static profile composition, not a host boot or dump-config',
      'no compatibility, certification, endorsement, security audit, or ranking',
      'a clean structure does not prove that bundles compose or load',
    ],
  }
}

export function formatProfileText(report) {
  const lines = []
  lines.push(`${report.schema} — ${report.subject.name ?? 'unidentified profile'}${report.subject.version ? `@${report.subject.version}` : ''}`)
  lines.push(`target host: ${report.targetHost ? `${report.targetHost.version}${report.targetHost.released ? '' : ' (not in releases SSOT)'}` : 'not specified'}`)
  for (const check of report.checks) lines.push(`${check.result.toUpperCase().padEnd(8)} ${check.id} ${check.title}: ${check.detail}`)
  lines.push('')
  lines.push(`summary: ${report.summary.pass} pass, ${report.summary.warn} warn, ${report.summary.fail} fail, ${report.summary.notRun} not-run`)
  lines.push(`conclusion: ${report.conclusion.status}; runtime=${report.conclusion.runtime}`)
  lines.push('Not claimed: ' + report.notClaimed.join('; '))
  return lines.join('\n') + '\n'
}

function usage() {
  return `dsh-standards profile [profile-dir] [options]

Static profile/bundle composition inspection (profile-conformance/1). It never
boots a host or imports a plugin.

Options:
  --target-host <version>  host version for bundle compatibility (default: releases.json current)
  --json                   print JSON
  --format text|json
  --out <file>             write JSON to a file
  --help`
}

export async function runProfile(argv = []) {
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
    if (arg.startsWith('--')) { process.stderr.write(`profile: unknown option ${arg}\n`); return 3 }
    if (options.target !== '.') { process.stderr.write('profile: expected one profile directory\n'); return 3 }
    options.target = arg
  }
  if (!['text', 'json'].includes(options.format)) { process.stderr.write(`profile: unsupported format ${options.format}\n`); return 3 }
  const report = checkProfile(options.target, { targetHost: options.targetHost })
  const text = options.format === 'json' ? JSON.stringify(report, null, 2) + '\n' : formatProfileText(report)
  if (options.out) fs.writeFileSync(path.resolve(options.out), options.format === 'json' ? text : JSON.stringify(report, null, 2) + '\n')
  process.stdout.write(text)
  return report.summary.fail > 0 ? 1 : 0
}
