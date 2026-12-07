import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const R = {};
const log = (k, v) => { R[k] = v; console.log(`== ${k}: ` + (typeof v === "string" ? v : JSON.stringify(v))); };
const browser = await chromium.launch();

// ---------- keyboard: does Enter / Space open the month detail? ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.waitForTimeout(300);
  const cell = page.locator(".verdict-band .month-strip .month-cell").nth(0);
  await cell.focus(); await page.waitForTimeout(100);
  const st = () => page.evaluate(() => ({ open: document.querySelectorAll("dialog[open]").length, caption: document.querySelector(".chart-caption")?.innerText.slice(0, 30), active: (document.activeElement?.getAttribute("aria-label") || document.activeElement?.innerText || "").slice(0, 40) }));
  console.log("focused only:", JSON.stringify(await st()));
  await page.keyboard.press("Enter"); await page.waitForTimeout(500);
  console.log("after Enter:", JSON.stringify(await st()));
  await page.keyboard.press("Space"); await page.waitForTimeout(500);
  console.log("after Space:", JSON.stringify(await st()));
  await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  console.log("after Escape:", JSON.stringify(await st()));
  await cell.click(); await page.waitForTimeout(400);
  console.log("after mouse click:", JSON.stringify(await st()));
  await page.screenshot({ path: `${OUT}/edge-12-month-detail-click.png` });
  await page.getByRole("button", { name: /back to the year/i }).click(); await page.waitForTimeout(200);
  console.log("after Back to the year:", JSON.stringify(await st()));
  await ctx.close();
}
// ---------- zoom 200 % (CSS viewport 683x312) and 360 px ----------
for (const [w, h, tag] of [[683, 313, "zoom200"], [360, 740, "w360"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  const l = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth, primaryY: Math.round(document.querySelector(".pill-primary").getBoundingClientRect().y) }));
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth, verdictTop: Math.round(document.querySelector(".verdict-panel").getBoundingClientRect().y), limitationVisible: (() => { const b = document.querySelector(".limitation").getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; })(), stripBottom: Math.round(document.querySelector(".month-strip").getBoundingClientRect().bottom), ih: innerHeight }));
  await page.screenshot({ path: `${OUT}/edge-13-${tag}.png` });
  log(`${tag}`, { landing: l, result: r });
  await ctx.close();
}

// ---------- slow network: delay the JS bundle 5 s ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.route("**/assets/*.js", async (route) => { await new Promise((r) => setTimeout(r, 5000)); await route.continue(); });
  const t0 = Date.now();
  await page.goto(URL, { waitUntil: "commit" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/edge-14-slow-network-1.5s.png` });
  const txt = await page.evaluate(() => document.body.innerText.trim().slice(0, 200));
  await page.waitForSelector("h1", { timeout: 15000 });
  log("slow network", { textAt1_5s: txt, h1AfterMs: Date.now() - t0 });
  await ctx.close();
}
fs.writeFileSync(`${OUT}/edge-results-4.json`, JSON.stringify(R, null, 2));
await browser.close();
