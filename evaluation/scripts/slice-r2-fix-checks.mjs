import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
await page.goto(URL, { waitUntil: "load" });
const R = {};
// 1. picker label fit (closed select): text width vs available width
R.pickerFit = await page.evaluate(() => [...document.querySelectorAll(".layer-table select")].map((s) => {
  const cs = getComputedStyle(s); const c = document.createElement("canvas").getContext("2d"); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const text = s.selectedOptions[0].textContent; const w = c.measureText(text).width; const box = s.getBoundingClientRect().width;
  return { text, textPx: Math.round(w), boxPx: Math.round(box), arrowPx: 28, fits: w + 28 + 16 < box };
}));
// source link truncation
R.sourceLinks = await page.evaluate(() => [...document.querySelectorAll(".layer-table a")].map((a) => ({ text: a.innerText, clientW: a.clientWidth, scrollW: a.scrollWidth, truncated: a.scrollWidth > a.clientWidth + 1, aria: a.getAttribute("aria-label")?.slice(0, 60) })));
// 2. buttons under the form
R.formButtons = await page.evaluate(() => [...document.querySelectorAll(".pill")].filter((b) => b.getBoundingClientRect().y < 700).map((b) => { const cs = getComputedStyle(b); const r = b.getBoundingClientRect(); return { text: b.innerText.trim(), cls: b.className, bg: cs.backgroundColor, color: cs.color, border: cs.borderTopWidth + " " + cs.borderTopColor, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }));
await page.screenshot({ path: `${OUT}/form-buttons-2x.png`, clip: { x: 100, y: 260, width: 1166, height: 340 } });
// 3. Change these layers -> focus
await page.getByRole("button", { name: /change these layers/i }).first().click(); await page.waitForTimeout(300);
R.changeLayersFocus = await page.evaluate(() => { const e = document.activeElement; return { tag: e.tagName, cls: e.className, aria: e.getAttribute("aria-label"), name: e.getAttribute("name") }; });
// 4. small failing amount gauge (cellulose + OSB at 60 %)
await page.locator(".layer-table input").nth(0).fill("215");
await page.locator(".layer-table select").nth(1).selectOption({ label: "Blown cellulose — Warmcel" });
await page.locator(".layer-table select").nth(2).selectOption({ label: "OSB sheathing — EGGER" });
await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(300);
R.smallFail = await page.evaluate(() => { const g = document.querySelectorAll(".verdict-band .gauge")[0]; const rule = g.querySelector(".gauge-rule").getBoundingClientRect(); const f = g.querySelector(".gauge-flag").getBoundingClientRect(); const t = g.querySelector(".gauge-tick").getBoundingClientRect(); const pc = (x) => +((x - rule.x) / rule.width * 100).toFixed(1); return { subline: document.querySelector(".verdict-subline").innerText, flag: g.querySelector(".gauge-flag").innerText, pillLeft: pc(f.x), pillCentre: pc(f.x + f.width / 2), tick: pc(t.x + t.width / 2), status: g.closest(".check-row").querySelector(".check-status, .status")?.innerText }; });
await page.locator(".verdict-band .checks").first().screenshot({ path: `${OUT}/gauge-small-fail-7g.png` });
fs.writeFileSync(`${OUT}/fix-checks.json`, JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
await browser.close();
