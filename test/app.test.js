import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { buildActionPlan, sectors } from '../src/directory.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const appUrl = pathToFileURL(resolve(root, 'src/app.js')).href;
const SAVED_PLANS_KEY = 'open-access-uk:saved-action-plans';
const THEME_KEY = 'open-access-uk:theme';

let importSequence = 0;

async function loadApp(options = {}) {
  const dom = new JSDOM(html, { url: 'https://directory.test/', pretendToBeVisual: true });
  const { window } = dom;
  const copied = [];
  const printed = [];
  const blobs = [];
  const anchorClicks = [];
  const prefersDark = options.prefersDark ?? false;

  window.matchMedia = () => ({
    matches: prefersDark,
    addEventListener() {},
    removeEventListener() {}
  });
  Object.defineProperty(window.navigator, 'clipboard', {
    value: {
      writeText: async (value) => {
        copied.push(value);
      }
    },
    configurable: true
  });
  window.print = () => {
    printed.push(true);
  };

  const OriginalBlob = window.Blob;
  window.Blob = class CapturingBlob extends OriginalBlob {
    constructor(parts = [], blobOptions = {}) {
      super(parts, blobOptions);
      blobs.push(parts.map((part) => String(part)).join(''));
    }
  };
  window.URL.createObjectURL = () => 'blob:test-reminder';
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function recordClick() {
    anchorClicks.push({ download: this.download, href: this.href });
  };

  if (options.storedTheme) window.localStorage.setItem(THEME_KEY, options.storedTheme);
  if (options.savedPlans) window.localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(options.savedPlans));

  globalThis.window = window;
  globalThis.document = window.document;
  Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
  Object.defineProperty(globalThis, 'localStorage', { value: window.localStorage, configurable: true });
  globalThis.Blob = window.Blob;
  globalThis.URL = window.URL;

  await import(`${appUrl}?case=${++importSequence}`);

  return {
    dom,
    window,
    document: window.document,
    copied,
    printed,
    blobs,
    anchorClicks
  };
}

function search(app, query, sector) {
  const { document, window } = app;
  const input = document.querySelector('#query');
  const select = document.querySelector('#sector');
  if (query !== undefined) {
    input.value = query;
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  }
  if (sector !== undefined) {
    select.value = sector;
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
  }
}

test('app renders sectors, initial action plan, guidance, and empty saved state', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document } = app;

  const options = [...document.querySelectorAll('#sector option')].map((option) => option.value);
  assert.deepEqual(options, ['', ...sectors]);
  assert.match(document.querySelector('#results').textContent, /Action plan: /);
  assert.equal(document.querySelectorAll('#current-guidance article').length, 4);
  assert.match(document.querySelector('#saved-plans').textContent, /No saved plans yet/);
  assert.equal(document.documentElement.getAttribute('data-theme'), 'light');
});

test('searching renders a matching action plan and saving persists it locally', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document, window } = app;

  search(app, 'bank fraud refund');
  assert.match(document.querySelector('#results').textContent, /Action plan: Financial Ombudsman Service/);
  assert.ok(document.querySelector('#save-plan'));

  document.querySelector('#save-plan').click();
  const stored = JSON.parse(window.localStorage.getItem(SAVED_PLANS_KEY));
  assert.equal(stored.length, 1);
  assert.equal(stored[0].routeName, 'Financial Ombudsman Service');
  assert.equal(stored[0].sector, 'Financial services');
  assert.match(document.querySelector('#saved-plans').textContent, /Financial Ombudsman Service/);

  search(app, 'rail delay ticket');
  document.querySelector('#save-plan').click();
  const twoPlans = JSON.parse(window.localStorage.getItem(SAVED_PLANS_KEY));
  assert.deepEqual(twoPlans.map((plan) => plan.routeName), ['Rail Ombudsman', 'Financial Ombudsman Service']);

  document.querySelector('#clear-saved-plans').click();
  assert.equal(window.localStorage.getItem(SAVED_PLANS_KEY), null);
  assert.match(document.querySelector('#saved-plans').textContent, /No saved plans yet/);
});

test('sector filter, no-match state, and reset update the rendered results', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document, window } = app;
  const input = document.querySelector('#query');
  const select = document.querySelector('#sector');

  search(app, '', 'Housing');
  assert.match(document.querySelector('#results').textContent, /Action plan: Housing Ombudsman/);
  assert.ok(document.querySelector('#save-plan'));

  search(app, 'zzzz-not-found');
  assert.match(document.querySelector('#results').textContent, /No direct match yet/);
  assert.equal(document.querySelector('#save-plan'), null);

  document.querySelector('#reset').click();
  assert.equal(input.value, '');
  assert.equal(select.value, '');
  assert.equal(document.activeElement, input);
  assert.match(document.querySelector('#results').textContent, /Action plan: /);
});

test('copy buttons use the clipboard and print invokes window.print', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document, copied, printed } = app;

  document.querySelector('#copy-checklist').click();
  document.querySelector('#copy-readiness-report').click();
  document.querySelector('#copy-contact-log').click();
  document.querySelector('#copy-handoff-pack').click();
  await new Promise((resolveTick) => setTimeout(resolveTick, 0));

  assert.equal(copied.length, 4);
  assert.match(copied[0], /^Escalation checklist: /);
  assert.match(copied[1], /^# .* readiness report/);
  assert.match(copied[2], /^# .* contact log/);
  assert.match(copied[3], /^# .* handoff pack/);

  document.querySelector('#print-checklist').click();
  assert.equal(printed.length, 1);
});

test('deadline button builds and downloads an ICS reminder', async (t) => {
  const app = await loadApp();
  t.after(() => app.dom.window.close());
  const { document, blobs, anchorClicks } = app;

  document.querySelector('#add-escalation-deadline').click();

  assert.equal(blobs.length, 1);
  assert.match(blobs[0], /BEGIN:VCALENDAR/);
  assert.match(blobs[0], /SUMMARY:Escalation follow-up:/);
  assert.match(blobs[0], /DTSTART;VALUE=DATE:\d{8}/);
  assert.equal(anchorClicks.length, 1);
  assert.equal(anchorClicks[0].download, 'escalation-reminder.ics');
  assert.equal(anchorClicks[0].href, 'blob:test-reminder');
});

test('theme toggle applies, persists, and restores stored or system preferences', async (t) => {
  const first = await loadApp();
  t.after(() => first.dom.window.close());
  const toggle = first.document.querySelector('#theme-toggle');

  assert.equal(first.document.documentElement.getAttribute('data-theme'), 'light');
  assert.equal(toggle.getAttribute('aria-pressed'), 'false');
  toggle.click();
  assert.equal(first.document.documentElement.getAttribute('data-theme'), 'dark');
  assert.equal(toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(toggle.textContent, 'Light theme');
  assert.equal(first.window.localStorage.getItem(THEME_KEY), 'dark');
  toggle.click();
  assert.equal(first.document.documentElement.getAttribute('data-theme'), 'light');
  assert.equal(first.window.localStorage.getItem(THEME_KEY), 'light');

  const stored = await loadApp({ storedTheme: 'dark' });
  t.after(() => stored.dom.window.close());
  assert.equal(stored.document.documentElement.getAttribute('data-theme'), 'dark');

  const preferred = await loadApp({ prefersDark: true });
  t.after(() => preferred.dom.window.close());
  assert.equal(preferred.document.documentElement.getAttribute('data-theme'), 'dark');
  preferred.document.querySelector('#theme-toggle').click();
  assert.equal(preferred.document.documentElement.getAttribute('data-theme'), 'light');
  assert.equal(preferred.window.localStorage.getItem(THEME_KEY), 'light');
});

test('saved plans render on load and nav toggle updates expanded state', async (t) => {
  const plan = { ...buildActionPlan('rail delay ticket'), savedAt: '2026-01-02T03:04:05.000Z' };
  const app = await loadApp({ savedPlans: [plan] });
  t.after(() => app.dom.window.close());
  const { document } = app;

  assert.match(document.querySelector('#saved-plans').textContent, /Rail Ombudsman/);
  assert.ok(document.querySelector('#clear-saved-plans'));

  const navToggle = document.querySelector('.nav-toggle');
  const primaryNav = document.querySelector('#primary-nav');
  navToggle.click();
  assert.equal(navToggle.getAttribute('aria-expanded'), 'true');
  assert.ok(primaryNav.classList.contains('is-open'));
  navToggle.click();
  assert.equal(navToggle.getAttribute('aria-expanded'), 'false');
  assert.equal(primaryNav.classList.contains('is-open'), false);
});
