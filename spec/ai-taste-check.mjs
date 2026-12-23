#!/usr/bin/env node
/**
 * Author-side AI Taste mechanical checker (AT-01..AT-09) for dsh-standards.
 *
 * Non-goals (by architecture iron law):
 * - No aggregate numeric score
 * - No ranking
 * - No security certification
 * - No Compatum/1 breaking changes
 *
 * Usage:
 *   node spec/ai-taste-check.mjs <plugin-dir> [--format text|json] [--tools <tools.json>] [--hcb-entry <entry.json>]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DEFAULT_RULES_PATH = path.join(__dirname, 'ai-taste-rules.v1.json')

export function loadAiTasteRules(rulesPath = DEFAULT_RULES_PATH) {
  return JSON.parse(fs.readFileSync(rulesPath, 'utf8'))
}

function estimateTokens(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value ?? '')
  return Math.ceil(Buffer.byteLength(text, 'utf8') / 4)
}

function makeFinding(rule, status, message, details = {}) {
  return {
    id: rule.id,
    name: rule.name,
    severity: rule.severity,
    deterministic: rule.deterministic,
    status,
    message,
    details,
  }
}

/**
 * Evaluates AT-01..AT-09 mechanical checks on a plugin package and optional
 * tool declarations / HCB observed entry.
 */
export function checkAiTaste({
  pkg = {},
  tools = null,
  hcbObserved = null,
  systemPromptSnapshots = null,
  rulesSpec = loadAiTasteRules(),
}) {
  const byId = new Map(rulesSpec.rules.map((r) => [r.id, r]))
  const results = []

  // AT-01: bounded persistent tool count <= 8
  const r01 = byId.get('AT-01')
  if (!Array.isArray(tools)) {
    results.push(makeFinding(r01, 'not-run', 'No tool declarations supplied; AT-01 skipped honestly.'))
  } else {
    const maxTools = r01.threshold.maxTools
    const ok = tools.length <= maxTools
    results.push(
      makeFinding(
        r01,
        ok ? 'pass' : 'warn',
        ok
          ? `Persistent tool count (${tools.length}) is within <= ${maxTools}.`
          : `Persistent tool count (${tools.length}) exceeds threshold <= ${maxTools}.`,
        { toolCount: tools.length, maxTools },
      ),
    )
  }

  // AT-02: bounded tool schema tokens <= 2400
  const r02 = byId.get('AT-02')
  if (!Array.isArray(tools)) {
    results.push(makeFinding(r02, 'not-run', 'No tool declarations supplied; AT-02 skipped honestly.'))
  } else {
    const maxTokens = r02.threshold.maxEstimatedTokens
    const estimated = tools.reduce(
      (sum, t) => sum + estimateTokens({ name: t.name, description: t.description, inputSchema: t.inputSchema ?? t.parameters ?? {} }),
      0,
    )
    const ok = estimated <= maxTokens
    results.push(
      makeFinding(
        r02,
        ok ? 'pass' : 'warn',
        ok
          ? `Estimated tool schema tokens (${estimated}) <= ${maxTokens}.`
          : `Estimated tool schema tokens (${estimated}) exceeds <= ${maxTokens}.`,
        { estimatedTokens: estimated, maxEstimatedTokens: maxTokens },
      ),
    )
  }

  // AT-03: wire-safe tool names
  const r03 = byId.get('AT-03')
  if (!Array.isArray(tools)) {
    results.push(makeFinding(r03, 'not-run', 'No tool declarations supplied; AT-03 skipped honestly.'))
  } else {
    const re = new RegExp(r03.pattern)
    const invalid = tools.map((t) => String(t?.name ?? '')).filter((n) => !re.test(n))
    results.push(
      makeFinding(
        r03,
        invalid.length === 0 ? 'pass' : 'fail',
        invalid.length === 0
          ? 'All declared tool names match wire-safe pattern.'
          : `Invalid tool names: ${invalid.join(', ')}`,
        { invalid },
      ),
    )
  }

  // AT-04: structured error contract {code, message, nextStep}
  const r04 = byId.get('AT-04')
  if (!Array.isArray(tools)) {
    results.push(makeFinding(r04, 'not-run', 'No tool declarations supplied; AT-04 skipped honestly.'))
  } else {
    const requiredFields = r04.requiredFields
    const missing = []
    for (const tool of tools) {
      const errFields = tool?.errorContract?.fields
      if (Array.isArray(errFields)) {
        const absent = requiredFields.filter((f) => !errFields.includes(f))
        if (absent.length > 0) missing.push({ tool: tool.name, absent })
      }
    }
    const anyDeclared = tools.some((t) => Array.isArray(t?.errorContract?.fields))
    if (!anyDeclared) {
      results.push(makeFinding(r04, 'unverified', 'Tool manifests did not declare errorContract.fields; verify manually.'))
    } else {
      results.push(
        makeFinding(
          r04,
          missing.length === 0 ? 'pass' : 'warn',
          missing.length === 0
            ? 'All declared tool error contracts include code, message, and nextStep.'
            : `Missing structured error fields on ${missing.length} tool(s).`,
          { missing },
        ),
      )
    }
  }

  // AT-05: zero install lifecycle scripts
  const r05 = byId.get('AT-05')
  const scripts = pkg?.scripts && typeof pkg.scripts === 'object' ? pkg.scripts : {}
  const forbiddenFound = r05.forbiddenScripts.filter((k) => Boolean(scripts[k]))
  results.push(
    makeFinding(
      r05,
      forbiddenFound.length === 0 ? 'pass' : 'fail',
      forbiddenFound.length === 0
        ? 'No preinstall/install/postinstall lifecycle scripts detected.'
        : `Forbidden install lifecycle script(s) present: ${forbiddenFound.join(', ')}`,
      { forbiddenFound },
    ),
  )

  // AT-06: prefix-cache byte stability (LEV-6)
  const r06 = byId.get('AT-06')
  if (!Array.isArray(systemPromptSnapshots) || systemPromptSnapshots.length < 2) {
    results.push(makeFinding(r06, 'not-run', 'Need >= 2 prompt prefix snapshots to verify byte stability (LEV-6).'))
  } else {
    const stable = systemPromptSnapshots.every((s) => s === systemPromptSnapshots[0])
    results.push(
      makeFinding(
        r06,
        stable ? 'pass' : 'warn',
        stable
          ? 'Prompt prefix snapshots are byte-identical across turns (LEV-6).'
          : 'Prompt prefix snapshots mutated across turns; risks KV/prefix cache invalidation (LEV-6).',
        { snapshotCount: systemPromptSnapshots.length },
      ),
    )
  }

  // AT-07: Compatum/1 vs hcb.observed consistency
  const r07 = byId.get('AT-07')
  if (!hcbObserved || typeof hcbObserved !== 'object') {
    results.push(makeFinding(r07, 'not-run', 'No hcb.observed metadata supplied; AT-07 skipped honestly.'))
  } else {
    const declaredCaps = new Set(Array.isArray(pkg?.dsh?.capabilities) ? pkg.dsh.capabilities : [])
    const observedImports = Array.isArray(hcbObserved.staticImports) ? hcbObserved.staticImports : []
    const mismatches = []
    if (observedImports.includes('node:child_process') && !declaredCaps.has('process:exec') && !declaredCaps.has('tools:register')) {
      mismatches.push('static import node:child_process without process:exec/tools:register declaration')
    }
    results.push(
      makeFinding(
        r07,
        mismatches.length === 0 ? 'pass' : 'warn',
        mismatches.length === 0
          ? 'Compatum/1 capabilities are consistent with hcb.observed.staticImports.'
          : `Consistency warning(s): ${mismatches.join('; ')}`,
        { mismatches },
      ),
    )
  }

  // AT-08: concise discovery summary <= 280 UTF-16 chars
  const r08 = byId.get('AT-08')
  const description = typeof pkg?.description === 'string' ? pkg.description.trim() : ''
  const maxLen = r08.threshold.maxUtf16Length
  if (!description) {
    results.push(makeFinding(r08, 'warn', 'package.json description is empty.', { length: 0, maxUtf16Length: maxLen }))
  } else {
    const ok = description.length <= maxLen
    results.push(
      makeFinding(
        r08,
        ok ? 'pass' : 'warn',
        ok
          ? `Description length (${description.length}) <= ${maxLen}.`
          : `Description length (${description.length}) exceeds ${maxLen} characters.`,
        { length: description.length, maxUtf16Length: maxLen },
      ),
    )
  }

  // AT-09: no unguarded card_invoke trampoline
  const r09 = byId.get('AT-09')
  if (!Array.isArray(tools)) {
    results.push(makeFinding(r09, 'not-run', 'No tool declarations supplied; AT-09 skipped honestly.'))
  } else {
    const banned = new Set(r09.forbiddenToolNames)
    const hits = tools.map((t) => String(t?.name ?? '')).filter((n) => banned.has(n))
    results.push(
      makeFinding(
        r09,
        hits.length === 0 ? 'pass' : 'fail',
        hits.length === 0
          ? 'No forbidden card_invoke trampoline detected.'
          : `Forbidden tool name(s) detected: ${hits.join(', ')} (RT-3 ban).`,
        { hits },
      ),
    )
  }

  const hasErrorFail = results.some((r) => r.status === 'fail')
  return {
    schema: 'dsh-ai-taste-report/1',
    packageName: typeof pkg?.name === 'string' ? pkg.name : null,
    ok: !hasErrorFail,
    nonGoals: rulesSpec.nonGoals,
    results,
  }
}

function main() {
  const args = process.argv.slice(2)
  if (args.length === 0 || args.includes('--help')) {
    console.log('Usage: node spec/ai-taste-check.mjs <plugin-dir> [--format text|json] [--tools <tools.json>] [--hcb-entry <entry.json>]')
    process.exit(0)
  }

  const pluginDir = path.resolve(args[0])
  const formatIdx = args.indexOf('--format')
  const format = formatIdx >= 0 ? args[formatIdx + 1] : 'text'
  const toolsIdx = args.indexOf('--tools')
  const hcbIdx = args.indexOf('--hcb-entry')

  const pkgPath = path.join(pluginDir, 'package.json')
  if (!fs.existsSync(pkgPath)) {
    console.error(`FAIL: package.json not found at ${pkgPath}`)
    process.exit(1)
  }

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
  const tools = toolsIdx >= 0 ? JSON.parse(fs.readFileSync(path.resolve(args[toolsIdx + 1]), 'utf8')) : null
  const hcbObserved = hcbIdx >= 0 ? JSON.parse(fs.readFileSync(path.resolve(args[hcbIdx + 1]), 'utf8')) : null

  const report = checkAiTaste({ pkg, tools, hcbObserved })
  if (format === 'json') {
    console.log(JSON.stringify(report, null, 2))
  } else {
    console.log(`AI Taste Mechanical Check (${report.packageName ?? pluginDir})`)
    for (const r of report.results) {
      console.log(`  [${r.status.toUpperCase().padEnd(10)}] ${r.id} (${r.name}): ${r.message}`)
    }
  }
  process.exit(report.ok ? 0 : 1)
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main()
}
