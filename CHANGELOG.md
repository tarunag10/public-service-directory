# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Deterministic content-invariant evals (`evals/cases/content-invariants.json`
  and `evals/run-content-invariants.mjs`, wired into `npm run eval` and CI):
  15 required routes with sector/URL, unique names and URLs, guidance sources,
  query-to-plan expectations, search invariants, disclaimer and fallback URL.
- URL state for search: `?q=...&sector=...` is restored on load and written
  with `history.replaceState`, so filtered views can be bookmarked or shared.
- Accessible sector browse chips (`role="group"`, buttons with `aria-pressed`)
  mirroring the sector select.
- Live result count (`role="status"`, `aria-live="polite"`) and separate
  `#copy-status` live region for copy, save, download and clear feedback.
- Print styles: hides header, footer, hero, feature strips, filter panel, saved
  plans and buttons; prints the plan with 16mm `@page` margins and expanded
  textareas.
- Directory entries for the Energy Ombudsman, Legal Ombudsman, The Pensions
  Ombudsman and the Parliamentary and Health Service Ombudsman, with official
  https sources.
- Metadata (description, canonical, Open Graph, favicon), `WebApplication`
  JSON-LD, `robots.txt` and `sitemap.xml`.
- Strict security headers in `vercel.json`: `Content-Security-Policy`
  (`default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none';
  frame-ancestors 'none'`), `X-Frame-Options`, `Strict-Transport-Security`,
  `Permissions-Policy`.
- Tests for search normalisation, calendar/ICS maths, theme helpers, HTML
  escaping, blocked storage, URL state, result count, browse chips, copy
  fallback and status, download lifecycle, styles/mobile header, headers/SEO and
  the extended static checks.
- `SECURITY.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `.editorconfig`, pull
  request template, issue templates (`bug_report.yml`, `feature_request.yml`)
  and `.github/dependabot.yml`.

### Fixed

- `src/app.js` was a committed bundle with `__mN__` markers inlined from a
  parent `shared/` tree, and `src/theme.js` imported
  `../../shared/theme/index.mjs`; a clean clone had no `shared/` directory.
  Theme, date/ICS and escaping helpers now live in `src/theme.js`,
  `src/calendar.js` and `src/html.js`, and `src/app.js` is a normal ES module.
- Mobile header: the `<=880px` grid rule in the suite skin was overridden by the
  later desktop `display: flex`, and the theme toggle collapsed to a 40px dot
  with `color: transparent` text. Restated a two-row grid last (brand,
  menu, labelled 44px theme pill) and kept the nav on its own row.
- Search ignored `currentNote` body text and failed on apostrophes/hyphens
  ("commissioners office", "anti-social behaviour"); added `normalizeText`
  (case, diacritic, apostrophe and punctuation folding) and included
  `currentNote` in search and scoring.
- Copy actions reported nothing and left a rejected `navigator.clipboard` as an
  unhandled rejection; one shared path now falls back to `execCommand('copy')`
  and reports success or failure honestly.
- Saved-plan helpers crashed when `window.localStorage` threw on access
  (blocked storage); now guarded.
- Saving the same plan twice created duplicate entries; saved plans now replace
  the matching route and keep only http(s) official URLs.
- The calendar anchor was never attached to the document (ignored by Firefox)
  and the object URL was revoked synchronously; now appended, clicked, removed
  and revoked on the next tick.
- Directory data: the fallback `https://www.gov.uk/complain` returned 404; now
  `https://www.gov.uk/consumer-protection-rights`. Updated redirected URLs to
  their canonical destinations (Housing Ombudsman, Ofgem, Rail Ombudsman, the
  Financial Ombudsman "how to complain" guidance).
- `buildEscalationChecklist` dropped every blank line, collapsing sections; it
  now keeps its spacing.
- Rendered HTML interpolated route/saved-plan fields unescaped; values are now
  escaped (`escapeHtml`) and hrefs restricted to http(s).
- `aria-label` on role-less `<div>` elements (product preview, guidance
  container) were ignored; gave them `role="img"` / `role="region"` with
  `aria-labelledby`. The skip link target `#tool` now has `tabindex="-1"`.
- Missing `#contribute` anchor (nav linked to a non-existent id) and no visible
  "not legal advice" notice on the page; both added.
- `LICENSE` was truncated MIT text (GitHub reported NOASSERTION); restored the
  full MIT licence.
- `window.matchMedia?.()` guarded against missing `matchMedia` before reading
  `.matches`; `parseLocalDate` rejects rolled-over dates such as `2026-02-31`.
- `scripts/build-static.mjs` no longer rewrites `src/app.js` in bundle mode when
  the entry does not import `shared/`.

### Changed

- `scripts/check-static.mjs` now enforces unique ids, control labels, aria
  references, in-page anchors, focusable skip target, role-less div labels,
  CSP-safe markup (no inline handlers/styles/scripts), `rel="noopener"` on
  external links, valid JSON-LD, resolvable imports, leftover bundle markers,
  local assets and the "not legal advice" disclaimer.
- `npm run check` runs tests, build/static checks and evals; CI runs
  `npm test`, `npm run build` and `npm run eval` with read-only permissions.
- README/CONTRIBUTING/ACCESSIBILITY document the checks, dev commands and
  route coverage.

## [0.1.0] - 2026-09-26

### Added

- Initial escalation directory with 11 routes, action plans, readiness reports,
  checklists, contact logs, handoff packs, saved plans, theme toggle and CI.
