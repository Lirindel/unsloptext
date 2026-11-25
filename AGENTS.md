# UnslopText agent instructions

## Scope and structure

- The app is a static, local-first single-page tool. The runtime surface is `index.html`, which contains the markup, inline CSS and inline JavaScript.
- `robots.txt`, `sitemap.xml` and `_headers` are publication metadata. `scripts/build-release.cjs` copies the four deployable files into `dist/` and regenerates CSP hashes. `scripts/verify-release.cjs` runs the browser regression suite.
- `ARCHITECTURE.md`, `PROJECT_STATUS.md`, `GRAPH_REPORT.md` and `RELEASE-REPORT.md` are project context. `screenshots/`, `backups/`, `dist/`, release archives and `graphify-out/` stay out of Git.

## Implementation rules

- Preserve the existing single-file architecture, local processing model and working behavior unless the user explicitly requests a functional change.
- Use plain semantic HTML, CSS variables and small named JavaScript functions. Keep edits targeted. Do not add a framework, bundler, runtime dependency, analytics, external font, ad, API or network call.
- Read `.unslop-ui/taste.md` and apply the official unslop-ui rules to visible copy and decorative surface. Keep U11 icons when they are functional controls, and keep legal, privacy, safety and real-state text. Report anything intentionally kept.
- Preserve accessible names, visible labels, keyboard operation, focus indication, reduced-motion behavior and the current light/dark themes. Do not use `innerHTML` with untrusted text; escape user text before rendering.
- Run `node scripts/build-release.cjs` after changing `index.html`. Review the generated `dist/` file list and CSP hashes before packaging.

## Text processing and privacy

- Text transformations must stay deterministic, local and reversible where the existing UI promises a suggestion. Copy returns plain cleaned text without `<mark>` markup.
- Never store source or cleaned user text. LocalStorage may contain only cleanup and theme preferences. Test that a reload does not restore text.
- Keep processing free of fetch, XHR, external assets and telemetry. Test console errors, network requests and HTML escaping with a hostile input.

## Immutable payment data

Never change, reformat or replace these public wallet addresses without explicit owner direction:

- Base / Arbitrum / Ethereum: `0xF063d02Fb3C36C53b1D9568CBdba3F5586368f7B`
- Solana: `2FmW4e5ctmuYcZUUCF4CitcabdLXLKRa4dvjexEjpfZW`
- Bitcoin: `bc1qvzd4yjkjx0a5fpk0a3akvvxr7umxuu27n2zzv6`

Check that displayed addresses, copied text and QR payloads match these values.

## Testing and release acceptance

- Test real browser viewports at 320, 360, 390, 430 and 768 CSS px in both themes. Confirm no horizontal scroll, clipped controls or modal overflow.
- Test mouse and keyboard flows: empty-state isolation, paste, clear, undo, copy, synonym replacement, settings changes, theme persistence, modal focus trap and Escape.
- Test all three QR codes by decoding browser-rendered images. Check SEO metadata, favicon, robots.txt, sitemap.xml, CSP and security headers.
- A release ZIP contains only `index.html`, `robots.txt`, `sitemap.xml` and `_headers` at its root. Rebuild `dist/`, verify its exact file list, then compute and publish the ZIP SHA-256 in the release report.

## Git and deployment

- Stable branch is `main`; release preparation belongs on `develop` and must be merged, tagged, published or deployed only through the agreed review flow.
- Keep credentials out of files, logs, commits and command arguments. Inspect staged files for secrets before committing.
- Do not configure production deployments, connect GitHub to the live site, publish, change DNS or modify hosting unless the user explicitly asks in a separate task.

## Release management and maintenance

- Use semantic versioning. PATCH fixes behavior without new capability; MINOR adds compatible capability; MAJOR changes compatibility. Never reuse or overwrite a released version.
- Keep development builds, release candidates and approved stable releases visibly distinct. Do not label an untested build stable or create misleading download links.
- For every approved release, keep version metadata, `README.md`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `LATEST_RELEASE.md` and the release report consistent. Build the exact ZIP, record its SHA-256, verify the extracted root and attach the ZIP and checksum file to the GitHub Release only after validation and explicit approval.
- Preserve the previous stable archive for rollback. Update the local Graphify knowledge graph after code or architecture changes and keep generated artifacts out of source and production archives.
- Maintenance pages and archives are separate operational artifacts. They may be prepared and tested locally, but future agents must not activate maintenance, change routing, configure Cloudflare/DNS, or publish a maintenance artifact automatically.
- Reports must identify the stable version, local artifacts and checksums, test results and limitations, plus GitHub URLs only when a release is actually published. Keep technical maintenance instructions in `MAINTENANCE.md`, not in the public-facing maintenance page.

## Public repository and communication boundaries

- The private repository contains source, development tools, internal documentation and audits. The public feedback repository is limited to its README, issue templates and issue-template configuration.
- Never copy source code, prompts, agent instructions, internal reports, architecture maps, Graphify data, unslop-ui configuration, test results or personal information into the public feedback repository.
- Public-facing English must be concise, natural and product-focused. Use sentence-case headings, ordinary terminology and factual privacy statements. Avoid decorative emojis, excessive em dashes, generic marketing language and claims that UnslopText detects authorship or guarantees detector results.
- Describe dictionary entries as writing-style or text-cleanup suggestions. Do not expose internal development tools or conversations in public copy.
- Never make false or unverifiable claims about the product's authorship, development methods, origin, team size, contributors or operating process. Do not imply human-only, AI-assisted or team-based authorship unless the statement is accurate and intentionally approved for that surface.
- Do not invent a founder, team, company history, product origin, testimonial or development story. Keep references to development methods and internal tools out of public copy unless they are accurate, relevant and explicitly approved.
- Feedback links must not include editor contents. Tell users that GitHub issues are public and they must not submit confidential text or personal information. Write access to `Datatorque/unsloptext-feedback` is confirmed, but do not publish changes there without explicit authorization.

## Reproducible local verification

- Development-only test dependencies are declared in `package.json` and locked in `package-lock.json`. Use `npm ci`, then `npm test` or `npm run test:all`.
- Scripts prefer the project-local `node_modules` and retain a temporary-directory fallback only for compatibility with the existing workstation. Do not put dependencies, browsers, test results or screenshots in production archives.

## Graphify and efficient context

- Graphify is optional local context tooling. Prefer `graphify query` for focused questions after a graph exists; do not upload project data to Graphify Cloud without explicit authorization.
- Exclude backups, screenshots, archives, fonts and generated release files through `.graphifyignore`. Keep the lightweight `GRAPH_REPORT.md` as the reviewable project map.
- Inspect only the files relevant to the requested change, reuse the existing scripts, and avoid rereading large generated outputs.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
