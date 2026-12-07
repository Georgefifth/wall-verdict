// Final round 1: stranger test at 1366x625 and 390x760, with the round-3 P3 fix check.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = "https://stem-for-tomorrow.vercel.app";
const OUT = "evidence/eval/final-r1";
const browser = await chromium.launch();
const R = {};
try {
  for (const [W, H, tag] of [[1366, 625, "laptop"], [390, 760, "mobile"]]) {
    const log = [];
    let T0 = Date.now();
    const t = () => ((Date.now() - T0) / 1000).toFixed(1) + "s";
    const note = (s) => { log.push(`${t()} ${s}`); };
    const rec = { viewport: `${W}x${H}`, log };
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "https://stem-for-tomorrow.vercel.app" }).catch(() => {});
    const page = await ctx.newPage();
    const errors = [], requests = [];
    let mark = 0;
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("request", (r) => requests.push({ at: Date.now(), url: r.url(), type: r.resourceType() }));
    page.on("requestfailed", (r) => errors.push("requestfailed " + r.url()));

    const focusLabel = () => page.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 70); });
    const state = () => page.evaluate(() => ({
      sentence: document.querySelector(".verdict-sentence")?.innerText ?? null,
      subline: document.querySelector(".verdict-subline")?.innerText ?? null,
      weather: document.querySelector(".verdict-weather")?.innerText.replace(/\s+/g, " ").trim() ?? null,
      formTag: document.querySelector(".climate-field .example-tag")?.innerText ?? null,
      total: document.querySelector(".verdict-subline")?.innerText.match(/year: ([0-9.]+) g/)?.[1] ?? null,
      jan: document.querySelector(".month-cell")?.getAttribute("aria-label") ?? null,
      months: [...document.querySelectorAll(".month-cell")].map((m) => (m.innerText || "").replace(/\s+/g, " ").trim()),
      expanded: document.querySelector(".climate-toggle")?.getAttribute("aria-expanded") ?? null,
      editWeatherAria: (() => { const b = [...document.querySelectorAll("button")].find((x) => /^edit weather$/i.test(x.innerText.trim())); return b ? { expanded: b.getAttribute("aria-expanded"), controls: b.getAttribute("aria-controls") } : null; })(),
      reset: [...document.querySelectorAll("button")].filter((b) => /^back to /i.test(b.innerText.trim())).map((b) => b.innerText.trim()),
      checks: [...document.querySelectorAll(".check, .check-row, [class*=check]")].filter((c) => c instanceof HTMLElement).map((c) => c.innerText.replace(/\s+/g, " ").trim().slice(0, 160)).slice(0, 12),
    }));
    const visible = async (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), inView: r.top >= 0 && r.bottom <= innerHeight && r.width > 0 }; }, sel);

    await page.goto(URL, { waitUntil: "load" });
    note(`load; title=${JSON.stringify(await page.title())}`);
    await page.locator(".layer-table select").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/stranger-${tag}-01-1p5s.png` });
    rec.landing = await page.evaluate(() => ({
      h1: document.querySelector("h1")?.innerText,
      purpose: document.querySelector("h1")?.nextElementSibling?.innerText,
      firstText: document.body.innerText.slice(0, 700),
      primary: (() => { const b = [...document.querySelectorAll("button")].find((x) => /check this wall/i.test(x.innerText)); const r = b.getBoundingClientRect(); return { text: b.innerText.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), fullyInView: r.top >= 0 && r.bottom <= innerHeight, bg: getComputedStyle(b).backgroundColor }; })(),
      drawing: (() => { const s = document.querySelector("svg"); const r = s.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; })(),
      darkButtons: [...document.querySelectorAll("button")].filter((b) => getComputedStyle(b).backgroundColor === "rgb(27, 26, 23)" && b.getBoundingClientRect().width > 0).length,
      scrollWidth: document.documentElement.scrollWidth, innerWidth,
    }));
    note(`h1="${rec.landing.h1}" primary bottom=${rec.landing.primary.bottom} inView=${rec.landing.primary.fullyInView}`);
    mark = requests.length;
    const tc = Date.now();
    await page.getByRole("button", { name: /check this wall/i }).first().click();
    await page.waitForFunction(() => { const s = document.querySelector(".verdict-sentence"); return s && s.innerText.trim().length > 10 && !/Your answer will appear here/.test(document.body.innerText); }, null, { timeout: 5000 });
    rec.verdictMs = Date.now() - tc;
    note(`verdict visible ${rec.verdictMs} ms after click`);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/stranger-${tag}-02-after-click.png` });
    rec.afterCheck = await state();
    rec.afterCheck.requestsDuringSolve = requests.slice(mark).map((r) => r.url);
    rec.verdictView = { sentence: await visible(".verdict-sentence"), subline: await visible(".verdict-subline"), limitation: await visible(".verdict-limitation, .limitation, [class*=limit]"), monthStrip: await visible(".month-cell"), editWeather: await visible(".verdict-weather button"), eqToggle: await visible(".eq-toggle") };
    note(`sentence="${rec.afterCheck.sentence}"`);
    rec.limitationText = await page.evaluate(() => { const e = document.querySelector("[class*=limit]"); return e ? { cls: e.className, text: e.innerText, top: Math.round(e.getBoundingClientRect().top), bottom: Math.round(e.getBoundingClientRect().bottom) } : null; });

    // Edit weather: aria-expanded and focus
    mark = requests.length;
    const ew = page.getByRole("button", { name: /^edit weather$/i });
    rec.editWeather = { ariaBefore: await ew.getAttribute("aria-expanded") };
    await ew.click();
    await page.waitForTimeout(700);
    rec.editWeather.ariaAfter = await ew.getAttribute("aria-expanded");
    rec.editWeather.focusAfter = await focusLabel();
    rec.editWeather.focusTag = await page.evaluate(() => document.activeElement.tagName);
    rec.editWeather.janFieldInView = await visible('input[aria-label="January outdoor temperature in degrees Celsius"]');
    rec.editWeather.janValue = await page.locator('input[aria-label="January outdoor temperature in degrees Celsius"]').inputValue();
    await page.screenshot({ path: `${OUT}/stranger-${tag}-03-edit-weather.png` });
    await page.keyboard.press("Tab");
    rec.editWeather.nextTab = await focusLabel();
    note(`Edit weather: aria ${rec.editWeather.ariaBefore}->${rec.editWeather.ariaAfter}, focus=${rec.editWeather.focusAfter}, inView=${JSON.stringify(rec.editWeather.janFieldInView)}`);

    // keyboard path: Enter on Edit weather
    await page.keyboard.press("Escape").catch(() => {});
    const ctx2 = await browser.newContext({ viewport: { width: W, height: H } });
    const p2 = await ctx2.newPage();
    await p2.goto(URL, { waitUntil: "load" });
    await p2.locator(".layer-table select").first().waitFor();
    await p2.getByRole("button", { name: /check this wall/i }).first().click();
    await p2.waitForTimeout(700);
    const b2 = p2.getByRole("button", { name: /^edit weather$/i });
    await b2.focus();
    const kb = { ariaBefore: await p2.locator(".climate-toggle").getAttribute("aria-expanded") };
    await p2.keyboard.press("Enter");
    await p2.waitForTimeout(800);
    kb.ariaAfter = await p2.locator(".climate-toggle").getAttribute("aria-expanded");
    kb.focusAfterEnter = await p2.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 70); });
    kb.janInView = await p2.evaluate(() => { const r = document.querySelector('.climate-month input').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), inView: r.top >= 0 && r.bottom <= innerHeight }; });
    await p2.screenshot({ path: `${OUT}/stranger-${tag}-keyboard-edit-weather-after-enter.png` });
    await ctx2.close();
    rec.editWeather.keyboard = kb;
    note(`keyboard: aria ${kb.ariaBefore}->${kb.ariaAfter}, focus=${kb.focusAfterEnter}, janInView=${kb.janInView?.inView}`);

    // Edit January temperature to -5
    const janT = page.locator('input[aria-label="January outdoor temperature in degrees Celsius"]');
    await janT.click(); await janT.press("Control+a"); await janT.pressSequentially("-5"); await janT.press("Tab");
    const te = Date.now();
    await page.waitForFunction(() => /custom climate/i.test(document.querySelector(".verdict-weather")?.innerText || ""), null, { timeout: 3000 }).catch(() => {});
    rec.edit = { msToCustomTag: Date.now() - te, state: await state(), requests: requests.slice(mark).map((r) => r.url) };
    await page.screenshot({ path: `${OUT}/stranger-${tag}-04-after-edit.png` });
    note(`edit Jan -5: tag after ${rec.edit.msToCustomTag} ms, total=${rec.edit.state.total}`);

    // Invalid input
    const janRH = page.locator('input[aria-label="January outdoor relative humidity in percent"]');
    await janRH.click(); await janRH.press("Control+a"); await janRH.pressSequentially("abc"); await janRH.press("Tab");
    await page.waitForTimeout(800);
    rec.invalid = await page.evaluate(() => { const f = document.querySelector('input[aria-label="January outdoor relative humidity in percent"]'); const msg = f.closest("label, .climate-input, div")?.innerText.replace(/\s+/g, " ").trim(); return { value: f.getAttribute("aria-invalid"), typed: f.value, message: msg, active: (document.activeElement.getAttribute("aria-label") || document.activeElement.tagName) }; });
    rec.invalid.state = await state();
    await page.getByRole("button", { name: /check this wall/i }).first().click();
    await page.waitForTimeout(800);
    rec.invalid.afterCheckClick = { focus: await focusLabel(), state: await state() };
    await page.screenshot({ path: `${OUT}/stranger-${tag}-05-invalid.png` });
    note(`invalid abc: ${JSON.stringify({ value: rec.invalid.value, typed: rec.invalid.typed, message: rec.invalid.message, total: rec.invalid.state.total, tag: rec.invalid.state.weather })}`);

    // Correct then reset
    await janRH.click(); await janRH.press("Control+a"); await janRH.pressSequentially("60"); await janRH.press("Tab");
    await page.waitForTimeout(700);
    rec.corrected = await state();
    await page.getByRole("button", { name: /^back to /i }).click();
    await page.waitForTimeout(800);
    rec.afterReset = await state();
    rec.afterReset.fields = await page.evaluate(() => [...document.querySelectorAll(".climate-month input")].map((i) => i.value));
    const same = JSON.stringify(rec.afterReset.months) === JSON.stringify(rec.afterCheck.months) && rec.afterReset.sentence === rec.afterCheck.sentence && rec.afterReset.total === rec.afterCheck.total;
    rec.afterReset.identicalToFirstSolve = same;
    await page.screenshot({ path: `${OUT}/stranger-${tag}-06-after-reset.png` });
    note(`reset identical=${same} tag=${rec.afterReset.weather}`);

    // Worked equations
    await page.getByRole("button", { name: /worked equations/i }).first().click();
    await page.waitForTimeout(500);
    rec.worked = await page.evaluate(() => { const e = document.querySelector(".eq-toggle"); let panel = e?.parentElement; const txt = (panel?.innerText || "").replace(/\s+/g, " ").trim(); return { toggleText: e?.innerText, panelText: txt.slice(0, 1800), expanded: e?.getAttribute("aria-expanded") }; });
    await page.screenshot({ path: `${OUT}/stranger-${tag}-07-worked.png`, fullPage: false });
    note(`worked panel: ${rec.worked.panelText.slice(0, 300)}`);

    // Comparison build-up
    mark = requests.length;
    await page.getByRole("button", { name: /compare a second build-up/i }).click();
    await page.waitForTimeout(900);
    rec.compare2 = await page.evaluate(() => ({ columns: document.querySelectorAll(".comparison-col, [class*=column], [class*=compare-col]").length, text: (document.querySelector(".comparison, [class*=comparison]")?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 900), buttons: [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter((x) => /baseline|third|compare|second|remove|clear/i.test(x)), scrollWidth: document.documentElement.scrollWidth, innerWidth }));
    await page.screenshot({ path: `${OUT}/stranger-${tag}-08-compare2.png`, fullPage: false });
    const baselineBtn = page.getByRole("button", { name: /un-insulated baseline/i });
    if (await baselineBtn.count()) { await baselineBtn.first().click(); await page.waitForTimeout(900); }
    rec.compare3 = await page.evaluate(() => ({ text: (document.querySelector(".comparison, [class*=comparison]")?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 1400), buttons: [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter((x) => /baseline|third|compare|second|remove|clear|all three|show/i.test(x)), scrollWidth: document.documentElement.scrollWidth, innerWidth, overflow: document.documentElement.scrollWidth > innerWidth }));
    rec.compareRequests = requests.slice(mark).map((r) => r.url);
    await page.screenshot({ path: `${OUT}/stranger-${tag}-09-compare3.png`, fullPage: false });
    note(`compare: ${rec.compare2.buttons} -> ${rec.compare3.buttons}`);

    // Copy report
    const copyBtn = page.getByRole("button", { name: /copy the report/i });
    await copyBtn.scrollIntoViewIfNeeded();
    await copyBtn.click();
    await page.waitForTimeout(600);
    rec.copy = { status: await page.evaluate(() => (document.querySelector("[class*=copy-status], [class*=report-status], #copy-status")?.innerText || "").trim()) };
    rec.copy.clipboard = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => "ERR " + e);
    rec.copy.reportText = await page.evaluate(() => document.querySelector("#report-text")?.innerText ?? null);
    rec.copy.same = rec.copy.clipboard === rec.copy.reportText;
    await page.screenshot({ path: `${OUT}/stranger-${tag}-10-copied.png` });
    note(`copy: status="${rec.copy.status}" len=${rec.copy.clipboard.length} sameAsPage=${rec.copy.same}`);

    rec.storage = await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length, localKeys: Object.keys(localStorage), sessionKeys: Object.keys(sessionStorage), cookie: document.cookie }));
    rec.requestsAll = requests.map((r) => r.url);
    rec.requestsOffOrigin = requests.map((r) => r.url).filter((u) => !u.startsWith("https://stem-for-tomorrow.vercel.app"));
    rec.errors = errors;
    note(`storage local=${rec.storage.local} session=${rec.storage.session}; off-origin requests=${rec.requestsOffOrigin.length}; errors=${errors.length}`);
    R[tag] = rec;
    await ctx.close();
  }
  fs.writeFileSync(`${OUT}/stranger.json`, JSON.stringify(R, null, 2));
  console.log("done");
} finally {
  await browser.close();
}
