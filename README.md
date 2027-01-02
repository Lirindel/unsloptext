<p align="left">
  <img src="docs/unsloptext-logo.svg" alt="UnslopText logo" width="64" height="64">
</p>

# UnslopText v1.4.1

Local-first cleanup for copied text. Keep the meaning, cut the AI noise—remove invisible characters, unwanted formatting, and overused stylistic clichés right in your browser without sending text to a server.

**Current version: v1.4.1 · AI slop detector & cleaner** · [Production site](https://unsloptext.com/) · [Feedback & Bug Reports](https://github.com/Datatorque/unsloptext-feedback/issues/new/choose)

## What's New in v1.4.1

- **2026 slop packs:** New filler and engagement-bait phrases in EN, DE, ES and RU, including AI disclaimers and cover-letter clichés.
- **Bracket placeholders:** Unfilled template slots such as `[COMPANY NAME]` are flagged as removable.
- **Two-tone highlights:** Clichés in amber, fillers in coral.
- **Sentence rhythm:** Shown in the `ⓘ` popover next to the suggestion count once the text has at least three sentences.
- **Keyboard shortcuts:** `Ctrl+Enter` runs **Auto-clean all** and `Ctrl+Shift+C` copies the result (`Cmd` on macOS).
- **Destination presets:** For Email / Docs, For Slack / Notion, and Strict Plain Text.
- **Emoji bullet cleanup:** Optionally strips leading AI emoji from list lines.
- **Offline PWA + Android Share Target:** Install the app, use it offline, and share text into it on Android.

## What it does

- **Unified split-pane workspace:** Keyboard-first layout with `autofocus` and synchronized auto-growing editors—paste on the left, copy clean text on the right.
- **Deterministic text cleanup:** Strips invisible Unicode characters (zero-width spaces, soft hyphens, directional marks), normalizes non-breaking/typographical spaces and smart punctuation, and cleanly removes Markdown syntax (including headings, emphasis, links, inline code, blockquotes, and `~~strikethrough~~`).
- **One-click style suggestions & revert:** Highlights a curated dictionary of common AI clichés and inflected forms in the output without claiming to detect AI authorship. Accepted replacements stay highlighted in muted grey in the original input pane—click any grey highlight on the left to revert it immediately.
- **Destination presets & Auto-clean all (v1.4.0):** One click for For Email / Docs, For Slack / Notion, or Strict Plain Text. Auto-clean all applies every remaining suggestion, and each edit stays revertible from the left pane.
- **Installable offline PWA (v1.4.0):** Add to home screen on Android, iOS, or desktop. Works fully offline. Android share sheets can send text straight in via `?text=`.
- **100% local & private:** Everything runs in memory inside your browser. Zero tracking, zero analytics, no ads, and no accounts.
- **Light & dark themes:** Respects system color preferences with accessible keyboard navigation and strict Content Security Policy (CSP) headers.

## How to Use

1. **Paste on the left.** Your cleaned text appears live on the right. Click **Copy** (or press `Ctrl+Shift+C` / `Cmd+Shift+C`) when it looks right.
2. **Review highlights.** On the right, clichés are amber and fillers are coral. Click one to choose a replacement, **Delete filler**, or **Delete placeholder**. Click **Auto-clean all** (or press `Ctrl+Enter` / `Cmd+Enter`) to apply every remaining suggestion at once.
3. **Revert any edit.** Accepted edits appear as grey highlights in the left **Input** pane. Click a grey highlight to restore the original wording, or use **Reset edits** to undo all of them.
4. **Destination presets** (one click each):
   - **For Email / Docs:** strips Markdown and highlights buzzwords, keeps emoji bullets.
   - **For Slack / Notion:** keeps Markdown formatting, strips emoji bullets.
   - **Strict Plain Text:** turns on every cleanup option.
5. **Cleanup toggles** (hover or tap the `ⓘ` for details):
   - **Strip invisible characters:** removes zero-width spaces, soft hyphens and directional marks; non-breaking spaces become normal spaces.
   - **Normalize punctuation:** converts curly quotes and em dashes to plain punctuation.
   - **Strip Markdown:** removes headings, bold, links and code fences, keeping the text inside. Code blocks are kept as written.
   - **Highlight AI buzzwords:** highlights common AI clichés so you can review them.
   - **Strip emoji bullets:** removes a leading AI emoji such as 🚀 or ✅ from the start of a list line.
6. **Install as an offline app (PWA):**
   - **Android (Chrome):** open the site, then choose **Install app** or **Add to Home screen** from the menu.
   - **iOS (Safari):** tap **Share**, then **Add to Home Screen**.
   - Once installed, it works offline.
7. **Share text to UnslopText:**
   - **Android:** use the system **Share** sheet and choose UnslopText. The shared text opens and is cleaned automatically.
   - **iOS:** the Share Sheet does not offer a web-app share target, so paste the text into the app instead.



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
