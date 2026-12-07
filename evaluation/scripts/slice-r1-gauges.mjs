import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r1";
const browser = await chromium.launch();
const R = {};
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(300);
const geo = () => page.evaluate(() => [...document.querySelectorAll(".verdict-band .gauge")].map((g) => {
  const rule = g.querySelector(".gauge-rule").getBoundingClientRect();
  const rel = (e) => { const r = e.getBoundingClientRect(); return +((r.x + r.width / 2 - rule.x) / rule.width * 100).toFixed(1); };
  return { flag: g.querySelector(".gauge-flag")?.innerText, flagPct: g.querySelector(".gauge-flag") ? rel(g.querySelector(".gauge-flag")) : null, tickPct: rel(g.querySelector(".gauge-tick")), passEndPct: rel(g.querySelector(".pass-end")), failEndPct: rel(g.querySelector(".fail-end")) };
}));
R.example = await geo();
await page.locator(".verdict-band .checks").screenshot({ path: `${OUT}/check-13-gauges-example.png` });
// baseline
await page.getByRole("button", { name: /compare a second build-up/i }).first().click();
await page.getByRole("button", { name: /add the un-insulated baseline/i }).first().click();
await page.waitForTimeout(300);
R.baseline = await geo();
await page.locator(".verdict-band .checks").screenshot({ path: `${OUT}/check-13-gauges-baseline.png` });
// a build-up that keeps water: thin brick + PIR inside at 75 % RH -> look for a retained > 0 state
await page.getByRole("button", { name: /edit this build-up/i }).nth(0).click();
const sels = page.locator(".layer-table select");
await sels.nth(1).selectOption({ label: "Rigid foam insulation board (PIR) — Ediltec POLIISO EXTRA" });
await page.locator(".layer-table input").nth(0).fill("215");
await page.locator(".conditions-row input").nth(1).fill("85");
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(300);
R.retained = await page.evaluate(() => ({ verdict: document.querySelector(".verdict-sentence").innerText, subline: document.querySelector(".verdict-subline").innerText, action: document.querySelector(".verdict-action").innerText, mouldRow: document.querySelectorAll(".verdict-band .check-row")[2].innerText.replace(/\s+/g, " ").slice(0, 330) }));
R.retainedGeo = await geo();
await page.screenshot({ path: `${OUT}/check-13-accumulating-verdict.png` });
await page.locator(".verdict-band .checks").screenshot({ path: `${OUT}/check-13-gauges-accumulating.png` });
// font sizes of reading text
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(300);
R.fonts = await page.evaluate(() => {
  const q = (sel) => [...document.querySelectorAll(sel)].slice(0, 3).map((e) => `${getComputedStyle(e).fontSize}/${getComputedStyle(e).lineHeight} ${getComputedStyle(e).fontFamily.split(",")[0]}`);
  return { body: getComputedStyle(document.body).fontSize, lead: q(".lead"), subline: q(".verdict-subline"), limitation: q(".limitation"), action: q(".verdict-action"), clause: q(".check-clause"), gaugeCaption: q(".gauge-caption"), gaugeLimit: q(".gauge-limit"), monthQty: q(".m-qty"), monthWord: q(".m-word"), layerTh: q(".layer-thickness"), sourceNote: q(".sources-table td p, .sources-table small"), footer: q("footer, .page > p:last-child") };
});
// 4-layer solve evidence
await page.locator(".layer-table input").nth(0).fill("215");
await page.getByRole("button", { name: /add a layer/i }).first().click();
const n = await page.locator(".layer-table select").count();
await page.locator(".layer-table select").nth(n - 1).selectOption({ label: "Cement-lime render, exterior topcoat — Baumit SEP" });
await page.locator(".layer-table input").nth(n - 1).fill("15");
await page.getByRole("button", { name: `Move layer ${n} towards the outside` }).click();
await page.getByRole("button", { name: `Move layer ${n - 1} towards the outside` }).click();
const before = await page.evaluate(() => document.querySelector(".uvalue-line")?.innerText);
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(300);
R.fourLayer = await page.evaluate(() => ({ uBeforeSolve: null, u: document.querySelector(".uvalue-line")?.innerText, drawing: document.querySelector(".drawing-holder").innerText.replace(/\n/g, " | "), sd: document.querySelectorAll(".verdict-band .check-row")[0].innerText.match(/Total sd[^.]*\./)?.[0] }));
// hand U for render 15 + brick 215 + wood 50 + plasterboard 12.5
R.fourLayer.handU = +(1 / (0.13 + 0.015 / 0.89 + 0.215 / 0.72 + 0.05 / 0.038 + 0.0125 / 0.25 + 0.04)).toFixed(3);
await page.screenshot({ path: `${OUT}/check-10-four-layer.png` });
console.log(JSON.stringify(R, null, 1));
fs.writeFileSync(`${OUT}/gauges-fonts.json`, JSON.stringify(R, null, 2));
await browser.close();
