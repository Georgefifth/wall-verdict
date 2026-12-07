import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const URL = 'https://stem-for-tomorrow.vercel.app';
const notes = [];
const metrics = {};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
const page = await ctx.newPage();

async function snap(name) {
  const path = join(__dirname, `${name}.png`);
  await page.screenshot({ path, fullPage: false });
  notes.push(`Screenshot: ${name}.png`);
}

// --- Step 0: Open the live URL ---
const t0 = Date.now();
await page.goto(URL, { waitUntil: 'networkidle' });
const tLoad = Date.now() - t0;
metrics['load_ms'] = tLoad;
notes.push(`Step 0: Page loaded in ${tLoad}ms`);
await page.waitForTimeout(1500);
await snap('00-landing');

// --- Step 1: Verify first-visit clarity ---
const headline = await page.locator('h1').textContent();
const lead = await page.locator('.lead').textContent();
const exampleNote = await page.locator('.example-note').textContent();
const primaryBtn = await page.locator('.action-row button[type="submit"]').textContent();
const btnBox = await page.locator('.action-row button[type="submit"]').boundingBox();
metrics['headline'] = headline?.trim();
metrics['primaryBtn'] = primaryBtn?.trim();
metrics['btnBottom'] = btnBox ? Math.round(btnBox.y + btnBox.height) : null;
metrics['aboveFold'] = btnBox ? btnBox.y + btnBox.height <= 625 : false;
notes.push(`Step 1: Headline="${headline?.trim()}", primary button bottom=${metrics.btnBottom}px, aboveFold=${metrics.aboveFold}`);

// --- Step 2: Click "Check this wall, month by month" ---
const t1 = Date.now();
await page.locator('.action-row button[type="submit"]').click();
await page.waitForTimeout(900);
const tCheck = Date.now() - t1;
metrics['check_ms'] = tCheck;
const verdictSentence = await page.locator('.verdict-sentence').textContent();
const verdictSubline = await page.locator('.verdict-subline').textContent();
metrics['verdictSentence'] = verdictSentence?.trim();
metrics['verdictSubline'] = verdictSubline?.trim();
notes.push(`Step 2: Check completed in ${tCheck}ms. Verdict="${verdictSentence?.trim()}"`);
await snap('01-after-check');

// --- Step 3: Read the verdict details ---
const weatherLine = await page.locator('.verdict-weather').textContent();
const limitation = await page.locator('.limitation').textContent();
const actionLine = await page.locator('.verdict-action').textContent();
metrics['weatherLine'] = weatherLine?.trim().slice(0, 120);
metrics['limitation'] = limitation?.trim().slice(0, 120);
metrics['actionLine'] = actionLine?.trim().slice(0, 120);
notes.push(`Step 3: Weather="${weatherLine?.trim().slice(0, 80)}", Action="${actionLine?.trim().slice(0, 80)}"`);

// --- Step 4: Edit weather (custom climate) ---
const editWeatherBtn = page.locator('button:has-text("Edit weather")');
await editWeatherBtn.scrollIntoViewIfNeeded();
await editWeatherBtn.click();
await page.waitForTimeout(600);
const editorVisible = await page.locator('#climate-editor').isVisible();
const ariaExpanded = await editWeatherBtn.getAttribute('aria-expanded');
const focusLabel = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
metrics['editorVisible'] = editorVisible;
metrics['ariaExpanded'] = ariaExpanded;
metrics['focusAfterEditWeather'] = focusLabel;
notes.push(`Step 4: Editor visible=${editorVisible}, aria-expanded=${ariaExpanded}, focus="${focusLabel}"`);
await snap('02-edit-weather-open');

// Type -5 in January temperature
const janTemp = page.locator('input[aria-label="January outdoor temperature in degrees Celsius"]');
await janTemp.fill('-5');
await janTemp.blur();
await page.waitForTimeout(800);
const customTag = await page.locator('.verdict-weather .example-tag').textContent();
const verdictAfterEdit = await page.locator('.verdict-sentence').textContent();
metrics['customTag'] = customTag?.trim();
metrics['verdictAfterEdit'] = verdictAfterEdit?.trim();
notes.push(`Step 4b: After editing Jan to -5: tag="${customTag?.trim()}", verdict="${verdictAfterEdit?.trim()}"`);
await snap('03-custom-climate');

// --- Step 5: Show worked equations ---
const workedToggle = page.locator('button:has-text("Show worked equations")');
await workedToggle.scrollIntoViewIfNeeded();
await workedToggle.click();
await page.waitForTimeout(500);
const workedVisible = await page.locator('.worked-panel').isVisible().catch(() => false);
const workedText = await page.locator('.worked-panel').textContent().catch(() => '');
metrics['workedVisible'] = workedVisible;
metrics['workedSample'] = workedText?.trim().slice(0, 200);
notes.push(`Step 5: Worked equations visible=${workedVisible}`);
await snap('04-worked-equations');

// --- Step 6: Compare a second build-up ---
await page.goto(URL, { waitUntil: 'networkidle' });
await page.locator('.action-row button[type="submit"]').click();
await page.waitForTimeout(900);
const compareBtn = page.locator('button:has-text("Compare a second build-up")');
await compareBtn.scrollIntoViewIfNeeded();
await compareBtn.click();
await page.waitForTimeout(1200);
const comparisonVisible = await page.locator('.comparison-band').isVisible().catch(() => false);
const comparisonCols = await page.locator('.comparison-band .comparison-column').count().catch(() => 0);
metrics['comparisonVisible'] = comparisonVisible;
metrics['comparisonCols'] = comparisonCols;
notes.push(`Step 6: Comparison visible=${comparisonVisible}, columns=${comparisonCols}`);
await snap('05-comparison');

// --- Step 7: Add un-insulated baseline ---
const baselineBtn = page.locator('button:has-text("Add the un-insulated baseline")');
if (await baselineBtn.isVisible().catch(() => false)) {
  await baselineBtn.scrollIntoViewIfNeeded();
  await baselineBtn.click();
  await page.waitForTimeout(1200);
  const cols3 = await page.locator('.comparison-band .comparison-column').count().catch(() => 0);
  metrics['baselineCols'] = cols3;
  notes.push(`Step 7: After adding baseline, columns=${cols3}`);
  await snap('06-baseline-comparison');
}

// --- Step 8: Copy the report ---
await page.locator('#sources').scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
const copyBtn = page.locator('button:has-text("Copy the report")');
await copyBtn.click();
await page.waitForTimeout(600);
const reportStatus = await page.locator('.report-status').textContent();
const reportText = await page.locator('#report-text').textContent();
metrics['reportStatus'] = reportStatus?.trim();
metrics['reportLength'] = reportText?.length ?? 0;
metrics['reportSample'] = reportText?.trim().slice(0, 300);
notes.push(`Step 8: Report status="${reportStatus?.trim()}", length=${reportText?.length}`);
await snap('07-report');

// --- Step 9: Mobile check (390x760) ---
const mctx = await browser.newContext({ viewport: { width: 390, height: 760 } });
const mpage = await mctx.newPage();
await mpage.goto(URL, { waitUntil: 'networkidle' });
await mpage.waitForTimeout(1000);
const mScrollWidth = await mpage.evaluate(() => document.documentElement.scrollWidth);
const mInnerWidth = await mpage.evaluate(() => window.innerWidth);
metrics['mobile_noOverflow'] = mScrollWidth <= mInnerWidth;
metrics['mobile_scrollWidth'] = mScrollWidth;
await mpage.locator('.sticky-bar button[type="submit"]').click();
await mpage.waitForTimeout(900);
const mVerdict = await mpage.locator('.verdict-sentence').isVisible().catch(() => false);
metrics['mobile_verdictVisible'] = mVerdict;
notes.push(`Step 9: Mobile 390x760 — noOverflow=${metrics.mobile_noOverflow}, verdictVisible=${mVerdict}`);
const mpath = join(__dirname, '08-mobile-390x760.png');
await mpage.screenshot({ path: mpath, fullPage: false });
await mctx.close();

await browser.close();

// Write notes and metrics
writeFileSync(join(__dirname, 'notes.md'), [
  '# Pitch Rehearsal — Wall Verdict',
  '',
  `Run: ${new Date().toISOString()}`,
  `URL: ${URL}`,
  `Viewport: 1366x625 (desktop), 390x760 (mobile)`,
  '',
  '## Observed metrics',
  '',
  '```json',
  JSON.stringify(metrics, null, 2),
  '```',
  '',
  '## Step-by-step notes',
  '',
  ...notes.map(n => `- ${n}`),
  '',
  '## Screenshots',
  '',
  ...notes.filter(n => n.startsWith('Screenshot:')).map(n => `- \`${n.replace('Screenshot: ', 'evidence/rehearsal/')}\``),
].join('\n'));

writeFileSync(join(__dirname, 'metrics.json'), JSON.stringify(metrics, null, 2));

console.log('Rehearsal complete.');
console.log(JSON.stringify(metrics, null, 2));
