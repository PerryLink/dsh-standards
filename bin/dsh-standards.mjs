#!/usr/bin/env node
// Public umbrella entry point for the DSH standards checker.
// The implementation lives in 40-checker/; this shim keeps the package-level
// command stable while the checker remains independently runnable from source.
//
//   dsh-standards check [dir]   author-facing Markdown / --json / --html report
//   dsh-standards compat [dir]  range × released-host × evidence matrix
//   dsh-standards migrate [dir] advisory removals/deprecations scan
//   dsh-standards profile [dir] static profile/bundle composition check
//   dsh-standards skill [dir]   static skill frontmatter/path shape check
//   dsh-standards preset [dir]  static agent-preset declaration check
//   dsh-standards readiness [dir] upgrade queue × range × evidence view
//   dsh-standards mcp [dir]     static MCP configuration-bundle check
//   dsh-standards tool [dir]    static tool/command registration shape check
//   dsh-standards <dir>         raw checker report (backwards compatible)
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const pkg = JSON.parse(readFileSync(join(here, '..', 'package.json'), 'utf8'))
const checkerPkg = JSON.parse(readFileSync(join(here, '..', '40-checker', 'package.json'), 'utf8'))
const argv = process.argv.slice(2)

if (argv.includes('--version') || argv.includes('-v')) {
  console.log(`dsh-standards ${pkg.version} (checker ${checkerPkg.version})`)
  process.exit(0)
}

if (argv[0] === 'check') {
  const { runCheck } = await import('../40-checker/src/author-cli.mjs')
  const code = await runCheck(argv.slice(1))
  process.exitCode = code
  // The checker may have imported a plugin; do not let stray handles hang us.
  setTimeout(() => process.exit(code), 250)
} else if (argv[0] === 'compat') {
  const { runCompat } = await import('../40-checker/src/compat.mjs')
  const code = await runCompat(argv.slice(1))
  process.exitCode = code
  setTimeout(() => process.exit(code), 250)
} else if (argv[0] === 'migrate') {
  const { runMigrate } = await import('../40-checker/src/migrate.mjs')
  const code = await runMigrate(argv.slice(1))
  process.exitCode = code
  setTimeout(() => process.exit(code), 250)
} else if (argv[0] === 'profile') {
  const { runProfile } = await import('../40-checker/src/profile.mjs')
  const code = await runProfile(argv.slice(1))
  process.exitCode = code
  setTimeout(() => process.exit(code), 250)
} else if (argv[0] === 'skill') {
  const { runSkill } = await import('../40-checker/src/skill.mjs')
  const code = await runSkill(argv.slice(1))
  process.exitCode = code
  setTimeout(() => process.exit(code), 250)
} else if (argv[0] === 'preset') {
  const { runPreset } = await import('../40-checker/src/preset.mjs')
  const code = await runPreset(argv.slice(1))
  process.exitCode = code
  setTimeout(() => process.exit(code), 250)
} else if (argv[0] === 'readiness') {
  const { runReadiness } = await import('../40-checker/src/readiness.mjs')
  const code = await runReadiness(argv.slice(1))
  process.exitCode = code
  setTimeout(() => process.exit(code), 250)
} else if (argv[0] === 'mcp') {
  const { runMcp } = await import('../40-checker/src/mcp.mjs')
  const code = await runMcp(argv.slice(1))
  process.exitCode = code
  setTimeout(() => process.exit(code), 250)
} else if (argv[0] === 'tool') {
  const { runTool } = await import('../40-checker/src/tool.mjs')
  const code = await runTool(argv.slice(1))
  process.exitCode = code
  setTimeout(() => process.exit(code), 250)
} else {
  process.env.DSH_CHECKER_BRAND = `dsh-standards ${pkg.version} (checker ${checkerPkg.version})`
  await import('../40-checker/bin/dsh-plugin-verify.mjs')
}
