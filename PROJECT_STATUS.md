# Project status

Updated: 2026-11-25

## Current state

UnslopText v1.0.1 remains the approved stable application release. It is published on GitHub at [the v1.0.1 release](https://github.com/Lirindel/unsloptext/releases/tag/v1.0.1), while the v1.0.2-rc.1 work is local and uncommitted on `develop`. The production domain is configured and reachable at [unsloptext.com](https://unsloptext.com/); the current read-only probe returns the existing maintenance page, so no claim is made that the v1.0.1 app is currently being served there.

The separate maintenance page and archive were prepared and verified locally in this task. They were not activated, committed, pushed, published as a GitHub Release, or connected to routing.

A complete pre-change backup for the v1.0.2 work is preserved at `backups/before-v1.0.2-2026-11-25/`. The prior v1.0.1 archive, checksum and release report remain unchanged.

## Confirmed decisions

- No new framework, runtime dependency, analytics, advertising, API or external font request was added.
- LocalStorage stores only cleanup/theme preferences. Source, result and undo history are not persisted.
- Rule-based cleanup preserves content rather than paraphrasing. Markdown formatting is removed by explicit line-aware rules; highlighted vocabulary is a suggestion, not an AI detector.
- The v1.0.2 candidate uses mapped cleanup stages for exact synonym occurrence replacement, idempotent repeated cleanup, correction-run counting, NBSP conversion, line-break-safe punctuation and fenced-code preservation.
- The candidate dictionary contains exactly 60 reviewed writing-style expressions, sorted by phrase length before matching. Alternatives remain explicitly user-controlled.
- The footer uses the approved local-processing statement and links to the separate public feedback issue tracker without sending editor content. Local issue-template candidates are in `feedback-templates/`; no write access to the public repository was available.
- Public wallet addresses remain unchanged:
  - EVM: `0xF063d02Fb3C36C53b1D9568CBdba3F5586368f7B`
  - Solana: `2FmW4e5ctmuYcZUUCF4CitcabdLXLKRa4dvjexEjpfZW`
  - Bitcoin: `bc1qvzd4yjkjx0a5fpk0a3akvvxr7umxuu27n2zzv6`

## Verification

- v1.0.1 release suite: 32 automated checks passed in Brave/Chromium with production-equivalent `_headers`; 0 failed and 0 skipped.
- v1.0.1 responsive coverage: 16 light/dark combinations across 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px; no horizontal overflow and modal geometry passed.
- v1.0.1 QR coverage: 48 browser-rendered cases decoded exactly to the three immutable addresses.
- v1.0.2-rc.1 release suite: 59 automated checks passed in Brave/Chromium with production-equivalent `_headers`; 0 failed and 0 skipped.
- v1.0.2-rc.1 responsive coverage: 16 light/dark combinations across 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px; no horizontal overflow, clipping or modal overflow.
- v1.0.2-rc.1 QR coverage: 48 browser-rendered cases decoded exactly to the three immutable addresses. Screenshots and `before-after.png` are in `screenshots/release-v1.0.2/`.
- v1.0.2-rc.1 performance samples (ms, browser fill-to-render, final local run): ordinary 1k/10k/50k/100k = 11/36/432/1783; dictionary-heavy = 42/61/314/1423. The prior ordinary 100k baseline was approximately 1991 ms.
- The release workflow is reproducible with project-local development dependencies in `package.json` and `package-lock.json`; `npm ci` followed by `npm test` passed.
- Maintenance suite: 93 checks passed for each source and extracted archive copy across 320, 390, 768, 1440 and 1920 CSS px in both themes. It covered overflow, contrast, embedded fonts, CSP, keyboard activation, reload behavior, console errors and external-request silence.
- Visual maintenance evidence is in `screenshots/maintenance/`; the before/after image compares the captured live maintenance response with the prepared page.

## Remaining limitations

- Firefox, WebKit, Safari, physical mobile devices, live response headers and social crawler rendering were not verified.
- The current live read-only probe returned HTTP 200 with maintenance text rather than the application UI; HTTP 503 and `Retry-After` still require manual hosting or edge configuration.
- Wallet ownership and asset-receiving capability cannot be established by address format or QR decoding alone.
- The dictionary remains intentionally small and rule-based. Broader contextual language quality is a v1.1.0 backlog item.
- The candidate source `index.html` is 131,772 bytes (the embedded licensed fonts dominate the file); correctness and font quality were retained rather than removing the required typefaces. This is above the approximate 120 KB target and should be revisited before a future size-focused release.

## Release and rollback

- Current stable release: v1.0.1. See [LATEST_RELEASE.md](LATEST_RELEASE.md) for the release URL, direct ZIP URL and checksum.
- Local candidate artifacts are `unsloptext-v1.0.2.zip` and `unsloptext-v1.0.2.sha256`. They are not stable downloads and have no public release URL.
- Previous v1.0.0 archive and backup remain intact.
- The v1.0.1 ZIP contains only its four root files. Roll back by uploading `unsloptext-v1.0.0.zip` or restoring the preserved backup through the owner’s normal Cloudflare Pages workflow.
- Maintenance instructions and local artifact checksums are in [MAINTENANCE.md](MAINTENANCE.md). No maintenance activation or publication was performed in the current task.
