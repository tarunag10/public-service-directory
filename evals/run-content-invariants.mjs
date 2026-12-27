// Deterministic eval runner for the public service directory.
// Reads evals/cases/content-invariants.json and asserts the directory still
// satisfies its content, provenance, search and formatting invariants.
// No network, no LLM calls, no dependencies.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildActionPlan,
  buildEscalationChecklist,
  buildEscalationHandoffPack,
  buildEscalationReadinessReport,
  currentGuidance,
  findEscalationRoutes,
  routes,
  sectors,
} from '../src/directory.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const caseFile = path.join(here, 'cases', 'content-invariants.json');
const spec = JSON.parse(fs.readFileSync(caseFile, 'utf8'));

const results = [];
function check(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
  } catch (error) {
    results.push({ name, ok: false, error: error.message });
  }
}

const byName = new Map(routes.map((route) => [route.name, route]));

check('directory exposes every evaluated route', () => {
  assert.ok(routes.length >= spec.minimumRoutes, `expected at least ${spec.minimumRoutes} routes, found ${routes.length}`);
  for (const name of Object.keys(spec.routes)) {
    assert.ok(byName.has(name), `missing route: ${name}`);
  }
});

for (const [name, expected] of Object.entries(spec.routes)) {
  check(`${name}: sector, official URL and evidence`, () => {
    const route = byName.get(name);
    assert.ok(route, `missing route: ${name}`);
    assert.equal(route.sector, expected.sector, `${name} sector changed`);
    assert.equal(route.officialUrl, expected.url, `${name} official URL changed`);
    assert.match(route.officialUrl, /^https:\/\//, `${name} URL must be https`);
    assert.ok(route.keywords.length >= 1, `${name} has no keywords`);
    assert.ok(route.evidence.length >= 3, `${name} has fewer than 3 evidence items`);
    assert.ok(route.firstStep.length > 20, `${name} firstStep is too short`);
    assert.ok(route.nextStep.length > 10, `${name} nextStep is too short`);
  });
}

check('route names, URLs and sectors are unique and clean', () => {
  assert.equal(new Set(routes.map((route) => route.name)).size, routes.length, 'duplicate route name');
  assert.equal(new Set(routes.map((route) => route.officialUrl)).size, routes.length, 'duplicate route URL');
  assert.equal(new Set(routes.map((route) => route.id ?? route.name)).size, routes.length, 'duplicate route id');
  for (const route of routes) {
    const text = [route.name, route.sector, route.firstStep, route.nextStep, route.currentNote || ''].join(' ');
    assert.doesNotMatch(text, /TODO|FIXME|lorem ipsum|example\.com/i, `${route.name} contains placeholder text`);
  }
  assert.equal(sectors.length, new Set(routes.map((route) => route.sector)).size, 'sector list is not unique');
});

check('current guidance keeps official https sources', () => {
  assert.ok(currentGuidance.length >= spec.guidance.minCount, 'fewer than expected guidance sources');
  const urls = currentGuidance.map((item) => item.url);
  assert.equal(new Set(urls).size, urls.length, 'duplicate guidance URL');
  for (const item of currentGuidance) {
    if (spec.guidance.requireHttps) assert.match(item.url, /^https:\/\//, `${item.source} is not https`);
    assert.ok(item.title.length > 10 && item.detail.length > 20, `${item.source} copy is too short`);
  }
});

for (const { query, expect } of spec.queries) {
  check(`query "${query}" resolves to ${expect}`, () => {
    const plan = buildActionPlan(query);
    assert.equal(plan.routeName, expect);
    assert.ok(plan.evidenceToGather.includes(plan.evidenceToGather[0]));
  });
}

for (const { query, sector, expect } of spec.search) {
  check(`search "${query}" finds ${expect}`, () => {
    const hits = findEscalationRoutes(query, sector ? { sector } : {});
    assert.ok(hits.some((route) => route.name === expect), `search "${query}" did not include ${expect}`);
  });
}

check('search is case-insensitive and tolerates punctuation', () => {
  assert.equal(buildActionPlan('BANK FRAUD REFUND').routeName, 'Financial Ombudsman Service');
  assert.equal(buildActionPlan('information commissioner’s office').routeName, "Information Commissioner's Office");
  assert.equal(findEscalationRoutes('zzzz').length, 0);
});

check('sector filter is exact and trims whitespace', () => {
  assert.deepEqual(findEscalationRoutes('', { sector: '  housing  ' }).map((route) => route.name), ['Housing Ombudsman']);
  assert.equal(findEscalationRoutes('', { sector: 'Not a sector' }).length, 0);
});

check('fallback plan uses a live official URL', () => {
  const plan = buildActionPlan(spec.fallback.query);
  assert.equal(plan.routeName, 'General escalation preparation');
  assert.equal(plan.officialUrl, spec.fallback.expectedUrl);
  assert.match(plan.officialUrl, /^https:\/\//);
});

check('readiness report and handoff pack carry the disclaimer', () => {
  const plan = buildActionPlan('bank fraud refund');
  const report = buildEscalationReadinessReport(plan);
  assert.ok(report.markdown.toLowerCase().includes(spec.disclaimer), 'readiness report is missing the disclaimer');
  const pack = buildEscalationHandoffPack(plan);
  assert.ok(pack.markdown.toLowerCase().includes(spec.disclaimer), 'handoff pack is missing the disclaimer');
  assert.match(pack.markdown, /Nothing was sent to a server/);
  assert.match(pack.markdown, /## Current source notes/);
  for (const item of currentGuidance) {
    assert.ok(pack.markdown.includes(item.url), `handoff pack missing guidance URL ${item.url}`);
  }
});

check('checklist keeps blank-line sections and checkbox markers', () => {
  const checklist = buildEscalationChecklist(buildActionPlan('bank fraud refund'));
  assert.match(checklist, /Evidence to gather:\n\[ \] final response letter/);
  assert.match(checklist, /\n\nFirst step: /);
  assert.match(checklist, /\n\nEscalation path: /);
  assert.match(checklist, /Official route: https:\/\/www\.financial-ombudsman\.org\.uk\//);
});

const failed = results.filter((result) => !result.ok);
if (failed.length) {
  for (const result of failed) console.error(`FAIL ${result.name}: ${result.error}`);
  console.error(`${failed.length} of ${results.length} directory eval checks failed`);
  process.exit(1);
}
console.log(`All ${results.length} directory eval checks passed`);
