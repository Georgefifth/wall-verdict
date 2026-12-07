import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: "load" });
const geo = () => page.evaluate(() => [...document.querySelectorAll(".verdict-band .gauge")].map((g) => {
  const rule = g.querySelector(".gauge-rule").getBoundingClientRect();
  const f = g.querySelector(".gauge-flag").getBoundingClientRect();
  const t = g.querySelector(".gauge-tick").getBoundingClientRect();
  const pc = (x) => +((x - rule.x) / rule.width * 100).toFixed(1);
  const limit = g.querySelector(".gauge-limit")?.innerText.replace(/\s+/g, " ").slice(0, 60);
  const status = g.closest(".check-row")?.querySelector(".check-status, .status")?.innerText.replace(/\s+/g, " ");
  return { text: g.querySelector(".gauge-flag").innerText, limit, status, pillLeft: pc(f.x), pillCentre: pc(f.x + f.width / 2), pillRight: pc(f.x + f.width), tick: pc(t.x + t.width / 2), passEnd: 0.8, failEnd: 99.2 };
}));
const R = { cases: {} };
const record = async (name) => { await page.waitForTimeout(250); R.cases[name] = { subline: await page.locator(".verdict-subline").innerText(), gauges: await geo() }; await page.locator(".verdict-band .checks").first().screenshot({ path: `${OUT}/gauge-sweep-${Object.keys(R.cases).length}-${name}.png` }); };
const check = () => page.getByRole("button", { name: /check this wall/i }).first().click();
const sels = page.locator(".layer-table select"); const ins = page.locator(".layer-table input"); const cond = page.locator(".conditions-row input");
await check(); await record("example-1347");
// small failing amount: 215 brick + 60 PIR at 65 % RH
await ins.nth(0).fill("215"); await sels.nth(1).selectOption({ label: "Rigid foam PIR — Ediltec" }); await cond.nth(1).fill("65"); await check(); await record("PIR-65rh");
await cond.nth(1).fill("70"); await check(); await record("PIR-70rh");
// representative failing mould case at 55 % (baseline 215 + 12.5 board)
await cond.nth(1).fill("55"); await sels.nth(1).selectOption({ label: "Gypsum plasterboard — Rigips" }); await ins.nth(1).fill("12.5"); await page.locator(".layer-table").getByRole("button", { name: /remove layer 3/i }).click().catch(() => {});
await page.waitForTimeout(200);
if (await sels.count() > 2) await page.locator(".layer-table tr, .layer-table [class*=row]").nth(2).getByRole("button", { name: /remove/i }).click().catch(() => {});
await page.waitForTimeout(200);
R.baselineLayers = await page.evaluate(() => [...document.querySelectorAll(".layer-table select")].map((s) => s.selectedOptions[0].textContent));
await check(); await record("baseline-frsi-0749");
fs.writeFileSync(`${OUT}/gauge-sweep.json`, JSON.stringify(R, null, 2));
for (const [k, v] of Object.entries(R.cases)) { console.log("==", k, "|", v.subline.slice(0, 160)); for (const g of v.gauges) console.log(`   ${g.text.padEnd(32)} pill L/C/R ${g.pillLeft}/${g.pillCentre}/${g.pillRight}  tick ${g.tick}  | ${g.limit}`); }
console.log("baselineLayers", R.baselineLayers);
await browser.close();
