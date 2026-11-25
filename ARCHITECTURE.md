# Architecture

## Runtime

`index.html` is the complete application. It has no build step and no runtime package dependency.

```text
User input / Try example / Paste
              |
              v
        sourceText textarea
              |
              v
         update() pipeline
              |
      +-------+--------+----------------+
      |                |                |
      v                v                v
  transforms       currentText     rendered HTML
  invisible       plain output     escaped text + marks
  punctuation                         |
  markdown                            v
                             resultContent + stats
                                      |
                   click/keyboard mark -> synonym menu
                                      |
                                      v
                             sourceText replacement
```

## Main areas

- Metadata: title, description, Open Graph, canonical URL, inline SVG favicon.
- Header: brand, optional support link controlled by `SUPPORT_URL`, theme toggle and crypto tip trigger.
- Editor panels: `sourceText`, `resultContent`, empty state, stats, Copy, Clear, Paste and Try example.
- Cleanup controls: checkboxes bound to `settings` for invisible characters, punctuation, Markdown and buzzword highlighting.
- Suggestion menu: `BUZZWORDS`, escaped mark rendering, keyboard open and synonym replacement.
- Crypto modal: `WALLET_ADDRESSES`, Copy handlers, one-open-at-a-time inline QR shells, warning and focus behavior.
- Privacy boundary: source text is never written to storage; `settingsKey` stores only preferences.

## Key functions

- `loadSettings()` / `saveSettings()`: load and store cleanup/theme preferences with storage failure fallback.
- `applyTheme()`: updates the root theme, button label, pressed state and title.
- `stripInvisible()`, `normalizePunctuation()`, `stripMarkdown()`: deterministic cleanup transforms.
- `escapeHtml()` / `renderBuzzwords()`: prevent injection and produce accessible, editable highlights.
- `transform()` / `update()` / `updateStats()`: derive cleaned text, render output and update counters.
- `copyText()` / `pasteText()`: clipboard operations with local fallback and status toast.
- `openMenu()` / `replaceBuzzword()`: position the suggestion menu and write the selected replacement into source text.
- `toggleQr()` / `closeAllQr()`: enforce one expanded QR card and synchronized ARIA state.

## Build and test data flow

```text
index.html + robots.txt + sitemap.xml + _headers
                         |
                         v
              scripts/build-release.cjs
                         |
                         v
                        dist
                         |
                         v
               unsloptext-v1.0.0.zip
```

`scripts/verify-release.cjs` serves `dist/` with the actual `_headers`, launches the installed Brave executable through Playwright Core, checks all required viewports and themes, monitors browser errors and requests, validates clipboard behavior, decodes browser-rendered QR screenshots and writes `release-test-results.json` plus release screenshots.

## Dependencies

Runtime: browser platform APIs only. Development: installed Node.js, npm, Python static server, Brave/Chromium and the temporary test packages documented in `README.md`. Graphify is installed locally as `graphify 0.9.58`; the project map is kept in `GRAPH_REPORT.md` and generated Graphify data is ignored.
