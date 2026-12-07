import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: "load" });
const r = await page.evaluate(() => [".brand", ".example-tag", ".pill-primary"].map((s) => { const e = document.querySelector(s); if (!e) return [s, null]; const c = getComputedStyle(e); return [s, c.fontSize, c.fontFamily.slice(0, 30), e.innerText.trim().slice(0, 50)]; }));
console.log(JSON.stringify(r));
await browser.close();
