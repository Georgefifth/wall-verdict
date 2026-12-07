// Sprint-01 round 3: the new "Edit weather" control in the result view, and the weather dropdown fit.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = {};
const browser = await chromium.launch();
try {
  const label = (page) => page.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 50); });
  const snapTag = (page) => page.evaluate(() => ({ form: document.querySelector(".climate-field .example-tag")?.innerText ?? null, result: document.querySelector(".verdict-weather .example-tag")?.innerText ?? null, weather: document.querySelector(".verdict-weather")?.innerText.replace(/\s+/g, " ").trim(), total: document.querySelector(".verdict-subline")?.innerText.match(/year: ([0-9.]+) g/)?.[1] ?? null, expanded: document.querySelector(".climate-toggle")?.getAttribute("aria-expanded"), resetButtons: [...document.querySelectorAll("button")].filter((b) => /^back to /i.test(b.innerText.trim())).map((b) => b.innerText.trim()) }));
  const edit = async (page) => { await page.locator(".climate-month input").first().click(); await page.locator(".climate-month input").first().press("Control+a"); await page.locator(".climate-month input").first().pressSequentially("-5"); await page.locator(".climate-month input").first().press("Tab"); await page.waitForTimeout(600); };

  // ---- 1. keyboard: Enter on "Edit weather", then where does Tab go? ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" });
    await page.locator(".layer-table select").first().waitFor();
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(800);
    const b = page.getByRole("button", { name: /^edit weather$/i });
    await b.focus();
    const rec = { focused: await label(page), expandedBefore: await page.locator(".climate-toggle").getAttribute("aria-expanded"), editWeatherAria: await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^edit weather$/i.test(x.innerText.trim())); return { expanded: b.getAttribute("aria-expanded"), controls: b.getAttribute("aria-controls"), describedby: b.getAttribute("aria-describedby") }; }) };
    await page.keyboard.press("Enter"); await page.waitForTimeout(800);
    rec.afterEnter = { focus: await label(page), expanded: await page.locator(".climate-toggle").getAttribute("aria-expanded"), janTop: await page.evaluate(() => Math.round(document.querySelector(".climate-month input").getBoundingClientRect().top)) };
    const next = [];
    for (let i = 0; i < 4; i++) { await page.keyboard.press("Tab"); next.push(await label(page)); }
    rec.tabAfterEnter = next;
    // Shift+Tab back to a month field
    await b.focus();
    const back = [];
    let reached = 0;
    for (let i = 0; i < 80; i++) { await page.keyboard.press("Shift+Tab"); const l = await label(page); if (reached < 6) back.push(l); if (/outdoor (temperature|relative humidity)/i.test(l)) { reached = i + 1; break; } }
    rec.shiftTabToFirstMonthField = { presses: reached, stops: back };
    R.keyboard = rec;
    await page.screenshot({ path: `${OUT}/edit-weather-keyboard-after-enter.png` });
    await ctx.close();
  }

  // ---- 2. "Edit weather" pressed twice; the full edit path through this control; reset ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" });
    await page.locator(".layer-table select").first().waitFor();
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(800);
    const b = page.getByRole("button", { name: /^edit weather$/i });
    await b.click(); await page.waitForTimeout(700);
    const rec = { afterFirstClick: await snapTag(page), buttonStillThere: await b.count(), buttonText: await b.innerText().catch(() => null) };
    await b.click(); await page.waitForTimeout(700);
    rec.afterSecondClick = await snapTag(page);
    if (rec.afterSecondClick.expanded === "false") { await b.click(); await page.waitForTimeout(500); }
    await edit(page);
    rec.afterEdit = await snapTag(page);
    await page.screenshot({ path: `${OUT}/edit-weather-after-edit.png` });
    await page.getByRole("button", { name: /^back to /i }).click(); await page.waitForTimeout(700);
    rec.afterReset = await snapTag(page);
    R.editWeatherFlow = rec;
    await ctx.close();
  }

  // ---- 3. weather dropdown: does every preset name fit in the closed select? ----
  {
    R.climateSelectFit = {};
    for (const [w, h] of [[1366, 625], [390, 760]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto(URL, { waitUntil: "load" });
      await page.locator("#climate-select").waitFor();
      await page.evaluate(() => document.fonts.ready);
      const n = await page.locator("#climate-select option").count();
      const rows = [];
      for (let i = 0; i < n; i++) {
        await page.locator("#climate-select").selectOption({ index: i });
        rows.push(await page.evaluate(() => { const s = document.querySelector("#climate-select"); const cs = getComputedStyle(s); const c = document.createElement("canvas").getContext("2d"); c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const text = s.selectedOptions[0].textContent; const w = c.measureText(text).width; return { text, textPx: +w.toFixed(1), clientPx: s.clientWidth, fits: w <= s.clientWidth - 28, sparePx: +(s.clientWidth - 28 - w).toFixed(1) }; }));
      }
      R.climateSelectFit[`${w}x${h}`] = rows;
      await page.screenshot({ path: `${OUT}/climate-select-longest-${w}x${h}.png`, clip: w < 500 ? { x: 0, y: 0, width: w, height: h } : { x: 440, y: 230, width: 830, height: 90 } }).catch(() => {});
      await ctx.close();
    }
  }

  // ---- 4. custom climate via "Edit weather", then a comparison column, then a preset switch ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" });
    await page.locator(".layer-table select").first().waitFor();
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(800);
    await page.getByRole("button", { name: /^edit weather$/i }).click(); await page.waitForTimeout(500);
    await edit(page);
    const rec = { afterEdit: await snapTag(page) };
    await page.getByRole("button", { name: /compare a second build-up/i }).click(); await page.waitForTimeout(700);
    rec.comparison = await page.evaluate(() => { const band = document.querySelector(".comparison-band") ?? document.querySelector("[aria-label*=Comparison i]"); return { tags: [...document.querySelectorAll(".example-tag")].map((e) => e.innerText.trim()), texts: band ? [...band.querySelectorAll("*")].filter((e) => /custom climate|example data/i.test(e.innerText) && e.children.length < 3).map((e) => e.innerText.replace(/\s+/g, " ").trim().slice(0, 120)).slice(0, 4) : null, totals: [...document.querySelectorAll(".verdict-subline")].map((e) => e.innerText.match(/year: ([0-9.]+) g/)?.[1]) }; });
    await page.screenshot({ path: `${OUT}/edit-weather-comparison-custom.png` });
    const n = await page.locator("#climate-select option").count();
    await page.locator("#climate-select").selectOption({ index: n - 1 });
    await page.waitForTimeout(700);
    rec.afterPresetSwitch = { ...(await snapTag(page)), selected: await page.locator("#climate-select").evaluate((s) => s.selectedOptions[0].textContent) };
    R.editWeatherComparison = rec;
    await ctx.close();
  }
} finally {
  fs.writeFileSync(`${OUT}/edit-weather-probes.json`, JSON.stringify(R, null, 2));
  console.log(JSON.stringify(R, null, 1));
  await browser.close();
}
