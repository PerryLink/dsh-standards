#!/usr/bin/env node
/**
 * Regenerate spec/releases.json from the npm registry and DSH git tags.
 *
 * This is the anchor-SSOT capture step, not a release action: it writes the
 * release table only. It never edits the normative documents and never
 * changes the default anchor constants. Review the diff, then run the normal
 * tests and update the prose/constants deliberately.
 *
 * Usage:
 *   node 40-checker/scripts/update-releases.mjs --checkout /path/to/deepseek-harness
 *   DSH_CHECKOUT=/path/to/deepseek-harness node 40-checker/scripts/update-releases.mjs --write
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const OUT = path.join(ROOT, 'spec', 'releases.json')

function arg(name, fallback = null) {
  const index = process.argv.indexOf(name)
  if (index === -1) return fallback
  return process.argv[index + 1] ?? fallback
}

const checkout = arg('--checkout', process.env.DSH_CHECKOUT || '')
const write = process.argv.includes('--write')
if (!checkout) {
  console.error('update-releases: pass --checkout <deepseek-harness> or set DSH_CHECKOUT')
  process.exit(3)
}
const run = (command, args, options = {}) => execFileSync(command, args, { encoding: 'utf8', cwd: options.cwd, maxBuffer: 64 * 1024 * 1024 })
const npmVersions = JSON.parse(run('npm', ['view', '@deepseek-ai/dsh', 'versions', '--json'], { cwd: checkout }))
const times = JSON.parse(run('npm', ['view', '@deepseek-ai/dsh', 'time', '--json'], { cwd: checkout }))
const tags = run('git', ['tag', '--list', 'dsh-v*'], { cwd: checkout }).trim().split('\n').filter(Boolean)
const tagMap = new Map(tags.map(tag => [tag.replace(/^dsh-v/, ''), tag]))
const versions = npmVersions
  .filter(version => /^0\.[234]\./.test(version))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

const releases = versions.map(version => {
  const tag = tagMap.get(version) ?? null
  let commit = null
  let cordis = null
  let upstreamCordis = null
  let node = null
  let upgradeGuideCount = null
  if (tag) {
    commit = run('git', ['rev-parse', `${tag}^{}`], { cwd: checkout }).trim()
    try { cordis = JSON.parse(run('git', ['show', `${tag}:vendor/cordis/package.json`], { cwd: checkout })).version } catch {}
    try { node = JSON.parse(run('git', ['show', `${tag}:package.json`], { cwd: checkout })).engines?.node ?? null } catch {}
    try {
      const readme = run('git', ['show', `${tag}:vendor/README.md`], { cwd: checkout })
      const line = readme.split('\n').find(item => item.startsWith('| `cordis/`'))
      if (line) upstreamCordis = line.split('|')[4].trim()
    } catch {}
    try {
      upgradeGuideCount = run('git', ['ls-tree', '-r', '--name-only', tag, 'docs/upgrade-guide'], { cwd: checkout })
        .split('\n').filter(item => item.endsWith('/guide.md')).length
    } catch {}
  }
  return { version, tag, commit, publishedAt: times[version] ?? null, cordis, upstreamCordis, node, upgradeGuideCount }
})

const current = releases.at(-1) ?? null
if (!current) {
  console.error('update-releases: no 0.2/0.3 releases found')
  process.exit(2)
}
const document = {
  schema: 'dsh-releases/1',
  asOf: new Date().toISOString().slice(0, 10),
  source: 'npm view @deepseek-ai/dsh versions/time + git tags from deepseek-ai/deepseek-harness',
  note: 'A range is a claim. Admission by semver is not evidence; this table only enumerates released versions so the matrix can show which hosts a declared engines.dsh range admits. `upgradeGuideCount` is the number of guide.md files in the tag, not a count of breaking changes.',
  current,
  releases,
}
const text = JSON.stringify(document, null, 2) + '\n'
if (write) {
  fs.writeFileSync(OUT, text)
  console.log(`update-releases: wrote ${path.relative(process.cwd(), OUT)} (${releases.length} releases; current ${current.version})`)
} else {
  process.stdout.write(text)
  console.error(`update-releases: dry run (${releases.length} releases; pass --write to update ${path.relative(process.cwd(), OUT)})`)
}
