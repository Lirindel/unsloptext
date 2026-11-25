# UnslopText v1.0.2 stable preparation report

Updated: 2026-11-26

## Release status

The reviewed rc.3 implementation was prepared locally as the v1.0.2 stable candidate on `develop`. v1.0.1 remains the latest published stable release. v1.0.2 has not been merged into `main`, published as a GitHub Release, deployed or assigned a public download URL.

## Public feedback integration

The application Feedback link now opens the public issue-template selector:

`https://github.com/Datatorque/unsloptext-feedback/issues/new/choose`

The public repository was updated separately with only `README.md`, three issue templates and `.github/ISSUE_TEMPLATE/config.yml`. The selector returned HTTP 200 and the three template files were verified through the GitHub contents API. Repository description and homepage could not be changed with the available `WRITE` permission and require an administrator.

## Verification

- Application release suite: 102 PASS, 0 FAIL, 0 SKIPPED.
- Maintenance suite: 93 PASS.
- Responsive and modal checks: 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px in light and dark themes; no overflow or clipping.
- QR checks: 48 browser-rendered cases decoded exactly to the three immutable wallet addresses.
- Performance in extracted production archive, Brave/Chromium, fill-to-render: ordinary 1k/10k/50k/100k = 162/183/517/1356 ms; dictionary-heavy = 181/182/380/1194 ms; 250k = 4180 ms.
- `npm ci --ignore-scripts` was previously completed successfully with the committed lockfile; the environment uses a configurable browser executable.
- Firefox and WebKit were not verified because neither browser is installed in the existing environment. Physical devices, live response headers and social crawler rendering were also not verified.

## Production artifact

- ZIP: `D:\Projects\text-unslop\unsloptext-v1.0.2.zip`
- SHA-256: `a9dc22f4ebfef5978d8e7a1fe21cab00eb7283ddb43f238bd0d8f887302a0dab`
- Checksum: `D:\Projects\text-unslop\unsloptext-v1.0.2.sha256`
- Extracted root contains exactly `_headers`, `index.html`, `robots.txt` and `sitemap.xml`.
- Screenshots: `D:\Projects\text-unslop\screenshots\release-v1.0.2\`
- Previous v1.0.1, rc.3, earlier candidate and maintenance artifacts remain preserved.

## Proposed release notes

UnslopText v1.0.2 preserves the reviewed rc.3 behavior and prepares it for stable publication. It includes deterministic cleanup and source mapping fixes, reviewed writing-style suggestions, responsive light and dark themes, local-only processing, immutable wallet QR verification, and the public feedback-template link. Verification passed 102 application checks and 93 maintenance checks. Firefox and WebKit smoke tests remain unavailable in the current environment.
