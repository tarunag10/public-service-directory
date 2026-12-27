import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildActionPlan,
  clearSavedActionPlans,
  loadSavedActionPlans,
  saveActionPlan,
} from '../src/directory.js';

function memoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  };
}

const KEY = 'open-access-uk:saved-action-plans';

test('blocked window.localStorage does not crash saved-plan helpers', () => {
  const originalWindow = globalThis.window;
  globalThis.window = {
    get localStorage() {
      throw new Error('SecurityError');
    }
  };
  try {
    assert.deepEqual(loadSavedActionPlans(), []);
    assert.deepEqual(saveActionPlan(buildActionPlan('bank fraud refund')), []);
    assert.deepEqual(clearSavedActionPlans(), []);
  } finally {
    globalThis.window = originalWindow;
  }
});

test('saving the same plan twice keeps one entry (no duplicates)', () => {
  const storage = memoryStorage();
  const plan = buildActionPlan('bank fraud refund');
  saveActionPlan(plan, storage);
  saveActionPlan(plan, storage);
  const saved = loadSavedActionPlans(storage);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].routeName, 'Financial Ombudsman Service');
});

test('saved plans keep only http(s) official URLs', () => {
  const storage = memoryStorage({
    [KEY]: JSON.stringify([
      { routeName: 'Good', firstStep: 'Step', evidenceToGather: ['receipt'], officialUrl: 'https://www.gov.uk/' },
      { routeName: 'Bad scheme', firstStep: 'Step', evidenceToGather: ['receipt'], officialUrl: 'javascript:alert(1)' },
      { routeName: 'No scheme', firstStep: 'Step', evidenceToGather: ['receipt'], officialUrl: 'www.gov.uk' },
    ])
  });
  const plans = loadSavedActionPlans(storage);
  assert.deepEqual(plans.map((plan) => plan.officialUrl), ['https://www.gov.uk/', '', '']);
});
