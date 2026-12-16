#!/usr/bin/env node
/**
 * Diff a DSH checkout's ctx.* service names against the rc.3 baseline and the
 * capability watchlist. This is a triage aid: a new service is not a FAIL and
 * absence from the watchlist does not mean it is safe. It is useful in CI to
 * surface new capabilities before a release is re-anchored.
 *
 * Usage:
 *   node 40-checker/scripts/service-watch.mjs --host /path/to/deepseek-harness
 *   node 40-checker/scripts/service-watch.mjs --file capabilities.txt --strict
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const BASELINE = path.join(ROOT, 'spec', 'service-baseline.json')
const WATCHLIST = path.join(ROOT, 'spec', 'capability-watchlist.json')
const DEFAULT_COMMIT = '181d6850adc0aee018af2e4d66def7f42f23e3be'

export function extractServices(text) {
  return [...new Set([...text.matchAll(/ctx\.([A-Za-z0-9_]+)/g)].map(match => match[1]))].sort()
}

export function compareServices(current, baseline, watchlist) {
  const base = new Set(baseline)
  const now = new Set(current)
  const added = current.filter(name => !base.has(name))
  const removed = baseline.filter(name => !now.has(name))
  const watched = new Set((watchlist.entries || []).map(entry => String(entry.service || '').replace(/^ctx\./, '')).filter(Boolean))
  const watchedServices = current.filter(name => watched.has(name))
  const staleWatchlist = [...watched].filter(name => !now.has(name)).sort()
  const newUntriaged = added.filter(name => !watched.has(name))
  return {
    added,
    removed,
    watchedServices,
    staleWatchlist,
    newUntriaged,
    count: { current: current.length, baseline: baseline.length, added: added.length, removed: removed.length, newUntriaged: newUntriaged.length },
  }
}

function usage() {
  return `service-watch.mjs --host <dsh-checkout> [--commit <sha>] | --file <service-list>

Compare the DSH capability-seams ctx.* names with spec/service-baseline.json and
spec/capability-watchlist.json. --strict exits 1 when a new service has no
watchlist entry or a baseline service disappeared.

Options:
  --host <dir>     read <dir>/docs/capability-seams.md via git show
  --commit <sha>   commit for --host (default: ${DEFAULT_COMMIT})
  --file <path>    read a local capability-seams text instead of a checkout
  --json           print JSON
  --strict         exit 1 on untriaged additions/removals
  --help`
}

function main() {
  const options = { host: process.env.DSH_HOST || '', commit: DEFAULT_COMMIT, file: null, json: false, strict: false }
  for (let index = 2; index < process.argv.length; index += 1) {
    const arg = process.argv[index]
    if (arg === '--host') options.host = process.argv[++index]
    else if (arg.startsWith('--host=')) options.host = arg.slice('--host='.length)
    else if (arg === '--commit') options.commit = process.argv[++index]
    else if (arg.startsWith('--commit=')) options.commit = arg.slice('--commit='.length)
    else if (arg === '--file') options.file = process.argv[++index]
    else if (arg.startsWith('--file=')) options.file = arg.slice('--file='.length)
    else if (arg === '--json') options.json = true
    else if (arg === '--strict') options.strict = true
    else if (arg === '--help' || arg === '-h') { console.log(usage()); process.exit(0) }
    else { console.error(`service-watch: unknown option ${arg}`); process.exit(3) }
  }
  let text
  let source
  if (options.file) {
    text = fs.readFileSync(path.resolve(options.file), 'utf8')
    source = path.resolve(options.file)
  } else {
    if (!options.host) { console.error('service-watch: pass --host <dsh-checkout> or --file <path>'); process.exit(3) }
    text = execFileSync('git', ['-C', options.host, 'show', `${options.commit}:docs/capability-seams.md`], { encoding: 'utf8' })
    source = `git:${options.commit}:docs/capability-seams.md`
  }
  const baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'))
  const watchlist = JSON.parse(fs.readFileSync(WATCHLIST, 'utf8'))
  const current = extractServices(text)
  const result = compareServices(current, baseline.services, watchlist)
  const report = {
    schema: 'dsh-service-watch/1',
    baseline: { asOf: baseline.asOf, dsh: baseline.anchor?.dsh, count: baseline.count },
    current: { source, count: current.length },
    ...result,
    watchlist: { entries: watchlist.entries?.length ?? 0, matched: result.watchedServices.length, stale: result.staleWatchlist.length },
    notClaimed: ['a service diff is not a capability verdict', 'baseline/watchlist membership does not mean a service is judged or safe'],
  }
  if (options.json) {
    console.log(JSON.stringify(report, null, 2))
  } else {
    console.log(`service-watch: ${report.current.count} current / ${report.baseline.count} baseline (${report.baseline.dsh})`)
    console.log(`added: ${result.added.length ? result.added.join(', ') : 'none'}`)
    console.log(`removed: ${result.removed.length ? result.removed.join(', ') : 'none'}`)
    console.log(`untriaged new services: ${result.newUntriaged.length ? result.newUntriaged.join(', ') : 'none'}`)
    console.log(`watchlist: ${report.watchlist.matched} matched, ${report.watchlist.stale} stale`)
  }
  process.exitCode = options.strict && (result.newUntriaged.length > 0 || result.removed.length > 0) ? 1 : 0
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
