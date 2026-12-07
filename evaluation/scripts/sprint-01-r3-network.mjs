import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = {};
const browser = await chromium.launch();
try {
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const tempInput = (page, i) => page.getByRole("textbox", { name: `${monthNames[i]} outdoor temperature in degrees Celsius`, exact: true });
const st = (loc) => loc.evaluate((el) => ({ value: el.value, ariaInvalid: el.getAttribute("aria-invalid"), focused: document.activeElement === el, label: el.getAttribute("aria-label") }));
const snap = (page) => page.evaluate(() => [...document.querySelectorAll(".climate-month")].map((m, i) => `${i}:${[...m.querySelectorAll("input")].map((x) => x.value + (x.getAttribute("aria-invalid") ? "!" : "")).join("/")}`).join(" "));

// A. replicate the first script's flow with timestamps on every request
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: URL });
  const page = await ctx.newPage();
  const reqs = [];
  page.on("request", (r) => reqs.push({ t: Date.now(), url: r.url(), type: r.resourceType() }));
  page.on("response", (r) => { const q = reqs.find((x) => x.url === r.url() && x.status === undefined); if (q) q.status = r.status(); });
  page.on("framenavigated", (f) => reqs.push({ t: Date.now(), url: "NAVIGATED " + f.url(), nav: true }));
  await page.goto(URL, { waitUntil: "load" });
  const toggle = page.getByRole("button", { name: /customise monthly weather/i }).first();
  await toggle.click(); await toggle.focus();
  await page.keyboard.press("Enter"); await page.keyboard.press("Space");
  await page.locator("#climate-editor").screenshot({ path: `${OUT}/tmp-a.png` });
  await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(500);
  const mark = reqs.length;
  const tEdit = Date.now();
  await tempInput(page, 0).fill("-5"); await tempInput(page, 0).press("Tab");
  await page.waitForTimeout(300);
  const duringEdit = reqs.slice(mark).map((q) => ({ ...q, sinceEditMs: q.t - tEdit }));
  await page.screenshot({ path: `${OUT}/tmp-b.png` });
  const afterScreenshot = reqs.slice(mark).length;
  await page.getByRole("button", { name: /copy the report/i }).first().click(); await page.waitForTimeout(400);
  await page.evaluate(() => navigator.clipboard.readText());
  const afterCopy = reqs.slice(mark).length;
  const perf = await page.evaluate((ms) => performance.getEntriesByType("resource").filter((e) => e.responseEnd > performance.now() - ms).length, Date.now() - tEdit);
  R.networkReplication = { totalRequests: reqs.length, requestsDuringEdit: duringEdit, afterScreenshot, afterCopy, perfResourceEntriesSinceEdit: perf, url: page.url(), navCount: reqs.filter((q) => q.nav).length, allWithStatus: reqs.map((q) => ({ url: q.url.slice(38, 80), type: q.type, status: q.status })) };
  await ctx.close();
}

// B. two invalid values typed in turn, tracking focus before each keystroke
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.getByRole("button", { name: /customise monthly weather/i }).first().click();
  await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(400);
  const jan = tempInput(page, 0), feb = tempInput(page, 1);
  const S = { steps: [] };
  S.steps.push({ step: "start", fields: await snap(page) });
  await jan.click(); await jan.press("Control+a"); await jan.pressSequentially("-31"); await page.waitForTimeout(100);
  S.steps.push({ step: "typed -31 in Jan (no commit)", fields: await snap(page), focus: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) });
  await jan.press("Tab"); await page.waitForTimeout(200);
  S.steps.push({ step: "Tab out of Jan", fields: await snap(page), jan: await st(jan), focus: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) });
  await feb.click(); S.steps.push({ step: "clicked Feb", focus: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) });
  await feb.press("Control+a"); await feb.pressSequentially("46"); await page.waitForTimeout(100);
  S.steps.push({ step: "typed 46 in Feb (no commit)", fields: await snap(page), jan: await st(jan), feb: await st(feb), focus: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) });
  await feb.press("Tab"); await page.waitForTimeout(200);
  S.steps.push({ step: "Tab out of Feb", fields: await snap(page), jan: await st(jan), feb: await st(feb), focus: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) });
  // same again, but reach Feb with the mouse after the first error and type slowly
  await jan.click(); await jan.press("Control+a"); await jan.pressSequentially("-20"); await jan.press("Tab"); await page.waitForTimeout(200);
  S.steps.push({ step: "corrected Jan to -20", fields: await snap(page), tag: await page.locator(".climate-field .example-tag").innerText() });
  await feb.click(); await page.waitForTimeout(100);
  S.steps.push({ step: "clicked Feb (valid state)", focus: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) });
  await feb.press("Control+a"); await feb.pressSequentially("46"); await page.waitForTimeout(100);
  S.steps.push({ step: "typed 46 in Feb", fields: await snap(page), jan: await st(jan), feb: await st(feb) });
  await feb.press("Tab"); await page.waitForTimeout(200);
  S.steps.push({ step: "Tab out of Feb", fields: await snap(page), jan: await st(jan), feb: await st(feb), focus: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) });
  await page.locator(".climate-months").screenshot({ path: `${OUT}/climate-e1-second-invalid-2x.png` });
  R.secondInvalid = S;
  await ctx.close();
}
fs.writeFileSync(`${OUT}/climate-network-and-second-invalid.json`, JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
