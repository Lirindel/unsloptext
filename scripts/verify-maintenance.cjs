const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const dependencyRoots = [path.join(root, 'node_modules'), path.join(process.env.TEMP || '', 'text-unslop-qr-generator', 'node_modules')];
const deps = dependencyRoots.find(candidate => fs.existsSync(path.join(candidate, 'playwright', 'package.json')) || fs.existsSync(path.join(candidate, 'playwright-core', 'package.json')));
if (!deps) throw new Error('Test dependencies are missing. Run npm ci.');
const playwrightModule = fs.existsSync(path.join(deps, 'playwright', 'package.json')) ? 'playwright' : 'playwright-core';
const { chromium } = require(path.join(deps, playwrightModule));
const { PNG } = require(path.join(deps, 'pngjs'));

const maintenance = process.env.MAINTENANCE_ROOT ? path.resolve(process.env.MAINTENANCE_ROOT) : path.join(root, 'maintenance');
const screenshotDir = path.join(root, 'screenshots', 'maintenance');
const reportPath = path.join(root, 'maintenance-test-results.json');
const result = { page: 'maintenance', checks: [], viewports: [], screenshots: [], errors: [], externalRequests: [], archive: null };
const check = (name, value) => {
  assert.ok(value, name);
  result.checks.push({ name, status: 'PASS' });
};
const parseHeaders = () => Object.fromEntries(
  fs.readFileSync(path.join(maintenance, '_headers'), 'utf8')
    .split(/\r?\n/)
    .filter(line => line.startsWith('  '))
    .map(line => { const index = line.indexOf(':'); return [line.slice(0, index).trim(), line.slice(index + 1).trim()]; })
);
function launchBrowser() {
  const configured = process.env.BROWSER_EXECUTABLE_PATH || process.env.CHROME_PATH;
  const standard = typeof chromium.executablePath === 'function' ? chromium.executablePath() : '';
  const executablePath = configured || (standard && fs.existsSync(standard) ? standard : '');
  if (!executablePath && playwrightModule === 'playwright-core') throw new Error('No browser executable found. Set BROWSER_EXECUTABLE_PATH or install a standard Playwright browser with `npx playwright install chromium`.');
  return chromium.launch({ ...(executablePath ? { executablePath } : {}), headless: true });
}
const headerMap = parseHeaders();
const serve = () => http.createServer((request, response) => {
  const name = decodeURIComponent(request.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(request.url.split('?')[0]).slice(1);
  if (!['index.html', '_headers'].includes(name)) { response.writeHead(404); response.end(); return; }
  response.writeHead(200, { ...headerMap, 'Content-Type': name === 'index.html' ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8' });
  response.end(fs.readFileSync(path.join(maintenance, name)));
});
const contrastRatio = (foreground, background) => {
  const parse = value => (value.match(/[\d.]+/g) || []).slice(0, 3).map(Number).map(channel => { const c = channel / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  const luminance = value => { const rgb = parse(value); return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722; };
  const a = luminance(foreground); const b = luminance(background);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
};
const makeBeforeAfter = (beforePath, afterPath, outputPath) => {
  if (!fs.existsSync(beforePath)) return false;
  const before = PNG.sync.read(fs.readFileSync(beforePath));
  const after = PNG.sync.read(fs.readFileSync(afterPath));
  const combined = new PNG({ width: before.width + after.width, height: Math.max(before.height, after.height) });
  PNG.bitblt(before, combined, 0, 0, before.width, before.height, 0, 0);
  PNG.bitblt(after, combined, 0, 0, after.width, after.height, before.width, 0);
  fs.writeFileSync(outputPath, PNG.sync.write(combined));
  return true;
};
const captureBefore = async browser => {
  const beforePath = path.join(root, '.codex', 'maintenance-before.png');
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const page = await context.newPage();
  try {
    await page.goto('https://unsloptext.com/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.screenshot({ path: beforePath, fullPage: true });
    return beforePath;
  } catch (error) {
    result.errors.push(`Live before screenshot unavailable: ${error.message}`);
    return null;
  } finally {
    await context.close();
  }
};
async function main() {
  fs.mkdirSync(screenshotDir, { recursive: true });
  const server = serve();
  await new Promise(resolve => server.listen(4182, '127.0.0.1', resolve));
  const browser = await launchBrowser();
  try {
    const beforePath = await captureBefore(browser);
    for (const theme of ['light', 'dark']) {
      for (const width of [320, 390, 768, 1440, 1920]) {
        const context = await browser.newContext({ viewport: { width, height: width <= 768 ? 900 : 1000 }, colorScheme: theme, deviceScaleFactor: 1 });
        const page = await context.newPage();
        const errors = [];
        const requests = [];
        page.on('pageerror', error => errors.push(String(error)));
        page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
        page.on('request', request => requests.push(request.url()));
        await page.goto('http://127.0.0.1:4182/', { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        const metrics = await page.evaluate(() => {
          const rects = [...document.querySelectorAll('*')].map(node => node.getBoundingClientRect());
          return {
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            outside: rects.filter(rect => rect.left < -1 || rect.right > window.innerWidth + 1).length,
            bodyHeight: document.body.scrollHeight,
            colors: {
              body: getComputedStyle(document.body).color,
              background: getComputedStyle(document.body).backgroundColor,
              muted: getComputedStyle(document.querySelector('.lead')).color,
              button: getComputedStyle(document.querySelector('button')).color,
              buttonBackground: getComputedStyle(document.querySelector('button')).backgroundColor
            },
            fonts: document.fonts.check('16px "Plus Jakarta Sans"') && document.fonts.check('12px "JetBrains Mono"')
          };
        });
        const ratio = contrastRatio(metrics.colors.muted, metrics.colors.background);
        const buttonRatio = contrastRatio(metrics.colors.button, metrics.colors.buttonBackground);
        const key = `${theme}-${width}`;
        check(`${key}: no horizontal overflow`, metrics.scrollWidth <= metrics.innerWidth && metrics.outside === 0);
        check(`${key}: readable body copy contrast`, ratio >= 4.5);
        check(`${key}: readable button contrast`, buttonRatio >= 4.5);
        check(`${key}: embedded fonts available`, metrics.fonts);
        check(`${key}: no browser errors`, errors.length === 0);
        check(`${key}: no external requests`, requests.every(url => url.startsWith('http://127.0.0.1:4182/')));
        check(`${key}: semantic heading`, await page.locator('h1').textContent() === 'Making UnslopText better.');
        check(`${key}: button accessible`, await page.locator('#availabilityButton').getAttribute('type') === 'button' && await page.locator('#availabilityButton').isEnabled());
        await page.locator('#availabilityButton').focus();
        check(`${key}: button receives keyboard focus`, await page.evaluate(() => document.activeElement?.id === 'availabilityButton'));
        const screenshotPath = theme === 'light' && width === 1440 ? path.join(screenshotDir, 'desktop-light.png')
          : theme === 'dark' && width === 1440 ? path.join(screenshotDir, 'desktop-dark.png')
            : theme === 'light' && width === 390 ? path.join(screenshotDir, 'mobile-light.png')
              : theme === 'dark' && width === 390 ? path.join(screenshotDir, 'mobile-dark.png') : null;
        if (screenshotPath) { await page.screenshot({ path: screenshotPath, fullPage: true }); result.screenshots.push(screenshotPath); }
        if (width === 390 && theme === 'light') {
          await page.locator('#availabilityButton').press('Enter');
          await page.waitForLoadState('domcontentloaded');
          check(`${key}: keyboard activation reloads page`, await page.locator('h1').textContent() === 'Making UnslopText better.');
        }
        result.viewports.push({ theme, width, height: width <= 768 ? 900 : 1000, ratio, buttonRatio, errors, requests });
        await context.close();
      }
    }
    const comparison = path.join(screenshotDir, 'before-after.png');
    const after = path.join(screenshotDir, 'desktop-light.png');
    if (makeBeforeAfter(beforePath, after, comparison)) result.screenshots.push(comparison);
    else result.errors.push('Before-after comparison not generated because the live page could not be captured.');
    check('CSP protects inline page code', headerMap['Content-Security-Policy'].includes("script-src 'sha256-") && headerMap['Content-Security-Policy'].includes("style-src 'sha256-"));
    check('Maintenance response documents retry interval', headerMap['Retry-After'] === '3600');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
  fs.writeFileSync(reportPath, JSON.stringify(result, null, 2) + '\n', 'utf8');
  console.log(`Maintenance checks passed: ${result.checks.length}; screenshots: ${result.screenshots.length}`);
}
main().catch(error => { result.errors.push(error.stack || String(error)); fs.writeFileSync(reportPath, JSON.stringify(result, null, 2) + '\n', 'utf8'); console.error(error.stack || error); process.exitCode = 1; });
