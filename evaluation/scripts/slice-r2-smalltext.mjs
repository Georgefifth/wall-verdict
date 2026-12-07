import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
const out = {};
for (const [w, h, tag] of [[390, 760, "mobile"], [1366, 625, "laptop"]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(URL, { waitUntil: "load" });
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.getByRole("button", { name: /compare a second build-up/i }).first().click();
  await page.waitForTimeout(300);
  out[tag] = await page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getBoundingClientRect().width > 0).map((e) => ({ fs: parseFloat(getComputedStyle(e).fontSize), cls: String(e.className.baseVal ?? e.className).slice(0, 40), t: (e.textContent || "").trim().slice(0, 30) })).filter((x) => x.fs < 12));
  await page.close();
}
console.log(JSON.stringify(out, null, 1));
fs.writeFileSync("evidence/eval/slice-r2/text-under-12px.json", JSON.stringify(out, null, 2));
await browser.close();
