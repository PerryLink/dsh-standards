import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), 'utf8')

test('publish workflow keeps OIDC primary with a guarded NPM_TOKEN fallback', () => {
  const workflow = read('.github/workflows/publish.yml')
  const active = workflow.split('\n').filter(line => !/^\s*#/.test(line)).join('\n')
  assert.match(workflow, /id-token:\s*write/)
  assert.match(workflow, /NPM_CONFIG_REGISTRY:\s*https:\/\/registry\.npmjs\.org\//)
  assert.match(workflow, /npm publish --provenance --access public/)
  assert.equal(/^\s*registry-url:/m.test(active), false, 'setup-node registry-url writes a placeholder auth token that can mask OIDC')
  assert.match(workflow, /id: publish-oidc\r?\n(?:\s+if: [^\r\n]+\r?\n)?\s+continue-on-error: true/)
  const fallbackAt = workflow.indexOf('name: Publish fallback with NPM_TOKEN')
  assert.ok(fallbackAt > 0, 'the token fallback step must exist')
  const primary = workflow.slice(0, fallbackAt).split('\n').filter(line => !/^\s*#/.test(line)).join('\n')
  assert.equal(/\bNPM_TOKEN\b|\bNODE_AUTH_TOKEN\b/.test(primary), false, 'the primary publish step must stay OIDC-only')
  const fallback = workflow.slice(fallbackAt)
  assert.match(fallback, /if: steps\.publish-oidc\.outcome == 'failure'/)
  assert.match(fallback, /NODE_AUTH_TOKEN:\s*\$\{\{\s*secrets\.NPM_TOKEN\s*\}\}/)
  assert.match(workflow, /name: Publish with provenance \(OIDC trusted publishing\)/)
})

test('package bin paths are npm-normalized and point at shipped files', () => {
  const pkg = JSON.parse(read('package.json'))
  for (const [name, target] of Object.entries(pkg.bin ?? {})) {
    assert.equal(target.startsWith('./'), false, `${name} bin must not start with ./`)
    assert.equal(fs.existsSync(path.join(ROOT, target)), true, `${name} bin target is missing`)
  }
})
