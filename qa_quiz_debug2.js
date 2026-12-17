const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('http://127.0.0.1:8912/quiz', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  // Click "Start quiz" by text
  await page.getByText('Start quiz', { exact: false }).click();
  await page.waitForTimeout(800);
  console.log('--- after Start quiz click ---');
  console.log((await page.textContent('body')).slice(0, 1000));

  // find clickable option-like elements
  const opts = await page.$$eval('div, span, p', els => els
    .filter(e => e.offsetParent !== null && e.children.length === 0)
    .map(e => e.textContent.trim())
    .filter(t => t.length > 1 && t.length < 150));
  console.log('--- leaf text nodes ---');
  console.log(JSON.stringify(opts.slice(0, 40), null, 2));
  await browser.close();
})();
