import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = { fold: {}, collapse: {}, e4: {} };
const browser = await chromium.launch();
try {
const solve = async (page) => { await page.locator(".layer-table select").first().waitFor(); await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.locator(".eq-toggle").waitFor({ timeout: 8000 }); await page.waitForTimeout(400); };

// ---------- check 10: fold + CTA regression ----------
for (const [w, h] of [[1366, 625], [390, 760]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.locator(".layer-table select").first().waitFor();
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family} ${f.weight}`));
  const m = await page.evaluate(() => {
    const b = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width) }; };
    const filled = [...document.querySelectorAll("button, a, summary, [role=button]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; }).map((e) => { const cs = getComputedStyle(e); return { text: (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40), bg: cs.backgroundColor, color: cs.color, cls: e.className }; }).filter((e) => e.bg === "rgb(27, 26, 23)");
    return { headline: b("h1"), lead: b(".lead"), drawing: b(".drawing-holder"), rows: [...document.querySelectorAll(".layer-table tbody tr, .layer-table .layer-row")].map((r) => { const x = r.getBoundingClientRect(); return { top: Math.round(x.top), bottom: Math.round(x.bottom) }; }), primaryPills: [...document.querySelectorAll(".pill-primary")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const r = e.getBoundingClientRect(); return { text: e.innerText.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), inFold: r.bottom <= innerHeight, position: getComputedStyle(e).position }; }), filledDark: filled, scrollWidth: document.documentElement.scrollWidth, innerWidth, disclosure: b(".climate-toggle"), togglePresent: !!document.querySelector(".eq-toggle"), scrollY };
  });
  // result state at the same viewport: is the verdict sentence in view after the click, and does the pill stay put
  await solve(page);
  const r = await page.evaluate(() => { const b = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; }; return { verdict: b(".verdict-sentence"), subline: b(".verdict-subline"), strip: b(".verdict-band .month-strip"), eqToggle: b(".eq-toggle"), scrollWidth: document.documentElement.scrollWidth, scrollY }; });
  await page.screenshot({ path: `${OUT}/fold-${w}x${h}-landing-2x.png` });
  R.fold[`${w}x${h}`] = { landing: m, fontsLoaded: [...new Set(fonts)], result: r };
  await ctx.close();
}

// ---------- check 11: disclosure at 390x760 ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.locator(".climate-toggle").click(); await page.waitForTimeout(300);
  R.check11 = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".climate-month")];
    const inputs = [...document.querySelectorAll(".climate-month input")];
    const ed = document.querySelector("#climate-editor").getBoundingClientRect();
    return { rows: rows.length, scrollWidth: document.documentElement.scrollWidth, innerWidth, editor: { x: Math.round(ed.x), right: Math.round(ed.right), w: Math.round(ed.width) }, rowBoxes: rows.map((r) => { const x = r.getBoundingClientRect(); return [Math.round(x.x), Math.round(x.right), Math.round(x.width), Math.round(x.height)]; }), inputs: { count: inputs.length, minHeight: Math.min(...inputs.map((i) => i.getBoundingClientRect().height)), minFontSize: Math.min(...inputs.map((i) => parseFloat(getComputedStyle(i).fontSize))), types: [...new Set(inputs.map((i) => i.type))], inputModes: [...new Set(inputs.map((i) => i.getAttribute("inputmode")))] }, labels: { minFontSize: Math.min(...[...document.querySelectorAll(".climate-input .field-label, .climate-month-name")].map((i) => parseFloat(getComputedStyle(i).fontSize))) }, overflowing: [...document.querySelectorAll("#climate-editor *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5).map((e) => e.className || e.tagName) };
  });
  await page.locator("#climate-editor").scrollIntoViewIfNeeded();
  await page.locator("#climate-editor").screenshot({ path: `${OUT}/climate-11-editor-390-2x.png` });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/climate-11-390-top-with-editor-open.png` });
  await ctx.close();
}

// ---------- collapse height before expansion ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await solve(page);
  const band = () => page.locator(".verdict-band").evaluate((e) => e.getBoundingClientRect().height);
  const sentence = () => page.locator(".verdict-sentence").innerText();
  R.collapse.before = await band(); R.collapse.sentenceBefore = await sentence();
  await page.locator(".eq-toggle").click(); await page.waitForTimeout(300);
  R.collapse.open = await band();
  await page.locator(".eq-toggle").click(); await page.waitForTimeout(300);
  R.collapse.afterCollapse = await band(); R.collapse.sentenceAfter = await sentence();
  R.collapse.delta = +(R.collapse.afterCollapse - R.collapse.before).toFixed(2);
  await ctx.close();
}

// ---------- edge 4: render stack at 55 % RH ----------
for (const [w, h] of [[1366, 625], [390, 760]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.locator(".layer-table input").nth(0).fill("15");
  await page.locator(".layer-table select").nth(0).selectOption({ label: "Cement-lime render — Baumit" });
  await page.locator(".layer-table input").nth(1).fill("50");
  await page.locator(".layer-table select").nth(1).selectOption({ label: "Wood-fibre board — STEICOinternal" });
  await page.locator(".layer-table select").nth(2).selectOption({ label: "Gypsum plasterboard — Rigips" });
  await page.locator(".layer-table input").nth(2).fill("12.5");
  await page.locator(".conditions-row input").nth(1).fill("55");
  await solve(page);
  const geo = () => page.evaluate(() => {
    const svg = document.querySelector(".drawing-holder svg"); const sr = svg.getBoundingClientRect();
    const texts = [...svg.querySelectorAll("text")]; const wet = texts.find((t) => /gets wet here/i.test(t.textContent));
    const ends = texts.filter((t) => /^(Outside|Room)$/.test(t.textContent.trim()));
    const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom }; };
    const ov = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.x, b.x), hh = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y); return w > 0 && hh > 0 ? +(w * hh).toFixed(2) : 0; };
    const wb = box(wet);
    const wetRect = [...svg.querySelectorAll("rect")].find((r) => (r.getAttribute("fill") || "").includes("sec-wet")); const wr = box(wetRect);
    const leader = [...svg.querySelectorAll("line")].map(box).filter((l) => Math.abs(l.x - wr.x) < 14 && l.y > wb.y - 2 && l.y < wr.bottom);
    return { wet: wb, ends: ends.map((e) => ({ t: e.textContent.trim(), ...box(e) })), overlap: ends.map((e) => ov(wb, box(e))), leaderOverlap: leader.map((l) => ends.map((e) => ov(l, box(e)))), leader, otherText: texts.filter((t) => t !== wet && ov(wb, box(t)) > 0).map((t) => t.textContent.trim()), inside: wb.x >= sr.x - 0.5 && wb.right <= sr.right + 0.5 && wb.y >= sr.y - 0.5 && wb.bottom <= sr.bottom + 0.5, svg: { x: sr.x, y: sr.y, right: sr.right, bottom: sr.bottom }, aboveEndRow: wb.bottom <= Math.min(...ends.map((e) => box(e).y)), belowEndRow: wb.y >= Math.max(...ends.map((e) => box(e).bottom)) };
  });
  await page.waitForTimeout(250); const a = await geo();
  await page.waitForTimeout(1250); const b = await geo();
  R.e4[`${w}x${h}`] = { at250: a, at1500: b, sameRelativeToSvg: Math.abs((a.wet.y - a.svg.y) - (b.wet.y - b.svg.y)) < 0.01 && Math.abs((a.wet.x - a.svg.x) - (b.wet.x - b.svg.x)) < 0.01, flag: await page.locator(".gauge-linear .gauge-flag").innerText(), subline: await page.locator(".verdict-subline").innerText(), verdict: await page.locator(".verdict-sentence").innerText(), worst: await page.evaluate(() => document.querySelector(".month-cell.worst")?.getAttribute("aria-label")) };
  await page.locator(".drawing-holder").screenshot({ path: `${OUT}/wet-render55-${w}x${h}-2x.png` });
  await ctx.close();
}
fs.writeFileSync(`${OUT}/fold-collapse-e4.json`, JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
