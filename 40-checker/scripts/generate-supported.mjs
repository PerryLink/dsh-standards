#!/usr/bin/env node
// generate-supported.mjs — read-only evidence inventory & SUPPORTED.md audit helper.
// Scans 40-checker/results/**/*.json and spec/releases.json to report exact committed
// anchor counts per host version without fabricating any runtime cells.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const RESULTS_DIR = join(ROOT, '40-checker', 'results');
const RELEASES_PATH = join(ROOT, 'spec', 'releases.json');

function walkJson(dir, acc = []) {
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkJson(p, acc);
    else if (e.isFile() && e.name.endsWith('.json')) acc.push(p);
  }
  return acc;
}

const releases = JSON.parse(readFileSync(RELEASES_PATH, 'utf8'));
const currentHost = releases.current?.version || 'unknown';
const files = walkJson(RESULTS_DIR);
const byAnchor = new Map();

for (const f of files) {
  let data = null;
  try {
    data = JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    continue;
  }
  const host = data?.anchor?.dsh || data?.dshVersion || data?.targetDshVersion || 'unanchored';
  byAnchor.set(host, (byAnchor.get(host) || 0) + 1);
}

const summary = {
  schema: 'dsh-supported-inventory/1',
  generatedAt: new Date().toISOString(),
  currentHost,
  currentHostEvidenceCount: byAnchor.get(currentHost) || 0,
  currentHostRuntimeStatus: (byAnchor.get(currentHost) || 0) > 0 ? 'partial' : 'not-run',
  totalResultFiles: files.length,
  anchors: Object.fromEntries([...byAnchor.entries()].sort((a, b) => b[1] - a[1])),
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`SUPPORTED evidence inventory (current host: ${summary.currentHost})`);
  console.log(`  current host evidence files: ${summary.currentHostEvidenceCount} -> status: ${summary.currentHostRuntimeStatus}`);
  console.log(`  total committed JSON files: ${summary.totalResultFiles}`);
  for (const [host, count] of Object.entries(summary.anchors)) {
    console.log(`    - ${host}: ${count}`);
  }
}
