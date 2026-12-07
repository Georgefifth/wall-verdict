import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r1";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
const page = await ctx.newPage();
const dump = async (name) => {
  const out = await page.evaluate(() => {
    const lines = [];
    const walk = (el, depth) => {
      const tag = el.tagName.toLowerCase();
      if (["script", "style", "option", "svg"].includes(tag)) return;
      const cls = el.className && typeof el.className === "string" ? ` .${el.className.split(" ").slice(0, 3).join(".")}` : "";
      const aria = el.getAttribute("aria-label") ? ` aria-label="${el.getAttribute("aria-label").slice(0, 70)}"` : "";
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").slice(0, 90);
      if (/^(section|h[1-6]|button|input|select|a|summary|details|table|th|td|p|label|span|div|strong|dialog)$/.test(tag)) {
        const r = el.getBoundingClientRect();
        lines.push(`${"  ".repeat(Math.min(depth, 12))}<${tag}${cls}${aria}> ${own} [y=${Math.round(r.y + scrollY)} h=${Math.round(r.height)} w=${Math.round(r.width)}]`);
      }
      for (const c of el.children) walk(c, depth + 1);
    };
    walk(document.body, 0);
    return lines.join("\n");
  });
  fs.writeFileSync(`${OUT}/explore-${name}.txt`, out);
};
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(300);
console.log("click Compare a second build-up");
await page.getByRole("button", { name: /compare a second build-up/i }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${OUT}/explore-compare-1.png`, fullPage: true });
await dump("compare1");
const txt = await page.evaluate(() => document.body.innerText);
const i = txt.indexOf("Compare");
console.log(txt.slice(txt.lastIndexOf("U-value") - 200).slice(0, 2500));
await browser.close();
