import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(300);
const before = await page.evaluate(() => document.body.innerText.length);
await page.locator(".verdict-band .month-strip .month-cell").nth(2).click();
await page.waitForTimeout(400);
const st = await page.evaluate(() => {
  const cands = [...document.querySelectorAll("[role=dialog], dialog, [aria-modal], [class*=month-detail], [class*=detail], [class*=sheet], [class*=popover]")].map((e) => ({ tag: e.tagName, cls: e.className, role: e.getAttribute("role"), label: e.getAttribute("aria-label"), labelledby: e.getAttribute("aria-labelledby"), open: e.getAttribute("open"), text: e.innerText.replace(/\s+/g, " ").slice(0, 900) }));
  return { cands, caption: document.querySelector(".chart-caption")?.innerText, focused: document.activeElement?.getAttribute("aria-label")?.slice(0, 60) || document.activeElement?.tagName, len: document.body.innerText.length };
});
console.log(JSON.stringify(st, null, 1));
await page.screenshot({ path: `${OUT}/edge-12-month-detail-click.png` });
// keyboard: focus a cell and press Enter
await page.keyboard.press("Escape");
await page.locator(".verdict-band .month-strip .month-cell").nth(4).focus();
await page.keyboard.press("Enter");
await page.waitForTimeout(400);
const st2 = await page.evaluate(() => ({ caption: document.querySelector(".chart-caption")?.innerText, focused: document.activeElement?.getAttribute("aria-label")?.slice(0, 60), dialogs: document.querySelectorAll("dialog[open]").length, activeTag: document.activeElement?.tagName }));
console.log("keyboard Enter on May cell ->", JSON.stringify(st2));
await page.keyboard.press("Escape"); await page.waitForTimeout(200);
console.log("after Escape:", JSON.stringify(await page.evaluate(() => ({ open: document.querySelectorAll("dialog[open]").length, active: document.activeElement?.getAttribute("aria-label")?.slice(0, 40) }))));
// a dry month
await page.locator(".verdict-band .month-strip .month-cell").nth(7).click();
await page.waitForTimeout(300);
console.log("dry month caption:", await page.evaluate(() => document.querySelector(".chart-caption")?.innerText));
console.log("dry month dialog text:", await page.evaluate(() => document.querySelector("dialog[open]")?.innerText.replace(/\s+/g, " ").slice(0, 500)));
await page.screenshot({ path: `${OUT}/edge-16-dry-month-detail.png` });
await page.getByRole("button", { name: /back to the year/i }).click(); await page.waitForTimeout(200);
console.log("after Back to the year:", await page.evaluate(() => document.querySelectorAll("dialog[open]").length));
// same material in two build-ups
await page.getByRole("button", { name: /compare a second build-up/i }).first().click();
await page.waitForTimeout(300);
const brickRow = () => page.evaluate(() => { const row = [...document.querySelectorAll(".layer-table select")].find((s) => /Solid brick/.test(s.selectedOptions[0].textContent)).closest("tr, [class*=row]"); return row.innerText.replace(/\s+/g, " ") + " || " + row.querySelector("a")?.href; });
const b2 = await brickRow();
await page.locator(".comparison-column").nth(0).getByRole("button", { name: /edit this build-up/i }).click();
await page.waitForTimeout(200);
const b1 = await brickRow();
fs.writeFileSync(`${OUT}/edge-14-same-material.txt`, `build-up 1 brick row: ${b1}\n\nbuild-up 2 brick row: ${b2}\n`);
console.log("same material:", b1 === b2, "\n", b1.slice(0, 300), "\n", b2.slice(0, 300));
// picker rows with lambda / mu
const sel = page.locator(".layer-table select").first();
const n = await sel.locator("option").count();
const rows = [];
for (let i = 0; i < n; i++) {
  await sel.selectOption({ index: i }); await page.waitForTimeout(60);
  rows.push(await page.evaluate(() => { const s = document.querySelector(".layer-table select"); const row = s.closest("tr, [class*=row]"); const nums = [...row.querySelectorAll("[class*=lambda], [class*=mu], [class*=data], td, span")].map((e) => e.innerText.trim()).filter((t) => /^λ|^μ|^[0-9.]+$/.test(t)); return `${s.selectedOptions[0].textContent} :: ${row.innerText.replace(/\s+/g, " ").replace(/^.*?STEICOinternal dry /, "").slice(-140)}`; }));
}
fs.writeFileSync(`${OUT}/edge-15-picker-rows.txt`, rows.join("\n"));
console.log(rows.join("\n"));
await browser.close();
