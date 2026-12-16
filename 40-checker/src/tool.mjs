/**
 * Static tool/command registration inspection (E4, 1.8.0).
 *
 * Finds ctx.tools.register / defineTool / ctx.commands.register calls and
 * inspects object literals for the public required keys. It does not execute
 * the definition, prove its schema, or test the handler. A non-literal
 * argument is reported as not-checked rather than guessed.
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { loadReleases } from './compat.mjs'
import { readSources } from './util.mjs'

const requireVendor = createRequire(import.meta.url)
const { parse: parseBabel } = requireVendor('../vendor/babel/index.cjs')

const TOOL_REQUIRED = ['name', 'description', 'parameters', 'output', 'execute']
const COMMAND_REQUIRED = ['name', 'description', 'handler']

function parsePlugins(relative) {
  const extension = path.extname(relative).toLowerCase()
  const plugins = ['estree', 'decorators-legacy', 'importAttributes']
  if (extension === '.ts' || extension === '.tsx') plugins.push('typescript')
  if (extension !== '.ts' && extension !== '.tsx') plugins.push('jsx')
  if (extension === '.tsx') plugins.push('jsx')
  return plugins
}

function memberName(node) {
  if (!node) return null
  if (node.type === 'MemberExpression' && !node.computed) return memberName(node.property) ?? (node.property.type === 'Identifier' ? node.property.name : null)
  return node.type === 'Identifier' ? node.name : null
}

function callKind(node) {
  if (!node || node.type !== 'CallExpression') return null
  const callee = node.callee
  if (callee.type === 'Identifier' && callee.name === 'defineTool') return 'tool'
  if (callee.type !== 'MemberExpression' || callee.computed) return null
  const property = callee.property.type === 'Identifier' ? callee.property.name : null
  if (property !== 'register') return null
  const container = callee.object
  if (container?.type !== 'MemberExpression' || container.computed) return null
  const containerName = container.property.type === 'Identifier' ? container.property.name : null
  if (containerName === 'tools') return 'tool'
  if (containerName === 'commands') return 'command'
  return null
}

function objectKeys(argument) {
  if (!argument || argument.type !== 'ObjectExpression') return null
  const keys = new Set()
  let spread = false
  for (const property of argument.properties) {
    if (property.type === 'SpreadElement') { spread = true; continue }
    const key = property.key
    if (key?.type === 'Identifier' && !property.computed) keys.add(key.name)
    else if ((key?.type === 'StringLiteral' || key?.type === 'Literal') && typeof key.value === 'string') keys.add(key.value)
  }
  return { keys, spread }
}

function stringValue(argument, key) {
  if (!argument || argument.type !== 'ObjectExpression') return null
  const property = argument.properties.find(item => {
    if (item.type !== 'Property') return false
    if (item.key?.type === 'Identifier') return item.key.name === key
    if (item.key?.type === 'StringLiteral' || item.key?.type === 'Literal') return item.key.value === key
    return false
  })
  const value = property?.value
  return value?.type === 'StringLiteral' || value?.type === 'Literal' ? (typeof value.value === 'string' ? value.value : null) : null
}

function walk(node, visit) {
  if (!node || typeof node !== 'object') return
  visit(node)
  for (const [key, value] of Object.entries(node)) {
    if (key === 'loc' || key === 'start' || key === 'end') continue
    if (Array.isArray(value)) for (const item of value) walk(item, visit)
    else if (value && typeof value === 'object' && typeof value.type === 'string') walk(value, visit)
  }
}

export function checkToolRegistrations(dir, { releases = loadReleases() } = {}) {
  const root = path.resolve(dir)
  let manifest = {}
  try { manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) } catch { /* report below */ }
  const sources = readSources(root)
  const tools = []
  const commands = []
  const parseErrors = []
  for (const source of sources) {
    let ast
    try { ast = parseBabel(source.text, { sourceType: 'module', plugins: parsePlugins(source.relative), errorRecovery: false }) } catch (error) {
      parseErrors.push({ file: source.relative, error: error.message })
      continue
    }
    walk(ast.program, node => {
      const kind = callKind(node)
      if (!kind) return
      const argument = node.arguments?.[0]
      const shape = objectKeys(argument)
      const required = kind === 'tool' ? TOOL_REQUIRED : COMMAND_REQUIRED
      const missing = shape ? required.filter(key => !shape.keys.has(key)) : required
      const reasons = []
      if (!shape) reasons.push('first argument is not an object literal; required keys are not statically inspectable')
      else if (missing.length > 0 && shape.spread) reasons.push(`object has a spread and lacks visible key(s): ${missing.join(', ')}; not-checked`)
      else if (missing.length > 0) reasons.push(`object literal lacks required key(s): ${missing.join(', ')}`)
      const item = {
        kind: kind === 'tool' ? (node.callee.type === 'Identifier' ? 'defineTool' : 'ctx.tools.register') : 'ctx.commands.register',
        file: source.relative,
        line: node.loc?.start?.line ?? null,
        name: stringValue(argument, 'name'),
        missing,
        spread: shape?.spread ?? false,
        status: !shape || (shape.spread && missing.length > 0) ? 'not-checked' : reasons.length > 0 ? 'warn' : 'valid',
        reasons,
      }
      if (kind === 'tool') tools.push(item)
      else commands.push(item)
    })
  }
  const capabilities = new Set(Array.isArray(manifest?.dsh?.capabilities) ? manifest.dsh.capabilities : [])
  const capabilityWarnings = []
  if (tools.length > 0 && !capabilities.has('tools:register')) capabilityWarnings.push('ctx.tools.register/defineTool found but dsh.capabilities does not declare tools:register')
  if (commands.length > 0 && !capabilities.has('commands:register')) capabilityWarnings.push('ctx.commands.register found but dsh.capabilities does not declare the reserved commands:register id')
  const summary = {
    tools: tools.length,
    commands: commands.length,
    valid: [...tools, ...commands].filter(item => item.status === 'valid').length,
    warn: [...tools, ...commands].filter(item => item.status === 'warn').length,
    notChecked: [...tools, ...commands].filter(item => item.status === 'not-checked').length,
    parseErrors: parseErrors.length,
  }
  const bad = summary.warn > 0 || parseErrors.length > 0
  return {
    schema: 'tool-shape/1',
    asOf: releases.asOf ?? null,
    subject: { name: manifest?.name ?? null, version: manifest?.version ?? null, path: root },
    tools,
    commands,
    capabilityWarnings,
    parseErrors,
    summary,
    conclusion: {
      status: summary.parseErrors > 0 ? 'shape-incomplete' : bad ? 'shape-warn' : 'shape-pass',
      runtime: 'not-run',
      note: 'Static registration shape only. Tool schema validation, output rendering, guards, approvals and handler behavior are not run.',
    },
    notClaimed: ['static registration shape, not tool execution', 'a valid object literal does not prove the tool schema or handler', 'no certification, ranking, or security audit'],
  }
}

export function formatToolText(report) {
  const lines = [`${report.schema} — ${report.subject.name ? `${report.subject.name}@${report.subject.version ?? '?'}` : 'unidentified package'}`]
  if (report.tools.length === 0 && report.commands.length === 0) lines.push('no ctx.tools.register/defineTool/ctx.commands.register calls found')
  for (const item of [...report.tools, ...report.commands]) {
    lines.push(`${item.status.toUpperCase().padEnd(11)} ${item.kind}${item.name ? ` ${item.name}` : ''} (${item.file}:${item.line ?? '?'}): ${item.reasons.length ? item.reasons.join('; ') : 'required object keys visible'}`)
  }
  for (const warning of report.capabilityWarnings) lines.push(`WARN      capability: ${warning}`)
  for (const error of report.parseErrors) lines.push(`ERROR     ${error.file}: ${error.error}`)
  lines.push('')
  lines.push(`summary: ${report.summary.tools} tool(s), ${report.summary.commands} command(s), ${report.summary.valid} valid, ${report.summary.warn} warn, ${report.summary.notChecked} not-checked, ${report.summary.parseErrors} parse error(s)`)
  lines.push(`conclusion: ${report.conclusion.status}; runtime=${report.conclusion.runtime}`)
  lines.push('Not claimed: ' + report.notClaimed.join('; '))
  return lines.join('\n') + '\n'
}

function usage() {
  return `dsh-standards tool [package-dir] [options]

Static tool/command registration shape inspection (tool-shape/1). Finds
ctx.tools.register, defineTool and ctx.commands.register calls and checks visible
object-literal keys and dsh.capabilities declarations. It never executes tools.

Options:
  --json            print JSON
  --format text|json
  --out <file>      write JSON to a file
  --help`
}

export async function runTool(argv = []) {
  const options = { target: '.', format: 'text', out: null }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--help' || arg === '-h') { process.stdout.write(usage()); return 0 }
    if (arg === '--json') { options.format = 'json'; continue }
    if (arg === '--out') { options.out = argv[++index]; continue }
    if (arg.startsWith('--out=')) { options.out = arg.slice('--out='.length); continue }
    if (arg === '--format') { options.format = argv[++index]; continue }
    if (arg.startsWith('--format=')) { options.format = arg.slice('--format='.length); continue }
    if (arg.startsWith('--')) { process.stderr.write(`tool: unknown option ${arg}\n`); return 3 }
    if (options.target !== '.') { process.stderr.write('tool: expected one package directory\n'); return 3 }
    options.target = arg
  }
  if (!['text', 'json'].includes(options.format)) { process.stderr.write(`tool: unsupported format ${options.format}\n`); return 3 }
  const report = checkToolRegistrations(options.target)
  const text = options.format === 'json' ? JSON.stringify(report, null, 2) + '\n' : formatToolText(report)
  if (options.out) fs.writeFileSync(path.resolve(options.out), options.format === 'json' ? text : JSON.stringify(report, null, 2) + '\n')
  process.stdout.write(text)
  return report.summary.warn > 0 || report.summary.parseErrors > 0 ? 1 : 0
}
