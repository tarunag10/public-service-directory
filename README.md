# Public Service Directory

Escalation routes and public-service support directory for UK civic, regulated-service, and consumer complaint pathways.

## Demo

Open `index.html` in a browser. This repository is intentionally no-backend and keeps user data local to the browser.

The demo can be searched by:

- keyword, common problem wording, or the on-page current notes and guidance
- sector
- first-step notes
- evidence to keep
- official route URL

Search state is reflected in the URL (`?q=...&sector=...`), so a filtered view can be bookmarked or shared. The sector filters are also available as accessible browse chips (`aria-pressed`) alongside the sector select.

## Action-plan workflow

The directory builds an action plan for the current query or selected sector. Each plan gives:

- the first practical step
- evidence to gather before escalating
- the likely escalation path
- the official URL to open next

The helper is exported as `buildActionPlan(query, options)` from `src/directory.js` so tests and future UI surfaces can reuse the same route selection logic.

## Saved-plan workflow

The browser UI lets users keep escalation preparation local:

- save the selected action plan to browser storage
- list locally saved plans in the tool panel
- clear saved plans without sending anything to a server
- copy or print a plain-text escalation checklist for the selected plan
- copy a Markdown escalation readiness report with grouped evidence, blockers, and next actions
- copy a contact log template for dates, references, outcomes, and follow-up checks
- add an 8-week follow-up reminder to a calendar as an `.ics` download

The storage helpers use defensive JSON parsing and return an empty list if browser storage is unavailable or contains unexpected data. Copy actions fall back to the legacy `execCommand('copy')` path when the Clipboard API is missing or rejected, and every action reports success or failure in a live status region. Reusable helpers are exported from `src/directory.js`:

- `saveActionPlan(plan, storage)`
- `loadSavedActionPlans(storage)`
- `clearSavedActionPlans(storage)`
- `buildEscalationChecklist(plan)`
- `buildEscalationReadinessReport(plan, options)`
- `buildEscalationHandoffPack(plan, options)`
- `buildEscalationContactLog(plan, entries)`
- `findEscalationRoutes(query, options)`
- `normalizeText(value)`

`src/theme.js`, `src/calendar.js` (dates + `.ics`) and `src/html.js` (escaping) are local ES modules; `src/app.js` imports them directly, so a clean clone has no parent-directory `shared/` dependency.

## Current route coverage

- council complaints and Local Government and Social Care Ombudsman
- Financial Ombudsman Service
- Rail Ombudsman
- Ofgem energy complaints guidance and the Energy Ombudsman
- Ofcom complaints guidance
- Information Commissioner's Office
- Care Quality Commission feedback on care
- university complaints and Office of the Independent Adjudicator
- Housing Ombudsman
- Citizens Advice consumer routes and Trading Standards signposting
- Legal Ombudsman
- The Pensions Ombudsman
- Parliamentary and Health Service Ombudsman (UK government services and NHS complaints)

## Development

Requires Node 20+ (CI uses Node 22).

```bash
npm ci
npm test          # node --test (unit, jsdom UI, build-script, static-check tests)
npm run build     # verify static bundle + check-static accessibility/CSP checks
npm run eval      # deterministic offline content-invariant evals
npm run check     # all of the above
```

The page is a static ES-module site served as-is (no bundler). `scripts/build-static.mjs` only inlines a parent `shared/` tree when `src/app.js` actually imports from it; otherwise it verifies the committed files have no un-inlined shared imports.

## Open-source basics

- Code: MIT licence
- Content/templates: use with attribution under CC BY 4.0 where marked
- Accessibility target: WCAG 2.2 AA
- Contributions: start with issues labelled `good first issue` (see `CONTRIBUTING.md`)

## Privacy and security

- No backend, no analytics, no cookies; search text and saved plans stay in `localStorage`.
- `vercel.json` sets a strict Content-Security-Policy (`default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; frame-ancestors 'none'`) plus HSTS, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`.
- Report vulnerabilities privately via `SECURITY.md`.

## Safety note

This project provides information and drafting support, not legal advice. Users should check deadlines, local rules, and professional advice where needed.
