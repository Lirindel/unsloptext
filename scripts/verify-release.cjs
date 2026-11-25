const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const releaseRoot = process.env.RELEASE_ROOT ? path.resolve(process.env.RELEASE_ROOT) : path.join(root, 'dist');
const dependencyRoots = [path.join(root, 'node_modules'), path.join(process.env.TEMP || '', 'text-unslop-qr-generator', 'node_modules')];
const deps = dependencyRoots.find(candidate => fs.existsSync(path.join(candidate, 'playwright-core', 'package.json')));
if (!deps) throw new Error('Test dependencies are missing. Run npm ci.');
const { chromium } = require(path.join(deps, 'playwright-core'));
const { PNG } = require(path.join(deps, 'pngjs'));
const ZX = require(path.join(deps, '@zxing/library'));
const out = path.join(root, 'screenshots', 'release-v1.0.2');
fs.mkdirSync(out, { recursive: true });
const wallets = {
  base: '0xF063d02Fb3C36C53b1D9568CBdba3F5586368f7B',
  solana: '2FmW4e5ctmuYcZUUCF4CitcabdLXLKRa4dvjexEjpfZW',
  bitcoin: 'bc1qvzd4yjkjx0a5fpk0a3akvvxr7umxuu27n2zzv6'
};
const headers = Object.fromEntries(fs.readFileSync(path.join(releaseRoot, '_headers'), 'utf8').split(/\r?\n/).filter(line => line.startsWith('  ')).map(line => { const i = line.indexOf(':'); return [line.slice(0, i).trim(), line.slice(i + 1).trim()]; }));
const report = { release: 'v1.0.2-rc.1', checks: [], viewports: [], qr: [], contrast: [], errors: [], requestsAfterLoad: [], performance: {}, screenshots: [] };
const check = (name, value) => { assert.ok(value, name); report.checks.push({ name, status: 'PASS' }); };
function decode(buffer) {
  const p = PNG.sync.read(buffer); const pixels = new Uint8ClampedArray(p.width * p.height);
  for (let i = 0; i < pixels.length; i += 1) pixels[i] = (p.data[i * 4] + p.data[i * 4 + 1] + p.data[i * 4 + 2]) / 3;
  try { return new ZX.MultiFormatReader().decode(new ZX.BinaryBitmap(new ZX.HybridBinarizer(new ZX.RGBLuminanceSource(pixels, p.width, p.height)))).getText(); }
  catch (_) { const fallback = require(path.join(deps, 'jsqr'))(new Uint8ClampedArray(p.data), p.width, p.height); assert.ok(fallback, 'QR decode failed in both readers'); return fallback.data; }
}
function contrastRatio(foreground, background) {
  const parse = value => (value.match(/[\d.]+/g) || []).slice(0, 3).map(Number).map(channel => { const c = channel / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  const luminance = value => { const rgb = parse(value); return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722; };
  const a = luminance(foreground), b = luminance(background); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}
function writeComparison(beforePath, afterPath, outputPath) {
  if (!beforePath || !fs.existsSync(beforePath)) return false;
  const before = PNG.sync.read(fs.readFileSync(beforePath)); const after = PNG.sync.read(fs.readFileSync(afterPath));
  const combined = new PNG({ width: before.width + after.width, height: Math.max(before.height, after.height) });
  PNG.bitblt(before, combined, 0, 0, before.width, before.height, 0, 0); PNG.bitblt(after, combined, 0, 0, after.width, after.height, before.width, 0);
  fs.writeFileSync(outputPath, PNG.sync.write(combined)); return true;
}
function serverForDist() {
  return http.createServer((req, res) => {
    const name = decodeURIComponent(req.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]).slice(1);
    if (!['index.html', 'robots.txt', 'sitemap.xml', '_headers'].includes(name)) { res.writeHead(404); res.end(); return; }
    const type = name === 'index.html' ? 'text/html; charset=utf-8' : name === 'sitemap.xml' ? 'application/xml' : 'text/plain; charset=utf-8';
    res.writeHead(200, { ...headers, 'Content-Type': type }); res.end(fs.readFileSync(path.join(releaseRoot, name)));
  });
}
async function main() {
  const server = serverForDist(); await new Promise(resolve => server.listen(4174, '127.0.0.1', resolve));
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, permissions: ['clipboard-read', 'clipboard-write'], deviceScaleFactor: 1, colorScheme: 'light' });
    const page = await context.newPage(); const errors = []; const requests = [];
    page.on('pageerror', error => errors.push(String(error))); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); }); page.on('request', request => requests.push(request.url()));
    await page.goto('http://127.0.0.1:4174/', { waitUntil: 'networkidle' }); const loadedRequests = requests.length;
    check('First visit starts empty', await page.locator('#sourceText').inputValue() === '');
    check('Copy is disabled for empty input', await page.locator('#copyButton').isDisabled());
    check('Required heading', await page.locator('h1').textContent() === 'Clean copied text');
    check('Try example is removed', await page.getByText('Try example', { exact: true }).count() === 0);
    check('Exact placeholder', await page.locator('#sourceText').getAttribute('placeholder') === 'Paste your text here...\n\n**Project update**\n\nOur team needs to delve into the latest results — and prepare a clear response.');
    check('Toolbars expose icon controls', await page.locator('#pasteButton').getAttribute('aria-label') === 'Paste from clipboard' && await page.locator('#clearButton').getAttribute('aria-label') === 'Clear text' && await page.locator('#copyButton').getAttribute('aria-label') === 'Copy cleaned text');
    check('Embedded fonts are available', await page.evaluate(() => document.fonts.check('16px "Plus Jakarta Sans"') && document.fonts.check('12px "JetBrains Mono"')));

    const sample = '# Project update\n\nOur team needs to delve into the latest results — and prepare a clear response.\n\nUse **clear** language, [source](https://example.com), and `npm run test`.';
    await page.locator('#sourceText').fill('### **one** — two');
    await page.waitForFunction(() => document.getElementById('sourceWords').textContent === '2');
    check('Punctuation symbols are not counted as words', await page.locator('#sourceWords').textContent() === '2');
    await page.locator('#sourceText').fill(sample);
    check('Markdown and punctuation produce plain output', (await page.locator('#resultContent').innerText()).includes('Project update') && !(await page.locator('#resultContent').innerText()).includes('**') && (await page.locator('#resultContent').innerText()).includes('https://example.com'));
    check('Stylistic suggestion stat is visible', Number(await page.locator('#suggestionCount').textContent()) === 1);
    await page.locator('.buzzword[data-word="delve"]').press('Enter'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    check('Keyboard synonym replacement targets the occurrence', (await page.locator('#sourceText').inputValue()).includes('examine'));
    for (const key of ['invisible', 'punctuation', 'markdown', 'buzzwords']) { const input = page.locator(`[data-setting="${key}"]`); await input.press('Space'); await input.press('Space'); }
    check('Synonym persists when cleanup settings change', (await page.locator('#sourceText').inputValue()).includes('examine') && (await page.locator('#resultContent').innerText()).includes('examine'));
    await page.locator('#sourceText').fill('delve tapestry delve');
    await page.locator('.buzzword[data-word="delve"]').nth(1).click(); await page.getByRole('menuitem').first().click();
    check('Repeated mixed expressions replace the selected occurrence', await page.locator('#sourceText').inputValue() === 'delve tapestry explore');
    await page.locator('#sourceText').fill('## delve'); await page.locator('.buzzword[data-word="delve"]').click(); await page.getByRole('menuitem').first().click();
    check('Synonym replacement maps cleaned text back to source', await page.locator('#sourceText').inputValue() === '## explore');
    const idempotencySample = '## Café\u0301 👩‍💻\n\n> Quote — line\n\n- **one**\n\n| A | B |\n| --- | --- |\n| x | y |\n\n```js\nconst value = "keep — this";\n```';
    const settingKeys = ['invisible', 'punctuation', 'markdown', 'buzzwords'];
    const setSetting = async (key, value) => page.locator(`[data-setting="${key}"]`).evaluate((input, next) => { if (input.checked !== next) { input.checked = next; input.dispatchEvent(new Event('change', { bubbles: true })); } }, value);
    for (let mask = 0; mask < 16; mask += 1) {
      for (let index = 0; index < settingKeys.length; index += 1) await setSetting(settingKeys[index], Boolean(mask & (1 << index)));
      await page.locator('#sourceText').fill(idempotencySample);
      const firstPass = await page.locator('#resultContent').textContent();
      await page.locator('#sourceText').fill(firstPass);
      const secondPass = await page.locator('#resultContent').textContent();
      check(`Idempotent cleanup settings mask ${mask}`, firstPass === secondPass);
    }
    for (const key of settingKeys) await setSetting(key, true);
    await page.locator('#sourceText').fill('one —\ntwo\n```js\nconst value = "keep — this";\n```\nCafe\u0301\u00A0👩‍💻');
    const unicodeOutput = await page.locator('#resultContent').textContent();
    check('Em dash cleanup preserves line breaks', unicodeOutput.includes('one - \ntwo'));
    check('Fenced code contents remain unchanged', unicodeOutput.includes('const value = "keep — this";'));
    check('Unicode combining marks, ZWJ and NBSP handling are correct', unicodeOutput.includes('Cafe\u0301 👩‍💻') && !unicodeOutput.includes('\u00A0'));
    await page.locator('#sourceText').fill('alpha — beta'); check('Correction count treats an em dash change as one run', await page.locator('#correctionCount').textContent() === '1');
    await page.locator('#sourceText').fill('**alpha** **beta**'); check('Correction count treats separate formatting runs consistently', await page.locator('#correctionCount').textContent() === '2');
    await page.locator('#copyButton').click(); await page.waitForTimeout(50);
    check('Copy success feedback appears', await page.locator('#toast').textContent() === 'Copied');
    const copied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n'); check('Copied output is plain cleaned text', copied === await page.locator('#resultContent').textContent());
    await page.locator('#clearButton').click(); check('Clear leaves zero counters', await page.locator('#sourceWords').textContent() === '0' && await page.locator('#resultChars').textContent() === '0');
    await page.locator('#undoButton').click(); check('Clear has in-memory undo', await page.locator('#sourceText').inputValue() === '**alpha** **beta**');
    await page.evaluate(() => navigator.clipboard.writeText('Pasted user text')); await page.locator('#clearButton').click(); await page.locator('#pasteButton').click(); await page.waitForTimeout(50);
    check('Paste feedback appears', (await page.locator('#sourceText').inputValue()) === 'Pasted user text' && await page.locator('#toast').textContent() === 'Pasted from clipboard');
    await page.locator('#sourceText').fill('latest copy state'); await page.locator('#copyButton').click(); await page.waitForTimeout(50);
    check('Copy reads the latest processed state', (await page.evaluate(() => navigator.clipboard.readText())) === await page.locator('#resultContent').textContent());
    await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('clipboard blocked'); }; document.execCommand = () => false; }); await page.locator('#copyButton').click(); await page.waitForTimeout(50);
    check('Clipboard failure is reported without a network fallback', await page.locator('#toast').textContent() === 'Copy was unavailable');
    check('Processing does not create network requests', requests.slice(loadedRequests).length === 0);
    await page.reload();
    await page.locator('#sourceText').fill('<img src=x onerror=alert(1)><script>alert(1)</script>'); check('Untrusted input is escaped', await page.locator('#resultContent img, #resultContent script').count() === 0); await page.locator('#clearButton').click();

    await page.locator('#themeButton').click(); await page.reload(); check('Explicit theme persists and text does not', await page.locator('html').getAttribute('data-theme') === 'dark' && await page.locator('#sourceText').inputValue() === ''); await page.locator('#themeButton').click();
    const systemContext = await browser.newContext({ viewport: { width: 1024, height: 800 }, colorScheme: 'dark' }); const systemPage = await systemContext.newPage(); await systemPage.goto('http://127.0.0.1:4174/', { waitUntil: 'networkidle' }); check('System preference applies without an explicit theme', await systemPage.locator('html').getAttribute('data-theme') === 'dark'); await systemContext.close();
    check('Interactive controls have accessible names', await page.locator('button').evaluateAll(buttons => buttons.every(button => (button.getAttribute('aria-label') || button.textContent || '').trim().length > 0)));
    check('Privacy statement uses the approved wording', await page.locator('footer').getByText('Text is processed locally in your browser and never sent to any server.', { exact: true }).count() === 1);
    check('Feedback link is public, explicit and privacy-preserving', await page.locator('footer a').getAttribute('href') === 'https://github.com/Datatorque/unsloptext-feedback/issues/new' && await page.locator('footer a').getAttribute('target') === '_blank' && await page.locator('footer a').getAttribute('rel') === 'noopener noreferrer');
    await page.locator('#cryptoButton').click(); for (let i = 0; i < 8; i += 1) { await page.keyboard.press('Tab'); assert.ok(await page.locator('#cryptoDialog').evaluate(dialog => dialog.contains(document.activeElement))); } await page.keyboard.press('Escape'); check('Tip dialog traps keyboard focus and closes with Escape', await page.locator('#cryptoDialog').evaluate(dialog => !dialog.open && document.activeElement.id === 'cryptoButton'));
    const measureInput = async text => { const started = performance.now(); await page.locator('#sourceText').fill(text); await page.waitForFunction(expected => document.getElementById('sourceChars').textContent === String(expected), text.length); return Math.round(performance.now() - started); };
    const performanceSamples = { ordinary: {}, dictionaryHeavy: {} };
    for (const size of [1000, 10000, 50000, 100000]) performanceSamples.ordinary[size] = await measureInput(('Project update with meaningful content. '.repeat(Math.ceil(size / 40))).slice(0, size));
    for (const size of [1000, 10000, 50000, 100000]) performanceSamples.dictionaryHeavy[size] = await measureInput((('It is worth noting that the majority of teams make use of a wide range of tools. Moreover, therefore, delve into the context. ').repeat(Math.ceil(size / 115))).slice(0, size));
    await page.locator('#sourceText').fill(sample); report.performance = performanceSamples;
    check('Representative long documents remain responsive', [...Object.values(performanceSamples.ordinary), ...Object.values(performanceSamples.dictionaryHeavy)].every(milliseconds => milliseconds < 2500));
    await page.locator('#sourceText').fill(sample);
    for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      for (const theme of ['light', 'dark']) {
        if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#themeButton').click();
        const overflow = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: innerWidth, outside: [...document.querySelectorAll('header *, main *, footer *')].filter(element => { const rect = element.getBoundingClientRect(); return rect.width && (rect.right > innerWidth + 1 || rect.left < -1); }).map(element => element.id || element.className) }));
        assert.equal(overflow.scroll, width, `horizontal overflow at ${width}/${theme}: ${JSON.stringify(overflow)}`); assert.deepEqual(overflow.outside, [], `clipped element at ${width}/${theme}`);
        await page.locator('#cryptoButton').click();
        for (const [key, address] of Object.entries(wallets)) {
          await page.locator(`.qr-toggle[data-wallet="${key}"]`).click(); await page.waitForTimeout(230);
          const geometry = await page.locator('#cryptoDialog').evaluate(dialog => ({ width: dialog.clientWidth, scrollWidth: dialog.scrollWidth, height: dialog.getBoundingClientRect().height, viewport: innerHeight })); assert.ok(geometry.scrollWidth <= geometry.width + 1 && geometry.height <= geometry.viewport, `modal overflow at ${width}/${theme}`);
          assert.equal(decode(await page.locator(`#qr-${key} svg`).screenshot()), address, `QR mismatch ${key}/${theme}`); await page.locator(`.qr-toggle[data-wallet="${key}"]`).click(); report.qr.push({ width, theme, key, decoded: address });
        }
        await page.keyboard.press('Escape'); report.viewports.push({ width, theme, overflow: false, modalFits: true });
      }
    }
    check('Responsive and modal checks', report.viewports.length === 16 && report.qr.length === 48);

    await page.setViewportSize({ width: 1440, height: 1100 });
    const settleScreenshot = async () => { await page.evaluate(() => document.activeElement?.blur()); await page.mouse.move(2, 2); await page.waitForTimeout(1900); };
    for (const theme of ['light', 'dark']) {
      if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#themeButton').click(); await page.locator('#clearButton').click();
      await settleScreenshot();
      await page.screenshot({ path: path.join(out, theme === 'light' ? '01-desktop-light-empty.png' : '02-desktop-dark-empty.png'), fullPage: true }); await page.locator('#sourceText').fill(sample); await settleScreenshot(); await page.screenshot({ path: path.join(out, theme === 'light' ? '03-desktop-light-filled.png' : '04-desktop-dark-filled.png'), fullPage: true });
      const captureQr = async (key, filename) => { const toggle = page.locator(`.qr-toggle[data-wallet="${key}"]`); await toggle.click(); await page.waitForTimeout(280); await page.screenshot({ path: path.join(out, filename), fullPage: true }); await toggle.click(); await page.waitForTimeout(80); };
      if (theme === 'light') {
        await page.locator('.buzzword[data-word="delve"]').click(); await page.screenshot({ path: path.join(out, '07-synonym-popover.png'), fullPage: true }); await page.keyboard.press('Escape'); await page.locator('#cryptoButton').click(); await page.screenshot({ path: path.join(out, '08-tip-modal.png'), fullPage: true }); await captureQr('base', '09-crypto-qr-light.png'); await captureQr('solana', '12-crypto-qr-solana-light.png'); await captureQr('bitcoin', '13-crypto-qr-bitcoin-light.png'); await page.keyboard.press('Escape'); await page.locator('#copyButton').click(); await page.screenshot({ path: path.join(out, '11-copy-success.png'), fullPage: true });
      } else { await page.locator('#cryptoButton').click(); await captureQr('base', '10-crypto-qr-dark.png'); await captureQr('solana', '14-crypto-qr-solana-dark.png'); await captureQr('bitcoin', '15-crypto-qr-bitcoin-dark.png'); await page.keyboard.press('Escape'); }
      report.screenshots.push(theme);
    }
    await page.setViewportSize({ width: 390, height: 844 }); for (const theme of ['light', 'dark']) { if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#themeButton').click(); await settleScreenshot(); await page.screenshot({ path: path.join(out, theme === 'light' ? '05-mobile-390-light.png' : '06-mobile-390-dark.png'), fullPage: true }); }

    await page.setViewportSize({ width: 1440, height: 1100 });
    for (const theme of ['light', 'dark']) {
      if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#themeButton').click();
      await page.mouse.move(2, 2); await page.waitForTimeout(30);
      const contrast = await page.evaluate(() => ['.intro-copy', '.wallet-address', '.wallet-qr-note', '.buzzword'].map(selector => { const element = document.querySelector(selector); let parent = element; let background = 'rgb(255, 255, 255)'; while (parent) { const value = getComputedStyle(parent).backgroundColor; if (value !== 'rgba(0, 0, 0, 0)') { background = value; break; } parent = parent.parentElement; } return { selector, foreground: getComputedStyle(element).color, background }; }));
      const ratios = contrast.map(item => ({ ...item, ratio: contrastRatio(item.foreground, item.background) })); ratios.forEach(item => assert.ok(item.ratio >= 4.5, `${theme} contrast ${JSON.stringify(item)}`)); report.contrast.push({ theme, ratios });
    }
    check('SEO title', await page.title() === 'UnslopText — Clean AI Text, Invisible Characters & Formatting'); check('Canonical and Open Graph', await page.locator('link[rel="canonical"]').getAttribute('href') === 'https://unsloptext.com/' && await page.locator('meta[property="og:title"]').getAttribute('content')); check('Twitter card metadata', await page.locator('meta[name="twitter:card"]').getAttribute('content') === 'summary'); check('Schema.org WebApplication', await page.locator('script[type="application/ld+json"]').textContent().then(text => { const data = JSON.parse(text); return data['@type'] === 'WebApplication' && data.offers.price === '0' && data.offers.priceCurrency === 'USD'; })); check('Favicon, robots and sitemap', (await page.locator('link[rel="icon"]').getAttribute('href')).startsWith('data:image/svg+xml') && (await page.request.get('http://127.0.0.1:4174/robots.txt')).ok() && (await page.request.get('http://127.0.0.1:4174/sitemap.xml')).ok()); check('Security headers are present', headers['Content-Security-Policy'].includes('font-src data:') && headers['X-Frame-Options'] === 'DENY' && headers['X-Content-Type-Options'] === 'nosniff'); check('No browser errors or CSP violations', errors.length === 0);
    report.errors = errors; report.requestsAfterLoad = requests.slice(loadedRequests); report.summary = { passed: report.checks.length, failed: 0, skipped: 0, unverified: ['Firefox', 'WebKit', 'physical mobile devices', 'live response headers and social crawler rendering'] };
    const before = [path.join(root, 'screenshots', 'release-v1.0.1', '03-desktop-light-filled.png'), path.join(root, 'screenshots', 'release-v1.0.0', 'desktop-light.png'), path.join(root, 'screenshots', 'final', 'desktop-light-filled.png')].find(fs.existsSync); report.screenshots.push({ comparison: writeComparison(before, path.join(out, '03-desktop-light-filled.png'), path.join(out, 'before-after.png')) });
    fs.writeFileSync(path.join(root, 'release-test-results.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
  } catch (error) { report.summary = { passed: report.checks.length, failed: 1, skipped: 0, unverified: [] }; fs.writeFileSync(path.join(root, 'release-test-results.json'), JSON.stringify({ ...report, failure: String(error.stack || error) }, null, 2)); throw error; }
  finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
}
main().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
