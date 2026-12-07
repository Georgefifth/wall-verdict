// Final round 1: element screenshots of the NaN row in the layer sources list.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
const URL = "https://stem-for-tomorrow.vercel.app";
const OUT = "evidence/eval/final-r1";
const browser = await chromium.launch();
try {
  for (const [w, h] of [[1366, 625], [390, 760]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
    const f = page.locator(".layer-thickness").nth(0);
    await f.click(); await f.press("Control+a"); await f.pressSequentially("Test"); await f.press("Tab");
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: /add a layer/i }).click();
    await page.waitForTimeout(600);
    const info = await page.evaluate(() => { const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /sd NaN/.test(e.textContent || "")); if (!el) return null; const d = el.closest("details"); return { text: el.textContent.trim().slice(0, 80), inDetails: !!d, detailsOpen: d ? d.open : null, summary: d?.querySelector("summary")?.innerText, detailsDisplay: d ? getComputedStyle(d).display : null, parentVisible: el.offsetParent !== null }; });
    const det = page.locator("details").filter({ hasText: /Where these numbers come from/ }).first();
    if (info && info.inDetails && !info.detailsOpen) await det.locator("summary").first().click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(300);
    info.after = await page.evaluate(() => { const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /sd NaN/.test(e.textContent || "")); return el ? { visible: el.offsetParent !== null, rect: el.getBoundingClientRect().toJSON() } : null; });
    if (!info?.after?.visible) { console.log(w, JSON.stringify(info), "NOT VISIBLE"); await ctx.close(); continue; }
    const el = page.getByText(/sd NaN/).first();
    await el.scrollIntoViewIfNeeded();
    const box = await el.boundingBox();
    await page.screenshot({ path: `${OUT}/nan-row-${w}x${h}.png`, clip: { x: 0, y: Math.max(0, box.y - 110), width: w, height: Math.min(h - Math.max(0, box.y - 110), 330) } });
    console.log(w, JSON.stringify(info), box);
    await ctx.close();
  }
} finally {
  await browser.close();
}
