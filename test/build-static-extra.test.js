import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const buildScript = resolve(root, 'scripts/build-static.mjs');

test('build-static stays in verify mode when a sibling shared/ exists but the app does not import it', (t) => {
  const base = mkdtempSync(join(tmpdir(), 'psd-build-extra-'));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const appRoot = join(base, 'app');
  mkdirSync(join(appRoot, 'scripts'), { recursive: true });
  cpSync(buildScript, join(appRoot, 'scripts/build-static.mjs'));
  cpSync(resolve(root, 'src'), join(appRoot, 'src'), { recursive: true });
  cpSync(resolve(root, 'styles.css'), join(appRoot, 'styles.css'));
  mkdirSync(join(base, 'shared'), { recursive: true });
  writeFileSync(join(base, 'shared/theme.mjs'), 'export const nothing = 1;\n');

  const before = readFileSync(join(appRoot, 'src/app.js'), 'utf8');
  const result = spawnSync(process.execPath, ['scripts/build-static.mjs'], { cwd: appRoot, encoding: 'utf8' });

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /no shared\/ imports - running in verify-only mode/);
  assert.match(result.stdout, /OK: src\/app\.js has no un-inlined shared imports/);
  assert.equal(readFileSync(join(appRoot, 'src/app.js'), 'utf8'), before, 'src/app.js must not be rewritten in verify mode');
});
