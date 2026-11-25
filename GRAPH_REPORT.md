# Local project knowledge map

This is the reviewable architecture map for the single-file project. Graphify CLI 0.9.58 is available locally, but this repository does not need Graphify Cloud or a remote MCP connection. The runtime is one HTML file with inline JavaScript, so this map is kept alongside the source while generated Graphify data stays ignored. `graphify update .` is rerun after application changes; Graphify extracts documentation and CommonJS release scripts, while the inline HTML runtime remains represented here as a lightweight manual map.

## Nodes

| Node | Kind | Role |
|---|---|---|
| `index.html` | runtime root | Markup, CSS, cleanup logic and modal UI |
| `sourceText` | state/input | User text; starts empty and uses the exact placeholder only |
| `settings` | state | Cleanup toggles and system/light/dark theme preference |
| `settingsKey` | storage key | LocalStorage preferences only |
| `BUZZWORDS` | data | 56 reviewed writing-style expressions and user-controlled alternatives |
| `WALLET_ADDRESSES` | immutable data | Base, Solana and Bitcoin public addresses |
| `update()` | controller | Rebuilds output, counters and toolbar statistics |
| `transform()` | pipeline | Applies mapped cleanup transforms, tracks reliable source ranges and counts changed runs |
| `wordCount()` / `charCount()` | metrics | Unicode-aware word and grapheme counters |
| `escapeHtml()` | security boundary | Escapes user text before DOM rendering |
| `renderBuzzwords()` | renderer | Adds accessible `<mark>` suggestions |
| `replaceBuzzword()` | interaction | Writes a chosen synonym back to the exact mapped source occurrence |
| `copyText()` / `pasteText()` | browser API boundary | Clipboard operations, status feedback and failure handling |
| `undo()` / `pushUndo()` | state | Memory-only clear and synonym replacement recovery |
| `toggleQr()` / `closeAllQr()` | interaction | Modal QR expansion and ARIA state |
| `scripts/build-release.cjs` | release tool | Generates `dist` and CSP hashes |
| `scripts/verify-release.cjs` | test tool | Browser, responsive, security, stale-render, performance, large-input and QR regression checks |
| `dist/` | release output | Four files only |

## Relationships

```text
sourceText -> update -> transform -> currentText + sourceMap -> resultContent
transform -> stripInvisible
transform -> normalizePunctuation
transform -> stripMarkdown
transform -> renderBuzzwords -> BUZZWORDS
sourceText -> scheduleUpdate -> invalidateSuggestions -> versioned render
resultContent -> openMenu -> mapped replaceBuzzword -> sourceText
settings -> update
settings -> applyTheme -> documentElement[data-theme]
settings -> saveSettings -> LocalStorage(settingsKey)
WALLET_ADDRESSES -> copyText
WALLET_ADDRESSES -> inline QR SVG payloads
cryptoDialog -> toggleQr -> closeAllQr
index.html + metadata files -> build-release.cjs -> dist -> v1.0.2 ZIP
dist or RELEASE_ROOT + _headers -> verify-release.cjs -> v1.0.2 screenshots + results
```

## Trust boundaries

- User text is untrusted input and must pass through `escapeHtml()` before rendering.
- LocalStorage contains preferences, never source or cleaned text.
- Clipboard is a browser permission boundary; failures use a local DOM fallback.
- `_headers` forbids network connections with `connect-src 'none'`, permits only the exact inline script/style hashes and allows embedded fonts through `font-src data:`.
- QR payloads are static project data and must match the immutable addresses in `AGENTS.md`. The release candidate suite decodes 48 browser-rendered QR cases across eight widths and two themes.
