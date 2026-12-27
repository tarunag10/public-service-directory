# Security policy

## Reporting a vulnerability

Please report security issues **privately** using GitHub's private vulnerability
reporting on this repository (Security → Report a vulnerability). Do not open a
public issue for anything that could be exploited before it is fixed.

Include:

- what the issue is and where (file, line, or URL);
- the steps to reproduce it;
- the impact you believe it has;
- any suggested fix.

You can expect an acknowledgement within 5 working days. This is a small,
volunteer-maintained project, so please allow up to 30 days for a fix before any
public disclosure.

## Scope

In scope:

- Cross-site scripting or HTML injection from directory data, saved plans or URL
  parameters in `index.html`, `src/app.js` and the modules it imports.
- Leakage of search text or saved plans outside the browser. The tool is
  deliberately no-backend: it must not send data anywhere, and `connect-src`
  in `vercel.json` is pinned to `'none'`.
- Weak or bypassable security headers in `vercel.json`.
- Unsafe link targets (for example `javascript:` URLs from saved plans).
- Supply-chain issues in the build/test scripts (`scripts/`, `evals/`).

Out of scope:

- The accuracy or completeness of directory entries, contact details or
  deadlines. Those are public-service information, not legal advice — please
  open a normal issue with an official source.
- Findings that require an attacker to already control the user's browser,
  extensions, or `localStorage`.
- Bot-challenge responses (HTTP 403 with a Cloudflare challenge) on third-party
  official sites.

## Supported versions

Only the `main` branch (the deployed site) is supported.
