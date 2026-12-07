// Sprint-01 round 2: smallest visible controls at 1366x625 and 390x760.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const R = {};
const browser = await chromium.launch();
try {
for (const [w, h] of [[1366, 625], [390, 760]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.locator(".layer-table select").first().waitFor();
  R[`${w}x${h}`] = await page.evaluate(() => [...document.querySelectorAll("button, a[href], select, input, summary, [role=button]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map((e) => { const r = e.getBoundingClientRect(); return { t: (e.innerText || e.getAttribute("aria-label") || e.tagName).replace(/\s+/g, " ").trim().slice(0, 44), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w < 44 || x.h < 44).sort((a, b) => Math.min(a.w, a.h) - Math.min(b.w, b.h)));
  await ctx.close();
}
fs.writeFileSync("evidence/eval/sprint-01-r3/small-targets.json", JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
