import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseDshWaivers,
  applyWaiversToFindings,
  validateFlowJourneysContract,
  findingsToSarif,
} from '../src/v2-waiver-and-flow.mjs';

test('parseDshWaivers and applyWaiversToFindings enforce waiver expiration', () => {
  const yaml = `
waivers:
  - rule: K04
    reason: migrating to 0.3.0
    expires: 2027-06-01
  - rule: K09
    reason: legacy hook
    expires: 2025-01-01
`;
  const waivers = parseDshWaivers(yaml);
  assert.equal(waivers.length, 2);

  const res = applyWaiversToFindings(
    [
      { rule: 'K04', message: 'K04 fail' },
      { rule: 'K09', message: 'K09 fail' },
    ],
    waivers,
    '2026-12-18T00:00:00Z',
  );
  assert.equal(res.waivedFindings.length, 1);
  assert.equal(res.waivedFindings[0].rule, 'K04');
  assert.equal(res.activeFindings.length, 1);
  assert.equal(res.activeFindings[0].rule, 'K09');
  assert.equal(res.expiredWaivers.length, 1);
  assert.equal(res.expiredWaivers[0].code, 'WAIVER_EXPIRED');
  assert.equal(res.passed, false);
});

test('validateFlowJourneysContract checks standard archetypes and journeys', () => {
  assert.equal(
    validateFlowJourneysContract({
      archetype: 'tool',
      journeys: [{ id: 'j1', steps: ['register', 'invoke'] }],
    }).valid,
    true,
  );
  assert.equal(validateFlowJourneysContract({ archetype: 'unknown', journeys: [] }).valid, false);
});

test('findingsToSarif outputs SARIF 2.1.0 structure', () => {
  const sarif = findingsToSarif('dsh-standards', [
    { rule: 'R01', severity: 'error', message: 'missing exports', file: 'package.json', line: 5 },
  ]);
  assert.equal(sarif.version, '2.1.0');
  assert.equal(sarif.runs[0].results[0].ruleId, 'R01');
  assert.equal(sarif.runs[0].results[0].locations[0].physicalLocation.region.startLine, 5);
});
