/**
 * Static G4 check: when `dsh.client` exists, the package must expose
 * `exports["./client"]` and that target must exist in the package.
 *
 * This is a static shape check. It does not prove the client module loads or
 * renders; that is a runtime/UI probe and is reported separately.
 */
import path from 'node:path'
import { isFile } from './util.mjs'
import { satisfies, validRange } from './semver.mjs'

function clientTarget(exported) {
  if (typeof exported === 'string') return exported
  if (exported && typeof exported === 'object' && !Array.isArray(exported)) {
    for (const key of ['default', 'import', 'require', 'node', 'browser']) {
      if (typeof exported[key] === 'string') return exported[key]
    }
    for (const value of Object.values(exported)) {
      const nested = clientTarget(value)
      if (nested) return nested
    }
  }
  return null
}

export function checkClientShape(manifest, dir = null) {
  const hasClient = manifest?.dsh?.client !== undefined
  if (!hasClient) {
    return {
      hasClient: false,
      ok: true,
      result: 'NA',
      reason: 'no dsh.client declaration',
    }
  }
  const client = manifest.dsh.client
  const failures = []
  const warnings = []
  if (client === null || client === undefined || typeof client !== 'object' || Array.isArray(client)) {
    failures.push('dsh.client must be an object with a string platform (0.3.0-rc.3 shape); a string declaration is rejected by client-modules')
  } else {
    if (typeof client.platform !== 'string' || client.platform.trim() === '') {
      failures.push('dsh.client.platform must be a non-empty string')
    } else if (client.platform !== 'web') {
      warnings.push(`dsh.client.platform is ${JSON.stringify(client.platform)}, not "web"; this G4 check describes the Web client`)
    }
    for (const field of ['inject', 'external']) {
      const value = client[field]
      if (value !== undefined && (!Array.isArray(value) || value.some(item => typeof item !== 'string'))) {
        failures.push(`dsh.client.${field} must be an array of strings`)
      }
    }
    if (client.immediately !== undefined && typeof client.immediately !== 'boolean') {
      failures.push('dsh.client.immediately must be a boolean')
    }
    const name = manifest.name
    if (Array.isArray(client.external)) {
      const own = [name, typeof name === 'string' ? `${name}/client` : null].filter(Boolean)
      const self = client.external.filter(item => own.includes(item))
      if (self.length > 0) failures.push(`dsh.client.external must not request the package itself: ${self.join(', ')}`)
    }
    const react = manifest.peerDependencies?.react ?? manifest.devDependencies?.react
    const reactDom = manifest.peerDependencies?.['react-dom'] ?? manifest.devDependencies?.['react-dom']
    for (const [label, range] of [['react', react], ['react-dom', reactDom]]) {
      if (typeof range !== 'string' || !validRange(range)) continue
      if (!satisfies('19.3.1', range)) {
        warnings.push(`${label} range ${JSON.stringify(range)} does not include the DSH 0.3.0 React 19.3 baseline`)
      }
    }
  }
  const exported = manifest.exports?.['./client']
  if (!exported) {
    failures.push('dsh.client exists but exports["./client"] is missing; a package-root row cannot resolve it')
  }
  const target = exported ? clientTarget(exported) : null
  if (target && typeof dir === 'string' && dir !== '' && !target.includes('*')) {
    const absolute = path.resolve(dir, target)
    const relative = path.relative(dir, absolute)
    if (relative.startsWith('..') || path.isAbsolute(relative) || !isFile(absolute)) {
      failures.push(`exports["./client"] points to a missing file: ${target}`)
    }
  }
  if (failures.length > 0) {
    return { hasClient: true, ok: false, result: 'FAIL', reason: failures.concat(warnings).join('; ') }
  }
  if (warnings.length > 0) {
    return { hasClient: true, ok: true, result: 'WARN', reason: warnings.join('; ') }
  }
  return {
    hasClient: true,
    ok: true,
    result: 'PASS',
    reason: 'dsh.client object + exports["./client"] present and resolvable; platform/external/React 19 peer shape checked (static only)',
  }
}
