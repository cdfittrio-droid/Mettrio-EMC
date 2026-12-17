const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8912';
const results = [];

function log(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${detail ? ': ' + detail : ''}`);
}

async function withPage(browser, colorScheme, fn) {
  const ctx = await browser.newContext({ colorScheme });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  await fn(page, errors);
  await ctx.close();
  return errors;
}

(async () => {
  const browser = await chromium.launch();

  // 1. WAFELS-M calculator with Amiodarone, both color schemes
  for (const scheme of ['light', 'dark']) {
    const errors = await withPage(browser, scheme, async (page) => {
      await page.goto(`${BASE}/calculators/wafels-m`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(500);
      const ageInput = page.locator('input').first();
      await ageInput.fill('4.5');
      await page.waitForTimeout(400);
      const bodyText = await page.textContent('body');
      const hasAmio = /Amiodarone/i.test(bodyText);
      const hasInitialDose = /85(\.0)? mg IVI slowly|85 mg/i.test(bodyText) || /mg IVI slowly/i.test(bodyText);
      const hasMorphine = /Morphine/i.test(bodyText);
      const hasWeight = /17(\.0)? kg/.test(bodyText);
      log(`WAFELS-M [${scheme}] shows Amiodarone row`, hasAmio, bodyText.match(/Amiodarone[\s\S]{0,120}/)?.[0]);
      log(`WAFELS-M [${scheme}] weight=17kg for age 4.5`, hasWeight);
      log(`WAFELS-M [${scheme}] still shows Morphine`, hasMorphine);
      log(`WAFELS-M [${scheme}] no stale "does not mention Amiodarone" text`, !/does not mention Amiodarone/i.test(bodyText));
    });
    log(`WAFELS-M [${scheme}] zero console/page errors`, errors.length === 0, errors.join(' | '));
  }

  // 2. ALS WAFFLES-MD calculator untouched/still works
  {
    const errors = await withPage(browser, 'light', async (page) => {
      await page.goto(`${BASE}/calculators/waffles-md`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(500);
      const bodyText = await page.textContent('body');
      log('ALS WAFFLES-MD page loads with content', bodyText.length > 200);
      log('ALS WAFFLES-MD still has Fentanyl', /Fentanyl/i.test(bodyText));
    });
    log('ALS WAFFLES-MD zero console errors', errors.length === 0, errors.join(' | '));
  }

  // 3. Home screen grouping
  {
    const errors = await withPage(browser, 'light', async (page) => {
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(500);
      const bodyText = await page.textContent('body');
      log('Home shows Study/Practice/Reference/Progress sections', ['Study', 'Practice', 'Reference', 'Progress'].every(s => bodyText.includes(s)));
    });
    log('Home screen zero console errors', errors.length === 0, errors.join(' | '));
  }

  // 4. Deep link / refresh resilience for several route types (the earlier 404 bug class)
  const deepRoutes = [
    '/study-library', '/protocols', '/drugs', '/osce', '/scenarios',
    '/flashcards', '/quiz', '/review', '/sequencing', '/paediatrics',
    '/achievements', '/calculators', '/ekg', '/labs', '/technical-rescue',
    '/drugs/ect-amiodarone', '/protocols',
  ];
  for (const route of deepRoutes) {
    const errors = await withPage(browser, 'light', async (page) => {
      const resp = await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(300);
      const bodyText = await page.textContent('body');
      const notBlank = bodyText.trim().length > 50;
      const notErrorPage = !/Unmatched Route|This screen doesn't exist/i.test(bodyText) || route === '/__nonexistent__';
      log(`Deep route ${route} loads content directly (no 404)`, notBlank && notErrorPage);
    });
    if (errors.length) log(`Deep route ${route} console errors`, false, errors.join(' | '));
  }

  // 5. Quiz interaction — answer a question, check explanation appears
  {
    const errors = await withPage(browser, 'light', async (page) => {
      await page.goto(`${BASE}/quiz`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(800);
      const buttons = page.locator('button, [role="button"], text=/./').filter({ hasText: /.+/ });
      // Try clicking something that looks like an answer option
      const clickable = page.locator('[role="button"], button');
      const count = await clickable.count();
      let answered = false;
      for (let i = 0; i < Math.min(count, 10); i++) {
        const el = clickable.nth(i);
        const txt = (await el.textContent())?.trim() || '';
        if (txt.length > 2 && txt.length < 200 && !/start|begin|next|continue|home/i.test(txt)) {
          try { await el.click({ timeout: 2000 }); answered = true; break; } catch {}
        }
      }
      await page.waitForTimeout(500);
      const bodyText = await page.textContent('body');
      log('Quiz: was able to click an answer option', answered);
      const hasExplanationWord = /because|classified|indicated|correct answer|explanation/i.test(bodyText);
      log('Quiz: explanation-style text visible after answering', hasExplanationWord, bodyText.slice(0, 0));
    });
    log('Quiz zero console errors', errors.length === 0, errors.join(' | '));
  }

  await browser.close();

  const failed = results.filter(r => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) {
    console.log('\nFAILURES:');
    failed.forEach(f => console.log(` - ${f.name}${f.detail ? ': ' + f.detail : ''}`));
    process.exit(1);
  }
})();
