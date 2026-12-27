import test from 'node:test';
import assert from 'node:assert/strict';
import { THEME_STORAGE_KEY, nextTheme, resolveInitialTheme } from '../src/theme.js';

test('theme helpers are self-contained and resolve stored or system preference', () => {
  assert.equal(THEME_STORAGE_KEY, 'open-access-uk:theme');
  assert.equal(resolveInitialTheme({ stored: 'dark', prefersDark: false }), 'dark');
  assert.equal(resolveInitialTheme({ stored: 'light', prefersDark: true }), 'light');
  assert.equal(resolveInitialTheme({ stored: 'junk', prefersDark: true }), 'dark');
  assert.equal(resolveInitialTheme({ stored: null, prefersDark: false }), 'light');
  assert.equal(resolveInitialTheme(), 'light');
});

test('nextTheme toggles between light and dark', () => {
  assert.equal(nextTheme('light'), 'dark');
  assert.equal(nextTheme('dark'), 'light');
});
