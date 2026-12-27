import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, formatSavedAt, safeHref } from '../src/html.js';

test('escapeHtml escapes markup and quotes from directory or saved-plan data', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(escapeHtml("O'Reilly & Sons"), 'O&#39;Reilly &amp; Sons');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
  assert.equal(escapeHtml(42), '42');
});

test('safeHref allows only http(s) URLs', () => {
  assert.equal(safeHref('https://www.gov.uk/complain'), 'https://www.gov.uk/complain');
  assert.equal(safeHref('http://example.org'), 'http://example.org');
  assert.equal(safeHref('javascript:alert(1)'), '#');
  assert.equal(safeHref('data:text/html,<b>x</b>'), '#');
  assert.equal(safeHref(''), '#');
  assert.equal(safeHref(null), '#');
});

test('formatSavedAt handles invalid dates without printing Invalid Date', () => {
  assert.equal(formatSavedAt('2026-01-02T03:04:05.000Z').length > 0, true);
  assert.notEqual(formatSavedAt('not a date'), 'Invalid Date');
  assert.equal(formatSavedAt('not a date'), 'Date not recorded');
  assert.equal(formatSavedAt(undefined), 'Date not recorded');
});
