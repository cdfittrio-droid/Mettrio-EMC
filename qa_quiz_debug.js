const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE ERR', m.text()); });
  await page.goto('http://127.0.0.1:8912/quiz', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const html = await page.content();
  console.log('--- body text (first 1500 chars) ---');
  console.log((await page.textContent('body')).slice(0, 1500));
  console.log('--- interactive elements ---');
  const all = await page.$$eval('*', els => els
    .filter(e => e.offsetParent !== null)
    .map(e => ({ tag: e.tagName, role: e.getAttribute('role'), cls: e.className?.toString?.().slice(0,40), txt: e.textContent?.trim().slice(0,40) }))
    .filter(e => e.role === 'button' || e.tag === 'BUTTON' || e.tag === 'A')
    .slice(0, 30));
  console.log(JSON.stringify(all, null, 2));
  await browser.close();
})();
