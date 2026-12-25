# Changelog

## v1.3.3 — Unpublished

- Removed the double border above the footer by dropping the bottom border on the cleanup controls and tightening the spacing above the footer.
- Removed a stray period in the footer privacy line.
- Recalculated CSP hashes for the inline style block.

This is a local build. It is not the latest stable release and has not been published.

## v1.0.2 — 2026-11-26

- Published the reviewed rc.3 implementation as the v1.0.2 stable release without changing the application design or feature set.
- Updated the privacy-preserving Feedback link to the public issue-template selector.
- Regenerated the production artifact, CSP hashes, screenshots and verification report.

The verified production ZIP and checksum are attached to the [v1.0.2 GitHub Release](https://github.com/Lirindel/unsloptext/releases/tag/v1.0.2).

## v1.0.2-rc.3 — Unpublished

- Fixed mixed-order Markdown prefixes such as `- >`, `- ##`, `> - >` and `# >` so the intended plain text is produced in one cleanup pass.
- Invalidated and guarded stale suggestion marks during debounced input updates, with regression coverage for rapid editing followed by synonym selection.
- Reconciled the release suite count and refreshed candidate metadata, CSP, screenshots and the production archive.

This is a local release candidate. It is not the latest stable release and has not been published.

## v1.0.2-rc.2 — Unpublished

- Fixed nested Markdown cleanup so repeated cleanup reaches the intended result in one pass, while preserving indentation, tabs, fenced-code content and Unicode.
- Corrected source-range mapping for identical capture text, blocked unsafe suggestions in URLs and technical identifiers, and kept exact synonym replacement tied to the selected occurrence.
- Reviewed the dictionary down to 56 entries, removing ambiguous expressions and correcting the alternatives for `a wealth of`.
- Added large-input coverage and reduced unnecessary map copying and regex work. The release suite now supports a configurable browser executable and passes after a real `npm ci`.
- Updated rc.2 release documentation. The public feedback repository has confirmed write access, but no public-repository changes were made.

This is a local release candidate. It is not the latest stable release and has not been published.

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
