import { chromium } from 'playwright';
const browser = await chromium.launch();
for (const [w, h, out] of [[1366, 625, 'evidence/visual-refine/desktop.png'], [390, 760, 'evidence/visual-refine/mobile.png']]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
  if (w < 500) { await page.locator('.sticky-bar button').click(); }
  else { await page.locator('#wall-form button[type="submit"]').click(); }
  await page.waitForSelector('.verdict-sentence');
  await page.locator('.verdict-band').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: out });
  await page.close();
}
await browser.close();
console.log('shots ok');
