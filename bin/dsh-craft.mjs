#!/usr/bin/env node
// dsh-craft.mjs - read-only static check of one repository against DSH-CRAFT (v0.1).
// Usage: node bin/dsh-craft.mjs [repoDir] [--json] [--tier U|UI|DOM|INF|RET] [--strict]
// Output: dsh-craft/1. Static only: checks that need a build/boot/vision are reported not-run.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SD_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
if (args.includes('--help') || args.includes('-h')) {
  console.log(`usage: dsh-craft [repoDir] [options]

Static DSH-CRAFT engineering-craft checks (v0.1 draft). Read-only; runtime,
build and visual checks are reported as not-run.

options:
  --json              print dsh-craft/1 JSON
  --format text|json  output format
  --tier U|UI|DOM|INF|RET
  --strict            exit non-zero when the result is not clean
  --help`);
  process.exit(0);
}
const target = resolve(args.find((a) => !a.startsWith('--')) || process.cwd());
let FORMAT = flags.has('--json') ? 'json' : 'text';
const fi = args.indexOf('--format');
if (fi >= 0) FORMAT = args[fi + 1] || 'text';
const STRICT = flags.has('--strict');
let tierArg = null;
const ti = args.indexOf('--tier');
if (ti >= 0) tierArg = args[ti + 1];

const read = (p) => { try { return readFileSync(p, 'utf8').replace(/^\uFEFF/, ''); } catch { return ''; } };
const readJson = (p) => { try { return JSON.parse(read(p)); } catch { return null; } };
const exists = (p) => existsSync(p);
const isFile = (p) => { try { return statSync(p).isFile(); } catch { return false; } };
const lineCount = (t) => t.split('\n').length;
const sh = (cmd, a, cwd) => { try { return execFileSync(cmd, a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 30000 }).trim(); } catch { return ''; } };
function trackedFiles(root) {
  const out = sh('git', ['ls-files'], root);
  if (out) return out.split('\n').filter(Boolean);
  const acc = [];
  const walk = (d) => { let es = []; try { es = readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of es) { if (e.name.startsWith('.') || e.name === 'node_modules') continue; const p = join(d, e.name); if (e.isDirectory()) walk(p); else acc.push(relative(root, p)); } };
  walk(root);
  return acc;
}
function pngSize(p) { try { const b = readFileSync(p); if (b.length > 24 && b.readUInt32BE(12) === 0x49484452) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; } catch {} return null; }

const files = trackedFiles(target);
const has = (rel) => files.includes(rel) || exists(join(target, rel));
const pkg = readJson(join(target, 'package.json')) || {};
const scripts = pkg.scripts || {};
const dsh = pkg.dsh || {};
const deps = Object.assign({}, pkg.dependencies || {}, pkg.devDependencies || {}, pkg.peerDependencies || {});
const tier = (tierArg || (dsh.client ? 'UI' : has('rules') ? 'DOM' : /catalog|portal|guide|primer|clinic|codemod|kit|tools|workflows|certification/.test(pkg.name || '') ? 'INF' : 'U')).toUpperCase();
const checks = [];
function add(id, title, sev, status, detail) { checks.push({ id, title, sev, status, detail: detail || '' }); }
function pass(id, title, sev, detail) { add(id, title, sev, 'pass', detail); }
function fail(id, title, sev, detail) { add(id, title, sev, 'fail', detail); }
function warn(id, title, sev, detail) { add(id, title, sev, 'warn', detail); }
function na(id, title, sev, detail) { add(id, title, sev, 'not-applicable', detail || 'tier does not apply'); }
function nr(id, title, sev, detail) { add(id, title, sev, 'not-run', detail || 'needs build/boot/vision evidence'); }
const isUI = tier === 'UI', isDOM = tier === 'DOM', isINF = tier === 'INF', isRET = tier === 'RET';

// CR-01 AGENTS.md
const agents = read(join(target, 'AGENTS.md'));
if (!agents) fail('CR-01', 'AGENTS.md', 'P1', 'AGENTS.md missing');
else {
  const size = Buffer.byteLength(agents); const linesN = lineCount(agents); const issues = [];
  if (size > 12288) issues.push(size + 'B > 12KB');
  if (linesN > 200) issues.push(linesN + ' lines > 200');
  const groups = [['Commands', 'Development', 'Build', 'Usage'], ['Gate', 'Check', 'Verify', 'Testing'], ['Release', 'Publishing', 'Releasing'], ['Layout', 'Structure', 'Architecture']];
  const heads = groups.filter((g) => !g.some((h) => new RegExp(h, 'i').test(agents))).map((g) => g[0]);
  if (heads.length) issues.push('missing sections: ' + heads.join(','));
  const drifting = agents.split('\n').filter((l) => /(\b\d{2,}\s*(个|条|行|字节|files?|lines?|bytes?)\b)|(20\d\d-\d\d-\d\d.*(实测|当前|now|current))/i.test(l));
  if (drifting.length) issues.push(drifting.length + ' drifting count/date line(s)');
  if (issues.length) warn('CR-01', 'AGENTS.md', 'P1', issues.join('; ')); else pass('CR-01', 'AGENTS.md', 'P1', size + 'B / ' + linesN + ' lines');
}
// CR-02 README languages
const readmes = files.filter((f) => /^README([._-][A-Za-z-]+)?\.md$/i.test(f));
const dot = readmes.filter((f) => /^README\.[a-z]{2}(-[A-Za-z]+)?\.md$/.test(f));
const hyphen = readmes.filter((f) => /^README-[a-z]{2}(-[A-Za-z]+)?\.md$/.test(f));
const en = readmes.some((f) => /^README[._-]en(\.md)?$/i.test(f)) || /^#+ .*\n/.test(read(join(target, 'README.md'))) && /\b(en|English)\b/i.test(read(join(target, 'README.md')).slice(0, 400));
const minLangs = isUI ? 5 : 2;
if (!has('README.md')) fail('CR-02', 'README languages', 'P1', 'README.md missing');
else if (dot.length > 0 && hyphen.length === 0) warn('CR-02', 'README languages', 'P1', 'dot-form README (' + dot.length + '); canonicalize to README-<lang>.md');
else if (readmes.length < minLangs) warn('CR-02', 'README languages', 'P1', readmes.length + ' README(s); tier ' + tier + ' wants >= ' + minLangs);
else pass('CR-02', 'README languages', 'P1', readmes.length + ' README(s)');
// CR-03 docs / social preview / raw images
const readmeText = read(join(target, 'README.md'));
const relImgs = (readmeText.match(/!\[[^\]]*\]\((?!https?:)/g) || []).length;
const sp = ['docs/social-preview.png', 'docs/social_preview.png', 'social-preview.png'].map((f) => ({ f, s: pngSize(join(target, f)) })).find((x) => x.s);
const c3 = [];
if (!exists(join(target, 'docs'))) c3.push('no docs/ dir');
if (!sp) c3.push('no 1280x640 social preview');
else if (sp.s.w !== 1280 || sp.s.h !== 640) c3.push(sp.f + ' is ' + sp.s.w + 'x' + sp.s.h);
if (relImgs > 0) c3.push(relImgs + ' relative image(s) in README');
if (c3.length) warn('CR-03', 'docs/social-preview/images', 'P2', c3.join('; ')); else pass('CR-03', 'docs/social-preview/images', 'P2', 'ok');
// CR-04 manifest
const m = [];
const mP1 = [];
for (const k of ['name', 'version', 'license']) if (!pkg[k]) m.push(k);
if (pkg.private !== true) {
  if (!pkg.engines || !pkg.engines.dsh) m.push('engines.dsh');
  if (!pkg.files || !Array.isArray(pkg.files)) m.push('files[]');
}
if (has('cordis.patch.yml') && (!dsh.bundle || !dsh.bundle.patch)) m.push('dsh.bundle.patch');
for (const k of ['author', 'repository']) if (!pkg[k]) mP1.push(k);
if (!pkg.icon && !(pkg.exports && pkg.exports['./icon']) && !exists(join(target, 'icon.svg')) && !exists(join(target, 'icon.png'))) mP1.push('icon');
const iconProblems = [];
const iconFiles = Array.isArray(pkg.files) ? pkg.files : [];
const checkIcon = (value, label) => {
  if (typeof value !== 'string' || value.trim() === '') { iconProblems.push(label + ' must be a non-empty string'); return; }
  if (value.startsWith('/') || value.includes('\\') || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(value) || value.split('/').includes('..')) { iconProblems.push(label + ' must be a package-relative path: ' + value); return; }
  if (!/\.(?:svg|png|jpe?g|webp)$/i.test(value)) { iconProblems.push(label + ' must be SVG/PNG/JPEG/WebP: ' + value); return; }
  const file = join(target, value);
  if (!isFile(file)) { iconProblems.push(label + ' file is missing: ' + value); return; }
  if (statSync(file).size > 256 * 1024) iconProblems.push(label + ' exceeds 256 KiB: ' + value);
  if (iconFiles.length > 0 && !iconFiles.some((entry) => entry === value || String(entry).replace(/\/$/, '') === value.replace(/^\.\//, '').split('/')[0] || value.replace(/^\.\//, '').startsWith(String(entry).replace(/\/$/, '') + '/'))) {
    iconProblems.push(label + ' file/top-level directory is not in package files: ' + value);
  }
};
if (pkg.icon !== undefined) checkIcon(pkg.icon, 'icon');
else if (pkg.exports && typeof pkg.exports['./icon'] === 'string') checkIcon(pkg.exports['./icon'], 'exports["./icon"]');
if (iconProblems.length) mP1.push('icon: ' + iconProblems.join('; '));
if (m.length) fail('CR-04', 'manifest completeness', 'P0', 'missing: ' + m.join(', '));
else if (mP1.length) warn('CR-04', 'manifest completeness', 'P1', 'missing display fields: ' + mP1.join(', '));
else pass('CR-04', 'manifest completeness', 'P0', 'ok');
// CR-05 scripts
const missingScripts = ['lint', 'typecheck', 'test', 'check'].filter((s) => !scripts[s]);
if (!scripts.check) fail('CR-05', 'script contract', 'P0', 'no aggregate check script; missing: ' + missingScripts.join(','));
else if (missingScripts.length) warn('CR-05', 'script contract', 'P0', 'missing: ' + missingScripts.join(','));
else pass('CR-05', 'script contract', 'P0', 'check present');
if (!scripts.coverage && !/coverage/.test(String(scripts.test))) warn('CR-07', 'coverage measured', 'P1', 'no coverage script/hook');
else pass('CR-07', 'coverage measured', 'P1', 'ok');
// CR-06 CI
let wfFiles = [];
try { wfFiles = readdirSync(join(target, '.github', 'workflows')).filter((f) => /\.ya?ml$/.test(f)); } catch {}
const wfText = wfFiles.map((f) => read(join(target, '.github', 'workflows', f))).join('\n');
const hasPnpmVersionConflict = Boolean(pkg.packageManager && /^pnpm@/.test(String(pkg.packageManager))) && /pnpm\/action-setup@[\s\S]{0,200}?\bversion\s*:/.test(wfText);
if (!wfFiles.length) fail('CR-06', 'CI runs check', 'P0', 'no workflows');
else if (hasPnpmVersionConflict) warn('CR-06', 'CI runs check', 'P0', 'pnpm/action-setup sets version while package.json declares packageManager (ERR_PNPM_MULTIPLE_VERSIONS)');
else if (!/run:\s*(pnpm|npm|yarn)?\s*(run\s+)?check\b/.test(wfText) && !/uses:\s*[^\n]*dsh-workflows/.test(wfText)) warn('CR-06', 'CI runs check', 'P0', wfFiles.length + ' workflow(s); none runs the aggregate check');
else pass('CR-06', 'CI runs check', 'P0', wfFiles.length + ' workflow(s)');
// CR-08 file size
const dataDirs = new Set(['rules', 'fixtures', 'samples', 'data', 'locale', 'assets', 'docs', 'test', 'tests', '__fixtures__', 'snapshots', 'lib', 'dist', 'build', 'out', 'coverage', 'node_modules']);
const exempt = (pkg.dsh && pkg.dsh.standard && Array.isArray(pkg.dsh.standard.fileSizeExempt)) ? pkg.dsh.standard.fileSizeExempt : [];
const big = [];
for (const rel of files) {
  if (!/\.(ts|tsx|js|mjs|cjs|jsx|css)$/.test(rel)) continue;
  if (/\.d\.ts$/.test(rel)) continue;
  if (rel.split('/').some((s) => dataDirs.has(s))) continue;
  if (exempt.some((e) => rel === e || rel.startsWith(e))) continue;
  const n = lineCount(read(join(target, rel)));
  if (n > 1000) big.push(rel + ':' + n);
}
if (big.length) fail('CR-08', 'logic file <=1000 lines', 'P1', big.slice(0, 8).join(', ') + (big.length > 8 ? ' (+' + (big.length - 8) + ')' : '')); else pass('CR-08', 'logic file <=1000 lines', 'P1', 'ok');
// CR-09 CJK in code
let cjk = 0;
for (const rel of files) {
  if (!/\.(ts|tsx|js|mjs|cjs)$/.test(rel)) continue;
  if (rel.split('/').some((s) => ['tests', 'test', 'fixtures', 'samples', 'rules', 'data', 'locale', 'lib', 'dist'].includes(s))) continue;
  if (/[\u4e00-\u9fff]/.test(read(join(target, rel)))) cjk += 1;
}
const domainOk = tier === 'DOM' || Boolean(pkg.dsh && pkg.dsh.standard && pkg.dsh.standard.domainContent === true);
if (cjk && domainOk) pass('CR-09', 'English-only code', 'P1', cjk + ' code file(s) carry declared domain CJK (tier ' + tier + ')');
else if (cjk) warn('CR-09', 'English-only code', 'P1', cjk + ' code file(s) contain CJK (not a declared domain repo)');
else pass('CR-09', 'English-only code', 'P1', 'ok');
// CR-10 tmp
const gi = read(join(target, '.gitignore'));
if (!/(^|\n)\s*(\.tmp\/?|\*\*\.tmp)/.test(gi)) warn('CR-10', '.tmp hygiene', 'P2', '.tmp not in .gitignore'); else pass('CR-10', '.tmp hygiene', 'P2', 'ok');
// CR-11 locale meta
const len = readJson(join(target, 'locale', 'en.json')); const lzh = readJson(join(target, 'locale', 'zh.json'));
const locBad = [];
if (!len) locBad.push('locale/en.json missing'); else if (!len.meta || !len.meta.title || !len.meta.description) locBad.push('en meta.title/description');
if (!lzh) locBad.push('locale/zh.json missing'); else if (!lzh.meta || !lzh.meta.title || !lzh.meta.description) locBad.push('zh meta.title/description');
for (const [lang, locale] of [['en', len], ['zh', lzh]]) {
  const detail = locale?.meta?.detail;
  if (detail === undefined) continue;
  if (typeof detail !== 'string' || detail.trim() === '') locBad.push(`${lang} meta.detail must be a non-empty path`);
  else if (detail.startsWith('/') || detail.includes('\\') || detail.split('/').includes('..')) locBad.push(`${lang} meta.detail escapes the package: ${detail}`);
  else if (!/\.(?:md|markdown)$/i.test(detail)) locBad.push(`${lang} meta.detail must end in .md or .markdown: ${detail}`);
  else if (!detail.includes('/')) locBad.push(`${lang} meta.detail should be inside a package subdirectory for publish-safe packaging (official packaging convention; host runtime also resolves a root path): ${detail}`);
  else if (!exists(join(target, detail))) locBad.push(`${lang} meta.detail file is missing: ${detail}`);
  else {
    const top = detail.split('/')[0];
    const files = Array.isArray(pkg.files) ? pkg.files : [];
    if (files.length > 0 && !files.includes(top) && !files.includes(detail)) locBad.push(`${lang} meta.detail top-level directory is not in package files: ${top}`);
  }
}
if (locBad.length) warn('CR-11', 'locale meta', 'P1', locBad.join('; ')); else pass('CR-11', 'locale meta', 'P1', 'ok');
// CR-12 release
const tags = sh('git', ['tag', '--sort=-v:refname'], target).split('\n').filter(Boolean);
const c12 = [];
const changelogText = read(join(target, 'CHANGELOG.md'));
if (!has('CHANGELOG.md')) c12.push('no CHANGELOG.md');
else if (/\bundefined\b/.test(changelogText)) c12.push('CHANGELOG.md contains undefined date/token');
if (pkg.version && tags.length && !tags.some((t) => t === pkg.version || t === 'v' + pkg.version)) c12.push('no tag for ' + pkg.version);
if (!wfFiles.some((f) => /publish|release/i.test(f))) c12.push('no publish workflow');
if (/id-token:\s*write/.test(wfText) && /registry-url:\s*['"]?https:\/\/registry\.npmjs\.org/.test(wfText) && !/NODE_AUTH_TOKEN/.test(wfText)) c12.push('OIDC publish workflow sets setup-node registry-url without NODE_AUTH_TOKEN (causes E404 with Trusted Publishing)');
if (c12.length) warn('CR-12', 'release discipline', 'P1', c12.join('; ')); else pass('CR-12', 'release discipline', 'P1', 'ok');
// CR-13 compatibility
const compat = [];
const dshEngine = pkg.engines && pkg.engines.dsh ? String(pkg.engines.dsh).trim() : '';
if (!dshEngine) compat.push('engines.dsh');
else {
  if (/workspace:/i.test(dshEngine)) compat.push('engines.dsh contains workspace: specifier');
  const branches = dshEngine.split('||').map((s) => s.trim()).filter(Boolean);
  if (branches.some((b) => /^>=\s*0\./.test(b) && !/<\s*0\./.test(b))) compat.push('engines.dsh has unbounded >=0.x upper range (close with <0.y.0-0)');
}
if (!has('docs/compatibility.md') && !/compatib/i.test(readmeText)) compat.push('no compatibility doc/section');
if (compat.length) warn('CR-13', 'compatibility declaration', 'P1', compat.join('; ')); else pass('CR-13', 'compatibility declaration', 'P1', 'ok');
// CR-15 self-contained
const badSpecs = Object.entries(deps).filter(([, v]) => /^(file:|link:|workspace:|git\+)/.test(String(v))).map(([k]) => k);
const runtimeDshDeps = Object.keys(pkg.dependencies || {}).filter((k) => /^@deepseek-ai\/dsh(?:$|-)/.test(k) || k === '@deepseek-ai/cordis');
const filesField = Array.isArray(pkg.files) ? pkg.files.join(' ') : '';
const c15 = [];
if (badSpecs.length) c15.push('non-registry deps: ' + badSpecs.join(','));
if (runtimeDshDeps.length) c15.push('host packages in runtime dependencies (move to peerDependencies/devDependencies): ' + runtimeDshDeps.join(','));
if (pkg.files && !/lib|dist|\.mjs|\.js/.test(filesField)) c15.push('files[] lacks entry');
if (!has('pnpm-lock.yaml') && !has('package-lock.json') && !has('yarn.lock')) c15.push('no lockfile');
if (c15.length) fail('CR-15', 'self-contained package', 'P0', c15.join('; ')); else pass('CR-15', 'self-contained package', 'P0', 'ok');
// CR-16 security docs
if (!has('SECURITY.md')) warn('CR-16', 'security/privacy docs', 'P1', 'SECURITY.md missing'); else pass('CR-16', 'security/privacy docs', 'P1', has('PRIVACY.md') ? 'ok + PRIVACY.md' : 'SECURITY.md only');
// CR-17 advisory
nr('CR-17', 'git discipline', 'P2', 'advisory: not statically provable');
// CR-14 resource hygiene (heuristic)
let risks = 0;
for (const rel of files) { if (!/\.(ts|tsx|js|mjs)$/.test(rel) || /test/.test(rel)) continue; const t = read(join(target, rel)); risks += (t.match(/setInterval\(|addEventListener\(/g) || []).length; }
if (risks > 0) warn('CR-14', 'resource hygiene', 'P1', risks + ' timer/listener site(s); verify disposers'); else nr('CR-14', 'resource hygiene', 'P1', 'no heuristic hits; runtime ownership needs review');

// UI checks
if (isUI) {
  const clientSrc = files.filter((f) => /(^|\/)(client|ui)\//.test(f) && /\.(ts|tsx|css)$/.test(f)).map((f) => read(join(target, f))).join('\n');
  const media = (clientSrc.match(/@media\s*\(/g) || []).length; const container = (clientSrc.match(/@container/g) || []).length;
  if (media > 0 && container === 0) warn('CR-18', 'container-query layout', 'P1', media + ' @media, 0 @container'); else pass('CR-18', 'container-query layout', 'P1', container + ' @container');
  const portals = (clientSrc.match(/createPortal\s*\(/g) || []).length;
  if (portals === 0) na('CR-19', 'overlay portals', 'P1', 'no portal usage found'); else if (/createPortal\([^,]+,\s*document\.body/.test(clientSrc)) pass('CR-19', 'overlay portals', 'P1', portals + ' portal(s), body target'); else warn('CR-19', 'overlay portals', 'P1', portals + ' portal(s); target not document.body');
  const craftPkg = readJson(join(target, 'package.json'));
  const reactRemoved = (clientSrc.match(/ReactDOM\.render\s*\(|findDOMNode\s*\(|unmountComponentAtNode\s*\(|react-dom\/test-utils|\.defaultProps\b|\bpropTypes\b|\bref\s*=\s*["'][A-Za-z_$]|\b(?:contextTypes|childContextTypes|getChildContext)\b/g) || []).length;
  let clientShapeProblem = '';
  if (craftPkg?.dsh?.client !== undefined) {
    const c = craftPkg.dsh.client;
    if (!c || typeof c !== 'object' || Array.isArray(c)) clientShapeProblem = 'dsh.client must be an object';
    else {
      if (typeof c.platform !== 'string' || c.platform === '') clientShapeProblem = 'dsh.client.platform missing';
      else if (c.platform !== 'web') clientShapeProblem = 'dsh.client.platform is not web: ' + c.platform;
      if (c.inject !== undefined && (!Array.isArray(c.inject) || c.inject.some(x => typeof x !== 'string'))) clientShapeProblem = 'dsh.client.inject must be a string array';
      if (c.external !== undefined && (!Array.isArray(c.external) || c.external.some(x => typeof x !== 'string'))) clientShapeProblem = 'dsh.client.external must be a string array';
      if (c.immediately !== undefined && typeof c.immediately !== 'boolean') clientShapeProblem = 'dsh.client.immediately must be a boolean';
    }
  }
  if (clientShapeProblem) fail('CR-20', 'client bundle purity', 'P0', clientShapeProblem);
  else {
    let detail = 'dsh.client shape and client bundle purity: static checks only';
    if (exists(join(target, 'lib', 'client.js'))) {
      const b = read(join(target, 'lib', 'client.js'));
      if (/from ['"]react['"]/.test(b) && !/external/.test(b)) { nr('CR-20', 'client bundle purity', 'P0', 'lib/client.js present; externals need build config review'); }
      else if (reactRemoved > 0) warn('CR-20', 'client bundle purity', 'P0', reactRemoved + ' React 18-era API site(s); migrate to React 19');
      else pass('CR-20', 'client bundle purity', 'P0', detail);
    } else if (reactRemoved > 0) warn('CR-20', 'client bundle purity', 'P0', reactRemoved + ' React 18-era API site(s); migrate to React 19');
    else nr('CR-20', 'client bundle purity', 'P0', 'lib/client.js absent (build first)');
  }
  nr('CR-21', 'optional seams', 'P1', 'requires runtime/service review');
  const dict = files.filter((f) => /strings?\.(mjs|js|ts)$|i18n|locale/.test(f));
  if (!dict.length) warn('CR-22', 'UI dictionary', 'P1', 'no strings/i18n module found'); else pass('CR-22', 'UI dictionary', 'P1', dict.length + ' candidate file(s)');
  const shots = files.filter((f) => /docs\/assets\/.*\.(png|webp|jpg)$/.test(f));
  if (shots.length) pass('CR-23', 'visual evidence', 'P2', shots.length + ' asset(s)'); else nr('CR-23', 'visual evidence', 'P2', 'no screenshots in docs/assets');
} else { for (const id of ['CR-18','CR-19','CR-20','CR-21','CR-22','CR-23']) na(id, id, 'P1'); }
// DOM checks
if (isDOM) {
  const ruleFiles = files.filter((f) => /^rules\//.test(f) && /\.(ya?ml|json)$/.test(f));
  if (!ruleFiles.length) fail('CR-24', 'rules-as-data + citations', 'P0', 'no rules/*.y(a)ml|json'); else { const cite = files.some((f) => /check-citations|check:citations/.test(f) || /check:citations/.test(JSON.stringify(scripts))); if (cite) pass('CR-24', 'rules-as-data + citations', 'P0', ruleFiles.length + ' rule file(s), citation gate'); else warn('CR-24', 'rules-as-data + citations', 'P0', ruleFiles.length + ' rule file(s); no citation gate'); }
  const demo = dsh.demo; if (!demo) warn('CR-25', 'demo metadata', 'P1', 'no dsh.demo'); else { const bad = ['sample','prompt','expect'].filter((k) => !demo[k]); if (bad.length) warn('CR-25', 'demo metadata', 'P1', 'missing ' + bad.join(',')); else pass('CR-25', 'demo metadata', 'P1', 'ok'); }
  const fixtures = files.filter((f) => /(^|\/)fixtures?\//.test(f)).length;
  if (!fixtures) warn('CR-26', 'rule-fixture parity', 'P1', 'no fixtures dir'); else pass('CR-26', 'rule-fixture parity', 'P1', fixtures + ' fixture file(s) (pairing not verified)');
  const guard = files.some((f) => /wording|disclaimer/i.test(f)) || /仅提示差异/.test(read(join(target, 'README.md')));
  if (guard) pass('CR-27', 'wording guard', 'P0', 'guard/disclaimer present'); else warn('CR-27', 'wording guard', 'P0', 'no wording guard/disclaimer found');
  if (exists(join(target, 'src', 'shared'))) pass('CR-28', 'self-contained shared kit', 'P0', 'src/shared present'); else nr('CR-28', 'self-contained shared kit', 'P0', 'no src/shared');
  const packOk = Array.isArray(pkg.files) && pkg.files.some((f) => /rules/.test(f));
  if (packOk) pass('CR-29', 'pack includes rules', 'P0', 'ok'); else warn('CR-29', 'pack includes rules', 'P0', 'files[] does not list rules');
} else { for (const id of ['CR-24','CR-25','CR-26','CR-27','CR-28','CR-29']) na(id, id, 'P0'); }
// INF checks
if (isINF) {
  if (has('data/family.json')) pass('CR-30', 'roster SSOT', 'P0', 'family.json present'); else nr('CR-30', 'roster SSOT', 'P0', 'only perrylink-dsh-kit owns SSOT');
  nr('CR-31', 'parity gate', 'P0', 'run the repo own parity script');
  const reusable = wfText.includes('uses:') && /dsh-workflows/.test(wfText); if (reusable) pass('CR-32', 'reusable CI', 'P1', 'references shared workflows'); else warn('CR-32', 'reusable CI', 'P1', 'no shared workflow reference');
  nr('CR-33', 'catalog validation', 'P1', 'run the repo own schema validators');
  pass('CR-34', 'non-plugin layout', 'P1', 'INF repo accepted');
} else if (isRET) {
  const banner = /deprecat|retired|archiv|冻结|退役/i.test(readmeText); if (banner) pass('CR-35', 'retirement banner', 'P0', 'banner found'); else fail('CR-35', 'retirement banner', 'P0', 'no retirement banner');
  pass('CR-36', 'freeze policy', 'P1', 'RET tier accepted'); pass('CR-37', 'roster alignment', 'P1', 'verify against perrylink-dsh-kit roster');
} else { for (const id of ['CR-30','CR-31','CR-32','CR-33','CR-34']) na(id, id, 'P1'); for (const id of ['CR-35','CR-36','CR-37']) na(id, id, 'P1'); }

const summary = { pass: 0, fail: 0, warn: 0, 'not-applicable': 0, 'not-run': 0 };
for (const c of checks) summary[c.status] += 1;
const p0fail = checks.filter((c) => c.status === 'fail' && c.sev === 'P0').length;
const p1fail = checks.filter((c) => c.status === 'fail' && c.sev === 'P1').length;
const p1warn = checks.filter((c) => c.status === 'warn' && c.sev === 'P1').length;
const level = p0fail > 0 ? 'C0' : (p1fail > 0 || p1warn > 0 ? 'C1' : 'C2');
const result = { schema: 'dsh-craft/1', repo: target, tier, level, generatedAt: new Date().toISOString(), summary, checks };
if (FORMAT === 'json' || FORMAT === 'gap') { const out = FORMAT === 'gap' ? { ...result, checks: checks.filter((c) => c.status === 'fail' || c.status === 'warn') } : result; console.log(JSON.stringify(out, null, 2)); }
else {
  console.log('DSH-CRAFT ' + pkg.name + '@' + (pkg.version || '?') + '  tier=' + tier + '  level=' + level);
  console.log('pass ' + summary.pass + '  fail ' + summary.fail + '  warn ' + summary.warn + '  n/a ' + summary['not-applicable'] + '  not-run ' + summary['not-run']);
  for (const c of checks) if (c.status !== 'pass' && c.status !== 'not-applicable') console.log('  ' + c.status.toUpperCase() + ' ' + c.id + ' ' + c.title + (c.detail ? ' - ' + c.detail : ''));
}
const exit = p0fail > 0 || (STRICT && summary.fail > 0) ? 1 : 0;
process.exit(exit);
