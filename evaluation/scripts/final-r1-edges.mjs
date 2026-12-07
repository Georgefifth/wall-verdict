// Final round 1: edge probes and the NaN lead from explore.mjs.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = "https://stem-for-tomorrow.vercel.app";
const OUT = "evidence/eval/final-r1";
const R = {};
const browser = await chromium.launch();
const open = async (w, h) => { const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage(); const errors = []; page.on("console", (m) => m.type() === "error" && errors.push(m.text())); page.on("pageerror", (e) => errors.push(String(e))); await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor(); await page.evaluate(() => document.fonts.ready); return { ctx, page, errors }; };
const bodyBad = (page) => page.evaluate(() => { const t = document.body.innerText; return { nan: (t.match(/NaN/g) || []).length, undefined: (t.match(/undefined/g) || []).length, infinity: (t.match(/Infinity/g) || []).length, nanLines: t.split("\n").filter((l) => /NaN|undefined|Infinity/.test(l)).slice(0, 12) }; });
const focusLabel = (page) => page.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 70); });
try {
  // ---------- A. NaN lead: non-numeric / blank / zero thickness, both viewports ----------
  R.nanLead = {};
  for (const [w, h] of [[1366, 625], [390, 760]]) {
    const { ctx, page, errors } = await open(w, h);
    const rows = [];
    for (const [label, value] of [["text", "Test"], ["blank", ""], ["zero", "0"], ["negative", "-5"], ["huge", "999999"]]) {
      await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
      const f = page.locator(".layer-thickness").first();
      await f.click(); await f.press("Control+a"); if (value !== "") await f.pressSequentially(value); await f.press("Tab");
      await page.waitForTimeout(500);
      const before = await bodyBad(page);
      await page.getByRole("button", { name: /check this wall/i }).first().click();
      await page.waitForTimeout(700);
      const after = await bodyBad(page);
      const verdict = await page.evaluate(() => document.querySelector(".verdict-sentence")?.innerText ?? null);
      const focus = await focusLabel(page);
      const msg = await page.evaluate(() => { const f = document.querySelector(".layer-thickness"); const row = f.closest("li, tr, .layer-row, div"); return (row?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 260); });
      const sources = await page.evaluate(() => { const h = document.querySelector("#materials-h"); let s = h?.parentElement; return (s?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 700); });
      rows.push({ label, value, before, after, verdict, focus, msg, sourcesHasNaN: /NaN/.test(sources), sources: /NaN/.test(sources) ? sources : undefined });
      await page.screenshot({ path: `${OUT}/nan-${label}-${w}x${h}.png`, fullPage: false });
    }
    R.nanLead[`${w}x${h}`] = { rows, errors };
    await ctx.close();
  }

  // ---------- B. Explore's own sequence: double-click "Add a layer" right after bad inputs (390) ----------
  {
    const { ctx, page } = await open(390, 760);
    await page.locator(".layer-thickness").first().click(); await page.locator(".layer-thickness").first().press("Control+a"); await page.locator(".layer-thickness").first().pressSequentially("Test"); await page.locator(".layer-thickness").first().press("Tab");
    await page.waitForTimeout(300);
    const add = page.getByRole("button", { name: /add a layer/i });
    await add.dblclick();
    await page.waitForTimeout(800);
    R.nanLead.addLayerDouble = await bodyBad(page);
    const src = await page.evaluate(() => (document.querySelector("#materials-h")?.parentElement?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 900));
    R.nanLead.addLayerSources = src;
    await page.screenshot({ path: `${OUT}/nan-addlayer-dblclick-390x760.png` });
    await ctx.close();
  }

  // ---------- C. Representative task from design/ux-contract.md at 1366x625 ----------
  {
    const { ctx, page } = await open(1366, 625);
    const T0 = Date.now(); const t = () => ((Date.now() - T0) / 1000).toFixed(1) + "s";
    const steps = []; let edits = 0, clicks = 0;
    const thick = page.locator(".layer-thickness").nth(0);
    await thick.click(); await thick.press("Control+a"); await thick.pressSequentially("215"); await thick.press("Tab"); edits++;
    await page.waitForTimeout(400);
    const sel = page.locator(".layer-select").nth(1);
    const opts = await sel.locator("option").allInnerTexts();
    const foamIdx = opts.findIndex((o) => /foam/i.test(o) && /PIR/i.test(o));
    await sel.selectOption({ index: foamIdx }); edits++;
    await page.waitForTimeout(400);
    const t2 = page.locator(".layer-thickness").nth(1);
    await t2.click(); await t2.press("Control+a"); await t2.pressSequentially("60"); await t2.press("Tab"); edits++;
    const rh = page.locator('input[aria-label*="oom"], input[name*=rh], .conditions input').nth(1);
    const roomInputs = await page.evaluate(() => [...document.querySelectorAll("input")].filter((i) => !/Thickness|outdoor/i.test(i.getAttribute("aria-label") || "")).map((i) => ({ label: i.getAttribute("aria-label"), name: i.name, type: i.type, value: i.value })));
    R.representative = { roomInputs, pickerFoam: opts[foamIdx] };
    const setRh = async () => { const inputs = page.locator('input[type="text"], input:not([type])'); const n = await inputs.count(); for (let i = 0; i < n; i++) { const lab = await inputs.nth(i).getAttribute("aria-label"); if (/moisture|humidity|RH/i.test(lab || "") && !/outdoor/i.test(lab || "")) { await inputs.nth(i).click(); await inputs.nth(i).press("Control+a"); await inputs.nth(i).pressSequentially("55"); await inputs.nth(i).press("Tab"); edits++; return lab; } } return null; };
    R.representative.rhLabel = await setRh();
    const layers = await page.evaluate(() => [...document.querySelectorAll(".layer-select")].map((s) => s.selectedOptions[0].textContent));
    const th = await page.evaluate(() => [...document.querySelectorAll(".layer-thickness")].map((i) => i.value));
    clicks++;
    await page.getByRole("button", { name: /check this wall/i }).first().click();
    await page.waitForTimeout(700);
    steps.push({ t: t(), layers, thicknesses: th, sentence: await page.locator(".verdict-sentence").innerText(), subline: await page.locator(".verdict-subline").innerText() });
    await page.screenshot({ path: `${OUT}/representative-A-foam-1366x625.png` });
    // try a different build-up until the answer changes: wood fibre 60 mm
    await page.locator(".layer-select").nth(1).selectOption({ index: opts.findIndex((o) => /Wood-fibre/i.test(o)) }); edits++;
    await page.waitForTimeout(400);
    clicks++;
    await page.getByRole("button", { name: /check this wall/i }).first().click();
    await page.waitForTimeout(700);
    steps.push({ t: t(), layers: await page.evaluate(() => [...document.querySelectorAll(".layer-select")].map((s) => s.selectedOptions[0].textContent)), sentence: await page.locator(".verdict-sentence").innerText(), subline: await page.locator(".verdict-subline").innerText() });
    await page.screenshot({ path: `${OUT}/representative-B-woodfibre-1366x625.png` });
    // outside insulation
    clicks++;
    await page.getByRole("button", { name: /same wall, insulation outside/i }).click();
    await page.waitForTimeout(900);
    steps.push({ t: t(), layers: await page.evaluate(() => [...document.querySelectorAll(".layer-select")].map((s) => s.selectedOptions[0].textContent)), sentence: await page.locator(".verdict-sentence").innerText(), subline: await page.locator(".verdict-subline").innerText() });
    await page.screenshot({ path: `${OUT}/representative-C-outside-1366x625.png` });
    R.representative.steps = steps; R.representative.edits = edits; R.representative.clicks = clicks; R.representative.seconds = t();
    await ctx.close();
  }

  // ---------- D. 215 mm un-insulated baseline mould wording; fRsi rounding ----------
  {
    const { ctx, page } = await open(1366, 625);
    await page.locator(".layer-thickness").first().click(); await page.locator(".layer-thickness").first().press("Control+a"); await page.locator(".layer-thickness").first().pressSequentially("215"); await page.locator(".layer-thickness").first().press("Tab");
    // remove the insulation layer (layer 2)
    await page.getByRole("button", { name: /remove layer 2/i }).click();
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: /check this wall/i }).first().click();
    await page.waitForTimeout(700);
    R.baseline215 = await page.evaluate(() => ({ layers: [...document.querySelectorAll(".layer-select")].map((s) => s.selectedOptions[0].textContent), subline: document.querySelector(".verdict-subline")?.innerText, checks: [...document.querySelectorAll(".check, .check-card, [class*=check]")].filter((c) => c instanceof HTMLElement).map((c) => c.innerText.replace(/\s+/g, " ").trim()).filter((x) => /mould|fRsi/i.test(x)).slice(0, 3) }));
    await page.screenshot({ path: `${OUT}/baseline-215-mould-1366x625.png` });
    await ctx.close();
  }

  // ---------- E. Method validity, one layer, month detail ----------
  {
    const { ctx, page } = await open(1366, 625);
    const inputs = page.locator('input[aria-label*="oom"], input');
    const setRoom = async (re, val) => { const n = await inputs.count(); for (let i = 0; i < n; i++) { const lab = (await inputs.nth(i).getAttribute("aria-label")) || ""; if (/Room moisture|room humidity/i.test(lab)) { await inputs.nth(i).click(); await inputs.nth(i).press("Control+a"); await inputs.nth(i).pressSequentially(val); await inputs.nth(i).press("Tab"); return lab; } } return null; };
    R.validity = {};
    R.validity.rhLabel = await setRoom(/./, "95");
    await page.getByRole("button", { name: /check this wall/i }).first().click();
    await page.waitForTimeout(700);
    R.validity.rh95 = await page.evaluate(() => ({ sentence: document.querySelector(".verdict-sentence")?.innerText ?? null, body: document.body.innerText.split("\n").filter((l) => /valid|specialist|90/.test(l)).slice(0, 5), focus: (document.activeElement.getAttribute("aria-label") || document.activeElement.tagName) }));
    await page.screenshot({ path: `${OUT}/validity-rh95-1366x625.png` });
    await setRoom(/./, "60");
    await page.getByRole("button", { name: /remove layer 3/i }).click(); await page.waitForTimeout(300);
    await page.getByRole("button", { name: /remove layer 2/i }).click(); await page.waitForTimeout(300);
    await page.getByRole("button", { name: /check this wall/i }).first().click();
    await page.waitForTimeout(600);
    R.validity.oneLayer = await page.evaluate(() => ({ layers: document.querySelectorAll(".layer-select").length, lines: document.body.innerText.split("\n").filter((l) => /two layers|at least|example wall/i.test(l)), sentence: document.querySelector(".verdict-sentence")?.innerText ?? null, focus: (document.activeElement.getAttribute("aria-label") || document.activeElement.innerText || document.activeElement.tagName).slice(0, 60) }));
    await page.screenshot({ path: `${OUT}/validity-one-layer-1366x625.png` });
    await page.getByRole("button", { name: /load the example wall/i }).first().click(); await page.waitForTimeout(400);
    R.validity.afterReloadExample = await page.evaluate(() => [...document.querySelectorAll(".layer-select")].map((s) => s.selectedOptions[0].textContent));
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(600);
    await page.getByRole("button", { name: /^august/i }).first().click(); await page.waitForTimeout(500);
    R.validity.monthDetail = await page.evaluate(() => { const d = document.querySelector("dialog, [role=dialog], .month-detail, [class*=month-detail]"); return { present: !!d, text: (d?.innerText || document.body.innerText.split("\n").filter((l) => /Nothing condenses|from forming|Pa/.test(l)).join(" | ")).replace(/\s+/g, " ").trim().slice(0, 500), focus: (document.activeElement.innerText || document.activeElement.tagName).slice(0, 50) }; });
    await page.screenshot({ path: `${OUT}/validity-month-detail-august-1366x625.png` });
    await ctx.close();
  }

  // ---------- F. Keyboard, zoom 200%, sticky pill on phone, double click, reload ----------
  {
    const { ctx, page } = await open(1366, 625);
    const stops = [];
    for (let i = 0; i < 16; i++) { await page.keyboard.press("Tab"); stops.push(await page.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return `${(a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 45)} | outline=${cs.outlineStyle}/${cs.outlineWidth} shadow=${cs.boxShadow === "none" ? "none" : "yes"}`; })); }
    R.keyboard = { tabStops: stops };
    await page.locator(".layer-thickness").nth(1).click(); await page.locator(".layer-thickness").nth(1).press("Control+a"); await page.locator(".layer-thickness").nth(1).pressSequentially("80"); await page.locator(".layer-thickness").nth(1).press("Enter");
    await page.waitForTimeout(700);
    R.keyboard.enterInThickness = await page.evaluate(() => ({ sentence: document.querySelector(".verdict-sentence")?.innerText ?? null, u: document.body.innerText.match(/U[^\n]{0,40}0\.\d+/)?.[0] ?? null }));
    await page.evaluate(() => { document.body.style.zoom = "2"; });
    await page.waitForTimeout(500);
    R.keyboard.zoom200 = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth, overflow: document.documentElement.scrollWidth > innerWidth }));
    await ctx.close();
  }
  {
    const { ctx, page } = await open(390, 760);
    R.mobile = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => /check this wall/i.test(b.innerText)).map((b) => { const r = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), visible: r.width > 0, position: getComputedStyle(b).position }; }));
    await page.getByRole("button", { name: /check this wall/i }).filter({ visible: true }).first().click();
    await page.waitForTimeout(800);
    const vis = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => /check this wall/i.test(b.innerText)).map((b) => { const r = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), position: getComputedStyle(b).position }; }));
    const strip = await page.evaluate(() => [...document.querySelectorAll(".verdict-band .month-cell")].map((m) => { const r = m.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), text: m.innerText.replace(/\s+/g, " ").slice(0, 12) }; }));
    const overlap = strip.map((s) => { const pill = vis.find((v) => v.position === "fixed" || v.position === "sticky"); return pill && pill.top < s.bottom && pill.bottom > s.top ? s.text : null; }).filter(Boolean);
    await page.screenshot({ path: `${OUT}/mobile-result-sticky-pill.png` });
    R.mobile = { buttons: R.mobile, after: vis, strip, cellsUnderPill: overlap };
    await page.evaluate(() => window.scrollBy(0, 60)); await page.waitForTimeout(300);
    R.mobile.afterScroll60 = await page.evaluate(() => ({ scrollY: window.scrollY, cellsUnderPill: [...document.querySelectorAll(".verdict-band .month-cell")].map((m) => { const r = m.getBoundingClientRect(); return r.top >= 0 && r.bottom > 704 ? m.innerText.slice(0, 3) : null; }).filter(Boolean) }));
    await page.screenshot({ path: `${OUT}/mobile-result-scrolled-60.png` });
    // dblclick check, reload
    await page.getByRole("button", { name: /check this wall/i }).filter({ visible: true }).first().dblclick(); await page.waitForTimeout(600);
    R.mobile.dblclickErrors = await page.evaluate(() => /NaN|undefined|Infinity/.test(document.body.innerText));
    await ctx.close();
  }

  // ---------- G. Clipboard blocked fallback ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    await ctx.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("blocked")); });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(700);
    await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(800);
    R.clipboardBlocked = await page.evaluate(() => ({ status: [...document.querySelectorAll("[class*=status], [role=status], [aria-live]")].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 4), selected: String(window.getSelection()).length }));
    await page.screenshot({ path: `${OUT}/clipboard-blocked-1366x625.png` });
    await ctx.close();
  }

  // ---------- H. Report content and comparison-card icon alignment ----------
  {
    const { ctx, page } = await open(1366, 625);
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(700);
    const rep = await page.evaluate(() => document.querySelector("#report-text")?.innerText ?? "");
    fs.writeFileSync(`${OUT}/report-example-wall.txt`, rep);
    R.report = { length: rep.length, hasMethod: /13788/i.test(rep), limitation: /not a WUFI/i.test(rep), urls: (rep.match(/https?:\/\/\S+/g) || []).length, lines: rep.split("\n").length, head: rep.split("\n").slice(0, 14) };
    await page.getByRole("button", { name: /compare a second build-up/i }).click(); await page.waitForTimeout(900);
    R.compareIcons = await page.evaluate(() => [...document.querySelectorAll(".comparison .month-cell, [class*=compare] .month-cell")].slice(0, 24).map((m) => { const svg = m.querySelector("svg"); const span = m.querySelector("span"); const mr = m.getBoundingClientRect(); if (!svg || !span) return { text: m.innerText.replace(/\s+/g, " "), svg: !!svg }; const sr = svg.getBoundingClientRect(), pr = span.getBoundingClientRect(); return { text: m.innerText.replace(/\s+/g, " ").slice(0, 18), iconX: Math.round(sr.left - mr.left), iconY: Math.round(sr.top - mr.top), labelX: Math.round(pr.left - mr.left), labelY: Math.round(pr.top - mr.top) }; }));
    const el = await page.locator(".comparison .month-cell, [class*=compare] .month-cell").nth(5);
    await el.scrollIntoViewIfNeeded();
    const box = await el.boundingBox();
    await page.screenshot({ path: `${OUT}/compare-card-drying-cell-2x.png`, clip: { x: Math.max(0, box.x - 90), y: Math.max(0, box.y - 60), width: 420, height: 160 } });
    await ctx.close();
  }
  fs.writeFileSync(`${OUT}/edges.json`, JSON.stringify(R, null, 2));
  console.log("done");
} finally {
  await browser.close();
}
