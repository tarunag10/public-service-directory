import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const buildScript = resolve(root, 'scripts/build-static.mjs');
const checkScript = resolve(root, 'scripts/check-static.mjs');

function makeTempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'psd-script-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function runScript(script, cwd) {
  return spawnSync(process.execPath, [script], { cwd, encoding: 'utf8' });
}

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

test('check-static passes for the repository index.html', () => {
  const result = runScript(checkScript, root);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Static accessibility smoke check passed/);
});

test('check-static fails when the main landmark or ARIA markers are missing', (t) => {
  const dir = makeTempDir(t);
  const script = join(dir, 'scripts/check-static.mjs');
  write(script, readFileSync(checkScript, 'utf8'));

  write(join(dir, 'index.html'), '<html><body><h1>No main</h1></body></html>');
  const missingMain = runScript(script, dir);
  assert.equal(missingMain.status, 1);
  assert.match(missingMain.stderr, /Missing <main landmark/);

  write(join(dir, 'index.html'), '<main><h1>No labels</h1></main>');
  const missingLabel = runScript(script, dir);
  assert.equal(missingLabel.status, 1);
  assert.match(missingLabel.stderr, /Missing accessible labelling marker/);

  write(join(dir, 'index.html'), '<main><label for="q">Query</label></main>');
  const missingAria = runScript(script, dir);
  assert.equal(missingAria.status, 1);
  assert.match(missingAria.stderr, /Missing ARIA marker/);
});

test('build-static verify mode accepts the committed bundle and flags shared references', (t) => {
  const dir = makeTempDir(t);
  const script = join(dir, 'scripts/build-static.mjs');
  write(script, readFileSync(buildScript, 'utf8'));
  copyFileSync(resolve(root, 'styles.css'), join(dir, 'styles.css'));
  mkdirSync(join(dir, 'src'), { recursive: true });
  copyFileSync(resolve(root, 'src/app.js'), join(dir, 'src/app.js'));

  const verify = runScript(script, dir);
  assert.equal(verify.status, 0, verify.stderr);
  assert.match(verify.stdout, /verify-only mode/);
  assert.match(verify.stdout, /OK: src\/app.js has no un-inlined shared imports/);

  write(
    join(dir, 'src/app.js'),
    `${readFileSync(join(dir, 'src/app.js'), 'utf8')}\nimport x from '../../shared/theme/index.mjs';\n`
  );
  const brokenJs = runScript(script, dir);
  assert.equal(brokenJs.status, 1);
  assert.match(brokenJs.stderr, /un-inlined \.\.\/\.\.\/shared/);

  write(
    join(dir, 'src/app.js'),
    readFileSync(resolve(root, 'src/app.js'), 'utf8')
  );
  write(join(dir, 'styles.css'), '@import url("../shared/css/base.css");\n');
  const brokenCss = runScript(script, dir);
  assert.equal(brokenCss.status, 1);
  assert.match(brokenCss.stderr, /un-inlined @import/);
});

test('build-static bundle mode inlines shared JS and CSS into the entry files', (t) => {
  const base = makeTempDir(t);
  const appRoot = join(base, 'app');
  const script = join(appRoot, 'scripts/build-static.mjs');
  write(script, readFileSync(buildScript, 'utf8'));

  write(
    join(base, 'shared/theme/index.mjs'),
    'export const THEME_STORAGE_KEY = "test:theme";\nexport function resolveInitialTheme() { return "light"; }\n'
  );
  write(
    join(base, 'shared/css/base.css'),
    'body { color: #111; }\n'
  );
  write(
    join(base, 'shared/deadlines/index.mjs'),
    'export function addWorkingDays(value) { return value; }\n'
  );
  write(
    join(appRoot, 'styles.css'),
    '@import url("../shared/css/base.css");\nmain { color: #222; }\n'
  );
  write(
    join(appRoot, 'src/app.js'),
    [
      "import { THEME_STORAGE_KEY, resolveInitialTheme } from '../../shared/theme/index.mjs';",
      "import { addWorkingDays } from '../../shared/deadlines/index.mjs';",
      'export function boot() { return [THEME_STORAGE_KEY, resolveInitialTheme(), addWorkingDays("2026-01-01")]; }',
      ''
    ].join('\n')
  );

  const result = runScript(script, appRoot);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Building CSS bundle/);
  assert.match(result.stdout, /Bundled 3 JS files/);

  const bundledJs = readFileSync(join(appRoot, 'src/app.js'), 'utf8');
  assert.doesNotMatch(bundledJs, /^import\s/m);
  assert.match(bundledJs, /resolveInitialTheme/);
  assert.match(bundledJs, /addWorkingDays/);
  assert.match(bundledJs, /const \{ THEME_STORAGE_KEY: THEME_STORAGE_KEY, resolveInitialTheme: resolveInitialTheme \}/);
  assert.match(bundledJs, /export function boot\(\)/);

  const bundledCss = readFileSync(join(appRoot, 'styles.css'), 'utf8');
  assert.doesNotMatch(bundledCss, /@import/);
  assert.match(bundledCss, /body \{ color: #111; \}/);
  assert.match(bundledCss, /main \{ color: #222; \}/);
});
