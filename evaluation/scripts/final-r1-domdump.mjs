import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = "https://stem-for-tomorrow.vercel.app";
const OUT = "evidence/eval/final-r1";
const [w, h] = (process.env.VP || "1366x625").split("x").map(Number);
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.locator(".layer-table select").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const out = await page.evaluate(() => {
    const lines = [];
    const walk = (el, depth) => {
      const tag = el.tagName.toLowerCase();
      if (["script", "style", "option", "svg"].includes(tag)) return;
      const id = el.id ? `#${el.id}` : "";
      const role = el.getAttribute("role") ? ` role=${el.getAttribute("role")}` : "";
      const cls = el.className && typeof el.className === "string" ? ` .${el.className.split(" ").slice(0, 3).join(".")}` : "";
      const aria = el.getAttribute("aria-label") ? ` aria-label="${el.getAttribute("aria-label").slice(0, 70)}"` : "";
      const exp = el.getAttribute("aria-expanded") ? ` expanded=${el.getAttribute("aria-expanded")}` : "";
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").slice(0, 90);
      const r = el.getBoundingClientRect();
      lines.push(`${"  ".repeat(Math.min(depth, 14))}<${tag}${id}${cls}${role}${aria}${exp}> ${own} [x=${Math.round(r.x)} y=${Math.round(r.y + scrollY)} w=${Math.round(r.width)} h=${Math.round(r.height)}]`);
      for (const c of el.children) walk(c, depth + 1);
    };
    walk(document.body, 0);
    return lines.join("\n");
  });
  fs.writeFileSync(`${OUT}/dom-outline-landing-${w}x${h}.txt`, out);
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: /^edit weather$/i }).click();
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /worked equations/i }).first().click();
  await page.waitForTimeout(300);
  const out2 = await page.evaluate(() => {
    const lines = [];
    const walk = (el, depth) => {
      const tag = el.tagName.toLowerCase();
      if (["script", "style", "option", "svg"].includes(tag)) return;
      const id = el.id ? `#${el.id}` : "";
      const role = el.getAttribute("role") ? ` role=${el.getAttribute("role")}` : "";
      const cls = el.className && typeof el.className === "string" ? ` .${el.className.split(" ").slice(0, 3).join(".")}` : "";
      const aria = el.getAttribute("aria-label") ? ` aria-label="${el.getAttribute("aria-label").slice(0, 70)}"` : "";
      const exp = el.getAttribute("aria-expanded") ? ` expanded=${el.getAttribute("aria-expanded")}` : "";
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").slice(0, 90);
      const r = el.getBoundingClientRect();
      lines.push(`${"  ".repeat(Math.min(depth, 14))}<${tag}${id}${cls}${role}${aria}${exp}> ${own} [x=${Math.round(r.x)} y=${Math.round(r.y + scrollY)} w=${Math.round(r.width)} h=${Math.round(r.height)}]`);
      for (const c of el.children) walk(c, depth + 1);
    };
    walk(document.body, 0);
    return lines.join("\n");
  });
  fs.writeFileSync(`${OUT}/dom-outline-after-click-${w}x${h}.txt`, out2);
  console.log(out.split("\n").length, out2.split("\n").length, "lines");
} finally {
  await browser.close();
}
