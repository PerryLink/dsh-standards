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
