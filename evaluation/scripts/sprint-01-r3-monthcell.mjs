import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
try {
const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto(URL, { waitUntil: "load" });
await page.locator(".layer-table select").first().waitFor();
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.locator(".verdict-sentence").waitFor({ timeout: 10000 });
await page.waitForTimeout(500);
const cells = await page.evaluate(() => [...document.querySelectorAll(".verdict-band .month-strip .month-cell")].map((c) => ({ text: c.innerText.replace(/\s+/g, " ").trim(), aria: c.getAttribute("aria-label"), rows: [...c.querySelectorAll("*")].filter((e) => e.children.length === 0 && e.textContent.trim()).map((e) => `${e.tagName.toLowerCase()}.${e.className}:${e.textContent.trim()}`) })));
fs.writeFileSync("evidence/eval/sprint-01-r3/month-cells-390.json", JSON.stringify(cells, null, 2));
console.log(JSON.stringify(cells.slice(0, 3), null, 1));
await page.locator(".verdict-band .month-strip").screenshot({ path: "evidence/eval/sprint-01-r3/month-strip-390-2x.png" });
} finally {
  await browser.close();
}
