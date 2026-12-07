// Live-build fixture runs for evaluation/fixtures.md cases 2 and 6 (deployed URL).
// Usage: node evaluation/scripts/fixture-live.mjs [url]
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = process.argv[2] ?? JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const out = { url: URL, at: new Date().toISOString() };

await page.goto(URL, { waitUntil: "load" });

// Case 2 live: SRE Maidstone Wall Type 1 in the editor — brick 215, lime plaster 15,
// mineral wool 50, plasterboard 13, London preset (default), 20 °C / 60 % RH (defaults).
const rows = page.locator(".layer-rows .layer-row");
await rows.nth(0).locator(".layer-select").selectOption("brick");
await rows.nth(0).locator(".layer-thickness").fill("215");
await rows.nth(1).locator(".layer-select").selectOption("lime-plaster");
await rows.nth(1).locator(".layer-thickness").fill("15");
await rows.nth(2).locator(".layer-select").selectOption("mineral-wool");
await rows.nth(2).locator(".layer-thickness").fill("50");
await page.getByRole("button", { name: /add a layer/i }).click();
const rows2 = page.locator(".layer-rows .layer-row");
await rows2.nth(3).locator(".layer-select").selectOption("plasterboard");
await rows2.nth(3).locator(".layer-thickness").fill("13");
await page.locator("#wall-form button[type=submit]").click();
await page.waitForSelector(".verdict-sentence", { timeout: 5000 });
out.case2_live = {
  verdict: (await page.locator(".verdict-sentence").innerText()).trim(),
  uLine: (await page.locator(".uvalue-line").innerText()).trim(),
  wallName: (await page.locator(".wall-name").inputValue()),
};

// Case 6 live: 95 % indoor RH must refuse with no verdict.
await page.locator(".conditions-row input").nth(1).fill("95");
await page.locator("#wall-form button[type=submit]").click();
await page.waitForSelector(".refusal", { timeout: 5000 });
out.case6_live = {
  refusal: (await page.locator(".refusal").innerText()).replace(/\s+/g, " ").trim(),
  verdictSentenceCount: await page.locator(".verdict-sentence").count(),
};

fs.mkdirSync("evidence/slice", { recursive: true });
fs.writeFileSync("evidence/eval/slice-r2/fixture-live-r2.json", JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify(out, null, 2));
await browser.close();
