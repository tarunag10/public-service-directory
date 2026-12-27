import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');

test('vercel.json ships a strict baseline CSP and security headers', () => {
  const config = JSON.parse(read('vercel.json'));
  const headers = config.headers[0].headers;
  const map = Object.fromEntries(headers.map((header) => [header.key.toLowerCase(), header.value]));

  assert.equal(map['x-content-type-options'], 'nosniff');
  assert.equal(map['x-frame-options'], 'DENY');
  assert.match(map['strict-transport-security'], /max-age=\d+/);
  assert.match(map['permissions-policy'], /camera=\(\)/);
  assert.ok(map['referrer-policy']);

  const csp = map['content-security-policy'];
  assert.ok(csp, 'Content-Security-Policy header missing');
  const directives = Object.fromEntries(
    csp.split(';').map((part) => part.trim().split(/\s+/)).filter((parts) => parts[0]).map(([name, ...values]) => [name, values])
  );
  assert.deepEqual(directives['default-src'], ["'self'"]);
  assert.deepEqual(directives['script-src'], ["'self'"]);
  assert.deepEqual(directives['style-src'], ["'self'"]);
  assert.deepEqual(directives['connect-src'], ["'none'"]);
  assert.deepEqual(directives['frame-ancestors'], ["'none'"]);
  assert.deepEqual(directives['base-uri'], ["'self'"]);
  assert.ok(!csp.includes('unsafe-inline'), 'CSP must not allow unsafe-inline');
  assert.ok(!csp.includes('unsafe-eval'), 'CSP must not allow unsafe-eval');
});

test('index.html metadata, canonical, Open Graph and JSON-LD are valid', () => {
  const html = read('index.html');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(canonical, 'https://public-service-directory.vercel.app/');
  assert.match(html, /<html lang="en-GB">/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  assert.match(html, new RegExp(`<meta property="og:url" content="${canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}">`));

  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  assert.ok(description && description.length > 60 && description.length < 220, 'meta description is missing or too long');

  const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(jsonLd, 'JSON-LD block is missing');
  const data = JSON.parse(jsonLd);
  assert.equal(data['@context'], 'https://schema.org');
  assert.equal(data['@type'], 'WebApplication');
  assert.equal(data.name, 'Public Service Directory');
  assert.equal(data.url, canonical);
  assert.equal(data.isAccessibleForFree, true);
  assert.equal(data.inLanguage, 'en-GB');
});

test('robots.txt and sitemap.xml point at the production origin', () => {
  const robots = read('robots.txt');
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/public-service-directory\.vercel\.app\/sitemap\.xml$/m);

  const sitemap = read('sitemap.xml');
  assert.match(sitemap, /<loc>https:\/\/public-service-directory\.vercel\.app\/<\/loc>/);
  assert.match(sitemap, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
});
