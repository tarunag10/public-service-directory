import fs from 'node:fs';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const html = fs.readFileSync('index.html', 'utf8');
const failures = [];

if (!html.includes('<main')) failures.push('Missing <main landmark');
if (!html.includes('<label') && !html.includes('aria-label') && !html.includes('aria-labelledby')) {
  failures.push('Missing accessible labelling marker');
}
if (!html.includes('aria-')) failures.push('Missing ARIA marker for dynamic UI');

// One h1 per page.
const h1s = [...html.matchAll(/<h1\b/gi)].length;
if (h1s === 0) failures.push('Missing <h1> page heading');
if (h1s > 1) failures.push(`Expected one <h1>, found ${h1s}`);

// Every element id the app looks up must exist, and no id should repeat.
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const idCounts = new Map();
for (const id of ids) idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
for (const [id, count] of idCounts) {
  if (count > 1) failures.push(`Duplicate id="${id}" in index.html`);
}
const idSet = new Set(ids);

// Every form control must have a programmatic label (a <label for> or a wrapping label).
const controls = [...html.matchAll(/<(?:input|select|textarea)\b[^>]*\bid="([^"]+)"[^>]*>/g)].map((m) => m[1]);
for (const controlId of controls) {
  const hasFor = new RegExp(`<label[^>]*\\bfor="${controlId}"`, 'i').test(html);
  const wrapping = new RegExp(
    `<label\\b[^>]*>(?:(?!</label>)[\\s\\S])*?<(?:input|select|textarea)\\b[^>]*\\bid="${controlId}"`,
    'i'
  ).test(html);
  if (!hasFor && !wrapping) {
    failures.push(`Form control #${controlId} has no <label> association`);
  }
}

// Ids used by aria-describedby / aria-labelledby / aria-controls must exist.
for (const attr of [...html.matchAll(/\baria-(?:describedby|labelledby|controls)="([^"]+)"/g)]) {
  for (const id of attr[1].split(/\s+/).filter(Boolean)) {
    if (!idSet.has(id)) failures.push(`aria reference to missing id: ${id}`);
  }
}

// In-page anchors must resolve to an element that exists.
for (const anchor of [...html.matchAll(/href="#([^"]+)"/g)]) {
  if (anchor[1] && !idSet.has(anchor[1])) failures.push(`Anchor href="#${anchor[1]}" has no matching id`);
}

// The skip link target must be programmatically focusable.
const skip = html.match(/<a[^>]*class="skip-link"[^>]*href="#([^"]+)"/);
if (skip) {
  const targetId = skip[1];
  const target = html.match(new RegExp(`<[^>]*\\bid="${targetId}"[^>]*>`));
  if (!target || !/\btabindex="-1"/.test(target[0])) {
    failures.push(`Skip link target #${targetId} needs tabindex="-1" so focus moves`);
  }
} else {
  failures.push('Missing skip link');
}

// A name on a plain <div> is ignored by assistive tech unless it carries a role.
for (const tag of [...html.matchAll(/<div\b[^>]*\baria-label="[^"]+"[^>]*>/g)]) {
  if (!/\brole=/.test(tag[0])) {
    failures.push(`aria-label on a plain <div> needs a role: ${tag[0].slice(0, 80)}`);
  }
}
for (const tag of [...html.matchAll(/<div\b[^>]*\baria-labelledby="[^"]+"[^>]*>/g)]) {
  if (!/\brole=/.test(tag[0])) {
    failures.push(`aria-labelledby on a plain <div> needs a role: ${tag[0].slice(0, 80)}`);
  }
}

// CSP-safe markup: no inline event handlers, inline style attributes, or executable inline scripts.
if (/\son[a-z]+\s*=\s*["']/i.test(html)) {
  failures.push('index.html uses an inline event handler, which the Content-Security-Policy blocks');
}
if (/<style\b/i.test(html) || /\sstyle\s*=\s*["']/i.test(html)) {
  failures.push('index.html uses inline CSS, which the Content-Security-Policy blocks');
}
if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, ''))) {
  failures.push('index.html has an inline executable <script>, which the Content-Security-Policy blocks');
}

// External links should open without leaking the opener.
for (const link of [...html.matchAll(/<a\b[^>]*\bhref="https?:\/\/[^"]+"[^>]*>/g)]) {
  if (!/\brel="[^"]*noopener/.test(link[0])) {
    failures.push(`External link is missing rel="noopener": ${link[0].slice(0, 80)}`);
  }
}

// JSON-LD must be valid JSON.
for (const block of [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]) {
  try {
    const data = JSON.parse(block[1]);
    if (!data['@type']) failures.push('JSON-LD block is missing @type');
  } catch (error) {
    failures.push(`Invalid JSON-LD: ${error.message}`);
  }
}

const scriptPath = resolve('src/app.js');
if (existsSync(scriptPath)) {
  const js = fs.readFileSync(scriptPath, 'utf8');

  // Dynamic ids rendered by app.js templates count as ids that exist.
  const renderedIds = new Set([...js.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const selectors = new Set([...js.matchAll(/querySelector\('#([^']+)'\)/g)].map((m) => m[1]));
  for (const selector of selectors) {
    if (!idSet.has(selector) && !renderedIds.has(selector)) {
      failures.push(`src/app.js looks up #${selector} but index.html has no such id`);
    }
  }

  // Relative imports must resolve on disk or the page breaks at runtime.
  const importRegex = /\bimport\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  let match;
  while ((match = importRegex.exec(js)) !== null) {
    const specifier = match[1];
    if (specifier.startsWith('node:') || specifier.startsWith('http')) continue;
    if (!specifier.startsWith('.')) {
      failures.push(`src/app.js imports bare specifier "${specifier}" that a browser cannot resolve`);
      continue;
    }
    const target = resolve(dirname(scriptPath), specifier);
    if (!existsSync(target)) {
      failures.push(`src/app.js imports missing module: ${specifier}`);
    }
  }

  // No leftover bundler markers from inlining a sibling shared/ tree.
  if (/__m\d+__/.test(js)) {
    failures.push('src/app.js still contains inlined bundle markers (__mN__)');
  }

  // The directory is no-backend by contract: nothing may send user data anywhere.
  if (/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|new\s+WebSocket|EventSource/.test(js)) {
    failures.push('src/app.js must not call fetch/XHR/beacon/WebSocket; this tool is local-only');
  }
}

// The "not legal advice" notice must stay visible in the UI.
if (!/not legal advice/i.test(html)) {
  failures.push('index.html is missing the "not legal advice" disclaimer');
}

// Local scripts and styles referenced by the page must exist on disk.
const assets = [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)]
  .map((match) => match[1])
  .filter((url) => !/^(?:https?:)?\/\//.test(url) && !url.startsWith('data:'));
for (const asset of assets) {
  if (!existsSync(resolve(asset))) failures.push(`index.html references missing asset: ${asset}`);
}

if (failures.length) {
  for (const failure of failures) console.error(failure);
  process.exit(1);
}

console.log(
  `Static accessibility smoke check passed (${idSet.size} ids, ${assets.length} local assets, CSP-safe markup, disclaimer present)`
);
