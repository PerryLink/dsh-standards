import test from 'node:test'
import assert from 'node:assert/strict'
import {
  admittedBy,
  buildCompatMatrix,
  declaredRanges,
  formatCompatText,
  loadReleases,
  rangeBoundaryWarnings,
} from '../src/compat.mjs'
import { DEFAULT_RUNTIME_VERSION } from '../src/manifest.mjs'
import { DEFAULT_COMMIT, DEFAULT_CORDIS } from '../src/cli.mjs'

test('releases SSOT carries the current 0.4.0-rc.1 anchor', () => {
  const data = loadReleases()
  assert.equal(data.current.version, '0.4.0-rc.1')
  assert.equal(data.current.commit, 'a27af8b')
  assert.equal(data.current.cordis, '4.3.0')
  assert.equal(data.current.node, '^24.22.3 || >=26.13.1')
  assert.ok(data.releases.some(row => row.version === '0.4.0-rc.1'))
  assert.ok(data.releases.some(row => row.version === '0.3.0-rc.3'))
  assert.ok(data.releases.some(row => row.version === '0.2.2-rc.3'))
  assert.equal(data.current.version, DEFAULT_RUNTIME_VERSION, 'default dsh anchor must match spec/releases.json')
  assert.equal(data.current.commit, DEFAULT_COMMIT, 'default commit must match spec/releases.json')
  assert.equal(data.current.cordis, DEFAULT_CORDIS, 'default Cordis must match spec/releases.json')
})

test('compat matrix exposes the 0.4.0 prerelease upper-bound trap', () => {
  const manifest = { name: 'trap', version: '1.0.0', engines: { dsh: '>=0.3.0-rc.1 <0.4.0' } }
  const matrix = buildCompatMatrix(manifest)
  assert.equal(matrix.current.version, '0.4.0-rc.1')
  assert.equal(matrix.current.admitted, true, '<0.4.0 admits 0.4.0-rc.* under includePrerelease')
  assert.equal(matrix.counts.admitted > 0, true)
  assert.equal(matrix.counts.admittedWithoutEvidence, matrix.counts.admitted)
  assert.ok(matrix.boundaryWarnings.some(item => item.code === 'upper-bound-includes-prereleases'))
})

test('a closed 0.3 band excludes 0.4.0-rc.1; a 0.4 rc band includes the released 0.4.0 rcs', () => {
  const closed = buildCompatMatrix({ name: 'old', version: '1.0.0', engines: { dsh: '>=0.3.0-0 <0.4.0-0' } })
  assert.equal(closed.current.admitted, false)
  assert.equal(closed.boundaryWarnings.some(item => item.code === 'upper-bound-includes-prereleases'), false)
  const rc = buildCompatMatrix({ name: 'new', version: '1.0.0', engines: { dsh: '^0.4.0-rc.1' } })
  assert.equal(rc.current.admitted, true)
  assert.deepEqual(rc.admitted.map(row => row.version), ['0.4.0-rc.1', '0.4.0-rc.2', '0.4.1-alpha.1'])
})

test('peer fallback is used only without engines.dsh and requires every DSH peer', () => {
  const viaPeers = { name: 'peers', version: '1.0.0', peerDependencies: { '@deepseek-ai/dsh': '^0.3.0-rc.3', '@deepseek-ai/dsh-tools': '^0.3.0-rc.3' } }
  const declaration = declaredRanges(viaPeers)
  assert.equal(declaration.source, 'dsh-peers')
  assert.equal(admittedBy(viaPeers, '0.3.0-rc.3').admitted, true)
  const narrowed = { ...viaPeers, peerDependencies: { '@deepseek-ai/dsh': '^0.3.0-rc.3', '@deepseek-ai/dsh-tools': '^0.2.2' } }
  assert.equal(admittedBy(narrowed, '0.3.0-rc.3').admitted, false)
})

test('no declaration imposes no constraint, matching DSH evaluatePluginCompatibility', () => {
  const manifest = { name: 'unconstrained', version: '1.0.0' }
  assert.equal(admittedBy(manifest, '0.3.0-rc.3').admitted, true)
  const matrix = buildCompatMatrix(manifest)
  assert.equal(matrix.counts.admitted, matrix.counts.released)
  assert.equal(matrix.counts.admittedWithoutEvidence, matrix.counts.released)
  assert.equal(matrix.declared, null)
})

test('package-declared evidence is reported separately from admission', () => {
  const manifest = {
    name: 'evidence',
    version: '1.0.0',
    engines: { dsh: '>=0.2.2-0 <0.4.0-0' },
    dshWorkshop: { compatibility: { dshVersions: ['0.2.2-rc.3', '0.3.0-rc.3'] } },
    dsh: {
      compatum: {
        evidence: [
          { host: { name: 'dsh', version: '0.2.2-rc.3' }, level: 'tested', result: 'PASS' },
          { host: { name: 'mcp', version: '2026-07-28' }, level: 'checked', result: 'PASS' },
        ],
      },
    },
  }
  const matrix = buildCompatMatrix(manifest)
  const rc3 = matrix.admitted.find(row => row.version === '0.3.0-rc.3')
  assert.equal(rc3.evidence.status, 'declared')
  const rc3Old = matrix.admitted.find(row => row.version === '0.2.2-rc.3')
  assert.equal(rc3Old.evidence.status, 'tested')
  assert.equal(matrix.counts.admittedWithEvidence, 2)
  assert.ok(matrix.counts.admittedWithoutEvidence > 0)
})

test('invalid ranges are invalid, empty declarations are reported, and text keeps the disclaimer', () => {
  assert.equal(declaredRanges({ name: 'none', version: '1.0.0' }), null)
  const invalid = buildCompatMatrix({ name: 'bad', version: '1.0.0', engines: { dsh: 'nope' } })
  assert.equal(invalid.counts.admitted, 0)
  const matrix = buildCompatMatrix({ name: 'ok', version: '1.0.0', engines: { dsh: '^0.4.0-rc.1' } })
  const text = formatCompatText(matrix)
  assert.match(text, /dsh-compat-matrix\/1/)
  assert.match(text, /Not claimed: .*not a boot or runtime result/)
  assert.match(text, /admitted: 3/)
  assert.deepEqual(rangeBoundaryWarnings(declaredRanges({ engines: { dsh: '^0.4.0-rc.1' } })).map(item => item.code), ['narrow-rc-range'])
})

test('target host is evaluated separately from the current release and can be unreleased', () => {
  const oldBand = { name: 'old', version: '1.0.0', engines: { dsh: '>=0.2.2-0 <0.3.0-0' } }
  const closed = buildCompatMatrix(oldBand, { targetHost: '0.3.0-rc.3' })
  assert.equal(closed.targetHost.version, '0.3.0-rc.3')
  assert.equal(closed.targetHost.released, true)
  assert.equal(closed.targetHost.admitted, false)
  assert.equal(closed.current.admitted, false)
  const rcBand = { name: 'rc', version: '1.0.0', engines: { dsh: '^0.3.0-rc.3' } }
  const future = buildCompatMatrix(rcBand, { targetHost: '0.3.0' })
  assert.equal(future.targetHost.version, '0.3.0')
  assert.equal(future.targetHost.released, false)
  assert.equal(future.targetHost.admitted, true)
  assert.equal(future.targetHost.evidence, 'not-run')
  assert.match(formatCompatText(future), /target host: 0\.3\.0 \(released=false; admitted=true; evidence=not-run\)/)
})
