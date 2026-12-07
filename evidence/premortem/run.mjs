import { chromium } from 'playwright';

const URL = 'http://localhost:5173';
const results = {};

const browser = await chromium.launch();

async function clickCheck(page) {
  // Use sticky bar button which is always visible
  const sticky = page.locator('.sticky-bar button[type="submit"]');
  if (await sticky.isVisible().catch(() => false)) {
    await sticky.click();
  } else {
    const btn = page.locator('button[type="submit"]').first();
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
  }
  await page.waitForTimeout(900);
}

// --- 1. Cold start / slow 3G boot ---
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await ctx.route('**/*.js', async route => {
    await new Promise(r => setTimeout(r, 1500));
    await route.continue();
  });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  const bootVisible = await page.locator('.app-boot').isVisible().catch(() => false);
  const bootText = await page.locator('.app-boot').textContent().catch(() => '');
  results['1_cold_start'] = { bootVisible, bootText: bootText?.trim() };
  await ctx.close();
}

// --- 2. Edge & hostile numeric/string inputs ---
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  await page.goto(URL, { waitUntil: 'networkidle' });

  // Hostile room temperature
  const tempInput = page.locator('.conditions-row input').first();
  await tempInput.fill('abc');
  await tempInput.blur();
  await clickCheck(page);
  const refusalVisible = await page.locator('.refusal').isVisible().catch(() => false);
  const refusalText = await page.locator('.refusal').textContent().catch(() => '');

  // Hostile thickness
  await page.goto(URL, { waitUntil: 'networkidle' });
  const thicknessInput = page.locator('input.layer-thickness').first();
  await thicknessInput.fill('-999');
  await thicknessInput.blur();
  await clickCheck(page);
  const refusal2 = await page.locator('.refusal').isVisible().catch(() => false);

  // Hostile custom climate
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.locator('.climate-toggle').click();
  await page.waitForTimeout(300);
  const janTemp = page.locator('input[aria-label="January outdoor temperature in degrees Celsius"]');
  await janTemp.fill('-31');
  await janTemp.blur();
  await page.waitForTimeout(300);
  const janInvalid = await janTemp.getAttribute('aria-invalid');
  const janErr = await page.locator('[id^="err-climate-0-temperature"]').textContent().catch(() => '');

  // Very large number
  await janTemp.fill('99999999999999999999');
  await janTemp.blur();
  await page.waitForTimeout(200);
  const bigInvalid = await janTemp.getAttribute('aria-invalid');

  results['2_edge_inputs'] = {
    refusalVisible,
    refusalText: refusalText?.trim().slice(0, 120),
    refusal2,
    janInvalid,
    janErr: janErr?.trim(),
    bigInvalid,
    consoleErrors: consoleErrors.length,
  };
  await ctx.close();
}

// --- 3. Mobile viewports ---
{
  const viewports = [
    { width: 390, height: 844, name: '390x844' },
    { width: 390, height: 760, name: '390x760' },
    { width: 360, height: 640, name: '360x640' },
  ];
  results['3_mobile'] = {};
  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const innerWidth = await page.evaluate(() => window.innerWidth);
    const noOverflow = scrollWidth <= innerWidth;

    const smallTargets = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('button, a[href], input, select'));
      return els.filter(el => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && (r.height < 44 || r.width < 44);
      }).map(el => ({
        tag: el.tagName,
        text: el.textContent?.trim().slice(0, 40),
        w: Math.round(el.getBoundingClientRect().width),
        h: Math.round(el.getBoundingClientRect().height),
      }));
    });

    await clickCheck(page);
    const verdictVisible = await page.locator('.verdict-sentence').isVisible().catch(() => false);

    // Check no overflow after result
    const scrollWidthAfter = await page.evaluate(() => document.documentElement.scrollWidth);
    const noOverflowAfter = scrollWidthAfter <= innerWidth;

    results['3_mobile'][vp.name] = {
      noOverflow,
      noOverflowAfter,
      scrollWidth,
      innerWidth,
      smallTargets: smallTargets.length,
      smallTargetsList: smallTargets.slice(0, 5),
      verdictVisible,
    };
    await ctx.close();
  }
}

// --- 4. Refresh / browser back ---
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  const failedRequests = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('requestfailed', r => failedRequests.push(r.url()));

  await page.goto(URL, { waitUntil: 'networkidle' });
  await clickCheck(page);
  const verdictBefore = await page.locator('.verdict-sentence').textContent().catch(() => '');

  // Refresh — stateless, no verdict after reload
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const verdictAfterReload = await page.locator('.verdict-sentence').isVisible().catch(() => false);
  const emptyAfterReload = await page.locator('.verdict-empty').isVisible().catch(() => false);

  // Navigate away and back
  await page.goto('about:blank');
  await page.goBack({ waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const verdictAfterBack = await page.locator('.verdict-sentence').isVisible().catch(() => false);
  const emptyAfterBack = await page.locator('.verdict-empty').isVisible().catch(() => false);

  results['4_refresh_back'] = {
    verdictBefore: verdictBefore?.trim().slice(0, 80),
    verdictAfterReload,
    emptyAfterReload,
    verdictAfterBack,
    emptyAfterBack,
    consoleErrors: consoleErrors.length,
    failedRequests: failedRequests.length,
  };
  await ctx.close();
}

// --- 5. Offline / zero-network ---
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  const externalRequests = [];
  page.on('request', r => {
    const url = r.url();
    if (!url.startsWith('http://localhost') && !url.startsWith('data:') && !url.startsWith('blob:')) {
      externalRequests.push(url);
    }
  });

  await page.goto(URL, { waitUntil: 'networkidle' });
  await clickCheck(page);

  // Open worked equations
  const workedToggle = page.locator('button:has-text("Show worked equations")');
  if (await workedToggle.isVisible().catch(() => false)) {
    await workedToggle.click();
    await page.waitForTimeout(400);
  }

  // Open climate editor and edit
  await page.locator('.climate-toggle').click();
  await page.waitForTimeout(300);
  const janTemp = page.locator('input[aria-label="January outdoor temperature in degrees Celsius"]');
  await janTemp.fill('-5');
  await janTemp.blur();
  await page.waitForTimeout(600);

  // Add comparison
  const compareBtn = page.locator('button:has-text("Compare a second build-up")');
  if (await compareBtn.isVisible().catch(() => false)) {
    await compareBtn.click();
    await page.waitForTimeout(900);
  }

  results['5_offline'] = {
    externalRequests: externalRequests.length,
    externalUrls: externalRequests.slice(0, 5),
  };
  await ctx.close();
}

// --- 6. Keyboard-only navigation + P3 fix ---
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'networkidle' });

  await clickCheck(page);

  // Focus "Edit weather" button
  const editWeatherBtn = page.locator('button:has-text("Edit weather")');
  await editWeatherBtn.scrollIntoViewIfNeeded();
  await editWeatherBtn.focus();
  const ariaExpandedBefore = await editWeatherBtn.getAttribute('aria-expanded');

  // Press Enter
  await page.keyboard.press('Enter');
  await page.waitForTimeout(600);

  const ariaExpandedAfter = await editWeatherBtn.getAttribute('aria-expanded');
  const activeElement = await page.evaluate(() => ({
    tag: document.activeElement?.tagName,
    ariaLabel: document.activeElement?.getAttribute('aria-label'),
    type: document.activeElement?.getAttribute('type'),
  }));
  const editorVisible = await page.locator('#climate-editor').isVisible().catch(() => false);
  const focusInEditor = await page.evaluate(() =>
    document.getElementById('climate-editor')?.contains(document.activeElement) ?? false
  );

  // Tab from weather dropdown goes to climate toggle (tab order check)
  await page.goto(URL, { waitUntil: 'networkidle' });
  const climateSelect = page.locator('#climate-select');
  await climateSelect.focus();
  await page.keyboard.press('Tab');
  await page.waitForTimeout(200);
  const afterTabLabel = await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 50));
  const afterTabIsClimateToggle = await page.evaluate(() =>
    document.activeElement?.classList?.contains('climate-toggle') ?? false
  );

  results['6_keyboard'] = {
    ariaExpandedBefore,
    ariaExpandedAfter,
    activeElement,
    editorVisible,
    focusInEditor,
    afterTabLabel,
    afterTabIsClimateToggle,
  };
  await ctx.close();
}

// --- 7. Zero-login first-visit clarity ---
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const headline = await page.locator('h1').textContent().catch(() => '');
  const lead = await page.locator('.lead').textContent().catch(() => '');
  const primaryBtn = await page.locator('.action-row button[type="submit"]').textContent().catch(() => '');
  const exampleNote = await page.locator('.example-note').textContent().catch(() => '');
  const loginElements = await page.locator('input[type="password"], input[type="email"], [aria-label*="sign in"], [aria-label*="log in"]').count();

  const btnBox = await page.locator('.action-row button[type="submit"]').boundingBox();
  const aboveFold = btnBox ? btnBox.y + btnBox.height <= 625 : false;

  results['7_clarity'] = {
    headline: headline?.trim(),
    lead: lead?.trim().slice(0, 120),
    primaryBtn: primaryBtn?.trim(),
    exampleNote: exampleNote?.trim().slice(0, 100),
    loginElements,
    aboveFold,
    btnBottom: btnBox ? Math.round(btnBox.y + btnBox.height) : null,
  };
  await ctx.close();
}

// --- 8. Browser storage cleanliness ---
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'networkidle' });
  await clickCheck(page);

  // Open climate editor and edit
  await page.locator('.climate-toggle').click();
  await page.waitForTimeout(300);
  const janTemp = page.locator('input[aria-label="January outdoor temperature in degrees Celsius"]');
  await janTemp.fill('-5');
  await janTemp.blur();
  await page.waitForTimeout(600);

  const storage = await page.evaluate(() => ({
    localStorageKeys: Object.keys(localStorage),
    sessionStorageKeys: Object.keys(sessionStorage),
  }));

  const idbDbs = await page.evaluate(async () => {
    if (!indexedDB.databases) return [];
    const dbs = await indexedDB.databases();
    return dbs.map(d => d.name ?? '(unnamed)');
  }).catch(() => []);

  results['8_storage'] = {
    localStorage: storage.localStorageKeys.length,
    localStorageKeys: storage.localStorageKeys,
    sessionStorage: storage.sessionStorageKeys.length,
    sessionStorageKeys: storage.sessionStorageKeys,
    indexedDB: idbDbs.length,
    idbNames: idbDbs,
  };
  await ctx.close();
}

// --- 9. Report copy / clipboard fallback ---
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  // Grant clipboard permission
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(URL, { waitUntil: 'networkidle' });
  await clickCheck(page);

  await page.locator('#sources').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const copyBtn = page.locator('button:has-text("Copy the report")');
  await copyBtn.click();
  await page.waitForTimeout(600);

  const reportStatus = await page.locator('.report-status').textContent().catch(() => '');
  const reportText = await page.locator('#report-text').textContent().catch(() => '');
  const clipboardText = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');

  results['9_clipboard'] = {
    reportStatus: reportStatus?.trim(),
    hasReportText: (reportText?.length ?? 0) > 100,
    reportLength: reportText?.length ?? 0,
    clipboardLength: clipboardText?.length ?? 0,
    clipboardMatchesReport: clipboardText === reportText,
  };
  await ctx.close();
}

// --- 10. Fresh-clone reproducibility ---
{
  const response = await fetch('https://github.com/Georgefifth/wall-verdict');
  results['10_fresh_clone'] = { repoStatus: response.status, repoOk: response.status === 200 };
}

await browser.close();

import { writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, 'results.json');
writeFileSync(outPath, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
