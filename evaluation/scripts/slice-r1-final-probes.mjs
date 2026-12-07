import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r1";
const browser = await chromium.launch();
const R = {};
// accumulating state at desktop
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
  await page.goto(URL, { waitUntil: "load" });
  const sels = page.locator(".layer-table select"), ins = page.locator(".layer-table input");
  await ins.nth(0).fill("215");
  await ins.nth(1).fill("60");
  await sels.nth(2).selectOption({ label: "Lime plaster — Baumit Klima RK 70 N" });
  await page.locator(".conditions-row input").nth(1).fill("70");
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/case-13-accumulating-verdict-fold.png` });
  await page.locator(".verdict-band .checks").screenshot({ path: `${OUT}/case-13-accumulating-checks.png` });
  await page.locator(".chart-holder").screenshot({ path: `${OUT}/case-13-accumulating-chart.png` });
  R.accumulating = await page.evaluate(() => ({ verdict: document.querySelector(".verdict-sentence").innerText, checks: [...document.querySelectorAll(".verdict-band .check-row")].map((r) => r.innerText.replace(/\s+/g, " ").slice(0, 200)), drawing: document.querySelector(".drawing-holder").innerText.replace(/\n/g, " | ") }));
  await page.close();
}
// mobile: month detail sheet + unnamed controls after interaction
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.waitForTimeout(300);
  await page.locator(".verdict-band .month-strip .month-cell").nth(0).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/mobile-month-detail.png` });
  R.mobileDialog = await page.evaluate(() => { const d = document.querySelector("dialog[open]"); const r = d.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), closeLabel: d.querySelector("button")?.getAttribute("aria-label"), closeH: Math.round(d.querySelector("button").getBoundingClientRect().height) }; });
  await page.getByRole("button", { name: /back to the year/i }).click();
  await page.waitForTimeout(200);
  R.mobileUnnamed = await page.evaluate(() => [...document.querySelectorAll("button,a,select,input,summary,[role=button]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).filter((e) => !(e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || (e.innerText || "").trim() || (e.labels && e.labels.length) || (e.getAttribute("title")))).map((e) => e.outerHTML.slice(0, 160)));
  // small text on mobile: which visible text is under 14px
  R.mobileSmall = await page.evaluate(() => { const m = {}; for (const e of document.querySelectorAll("body *")) { if (e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const fs = getComputedStyle(e).fontSize; if (parseFloat(fs) < 14) { const k = `${fs} .${String(e.className).split(" ")[0] || e.tagName}`; m[k] = (m[k] || 0) + 1; } } } return m; });
  // mobile comparison month cells crowding
  await page.getByRole("button", { name: /compare a second build-up/i }).first().click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /add the un-insulated baseline/i }).first().click();
  await page.waitForTimeout(300);
  await page.locator(".comparison-band").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/mobile-comparison-segmented.png` });
  await ctx.close();
}
// desktop comparison cell crowding at 1366
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
  await page.goto(URL, { waitUntil: "load" });
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.getByRole("button", { name: /compare a second build-up/i }).first().click();
  await page.waitForTimeout(300);
  await page.locator(".comparison-band").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.locator(".comparison-band").screenshot({ path: `${OUT}/design-comparison-two-columns.png` });
  R.cellOverflow = await page.evaluate(() => [...document.querySelectorAll(".comparison-column .month-cell")].filter((c) => c.scrollWidth > c.clientWidth + 1).map((c) => `${c.innerText.replace(/\n/g, " ")} sw=${c.scrollWidth} cw=${c.clientWidth}`));
  await page.close();
}
console.log(JSON.stringify(R, null, 1));
fs.writeFileSync(`${OUT}/final-probes.json`, JSON.stringify(R, null, 2));
await browser.close();
