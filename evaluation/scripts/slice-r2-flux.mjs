import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /check this wall/i }).first().click();
await page.waitForTimeout(300);
const rows = [];
for (let m = 0; m < 12; m++) {
  await page.locator(".verdict-band .month-strip .month-cell").nth(m).click();
  await page.waitForTimeout(150);
  const d = await page.evaluate(() => {
    const dlg = document.querySelector("dialog[open]");
    const head = dlg.innerText.split("\n").slice(0, 3).join(" ");
    const trs = [...dlg.querySelectorAll("tbody tr")].map((tr) => [...tr.children].map((c) => c.innerText.replace(/\s+/g, " ").trim()));
    return { head, trs };
  });
  await page.getByRole("button", { name: /back to the year/i }).click();
  const outside = d.head.match(/Outside: ([\d.]+) °C, (\d+) % RH/);
  const cells = await page.locator(".verdict-band .month-strip .month-cell").nth(m).getAttribute("aria-label");
  rows.push({ month: m, label: cells.replace(/\. Open.*$/, ""), te: outside?.[1], rhOut: outside?.[2], trs: d.trs });
}
const parse = (s) => parseFloat(String(s).replace(/[^0-9.−-]/g, "").replace("−", "-"));
const out = [];
for (const r of rows) {
  const wetRow = r.trs.find((t) => /gets wet here/.test(t[0]));
  const f = parse(r.label.match(/([+−-][\d.]+|0) grams/)[1]);
  let expected = null, gIn = null, gOut = null;
  if (wetRow) {
    const psat = parse(wetRow[2]), pvOut = parse(r.trs[0][3]), pvIn = parse(r.trs[r.trs.length - 1][3]);
    gIn = (pvIn - psat) / 0.375; gOut = (psat - pvOut) / 2.75;
    expected = 2e-10 * (gIn - gOut) * 86400 * DAYS[r.month] * 1000;
  }
  out.push({ month: r.month + 1, label: r.label, te: r.te, rhOut: r.rhOut, formed: f, expectedFromDialogValues: expected === null ? null : +expected.toFixed(1), ratio: expected ? +(f / expected).toFixed(3) : null, gIn: gIn && +gIn.toFixed(1), gOut: gOut && +gOut.toFixed(1) });
}
console.table(out);
fs.writeFileSync("evidence/eval/slice-r2/flux-hand-check.json", JSON.stringify({ rows, out }, null, 2));
await browser.close();
