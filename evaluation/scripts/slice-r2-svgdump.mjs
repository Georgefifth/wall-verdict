import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(400);
const out = await page.evaluate(() => {
  const lines = [];
  for (const svg of document.querySelectorAll("svg")) {
    lines.push(`\n#### SVG parent=.${svg.parentElement.className} viewBox=${svg.getAttribute("viewBox")} w=${svg.getBoundingClientRect().width} h=${svg.getBoundingClientRect().height}`);
    const walk = (el, d) => {
      const cls = typeof el.className?.baseVal === "string" ? el.className.baseVal : (el.getAttribute("class") || "");
      const attrs = ["points","d","x","x1","x2","y","y1","y2","width","height","transform","marker-end","stroke","clip-path","href"].map((a) => el.getAttribute(a) ? `${a}=${el.getAttribute(a).slice(0, 120)}` : "").filter(Boolean).join(" ");
      if (el.tagName !== "defs" && el.tagName !== "stop") lines.push(`${" ".repeat(d)}${el.tagName} .${cls} ${attrs} ${el.childElementCount === 0 ? JSON.stringify(el.textContent.slice(0, 40)) : ""}`);
      for (const c of el.children) walk(c, d + 1);
    };
    walk(svg, 0);
  }
  return lines.join("\n");
});
fs.writeFileSync("evidence/eval/slice-r2/svg-outline.txt", out);
console.log(out.length);
await browser.close();
