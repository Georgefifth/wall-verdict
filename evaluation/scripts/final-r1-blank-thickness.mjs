// Final round 1: blank thickness handling, per contracts/slice.md edge case 1.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = "https://stem-for-tomorrow.vercel.app";
const OUT = "evidence/eval/final-r1";
const browser = await chromium.launch();
const R = {};
try {
  for (const [w, h] of [[1366, 625], [390, 760]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
    const rows = [];
    for (const [name, value, commit] of [["blank-tab", "", "Tab"], ["blank-click-elsewhere", "", "click"], ["zero", "0", "Tab"], ["space", " ", "Tab"], ["decimal", "12.5x", "Tab"], ["enter-blank", "", "Enter"], ["401", "401", "Tab"], ["total-over-1000", "400", "Tab"]]) {
      await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
      const f = page.locator(".layer-thickness").nth(0);
      await f.click(); await f.press("Control+a"); if (value !== "") await f.pressSequentially(value);
      if (name === "total-over-1000") { for (const i of [1, 2]) { const g = page.locator(".layer-thickness").nth(i); await g.click(); await g.press("Control+a"); await g.pressSequentially("400"); await g.press("Tab"); } }
      if (commit === "Tab") await f.press("Tab"); else if (commit === "Enter") await f.press("Enter"); else await page.locator("h1").click();
      await page.waitForTimeout(400);
      const afterCommit = { value: await f.inputValue(), invalid: await f.getAttribute("aria-invalid"), msg: await page.evaluate(() => [...document.querySelectorAll("[role=alert], .field-error")].filter((e) => e.offsetParent !== null).map((e) => e.innerText.trim().slice(0, 160)).filter(Boolean).slice(0, 3)) };
      const beforeVerdict = await page.locator(".verdict-sentence").count();
      if (commit !== "Enter") { await page.getByRole("button", { name: /check this wall/i }).filter({ visible: true }).first().click(); await page.waitForTimeout(600); }
      const afterCheck = { value: await f.inputValue().catch(() => null), verdict: await page.locator(".verdict-sentence").count() ? (await page.locator(".verdict-sentence").innerText()).slice(0, 70) : null, msg: await page.evaluate(() => [...document.querySelectorAll("[role=alert], .field-error")].filter((e) => e.offsetParent !== null).map((e) => e.innerText.trim().slice(0, 160)).filter(Boolean).slice(0, 3)), focus: await page.evaluate(() => (document.activeElement.getAttribute("aria-label") || document.activeElement.innerText || document.activeElement.tagName).slice(0, 60)) };
      rows.push({ name, value, afterCommit, verdictBeforeClick: beforeVerdict, afterCheck });
      if (name === "blank-tab") await page.screenshot({ path: `${OUT}/blank-thickness-after-check-${w}x${h}.png` });
    }
    R[`${w}x${h}`] = rows;
    await ctx.close();
  }
  fs.writeFileSync(`${OUT}/blank-thickness.json`, JSON.stringify(R, null, 2));
  console.log(JSON.stringify(R, null, 1).slice(0, 6000));
} finally {
  await browser.close();
}
