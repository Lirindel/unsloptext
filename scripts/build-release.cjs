const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const hash = text => crypto.createHash('sha256').update(text.replace(/\r\n?/g, '\n')).digest('base64');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const headers = `/*
  Content-Security-Policy: default-src 'none'; script-src 'sha256-${hash(script)}'; style-src 'sha256-${hash(style)}'; font-src data:; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000
  Cache-Control: public, max-age=0, must-revalidate
`;
fs.writeFileSync(path.join(root, '_headers'), headers);
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
for (const name of ['index.html', 'robots.txt', 'sitemap.xml', '_headers', 'og-image.png']) fs.copyFileSync(path.join(root, name), path.join(dist, name));
const actual = fs.readdirSync(dist).sort();
if (actual.join() !== ['_headers', 'index.html', 'og-image.png', 'robots.txt', 'sitemap.xml'].join()) throw Error('Unexpected files in dist: ' + actual);
console.log('Release files prepared; inline script/style CSP hashes generated.');
