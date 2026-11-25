<p align="left">
  <img src="docs/unsloptext-logo.svg" alt="UnslopText logo" width="64" height="64">
</p>

# UnslopText

Local-first cleanup for copied text. Remove unwanted formatting, invisible characters and selected stylistic clutter without sending text to a server.

**Stable release: v1.0.1** · [Download Latest Release](https://github.com/Lirindel/unsloptext/releases/latest)

![UnslopText desktop light theme](https://github.com/Lirindel/unsloptext/releases/download/v1.0.1/03-desktop-light-filled.png)

## What it does

- Cleans invisible characters, punctuation and common Markdown markers with deterministic rules.
- Highlights a small, reviewable vocabulary of stylistic suggestions without claiming to detect AI authorship.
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
2. Download `unsloptext-v1.0.1.zip`.
3. Extract it. The four files are at the archive root: `index.html`, `_headers`, `robots.txt` and `sitemap.xml`.
4. Serve or upload those files to a static host. For a local preview:

   ```powershell
   python -m http.server 4173
   ```

To update, download the next stable release and replace the four deployment files as one set. Keep the previous ZIP for rollback.

## Stable and development versions

- `main` contains approved stable versions and release tags.
- `develop` contains ongoing work and is not a production release.
- The ZIP attached to a GitHub Release is the distribution artifact. ZIP files are not committed to the source tree.

## Development

Read [AGENTS.md](AGENTS.md), [ARCHITECTURE.md](ARCHITECTURE.md), [PROJECT_STATUS.md](PROJECT_STATUS.md) and [.unslop-ui/taste.md](.unslop-ui/taste.md) before making changes.

Run the existing release checks with:

```powershell
node scripts/build-release.cjs
node scripts/verify-release.cjs
```

The release verification uses the installed Brave/Chromium and existing Playwright environment. It checks the production-equivalent headers, responsive layouts, clipboard behavior, keyboard access, QR payloads, SEO, CSP, XSS escaping and network silence during text processing.

Technical release details are in [RELEASE-REPORT.md](RELEASE-REPORT.md). Version history is in [CHANGELOG.md](CHANGELOG.md).
