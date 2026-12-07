import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
const page = await ctx.newPage();
const state = async (label) => {
  const s = await page.evaluate(() => ({
    name: document.querySelector(".wall-name")?.value,
    layers: [...document.querySelectorAll(".layer-table .layer-row, .layer-table [class*=row]")].map((r) => ({
      sel: r.querySelector("select")?.selectedOptions[0]?.textContent,
      th: r.querySelector("input")?.value,
    })).filter((l) => l.sel),
    selects: [...document.querySelectorAll(".layer-table select")].map((s) => s.selectedOptions[0]?.textContent),
    inputs: [...document.querySelectorAll(".layer-table input")].map((i) => i.value),
    cond: [...document.querySelectorAll(".conditions-row input")].map((i) => i.value),
    climate: document.querySelector(".conditions-row select")?.value,
    buttons: [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => b.innerText.trim()),
    segments: [...document.querySelectorAll(".segment")].map((b) => `${b.innerText.trim()}${b.classList.contains("active") ? "*" : ""} ${Math.round(b.getBoundingClientRect().width)}`),
    cols: [...document.querySelectorAll(".comparison-column")].map((c) => c.getAttribute("aria-label")),
    drawing: document.querySelector(".drawing-holder")?.innerText.replace(/\n/g, " | "),
  }));
  console.log(`\n=== ${label}\n` + JSON.stringify(s, null, 1));
};
await page.goto(URL, { waitUntil: "load" });
await state("landing");
await page.getByRole("button", { name: /change these layers/i }).click();
await page.waitForTimeout(300);
await state("after Change these layers");
console.log("focused:", await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 200)));
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /compare a second build-up/i }).click();
await page.waitForTimeout(300);
await state("after Compare a second build-up");
await page.screenshot({ path: `${OUT}/explore-compare-editor.png` });
await page.getByRole("button", { name: /add the un-insulated baseline/i }).first().click();
await page.waitForTimeout(300);
await state("after Add the un-insulated baseline");
await page.screenshot({ path: `${OUT}/explore-baseline.png`, fullPage: true });
// click segment build-up 1
const segs = page.locator(".segment");
console.log("segments:", await segs.allInnerTexts());
await browser.close();
