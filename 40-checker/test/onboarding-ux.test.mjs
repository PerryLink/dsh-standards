import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { checkOnboardingUx, EXPECTED_SETUP_HINT_HEADER } from '../src/onboarding-ux.mjs'
import { main } from '../src/cli.mjs'

function withTempRepo(files, fn) {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-ux-test-'))
  try {
    for (const [rel, content] of Object.entries(files)) {
      const full = join(dir, rel)
      mkdirSync(join(full, '..'), { recursive: true })
      writeFileSync(full, content, 'utf8')
    }
    return fn(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

async function withTempRepoAsync(files, fn) {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-ux-test-'))
  try {
    for (const [rel, content] of Object.entries(files)) {
      const full = join(dir, rel)
      mkdirSync(join(full, '..'), { recursive: true })
      writeFileSync(full, content, 'utf8')
    }
    return await fn(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

async function runCliCapture(argv) {
  let stdout = ''
  const origWrite = process.stdout.write
  process.stdout.write = (chunk, ...rest) => {
    stdout += typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8')
    if (typeof rest[0] === 'function') rest[0]()
    return true
  }
  try {
    const exitCode = await main(argv)
    return { exitCode, stdout }
  } finally {
    process.stdout.write = origWrite
  }
}

test('checkOnboardingUx passes on a clean bundled plugin repo', () => {
  withTempRepo({
    'package.json': JSON.stringify({
      name: 'dsh-sample',
      files: ['lib', 'skills', 'cordis.patch.yml'],
      dsh: {
        bundle: { patch: './cordis.patch.yml' },
        capabilities: ['tools:sample'],
        demo: { prompt: '用自带样例跑一次这项检查' },
      },
    }),
    'skills/sample/SKILL.md': '---\nname: sample\ndescription: demo\n---\nbody\n',
    'README.md': [
      '# dsh-sample',
      '',
      '```bash',
      'dsh plugin --profile default add dsh-sample',
      'dsh --dump-config | grep sample',
      '```',
      '```powershell',
      'dsh --dump-config | Select-String sample',
      '```',
      '',
      '装完后第一句：用自带样例跑一次这项检查',
    ].join('\n'),
  }, (dir) => {
    assert.deepEqual(checkOnboardingUx(dir), [])
  })
})

test('UX-01 flags non-standard install and Unix-only grep without Select-String', () => {
  withTempRepo({
    'package.json': JSON.stringify({
      name: 'dsh-sample',
      dsh: { bundle: { patch: './cordis.patch.yml' } },
    }),
    'README.md': [
      '# dsh-sample',
      'dsh plugin install dsh-sample',
      'dsh --dump-config | grep sample',
    ].join('\n'),
  }, (dir) => {
    const findings = checkOnboardingUx(dir).filter((f) => f.id === 'UX-01')
    assert.equal(findings.length, 2)
    assert.ok(findings.every((f) => f.severity === 'error'))
  })
})

test('UX-02 flags missing demo prompt in top 80 lines and internal jargon in top 50 lines', () => {
  withTempRepo({
    'package.json': JSON.stringify({
      name: 'dsh-sample',
      dsh: {
        bundle: { patch: './cordis.patch.yml' },
        demo: { prompt: '帮我检查当前目录的台账并列出差异' },
      },
    }),
    'README.md': [
      '# dsh-sample',
      'Wave 1 Cordis Row ID tracker (G1).',
      'dsh plugin --profile default add dsh-sample',
    ].join('\n'),
  }, (dir) => {
    const findings = checkOnboardingUx(dir).filter((f) => f.id === 'UX-02')
    assert.equal(findings.length, 2)
    assert.ok(findings.every((f) => f.severity === 'warn'))
  })
})

test('UX-03 flags missing bundle disclosure and nested .role("secret") fail-open pattern', () => {
  withTempRepo({
    'package.json': JSON.stringify({
      name: 'dsh-sample',
      dsh: { capabilities: ['tools:sample'] },
    }),
    'README.md': '# dsh-sample\n\nA standalone tool.\n',
    'src/config.ts': "const s = Schema.union([Schema.string().role('secret'), Schema.null()])\n",
  }, (dir) => {
    const findings = checkOnboardingUx(dir).filter((f) => f.id === 'UX-03')
    assert.equal(findings.length, 2)
    assert.ok(findings.every((f) => f.severity === 'error'))
  })
})

test('UX-04 flags skills/ directory missing from package.json#files', () => {
  withTempRepo({
    'package.json': JSON.stringify({
      name: 'dsh-sample',
      files: ['lib', 'cordis.patch.yml'],
      dsh: { bundle: { patch: './cordis.patch.yml' } },
    }),
    'skills/demo/SKILL.md': '---\nname: demo\ndescription: x\n---\nbody\n',
    'README.md': '# dsh-sample\n',
  }, (dir) => {
    const findings = checkOnboardingUx(dir).filter((f) => f.id === 'UX-04')
    assert.equal(findings.length, 1)
    assert.equal(findings[0].severity, 'error')
  })
})

test('UX-05 validates setup-hint.ts @generated-from v2 header', () => {
  withTempRepo({
    'package.json': JSON.stringify({ name: 'dsh-sample', dsh: { bundle: { patch: './cordis.patch.yml' } } }),
    'README.md': '# dsh-sample\n',
    'src/internal/setup-hint.ts': `// ${EXPECTED_SETUP_HINT_HEADER}\nexport const ok = true\n`,
  }, (dir) => {
    assert.deepEqual(checkOnboardingUx(dir).filter((f) => f.id === 'UX-05'), [])
  })

  withTempRepo({
    'package.json': JSON.stringify({ name: 'dsh-sample', dsh: { bundle: { patch: './cordis.patch.yml' } } }),
    'README.md': '# dsh-sample\n',
    'src/internal/setup-hint.ts': '// @generated-from dsh-plugin-start/templates/setup-hint.ts@v1\nexport const old = true\n',
  }, (dir) => {
    const findings = checkOnboardingUx(dir).filter((f) => f.id === 'UX-05')
    assert.equal(findings.length, 1)
    assert.equal(findings[0].severity, 'warn')
  })
})

test('UX-05 validates catalog data/facets.json maintenance states and retired replacement', () => {
  withTempRepo({
    'package.json': JSON.stringify({ name: 'dsh-family-catalog' }),
    'README.md': '# catalog\n',
    'data/facets.json': JSON.stringify({
      counts: { plugins: 2 },
      plugins: [
        { name: 'dsh-a', maintenance: 'active', replacement: null },
        { name: 'dsh-b', maintenance: 'retired', replacement: 'dsh-a' },
      ],
    }),
  }, (dir) => {
    assert.deepEqual(checkOnboardingUx(dir).filter((f) => f.id === 'UX-05'), [])
  })

  withTempRepo({
    'package.json': JSON.stringify({ name: 'dsh-family-catalog' }),
    'README.md': '# catalog\n',
    'data/facets.json': JSON.stringify({
      counts: { plugins: 99 },
      plugins: [
        { name: 'dsh-a', maintenance: 'bogus', replacement: null },
        { name: 'dsh-b', maintenance: 'retired', replacement: null },
      ],
    }),
  }, (dir) => {
    const findings = checkOnboardingUx(dir).filter((f) => f.id === 'UX-05')
    assert.equal(findings.length, 3)
    assert.ok(findings.every((f) => f.severity === 'warn'))
  })
})

test('CLI wires checkOnboardingUx as non-blocking warn block in JSON and text output without breaking exit 0', async () => {
  await withTempRepoAsync({
    'package.json': JSON.stringify({
      name: 'dsh-cli-ux-sample',
      version: '0.1.0',
      type: 'module',
      main: './index.js',
      engines: { dsh: '>=0.3.0-rc.3 <0.5.0-0' },
      peerDependencies: { '@deepseek-ai/cordis': '^4.2.1' },
      dsh: {
        manifestVersion: 1,
        bundle: { patch: './cordis.patch.yml' },
        capabilities: ['tools:register'],
      },
    }),
    'cordis.patch.yml': 'plugins: {}\n',
    'index.js': 'export const name = "dsh-cli-ux-sample"\nexport function apply() {}\n',
    'README.md': '# dsh-cli-ux-sample\n\ndsh plugin install dsh-cli-ux-sample\n',
  }, async (dir) => {
    const jsonRun = await runCliCapture([dir, '--scope', 'entry', '--entry-claim', 'static', '--no-exec', '--format', 'json'])
    assert.equal(jsonRun.exitCode, 0)
    const parsed = JSON.parse(jsonRun.stdout)
    assert.equal(parsed.onboardingUx.mode, 'warn')
    assert.equal(parsed.onboardingUx.status, 'warn')
    assert.ok(parsed.onboardingUx.findings.some((f) => f.id === 'UX-01' && f.severity === 'warn'))

    const textRun = await runCliCapture([dir, '--scope', 'entry', '--entry-claim', 'static', '--no-exec', '--format', 'text'])
    assert.equal(textRun.exitCode, 0)
    assert.match(textRun.stdout, /onboarding-ux \(warn, non-blocking/u)
    assert.match(textRun.stdout, /UX-01/u)

    const disabledRun = await runCliCapture([dir, '--scope', 'entry', '--entry-claim', 'static', '--no-exec', '--no-ux', '--format', 'json'])
    assert.equal(disabledRun.exitCode, 0)
    assert.equal(JSON.parse(disabledRun.stdout).onboardingUx, undefined)
  })
})

test('UX-01/UX-02/UX-04 flag postinstall, dual lockfile, pnpm 11 config, README drift, Volatile import, and disposer leak', () => {
  withTempRepo({
    'package.json': JSON.stringify({
      name: 'dsh-hygiene-sample',
      engines: { dsh: '>=0.3.0-rc.4 <0.5.0-0 || >=0.4.0-alpha.1 <0.5.0-0' },
      scripts: { postinstall: 'node download.js' },
      pnpm: { onlyBuiltDependencies: ['esbuild'] },
      dsh: { bundle: { patch: './cordis.patch.yml' } },
    }),
    'package-lock.json': '{}\n',
    'pnpm-lock.yaml': 'lockfileVersion: 9.0\n',
    'README.md': '# dsh-hygiene-sample\n\nSupports DSH 0.2.2.\n',
    'src/index.ts': [
      "import { Volatile } from '@deepseek-ai/dsh-core'",
      'export function apply(ctx: any) {',
      '  ctx.skills.register({ name: "demo" })',
      '}',
    ].join('\n'),
  }, (dir) => {
    const findings = checkOnboardingUx(dir)
    const ux01 = findings.filter((f) => f.id === 'UX-01')
    const ux02 = findings.filter((f) => f.id === 'UX-02')
    const ux04 = findings.filter((f) => f.id === 'UX-04')
    assert.equal(ux01.length, 3)
    assert.equal(ux02.length, 1)
    assert.equal(ux04.length, 2)
  })
})

test('UX-04 flags Cordis 4.x isolate/fiber.dispose/ctx.on traps and DatabaseSync without busy_timeout', () => {
  withTempRepo({
    'package.json': JSON.stringify({
      name: 'dsh-cordis4-traps',
      dsh: { bundle: { patch: './cordis.patch.yml' } },
    }),
    'README.md': '# dsh-cordis4-traps\n',
    'src/plugin.ts': [
      'export const isolate = { tools: true }',
      'export function apply(ctx: any) {',
      '  const db = new DatabaseSync(":memory:")',
      '  ctx.on("ready", () => {}, true)',
      '  ctx.fiber.dispose().catch(() => {})',
      '  return db',
      '}',
    ].join('\n'),
  }, (dir) => {
    const ux04 = checkOnboardingUx(dir).filter((f) => f.id === 'UX-04')
    assert.equal(ux04.length, 4)
    assert.ok(ux04.every((f) => f.severity === 'warn'))
  })
})
