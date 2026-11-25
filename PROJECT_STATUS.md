# Project status

Updated: 2026-11-26

## Current state

UnslopText v1.0.1 remains the latest published stable release. The reviewed rc.3 implementation has been prepared locally as the v1.0.2 stable candidate on `develop`; it has not been merged, published or deployed. No merge into `main`, stable release, deployment, DNS change or Cloudflare change is part of this work.

The separately prepared maintenance page and archive remain intact and inactive. The complete pre-change backup is preserved at `backups/before-v1.0.2-rc.2-2026-11-25/`. The v1.0.1 archive, checksum, tag and release report remain unchanged.

## Confirmed decisions

- The application remains a local-first single-file runtime with no analytics, advertising, API, external font request or runtime dependency.
- LocalStorage stores cleanup and theme preferences only. Source text, cleaned text and undo history are not persisted.
- Cleanup is deterministic and mapped back to source ranges. Suggestions are user-controlled and never claim to detect authorship.
- The reviewed dictionary contains exactly 56 expressions. Ambiguous entries such as `testament`, `landscape`, `it is worth noting` and `plays a crucial role` were removed; `a wealth of` alternatives were corrected to grammatically safe choices.
- Nested and mixed-order Markdown markers are removed in one pass. Leading indentation, tabs, fenced-code contents, NBSP conversion, combining marks and ZWJ sequences are preserved as required.
- Debounced input marks older suggestion controls stale until the current render completes. Stale controls cannot open a synonym menu or apply a replacement.
- The public feedback repository now contains only its README, three issue templates and issue-template configuration. Its issue selector is reachable, but its description/homepage still require repository-admin permission to update. The application does not include editor contents in feedback links.
- Public wallet addresses remain unchanged:
  - EVM: `0xF063d02Fb3C36C53b1D9568CBdba3F5586368f7B`
  - Solana: `2FmW4e5ctmuYcZUUCF4CitcabdLXLKRa4dvjexEjpfZW`
  - Bitcoin: `bc1qvzd4yjkjx0a5fpk0a3akvvxr7umxuu27n2zzv6`

## Verification

- v1.0.2 release suite: 102 PASS, 0 FAIL, 0 SKIPPED. It covered exact replacement and source mapping, mixed-order Markdown prefixes and idempotency across all 16 cleanup-setting combinations, Unicode and indentation preservation, dictionary quality, stale debounce interactions, clipboard failures, XSS escaping, keyboard flows, settings persistence, themes, SEO, CSP, security headers and network silence during processing.
- Responsive coverage: 16 light/dark combinations across 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px. No horizontal overflow, clipping or modal overflow.
- QR coverage: 48 browser-rendered cases decoded exactly to the three immutable addresses.
- Final extracted-archive performance samples in Brave/Chromium, browser fill-to-render for the requested sizes: ordinary 1k/10k/50k/100k = 162/183/517/1356 ms; dictionary-heavy = 181/182/380/1194 ms. A 250k in-page processing case completed in 4180 ms without truncation.
- The reproducible environment passed a real `npm ci --ignore-scripts` installation and the release suite. Browser selection is configurable through `BROWSER_EXECUTABLE_PATH` or a standard Playwright Chromium installation.
- Maintenance suite: 93 checks passed. Maintenance screenshots remain in `screenshots/maintenance/`; the before image is kept outside the repository after verification.

## Release and rollback

- Current stable release: v1.0.1. See [LATEST_RELEASE.md](LATEST_RELEASE.md) for its release URL and checksum.
- Current local stable candidate: `unsloptext-v1.0.2.zip` and `unsloptext-v1.0.2.sha256`. They are verified locally but are not published stable downloads and have no public release URL.
- The accepted rc.3 archive and checksum remain preserved for comparison and rollback.
- Previous rc.2 archive and checksum remain preserved for comparison and rollback.
- The candidate ZIP must contain only `index.html`, `_headers`, `robots.txt` and `sitemap.xml` at its root. Archives and checksums remain ignored and are preserved locally.
- Previous v1.0.0, v1.0.1 and maintenance artifacts remain available for rollback or operational review.

## Remaining limitations

- Firefox, WebKit, Safari, physical mobile devices, live response headers and social crawler rendering were not verified.
- The live read-only probe may serve the maintenance response; no claim is made about current production routing.
- The embedded-font single-file source remains above the approximate 120 KB size target; typography and correctness were preserved.
- The dictionary is intentionally rule-based and does not provide contextual grammar or paraphrasing.
