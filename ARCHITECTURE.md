# Architecture

## Runtime

`index.html` is the complete application. It contains semantic HTML, CSS custom properties, embedded WOFF2 fonts, inline SVG icons/QR codes and one vanilla-JavaScript module. There is no runtime package, backend, external request or framework.

```text
sourceText
  -> update()
  -> transform()
       -> stripInvisible()
       -> normalizePunctuation()
       -> stripMarkdown()
       -> currentText
       -> escapeHtml() / renderBuzzwords()
  -> resultContent + stats
  -> synonym menu -> replaceBuzzword() -> sourceText
```

## Interface areas

- Metadata includes title, description, canonical, Open Graph, Twitter Card, inline SVG favicon and WebApplication JSON-LD.
- Header contains the UnslopText mark, a system-aware light/dark icon toggle and the `Tip` trigger.
- The two-pane editor starts empty. `Input` and `Cleaned text` headers are intentionally quiet; Paste, Clear, Undo and Copy live in the bottom toolbars with counters and status statistics.
- Cleanup controls persist only boolean preferences for invisible characters, punctuation, Markdown and stylistic highlighting.
- Highlighted terms are escaped, keyboard-accessible suggestion marks. The popover restores focus and replaces the selected occurrence with capitalization preserved.
- The tip dialog contains immutable public EVM, Solana and Bitcoin addresses, copy controls and static inline QR codes. Only one QR shell is expanded at a time.
- The footer contains the single privacy statement required by the local-only implementation.

## Text and security boundaries

- `wordCount()` uses `Intl.Segmenter` with a Unicode-aware fallback and counts word-like segments, not standalone punctuation or Markdown symbols.
- `charCount()` counts grapheme clusters where supported. Invisible cleanup removes zero-width spaces and soft hyphens, converts NBSP to a normal space, and preserves meaningful joiners, variation selectors, emoji and multilingual characters.
- `stripMarkdown()` removes formatting markers line-by-line while retaining content, URLs, paragraphs, indentation, table cells and fenced-code contents.
- `escapeHtml()` is the only path from untrusted source text to result markup. Copy reads `currentText`, never rendered HTML.
- LocalStorage key `text-unslop-settings-v1` stores cleanup/theme preferences only. Undo history is memory-only.

## Release data flow

```text
index.html + robots.txt + sitemap.xml + _headers
  -> scripts/build-release.cjs
  -> dist (exactly four files)
  -> unsloptext-v1.0.1.zip
  -> scripts/verify-release.cjs
  -> release-test-results.json + screenshots/release-v1.0.1
```

`build-release.cjs` hashes the final inline script and style and adds `font-src data:` for embedded fonts. `verify-release.cjs` serves the release with those headers, exercises Brave/Chromium at 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px in both themes, decodes all QR codes, checks network silence during processing and captures final evidence.

## Development tools

Runtime dependencies are browser APIs only. Local verification uses Node.js, the installed Brave/Chromium browser, Playwright Core, PNG, ZXing and jsQR packages already available under `%TEMP%/text-unslop-qr-generator/node_modules`. Graphify CLI 0.9.58 provides the ignored generated graph; `GRAPH_REPORT.md` remains the lightweight reviewable map.
