# UnslopText v1.0.2-rc.3 release candidate report

Updated: 2026-11-26

## Status

This is the unpublished v1.0.2-rc.3 candidate on `develop`. Commit `dfbecc875abd91b9c9de733aaf71bc0690198ba5` is pushed for review in [draft PR #1](https://github.com/Lirindel/unsloptext/pull/1). v1.0.1 remains the latest approved stable release; rc.3 has not been merged, published as a stable release or deployed.

## Final corrections

- Mixed-order Markdown prefixes `- > Example`, `- ## Heading`, `> - > Quote` and `# > Example` now produce `Example`, `Heading`, `Quote` and `Example` in one cleanup pass and remain idempotent.
- Debounced input invalidates existing suggestion marks, exposes `aria-disabled` while rendering and rejects stale marks before opening a menu or applying a synonym.
- Regression tests exercise the actual rapid-edit stale-control path, not only the settled output.
- The curated dictionary remains at exactly 56 reviewed expressions. Wallet addresses, UI architecture, privacy behavior and the maintenance artifact are unchanged.

## Verification

| Area | Result |
| --- | --- |
| Release browser suite | 102 PASS, 0 FAIL, 0 SKIPPED |
| Responsive themes | 16 light/dark combinations at 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px |
| QR decoding | 48 browser-rendered cases decoded exactly to the three immutable addresses |
| Maintenance suite | 93 PASS |
| Security and privacy | CSP, security headers, XSS escaping, no processing-time external requests and no console errors passed |
| Accessibility | Keyboard controls, stale suggestion guarding, clipboard failures, theme persistence and dialog focus/Escape passed |
| SEO | Title, description, canonical, Open Graph, Twitter card, JSON-LD, favicon, robots and sitemap passed |

Unverified: Firefox, WebKit, Safari, physical mobile devices, live response headers and social crawler rendering.

## Performance

Final extracted-production measurements in Brave/Chromium. The requested sizes use browser fill-to-render timing; the larger case sets the value in-page and measures processing/render completion.

| Input | Ordinary | Dictionary-heavy |
| ---: | ---: | ---: |
| 1,000 | 165 ms | 185 ms |
| 10,000 | 184 ms | 181 ms |
| 50,000 | 503 ms | 370 ms |
| 100,000 | 1,361 ms | 1,227 ms |

The 250,000-character ordinary case completed in 4,053 ms without truncation. No broad performance redesign was undertaken for rc.3.

## Reproducibility and artifacts

- Real `npm ci --ignore-scripts` installation remains verified through the locked development environment.
- The browser verifier accepts `BROWSER_EXECUTABLE_PATH` or `CHROME_PATH`; no executable path is hardcoded.
- ZIP: `D:\Projects\text-unslop\unsloptext-v1.0.2-rc.3.zip`
- SHA-256: `5061e09da98d65f79ad7f0aadc2688c3d23b33c3116122d24f09265429658b5e`
- Checksum file: `D:\Projects\text-unslop\unsloptext-v1.0.2-rc.3.sha256`
- The archive contains exactly `_headers`, `index.html`, `robots.txt` and `sitemap.xml` directly at its root. The extracted archive passed the same 102-check browser suite with production-equivalent headers.
- Final screenshots are in `screenshots/release-v1.0.2-rc.3/`.
- v1.0.1, rc.2 and maintenance archives remain separate and intact.

## Publication boundaries

The private repository remains private. The public feedback repository was not modified. No merge into `main`, stable GitHub Release, deployment, hosting, DNS or Cloudflare change was performed.
