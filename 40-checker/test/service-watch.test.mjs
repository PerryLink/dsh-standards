import test from 'node:test'
import assert from 'node:assert/strict'
import { compareServices, extractServices } from '../scripts/service-watch.mjs'

test('service watch extracts unique ctx names and reports new/removed/untriaged services', () => {
  const text = 'ctx.alpha ctx.beta ctx.alpha ctx.gamma'
  assert.deepEqual(extractServices(text), ['alpha', 'beta', 'gamma'])
  const result = compareServices(
    ['alpha', 'beta', 'gamma'],
    ['alpha', 'beta'],
    { entries: [{ service: 'ctx.beta', decision: 'watch' }, { service: 'ctx.old', decision: 'watch' }] },
  )
  assert.deepEqual(result.added, ['gamma'])
  assert.deepEqual(result.removed, [])
  assert.deepEqual(result.newUntriaged, ['gamma'])
  assert.deepEqual(result.watchedServices, ['beta'])
  assert.deepEqual(result.staleWatchlist, ['old'])
})
