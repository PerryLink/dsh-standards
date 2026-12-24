import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CAPABILITIES, KNOWN_CAPABILITIES, RESERVED_CAPABILITIES } from '../src/declarations.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')

test('0.4.0-alpha.1 service watchlist is complete enough to classify each entry and never claims PASS', () => {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'spec', 'capability-watchlist.json'), 'utf8'))
  assert.equal(data.schema, 'dsh-capability-watchlist/1')
  assert.equal(data.anchor.dsh, '0.4.0-alpha.1')
  assert.equal(data.anchor.cordis, '4.2.2-alpha.3')
  assert.ok(Array.isArray(data.entries) && data.entries.length > 0)
  for (const entry of data.entries) {
    assert.match(entry.service, /^ctx\.[A-Za-z][A-Za-z0-9]*$/)
    assert.ok(['judged', 'reserved', 'watch'].includes(entry.decision), entry.service)
    assert.ok(entry.reason && entry.reason.length > 0, entry.service)
    if (entry.decision === 'judged') {
      assert.ok(entry.capability && CAPABILITIES.has(entry.capability), `${entry.service} judged by ${entry.capability}`)
    }
    if (entry.decision === 'reserved') {
      assert.ok(entry.capability && RESERVED_CAPABILITIES.has(entry.capability), `${entry.service} reserved as ${entry.capability}`)
    }
    if (entry.decision === 'watch') assert.equal(entry.capability, null)
  }
  // Every newly reserved id must be known to the checker and stay outside the judged set.
  for (const id of ['agents:control', 'agent-presets:manage', 'skills:provide', 'commands:register', 'exec-host:connect', 'im:control', 'auth:account', 'dynamic-plugin:run', 'model:select']) {
    assert.ok(KNOWN_CAPABILITIES.has(id), id)
    assert.equal(CAPABILITIES.has(id), false, `${id} must not be promoted without a trigger/policy`)
  }
})
