# UnslopText

UnslopText is a local-only text cleaner for copied English text. It removes selected invisible characters, normalizes punctuation, strips common Markdown markers, and highlights a small set of common AI buzzwords with one-click replacement suggestions.

## Run locally

From this folder, start any static HTTP server. For example, with Python:

```powershell
python -m http.server 4173
```

Then open [http://localhost:4173](http://localhost:4173).

The app is buildless and has no runtime dependencies, backend, analytics, external API, or payment integration. User text is kept in memory only; LocalStorage stores cleanup toggle and theme preferences.

## Publish on Cloudflare Pages

The prepared release is static. Upload only the contents of `dist` or `unsloptext-v1.0.0.zip`.

1. Use Cloudflare Pages Direct Upload with the release ZIP or `dist` directory.
2. For a repository build, use `node scripts/build-release.cjs` and output directory `dist`.
3. Add `unsloptext.com` as a custom domain in the Pages project.
4. Follow the DNS records Cloudflare provides at the domain registrar, then wait for HTTPS provisioning.

This repository is not published automatically. Before going live, replace the empty `SUPPORT_URL` value in `index.html` only after the real Boosty or Destream URL is available.

## Release verification

Run `node scripts/build-release.cjs` after every HTML, CSS or JavaScript edit. It copies only publication assets and regenerates the CSP hashes in `_headers`. Editing the HTML inside `dist` without updating those hashes will block the inline code.

`node scripts/verify-release.cjs` runs browser checks against `dist` with the actual response headers, saves screenshots under `screenshots/release-v1.0.0`, and writes `release-test-results.json`. Its development-only tooling lives outside this project at `%TEMP%/text-unslop-qr-generator/node_modules` (playwright-core, pngjs, @zxing/library, jsqr), and uses the installed Brave executable. None of these packages is shipped to visitors. A plain Python static server does not apply `_headers`.

The release contains `index.html`, `robots.txt`, `sitemap.xml` and `_headers`. The favicon is embedded in the HTML. There are no runtime dependencies or external fonts. The editor starts empty; Try example loads the sample only on request. Text and synonym edits are never persisted.

## Notes

- Crypto tips use the public addresses configured in `index.html`; wallet copy and local QR codes are available from the tip modal.
- `SUPPORT_URL` is intentionally empty until a real Boosty or Destream URL is provided, so the support link stays hidden.
- Highlighted words are suggestions, not an AI-origin detector and not a guarantee about AI-detector results.
- The output uses visual `<mark>` elements for suggestions, but Copy uses the plain cleaned text so highlighting is never included.
