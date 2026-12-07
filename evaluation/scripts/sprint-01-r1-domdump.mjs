import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r1";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
const page = await ctx.newPage();
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /customise monthly weather/i }).first().click();
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(400);
await page.getByRole("button", { name: /worked equations/i }).first().click();
await page.waitForTimeout(300);
const out = await page.evaluate(() => {
  const lines = [];
  const walk = (el, depth) => {
    const tag = el.tagName.toLowerCase();
    if (["script", "style", "option"].includes(tag)) return;
    if (tag === "svg") {
      for (const c of el.querySelectorAll("text, line, path, rect")) {
        const r = c.getBoundingClientRect();
        lines.push(`${"  ".repeat(Math.min(depth, 12))}svg:${c.tagName}.${(c.getAttribute("class") || "")} "${(c.textContent || "").trim().slice(0, 60)}" [x=${Math.round(r.x)} y=${Math.round(r.y + scrollY)} w=${Math.round(r.width)} h=${Math.round(r.height)} fill=${c.getAttribute("fill") || getComputedStyle(c).fill}]`);
      }
      return;
    }
    const id = el.id ? `#${el.id}` : "";
    const role = el.getAttribute("role") ? ` role=${el.getAttribute("role")}` : "";
    const cls = el.className && typeof el.className === "string" ? ` .${el.className.split(" ").slice(0, 3).join(".")}` : "";
    const aria = el.getAttribute("aria-label") ? ` aria-label="${el.getAttribute("aria-label").slice(0, 70)}"` : "";
    const exp = el.getAttribute("aria-expanded") ? ` expanded=${el.getAttribute("aria-expanded")}` : "";
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").slice(0, 90);
    const r = el.getBoundingClientRect();
    lines.push(`${"  ".repeat(Math.min(depth, 12))}<${tag}${id}${cls}${role}${aria}${exp}> ${own} [x=${Math.round(r.x)} y=${Math.round(r.y + scrollY)} w=${Math.round(r.width)} h=${Math.round(r.height)}]`);
    for (const c of el.children) walk(c, depth + 1);
  };
  walk(document.body, 0);
  return lines.join("\n");
});
fs.writeFileSync(`${OUT}/dom-outline-after-click.txt`, out);
console.log(out.split("\n").length, "lines");
await browser.close();
