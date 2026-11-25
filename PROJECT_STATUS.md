# Project status

Updated: 2026-11-25

## Current state

UnslopText v1.0.1 is implemented on `develop` as a static local-first text cleaner. The production domain is online at [unsloptext.com](https://unsloptext.com/); a read-only browser probe currently receives its maintenance page, so this task prepared an owner-controlled update and did not publish it.

The editor now starts empty, uses the required placeholder, embeds Plus Jakarta Sans and JetBrains Mono, supports system-aware light/dark themes, places icon actions in bottom toolbars, provides temporary clipboard feedback and in-memory undo, and keeps the crypto tip modal and immutable QR payloads.

## Confirmed decisions

- No new framework, runtime dependency, analytics, advertising, API or external font request was added.
- LocalStorage stores only cleanup/theme preferences. Source, result and undo history are not persisted.
- Rule-based cleanup preserves content rather than paraphrasing. Markdown formatting is removed by explicit line-aware rules; highlighted vocabulary is a suggestion, not an AI detector.
- Public wallet addresses remain unchanged:
  - EVM: `0xF063d02Fb3C36C53b1D9568CBdba3F5586368f7B`
  - Solana: `2FmW4e5ctmuYcZUUCF4CitcabdLXLKRa4dvjexEjpfZW`
  - Bitcoin: `bc1qvzd4yjkjx0a5fpk0a3akvvxr7umxuu27n2zzv6`

## Verification

- 28 automated checks pass in Brave/Chromium with production-equivalent `_headers`.
- All 16 combinations of 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px in light/dark themes have no horizontal overflow; modal geometry passes.
- 48 browser-rendered QR screenshots decode exactly to the three trusted addresses.
- Keyboard synonym replacement, settings persistence, clipboard feedback, undo, XSS escaping, empty-state isolation, theme persistence and text non-persistence pass.
- CSP, SEO metadata, JSON-LD, favicon, robots, sitemap, console errors and processing network silence pass.
- Representative 1,000, 10,000 and 100,000-character inputs are exercised by the release suite.

## Remaining limitations

- Firefox, WebKit, Safari, physical mobile devices, live response headers and social crawler rendering were not verified. The live read-only probe returned HTTP 200 but showed the maintenance page rather than the application UI.
- Wallet ownership and asset-receiving capability cannot be established by address format or QR decoding alone.
- The dictionary remains intentionally small and rule-based. Broader contextual language quality is a v1.1.0 backlog item.

## Release and rollback

- Previous v1.0.0 archive and backup remain intact.
- New deployable output is `dist/`; the v1.0.1 ZIP contains only its four root files.
- Roll back by uploading `unsloptext-v1.0.0.zip` or the preserved `backups/before-production-2026-11-25/` source through the owner’s normal Cloudflare Pages workflow.
- No commit, push, merge, deploy, DNS change or hosting configuration change was performed for v1.0.1.
