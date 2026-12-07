// Sprint-01 round 2: where focus is after Tab leaves an invalid field, and what the tag shows before any check.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const R = {};
const browser = await chromium.launch();
try {
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
const page = await ctx.newPage();
await page.goto(URL, { waitUntil: "load" });
await page.locator(".layer-table select").first().waitFor();
const act = () => page.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 60); });
const st = async () => ({ focus: await act(), tag: await page.locator(".climate-field .example-tag").innerText(), edited: await page.locator(".climate-edited-tag").count(), invalid: await page.locator(".climate-month input[aria-invalid=true]").count(), jan: await page.evaluate(() => { const i = document.querySelectorAll(".climate-month input"); return i[0].value + "/" + i[1].value + "/" + i[2].value; }), feb: await page.evaluate(() => { const i = document.querySelectorAll(".climate-month input"); return i[3].value + "/" + i[4].value; }), subline: await page.locator(".verdict-subline").count(), total: await page.evaluate(() => document.querySelector(".verdict-subline")?.innerText.match(/year: ([0-9.]+) g/)?.[1] ?? null) });
await page.getByRole("button", { name: /customise monthly weather/i }).first().click();
const t = page.getByRole("textbox", { name: "January outdoor temperature in degrees Celsius", exact: true });
const h = page.getByRole("textbox", { name: "January outdoor relative humidity in percent", exact: true });
const commit = async (loc, v) => { await loc.click(); await loc.press("Control+a"); await loc.pressSequentially(v); await loc.press("Tab"); };
await commit(t, "-5"); await page.waitForTimeout(600); R.afterValidTemp_noCheck = await st();
await commit(h, "abc");
const series = []; for (const ms of [50, 200, 600, 1500]) { await page.waitForTimeout(ms); series.push({ at: ms, ...(await st()) }); }
R.afterInvalidTab = series;
// click on neutral text (headline), then read focus
await page.locator("h1").click(); await page.waitForTimeout(400);
R.afterClickHeadline = await st();
// type into February by click
const febT = page.getByRole("textbox", { name: "February outdoor temperature in degrees Celsius", exact: true });
await commit(febT, "10"); await page.waitForTimeout(600); R.afterFebClickType = await st();
// now run the check with the invalid field present
await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(700);
R.afterCheckWhileInvalid = { ...(await st()), sentence: await page.evaluate(() => document.querySelector(".verdict-sentence")?.innerText ?? null), copy: await page.getByRole("button", { name: /copy the report/i }).count(), reportStatus: await page.evaluate(() => document.querySelector(".report-status")?.innerText ?? null) };
await page.screenshot({ path: "evidence/eval/sprint-01-r3/check-first-time-while-invalid.png" });
// fix the field, then check
await commit(h, "84"); await page.waitForTimeout(600); R.afterFix_noCheck = await st();
await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(700);
R.afterCheckValid = await st();
fs.writeFileSync("evidence/eval/sprint-01-r3/focus-after-tab.json", JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
