import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
await page.locator('#wall-form button[type="submit"]').click();
await page.waitForSelector('.verdict-sentence');
await page.locator('.chart-holder').scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
console.log(await page.evaluate(() => {
  const h = document.querySelector('.chart-holder');
  const svg = h && h.querySelector('svg');
  const cs = h ? getComputedStyle(h) : null;
  return { holder: h && h.getBoundingClientRect().toJSON(), svg: svg && svg.getBoundingClientRect().toJSON(), svgAttrs: svg && { w: svg.getAttribute('width'), h: svg.getAttribute('height'), vb: svg.getAttribute('viewBox') }, display: cs && cs.display, children: h && h.children.length };
}));
await page.screenshot({ path: 'evidence/visual-refine/chartdbg.png' });
await browser.close();
