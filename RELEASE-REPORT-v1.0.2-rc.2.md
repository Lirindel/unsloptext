# UnslopText v1.0.2-rc.2 release candidate report

Updated: 2026-11-26

## Status

This is the unpublished v1.0.2-rc.2 candidate on `develop`. The verified correction commit is pushed as `4a4c2148f85bfeb6f5c22e1846c45779dcb0adb4` and is under review in [draft PR #1](https://github.com/Lirindel/unsloptext/pull/1). v1.0.1 remains the latest approved stable release: [release page](https://github.com/Lirindel/unsloptext/releases/tag/v1.0.1) and [production ZIP](https://github.com/Lirindel/unsloptext/releases/download/v1.0.1/unsloptext-v1.0.1.zip). No merge into `main`, stable release, deployment, DNS change or Cloudflare change was performed.

This rc.2 report is retained for history. Its final browser suite count was corrected to 91 after the parenthetical-suggestion regression was added; rc.3 is the current candidate.

## Corrected defects

- Nested blockquotes, headings, lists and mixed Markdown markers are removed in one cleanup pass and remain idempotent across all 16 cleanup-setting combinations.
- Leading spaces, tabs and technical content are preserved. Fenced-code invisible-character cleanup remains explicit and Unicode-safe; em-dash normalization cannot consume line breaks.
- Capture offsets now use reliable `d`-flag indices instead of searching for repeated capture text. Source ranges are validated before a synonym is applied, and unsafe matches inside URLs, link targets and technical identifiers are not suggested.
- Correction-run counting remains stable for insertions and deletions.
- The dictionary was reviewed down to 56 entries. Ambiguous `testament`, `landscape`, `it is worth noting` and `plays a crucial role` entries were removed. `a wealth of` now offers `plenty of`, `a large amount of` and `a broad range of`.
- Large-input handling no longer uses argument-limit-breaking array spreads, skips no-op regex passes and avoids rebuilding single-space runs. A 250k in-page case completed without truncation.

## Dictionary

The 56 reviewed expression keys are:

`delve`, `tapestry`, `elevate`, `foster`, `underscore`, `moreover`, `in today's fast-paced world`, `in conclusion`, `a testament to`, `pave the way`, `at the forefront of`, `in an ever-evolving landscape`, `a wealth of`, `it is important to note`, `it should be noted that`, `needless to say`, `when it comes to`, `in order to`, `due to the fact that`, `at this point in time`, `in the event that`, `on a daily basis`, `on a regular basis`, `a number of`, `the majority of`, `in the near future`, `in the process of`, `make use of`, `take into consideration`, `has the ability to`, `is able to`, `serves to`, `provides an opportunity to`, `with regard to`, `with respect to`, `in terms of`, `as a result of`, `by means of`, `for the purpose of`, `in the absence of`, `in the context of`, `in light of`, `as previously mentioned`, `as mentioned above`, `it is clear that`, `it is evident that`, `it is possible that`, `a wide range of`, `a significant number of`, `a variety of`, `first and foremost`, `last but not least`, `in addition to`, `in addition`, `furthermore`, `therefore`.

Alternatives remain user-controlled. The application never automatically paraphrases the document.

## Verification

| Area | Result |
| --- | --- |
| Release browser suite | 91 PASS, 0 FAIL, 0 SKIPPED |
| Responsive themes | 16 light/dark viewport combinations passed at 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px |
| QR decoding | 48 browser-rendered cases decoded exactly to the three immutable addresses |
| Maintenance suite | 93 PASS |
| Security and privacy | CSP, security headers, XSS escaping, no processing-time external requests and no console errors passed |
| Accessibility | Keyboard controls, exact synonym selection, clipboard failures, theme persistence and dialog focus/Escape passed |
| SEO | Title, description, canonical, Open Graph, Twitter card, JSON-LD, favicon, robots and sitemap passed |

Firefox, WebKit, physical mobile devices, live response headers and social crawler rendering remain unverified.

## Performance

Final extracted-production measurements in Brave/Chromium. The requested 1k–100k values use browser fill-to-render timing; the larger case sets the value in-page and measures processing/render completion to avoid measuring automation transport overhead.

| Input | Ordinary | Dictionary-heavy |
| ---: | ---: | ---: |
| 1,000 | 161 ms | 180 ms |
| 10,000 | 181 ms | 175 ms |
| 50,000 | 487 ms | 366 ms |
| 100,000 | 1,321 ms | 1,000 ms |

The 250,000-character ordinary in-page case completed in 4,061 ms without truncation. The previous ordinary 100,000-character report was approximately 1,783 ms; the current result varies by run and machine, while the new fixes remove the large-array failure mode and improve dictionary-heavy processing in this run.

## Reproducibility and artifacts

- A real `npm ci --ignore-scripts` installation passed with the project `package.json` and `package-lock.json`.
- The browser verifier accepts `BROWSER_EXECUTABLE_PATH` or `CHROME_PATH`, and standard Playwright browser installation when `playwright` is used.
- ZIP: `D:\Projects\text-unslop\unsloptext-v1.0.2-rc.2.zip`
- SHA-256: `35f4d7d7fe4c35d83ed10675662097d676f845785179f5c5ca9217ce55071ecc`
- Checksum file: `D:\Projects\text-unslop\unsloptext-v1.0.2-rc.2.sha256`
- The archive contains exactly `_headers`, `index.html`, `robots.txt` and `sitemap.xml` directly at its root. The extracted archive passed the same 91-check browser suite with production-equivalent headers.
- CSP hashes were regenerated by `scripts/build-release.cjs` after the final application changes.
- The prior v1.0.1 archive, checksum and maintenance archive remain separate and intact.

## Feedback and publication boundaries

Write access to `Datatorque/unsloptext-feedback` is confirmed. No public feedback repository changes were made. Local issue-template candidates remain separated under `feedback-templates/`.

This rc.2 candidate is not a stable release. It was not merged into `main`, published as a GitHub Release or deployed.

## Limitations

- The embedded-font single-file source remains above the approximate 120 KB size target; required typography and correctness were preserved.
- The dictionary is intentionally rule-based and does not provide contextual grammar, dialect splitting or automatic paraphrasing.
- A live read-only probe may serve the maintenance page; production routing is not changed by this candidate.
