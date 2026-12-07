import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(300);
const st = () => page.evaluate(() => ({ open: document.querySelectorAll("dialog[open]").length, caption: document.querySelector(".chart-caption")?.innerText.slice(8, 24), active: (document.activeElement?.getAttribute("aria-label") || document.activeElement?.innerText || "").slice(0, 34) }));
const cells = page.locator(".verdict-band .month-strip .month-cell");
for (const gap of [0, 50, 400]) {
  await cells.nth(2).click(); await page.waitForTimeout(300);
  await page.keyboard.press("Escape");
  if (gap) await page.waitForTimeout(gap);
  await cells.nth(4).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  console.log(`gap ${gap}ms: Escape -> focus May -> Enter =>`, JSON.stringify(await st()));
  if ((await st()).open) { await page.keyboard.press("Escape"); await page.waitForTimeout(300); }
}
// tab from a month cell to the next and press Enter
await cells.nth(6).focus(); await page.keyboard.press("Tab"); await page.waitForTimeout(100);
console.log("tabbed to:", JSON.stringify(await st()));
await page.keyboard.press("Enter"); await page.waitForTimeout(400);
console.log("then Enter:", JSON.stringify(await st()));
await browser.close();
