import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildActionPlan,
  buildEscalationChecklist,
  buildEscalationContactLog,
  buildEscalationHandoffPack,
  buildEscalationReadinessReport,
  clearSavedActionPlans,
  currentGuidance,
  findEscalationRoutes,
  loadSavedActionPlans,
  routes,
  saveActionPlan,
  sectors,
} from '../src/directory.js';

test('finds escalation routes by issue and sector', () => {
  const results = findEscalationRoutes('council housing repair');
  assert.ok(results.some((route) => route.name.includes('Local Government')));
});

test('covers core UK escalation bodies with official URLs and evidence notes', () => {
  for (const expected of ['Financial Ombudsman Service', 'Rail Ombudsman', 'Ofgem', 'Ofcom', 'Information Commissioner', 'Care Quality Commission', 'University complaints', 'Housing Ombudsman', 'Consumer complaints']) {
    assert.ok(routes.some((route) => route.name.includes(expected)), `missing ${expected}`);
  }

  for (const route of routes) {
    assert.match(route.officialUrl, /^https:\/\//);
    assert.ok(route.firstStep.length > 20);
    assert.ok(route.evidence.length >= 3);
  }
});

test('filters by sector and searches evidence fields', () => {
  assert.ok(sectors.includes('Housing'));
  const housing = findEscalationRoutes('', { sector: 'Housing' });
  assert.deepEqual(housing.map((route) => route.name), ['Housing Ombudsman']);

  const evidenceSearch = findEscalationRoutes('deadlock letter');
  assert.ok(evidenceSearch.some((route) => route.name.includes('Financial Ombudsman')));
  assert.ok(evidenceSearch.some((route) => route.name.includes('Ofgem')));
});

test('builds an action plan from the strongest query match', () => {
  const plan = buildActionPlan('bank fraud refund');

  assert.equal(plan.routeName, 'Financial Ombudsman Service');
  assert.equal(plan.sector, 'Financial services');
  assert.match(plan.firstStep, /Complain to the firm first/);
  assert.ok(plan.evidenceToGather.includes('final response letter'));
  assert.match(plan.escalationPath, /ombudsman/i);
  assert.match(plan.currentNote, /8 weeks/);
  assert.equal(plan.officialUrl, 'https://www.financial-ombudsman.org.uk/');
});

test('builds an action plan for a selected sector when the query is broad', () => {
  const plan = buildActionPlan('repair complaint', { sector: 'Housing' });

  assert.equal(plan.routeName, 'Housing Ombudsman');
  assert.equal(plan.sector, 'Housing');
  assert.ok(plan.evidenceToGather.includes('repair logs'));
  assert.match(plan.escalationPath, /landlord final response/i);
});

test('returns a fallback action plan when no route matches', () => {
  const plan = buildActionPlan('something unusual');

  assert.equal(plan.routeName, 'General escalation preparation');
  assert.match(plan.firstStep, /Start with the organisation/i);
  assert.ok(plan.evidenceToGather.includes('complaint reference'));
  assert.match(plan.escalationPath, /sector filter/i);
  assert.equal(plan.officialUrl, 'https://www.gov.uk/consumer-protection-rights');
});

test('saves and loads action plans from localStorage-safe JSON', () => {
  const store = new Map();
  const storage = {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, value);
    },
    removeItem(key) {
      store.delete(key);
    },
  };
  const plan = buildActionPlan('bank fraud refund');

  const saved = saveActionPlan(plan, storage);

  assert.equal(saved.length, 1);
  assert.equal(saved[0].routeName, 'Financial Ombudsman Service');
  assert.match(saved[0].savedAt, /^\d{4}-\d{2}-\d{2}T/);
  assert.deepEqual(loadSavedActionPlans(storage), saved);

  assert.deepEqual(clearSavedActionPlans(storage), []);
  assert.deepEqual(loadSavedActionPlans(storage), []);
});

test('loads an empty saved-plan list when localStorage contains unsafe JSON', () => {
  const storage = {
    getItem() {
      return '{"not":"an array"}';
    },
    setItem() {},
    removeItem() {},
  };

  assert.deepEqual(loadSavedActionPlans(storage), []);
});

test('builds printable escalation checklist text for an action plan', () => {
  const checklist = buildEscalationChecklist(buildActionPlan('rail delay ticket'));

  assert.match(checklist, /^Escalation checklist: Rail Ombudsman/m);
  assert.match(checklist, /First step: Contact the train company first/);
  assert.match(checklist, /\[ \] ticket or booking reference/);
  assert.match(checklist, /Escalation path: Escalate when the operator/);
  assert.match(checklist, /40 working days/);
  assert.match(checklist, /Official route: https:\/\/www\.railombudsman\.org\//);
});

test('builds escalation readiness report markdown with grouped evidence and blockers', () => {
  const plan = buildActionPlan('bank fraud refund');
  const report = buildEscalationReadinessReport(plan, {
    missingEvidence: ['final response letter', 'loss calculation'],
  });

  assert.equal(report.routeName, 'Financial Ombudsman Service');
  assert.equal(report.readinessScore, 60);
  assert.equal(report.status, 'nearly-ready');
  assert.deepEqual(report.missingEvidence, ['final response letter', 'loss calculation']);
  assert.ok(report.evidenceGroups.decision.includes('final response letter'));
  assert.ok(report.evidenceGroups.evidence.includes('statements'));
  assert.ok(report.blockers.some((blocker) => blocker.includes('2 remaining evidence')));
  assert.match(report.markdown, /^# Financial Ombudsman Service readiness report/m);
  assert.match(report.markdown, /- \[ \] final response letter/);
  assert.match(report.markdown, /- \[x\] statements/);
  assert.match(report.markdown, /not legal advice/i);
});

test('builds escalation handoff packs with report, checklist, and contact log', () => {
  const pack = buildEscalationHandoffPack(buildActionPlan('rail delay ticket'));

  assert.equal(pack.title, 'Rail Ombudsman handoff pack');
  assert.match(pack.markdown, /^# Rail Ombudsman handoff pack/m);
  assert.match(pack.markdown, /## Readiness report/);
  assert.match(pack.markdown, /## Checklist/);
  assert.match(pack.markdown, /## Contact log/);
  assert.match(pack.markdown, /Reference number/);
  assert.match(pack.markdown, /Current source notes/);
  assert.match(pack.markdown, /Nothing was sent to a server/);
});

test('builds contact logs for escalation follow-up records', () => {
  const plan = buildActionPlan('housing damp repair');
  const log = buildEscalationContactLog(plan, [
    {
      date: '2026-06-02',
      contact: 'Repairs team',
      reference: 'REP-123',
      outcome: 'Asked for inspection date',
      followUp: 'Chase in 5 working days'
    }
  ]);

  assert.equal(log.title, 'Housing Ombudsman contact log');
  assert.match(log.markdown, /^# Housing Ombudsman contact log/m);
  assert.match(log.markdown, /REP-123/);
  assert.match(log.markdown, /Chase in 5 working days/);
  assert.match(log.markdown, /Keep sensitive account, health, or identity details out of public copies/);
  assert.match(log.markdown, /final response, deadlock letter, or missed deadline/);
});

test('exposes current escalation guidance sources', () => {
  assert.equal(currentGuidance.length, 4);
  assert.ok(currentGuidance.some((item) => item.detail.includes('8 weeks')));
  assert.ok(currentGuidance.some((item) => item.detail.includes('12 months')));
  assert.ok(currentGuidance.every((item) => item.url.startsWith('https://')));
});

function memoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, value);
    },
    removeItem(key) {
      store.delete(key);
    },
    dump() {
      return Object.fromEntries(store);
    }
  };
}

test('findEscalationRoutes handles empty, filtered, and unmatched queries', () => {
  assert.equal(findEscalationRoutes().length, routes.length);
  assert.equal(findEscalationRoutes('', { sector: '  housing  ' }).length, 1);
  assert.deepEqual(findEscalationRoutes('', { sector: 'Not a sector' }), []);
  assert.deepEqual(findEscalationRoutes('zzzz-not-a-real-route'), []);

  const multiSector = findEscalationRoutes('rail university', {});
  assert.ok(multiSector.some((route) => route.name === 'Rail Ombudsman'));
  assert.ok(multiSector.some((route) => route.name.includes('University complaints')));
  assert.ok(multiSector.every((route) => ['Transport', 'Education'].includes(route.sector)));
});

test('loads saved plans defensively from malformed or corrupt localStorage data', () => {
  const corruptValues = ['not json at all', 'null', '42', '{"not":"an array"}', '[]'];
  for (const value of corruptValues) {
    const storage = memoryStorage({ 'open-access-uk:saved-action-plans': value });
    const plans = loadSavedActionPlans(storage);
    assert.ok(Array.isArray(plans));
    if (value === '[]') assert.deepEqual(plans, []);
  }

  const malformed = JSON.stringify([
    null,
    'string',
    {},
    { routeName: 'No evidence plan', firstStep: 'Step' },
    { routeName: 'Partial', firstStep: 'Step', evidenceToGather: ['', '  ', 3, ' letter '] },
    { routeName: 'Valid', firstStep: 'Do the thing', evidenceToGather: ['receipt'], savedAt: '2026-01-02T03:04:05.000Z' }
  ]);
  const storage = memoryStorage({ 'open-access-uk:saved-action-plans': malformed });
  const plans = loadSavedActionPlans(storage);

  assert.equal(plans.length, 2);
  assert.equal(plans[0].routeName, 'Partial');
  assert.deepEqual(plans[0].evidenceToGather, [' letter ']);
  assert.equal(plans[0].sector, 'General');
  assert.match(plans[0].id, /^plan-\d+$/);
  assert.match(plans[0].savedAt, /^\d{4}-\d{2}-\d{2}T/);
  assert.equal(plans[1].routeName, 'Valid');
  assert.equal(plans[1].savedAt, '2026-01-02T03:04:05.000Z');
});

test('saved-plan storage tolerates throwing storage and caps history at 12 plans', () => {
  const throwingRead = {
    getItem() {
      throw new Error('storage unavailable');
    },
    setItem() {},
    removeItem() {}
  };
  assert.deepEqual(loadSavedActionPlans(throwingRead), []);

  const throwingWrite = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error('quota exceeded');
    },
    removeItem() {
      throw new Error('storage unavailable');
    }
  };
  const plan = buildActionPlan('bank fraud refund');
  assert.deepEqual(saveActionPlan(plan, throwingWrite), []);
  assert.deepEqual(clearSavedActionPlans(throwingWrite), []);

  assert.deepEqual(loadSavedActionPlans(null), []);

  const storage = memoryStorage();
  for (let index = 0; index < 14; index += 1) {
    saveActionPlan({ ...plan, routeName: `Plan ${index}` }, storage);
  }
  const saved = loadSavedActionPlans(storage);
  assert.equal(saved.length, 12);
  assert.equal(saved[0].routeName, 'Plan 13');
  assert.equal(saved[11].routeName, 'Plan 2');
});

test('saveActionPlan ignores invalid plans and does not overwrite valid history', () => {
  const storage = memoryStorage();
  const plan = buildActionPlan('rail delay ticket');

  assert.equal(saveActionPlan(plan, storage).length, 1);
  assert.equal(saveActionPlan(null, storage).length, 1);
  assert.equal(saveActionPlan({ routeName: 'Missing evidence', firstStep: 'Step' }, storage).length, 1);
  assert.equal(saveActionPlan({ ...plan, evidenceToGather: [] }, storage).length, 1);

  const saved = loadSavedActionPlans(storage);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].routeName, 'Rail Ombudsman');
});
