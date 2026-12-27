import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(resolve(root, 'styles.css'), 'utf8');

test('mobile header grid is declared after the desktop flex rule so it wins at <=880px', () => {
  const desktopFlex = css.lastIndexOf('.site-header {\n  position: sticky');
  const mobileBlock = css.lastIndexOf('@media (max-width: 880px)');
  assert.ok(desktopFlex > -1 && mobileBlock > desktopFlex, 'mobile header block must come after the sticky header rule');

  const mobileCss = css.slice(mobileBlock);
  assert.match(mobileCss, /\.site-header \{[\s\S]*display: grid;/);
  assert.match(mobileCss, /grid-template-columns: minmax\(0, 1fr\) auto auto;/);
});

test('theme toggle stays a labelled 44px target on mobile (not an unlabelled dot)', () => {
  const mobileBlock = css.lastIndexOf('@media (max-width: 880px)');
  const mobileCss = css.slice(mobileBlock);
  assert.match(mobileCss, /#theme-toggle \{[\s\S]*color: var\(--ink\);/);
  assert.match(mobileCss, /#theme-toggle \{[\s\S]*min-height: 44px;/);
  assert.match(mobileCss, /#theme-toggle \{[\s\S]*grid-column: 3;/);
  assert.doesNotMatch(mobileCss, /#theme-toggle \{[\s\S]*color: transparent;/);
});

test('print view hides navigation and filters and shrinks page margins', () => {
  const printCss = css.slice(css.lastIndexOf('@media print'));
  assert.match(printCss, /@page \{\s*margin: 16mm;/);
  for (const selector of ['.site-header', '.site-footer', '.panel', '.result-count', '.chip-row']) {
    assert.ok(printCss.includes(selector), `print styles should hide ${selector}`);
  }
  assert.match(printCss, /#tool\.grid \{[\s\S]*display: block;/);
  assert.match(printCss, /field-sizing: content;/);
});

test('directory additions style chips, results and reduced motion', () => {
  assert.match(css, /\.chip\[aria-pressed='true'\]/);
  assert.match(css, /\.results-col \{/);
  assert.match(css, /\.results-heading \{\s*grid-column: 1 \/ -1;/);
  assert.match(css, /\.copy-fallback \{/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.sr-only \{/);
});
