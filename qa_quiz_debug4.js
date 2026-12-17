const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('http://127.0.0.1:8912/quiz', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.getByText('Start quiz', { exact: false }).click();
  await page.waitForTimeout(800);

  // Find the question text node, then click the element immediately after it in DOM leaf order
  const leaves = await page.$$('div, span, p');
  let clicked = false;
  for (const el of leaves) {
    const txt = (await el.textContent())?.trim();
    if (txt && txt.length > 2 && txt.length < 150 && !/Question \d+ of \d+/.test(txt) && !txt.includes('?') ) {
      const childCount = await el.evaluate(e => e.children.length);
      if (childCount === 0) {
        try {
          await el.click({ timeout: 2000, force: true });
          clicked = true;
          console.log('Clicked option:', txt);
          break;
        } catch (e) {}
      }
    }
  }
  console.log('clicked:', clicked);
  await page.waitForTimeout(600);
  const after = await page.textContent('body');
  console.log('--- after click ---');
  console.log(after.slice(0, 1500));
  console.log('--- errors ---', errs);
  await browser.close();
})();
