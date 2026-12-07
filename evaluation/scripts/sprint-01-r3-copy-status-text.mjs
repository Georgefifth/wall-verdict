// Sprint-01 round 2: status text after "Copy the report" with a result on screen and one invalid month value.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
try {
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
await page.goto(URL, { waitUntil: "load" });
await page.locator(".layer-table select").first().waitFor();
await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(500);
await page.getByRole("button", { name: /customise monthly weather/i }).first().click();
const janT = page.locator(".climate-month").nth(0).locator("input").first();
const janH = page.locator(".climate-month").nth(0).locator("input").nth(1);
const commit = async (loc, v) => { await loc.click(); await loc.press("Control+a"); await loc.pressSequentially(v); await loc.press("Tab"); await page.waitForTimeout(600); };
await commit(janT, "-5"); await commit(janH, "abc");
const read = () => page.evaluate(() => ({ status: document.querySelector(".report-status")?.innerText ?? null, tag: document.querySelector(".climate-field .example-tag")?.innerText, total: document.querySelector(".verdict-subline")?.innerText.match(/year: ([0-9.]+) g/)?.[1], reportOutside: document.querySelector("#report-text").innerText.split("\n").find((l) => /^Outside:/.test(l)), reportCond: document.querySelector("#report-text").innerText.split("\n").find((l) => /^Condensation:/.test(l)) }));
const out = { beforeCopy: await read() };
const btn = page.getByRole("button", { name: /copy the report/i });
out.buttonEnabled = await btn.first().isEnabled();
await btn.first().click(); await page.waitForTimeout(300);
out.afterCopy = await read();
const clip = await page.evaluate(() => navigator.clipboard.readText());
out.clipboard = { outside: clip.split("\n").find((l) => /^Outside:/.test(l)), cond: clip.split("\n").find((l) => /^Condensation:/.test(l)), chars: clip.length };
await page.locator("#report-text").scrollIntoViewIfNeeded();
await page.locator(".report-status").screenshot({ path: "evidence/eval/sprint-01-r3/copy-status-invalid-2x.png" }).catch(() => {});
fs.writeFileSync("evidence/eval/sprint-01-r3/copy-status-invalid.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));
} finally {
  await browser.close();
}
