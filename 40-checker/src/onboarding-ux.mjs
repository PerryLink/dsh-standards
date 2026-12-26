/**
 * Onboarding & UX conformance checks (UX-01 .. UX-05).
 * Standalone module so E8 upgrade-readiness (`readiness.mjs`) remains focused.
 */
import fs from 'node:fs'
import path from 'node:path'

const INTERNAL_JARGON_RE = /\b(?:G[1-8]|Wave\s+[12]|Cordis\s+Row\s+ID|PENDING_DESCRIPTION)\b/u
const NON_STD_INSTALL_RE = /\bdsh\s+plugin\s+install\b/u
const UNIX_GREP_RE = /--dump-config\s*\|\s*grep\b/u
const POWERSHELL_MATCH_RE = /\bSelect-String\b/u
const SECRET_NESTED_RE = /\.(?:union|intersect|transform)\([\s\S]{0,400}\.role\(\s*['"]secret['"]\s*\)/u

export const EXPECTED_SETUP_HINT_HEADER = '@generated-from dsh-plugin-start/templates/setup-hint.ts@v2'
const VALID_MAINTENANCE_STATES = new Set(['active', 'frozen', 'retired', 'unknown'])

export function checkOnboardingUx(repoDir) {
  const findings = []
  const pkgPath = path.join(repoDir, 'package.json')
  const readmePath = path.join(repoDir, 'README.md')
  const hasPkg = fs.existsSync(pkgPath)
  const pkg = hasPkg ? JSON.parse(fs.readFileSync(pkgPath, 'utf8')) : null

  if (pkg) {
    const readme = fs.existsSync(readmePath) ? fs.readFileSync(readmePath, 'utf8') : ''
    const lines = readme.split(/\r?\n/u)
    const top50 = lines.slice(0, 50).join('\n')
    const top80 = lines.slice(0, 80).join('\n')

    // UX-01: Install command, cross-platform verification & install hygiene
    if (NON_STD_INSTALL_RE.test(readme)) {
      findings.push({
        id: 'UX-01',
        severity: 'error',
        message: 'README uses non-standard `dsh plugin install`; use `dsh plugin --profile <name> add <pkg>`.',
      })
    }
    if (UNIX_GREP_RE.test(readme) && !POWERSHELL_MATCH_RE.test(readme)) {
      findings.push({
        id: 'UX-01',
        severity: 'error',
        message: 'README uses Unix-only `--dump-config | grep` without Windows PowerShell `Select-String`.',
      })
    }
    const lifecycleScripts = ['preinstall', 'install', 'postinstall'].filter(
      (k) => typeof pkg.scripts?.[k] === 'string' && pkg.scripts[k].trim().length > 0,
    )
    if (lifecycleScripts.length > 0) {
      findings.push({
        id: 'UX-01',
        severity: 'error',
        message: `package.json defines install lifecycle script(s) (${lifecycleScripts.join(', ')}); zero-friction plugins must not run install hooks.`,
      })
    }
    if (fs.existsSync(path.join(repoDir, 'package-lock.json')) && fs.existsSync(path.join(repoDir, 'pnpm-lock.yaml'))) {
      findings.push({
        id: 'UX-01',
        severity: 'warn',
        message: 'Both package-lock.json and pnpm-lock.yaml exist; keep a single lockfile.',
      })
    }
    const hasPnpmWs = fs.existsSync(path.join(repoDir, 'pnpm-workspace.yaml'))
    const npmrcPath = path.join(repoDir, '.npmrc')
    const npmrcText = fs.existsSync(npmrcPath) ? fs.readFileSync(npmrcPath, 'utf8') : ''
    if (!hasPnpmWs && (pkg.pnpm?.onlyBuiltDependencies || /^\s*minimum-release-age\s*=/mu.test(npmrcText))) {
      findings.push({
        id: 'UX-01',
        severity: 'warn',
        message: 'pnpm 11.x requires `onlyBuiltDependencies` / `minimumReleaseAge` in `pnpm-workspace.yaml` rather than `package.json#pnpm` or `.npmrc`.',
      })
    }

    // UX-02: First-prompt visibility, compat band drift & top-fold jargon
    const demoPrompt = pkg.dsh?.demo?.prompt
    if (typeof demoPrompt === 'string' && demoPrompt.trim().length > 0) {
      const snippet = demoPrompt.trim().slice(0, 14)
      if (!top80.includes(snippet) && !/装完后第一句|Try this first|30 秒上手|First-run|首跑对话示例|在 DSH 会话中调用/u.test(top80)) {
        findings.push({
          id: 'UX-02',
          severity: 'warn',
          message: 'package.json declares `dsh.demo.prompt` but README top 80 lines omit a copy-paste first-run prompt.',
        })
      }
    }
    const engineDsh = typeof pkg.engines?.dsh === 'string' ? pkg.engines.dsh : ''
    if (/0\.4\./u.test(engineDsh) && readme && /\b0\.[12]\.\d+/u.test(top80) && !/\b0\.[34]\./u.test(top80)) {
      findings.push({
        id: 'UX-02',
        severity: 'warn',
        message: `engines.dsh (${engineDsh}) supports 0.4.x, but README top 80 lines only mention 0.1.x/0.2.x.`,
      })
    }
    if (INTERNAL_JARGON_RE.test(top50)) {
      findings.push({
        id: 'UX-02',
        severity: 'warn',
        message: 'README top 50 lines contain internal jargon (G1-G8 / Wave / Cordis Row ID / PENDING_DESCRIPTION).',
      })
    }

    // UX-03: Bundle / CLI-only disclosure & .role('secret') fail-open check
    const hasBundle = Boolean(pkg.dsh?.bundle?.patch)
    const hasToolsOrSkills = Boolean(pkg.dsh?.capabilities?.length || fs.existsSync(path.join(repoDir, 'skills')))
    if (!hasBundle && hasToolsOrSkills && !/not-bundle|仅\s*CLI|CLI-only/i.test(top80)) {
      findings.push({
        id: 'UX-03',
        severity: 'error',
        message: 'User-facing plugin lacks `dsh.bundle` without an explicit CLI-only / `not-bundle` warning in README top 80 lines.',
      })
    }
    const srcConfigPath = path.join(repoDir, 'src', 'config.ts')
    if (fs.existsSync(srcConfigPath)) {
      const cfg = fs.readFileSync(srcConfigPath, 'utf8')
      if (SECRET_NESTED_RE.test(cfg)) {
        findings.push({
          id: 'UX-03',
          severity: 'error',
          message: '`.role("secret")` nested inside union/intersect/transform triggers DSH fail-open redaction; keep secret fields flat.',
        })
      }
    }

    // UX-04: Bundled skills packaging, Volatile import & effect-scoped disposal
    const skillsDir = path.join(repoDir, 'skills')
    if (fs.existsSync(skillsDir)) {
      const filesList = Array.isArray(pkg.files) ? pkg.files : []
      if (!filesList.some((f) => f === 'skills' || f.startsWith('skills/'))) {
        findings.push({
          id: 'UX-04',
          severity: 'error',
          message: 'Repository has `skills/` directory but `package.json#files` does not include `"skills"`.',
        })
      }
    }
    const srcDir = path.join(repoDir, 'src')
    if (fs.existsSync(srcDir)) {
      const walk = (dir) => {
        const out = []
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, ent.name)
          if (ent.isDirectory()) out.push(...walk(full))
          else if (/\.(?:ts|mts|js|mjs)$/u.test(ent.name)) out.push(full)
        }
        return out
      }
      for (const f of walk(srcDir)) {
        const srcText = fs.readFileSync(f, 'utf8')
        const rel = path.relative(repoDir, f).replace(/\\/g, '/')
        if (/import\s*\{[^}]*\bVolatile\b[^}]*\}\s*from\s*['"]@deepseek-ai\/dsh-core['"]/u.test(srcText)) {
          findings.push({
            id: 'UX-04',
            severity: 'error',
            message: `${rel} imports \`Volatile\` from \`@deepseek-ai/dsh-core\`; import \`Volatile\` from \`@deepseek-ai/cordis\` instead.`,
          })
        }
        if (/^\s*(?:ctx\.)?(?:skills|commands)\.register\s*\(/mu.test(srcText) && !/ctx\.effect\s*\(/u.test(srcText)) {
          findings.push({
            id: 'UX-04',
            severity: 'warn',
            message: `${rel} calls \`skills.register\` / \`commands.register\` without \`ctx.effect(...)\` or capturing its disposer (hot-reload leak risk).`,
          })
        }
        if (/\bisolate\s*[:=]\s*\{\s*tools\s*:\s*true\b/u.test(srcText)) {
          findings.push({
            id: 'UX-04',
            severity: 'warn',
            message: `${rel} sets \`isolate: { tools: true }\`, which can isolate shared tool registration in Cordis 4.x.`,
          })
        }
        if (/\.fiber\.dispose\(\)\s*\.catch\s*\(/u.test(srcText)) {
          findings.push({
            id: 'UX-04',
            severity: 'warn',
            message: `${rel} chains \`.catch()\` directly on \`fiber.dispose()\`; wrap with \`Promise.resolve(fiber.dispose()).catch(...)\` for Cordis 4.x.`,
          })
        }
        if (/\bnew\s+DatabaseSync\s*\(/u.test(srcText) && !/busy_timeout/iu.test(srcText)) {
          findings.push({
            id: 'UX-04',
            severity: 'warn',
            message: `${rel} opens \`node:sqlite\` \`DatabaseSync\` without \`PRAGMA busy_timeout\` (concurrent DSH turn lock risk).`,
          })
        }
        if (/\bctx\.(?:on|once)\s*\([^\n;]+,\s*(?:true|false)\s*\)/u.test(srcText)) {
          findings.push({
            id: 'UX-04',
            severity: 'warn',
            message: `${rel} passes a legacy boolean 3rd argument to \`ctx.on/once\`; use Cordis 4.x options object \`{ prepend: true }\`.`,
          })
        }
      }
    }
  }

  // UX-05: Template provenance header (`setup-hint.ts@v2`) & catalog `facets.json` maintenance hygiene
  for (const rel of ['src/internal/setup-hint.ts', 'src/setup-hint.ts']) {
    const hintPath = path.join(repoDir, rel)
    if (!fs.existsSync(hintPath)) continue
    const head = fs.readFileSync(hintPath, 'utf8').split(/\r?\n/u).slice(0, 5).join('\n')
    if (!head.includes(EXPECTED_SETUP_HINT_HEADER)) {
      findings.push({
        id: 'UX-05',
        severity: 'warn',
        message: `${rel} is missing or out of sync with header \`${EXPECTED_SETUP_HINT_HEADER}\`.`,
      })
    }
  }

  const facetsPath = path.join(repoDir, 'data', 'facets.json')
  if (fs.existsSync(facetsPath)) {
    try {
      const facets = JSON.parse(fs.readFileSync(facetsPath, 'utf8'))
      if (Array.isArray(facets?.plugins)) {
        const invalidStates = []
        const retiredWithoutReplacement = []
        for (const entry of facets.plugins) {
          const name = String(entry?.name ?? '<unnamed>')
          if (!VALID_MAINTENANCE_STATES.has(entry?.maintenance)) {
            invalidStates.push(`${name}(${String(entry?.maintenance)})`)
          }
          if (entry?.maintenance === 'retired') {
            const rep = entry?.replacement
            const hasRep = typeof rep === 'string'
              ? rep.trim().length > 0
              : (rep !== null && typeof rep === 'object' && Object.keys(rep).length > 0)
            if (!hasRep) retiredWithoutReplacement.push(name)
          }
        }
        if (invalidStates.length > 0) {
          findings.push({
            id: 'UX-05',
            severity: 'warn',
            message: `data/facets.json has invalid maintenance state(s): ${invalidStates.slice(0, 5).join(', ')}`,
          })
        }
        if (retiredWithoutReplacement.length > 0) {
          findings.push({
            id: 'UX-05',
            severity: 'warn',
            message: `data/facets.json has retired plugin(s) missing \`replacement\`: ${retiredWithoutReplacement.slice(0, 5).join(', ')}`,
          })
        }
        if (typeof facets.counts?.plugins === 'number' && facets.counts.plugins !== facets.plugins.length) {
          findings.push({
            id: 'UX-05',
            severity: 'warn',
            message: `data/facets.json counts.plugins (${facets.counts.plugins}) does not match plugins.length (${facets.plugins.length}).`,
          })
        }
      }
    } catch (err) {
      findings.push({
        id: 'UX-05',
        severity: 'warn',
        message: `data/facets.json could not be parsed as JSON: ${err instanceof Error ? err.message : String(err)}`,
      })
    }
  }

  return findings
}
