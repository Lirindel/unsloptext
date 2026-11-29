'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const files = process.argv.slice(2);
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const style = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '';
  const script = (html.match(/<script>([\s\S]*?)<\/script>/) || [])[1] || '';
  const hash = (value) => `sha256-${crypto.createHash('sha256').update(value, 'utf8').digest('base64')}`;
  console.log(`${path.basename(path.dirname(file))} style ${hash(style)}`);
  console.log(`${path.basename(path.dirname(file))} script ${hash(script)}`);
}
