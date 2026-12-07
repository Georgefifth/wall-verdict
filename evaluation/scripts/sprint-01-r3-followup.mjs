// Sprint-01 round 2: follow-up probes (invalid-state stability, keyboard-only path, tiny gauge totals).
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
const snap = (page) => page.evaluate(() => {
  const months = [...document.querySelectorAll(".climate-month")];
  return { tag: document.querySelector(".climate-field .example-tag")?.innerText, total: document.querySelector(".verdict-subline")?.innerText.match(/year: ([0-9.]+) g/)?.[1], sentence: document.querySelector(".verdict-sentence")?.innerText.slice(0, 40), edited: months.map((m) => m.querySelectorAll(".climate-edited-tag").length), janTemp: months[0].querySelector("input").value, janRh: months[0].querySelectorAll("input")[1].value, invalid: document.querySelectorAll(".climate-month input[aria-invalid=true]").length, sourcesWeather: document.querySelector("#sources")?.innerText.match(/Outside weather:[^\n]*/)?.[0]?.slice(0, 90), comparisonWeather: document.querySelector(".comparison-weather")?.innerText.replace(/\s+/g, " ").slice(0, 80), resetVisible: (() => { const r = document.querySelector(".climate-reset"); return !!r && r.getBoundingClientRect().width > 0; })() };
});
const settle = async (page) => { const out = {}; for (const ms of [30, 200, 800, 2000]) { await page.waitForTimeout(ms); out[`t+${ms}`] = await snap(page); } return out; };
const commit = async (page, loc, v) => { await loc.click(); await loc.press("Control+a"); await loc.pressSequentially(v); await loc.press("Tab"); };

// ---- 1. invalid humidity on top of an applied custom temperature, with timing ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await open(page); await check(page);
  await commit(page, temp(page, 0), "-5"); await page.waitForTimeout(300);
  const s0 = await snap(page);
  const steps = [];
  for (const v of ["100.5", "100000", "abc", "9", "84"]) { await commit(page, rh(page, 0), v); steps.push({ typed: v, ...(await settle(page)) }); }
  await page.locator(".climate-field").screenshot({ path: `${OUT}/invalid-rh-state-field-2x.png` });
  await page.locator("#climate-editor").screenshot({ path: `${OUT}/invalid-rh-state-editor-2x.png` });
  R.invalidRhTiming = { afterCustomTemp: s0, steps };
  await ctx.close(); fs.writeFileSync(`${OUT}/followup-probes.json`, JSON.stringify(R, null, 2));
}

// ---- 1b. invalid temperature in a second month on top of an applied custom humidity ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await open(page); await check(page);
  await commit(page, rh(page, 0), "50"); await page.waitForTimeout(300);
  const s0 = await snap(page);
  const steps = [];
  for (const v of ["-31", "46", "-5"]) { await commit(page, temp(page, 1), v); steps.push({ typed: v, ...(await settle(page)) }); }
  R.invalidTempTiming = { afterCustomRh: s0, steps };
  await ctx.close(); fs.writeFileSync(`${OUT}/followup-probes.json`, JSON.stringify(R, null, 2));
}

// ---- 1c. same, with a comparison column on screen, and then the copied report ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage(); await open(page); await check(page);
  await commit(page, temp(page, 0), "-5"); await page.waitForTimeout(300);
  await page.getByRole("button", { name: /compare a second build-up/i }).first().click(); await page.waitForTimeout(500);
  const s0 = await snap(page);
  await commit(page, rh(page, 0), "abc"); await page.waitForTimeout(1200);
  const s1 = await snap(page);
  await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(300);
  const report = await page.locator("#report-text").innerText();
  R.invalidWithComparison = { before: s0, after: s1, reportLines: report.split("\n").filter((l) => /Outside|user-entered|Starting|Example data|January \| -|January \| 4\.9|Custom monthly/i.test(l)).slice(0, 10) };
  await ctx.close(); fs.writeFileSync(`${OUT}/followup-probes.json`, JSON.stringify(R, null, 2));
}

// ---- 2. keyboard only ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" }); await check(page);
  const label = () => page.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 50); });
  await page.locator("#climate-select").focus();
  const stops = [];
  for (let i = 0; i < 25; i++) { await page.keyboard.press("Tab"); const l = await label(); const o = await page.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return `${cs.outlineStyle} ${cs.outlineWidth}`; }); stops.push(`${l} [${o}]`); if (/customise monthly weather/i.test(l)) break; }
  await page.keyboard.press("Enter"); await page.waitForTimeout(200);
  const expanded = await page.locator(".climate-toggle").getAttribute("aria-expanded");
  await page.keyboard.press("Tab"); const stop1 = await label();
  await page.keyboard.press("Tab"); const stop2 = await label();
  await page.keyboard.press("Tab"); const stop3 = await label();
  await page.keyboard.type("46"); await page.keyboard.press("Tab"); await page.waitForTimeout(300);
  const afterInvalid = await snap(page); const focusAfterInvalid = await label();
  for (let i = 0; i < 60; i++) { if (/check this wall/i.test(await label())) break; await page.keyboard.press("Tab"); }
  const reached = await label();
  await page.keyboard.press("Enter"); await page.waitForTimeout(500);
  const afterCheck = await snap(page); const focusAfterCheck = await label();
  await page.keyboard.type("10"); await page.keyboard.press("Enter"); await page.waitForTimeout(400);
  const afterFix = await snap(page);
  R.keyboard = { tabStopsToDisclosure: stops, expandedAfterEnter: expanded, firstStops: [stop1, stop2, stop3], afterInvalid: { ...afterInvalid, focus: focusAfterInvalid }, reached, afterCheck: { ...afterCheck, focus: focusAfterCheck }, afterFix };
  await ctx.close(); fs.writeFileSync(`${OUT}/followup-probes.json`, JSON.stringify(R, null, 2));
}

// ---- 3. smaller gauge totals with lower room humidity ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" });
  const measure = () => { const g = document.querySelector(".gauge-linear"); const rule = g.querySelector(".gauge-rule").getBoundingClientRect(); const f = g.querySelector(".gauge-flag"); const b = f.getBoundingClientRect(); const ends = [...g.querySelectorAll(".gauge-ends .data-value")].map((e) => parseFloat(e.textContent.replace(/[^0-9.]/g, ""))); const total = parseFloat(f.textContent.replace(/[^0-9.]/g, "")); const status = g.closest(".check-row").querySelector(".passfail")?.innerText.trim(); return { ends, flag: f.textContent.trim(), status, total, pct: +(((b.x + b.width / 2) - rule.x) / rule.width * 100).toFixed(2), expected: +((total - ends[0]) / (ends[1] - ends[0]) * 100).toFixed(2) }; };
  const rows = [];
  for (const v of [48, 49, 49.5, 49.8, 49.9]) { await page.locator(".conditions-row input").nth(1).fill(String(v)); await check(page); rows.push({ rh: v, ...(await page.evaluate(measure)) }); }
  const minRh = await page.evaluate(() => document.querySelectorAll(".conditions-row input")[1].getAttribute("aria-describedby") ? document.getElementById(document.querySelectorAll(".conditions-row input")[1].getAttribute("aria-describedby"))?.innerText : null);
  R.tinyGauge = { rows, helper: minRh };
  const smallest = rows.filter((r) => r.total >= 0.05 && r.total <= 100).sort((a, b) => a.total - b.total)[0];
  if (smallest) { await page.locator(".conditions-row input").nth(1).fill(String(smallest.rh)); await check(page); await page.locator(".gauge-linear").screenshot({ path: `${OUT}/gauge-tiny-${smallest.total}.png` }); }
  await ctx.close(); fs.writeFileSync(`${OUT}/followup-probes.json`, JSON.stringify(R, null, 2));
}
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
