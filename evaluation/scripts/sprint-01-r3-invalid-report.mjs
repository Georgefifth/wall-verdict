// Sprint-01 round 3: page + clipboard + #report-text while one or more month values are invalid.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = {};
const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const browser = await chromium.launch();
try {
  const temp = (page, i) => page.getByRole("textbox", { name: `${names[i]} outdoor temperature in degrees Celsius`, exact: true });
  const rh = (page, i) => page.getByRole("textbox", { name: `${names[i]} outdoor relative humidity in percent`, exact: true });
  const open = async (vp) => {
    const ctx = await browser.newContext({ viewport: vp, permissions: ["clipboard-read", "clipboard-write"], hasTouch: vp.width < 500 });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" });
    await page.locator(".layer-table select").first().waitFor();
    await page.getByRole("button", { name: /customise monthly weather/i }).first().click();
    return { ctx, page };
  };
  const check = async (page) => { await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(700); };
  const commit = async (page, loc, v, how = "tab") => { await loc.click(); await loc.press("Control+a"); await loc.pressSequentially(v); if (how === "tab") await loc.press("Tab"); else if (how === "enter") await loc.press("Enter"); await page.waitForTimeout(700); };
  const snap = (page) => page.evaluate(() => {
    const months = [...document.querySelectorAll(".climate-month")];
    const report = document.querySelector("#report-text");
    const tagOf = (sel) => [...document.querySelectorAll(sel)].map((e) => e.innerText.trim());
    return {
      tagForm: tagOf(".climate-field .example-tag")[0] ?? null,
      tagResult: tagOf(".verdict-weather .example-tag")[0] ?? null,
      tagComparison: tagOf(".comparison-band .example-tag, .comparison-weather .example-tag"),
      weatherLine: document.querySelector(".verdict-weather")?.innerText.replace(/\s+/g, " ").trim() ?? null,
      total: document.querySelector(".verdict-subline")?.innerText.match(/year: ([0-9.]+) g/)?.[1] ?? null,
      jan: months[0] ? months[0].querySelectorAll("input")[0].value + "/" + months[0].querySelectorAll("input")[1].value : null,
      janMonthCell: document.querySelector(".month-cell")?.getAttribute("aria-label")?.match(/[+−-][0-9.]+ grams/)?.[0] ?? null,
      invalidCount: document.querySelectorAll(".climate-month input[aria-invalid=true]").length,
      invalidMsg: [...document.querySelectorAll(".climate-month [id$='-error'], .climate-month .field-error, .climate-month [role=alert]")].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 3),
      status: document.querySelector(".report-status")?.innerText.trim() ?? null,
      reportHead: report ? report.innerText.split("\n").slice(0, 4).map((l) => l.slice(0, 110)) : null,
      reportCustom: report ? /Custom monthly climate/.test(report.innerText) : null,
      reportLondon: report ? /Outside: UK · London/.test(report.innerText) : null,
      reportTotalLines: report ? report.innerText.split("\n").filter((l) => /Condensation: |over the year|Water trapped/i.test(l)).map((l) => l.slice(0, 120)).slice(0, 3) : null,
      reportJan: report ? report.innerText.split("\n").filter((l) => /^January \|/.test(l)).map((l) => l.slice(0, 80)) : null,
      reportHas1347: report ? /1347\.8/.test(report.innerText) : null,
      reportHas2011: report ? /2011\.1/.test(report.innerText) : null,
    };
  });
  const clip = async (page) => page.evaluate(() => navigator.clipboard.readText());
  const clipSummary = (t) => ({
    custom: /Custom monthly climate/.test(t), londonOutside: /Outside: UK · London/.test(t), has1347: /1347\.8/.test(t), has2011: /2011\.1/.test(t),
    head: t.split("\n").slice(0, 4).map((l) => l.slice(0, 110)),
    totals: t.split("\n").filter((l) => /Condensation: |Water trapped|over the year/i.test(l)).map((l) => l.slice(0, 120)).slice(0, 3),
    jan: t.split("\n").filter((l) => /^January \|/.test(l)).map((l) => l.slice(0, 80)),
    chars: t.length,
  });
  const copy = async (page) => { await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(400); };

  const run = async (key, vp, steps) => {
    const { ctx, page } = await open(vp);
    const rec = { viewport: `${vp.width}x${vp.height}` };
    try { await steps(page, rec); } catch (e) { rec.error = String(e).slice(0, 300); await page.screenshot({ path: `${OUT}/${key}-ERROR.png` }).catch(() => {}); }
    R[key] = rec; await ctx.close(); fs.writeFileSync(`${OUT}/invalid-report.json`, JSON.stringify(R, null, 2));
  };

  // A. the round-2 reproduction: Jan -5 (valid), Jan RH abc, Tab, then Copy.
  await run("A-one-invalid-copy", { width: 1366, height: 625 }, async (page, rec) => {
    await check(page); rec.afterCheck = await snap(page);
    await commit(page, temp(page, 0), "-5"); rec.afterValidEdit = await snap(page);
    await commit(page, rh(page, 0), "abc"); rec.afterInvalid = await snap(page);
    await page.waitForTimeout(2000); rec.afterInvalid2s = await snap(page);
    await page.screenshot({ path: `${OUT}/invalid-A-before-copy.png` });
    await copy(page); rec.afterCopy = await snap(page);
    rec.clipboard = clipSummary(await clip(page));
    await page.screenshot({ path: `${OUT}/invalid-A-after-copy.png` });
    fs.writeFileSync(`${OUT}/report-A-one-invalid-clipboard.txt`, await clip(page));
  });

  // B. 100.5 % RH as the invalid value.
  await run("B-rh-100_5", { width: 1366, height: 625 }, async (page, rec) => {
    await check(page);
    await commit(page, temp(page, 0), "-5"); rec.afterValidEdit = await snap(page);
    await commit(page, rh(page, 0), "100.5"); rec.afterInvalid = await snap(page);
    await copy(page); rec.afterCopy = await snap(page); rec.clipboard = clipSummary(await clip(page));
  });

  // C. two invalid entries in a row, then a click on the headline, wait 2 s, then Copy.
  await run("C-two-invalid-headline-copy", { width: 1366, height: 625 }, async (page, rec) => {
    await check(page);
    await commit(page, temp(page, 0), "-5");
    await commit(page, rh(page, 0), "abc"); rec.afterFirstInvalid = await snap(page);
    await commit(page, temp(page, 1), "-31"); rec.afterSecondInvalid = await snap(page);
    await page.locator("h1").click(); await page.waitForTimeout(2000); rec.afterHeadline2s = await snap(page);
    await copy(page); rec.afterCopy = await snap(page); rec.clipboard = clipSummary(await clip(page));
    await page.screenshot({ path: `${OUT}/invalid-C-after-copy.png` });
    await page.waitForTimeout(2000); rec.afterCopy2s = await snap(page);
  });

  // D. invalid draft, then "Check this wall" (contract: focus the field, last valid solve stays).
  await run("D-invalid-then-check", { width: 1366, height: 625 }, async (page, rec) => {
    await check(page);
    await commit(page, temp(page, 0), "-5");
    await commit(page, rh(page, 0), "abc");
    await check(page); rec.afterCheck = { ...(await snap(page)), focus: await page.evaluate(() => document.activeElement.getAttribute("aria-label")) };
    await copy(page); rec.afterCopy = await snap(page); rec.clipboard = clipSummary(await clip(page));
  });

  // E. blur by clicking another month's field (no Tab), then a click on the month strip.
  await run("E-blur-click-and-month-cell", { width: 1366, height: 625 }, async (page, rec) => {
    await check(page);
    await commit(page, temp(page, 0), "-5");
    await rh(page, 0).click(); await rh(page, 0).press("Control+a"); await rh(page, 0).pressSequentially("abc");
    await temp(page, 2).click(); await page.waitForTimeout(700); rec.afterBlurClick = await snap(page);
    await page.locator(".month-cell").nth(3).click(); await page.waitForTimeout(700); rec.afterMonthCell = await snap(page);
    await page.keyboard.press("Escape").catch(() => {});
    await copy(page); rec.afterCopy = await snap(page); rec.clipboard = clipSummary(await clip(page));
  });

  // F. Enter commits the invalid value; double-click on Copy.
  await run("F-enter-commit-double-copy", { width: 1366, height: 625 }, async (page, rec) => {
    await check(page);
    await commit(page, temp(page, 0), "-5");
    await commit(page, rh(page, 0), "abc", "enter"); rec.afterEnterInvalid = await snap(page);
    await page.getByRole("button", { name: /copy the report/i }).dblclick(); await page.waitForTimeout(500);
    rec.afterDoubleClick = await snap(page); rec.clipboard = clipSummary(await clip(page));
  });

  // G. invalid draft with a comparison column on screen.
  await run("G-invalid-with-comparison", { width: 1366, height: 625 }, async (page, rec) => {
    await check(page);
    await page.getByRole("button", { name: /compare a second build-up/i }).click(); await page.waitForTimeout(600);
    await commit(page, temp(page, 0), "-5"); rec.afterValidEdit = await snap(page);
    await commit(page, rh(page, 0), "abc"); rec.afterInvalid = await snap(page);
    await page.waitForTimeout(2000); rec.afterInvalid2s = await snap(page);
    await copy(page); rec.afterCopy = await snap(page); rec.clipboard = clipSummary(await clip(page));
    await page.screenshot({ path: `${OUT}/invalid-G-comparison.png`, fullPage: false });
  });

  // H. correction after an invalid entry re-solves.
  await run("H-correct-after-invalid", { width: 1366, height: 625 }, async (page, rec) => {
    await check(page);
    await commit(page, temp(page, 0), "-5");
    await commit(page, rh(page, 0), "abc");
    await commit(page, rh(page, 0), "60"); rec.afterCorrect = await snap(page);
  });

  // I. no prior check: edit -5, make RH invalid, then Check (what does a first-time user see?).
  await run("I-first-check-while-invalid", { width: 1366, height: 625 }, async (page, rec) => {
    await commit(page, temp(page, 0), "-5"); rec.afterValidEditNoCheck = await snap(page);
    await commit(page, rh(page, 0), "abc"); rec.afterInvalidNoCheck = await snap(page);
    await check(page); rec.afterCheck = { ...(await snap(page)), focus: await page.evaluate(() => document.activeElement.getAttribute("aria-label")) };
    await page.screenshot({ path: `${OUT}/invalid-I-first-check.png` });
  });

  // J. phone: the round-2 reproduction at 390x760.
  await run("J-phone-one-invalid-copy", { width: 390, height: 760 }, async (page, rec) => {
    await check(page);
    await commit(page, temp(page, 0), "-5"); rec.afterValidEdit = await snap(page);
    await commit(page, rh(page, 0), "abc"); rec.afterInvalid = await snap(page);
    await page.screenshot({ path: `${OUT}/invalid-J-phone-before-copy.png` });
    await copy(page); rec.afterCopy = await snap(page); rec.clipboard = clipSummary(await clip(page));
    await page.screenshot({ path: `${OUT}/invalid-J-phone-after-copy.png` });
  });
} finally {
  fs.writeFileSync(`${OUT}/invalid-report.json`, JSON.stringify(R, null, 2));
  console.log(JSON.stringify(R, null, 1));
  await browser.close();
}
