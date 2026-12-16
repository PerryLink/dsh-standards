#!/usr/bin/env node
/**
 * Read-only release watch: report whether the npm tags/versions are already
 * covered by spec/releases.json. It does not fetch, install, edit, or open a
 * PR; a human decides what to update.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const releases = JSON.parse(fs.readFileSync(path.join(ROOT, 'spec', 'releases.json'), 'utf8'))
const known = new Set(releases.releases.map(row => row.version))
const json = process.argv.includes('--json')

let tags = null
let versions = null
try {
  tags = JSON.parse(execFileSync('npm', ['view', '@deepseek-ai/dsh', 'dist-tags', '--json'], { encoding: 'utf8' }))
  versions = JSON.parse(execFileSync('npm', ['view', '@deepseek-ai/dsh', 'versions', '--json'], { encoding: 'utf8' }))
} catch (error) {
  console.error(`release-watch: npm lookup failed: ${error.message}`)
  process.exit(2)
}
const future = versions.filter(version => !known.has(version) && /^0\.[23]\./.test(version))
const report = {
  schema: 'dsh-release-watch/1',
  asOf: releases.asOf,
  current: releases.current?.version ?? null,
  distTags: tags,
  unknownVersions: future,
  latestInTable: tags?.latest ? known.has(tags.latest) : null,
  nextInTable: tags?.next ? known.has(tags.next) : null,
}
if (json) {
  process.stdout.write(JSON.stringify(report, null, 2) + '\n')
} else {
  console.log(`release-watch: table ${report.asOf}; current=${report.current}; npm latest=${tags?.latest ?? '?'} (known=${report.latestInTable}); next=${tags?.next ?? '?'} (known=${report.nextInTable})`)
  if (future.length === 0) console.log('release-watch: no unknown 0.2/0.3 versions')
  else console.log(`release-watch: ${future.length} unknown version(s): ${future.join(', ')}`)
}
