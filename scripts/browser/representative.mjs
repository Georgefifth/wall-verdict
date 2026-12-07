import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const URL = process.argv[2] || 'http://localhost:5173';
mkdirSync('evidence/slice/shots', { recursive: true });
mkdirSync('evidence/visual-refine', { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: 'networkidle' });

const rows = page.locator('.layer-rows .layer-row');
async function setRow(i, id, mm) {
  await rows.nth(i).locator('.layer-select').selectOption(id);
  await rows.nth(i).locator('.layer-thickness').fill(mm);
}
async function check() {
  const submit = page.locator('#wall-form button[type="submit"]');
  if (await submit.isVisible()) await submit.click();
  else await page.locator('.sticky-bar button').click();
  await page.waitForSelector('.verdict-sentence', { timeout: 5000 });
  await page.waitForTimeout(150);
}
const verdict = async () => ({
  sentence: (await page.locator('.verdict-sentence').innerText()).trim(),
  subline: (await page.locator('.verdict-subline').innerText()).trim(),
});

await page.screenshot({ path: 'evidence/slice/shots/desktop-01-initial.png' });

// Case A: 215 brick + 60 PIR + 12.5 plasterboard (foam, vapour-closed)
await setRow(0, 'brick', '215');
await setRow(1, 'pir', '60');
await setRow(2, 'plasterboard', '12.5');
await check();
const foam = await verdict();
console.log('FOAM :', foam.sentence);
console.log('FOAM :', foam.subline);
await page.screenshot({ path: 'evidence/slice/shots/desktop-02-verdict-foam.png', fullPage: true });

// Case B: 215 brick + 60 wood-fibre + 12.5 lime plaster (fibre, vapour-open)
await setRow(1, 'wood-fibre', '60');
await setRow(2, 'lime-plaster', '12.5');
await check();
const fibre = await verdict();
console.log('FIBRE:', fibre.sentence);
console.log('FIBRE:', fibre.subline);
await page.screenshot({ path: 'evidence/slice/shots/desktop-03-verdict-fibre.png', fullPage: true });
await page.screenshot({ path: 'evidence/visual-refine/desktop.png', fullPage: true });

// Case C: add un-insulated baseline -> comparison band
await page.locator('.verdict-actions .pill-outline').scrollIntoViewIfNeeded();
await page.locator('.verdict-actions .pill-outline').click();
await page.waitForSelector('.comparison-band', { timeout: 5000 });
await page.waitForTimeout(300);
const comparison = (await page.locator('.comparison-band').innerText()).replace(/\n+/g, ' | ').slice(0, 1200);
console.log('COMPARE:', comparison);
await page.locator('.comparison-band').scrollIntoViewIfNeeded();
await page.screenshot({ path: 'evidence/slice/shots/desktop-04-comparison.png', fullPage: true });

// Month detail dialog on the wettest month
await page.locator('.month-strip button').first().scrollIntoViewIfNeeded();
await page.locator('.month-strip button').first().click();
await page.waitForSelector('dialog[open]', { timeout: 3000 });
await page.waitForTimeout(200);
await page.screenshot({ path: 'evidence/slice/shots/desktop-05-month-dialog.png' });
await page.locator('dialog[open] .pill-outline').click();
await page.waitForTimeout(400);

await page.locator('#sources').scrollIntoViewIfNeeded();
await page.screenshot({ path: 'evidence/slice/shots/desktop-06-sources.png' });

// ---- Mobile pass at 390x760 ----
await page.setViewportSize({ width: 390, height: 760 });
await page.reload({ waitUntil: 'networkidle' });
await page.screenshot({ path: 'evidence/slice/shots/mobile-01-initial.png' });
await setRow(1, 'wood-fibre', '50');
await check();
await page.screenshot({ path: 'evidence/visual-refine/mobile.png', fullPage: true });
await page.screenshot({ path: 'evidence/slice/shots/mobile-02-verdict.png', fullPage: true });
await page.locator('.verdict-actions .pill-outline').scrollIntoViewIfNeeded();
await page.locator('.verdict-actions .pill-outline').click();
await page.waitForSelector('.comparison-band', { timeout: 5000 });
await page.locator('.comparison-band').scrollIntoViewIfNeeded();
await page.screenshot({ path: 'evidence/slice/shots/mobile-03-comparison.png', fullPage: true });
await page.locator('.month-strip button').first().scrollIntoViewIfNeeded();
await page.locator('.month-strip button').first().click();
await page.waitForSelector('dialog[open]', { timeout: 3000 });
await page.screenshot({ path: 'evidence/slice/shots/mobile-04-month-dialog.png' });
await page.locator('dialog[open] .pill-outline').click();

// ---- Discrimination assertions (contract Check 7) ----
const trapped = s => {
  const m = s.match(/Water trapped over the year:\s*([\d.,]+)\s*g/m);
  return m ? Number(m[1].replace(/,/g, '')) : (s.includes('No month condenses') ? 0 : NaN);
};
const foamG = trapped(foam.subline);
const fibreG = trapped(fibre.subline);
const foamDry = foam.sentence.startsWith('No month gets this wall wet');
const fibreWet = !fibre.sentence.startsWith('No month gets this wall wet');
const baselineFailsMould = /Un-insulated baseline[\s\S]*?(fails|0\.7[0-4])/i.test(comparison) || comparison.includes('fails');
const ok = foamDry && fibreWet && (foamG === 0 || Number.isNaN(foamG)) && fibreG >= 50;
console.log('DISCRIMINATION:', JSON.stringify({ foamDry, fibreWet, foamG, fibreG, baselineFailsMould, ok }));
if (!ok) { console.error('Check 7 discrimination FAILED'); process.exitCode = 1; }

await browser.close();
