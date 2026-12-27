import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const checkScript = resolve(root, 'scripts/check-static.mjs');
const baseHtml = readFileSync(resolve(root, 'index.html'), 'utf8');

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'psd-check-static-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(resolve(root, 'scripts'), join(dir, 'scripts'), { recursive: true });
  cpSync(resolve(root, 'src'), join(dir, 'src'), { recursive: true });
  cpSync(resolve(root, 'styles.css'), join(dir, 'styles.css'));
  writeFileSync(join(dir, 'index.html'), baseHtml);
  return dir;
}

function run(dir) {
  return spawnSync(process.execPath, ['scripts/check-static.mjs'], { cwd: dir, encoding: 'utf8' });
}

function runWithHtml(t, mutate) {
  const dir = setup(t);
  writeFileSync(join(dir, 'index.html'), mutate(baseHtml));
  return run(dir);
}

test('check-static passes the repository page', (t) => {
  const dir = setup(t);
  const result = run(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Static accessibility smoke check passed/);
});

test('check-static catches duplicate ids', (t) => {
  const result = runWithHtml(t, (html) => html.replace('<main>', '<main><p id="query"></p>'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Duplicate id="query"/);
});

test('check-static catches aria-label on a role-less div', (t) => {
  const result = runWithHtml(t, (html) => html.replace('<div class="product-panel" role="img" ', '<div class="product-panel" '));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /aria-label on a plain <div> needs a role/);
});

test('check-static catches inline handlers, inline style and broken anchors', (t) => {
  const result = runWithHtml(t, (html) => html
    .replace('<main>', '<main><button onclick="go()">Go</button><p style="color:red">x</p>')
    .replace('href="#contribute"', 'href="#missing-section"'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /inline event handler/);
  assert.match(result.stderr, /inline CSS/);
  assert.match(result.stderr, /href="#missing-section" has no matching id/);
});

test('check-static requires the skip target to be focusable and the disclaimer present', (t) => {
  const result = runWithHtml(t, (html) => html
    .replace('id="tool" class="grid" tabindex="-1"', 'id="tool" class="grid"')
    .replaceAll('not legal advice', 'information only'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Skip link target #tool needs tabindex="-1"/);
  assert.match(result.stderr, /not legal advice/);
});

test('check-static catches invalid JSON-LD and unlabelled controls', (t) => {
  const result = runWithHtml(t, (html) => html
    .replace('"inLanguage": "en-GB",', '"inLanguage": "en-GB"')
    .replace('<label for="sector">Sector</label>', ''));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Invalid JSON-LD/);
  assert.match(result.stderr, /Form control #sector has no <label> association/);
});

test('check-static catches missing app selectors, broken imports and leftover bundle markers', (t) => {
  const dir = setup(t);
  const appPath = join(dir, 'src/app.js');
  const app = readFileSync(appPath, 'utf8');

  writeFileSync(appPath, `${app}\nconst missing = document.querySelector('#nowhere');\nimport x from './missing.js';\n// __m1__ marker\n`);
  const result = run(dir);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /looks up #nowhere/);
  assert.match(result.stderr, /imports missing module: \.\/missing\.js/);
  assert.match(result.stderr, /bundle markers/);
});

test('check-static catches missing local assets and external links without noopener', (t) => {
  const dir = setup(t);
  writeFileSync(join(dir, 'index.html'), baseHtml.replace(
    '<a class="button secondary" href="https://github.com/tarunag10/public-service-directory" rel="noopener noreferrer">',
    '<a class="button secondary" href="https://github.com/tarunag10/public-service-directory">'
  ));
  rmSync(join(dir, 'styles.css'));
  const result = run(dir);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /missing rel="noopener"/);
  assert.match(result.stderr, /references missing asset: styles\.css/);
});
