/**
 * Parses `.dsh-waiver.yml` (simple line-oriented YAML subset, zero external deps).
 * Each entry supports: rule, reason, expires (YYYY-MM-DD), owner.
 */
export function parseDshWaivers(yamlText) {
  if (typeof yamlText !== 'string' || !yamlText.trim()) return [];
  const waivers = [];
  let current = null;

  for (const rawLine of yamlText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line === 'waivers:') continue;
    if (line.startsWith('- ')) {
      if (current) waivers.push(current);
      current = {};
      const rest = line.slice(2).trim();
      const idx = rest.indexOf(':');
      if (idx > 0) {
        current[rest.slice(0, idx).trim()] = rest.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
      }
      continue;
    }
    const idx = line.indexOf(':');
    if (current && idx > 0) {
      current[line.slice(0, idx).trim()] = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    }
  }
  if (current) waivers.push(current);
  return waivers;
}

/**
 * Evaluates findings against time-bounded `.dsh-waiver.yml` entries.
 * Expired waivers do NOT suppress findings and emit an explicit `WAIVER_EXPIRED` error.
 */
export function applyWaiversToFindings(findings, waivers, nowIso = new Date().toISOString()) {
  const nowMs = Date.parse(nowIso);
  const waiverMap = new Map();
  const expiredWaivers = [];

  for (const w of waivers || []) {
    if (!w.rule || !w.expires) continue;
    const expMs = Date.parse(w.expires);
    if (!Number.isFinite(expMs) || expMs < nowMs) {
      expiredWaivers.push({
        rule: w.rule,
        expires: w.expires,
        code: 'WAIVER_EXPIRED',
        message: `Waiver for rule ${w.rule} expired on ${w.expires}`,
      });
    } else {
      waiverMap.set(w.rule, w);
    }
  }

  const activeFindings = [];
  const waivedFindings = [];
  for (const f of findings || []) {
    const w = waiverMap.get(f.rule);
    if (w) {
      waivedFindings.push({ ...f, waivedBy: w });
    } else {
      activeFindings.push(f);
    }
  }

  return {
    activeFindings,
    waivedFindings,
    expiredWaivers,
    passed: activeFindings.length === 0 && expiredWaivers.length === 0,
  };
}

export const SUPPORTED_FLOW_ARCHETYPES = new Set([
  'tool',
  'ui-panel',
  'cordis-service',
  'skill-pack',
  'mcp-bridge',
]);

/**
 * Validates an executable `flow-journeys.json` contract for the 5 standard plugin archetypes.
 */
export function validateFlowJourneysContract(doc) {
  const errors = [];
  if (!doc || typeof doc !== 'object') {
    return { valid: false, errors: ['Contract must be an object'] };
  }
  if (!SUPPORTED_FLOW_ARCHETYPES.has(doc.archetype)) {
    errors.push(`Unsupported archetype: ${String(doc.archetype)}`);
  }
  if (!Array.isArray(doc.journeys) || doc.journeys.length === 0) {
    errors.push('journeys must be a non-empty array');
  } else {
    for (const j of doc.journeys) {
      if (!j.id || !Array.isArray(j.steps) || j.steps.length === 0) {
        errors.push(`Journey ${String(j?.id ?? '<unnamed>')} must have id and non-empty steps`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Converts findings to a minimal SARIF 2.1.0 log object for GitHub Code Scanning / Security Tab.
 */
export function findingsToSarif(toolName, findings) {
  return {
    version: '2.1.0',
    runs: [
      {
        tool: { driver: { name: toolName } },
        results: (findings || []).map((f) => ({
          ruleId: f.rule,
          level: f.severity === 'warning' ? 'warning' : 'error',
          message: { text: f.message },
          locations: f.file
            ? [
                {
                  physicalLocation: {
                    artifactLocation: { uri: f.file },
                    region: { startLine: f.line ?? 1 },
                  },
                },
              ]
            : [],
        })),
      },
    ],
  };
}
