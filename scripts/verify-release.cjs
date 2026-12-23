const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const releaseRoot = process.env.RELEASE_ROOT ? path.resolve(process.env.RELEASE_ROOT) : path.join(root, 'dist');
const dependencyRoots = [path.join(root, 'node_modules'), path.join(process.env.TEMP || '', 'text-unslop-qr-generator', 'node_modules')];
const deps = dependencyRoots.find(candidate => fs.existsSync(path.join(candidate, 'playwright', 'package.json')) || fs.existsSync(path.join(candidate, 'playwright-core', 'package.json')));
if (!deps) throw new Error('Test dependencies are missing. Run npm ci.');
const playwrightModule = fs.existsSync(path.join(deps, 'playwright', 'package.json')) ? 'playwright' : 'playwright-core';
const { chromium } = require(path.join(deps, playwrightModule));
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
const report = { release: 'v1.0.2', checks: [], viewports: [], qr: [], contrast: [], errors: [], requestsAfterLoad: [], performance: {}, screenshots: [] };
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
function launchBrowser() {
  const configured = process.env.BROWSER_EXECUTABLE_PATH || process.env.CHROME_PATH;
  const standard = typeof chromium.executablePath === 'function' ? chromium.executablePath() : '';
  const executablePath = configured || (standard && fs.existsSync(standard) ? standard : '');
  if (!executablePath && playwrightModule === 'playwright-core') throw new Error('No browser executable found. Set BROWSER_EXECUTABLE_PATH or install a standard Playwright browser with `npx playwright install chromium`.');
  return chromium.launch({ ...(executablePath ? { executablePath } : {}), headless: true });
}
function serverForDist() {
  return http.createServer((req, res) => {
    const name = decodeURIComponent(req.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]).slice(1);
    if (!['index.html', 'robots.txt', 'sitemap.xml', '_headers', 'og-image.png'].includes(name)) { res.writeHead(404); res.end(); return; }
    const type = name === 'index.html' ? 'text/html; charset=utf-8' : name === 'sitemap.xml' ? 'application/xml' : name === 'og-image.png' ? 'image/png' : 'text/plain; charset=utf-8';
    res.writeHead(200, { ...headers, 'Content-Type': type }); res.end(fs.readFileSync(path.join(releaseRoot, name)));
  });
}
async function main() {
  const server = serverForDist(); await new Promise(resolve => server.listen(4174, '127.0.0.1', resolve));
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, permissions: ['clipboard-read', 'clipboard-write'], deviceScaleFactor: 1, colorScheme: 'light' });
    const page = await context.newPage(); const errors = []; const requests = [];
    page.on('pageerror', error => errors.push(String(error))); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); }); page.on('request', request => requests.push(request.url()));
    await page.goto('http://127.0.0.1:4174/', { waitUntil: 'networkidle' }); const loadedRequests = requests.length;
    const fillSource = async value => { await page.locator('#sourceText').fill(value); await page.waitForTimeout(180); };
    check('First visit starts empty', await page.locator('#sourceText').inputValue() === '');
    check('Copy is disabled for empty input', await page.locator('#copyButton').isDisabled());
    check('Required heading', await page.locator('h1').textContent() === 'Clean copied text');
    check('Try example is removed', await page.getByText('Try example', { exact: true }).count() === 0);
    check('Exact placeholder', await page.locator('#sourceText').getAttribute('placeholder') === 'Paste your text here...\n\n**Project update**\n\nOur team needs to delve into the latest results — and prepare a clear response.');
    check('Toolbars expose icon controls', await page.locator('#pasteButton').getAttribute('aria-label') === 'Paste from clipboard' && await page.locator('#clearButton').getAttribute('aria-label') === 'Clear text' && await page.locator('#copyButton').getAttribute('aria-label') === 'Copy cleaned text');
    check('Embedded fonts are available', await page.evaluate(() => document.fonts.check('16px "Plus Jakarta Sans"') && document.fonts.check('12px "JetBrains Mono"')));

    const sample = '# Project update\n\nOur team needs to delve into the latest results — and prepare a clear response.\n\nUse **clear** language, [source](https://example.com), and `npm run test`.';
    await fillSource('### **one** — two');
    await page.waitForFunction(() => document.getElementById('sourceWords').textContent === '2');
    check('Punctuation symbols are not counted as words', await page.locator('#sourceWords').textContent() === '2');
    await fillSource(sample);
    check('Markdown and punctuation produce plain output', (await page.locator('#resultContent').innerText()).includes('Project update') && !(await page.locator('#resultContent').innerText()).includes('**') && (await page.locator('#resultContent').innerText()).includes('https://example.com'));
    check('Stylistic suggestion stat is visible', Number(await page.locator('#suggestionCount').textContent()) === 1);
    await page.locator('.buzzword[data-word="delve"]').press('Enter'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    check('Keyboard synonym replacement targets the occurrence', (await page.locator('#sourceText').inputValue()).includes('examine'));
    for (const key of ['invisible', 'punctuation', 'markdown', 'buzzwords']) { const input = page.locator(`[data-setting="${key}"]`); await input.press('Space'); await input.press('Space'); }
    check('Synonym persists when cleanup settings change', (await page.locator('#sourceText').inputValue()).includes('examine') && (await page.locator('#resultContent').innerText()).includes('examine'));
    await fillSource('delve tapestry delve');
    await page.locator('.buzzword[data-word="delve"]').nth(1).click(); await page.getByRole('menuitem').first().click();
    check('Repeated mixed expressions replace the selected occurrence', await page.locator('#sourceText').inputValue() === 'delve tapestry explore');
    await fillSource('## delve'); await page.locator('.buzzword[data-word="delve"]').click(); await page.getByRole('menuitem').first().click();
    check('Synonym replacement maps cleaned text back to source', await page.locator('#sourceText').inputValue() === '## explore');
    const idempotencySample = '## Café\u0301 👩‍💻\n\n> Quote — line\n\n- **one**\n\n| A | B |\n| --- | --- |\n| x | y |\n\n```js\nconst value = "keep — this";\n```';
    const settingKeys = ['invisible', 'punctuation', 'markdown', 'buzzwords'];
    const setSetting = async (key, value) => page.locator(`[data-setting="${key}"]`).evaluate((input, next) => { if (input.checked !== next) { input.checked = next; input.dispatchEvent(new Event('change', { bubbles: true })); } }, value);
    for (let mask = 0; mask < 16; mask += 1) {
      for (let index = 0; index < settingKeys.length; index += 1) await setSetting(settingKeys[index], Boolean(mask & (1 << index)));
      await fillSource(idempotencySample);
      const firstPass = await page.locator('#resultContent').textContent();
      await fillSource(firstPass);
      const secondPass = await page.locator('#resultContent').textContent();
      check(`Idempotent cleanup settings mask ${mask}`, firstPass === secondPass);
    }
    const markdownRegressionSample = '> > Example text\n### ## Heading\n- * 1. List item\n> > ### - **Mixed marker**';
    const markdownRegressionExpected = 'Example text\nHeading\nList item\nMixed marker';
    for (let mask = 0; mask < 16; mask += 1) {
      for (let index = 0; index < settingKeys.length; index += 1) await setSetting(settingKeys[index], Boolean(mask & (1 << index)));
      await fillSource(markdownRegressionSample);
      const firstPass = await page.locator('#resultContent').textContent();
      await fillSource(firstPass);
      const secondPass = await page.locator('#resultContent').textContent();
      check(`Nested Markdown idempotency mask ${mask}`, firstPass === secondPass);
      if (mask & 4) check(`Nested Markdown final output mask ${mask}`, firstPass === markdownRegressionExpected);
    }
    for (const key of settingKeys) await setSetting(key, true);
    const mixedPrefixCases = [['- > Example', 'Example'], ['- ## Heading', 'Heading'], ['> - > Quote', 'Quote'], ['# > Example', 'Example']];
    for (const [input, expected] of mixedPrefixCases) {
      await fillSource(input);
      const firstPass = await page.locator('#resultContent').textContent();
      check(`Mixed Markdown prefix cleanup: ${input}`, firstPass === expected);
      await fillSource(firstPass);
      check(`Mixed Markdown prefix idempotency: ${input}`, await page.locator('#resultContent').textContent() === expected);
    }
    for (const key of settingKeys) await setSetting(key, true);
    await fillSource('    return x;\n\tconst value = 1;\n```js\n    return x;\n\tconst value = 1;\n\u200Bconst label = "keep";\nCafe\u0301\u00A0👩‍💻\n```');
    const unicodeOutput = await page.locator('#resultContent').textContent();
    check('Leading spaces outside fenced code remain intact', unicodeOutput.includes('    return x;'));
    check('Tabs and fenced-code indentation remain intact', unicodeOutput.includes('\tconst value = 1;'));
    check('Invisible cleanup is applied inside fenced code', unicodeOutput.includes('const label = "keep";') && !unicodeOutput.includes('\u200B'));
    check('Unicode combining marks, ZWJ and NBSP handling are correct', unicodeOutput.includes('Cafe\u0301 👩‍💻') && !unicodeOutput.includes('\u00A0'));
    await fillSource('one —\ntwo');
    const emDashOutput = await page.locator('#resultContent').textContent();
    check('Em dash cleanup preserves line breaks', emDashOutput.includes('one - \ntwo'));
    await fillSource('alpha — beta'); check('Correction count treats an em dash change as one run', await page.locator('#correctionCount').textContent() === '1');
    await fillSource('**alpha** **beta**'); check('Correction count treats separate formatting runs consistently', await page.locator('#correctionCount').textContent() === '2');
    await fillSource('[delve](delve) https://example.com/delve foo-delves');
    check('Suggestions avoid link targets, URLs and technical identifiers', await page.locator('.buzzword').count() === 1);
    await page.locator('.buzzword[data-word="delve"]').click(); await page.getByRole('menuitem').first().click();
    check('Source mapping preserves the link target', await page.locator('#sourceText').inputValue() === '[explore](delve) https://example.com/delve foo-delves');
    await fillSource('(delve) [delve](delve)');
    check('Ordinary parenthetical text remains suggestible', await page.locator('.buzzword').count() === 2);
    const staleSuggestionState = await page.evaluate(() => {
      const input = document.getElementById('sourceText');
      const oldMark = document.querySelector('.buzzword');
      input.value = 'delve tapestry';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const disabled = oldMark?.getAttribute('aria-disabled') === 'true' && oldMark?.getAttribute('tabindex') === '-1';
      oldMark?.click();
      return { disabled, menuHidden: document.getElementById('synonymMenu').hidden };
    });
    check('Pending debounce disables stale suggestions', staleSuggestionState.disabled);
    check('Stale suggestion selection is ignored', staleSuggestionState.menuHidden);
    await page.waitForTimeout(180);
    check('Rapid edit renders current suggestions', await page.locator('.buzzword').count() === 2 && await page.locator('#resultContent').getAttribute('aria-busy') === 'false');
    await fillSource('A wealth of evidence supports the result.');
    await page.locator('.buzzword[data-word="a wealth of"]').click(); await page.getByRole('menuitem').first().click();
    check('Dictionary alternative remains grammatical', await page.locator('#sourceText').inputValue() === 'Plenty of evidence supports the result.');
    await fillSource('This plays a crucial role in security. The landscape includes forests.');
    check('Ambiguous dictionary expressions are not highlighted', await page.locator('.buzzword').count() === 0);
    await page.locator('#copyButton').click(); await page.waitForTimeout(50);
    check('Copy success feedback appears', await page.locator('#toast').textContent() === 'Copied');
    const copied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n'); check('Copied output is plain cleaned text', copied === await page.locator('#resultContent').textContent());
    await page.locator('#clearButton').click(); check('Clear leaves zero counters', await page.locator('#sourceWords').textContent() === '0' && await page.locator('#resultChars').textContent() === '0');
    await page.locator('#undoButton').click(); check('Clear has in-memory undo', await page.locator('#sourceText').inputValue() === 'This plays a crucial role in security. The landscape includes forests.');
    await page.evaluate(() => navigator.clipboard.writeText('Pasted user text')); await page.locator('#clearButton').click(); await page.locator('#pasteButton').click(); await page.waitForTimeout(50);
    check('Paste feedback appears', (await page.locator('#sourceText').inputValue()) === 'Pasted user text' && await page.locator('#toast').textContent() === 'Pasted from clipboard');
    await fillSource('latest copy state'); await page.locator('#copyButton').click(); await page.waitForTimeout(50);
    check('Copy reads the latest processed state', (await page.evaluate(() => navigator.clipboard.readText())) === await page.locator('#resultContent').textContent());
    await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('clipboard blocked'); }; document.execCommand = () => false; }); await page.locator('#copyButton').click(); await page.waitForTimeout(50);
    check('Clipboard failure is reported without a network fallback', await page.locator('#toast').textContent() === 'Copy was unavailable');
    check('Processing does not create network requests', requests.slice(loadedRequests).length === 0);
    await page.reload();
    await fillSource('<img src=x onerror=alert(1)><script>alert(1)</script>'); check('Untrusted input is escaped', await page.locator('#resultContent img, #resultContent script').count() === 0); await page.locator('#clearButton').click();

    await page.locator('#themeButton').click(); await page.reload(); check('Explicit theme persists and text does not', await page.locator('html').getAttribute('data-theme') === 'dark' && await page.locator('#sourceText').inputValue() === ''); await page.locator('#themeButton').click();
    const systemContext = await browser.newContext({ viewport: { width: 1024, height: 800 }, colorScheme: 'dark' }); const systemPage = await systemContext.newPage(); await systemPage.goto('http://127.0.0.1:4174/', { waitUntil: 'networkidle' }); check('System preference applies without an explicit theme', await systemPage.locator('html').getAttribute('data-theme') === 'dark'); await systemContext.close();
    check('Interactive controls have accessible names', await page.locator('button').evaluateAll(buttons => buttons.every(button => (button.getAttribute('aria-label') || button.textContent || '').trim().length > 0)));
    check('Privacy statement uses the approved wording', await page.locator('footer').getByText('Text is processed locally in your browser and never sent to any server.', { exact: true }).count() === 1);
    check('Feedback link is public, explicit and privacy-preserving', await page.locator('footer a').getAttribute('href') === 'https://github.com/Datatorque/unsloptext-feedback/issues/new/choose' && await page.locator('footer a').getAttribute('target') === '_blank' && await page.locator('footer a').getAttribute('rel') === 'noopener noreferrer');
    await page.locator('#cryptoButton').click(); for (let i = 0; i < 8; i += 1) { await page.keyboard.press('Tab'); assert.ok(await page.locator('#cryptoDialog').evaluate(dialog => dialog.contains(document.activeElement))); } await page.keyboard.press('Escape'); check('Tip dialog traps keyboard focus and closes with Escape', await page.locator('#cryptoDialog').evaluate(dialog => !dialog.open && document.activeElement.id === 'cryptoButton'));
    const measureInput = async text => { const started = performance.now(); await page.locator('#sourceText').fill(text); await page.waitForFunction(expected => document.getElementById('sourceChars').textContent === String(expected), text.length); return Math.round(performance.now() - started); };
    const performanceSamples = { ordinary: {}, dictionaryHeavy: {} };
    for (const size of [1000, 10000, 50000, 100000]) performanceSamples.ordinary[size] = await measureInput(('Project update with meaningful content. '.repeat(Math.ceil(size / 40))).slice(0, size));
    for (const size of [1000, 10000, 50000, 100000]) performanceSamples.dictionaryHeavy[size] = await measureInput((('The majority of teams make use of a wide range of tools. Moreover, therefore, delve into the context. ').repeat(Math.ceil(size / 100))).slice(0, size));
    const largerInput = ('Technical content with stable indentation and meaningful context. ').repeat(4000).slice(0, 250000);
    const largerStarted = performance.now(); await page.evaluate(value => { const input = document.getElementById('sourceText'); input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); }, largerInput); await page.waitForFunction(expected => document.getElementById('sourceChars').textContent === String(expected), largerInput.length); const largerChars = await page.locator('#sourceChars').textContent(); performanceSamples.larger = { 250000: Math.round(performance.now() - largerStarted) };
    await fillSource(sample); report.performance = performanceSamples;
    check('Representative long documents remain responsive', [...Object.values(performanceSamples.ordinary), ...Object.values(performanceSamples.dictionaryHeavy)].every(milliseconds => milliseconds < 2500));
    check('Larger documents complete without truncation', Number(largerChars) === largerInput.length && Number(performanceSamples.larger[250000]) < 10000);
    await fillSource(sample);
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
      await page.screenshot({ path: path.join(out, theme === 'light' ? '01-desktop-light-empty.png' : '02-desktop-dark-empty.png'), fullPage: true }); await fillSource(sample); await settleScreenshot(); await page.screenshot({ path: path.join(out, theme === 'light' ? '03-desktop-light-filled.png' : '04-desktop-dark-filled.png'), fullPage: true });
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
    check('SEO title', await page.title() === 'UnslopText — Clean AI Text, Invisible Characters & Formatting'); check('Canonical and Open Graph', await page.locator('link[rel="canonical"]').getAttribute('href') === 'https://unsloptext.com/' && await page.locator('meta[property="og:title"]').getAttribute('content')); check('Twitter card metadata', await page.locator('meta[name="twitter:card"]').getAttribute('content') === 'summary_large_image' && await page.locator('meta[name="twitter:image"]').getAttribute('content') === 'https://unsloptext.com/og-image.png'); check('Open Graph image dimensions', await page.locator('meta[property="og:image:width"]').getAttribute('content') === '1200' && await page.locator('meta[property="og:image:height"]').getAttribute('content') === '630'); check('Schema.org WebApplication', await page.locator('script[type="application/ld+json"]').textContent().then(text => { const data = JSON.parse(text); return data['@type'] === 'WebApplication' && data.offers.price === '0' && data.offers.priceCurrency === 'USD'; })); check('Favicon, robots and sitemap', (await page.locator('link[rel="icon"]').getAttribute('href')).startsWith('data:image/svg+xml') && (await page.request.get('http://127.0.0.1:4174/robots.txt')).ok() && (await page.request.get('http://127.0.0.1:4174/sitemap.xml')).ok()); check('Security headers are present', headers['Content-Security-Policy'].includes('font-src data:') && headers['X-Frame-Options'] === 'DENY' && headers['X-Content-Type-Options'] === 'nosniff'); check('No browser errors or CSP violations', errors.length === 0);
    report.errors = errors; report.requestsAfterLoad = requests.slice(loadedRequests); report.summary = { passed: report.checks.length, failed: 0, skipped: 0, unverified: ['Firefox', 'WebKit', 'physical mobile devices', 'live response headers and social crawler rendering'] };
    const before = [path.join(root, 'screenshots', 'release-v1.0.1', '03-desktop-light-filled.png'), path.join(root, 'screenshots', 'release-v1.0.0', 'desktop-light.png'), path.join(root, 'screenshots', 'final', 'desktop-light-filled.png')].find(fs.existsSync); report.screenshots.push({ comparison: writeComparison(before, path.join(out, '03-desktop-light-filled.png'), path.join(out, 'before-after.png')) });
    fs.writeFileSync(path.join(root, 'release-test-results.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
  } catch (error) { report.summary = { passed: report.checks.length, failed: 1, skipped: 0, unverified: [] }; fs.writeFileSync(path.join(root, 'release-test-results.json'), JSON.stringify({ ...report, failure: String(error.stack || error) }, null, 2)); throw error; }
  finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
}
main().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
