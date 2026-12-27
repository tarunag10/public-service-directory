# Accessibility Statement

This project aims to meet WCAG 2.2 AA. The current build uses semantic HTML, visible focus styles, labelled controls, high contrast colours, and responsive layouts.

## What is checked

- Landmarks and structure: one `h1`, `main` landmark, section headings, in-page anchors resolve, and no duplicate ids (enforced by `scripts/check-static.mjs`).
- Controls: every input, select and textarea has a programmatic label; the search field is `type="search"` with a hint via `aria-describedby`; generated checklist/report textareas carry `aria-label`.
- Dynamic results: a dedicated `role="status"` / `aria-live="polite"` count announces "Showing N of M routes" and the empty state; route cards use `h3` under the results heading.
- Keyboard: skip link targets `#tool`, which is focusable (`tabindex="-1"`); sector browse chips are buttons with `aria-pressed`; the mobile menu toggle exposes `aria-expanded`.
- Images and icons: the decorative product preview is a labelled `role="img"`; decorative list dots are `aria-hidden`.
- Motion: `prefers-reduced-motion` disables transitions.
- Layout: mobile header uses a two-row grid; the theme toggle keeps a visible label and a 44px target at all widths.
- Print: stylesheet hides navigation, hero, filters and buttons and prints the plan with 16mm page margins.

## Known gaps

- The guide is plain HTML with no automated screen-reader transcript; manual testing is welcome.
- Colour contrast is token-based and reviewed by eye rather than measured in CI.
- `data:` URI favicon is exempted from the asset check; no other data assets exist.

Known gaps should be filed as issues with the label `accessibility`.
