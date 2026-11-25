# UnslopText v1.0.2 stable release report

Updated: 2026-11-26

## Release status

The reviewed rc.3 implementation was published as v1.0.2 after verification. The release is available at [GitHub Release v1.0.2](https://github.com/Lirindel/unsloptext/releases/tag/v1.0.2). Merge commit and tag target: `a907991bd0abace97e34922389b050c9e0e05bb2`. No deployment, DNS or hosting change was made.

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
- `npm ci --ignore-scripts` completed successfully with the committed lockfile; the environment uses a configurable browser executable.
- Firefox and WebKit were not verified because neither browser is installed in the existing environment. Physical devices, live response headers and social crawler rendering were also not verified.

## Production artifact

- ZIP: `D:\Projects\text-unslop\unsloptext-v1.0.2.zip` and [GitHub asset](https://github.com/Lirindel/unsloptext/releases/download/v1.0.2/unsloptext-v1.0.2.zip)
- SHA-256: `a9dc22f4ebfef5978d8e7a1fe21cab00eb7283ddb43f238bd0d8f887302a0dab`
- Checksum: `D:\Projects\text-unslop\unsloptext-v1.0.2.sha256` and [GitHub asset](https://github.com/Lirindel/unsloptext/releases/download/v1.0.2/unsloptext-v1.0.2.sha256)
- ZIP size: 71,530 bytes; checksum asset size: 87 bytes.
- Extracted root contains exactly `_headers`, `index.html`, `robots.txt` and `sitemap.xml`.
- Screenshots: `D:\Projects\text-unslop\screenshots\release-v1.0.2\`
- Previous v1.0.1, rc.3, earlier candidate and maintenance artifacts remain preserved.

## Published release notes

UnslopText v1.0.2 preserves the reviewed rc.3 behavior. It includes deterministic cleanup and source mapping fixes, reviewed writing-style suggestions, responsive light and dark themes, local-only processing, immutable wallet QR verification, and the public feedback-template link. Verification passed 102 application checks and 93 maintenance checks. Firefox and WebKit smoke tests remain unavailable in the current environment.
