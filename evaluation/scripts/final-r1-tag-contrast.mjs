// Final round 1: contrast of the "example data" tag (carried P3 from slice round 2).
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto("https://stem-for-tomorrow.vercel.app", { waitUntil: "load" });
  await page.locator(".layer-table select").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(() => {
    const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
    const bgOf = (el) => { let e = el; while (e) { const bg = getComputedStyle(e).backgroundColor; if (bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) return bg; e = e.parentElement; } return "rgb(255,255,255)"; };
    const tag = document.querySelector(".example-tag");
    const cs = getComputedStyle(tag); const bg = cs.backgroundColor !== "rgba(0, 0, 0, 0)" ? cs.backgroundColor : bgOf(tag.parentElement);
    const l1 = lum(cs.color), l2 = lum(bg);
    const sub = document.querySelector(".verdict-subline");
    return { text: tag.innerText, color: cs.color, bg, fontSize: cs.fontSize, fontFamily: cs.fontFamily.slice(0, 40), contrast: +((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2) };
  });
  fs.writeFileSync("evidence/eval/final-r1/tag-contrast.json", JSON.stringify(r, null, 2));
  console.log(r);
} finally { await browser.close(); }
