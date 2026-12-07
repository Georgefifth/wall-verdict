import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: "load" });
const combos = [
  ["Rigid foam insulation board (XPS) — JACKODUR KF 300 Standard", "Gypsum plasterboard — Rigips Die Leichte 25", 60, 70],
  ["Rigid foam insulation board (EPS) — Jablite EPS 70", "Gypsum plasterboard — Rigips Die Leichte 25", 60, 70],
  ["Wood-fibre insulation board, for internal walls — STEICOinternal", "Lime plaster — Baumit Klima RK 70 N", 60, 70],
  ["Wood-fibre insulation board, for internal walls — STEICOinternal", "Gypsum plasterboard — Rigips Die Leichte 25", 25, 70],
  ["Wood-fibre insulation board, for internal walls — STEICOinternal", "OSB sheathing board — EGGER OSB 3 E0 CE ELS", 60, 60],
  ["Blown cellulose insulation — Warmcel", "OSB sheathing board — EGGER OSB 3 E0 CE ELS", 60, 60],
  ["Rigid foam insulation board (PIR) — Ediltec POLIISO EXTRA", "Gypsum plasterboard — Rigips Die Leichte 25", 60, 60],
];
const out = [];
for (const [ins, finish, mm, rh] of combos) {
  await page.goto(URL, { waitUntil: "load" });
  const sels = page.locator(".layer-table select"), insIn = page.locator(".layer-table input");
  await insIn.nth(0).fill("215");
  await sels.nth(1).selectOption({ label: ins });
  await insIn.nth(1).fill(String(mm));
  await sels.nth(2).selectOption({ label: finish });
  await page.locator(".conditions-row input").nth(1).fill(String(rh));
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.waitForTimeout(200);
  const r = await page.evaluate(() => ({ verdict: document.querySelector(".verdict-sentence").innerText, subline: document.querySelector(".verdict-subline").innerText, action: document.querySelector(".verdict-action").innerText, strip: [...document.querySelectorAll(".verdict-band .month-strip .month-cell")].map((c) => c.innerText.replace(/\n/g, " ").replace(/ g\/m²/g, "")).join(" | ") }));
  out.push({ ins: ins.slice(0, 30), finish: finish.slice(0, 20), mm, rh, ...r });
  console.log(`\n${ins.slice(0, 34)} ${mm}mm + ${finish.slice(0, 16)} @${rh}%\n  ${r.verdict}\n  ${r.subline}`);
}
fs.writeFileSync("evidence/eval/slice-r1/sweep-accumulating.json", JSON.stringify(out, null, 2));
await browser.close();
