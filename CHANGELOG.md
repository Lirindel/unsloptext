# Changelog

## v1.0.2-rc.1 — Unpublished

- Fixed exact synonym replacement for repeated and mixed dictionary expressions, including cleaned-text to source-text mapping.
- Made cleanup idempotent across all setting combinations and preserved line breaks, fenced-code contents, table tabs, NBSP conversion, combining marks and ZWJ emoji sequences.
- Expanded the reviewed writing-style dictionary to 60 entries and improved Unicode-aware phrase boundaries and longer-phrase matching.
- Reused Unicode segmenters, reduced transformation work and added performance coverage for ordinary and dictionary-heavy text.
- Added the approved privacy statement, discreet public feedback link and local issue-template candidates.
- Added project-local development dependencies, a lockfile and focused browser regression coverage.

This is a local release candidate. It is not the latest stable release and has not been published.

## Unreleased

- Added a separately packaged, manually activated maintenance page and its local verification workflow. This is an operational artifact, not a new application release and is not included in the v1.0.1 production ZIP.

## v1.0.1 — 2026-11-25

- Refined the editor layout with embedded Plus Jakarta Sans and JetBrains Mono typography.
- Replaced the text theme control with an accessible moon/sun icon and added system-theme support.
- Removed `Try example`, moved actions into bottom toolbars, and added clipboard feedback plus in-memory undo.
- Corrected word and character counting, Markdown cleanup, Unicode handling and synonym replacement persistence.
- Improved responsive behavior, dark scrollbars, wallet address readability and modal keyboard handling.
- Verified all three immutable wallet addresses and 48 browser-rendered QR cases.
- Updated CSP, SEO metadata, structured data, documentation and Cloudflare Pages release packaging.

Known limitations: Firefox/WebKit, physical mobile devices, live response headers and social crawler rendering were not part of the local verification run. The live domain currently serves a maintenance page during the read-only probe.

## v1.0.0 — 2026-11-25

- Initial stable local-first text cleaner with cleanup settings, clipboard controls, themes, synonym suggestions and crypto tip modal.
