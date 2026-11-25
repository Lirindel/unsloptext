# UnslopText v1.0.2-rc.1 release candidate report

Updated: 2026-11-25

Historical rc.1 record. Its permission and delivery statements were superseded by rc.2; the current candidate is documented in `RELEASE-REPORT-v1.0.2-rc.2.md`.

## Status

This is a local, unpublished release candidate on `develop`. v1.0.1 remains the latest approved stable release: [release page](https://github.com/Lirindel/unsloptext/releases/tag/v1.0.1) and [production ZIP](https://github.com/Lirindel/unsloptext/releases/download/v1.0.1/unsloptext-v1.0.1.zip). No commit, push, merge, GitHub release, deployment, DNS change or hosting change was performed.

## Implementation

- Fixed exact synonym replacement for repeated and mixed expressions, including cleaned-text-to-source mapping. An invalid mapping no longer falls back to another occurrence.
- Made cleanup idempotent across all 16 settings combinations and preserved line breaks, indentation, fenced-code contents, table tabs, NBSP conversion, combining marks and ZWJ emoji sequences.
- Corrected correction-run counting so insertions and deletions do not shift unrelated counts.
- Expanded the reviewed, user-controlled dictionary to exactly 60 expressions and sorted longer phrases first.
- Reused `Intl.Segmenter` instances and compiled matching patterns, reducing repeated setup work.
- Added the approved local-processing privacy statement and discreet public feedback link. No editor content is sent or included in feedback.
- Added local development dependencies and a lockfile so the browser suite can run after `npm ci`.

## Dictionary

The 60 expression keys are:

`delve`, `tapestry`, `testament`, `elevate`, `foster`, `landscape`, `underscore`, `moreover`, `it is worth noting`, `in today's fast-paced world`, `plays a crucial role`, `in conclusion`, `a testament to`, `pave the way`, `at the forefront of`, `in an ever-evolving landscape`, `a wealth of`, `it is important to note`, `it should be noted that`, `needless to say`, `when it comes to`, `in order to`, `due to the fact that`, `at this point in time`, `in the event that`, `on a daily basis`, `on a regular basis`, `a number of`, `the majority of`, `in the near future`, `in the process of`, `make use of`, `take into consideration`, `has the ability to`, `is able to`, `serves to`, `provides an opportunity to`, `with regard to`, `with respect to`, `in terms of`, `as a result of`, `by means of`, `for the purpose of`, `in the absence of`, `in the context of`, `in light of`, `as previously mentioned`, `as mentioned above`, `it is clear that`, `it is evident that`, `it is possible that`, `a wide range of`, `a significant number of`, `a variety of`, `first and foremost`, `last but not least`, `in addition to`, `in addition`, `furthermore`, `therefore`.

Alternatives are suggestions only. The app never automatically paraphrases the document.

## Verification

| Area | Result |
| --- | --- |
| Browser regression suite | 59 PASS, 0 FAIL, 0 SKIPPED |
| Responsive themes | 16 PASS: 320, 360, 390, 430, 768, 1024, 1440 and 1920 px in light and dark |
| QR decoding | 48 PASS: all three immutable addresses across widths and themes |
| Accessibility and security | Keyboard focus, dialog Escape, accessible names, XSS escaping, CSP, security headers and clipboard failure handling passed |
| Privacy | No external processing request; the suite has no unexpected external requests during text processing |
| SEO | Title, description, canonical, Open Graph, Twitter card, JSON-LD, favicon, robots and sitemap passed |

The candidate was tested with the installed Brave/Chromium browser through project-local Playwright Core. Firefox, WebKit, physical mobile devices, live response headers and social crawler rendering were not verified.

## Performance

Measured browser fill-to-render latency in milliseconds:

| Input | Baseline ordinary | Candidate ordinary | Candidate dictionary-heavy |
| ---: | ---: | ---: | ---: |
| 1,000 | 15 | 11 | 42 |
| 10,000 | 25 | 36 | 61 |
| 50,000 | not measured | 432 | 314 |
| 100,000 | 1,991 | 1,783 | 1,423 |

The ordinary 100,000-character sample improved by approximately 10.4% in this final local run. Browser rendering and input-event overhead remain part of the measurement; results can vary by machine.

## Production candidate artifact

The candidate archive is prepared locally at:

- ZIP: `D:\Projects\text-unslop\unsloptext-v1.0.2.zip`
- SHA-256: `94f914aed73cced831220c163979178c0e6d1f17821c20ce29918972b4d370bf` (recorded in `D:\Projects\text-unslop\unsloptext-v1.0.2.sha256`)
- Extracted verification root: temporary local extraction directory, checked with `RELEASE_ROOT`

The ZIP contains exactly these four files at its root: `index.html`, `_headers`, `robots.txt`, `sitemap.xml`. It contains no documentation, source metadata, screenshots, dependencies or nested directory. The candidate has no public download URL and is not a stable release.

## Maintenance and feedback artifacts

The separately prepared `unsloptext-maintenance.zip` and its checksum remain intact and were not included in the application archive. Maintenance activation still requires a manually configured HTTP 503 and `Retry-After` response; no hosting or routing change was made.

The public feedback repository already exists, but write permission was not available to this account. English Bug Report, Dictionary Suggestion and Feature Request templates were prepared locally under `feedback-templates/.github/ISSUE_TEMPLATE/` for owner review. Nothing was published to that repository.

## Documentation and graph

Updated: `AGENTS.md`, `ARCHITECTURE.md`, `CHANGELOG.md`, `GRAPH_REPORT.md`, `LATEST_RELEASE.md`, `PROJECT_STATUS.md`, `README.md`, `RELEASE-REPORT.md` and this report. The Graphify graph was regenerated locally after the application and documentation changes. Generated graph data remains ignored.

## Limitations and release blockers

- The source `index.html` is 131,772 bytes because the required embedded licensed fonts dominate the single-file runtime. This is above the approximate 120 KB target; no font was removed because doing so would change the established typography.
- The v1.0.2 candidate is not approved for publication. Explicit owner approval is required before any commit, push, merge, GitHub Release or deployment.
