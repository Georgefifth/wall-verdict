import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
const page = await ctx.newPage();
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(400);
const out = await page.evaluate(() => {
  const lines = [];
  const walk = (el, depth) => {
    const tag = el.tagName.toLowerCase();
    if (["script", "style", "option", "svg"].includes(tag)) return;
    const id = el.id ? `#${el.id}` : "";
    const role = el.getAttribute("role") ? ` role=${el.getAttribute("role")}` : "";
    const cls = el.className && typeof el.className === "string" ? ` .${el.className.split(" ").slice(0, 3).join(".")}` : "";
    const aria = el.getAttribute("aria-label") ? ` aria-label="${el.getAttribute("aria-label").slice(0, 70)}"` : "";
    const live = el.getAttribute("aria-live") ? ` live=${el.getAttribute("aria-live")}` : "";
    const ds = el.getAttribute("aria-describedby") ? ` describedby=${el.getAttribute("aria-describedby")}` : "";
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").slice(0, 90);
    if (/^(section|h[1-6]|button|input|select|a|summary|details|table|th|td|ul|li|p|label|svg|span|div|strong|output|textarea|pre)$/.test(tag)) {
      const r = el.getBoundingClientRect();
      lines.push(`${"  ".repeat(Math.min(depth, 12))}<${tag}${id}${cls}${role}${aria}${live}${ds}> ${own} [y=${Math.round(r.y + scrollY)} h=${Math.round(r.height)} w=${Math.round(r.width)}]`);
    }
    for (const c of el.children) walk(c, depth + 1);
  };
  walk(document.body, 0);
  return lines.join("\n");
});
fs.writeFileSync("evidence/eval/slice-r1/dom-outline-after-click.txt", out);
console.log(out.split("\n").length, "lines");
await browser.close();
