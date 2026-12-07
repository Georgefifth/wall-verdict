import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 760 } });
await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
console.log(await page.evaluate(() => {
  const els = [...document.querySelectorAll('button, input, select, textarea, a[href], summary, [role="button"]')];
  return els.filter(el => {
    const n = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || '').trim();
    const labelled = el.id && document.querySelector(`label[for="${el.id}"]`);
    const wrapped = el.closest('label');
    return !n && !labelled && !wrapped;
  }).map(el => `${el.tagName}.${el.className} type=${el.type || ''}`);
}));
await browser.close();
