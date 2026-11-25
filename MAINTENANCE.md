# Maintenance page procedure

The maintenance page is a separate, manually activated operational artifact. It does not change the application, release ZIP, DNS or hosting configuration by itself.

## Local artifact

- Source: `D:\Projects\text-unslop\maintenance\index.html` and `maintenance\_headers`
- Archive: `D:\Projects\text-unslop\unsloptext-maintenance.zip`
- Checksum: `D:\Projects\text-unslop\unsloptext-maintenance.sha256`
- GitHub Release ZIP: [unsloptext-maintenance.zip](https://github.com/Lirindel/unsloptext/releases/download/v1.0.2/unsloptext-maintenance.zip)
- GitHub Release checksum: [unsloptext-maintenance.sha256](https://github.com/Lirindel/unsloptext/releases/download/v1.0.2/unsloptext-maintenance.sha256)
- SHA-256: `3293074ef5eb33c48c260eb50b7c241fdcdbcc2a304752049fbef56f734a128b`
- Contents: exactly `index.html` and `_headers` at the archive root
- Screenshots: `D:\Projects\text-unslop\screenshots\maintenance\`

The archive was checked after extraction in Brave/Chromium at 320, 390, 768, 1440 and 1920 CSS px in light and dark themes. It has no external runtime dependencies, analytics, tracking, repository links or release links.

## Manual activation

1. Confirm the owner-approved maintenance window and keep the current v1.0.2 production ZIP available for rollback.
2. Extract `unsloptext-maintenance.zip` and upload `index.html` and `_headers` to the existing static hosting target using the normal owner-controlled workflow.
3. Configure the hosting or edge layer to return HTTP `503 Service Unavailable` with `Retry-After: 3600` while maintenance is active. The `_headers` file documents the intended security and cache headers, but a static file alone cannot change the HTTP status code on every host.
4. Verify the response status, headers, page title, button reload and both themes from the public URL.

Do not rely on `noindex` as the primary maintenance mechanism. Search-indexing behavior should be reviewed separately if a maintenance window is long enough for crawlers to revisit the URL.

## Restore the application

1. Remove or bypass the maintenance response and restore the approved v1.0.2 four-file production ZIP through the same hosting workflow.
2. Confirm that the application response is `200`, the canonical URL and SEO files are present, and browser smoke tests pass.
3. Keep the maintenance archive and the previous v1.0.0 archive unchanged for audit and rollback.

There is no automatic maintenance activation, Cloudflare/DNS change, routing rule or deployment hook in this repository. Any activation or restoration requires explicit owner action.
