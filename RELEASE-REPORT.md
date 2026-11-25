# UnslopText v1.0.1 release report

Updated: 2026-11-25

## Release status

APPROVED AND PUBLISHED. The v1.0.1 GitHub Release is [available here](https://github.com/Lirindel/unsloptext/releases/tag/v1.0.1), with the verified production ZIP at [unsloptext-v1.0.1.zip](https://github.com/Lirindel/unsloptext/releases/download/v1.0.1/unsloptext-v1.0.1.zip). The production domain is reachable, but the current read-only probe serves its maintenance page; no live deployment change is claimed here.

The separate maintenance artifact prepared after this release is local-only and is documented in `MAINTENANCE.md`. It was not committed, pushed, activated or published.

The later local v1.0.2-rc.3 work is recorded separately in `RELEASE-REPORT-v1.0.2-rc.3.md`; this approved v1.0.1 report and release artifact remain unchanged.

## Implementation summary

Resolved defects and refinements:

- Replaced the heading with `Clean copied text`; removed `Try example`, inactive Support markup and redundant helper notes.
- Moved Paste, Clear, Undo and Copy into balanced bottom toolbars with inline SVG icons, accessible names, stable 44px targets and temporary check feedback.
- Added embedded official WOFF2 font assets for Plus Jakarta Sans and JetBrains Mono with system fallbacks and license notice.
- Added system-aware light/dark theme behavior with a monochrome moon/sun control and persisted explicit preference.
- Improved empty-state isolation, grapheme/word counting, Markdown handling, Unicode-safe invisible cleanup, correction/suggestion statistics and capitalization-aware synonym replacement.
- Added in-memory undo for Clear and synonym replacement; user text remains absent from LocalStorage.
- Added theme-aware scrollbars, stable editor gutters, responsive modal layout and more legible wallet addresses.
- Preserved the crypto tip block and all three wallet addresses/QR payloads exactly.
- Updated title, Open Graph, Twitter Card, JSON-LD WebApplication metadata, CSP and release documentation.

## Test results

- Passed: 32 automated checks.
- Failed: 0.
- Skipped: 0.
- Unverified: Firefox, WebKit, physical mobile devices, live response headers and social crawler rendering. The live read-only probe returned HTTP 200 with the maintenance text “We are polishing the interface. The tool will be back shortly.”, so no live UI comparison was claimed.
- Browser: installed Brave/Chromium through the existing Playwright Core environment.
- Viewports: 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px, each in light and dark themes. All 16 combinations passed without horizontal overflow; the modal fit check passed.
- QR: 48 browser-rendered QR checks decoded exactly with ZXing/jsQR fallback across widths and themes. The three payloads match the immutable EVM, Solana and Bitcoin addresses in `AGENTS.md`.
- Performance samples: 1,000 chars: 9 ms; 10,000 chars: 25 ms; 100,000 chars: 1,141 ms in the final Brave run.
- Security: XSS escaping, no processing-time network requests, no console/CSP errors, exact inline script/style hashes, `font-src data:`, `connect-src 'none'`, `X-Frame-Options: DENY` and `nosniff` passed.
- Accessibility: named controls, keyboard synonym navigation, modal focus trap/Escape, theme control and clipboard feedback passed. Contrast samples were at least 4.5:1; the measured wallet address ratios were 17.80:1 light and 13.95:1 dark.
- Archive smoke test: extracted ZIP served with production-equivalent headers, returned HTTP 200, loaded empty state and passed title/CSP checks.

## Delivery files

- Application: `D:\Projects\text-unslop\index.html`
- Deployable directory: `D:\Projects\text-unslop\dist\`
- ZIP: `D:\Projects\text-unslop\unsloptext-v1.0.1.zip`
- ZIP size: 68,463 bytes.
- SHA-256: `d441d16a8bc60b892d455becb8bbe7bb7308f618368e85fadb51afd14edd9c34`
- Checksum file: `D:\Projects\text-unslop\unsloptext-v1.0.1.sha256`
- ZIP contents at root, exactly: `_headers`, `index.html`, `robots.txt`, `sitemap.xml`.
- Screenshots: `D:\Projects\text-unslop\screenshots\release-v1.0.1\`
- Before/after comparison: `D:\Projects\text-unslop\screenshots\release-v1.0.1\before-after.png`
- Backup: `D:\Projects\text-unslop\backups\before-v1.0.1-2026-11-25\`
- Previous report preserved as `RELEASE-REPORT-v1.0.0.md`; v1.0.0 ZIP remains unchanged.

Required screenshots are `01-desktop-light-empty.png`, `02-desktop-dark-empty.png`, `03-desktop-light-filled.png`, `04-desktop-dark-filled.png`, `05-mobile-390-light.png`, `06-mobile-390-dark.png`, `07-synonym-popover.png`, `08-tip-modal.png`, `09-crypto-qr-light.png`, `10-crypto-qr-dark.png`, `11-copy-success.png` and `before-after.png`. Additional separate QR evidence is included for Solana and Bitcoin in both themes.

## Rollback

Upload `unsloptext-v1.0.0.zip` or restore the preserved production backup through the owner’s normal Cloudflare Pages process. The v1.0.1 archive was reviewed and attached to the GitHub Release. The separate maintenance archive remains local for owner approval.

## Future backlog

- v1.1.0: larger evidence-based dictionary, inflection handling and contextual linguistic review.
- v1.2.0: Firefox/WebKit coverage, physical-device accessibility checks and deeper performance profiling.
- Future product work: search-demand validation, user feedback and verified payment alternatives.
