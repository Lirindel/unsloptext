# Project status

Updated: 2026-11-25

## Current state

UnslopText v1.0.0 is a static local-first text cleaner. The current application is in `index.html`; it supports cleanup toggles, deterministic text cleanup, highlighted synonym suggestions, light/dark themes, clipboard copy/paste, and a crypto tip modal with three inline QR codes.

The release preparation from the previous task is complete. `dist/` contains the four deployable files and `unsloptext-v1.0.0.zip` contains the same four files at archive root. The release report and browser results are retained locally.

## Confirmed decisions

- The editor is empty on first visit. `Try example` loads the sample only on demand.
- User text is memory-only. LocalStorage is limited to cleanup and theme preferences.
- Runtime has no analytics, external dependencies, remote fonts, API calls or payment integration.
- Wallet addresses are public immutable project data; do not change them.
- Production deployment, DNS and live hosting are intentionally outside this repository preparation task.
- Future v1.0.1 work starts on `develop` and should preserve the current single-file architecture unless a prompt says otherwise.

## Confirmed checks

- Browser regression suite passes at 320, 360, 390, 430 and 768 CSS px in light and dark themes.
- No horizontal overflow; the crypto dialog fits or scrolls within every tested viewport.
- All three browser-rendered QR codes decode to their exact wallet addresses in both themes.
- Keyboard replacement, settings persistence for synonym edits, clipboard copy, XSS escaping and text non-persistence pass.
- SEO metadata, favicon, robots.txt, sitemap.xml and CSP/security headers pass the local release server checks.

## Known limitations

- The public domain, DNS, Cloudflare Pages response headers and real social crawler previews have not been tested because the site is not published.
- Safari, Firefox and physical mobile devices are not part of the automated browser run.
- The `SUPPORT_URL` remains empty, so the optional support link stays hidden; the crypto tip block remains available.

## Repository preparation

- Local Git was initialized with `main` as the stable branch. The baseline is committed locally and `develop` is the current branch for v1.0.1 work.
- No remote is configured yet because GitHub CLI authentication is not available. After `gh auth login`, create the private `unsloptext` repository, add its HTTPS remote, push `main`, verify private visibility, then push `develop`.

## Next step

Wait for the v1.0.1 implementation request. Before coding, inspect `ARCHITECTURE.md`, `GRAPH_REPORT.md`, `.unslop-ui/taste.md` and the current `release-test-results.json`.
