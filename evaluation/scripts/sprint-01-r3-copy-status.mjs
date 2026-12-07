// Sprint-01 round 2: what the page says after "Copy the report" while a month value is invalid.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
try {
const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const out = [];
for (let rep = 0; rep < 3; rep++) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.locator(".layer-table select").first().waitFor();
  await page.getByRole("button", { name: /customise monthly weather/i }).first().click();
  const t = page.getByRole("textbox", { name: `${names[0]} outdoor temperature in degrees Celsius`, exact: true });
  const h = page.getByRole("textbox", { name: `${names[0]} outdoor relative humidity in percent`, exact: true });
  const commit = async (loc, v) => { await loc.click(); await loc.press("Control+a"); await loc.pressSequentially(v); await loc.press("Tab"); await page.waitForTimeout(600); };
  const act = () => page.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 44); });
  const rec = { rep };
  await commit(t, "-5"); rec.afterTemp = await act();
  await commit(h, "abc"); rec.afterHum = await act();
  rec.later = []; for (const ms of [400, 1500]) { await page.waitForTimeout(ms); rec.later.push({ at: ms, focus: await act() }); }
  await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(600);
  rec.afterCheck = await act();
  rec.state = await page.evaluate(() => ({ tag: document.querySelector(".climate-field .example-tag")?.innerText, sentence: document.querySelector(".verdict-sentence")?.innerText ?? null, copy: [...document.querySelectorAll("button")].filter((b) => /copy the report/i.test(b.innerText)).length, status: document.querySelector(".report-status")?.innerText ?? null, activeInvalid: document.activeElement.getAttribute("aria-invalid") }));
  out.push(rec); await ctx.close();
}
fs.writeFileSync("evidence/eval/sprint-01-r3/copy-status-invalid.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));
} finally {
  await browser.close();
}
