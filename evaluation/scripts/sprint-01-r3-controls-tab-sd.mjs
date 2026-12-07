// Sprint-01 round 3: controls in the result view (carried P2), tab order, sd sum, report dry-month text, target sizes.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = {};
const browser = await chromium.launch();
try {
  const rect = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), inView: r.top >= 0 && r.bottom <= innerHeight, scrollY: Math.round(scrollY) }; }, sel);
  const byText = (page, re) => page.evaluate((src) => { const re = new RegExp(src, "i"); const e = [...document.querySelectorAll("button")].find((b) => re.test(b.innerText)); if (!e) return null; const r = e.getBoundingClientRect(); return { text: e.innerText.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), inView: r.top >= 0 && r.bottom <= innerHeight, scrollY: Math.round(scrollY) }; }, re.source);

  // ---- 1. carried P2: are the two controls inside the result view? ----
  R.controls = {};
  for (const [w, h] of [[1366, 625], [390, 760]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" });
    await page.locator(".layer-table select").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("button", { name: /check this wall/i }).first().click();
    await page.waitForTimeout(1200);
    const rec = { afterCheck: { scrollY: await page.evaluate(() => Math.round(scrollY)), editWeather: await byText(page, /^edit weather$/i), workedToggle: await rect(page, ".eq-toggle"), verdictSentence: await rect(page, ".verdict-sentence"), monthStrip: await rect(page, ".month-strip") } };
    await page.screenshot({ path: `${OUT}/result-${w}x${h}-after-check.png` });
    // "Edit weather": what does it do?
    await page.getByRole("button", { name: /^edit weather$/i }).click();
    await page.waitForTimeout(900);
    rec.afterEditWeather = {
      scrollY: await page.evaluate(() => Math.round(scrollY)),
      expanded: await page.locator(".climate-toggle").getAttribute("aria-expanded"),
      focus: await page.evaluate(() => (document.activeElement.getAttribute("aria-label") || document.activeElement.className || document.activeElement.tagName).slice(0, 70)),
      janTemp: await rect(page, '.climate-month input[type="text"]'),
      janTempAny: await page.evaluate(() => { const i = document.querySelector(".climate-month input"); const r = i.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), inView: r.top >= 0 && r.bottom <= innerHeight }; }),
      weatherField: await rect(page, ".climate-field"),
    };
    await page.screenshot({ path: `${OUT}/result-${w}x${h}-after-edit-weather.png` });
    // The worked toggle: open, is the panel in view, collapse.
    await page.locator(".eq-toggle").scrollIntoViewIfNeeded();
    const t = page.locator(".eq-toggle");
    const before = await page.evaluate(() => Math.round(scrollY));
    await t.click(); await page.waitForTimeout(500);
    rec.worked = {
      labelBefore: "Show worked equations", expanded: await t.getAttribute("aria-expanded"),
      toggle: await rect(page, ".eq-toggle"), panelTop: await rect(page, "#worked-equations-panel"),
      firstLine: await page.locator("#worked-equations-panel .worked-lines li").first().innerText(),
    };
    await page.screenshot({ path: `${OUT}/result-${w}x${h}-worked-open.png` });
    await t.click(); await page.waitForTimeout(400);
    rec.worked.collapsedLabel = (await t.innerText()).trim();
    rec.worked.collapsedExpanded = await t.getAttribute("aria-expanded");
    // How far is the worked toggle from the top of the verdict after the check, without any scrolling?
    rec.afterCheck.workedToggleOffsetFromVerdictTop = rec.afterCheck.workedToggle ? rec.afterCheck.workedToggle.top - rec.afterCheck.verdictSentence.top : null;
    rec.afterCheck.editWeatherOffsetFromVerdictTop = rec.afterCheck.editWeather ? rec.afterCheck.editWeather.top - rec.afterCheck.verdictSentence.top : null;
    R.controls[`${w}x${h}`] = rec;
    await ctx.close();
    fs.writeFileSync(`${OUT}/controls-tab-sd.json`, JSON.stringify(R, null, 2));
  }

  // ---- 2. tab order from #climate-select ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" });
    await page.locator(".layer-table select").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const label = () => page.evaluate(() => { const a = document.activeElement; return { cls: a.className.split(" ")[0] || a.tagName, text: (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 48), y: Math.round(a.getBoundingClientRect().top + scrollY), outline: getComputedStyle(a).outlineStyle + " " + getComputedStyle(a).outlineWidth }; });
    await page.locator("#climate-select").focus();
    const stops = [];
    for (let i = 0; i < 8; i++) { await page.keyboard.press("Tab"); stops.push(await label()); }
    const back = [];
    await page.locator("#climate-select").focus();
    for (let i = 0; i < 4; i++) { await page.keyboard.press("Shift+Tab"); back.push(await label()); }
    // In the result view: where does Tab go after the month strip?
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(900);
    await page.getByRole("button", { name: /^edit weather$/i }).focus();
    const resultStops = [];
    for (let i = 0; i < 16; i++) { const s = await label(); if (/edit weather|worked equations|copy the report|month|check this wall/i.test(s.text) || i < 2) resultStops.push(s); await page.keyboard.press("Tab"); }
    R.tab = { afterClimateSelect: stops, shiftTabBeforeClimateSelect: back, resultView: resultStops };
    await ctx.close();
    fs.writeFileSync(`${OUT}/controls-tab-sd.json`, JSON.stringify(R, null, 2));
  }

  // ---- 3. sd parts at 80 mm; ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" });
    await page.locator(".layer-table select").first().waitFor();
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(600);
    await page.locator(".eq-toggle").click(); await page.waitForTimeout(300);
    await page.locator(".layer-table input").nth(1).fill("80"); await page.locator(".layer-table input").nth(1).press("Tab"); await page.waitForTimeout(500);
    const lines = await page.locator("#worked-equations-panel .worked-lines li").allInnerTexts();
    const sd = lines.filter((l) => /sd =/.test(l));
    const parse = (l) => [...l.matchAll(/= ([0-9]+\.[0-9]+|[0-9]+) m/g)].map((m) => parseFloat(m[1]));
    const perLayer = sd.filter((l) => /^\d\. /.test(l)).map((l) => ({ text: l.slice(0, 160), values: parse(l) }));
    const totalLine = sd.find((l) => /^Total/.test(l)) ?? sd.find((l) => /Total sd/.test(l));
    const parts = totalLine ? [...totalLine.matchAll(/([0-9]+\.[0-9]+) \+|([0-9]+\.[0-9]+) =/g)].map((m) => parseFloat(m[1] ?? m[2])) : [];
    const equals = totalLine ? parseFloat((totalLine.match(/= ([0-9]+\.[0-9]+) m/) || [])[1]) : NaN;
    R.sd = { lines: sd.map((l) => l.slice(0, 200)), perLayerValues: perLayer.map((p) => p.values), printedParts: parts, sumOfPrintedParts: +parts.reduce((a, b) => a + b, 0).toFixed(6), printedTotal: equals, unroundedSumOfLayerValues: +(perLayer.reduce((a, p) => a + (p.values[0] ?? 0), 0)).toFixed(6) };
    await page.locator(".worked").screenshot({ path: `${OUT}/worked-80mm-sd.png` });
    await ctx.close();
    fs.writeFileSync(`${OUT}/controls-tab-sd.json`, JSON.stringify(R, null, 2));
  }

  // ---- 4. report text for dry months ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, permissions: ["clipboard-read", "clipboard-write"] });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" });
    await page.locator(".layer-table select").first().waitFor();
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(600);
    await page.getByRole("button", { name: /compare a second build-up/i }).click(); await page.waitForTimeout(500);
    await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(400);
    const report = await page.locator("#report-text").innerText();
    fs.writeFileSync(`${OUT}/report-example-columns.txt`, report);
    const rows = report.split("\n").filter((l) => /^(January|February|March|April|May|June|July|August|September|October|November|December) \|/.test(l));
    R.report = { monthRows: rows.length, noneRows: rows.filter((l) => /\bNone\b/.test(l)), dashRows: rows.filter((l) => / \| — /.test(l)).length, sample: rows.slice(0, 6).map((l) => l.slice(0, 100)), anyNone: /\bNone\b/.test(report), anyNull: /\bnull\b|\bundefined\b/.test(report) };
    await ctx.close();
    fs.writeFileSync(`${OUT}/controls-tab-sd.json`, JSON.stringify(R, null, 2));
  }

  // ---- 5. smallest targets ----
  {
    R.targets = {};
    for (const [w, h] of [[1366, 625], [390, 760]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto(URL, { waitUntil: "load" });
      await page.locator(".layer-table select").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const open = async () => { const b = page.getByRole("button", { name: /where these numbers come from/i }).first(); if (await b.count()) await b.first().click().catch(() => {}); };
      if (w < 500) await open();
      const all = await page.evaluate(() => [...document.querySelectorAll("button, a, input, select, [role=button]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map((e) => { const r = e.getBoundingClientRect(); return { tag: e.tagName.toLowerCase(), cls: e.className.split(" ")[0], label: (e.getAttribute("aria-label") || e.innerText || e.value || "").replace(/\s+/g, " ").trim().slice(0, 40), w: Math.round(r.width), h: Math.round(r.height) }; }));
      const icons = all.filter((e) => e.cls === "icon-button");
      R.targets[`${w}x${h}`] = { iconButtons: icons.length, smallestIconW: Math.min(...icons.map((e) => e.w)), smallestIconH: Math.min(...icons.map((e) => e.h)), under44: all.filter((e) => e.w < 44 || e.h < 44).slice(0, 20), under44Count: all.filter((e) => e.w < 44 || e.h < 44).length, total: all.length };
      await page.screenshot({ path: `${OUT}/targets-${w}x${h}.png`, fullPage: false });
      await ctx.close();
    }
    fs.writeFileSync(`${OUT}/controls-tab-sd.json`, JSON.stringify(R, null, 2));
  }
} finally {
  fs.writeFileSync(`${OUT}/controls-tab-sd.json`, JSON.stringify(R, null, 2));
  console.log(JSON.stringify(R, null, 1));
  await browser.close();
}
