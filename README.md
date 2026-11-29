<p align="left">
  <img src="docs/unsloptext-logo.svg" alt="UnslopText logo" width="64" height="64">
</p>

# UnslopText

Local-first cleanup for copied text. Remove unwanted formatting, invisible characters and selected stylistic clutter without sending text to a server.

**Stable release: v1.0.2** · [Download Latest Stable Release](https://github.com/Lirindel/unsloptext/releases/latest) · [Production site](https://unsloptext.com/)

The v1.0.2 production archive is the current stable download.

![UnslopText desktop light theme](https://github.com/Lirindel/unsloptext/releases/download/v1.0.1/03-desktop-light-filled.png)

## What it does

- Cleans invisible characters, punctuation and common Markdown markers with deterministic rules.
- Highlights a small, reviewable vocabulary of stylistic suggestions without claiming to detect AI authorship.
- The current development build includes a curated dictionary of 56 writing-style expressions with user-controlled alternatives.
- Keeps source text, cleaned text and undo history in memory only.
- Works in light and dark themes, with keyboard-accessible controls and a responsive editor.
- Includes a local crypto tip modal with static QR codes and the project’s public wallet addresses.

## Screenshots

| Desktop, light | Desktop, dark |
| --- | --- |
| ![Light theme](https://github.com/Lirindel/unsloptext/releases/download/v1.0.1/03-desktop-light-filled.png) | ![Dark theme](https://github.com/Lirindel/unsloptext/releases/download/v1.0.1/04-desktop-dark-filled.png) |

![Mobile layout at 390 CSS px](https://github.com/Lirindel/unsloptext/releases/download/v1.0.1/05-mobile-390-light.png)

## Install or update

1. Open [the latest stable release](https://github.com/Lirindel/unsloptext/releases/latest).
2. Download `unsloptext-v1.0.2.zip`.
3. Extract it. The four files are at the archive root: `index.html`, `_headers`, `robots.txt` and `sitemap.xml`.
4. Serve or upload those files to a static host. For a local preview:

   ```powershell
   python -m http.server 4173
   ```

To update, download the next stable release and replace the four deployment files as one set. Keep the previous ZIP for rollback.

For product feedback, use the [public issue tracker](https://github.com/Datatorque/unsloptext-feedback/issues/new/choose). GitHub issues are public; do not include confidential text or personal information.

The separately activated maintenance page is distributed as [unsloptext-maintenance.zip](https://github.com/Lirindel/unsloptext/releases/download/v1.0.2/unsloptext-maintenance.zip) with its [SHA-256 checksum](https://github.com/Lirindel/unsloptext/releases/download/v1.0.2/unsloptext-maintenance.sha256). It is not activated automatically and contains only `index.html` and `_headers`.

## For the project owner

1. Use [Latest Stable Release](https://github.com/Lirindel/unsloptext/releases/latest) to download the verified production ZIP, then verify its checksum in [LATEST_RELEASE.md](LATEST_RELEASE.md).
2. Upload the four extracted files to the normal static hosting workflow. Do not use GitHub’s **Code → Download ZIP** as the production package; that archive contains the source repository and development files.
3. Keep `main` and tagged releases stable. Review work on `develop` before it is merged or released.

Release history, rollback details and the separate manual maintenance procedure are documented in [CHANGELOG.md](CHANGELOG.md), [LATEST_RELEASE.md](LATEST_RELEASE.md) and [MAINTENANCE.md](MAINTENANCE.md).

## Stable and development versions

- `main` contains approved stable versions and release tags.
- `develop` contains ongoing work and is not a production release.
- The ZIP attached to a GitHub Release is the distribution artifact. ZIP files are not committed to the source tree.

## Development

Install the development dependencies and run the release checks with:

```powershell
npm ci
npm test
```

The browser checks use a standard Playwright browser when available. On a machine with `playwright-core`, set `BROWSER_EXECUTABLE_PATH` to a locally installed Chromium-compatible browser, or install Chromium with `npx playwright install chromium` before running the checks.

The separate owner-controlled maintenance artifact is built and checked with:

```powershell
npm run build:maintenance
npm run test:maintenance
```

The release verification checks the production-equivalent headers, responsive layouts, clipboard behavior, keyboard access, QR payloads, SEO, CSP, XSS escaping and network silence during text processing.

Technical stable-release details are in [RELEASE-REPORT-v1.0.2.md](RELEASE-REPORT-v1.0.2.md) and [LATEST_RELEASE.md](LATEST_RELEASE.md). Earlier v1.0.1 and rc.3 evidence remains documented in the repository. Version history is in [CHANGELOG.md](CHANGELOG.md).

## Support
UnSlopText is free and open source. If you find it useful, consider supporting the project:

**Base / Arbitrum / Ethereum:**
```powershell
0xF063d02Fb3C36C53b1D9568CBdba3F5586368f7B
```
**Solana:**
```powershell
2FmW4e5ctmuYcZUUCF4CitcabdLXLKRa4dvjexEjpfZW
```
**Bitcoin:**
```powershell
bc1qvzd4yjkjx0a5fpk0a3akvvxr7umxuu27n2zzv6
```

Every donation helps keep the project alive. Thank you!

## Feedback

Found a bug? Have a feature request?
[Open an issue] https://github.com/Datatorque/unsloptext-feedback

## License
MIT
