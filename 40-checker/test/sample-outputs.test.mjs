import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULT_RUNTIME_VERSION } from '../src/manifest.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), 'utf8')

test('sample20/sample60 results are versioned so a new anchor cannot overwrite an old snapshot', () => {
  for (const sample of ['sample20-ci', 'sample60-ci']) {
    const script = read(`40-checker/scripts/${sample}.mjs`)
    assert.match(script, /DEFAULT_RUNTIME_VERSION/, sample)
    assert.match(script, new RegExp(`${sample}-\\$\\{targetVersion\\}`), sample)
    assert.match(script, /process\.env\.DSH_SAMPLE_VERSION/, sample)
    const workflow = read(`.github/workflows/${sample === 'sample20-ci' ? 'sample20' : 'sample60'}.yml`)
    assert.ok(workflow.includes(`results/${sample}-${DEFAULT_RUNTIME_VERSION}`), `${sample} workflow upload path must match the versioned output`)
  }
})

test('entry18 and web runtime outputs are versioned and the blocked row uses the same directory', () => {
  const script = read('40-checker/scripts/entry18-ci.mjs')
  assert.match(script, /fullbase-\$\{manifest\.targetDshVersion\}/)
  const entry = read('.github/workflows/entry18-runtime.yml')
  assert.match(entry, /fullbase-\$\{manifest\.targetDshVersion\}/)
  assert.equal(entry.includes("path.join('40-checker', 'results', 'entry', '18', 'fullbase')"), false, 'blocked synthesis must not write the unversioned directory')
  assert.ok(entry.includes('results/entry/18/fullbase-0.3.0-rc.3/summary.json'))
  const web = read('.github/workflows/web-runtime.yml')
  assert.ok(web.includes('results/webruntime-0.3.0-rc.3/'))
})
