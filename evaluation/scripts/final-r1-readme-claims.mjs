// Final round 1: README claims checked in the browser, small tap targets, remote repo files.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = "https://stem-for-tomorrow.vercel.app";
const OUT = "evidence/eval/final-r1";
const R = {};
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "https://stem-for-tomorrow.vercel.app" });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
  // small targets on the landing page
  R.smallTargets = await page.evaluate(() => [...document.querySelectorAll("button,a,select,input,summary,[role=button]")].map((e) => { const r = e.getBoundingClientRect(); return { tag: e.tagName, label: (e.getAttribute("aria-label") || e.innerText || e.value || "").replace(/\s+/g, " ").trim().slice(0, 50), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w > 0 && (x.w < 44 || x.h < 44)));
  await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(700);
  await page.getByRole("button", { name: /^edit weather$/i }).click(); await page.waitForTimeout(400);
  const janT = page.locator('input[aria-label="January outdoor temperature in degrees Celsius"]');
  await janT.click(); await janT.press("Control+a"); await janT.pressSequentially("-5"); await janT.press("Tab"); await page.waitForTimeout(600);
  await page.getByRole("button", { name: /worked equations/i }).first().click(); await page.waitForTimeout(400);
  R.workedWithMinus5 = await page.evaluate(() => (document.querySelector(".eq-toggle")?.parentElement?.innerText || "").split("\n").filter((l) => /− \(/.test(l)).slice(0, 3));
  await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(600);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  fs.writeFileSync(`${OUT}/report-custom-climate-clipboard.txt`, clip);
  R.customReport = { hasCustom: /Custom monthly climate/.test(clip), pairs: (clip.match(/^(January|February|March|April|May|June|July|August|September|October|November|December) \| -?[0-9.]+ \| [0-9.]+/gm) || []).length, edited: (clip.match(/edited/g) || []).length, userEntered: /user-entered/i.test(clip), londonAsOutside: /Outside: UK · London/.test(clip), lines: clip.split("\n").filter((l) => /Custom|user-entered|starting point|London/.test(l)).slice(0, 6) };
  await page.screenshot({ path: `${OUT}/worked-minus5-custom-1366x625.png` });
  // sub-line mould text for the baseline at 275
  await ctx.close();
  for (const [w, h] of [[1366, 625], [390, 760]]) {
    const c2 = await browser.newContext({ viewport: { width: w, height: h } });
    const p2 = await c2.newPage();
    await p2.goto(URL, { waitUntil: "load" }); await p2.locator(".layer-table select").first().waitFor();
    R.smallTargetsAfter = R.smallTargetsAfter || {};
    await p2.getByRole("button", { name: /check this wall/i }).filter({ visible: true }).first().click(); await p2.waitForTimeout(700);
    R.smallTargetsAfter[`${w}x${h}`] = await p2.evaluate(() => [...document.querySelectorAll("button,a,select,input,summary,[role=button]")].map((e) => { const r = e.getBoundingClientRect(); return { tag: e.tagName, label: (e.getAttribute("aria-label") || e.innerText || e.value || "").replace(/\s+/g, " ").trim().slice(0, 50), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w > 0 && (x.w < 44 || x.h < 44)));
    await c2.close();
  }
  fs.writeFileSync(`${OUT}/readme-claims.json`, JSON.stringify(R, null, 2));
  console.log(JSON.stringify(R, null, 1).slice(0, 5000));
} finally {
  await browser.close();
}
