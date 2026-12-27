<p align="left">
  <img src="docs/unsloptext-logo.svg" alt="UnslopText logo" width="64" height="64">
</p>

# UnslopText

Local-first cleanup for copied text. Keep the meaning, cut the AI noise-remove invisible characters, unwanted formatting, and overused stylistic clichés right in your browser without sending text to a server.

**Current version: v1.3.3** · [Production site](https://unsloptext.com/) · [Feedback & Bug Reports](https://github.com/Datatorque/unsloptext-feedback/issues/new/choose)

## What it does

- **Unified split-pane workspace:** Keyboard-first layout with `autofocus` and synchronized auto-growing editors-paste on the left, copy clean text on the right.
- **Deterministic text cleanup:** Strips invisible Unicode characters (zero-width spaces, soft hyphens, directional marks), normalizes non-breaking/typographical spaces and smart punctuation, and cleanly removes Markdown syntax (including headings, emphasis, links, inline code, blockquotes, and `~~strikethrough~~`).
- **One-click style suggestions & revert:** Highlights a curated dictionary of common AI clichés and inflected forms in the output without claiming to detect AI authorship. Accepted replacements stay highlighted in muted grey in the original input pane-click any grey highlight on the left to revert it immediately.
- **100% local & private:** Everything runs in memory inside your browser. Zero tracking, zero analytics, no ads, and no accounts.
- **Light & dark themes:** Respects system color preferences with accessible keyboard navigation and strict Content Security Policy (CSP) headers.

## Quick start / Self-hosting

UnslopText is distributed as a self-contained static web application consisting of four root files:
- `index.html` (application markup, embedded Latin WOFF2 fonts, styles, and logic)
- `_headers` (strict CSP and security headers for Cloudflare Pages / static hosts)
- `robots.txt`
- `sitemap.xml`
- `og-image.png`

To preview locally:

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173` in your browser.

## Feedback & Contributing

- **Report a bug or suggest a phrase:** Use the [public issue tracker](https://github.com/Datatorque/unsloptext-feedback/issues/new/choose). GitHub issues are public—please do not share confidential text or personal information.
- **Source code:** Licensed under the [MIT License](LICENSE).

## Support

UnslopText is free, open source, and ad-free. If you find it useful and want to support ongoing maintenance, optional crypto contributions are welcome:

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

*(Please verify the network before sending assets.)*

## Development

Install development dependencies and run verification checks:

```powershell
npm ci
npm test
```

Release history and technical notes are documented in [CHANGELOG.md](CHANGELOG.md), [LATEST_RELEASE.md](LATEST_RELEASE.md), and [MAINTENANCE.md](MAINTENANCE.md)
