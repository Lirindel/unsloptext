const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const deps = path.join(process.env.TEMP, 'text-unslop-qr-generator', 'node_modules');
const { chromium } = require(path.join(deps, 'playwright-core'));
const { PNG } = require(path.join(deps, 'pngjs'));
const ZX = require(path.join(deps, '@zxing/library'));
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'screenshots', 'release-v1.0.0');
fs.mkdirSync(out, { recursive: true });
const wallets = { base:'0xF063d02Fb3C36C53b1D9568CBdba3F5586368f7B', solana:'2FmW4e5ctmuYcZUUCF4CitcabdLXLKRa4dvjexEjpfZW', bitcoin:'bc1qvzd4yjkjx0a5fpk0a3akvvxr7umxuu27n2zzv6' };
const headers = Object.fromEntries(fs.readFileSync(path.join(root, 'dist/_headers'), 'utf8').split('\n').filter(l=>l.startsWith('  ')).map(l=>{const i=l.indexOf(':');return [l.slice(0,i).trim(),l.slice(i+1).trim()]}));
const server = http.createServer((req,res)=>{
  const name = req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0].slice(1);
  if (!['index.html','robots.txt','sitemap.xml'].includes(name)) {res.writeHead(404);res.end();return;}
  res.writeHead(200,{...headers,'Content-Type':name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.xml')?'application/xml':'text/plain'});
  res.end(fs.readFileSync(path.join(root,'dist',name)));
});
const report = { viewports: [], qr: [], contrast: [], checks: [] };
const check = (name, value) => { assert.ok(value,name); report.checks.push(name); };
function decode(buffer) {
 const p=PNG.sync.read(buffer);const pixels=new Uint8ClampedArray(p.width*p.height);
 for(let i=0;i<pixels.length;i++)pixels[i]=(p.data[i*4]+p.data[i*4+1]+p.data[i*4+2])/3;
 try { return new ZX.MultiFormatReader().decode(new ZX.BinaryBitmap(new ZX.HybridBinarizer(new ZX.RGBLuminanceSource(pixels,p.width,p.height)))).getText(); }
 catch (_) { const decoded=require(path.join(deps,'jsqr'))(new Uint8ClampedArray(p.data),p.width,p.height);assert.ok(decoded,'QR decode failed in both readers');return decoded.data; }
}
(async()=>{
 await new Promise(r=>server.listen(4174,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
 try {
  const context=await browser.newContext({viewport:{width:1440,height:1100},permissions:['clipboard-read','clipboard-write'],deviceScaleFactor:1});
  const page=await context.newPage(); const errors=[]; const requests=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error') errors.push(m.text())});page.on('request',r=>requests.push(r.url()));
  await page.goto('http://127.0.0.1:4174/');
  check('First visit empty', await page.locator('#sourceText').inputValue()==='');
  check('Copy disabled when empty',await page.locator('#copyButton').isDisabled());
  const networkStart=requests.length;
  await page.locator('#exampleButton').click();
  await page.locator('.buzzword[data-word="robust"]').press('Enter');
  await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
  check('Keyboard synonym replacement', (await page.locator('#sourceText').inputValue()).includes('solid plan'));
  for(const key of ['invisible','punctuation','markdown','buzzwords']){const input=page.locator(`[data-setting="${key}"]`);await input.press('Space');assert.equal(await input.isChecked(),false);await input.press('Space');assert.equal(await input.isChecked(),true);}
  check('Synonym preserved across every cleanup setting',(await page.locator('#resultContent').innerText()).includes('solid plan'));
  await page.locator('#copyButton').click();
  const copied=(await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n');
  const rendered=await page.locator('#resultContent').textContent();
  assert.equal(copied,rendered);
  check('Cleaned text clipboard round trip (OS line endings normalized)',true);
  await page.locator('#sourceText').fill('<img src=x onerror=alert(1)><script>alert(1)</script>');
  check('Input HTML escaped',await page.locator('#resultContent img, #resultContent script').count()===0);
  await page.locator('#clearButton').click();await page.locator('#exampleButton').click();
  await page.evaluate(()=>navigator.clipboard.writeText('Pasted user text'));
  await page.locator('#sourceText').press('Control+V');
  check('First paste replaces example',await page.locator('#sourceText').inputValue()==='Pasted user text');
  check('Example cannot overwrite user input',await page.locator('#exampleButton').isDisabled());
  check('No processing network requests',requests.length===networkStart);
  await page.locator('#themeButton').click();await page.reload();
  check('Theme persists and text does not',await page.locator('html').getAttribute('data-theme')==='dark' && await page.locator('#sourceText').inputValue()==='');
  await page.locator('#themeButton').click();await page.locator('#exampleButton').click();
  for(const width of [320,360,390,430,768]){
   await page.setViewportSize({width,height:844});
   for(const theme of ['light','dark']){
    if(await page.locator('html').getAttribute('data-theme')!==theme) await page.locator('#themeButton').click();
    await page.waitForTimeout(250);
    const overflow=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth,outside:[...document.querySelectorAll('header *,main *,footer *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).position!=='absolute'&&(r.right>innerWidth+1||r.left< -1)}).map(e=>e.id||e.className)}));
    assert.equal(overflow.scroll,width,JSON.stringify(overflow));assert.deepEqual(overflow.outside,[],JSON.stringify(overflow));
    if(width===390) await page.screenshot({path:path.join(out,`mobile-390-${theme}.png`),fullPage:true});
    await page.locator('#cryptoButton').click();
    for(const [key,address] of Object.entries(wallets)){
     await page.locator(`.qr-toggle[data-wallet="${key}"]`).click();await page.waitForTimeout(250);
     const geometry=await page.locator('#cryptoDialog').evaluate(d=>({w:d.clientWidth,sw:d.scrollWidth,height:d.getBoundingClientRect().height,viewport:innerHeight}));
     assert.ok(geometry.sw<=geometry.w+1&&geometry.height<=geometry.viewport,JSON.stringify(geometry));
     const svg=page.locator(`#qr-${key} svg`);await svg.scrollIntoViewIfNeeded();
     const qrBuffer=await svg.screenshot();
     assert.equal(decode(qrBuffer),address);
     if(width===390) await page.screenshot({path:path.join(out,`mobile-390-qr-${key}-${theme}.png`)});
    }
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#cryptoDialog').evaluate(d=>d.open),false);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'cryptoButton');
    report.viewports.push({width,theme,overflow:false,allQrDecoded:true,modalFits:true});
   }
  }
  await page.setViewportSize({width:1440,height:1100});
  for(const theme of ['light','dark']){
   if(await page.locator('html').getAttribute('data-theme')!==theme) await page.locator('#themeButton').click();
   await page.waitForTimeout(1900);
   const ratios=await page.evaluate(()=>{
    const lum=c=>{const rgb=c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
    const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
    return ['.intro-copy','#themeButton','#copyButton','.wallet-address','.wallet-qr-note','.buzzword'].map(sel=>{
     const el=document.querySelector(sel);let parent=el;let bg;while(parent){bg=getComputedStyle(parent).backgroundColor;if(bg!=='rgba(0, 0, 0, 0)')break;parent=parent.parentElement;}
     return {selector:sel,ratio:ratio(getComputedStyle(el).color,bg)};
    });
   });
   ratios.forEach(r=>assert.ok(r.ratio>=4.5,JSON.stringify({theme,...r})));report.contrast.push({theme,ratios});
   await page.screenshot({path:path.join(out,`desktop-${theme}.png`),fullPage:true});
   await page.locator('#cryptoButton').click();
   for(let i=0;i<10;i++){await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>document.querySelector('#cryptoDialog').contains(document.activeElement)));}
   for(const [key,address] of Object.entries(wallets)){
    assert.equal(await page.locator(`[data-wallet-card="${key}"] .wallet-address`).innerText(),address);
    await page.locator(`.copy-wallet[data-wallet="${key}"]`).click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),address);
    await page.locator(`.qr-toggle[data-wallet="${key}"]`).click();await page.waitForTimeout(250);
    assert.equal(decode(await page.locator(`#qr-${key} svg`).screenshot()),address);
    await page.waitForTimeout(1800);
    await page.screenshot({path:path.join(out,`qr-${key}-${theme}.png`)});
    report.qr.push({key,theme,decoded:address,clipboard:true});
   }
   await page.keyboard.press('Escape');
  }
  check('SEO title',await page.title()==='UnslopText — Free Text Cleaner');
  check('Canonical',await page.locator('link[rel="canonical"]').getAttribute('href')==='https://unsloptext.com/');
  for(const sel of ['meta[name="description"]','meta[property="og:title"]','meta[property="og:description"]','meta[property="og:url"]']) check(sel,Boolean(await page.locator(sel).getAttribute('content')));
  check('Favicon inline', (await page.locator('link[rel="icon"]').getAttribute('href')).startsWith('data:image/svg+xml'));
  check('Robots and sitemap available',(await page.request.get('http://127.0.0.1:4174/robots.txt')).ok()&&(await page.request.get('http://127.0.0.1:4174/sitemap.xml')).ok());
  check('No browser errors or CSP violations',errors.length===0);
  report.errors=errors;
  fs.writeFileSync(path.join(root,'release-test-results.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
 } finally {await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
