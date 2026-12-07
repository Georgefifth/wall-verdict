// Sprint-01 round 2: second follow-up — report figures under an invalid draft, keyboard-only path, tiny gauge totals.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = {};
const browser = await chromium.launch();
try {
const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const temp = (page, i) => page.getByRole("textbox", { name: `${names[i]} outdoor temperature in degrees Celsius`, exact: true });
const rh = (page, i) => page.getByRole("textbox", { name: `${names[i]} outdoor relative humidity in percent`, exact: true });
const open = async (page) => { await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor(); await page.getByRole("button", { name: /customise monthly weather/i }).first().click(); };
const check = async (page) => { await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(500); };
const commit = async (page, loc, v) => { await loc.click(); await loc.press("Control+a"); await loc.pressSequentially(v); await loc.press("Tab"); await page.waitForTimeout(600); };
const snap = (page) => page.evaluate(() => { const months = [...document.querySelectorAll(".climate-month")]; return { tag: document.querySelector(".climate-field .example-tag")?.innerText, total: document.querySelector(".verdict-subline")?.innerText.match(/year: ([0-9.]+) g/)?.[1], jan: months[0] ? months[0].querySelector("input").value + "/" + months[0].querySelectorAll("input")[1].value : null, invalid: document.querySelectorAll(".climate-month input[aria-invalid=true]").length, status: document.querySelector(".report-status")?.innerText }; });

// ---- 1. copied report while the draft is invalid (one invalid entry, custom result on screen) ----
for (const [name, edits] of [["one-invalid", [["t", 0, "-5"], ["rh", 0, "abc"]]], ["two-invalid", [["t", 0, "-5"], ["rh", 0, "100.5"], ["rh", 0, "abc"]]], ["valid-custom", [["t", 0, "-5"]]]]) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage(); await open(page); await check(page);
  for (const [k, i, v] of edits) await commit(page, k === "t" ? temp(page, i) : rh(page, i), v);
  const onScreen = await snap(page);
  const monthFigures = await page.evaluate(() => [...document.querySelectorAll(".verdict-band .month-cell")].map((c) => c.getAttribute("aria-label")?.match(/[+−-][0-9.]+ grams/)?.[0]));
  await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(300);
  const report = await page.locator("#report-text").innerText();
  fs.writeFileSync(`${OUT}/report-${name}.txt`, report);
  R[`report-${name}`] = { onScreen, monthStrip: monthFigures, header: report.split("\n").filter((l) => /^(Room|Example data|Climate source|The outdoor monthly|Starting point|Custom monthly climate)/.test(l)).map((l) => l.slice(0, 140)), waterLines: report.split("\n").filter((l) => /water forms|Water trapped|condens/i.test(l)).map((l) => l.slice(0, 170)).slice(0, 3), januaryRows: report.split("\n").filter((l) => /^January \|/.test(l)).map((l) => l.slice(0, 90)), totals: report.split("\n").filter((l) => /(total|over the year|year)/i.test(l)).map((l) => l.slice(0, 160)).slice(0, 4), chars: report.length };
  await ctx.close(); fs.writeFileSync(`${OUT}/followup-probes-2.json`, JSON.stringify(R, null, 2));
}

// ---- 2. keyboard only ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" }); await check(page);
  const label = () => page.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 50); });
  await page.locator("#climate-select").focus();
  const stops = [];
  let found = false;
  for (let i = 0; i < 70; i++) { await page.keyboard.press("Tab"); const l = await label(); const o = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return `${cs.outlineStyle} ${cs.outlineWidth}`; }); if (stops.length < 12 || /customise/i.test(l)) stops.push(`${l} [${o}]`); if (/customise monthly weather/i.test(l)) { found = true; break; } }
  await page.keyboard.press("Enter"); await page.waitForTimeout(250);
  const expanded = found ? await page.locator(".climate-toggle").getAttribute("aria-expanded") : null;
  const firstStops = [];
  for (let i = 0; i < 3; i++) { await page.keyboard.press("Tab"); firstStops.push(await label()); }
  await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Shift+Tab");
  await page.keyboard.type("46"); await page.keyboard.press("Tab"); await page.waitForTimeout(400);
  const afterInvalid = await snap(page); const focusAfterInvalid = await label();
  for (let i = 0; i < 80; i++) { if (/check this wall/i.test(await label())) break; await page.keyboard.press("Tab"); }
  const reached = await label();
  await page.keyboard.press("Enter"); await page.waitForTimeout(500);
  const afterCheck = await snap(page); const focusAfterCheck = await label();
  await page.keyboard.type("10"); await page.keyboard.press("Enter"); await page.waitForTimeout(400);
  const afterFix = await snap(page);
  R.keyboard = { tabStops: stops, tabCount: stops.length, found, expandedAfterEnter: expanded, firstStops, afterInvalid: { ...afterInvalid, focus: focusAfterInvalid }, reached, afterCheck: { ...afterCheck, focus: focusAfterCheck }, afterFix };
  await ctx.close(); fs.writeFileSync(`${OUT}/followup-probes-2.json`, JSON.stringify(R, null, 2));
}

// ---- 3. smaller gauge totals with lower room humidity ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" });
  const measure = () => { const g = document.querySelector(".gauge-linear"); const rule = g.querySelector(".gauge-rule").getBoundingClientRect(); const f = g.querySelector(".gauge-flag"); const b = f.getBoundingClientRect(); const ends = [...g.querySelectorAll(".gauge-ends .data-value")].map((e) => parseFloat(e.textContent.replace(/[^0-9.]/g, ""))); const total = parseFloat(f.textContent.replace(/[^0-9.]/g, "")); const status = g.closest(".check-row").querySelector(".passfail")?.innerText.trim(); return { ends, flag: f.textContent.trim(), status, total, pct: +(((b.x + b.width / 2) - rule.x) / rule.width * 100).toFixed(2), expected: +((total - ends[0]) / (ends[1] - ends[0]) * 100).toFixed(2) }; };
  const rows = [];
  for (const v of [48, 49, 49.5, 49.8, 49.9, 49.95]) { await page.locator(".conditions-row input").nth(1).fill(String(v)); await check(page); rows.push({ rh: v, ...(await page.evaluate(measure)) }); }
  R.tinyGauge = rows;
  const smallest = rows.filter((r) => r.total >= 0.05 && r.total <= 100).sort((a, b) => a.total - b.total)[0];
  if (smallest) { await page.locator(".conditions-row input").nth(1).fill(String(smallest.rh)); await check(page); await page.locator(".gauge-linear").screenshot({ path: `${OUT}/gauge-tiny-${smallest.total}.png` }); }
  await ctx.close(); fs.writeFileSync(`${OUT}/followup-probes-2.json`, JSON.stringify(R, null, 2));
}
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
