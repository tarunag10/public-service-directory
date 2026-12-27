import test from 'node:test';
import assert from 'node:assert/strict';
import { buildActionPlan, findEscalationRoutes, normalizeText, routes, sectors } from '../src/directory.js';

test('normalizeText folds case, diacritics, apostrophes and punctuation', () => {
  assert.equal(normalizeText('Café Crème'), 'cafe creme');
  assert.equal(normalizeText('Information Commissioner’s Office'), 'information commissioners office');
  assert.equal(normalizeText("anti-social, behaviour!"), 'anti social behaviour');
  assert.equal(normalizeText('  Mixed   CASE  '), 'mixed case');
});

test('search matches currentNote body text as well as keywords', () => {
  const rail = findEscalationRoutes('40 working days');
  assert.ok(rail.some((route) => route.name === 'Rail Ombudsman'));

  const financial = findEscalationRoutes('referral window');
  assert.ok(financial.some((route) => route.name === 'Financial Ombudsman Service'));

  assert.equal(buildActionPlan('6-month referral window').routeName, 'Financial Ombudsman Service');
});

test('search tolerates apostrophes, hyphens, case and extra whitespace', () => {
  assert.equal(buildActionPlan('commissioners office').routeName, "Information Commissioner's Office");
  assert.equal(buildActionPlan('information commissioner’s office').routeName, "Information Commissioner's Office");
  assert.equal(buildActionPlan('anti-social behaviour').routeName, 'Housing Ombudsman');
  assert.equal(buildActionPlan('  RAIL DELAY  ').routeName, 'Rail Ombudsman');
});

test('search still handles unknown single-token queries and sector filters', () => {
  assert.deepEqual(findEscalationRoutes('zzzz-not-a-real-route'), []);
  assert.deepEqual(findEscalationRoutes('', { sector: 'Not a sector' }), []);
  assert.equal(findEscalationRoutes('', { sector: '  housing  ' }).length, 1);
});

test('new route coverage: energy, legal, pensions and public services', () => {
  for (const expected of ['Energy Ombudsman', 'Legal Ombudsman', 'The Pensions Ombudsman', 'Parliamentary and Health Service Ombudsman']) {
    assert.ok(routes.some((route) => route.name === expected), `missing ${expected}`);
  }
  for (const sector of ['Legal services', 'Pensions', 'Public services']) {
    assert.ok(sectors.includes(sector), `missing sector ${sector}`);
  }
});

test('fallback action plan is returned as a copy so callers cannot mutate the constant', () => {
  const first = buildActionPlan('zzzz unknown');
  first.evidenceToGather.push('mutated');
  first.routeName = 'Changed';
  const second = buildActionPlan('zzzz unknown');
  assert.equal(second.routeName, 'General escalation preparation');
  assert.ok(!second.evidenceToGather.includes('mutated'));
});
