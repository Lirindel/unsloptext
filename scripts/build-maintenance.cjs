const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const maintenance = path.join(root, 'maintenance');
const htmlPath = path.join(maintenance, 'index.html');
const headersPath = path.join(maintenance, '_headers');

const html = fs.readFileSync(htmlPath, 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
if (!scriptMatch || !styleMatch) throw new Error('Maintenance page must contain one inline script and one inline style block.');

const sha256 = value => crypto.createHash('sha256').update(value.replace(/\r\n?/g, '\n')).digest('base64');
const headers = `/*
  Content-Security-Policy: default-src 'none'; script-src 'sha256-${sha256(scriptMatch[1])}'; style-src 'sha256-${sha256(styleMatch[1])}'; font-src data:; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000
  Cache-Control: no-store, max-age=0
  Retry-After: 3600
`;

fs.writeFileSync(headersPath, headers, 'utf8');
const actual = fs.readdirSync(maintenance).sort();
const expected = ['_headers', 'index.html'];
if (actual.join() !== expected.join()) throw new Error(`Unexpected maintenance files: ${actual.join(', ')}`);
console.log(`Maintenance headers generated with CSP hashes. Files: ${actual.join(', ')}`);
