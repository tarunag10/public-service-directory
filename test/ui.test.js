import test from 'node:test';
import assert from 'node:assert/strict';
import { findEscalationRoutes, routes, sectors } from '../src/directory.js';
import { flush, loadApp, search } from './dom-stub.js';

test('result count is announced in a live region and tracks the filtered results', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document } = app;
  const count = document.querySelector('#result-count');

  assert.equal(count.getAttribute('role'), 'status');
  assert.equal(count.getAttribute('aria-live'), 'polite');
  const initialHits = findEscalationRoutes(document.querySelector('#query').value).length;
  assert.equal(count.textContent, `Showing ${initialHits} of ${routes.length} routes.`);

  const hits = findEscalationRoutes('bank fraud refund').length;
  search(app, 'bank fraud refund');
  assert.equal(count.textContent, `Showing ${hits} of ${routes.length} routes.`);

  search(app, 'zzzz');
  assert.match(count.textContent, /^No routes matched\. Showing 0 of \d+ routes\.$/);

  search(app, '');
  assert.match(count.textContent, new RegExp(`Showing all ${routes.length} routes\\.`));
});

test('matching route cards use h3 headings under the results heading', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document } = app;

  search(app, 'bank fraud refund');
  const heading = document.querySelector('#results .results-heading');
  assert.equal(heading?.tagName, 'H2');
  const hits = findEscalationRoutes('bank fraud refund').length;
  assert.equal(document.querySelectorAll('#results article.card:not(.action-plan) h3').length, hits);
});

test('sector browse chips mirror the filter and toggle with aria-pressed', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document, window } = app;
  const chips = document.querySelectorAll('#sector-chips [data-sector]');

  assert.equal(chips.length, sectors.length);
  assert.equal(document.querySelector('#sector-chips').getAttribute('role'), 'group');

  const housing = [...chips].find((chip) => chip.dataset.sector === 'Housing');
  housing.dispatchEvent(new window.Event('click', { bubbles: true }));
  assert.equal(document.querySelector('#sector').value, 'Housing');
  assert.equal(housing.getAttribute('aria-pressed'), 'true');
  assert.match(document.querySelector('#results').textContent, /Action plan: Housing Ombudsman/);
  assert.match(window.location.search, /sector=Housing/);

  housing.dispatchEvent(new window.Event('click', { bubbles: true }));
  assert.equal(document.querySelector('#sector').value, '');
  assert.equal(housing.getAttribute('aria-pressed'), 'false');
});

test('search state is restored from the URL and written back as filters change', async (t) => {
  const app = await loadApp({ url: 'https://directory.test/?q=bank+fraud&sector=Financial+services' });
  t.after(() => app.dom.window.close());
  const { document, window } = app;

  assert.equal(document.querySelector('#query').value, 'bank fraud');
  assert.equal(document.querySelector('#sector').value, 'Financial services');
  assert.match(document.querySelector('#results').textContent, /Action plan: Financial Ombudsman Service/);

  search(app, 'rail delay');
  assert.match(window.location.search, /q=rail\+delay/);
  assert.match(window.location.search, /sector=Financial\+services/);

  document.querySelector('#reset').click();
  assert.equal(window.location.search, '');
});

test('an unknown sector in the URL is ignored', async (t) => {
  const app = await loadApp({ url: 'https://directory.test/?sector=Nowhere' });
  t.after(() => app.dom.window.close());
  const { document } = app;

  assert.equal(document.querySelector('#sector').value, '');
  assert.match(document.querySelector('#results').textContent, /Action plan: /);
});

test('saved plans render escaped markup and safe dates', async (t) => {
  const plan = {
    routeName: '<img src=x onerror="alert(1)">',
    sector: 'General',
    firstStep: 'Step',
    evidenceToGather: ['receipt'],
    savedAt: 'not a date'
  };
  const app = await loadApp({ savedPlans: [plan] });
  t.after(() => app.dom.window.close());
  const { document } = app;
  const saved = document.querySelector('#saved-plans');

  assert.equal(saved.querySelectorAll('img').length, 0);
  assert.match(saved.innerHTML, /&lt;img src=x onerror="alert\(1\)"&gt;/);
  assert.ok(saved.textContent.includes('<img src=x onerror="alert(1)">'));
  assert.match(saved.textContent, /Date not recorded/);
  assert.doesNotMatch(saved.textContent, /Invalid Date/);
});

test('copy actions report success and failure honestly without unhandled rejections', async (t) => {
  const missing = await loadApp({ clipboard: 'missing', execCommand: true });
  t.after(() => missing.dom.window.close());
  missing.document.querySelector('#copy-checklist').click();
  await flush();
  assert.deepEqual(missing.execCommands, ['copy']);
  assert.match(missing.document.querySelector('#copy-status').textContent, /Copied checklist to the clipboard/);
  assert.equal(missing.document.querySelectorAll('.copy-fallback').length, 0);

  const rejected = await loadApp({ clipboard: 'reject', execCommand: false });
  t.after(() => rejected.dom.window.close());
  rejected.document.querySelector('#copy-readiness-report').click();
  await flush();
  assert.equal(rejected.execCommands.length, 1);
  assert.match(rejected.document.querySelector('#copy-status').textContent, /Could not copy the readiness report/);

  const recovered = await loadApp({ clipboard: 'reject', execCommand: true });
  t.after(() => recovered.dom.window.close());
  recovered.document.querySelector('#copy-contact-log').click();
  await flush();
  assert.match(recovered.document.querySelector('#copy-status').textContent, /Copied contact log to the clipboard/);
});

test('status region is a live region and save failures are reported', async (t) => {
  const app = await loadApp({ storageBlocked: true });
  t.after(() => app.dom.window.close());
  const { document } = app;
  const status = document.querySelector('#copy-status');
  assert.equal(status.getAttribute('role'), 'status');

  document.querySelector('#save-plan').click();
  assert.match(status.textContent, /Could not save the plan: browser storage is unavailable/);
  assert.match(document.querySelector('#saved-plans').textContent, /No saved plans yet/);
});

test('deadline download attaches the anchor and revokes the object URL asynchronously', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document, anchorClicks, revoked } = app;

  document.querySelector('#add-escalation-deadline').click();
  assert.equal(anchorClicks.length, 1);
  assert.equal(anchorClicks[0].attached, true);
  assert.equal(anchorClicks[0].download, 'escalation-reminder.ics');
  assert.equal(revoked.length, 0, 'object URL must not be revoked before the click is processed');

  await flush();
  assert.deepEqual(revoked, ['blob:test-reminder']);
  assert.equal(document.querySelectorAll('a[download="escalation-reminder.ics"]').length, 0);
});

test('action plan textareas, hints and skip target are labelled and focusable', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document } = app;

  const input = document.querySelector('#query');
  assert.equal(input.getAttribute('type'), 'search');
  assert.equal(input.getAttribute('aria-describedby'), 'query-hint');
  assert.ok(document.querySelector('#query-hint'));

  assert.equal(document.querySelector('#checklist').getAttribute('aria-label'), 'Escalation checklist text');
  assert.equal(document.querySelector('#readiness-report').getAttribute('aria-label'), 'Readiness report markdown');
  assert.match(document.querySelector('#readiness-report').value, /not legal advice/i);

  const tool = document.querySelector('#tool');
  assert.equal(tool.getAttribute('tabindex'), '-1');
  assert.equal(tool.getAttribute('aria-labelledby'), 'tool-heading');
  assert.ok(document.querySelector('#tool-heading'));

  assert.equal(document.querySelector('#guidance').textContent.includes('not legal advice'), true);
  assert.ok(document.querySelector('#contribute'));
});
