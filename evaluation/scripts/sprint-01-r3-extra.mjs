// Sprint-01 round 2: extra hostile-input and state probes written by the evaluator (read-only against the live URL).
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = {};
const browser = await chromium.launch();
try {
const save = () => fs.writeFileSync(`${OUT}/extra-probes.json`, JSON.stringify(R, null, 2));
const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const temp = (page, i) => page.getByRole("textbox", { name: `${names[i]} outdoor temperature in degrees Celsius`, exact: true });
const rh = (page, i) => page.getByRole("textbox", { name: `${names[i]} outdoor relative humidity in percent`, exact: true });
const open = async (page) => { await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor(); await page.getByRole("button", { name: /customise monthly weather/i }).first().click(); };
const check = async (page) => { await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(500); };
const state = (page) => page.evaluate(() => ({ tag: document.querySelector(".climate-field .example-tag")?.innerText, subline: document.querySelector(".verdict-subline")?.innerText, sentence: document.querySelector(".verdict-sentence")?.innerText, invalid: document.querySelectorAll(".climate-month input[aria-invalid=true]").length, errors: [...document.querySelectorAll(".climate-field-error")].map((e) => e.innerText), resetVisible: (() => { const r = document.querySelector(".climate-reset"); if (!r) return false; const b = r.getBoundingClientRect(); return b.width > 0 && b.height > 0; })(), focus: document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName }));
const field = (page, i) => page.evaluate((i) => { const x = document.querySelectorAll(".climate-month")[i].querySelector("input"); return { value: x.value, invalid: x.getAttribute("aria-invalid"), msg: document.getElementById(x.getAttribute("aria-describedby") || "")?.innerText || null }; }, i);

// ---- A. caret position after a centre click on a short value ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await open(page);
  R.caret = await page.evaluate(() => { const x = document.querySelectorAll(".climate-month")[1].querySelector("input"); const b = x.getBoundingClientRect(); return { width: b.width, height: b.height, textAlign: getComputedStyle(x).textAlign, dir: getComputedStyle(x).direction, value: x.value }; });
  await temp(page, 1).click(); await page.waitForTimeout(100);
  R.caret.afterCentreClick = await page.evaluate(() => { const x = document.activeElement; return { start: x.selectionStart, end: x.selectionEnd, value: x.value }; });
  await temp(page, 1).click({ position: { x: 12, y: 20 } }); await page.waitForTimeout(100);
  R.caret.afterLeftClick = await page.evaluate(() => { const x = document.activeElement; return { start: x.selectionStart, end: x.selectionEnd, value: x.value }; });
  await temp(page, 1).press("End"); await page.keyboard.type("1"); await page.waitForTimeout(80);
  R.caret.afterEndAndType = await page.evaluate(() => document.querySelectorAll(".climate-month")[1].querySelector("input").value);
  await ctx.close();
  save();
}

// ---- B. hostile values in January's temperature and humidity ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await open(page); await check(page);
  const base = await state(page);
  R.hostile = { base, temp: [], rh: [] };
  const vals = ["12345678901234567890", "1e5", "4,7", " 5 ", "+5", "--5", "4.7.3", "-30.0", "45.0", "45.5", "-30.5", "45.0001", "0", "-0", "NaN", "Infinity", "５", "١٢", ".5", "-.5", "5.", "00005", "5e0", "0x5", "1_000", "5\t"];
  for (const v of vals) {
    await temp(page, 0).click(); await temp(page, 0).press("Control+a"); await temp(page, 0).pressSequentially(v); await temp(page, 0).press("Tab"); await page.waitForTimeout(150);
    const f = await field(page, 0); const s = await state(page);
    R.hostile.temp.push({ typed: v, ...f, tag: s.tag, sublineChanged: s.subline !== base.subline, total: s.subline.match(/year: ([0-9.]+) g/)?.[1] });
  }
  const rhvals = ["100.0", "10.0", "9.999", "100.5", "10.5", "0", "55", "1e2", "55%", "١٠٠", "100000"];
  for (const v of rhvals) {
    await rh(page, 0).click(); await rh(page, 0).press("Control+a"); await rh(page, 0).pressSequentially(v); await rh(page, 0).press("Tab"); await page.waitForTimeout(150);
    const f = await field(page, 0); const s = await state(page);
    R.hostile.rh.push({ typed: v, ...f, tag: s.tag, sublineChanged: s.subline !== base.subline, total: s.subline.match(/year: ([0-9.]+) g/)?.[1] });
  }
  await page.locator("#climate-editor").screenshot({ path: `${OUT}/hostile-inputs-2x.png` });
  await ctx.close();
  save();
}

// ---- C. invalid draft + preset switch / reset / copy report / compare ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage(); await open(page); await check(page);
  await temp(page, 0).click(); await temp(page, 0).press("Control+a"); await temp(page, 0).pressSequentially("-31"); await temp(page, 0).press("Tab");
  await rh(page, 1).click(); await rh(page, 1).press("Control+a"); await rh(page, 1).pressSequentially("abc"); await rh(page, 1).press("Tab"); await page.waitForTimeout(150);
  const s1 = await state(page);
  await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(300);
  const reportInvalid = await page.locator("#report-text").innerText();
  const s2 = await state(page);
  await page.locator("#climate-select").selectOption({ label: "UK · Edinburgh (Gogarbank)" }).catch(async () => { await page.locator("#climate-select").selectOption({ index: 1 }); });
  await page.waitForTimeout(300);
  const s3 = await state(page);
  R.invalidDraft = { afterTwoInvalid: s1, reportWhileInvalid: { chars: reportInvalid.length, lines: reportInvalid.split("\n").filter((l) => /climate|weather|Outside|user-entered|Starting|January|February/i.test(l)).slice(0, 12) }, afterCopy: { tag: s2.tag, invalid: s2.invalid }, afterPresetSwitch: { ...s3, jan: (await field(page, 0)).value, febRh: (await field(page, 1)).value }, presetOptions: await page.locator("#climate-select option").allTextContents() };
  // reset button while values are invalid (not yet custom)
  await temp(page, 0).click(); await temp(page, 0).press("Control+a"); await temp(page, 0).pressSequentially("46"); await temp(page, 0).press("Tab"); await page.waitForTimeout(150);
  const s4 = await state(page);
  const reset = page.locator(".climate-reset"); const resetCount = await reset.count();
  let s5 = null;
  if (resetCount && (await reset.first().isVisible())) { await reset.first().click(); await page.waitForTimeout(250); s5 = await state(page); }
  R.invalidDraft.invalidOnlyNoEdit = { ...s4, resetCount, jan: (await field(page, 0)).value, afterResetClick: s5, janAfter: (await field(page, 0)).value };
  await page.screenshot({ path: `${OUT}/invalid-draft-reset-2x.png` });
  await ctx.close();
  save();
}

// ---- D. copy report with custom climate and comparison columns ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage(); await open(page); await check(page);
  await temp(page, 0).click(); await temp(page, 0).press("Control+a"); await temp(page, 0).pressSequentially("-5"); await temp(page, 0).press("Tab"); await page.waitForTimeout(200);
  await page.getByRole("button", { name: /compare a second build-up/i }).click(); await page.waitForTimeout(300);
  await page.getByRole("button", { name: /add the un-insulated baseline/i }).first().click(); await page.waitForTimeout(400);
  await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(300);
  const report = await page.locator("#report-text").innerText();
  fs.writeFileSync(`${OUT}/report-custom-columns.txt`, report);
  const cols = await page.evaluate(() => [...document.querySelectorAll(".comparison .comparison-column, .comparison [class*=column]")].map((c) => c.innerText.replace(/\s+/g, " ").slice(0, 260)));
  R.reportCustomColumns = { chars: report.length, customLines: report.split("\n").filter((l) => /custom|user-entered|starting|example data|London/i.test(l)).slice(0, 14), monthRows: report.split("\n").filter((l) => /^(January|February|March|April|May|June|July|August|September|October|November|December) \|/.test(l)), exampleDataMentions: (report.match(/example data/gi) || []).length, columnsOnPage: cols };
  await page.locator(".comparison").screenshot({ path: `${OUT}/comparison-custom-3-columns.png` });
  await ctx.close();
  save();
}

// ---- E/F. worked panel at 390, with 4 layers, 2 layers and 1 layer ----
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" }); await check(page);
  await page.locator(".eq-toggle").click(); await page.waitForTimeout(300);
  R.panel390 = await page.evaluate(() => { const lines = [...document.querySelectorAll(".worked-panel li, .worked-panel p")]; return { scrollWidth: document.documentElement.scrollWidth, innerWidth, lineCount: lines.length, minFont: Math.min(...lines.map((l) => parseFloat(getComputedStyle(l).fontSize))), maxLineRight: Math.max(...lines.map((l) => l.getBoundingClientRect().right)), panelWidth: Math.round(document.querySelector(".worked-panel").getBoundingClientRect().width), toggleFont: getComputedStyle(document.querySelector(".eq-toggle")).fontSize, toggleH: document.querySelector(".eq-toggle").getBoundingClientRect().height }; });
  await page.locator(".eq-toggle").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/panel-390-open.png` });
  await ctx.close(); save();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" }); await check(page);
  await page.locator(".eq-toggle").click(); await page.waitForTimeout(250);
  await page.locator(".worked-panel").screenshot({ path: `${OUT}/worked-panel-1366.png` });
  await ctx.close(); save();
}
for (const layers of [4, 2, 1]) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" });
  if (layers === 4) { await page.getByRole("button", { name: /add a layer/i }).first().click(); await page.waitForTimeout(200); }
  const rowInfo = () => page.evaluate(() => ({ rows: document.querySelectorAll(".layer-table select").length, selects: [...document.querySelectorAll(".layer-table select")].map((s) => s.selectedOptions[0].textContent), inputs: [...document.querySelectorAll(".layer-table input")].map((i) => i.value) }));
  if (layers < 3) {
    const buttons = page.locator(".layer-table button");
    const labels = await buttons.evaluateAll((b) => b.map((x) => x.getAttribute("aria-label") || x.title || x.innerText.trim()));
    R[`panel-${layers}-layers-buttons`] = labels;
    const rm = buttons.filter({ has: page.locator("svg") });
    // delete buttons are the last button in each row
    for (let i = 0; i < 3 - layers; i++) { await page.locator(".layer-table button").last().click(); await page.waitForTimeout(250); }
  }
  const before = await rowInfo();
  await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(600);
  const hasToggle = await page.locator(".eq-toggle").count();
  let lines = [], msg = null;
  msg = await page.evaluate(() => [...document.querySelectorAll("[role=alert], .editor-note, .layer-note, .field-error")].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 4));
  if (hasToggle) { await page.locator(".eq-toggle").click(); await page.waitForTimeout(250); lines = await page.evaluate(() => [...document.querySelectorAll(".worked-lines li")].map((l) => l.innerText)); }
  R[`panel-${layers}-layers`] = { ...before, hasToggle: !!hasToggle, msg, lineCount: lines.length, numbered: lines.filter((l) => /^\d+\. /.test(l)).length, first: lines[1], total: lines.find((l) => /Total resistance/.test(l)), tsi: lines.find((l) => /Inside surface temperature/.test(l)), sdTotal: lines.find((l) => /^Total sd/.test(l)), verdict: await page.locator(".verdict-sentence").innerText().catch(() => null) };
  await ctx.close(); save();
}

// ---- G/H. tiny gauge totals: RH sweep on the bundled wall ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" });
  const measure = () => { const g = document.querySelector(".gauge-linear"); const rule = g.querySelector(".gauge-rule").getBoundingClientRect(); const f = g.querySelector(".gauge-flag"); const b = f.getBoundingClientRect(); const ends = [...g.querySelectorAll(".gauge-ends .data-value")].map((e) => parseFloat(e.textContent.replace(/[^0-9.]/g, ""))); const total = parseFloat(f.textContent.replace(/[^0-9.]/g, "")); return { ends, flag: f.textContent.trim(), total, pct: +(((b.x + b.width / 2) - rule.x) / rule.width * 100).toFixed(2), expected: +((total - ends[0]) / (ends[1] - ends[0]) * 100).toFixed(2) }; };
  R.gaugeSweep = [];
  for (const v of [50, 51, 52, 53, 54, 55, 56, 57, 58]) { await page.locator(".conditions-row input").nth(1).fill(String(v)); await check(page); R.gaugeSweep.push({ rh: v, ...(await page.evaluate(measure)) }); }
  const lo = R.gaugeSweep.find((r) => r.total >= 0.05);
  if (lo) {
    const prev = R.gaugeSweep[R.gaugeSweep.indexOf(lo) - 1];
    const fine = [];
    for (let v = (prev ? prev.rh : 50) + 0.1; v < lo.rh && fine.length < 12; v += 0.1) { await page.locator(".conditions-row input").nth(1).fill(v.toFixed(1)); await check(page); fine.push({ rh: +v.toFixed(1), ...(await page.evaluate(measure)) }); }
    R.gaugeFine = fine;
    const smallest = fine.filter((f) => f.total >= 0.05).slice(0, 2);
    for (const s of smallest) { await page.locator(".conditions-row input").nth(1).fill(String(s.rh)); await check(page); await page.locator(".gauge-linear").screenshot({ path: `${OUT}/gauge-tiny-${s.total}.png` }); }
  }
  await ctx.close(); save();
}

// ---- I. keyboard only ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" }); await check(page);
  await page.locator("#climate-select").focus();
  await page.keyboard.press("Tab"); const focus1 = await page.evaluate(() => ({ label: document.activeElement.getAttribute("aria-label") || document.activeElement.innerText.trim().slice(0, 40), outline: getComputedStyle(document.activeElement).outlineStyle }));
  await page.keyboard.press("Enter"); await page.waitForTimeout(200);
  const exp = await page.locator(".climate-toggle").getAttribute("aria-expanded");
  await page.keyboard.press("Tab"); const focus2 = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  await page.keyboard.press("Tab"); const focus3 = await page.evaluate(() => ({ label: document.activeElement.getAttribute("aria-label"), outline: getComputedStyle(document.activeElement).outlineStyle, width: getComputedStyle(document.activeElement).outlineWidth }));
  await page.keyboard.type("46"); await page.keyboard.press("Tab"); await page.waitForTimeout(150);
  const afterInvalid = await state(page);
  for (let i = 0; i < 40; i++) { const t = await page.evaluate(() => { const a = document.activeElement; return (a.innerText || a.getAttribute("aria-label") || "").trim().slice(0, 40); }); if (/check this wall/i.test(t)) break; await page.keyboard.press("Tab"); }
  const onCheck = await page.evaluate(() => (document.activeElement.innerText || document.activeElement.getAttribute("aria-label") || "").trim().slice(0, 40));
  await page.keyboard.press("Enter"); await page.waitForTimeout(400);
  const afterCheck = await state(page);
  await page.keyboard.type("10"); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
  const afterFix = await state(page);
  R.keyboard = { tabFromSelect: focus1, expandedAfterEnter: exp, tabStops: [focus2, focus3], afterInvalid: { tag: afterInvalid.tag, invalid: afterInvalid.invalid, focus: afterInvalid.focus }, reached: onCheck, afterCheck: { tag: afterCheck.tag, invalid: afterCheck.invalid, focus: afterCheck.focus }, afterFix: { tag: afterFix.tag, invalid: afterFix.invalid, total: afterFix.subline.match(/year: ([0-9.]+) g/)?.[1] } };
  await ctx.close(); save();
}

// ---- S. regression probes ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" });
  await page.locator(".conditions-row input").nth(1).fill("91"); await check(page);
  R.regress = { indoorRh91: await page.evaluate(() => ({ sentence: document.querySelector(".verdict-sentence")?.innerText, errors: [...document.querySelectorAll(".field-error, .error, [role=alert]")].map((e) => e.innerText).filter(Boolean).slice(0, 4) })) };
  await page.goto(URL, { waitUntil: "load" }); await page.locator(".conditions-row input").nth(1).fill("60");
  await page.getByRole("button", { name: /check this wall/i }).first().dblclick(); await page.waitForTimeout(600);
  R.regress.doubleClickCheck = await page.evaluate(() => ({ sentence: document.querySelector(".verdict-sentence")?.innerText, verdictPanels: document.querySelectorAll(".verdict-band").length, eqToggles: document.querySelectorAll(".eq-toggle").length }));
  await ctx.close(); save();
  const c2 = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const p2 = await c2.newPage(); await open(p2);
  R.regress.editor360 = await p2.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth, minInputH: Math.min(...[...document.querySelectorAll(".climate-month input")].map((i) => i.getBoundingClientRect().height)), overflowing: [...document.querySelectorAll("#climate-editor *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5).length }));
  await c2.close(); save();
}

// ---- T. invalid humidity while a valid custom temperature is applied (clean state per value) ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage(); await open(page); await check(page);
  await temp(page, 0).click(); await temp(page, 0).press("Control+a"); await temp(page, 0).pressSequentially("-5"); await temp(page, 0).press("Tab"); await page.waitForTimeout(200);
  const applied = await state(page);
  R.invalidRhWithCustomTemp = { applied: { tag: applied.tag, total: applied.subline.match(/year: ([0-9.]+) g/)?.[1] }, rows: [] };
  for (const v of ["100.5", "100000", "\u0661\u0662", "abc", "0", "9.999", "101", "-5", "10", "100", "99.5"]) {
    await rh(page, 0).click(); await rh(page, 0).press("Control+a"); await rh(page, 0).pressSequentially(v); await rh(page, 0).press("Tab"); await page.waitForTimeout(250);
    const f = await page.evaluate(() => { const x = document.querySelectorAll(".climate-month")[0].querySelectorAll("input")[1]; return { value: x.value, invalid: x.getAttribute("aria-invalid"), msg: document.getElementById(x.getAttribute("aria-describedby") || "")?.innerText || null }; });
    const s = await state(page);
    R.invalidRhWithCustomTemp.rows.push({ typed: v, ...f, tag: s.tag, total: s.subline.match(/year: ([0-9.]+) g/)?.[1], janTemp: await page.evaluate(() => document.querySelectorAll(".climate-month")[0].querySelector("input").value), errors: s.errors.length });
  }
  await ctx.close(); save();
}

fs.writeFileSync(`${OUT}/extra-probes.json`, JSON.stringify(R, null, 2));
} finally {
  await browser.close();
}