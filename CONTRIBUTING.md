# Contributing

Thanks for helping make public-service tools easier to use.

## Development setup

Requires Node 20+.

```bash
npm ci
npm test        # unit tests, jsdom UI tests, build-script and static-check tests
npm run build   # static bundle verification + accessibility/CSP checks
npm run eval    # deterministic content-invariant evals (offline)
npm run check   # test + build + eval
```

Open `index.html` through any static server (for example `python3 -m http.server`) to try the page; ES modules do not load from `file://` in all browsers.

## Good contributions

- Improve plain-English copy.
- Add tested directory entries with an official source URL (https only) and at least three evidence items. Update `evals/cases/content-invariants.json` and `README.md` route coverage at the same time.
- Verify URLs you touch still resolve on the official domain; if a site redirects, use the canonical destination.
- Fix accessibility issues with keyboard, screen reader, colour contrast, or layout. `ACCESSIBILITY.md` records what has been checked.
- Keep tools no-backend unless a separate privacy review is opened.

## Conventions

- `src/app.js` is a normal ES module importing `src/directory.js`, `src/theme.js`, `src/calendar.js` and `src/html.js`; do not commit a generated bundle or imports from a sibling `shared/` directory.
- Render directory/saved-plan values with `escapeHtml` (or textContent) and keep `innerHTML` templates escaped; `scripts/check-static.mjs` enforces the CSP-safe markup rules.
- No network calls from the app (`fetch`/XHR/WebSocket); it must stay local-only.
- External links use `rel="noopener noreferrer"`.

## Pull request checklist

- Run `npm run check`.
- Check keyboard-only navigation and that the results count is announced.
- Confirm mobile layout at 375px (header grid, labelled theme toggle).
- Update `CHANGELOG.md` under `[Unreleased]`.
- Avoid collecting personal data and do not commit secrets.
