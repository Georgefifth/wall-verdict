import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = {};
const browser = await chromium.launch();
try {
const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const checkBtn = (page) => page.getByRole("button", { name: /check this wall/i }).first();
const solve = async (page) => {
  await page.locator(".layer-table select").first().waitFor();
  for (let i = 0; i < 3; i++) {
    await checkBtn(page).click();
    if (await page.locator(".eq-toggle").waitFor({ timeout: 2500 }).then(() => true).catch(() => false)) break;
    R.retriedSolveClick = (R.retriedSolveClick || 0) + 1;
  }
  await page.waitForTimeout(500);
};
const toggle = (page) => page.locator(".eq-toggle").first();
const panelText = (page) => page.locator("#worked-equations-panel").innerText();
const lines = (page) => page.evaluate(() => [...document.querySelectorAll("#worked-equations-panel li")].map((l) => l.innerText.replace(/\s+/g, " ").trim()));
const pageFacts = (page) => page.evaluate(() => ({
  u: [...document.querySelectorAll(".verdict-band .check-row")][3]?.innerText.replace(/\s+/g, " "),
  flags: [...document.querySelectorAll(".verdict-band .gauge-flag")].map((f) => f.innerText),
  subline: document.querySelector(".verdict-subline")?.innerText,
  verdict: document.querySelector(".verdict-sentence")?.innerText,
  worst: document.querySelector(".verdict-band .month-strip .month-cell.worst, .verdict-band .month-strip [aria-current], .verdict-band .month-strip .is-worst")?.getAttribute("aria-label") || [...document.querySelectorAll(".verdict-band .month-strip .month-cell")].map((c) => c.getAttribute("aria-label")).find((a) => /worst/.test(a)),
  layers: [...document.querySelectorAll(".layer-table .layer-row, .layer-table tbody tr")].map((r) => r.innerText.replace(/\s+/g, " ").slice(0, 200)),
  inputs: [...document.querySelectorAll(".layer-table input")].map((i) => i.value),
  selects: [...document.querySelectorAll(".layer-table select")].map((s) => s.selectedOptions[0].textContent),
}));
const verdictPanel = (page) => page.locator(".verdict-band").boundingBox();

const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.goto(URL, { waitUntil: "load" });
await solve(page);

// ---- check 8 ----
R.check8 = { toggleLabelBefore: await toggle(page).innerText(), expandedBefore: await toggle(page).getAttribute("aria-expanded"), panelBefore: await page.locator("#worked-equations-panel").count() };
await toggle(page).click(); await page.waitForTimeout(300);
R.check8.expandedAfter = await toggle(page).getAttribute("aria-expanded");
R.check8.labelAfter = await toggle(page).innerText();
R.check8.intro = await page.locator(".worked-intro").innerText();
R.check8.lines = await lines(page);
R.check8.facts = await pageFacts(page);
R.check8.symbols = await page.evaluate(() => [...document.querySelectorAll("#worked-equations-panel li")].map((l) => ({ text: l.innerText.replace(/\s+/g, " "), hasR: /\bR\b|resistance/i.test(l.innerText), hasRsi: /Rsi/.test(l.innerText), hasRse:/Rse/.test(l.innerText), hasU: /\bU\b/.test(l.innerText), hasFrsi: /fRsi/.test(l.innerText), hasTsi: /Tsi/.test(l.innerText), hasSd: /\bsd\b/.test(l.innerText), words: /(film|resistance|heat leaking|cold-surface|surface temperature|moisture blocked)/i.test(l.innerText) })));
await page.locator(".worked").screenshot({ path: `${OUT}/worked-08-panel-2x.png` });
R.check8.url = page.url();

// ---- check 9: edit updates panel ----
await page.locator(".layer-table input").nth(1).fill("80");
await solve(page);
R.check9 = {};
R.check9.afterThicknessEdit = { lines: await lines(page), facts: await pageFacts(page), expanded: await toggle(page).getAttribute("aria-expanded") };
await page.locator(".layer-table input").nth(1).fill("50");
await solve(page);
R.check9.afterRestore = { lines: await lines(page) };

// keyboard toggle + focus ring + collapse stability
const hBefore = await verdictPanel(page);
const sentenceBefore = (await pageFacts(page)).verdict;
await toggle(page).focus();
await page.keyboard.press("Tab"); // move away so we arrive by keyboard
await page.keyboard.press("Shift+Tab"); await page.waitForTimeout(150);
R.check9.arrivedByKeyboard = await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return { label: e.innerText.trim(), cls: e.className, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor, boxShadow: cs.boxShadow, focusVisible: e.matches(":focus-visible") }; });
await page.locator(".worked").scrollIntoViewIfNeeded();
await page.screenshot({ path: `${OUT}/worked-09-focus-ring.png` });
await page.keyboard.press("Enter"); await page.waitForTimeout(400);
R.check9.afterEnter = { expanded: await toggle(page).getAttribute("aria-expanded"), label: await toggle(page).innerText(), panelVisible: await page.locator("#worked-equations-panel").isVisible().catch(() => false), verdictH: await verdictPanel(page), sentenceSame: (await pageFacts(page)).verdict === sentenceBefore };
await page.screenshot({ path: `${OUT}/worked-09-collapsed.png` });
await page.keyboard.press("Space"); await page.waitForTimeout(400);
R.check9.afterSpace = { expanded: await toggle(page).getAttribute("aria-expanded"), label: await toggle(page).innerText(), panelVisible: await page.locator("#worked-equations-panel").isVisible().catch(() => false), verdictH: await verdictPanel(page) };
R.check9.heights = { beforeCollapse: hBefore.height, afterCollapse: R.check9.afterEnter.verdictH.height, afterReopen: R.check9.afterSpace.verdictH.height, delta: +(R.check9.afterEnter.verdictH.height - hBefore.height).toFixed(2) };

// disclosure toggle focus ring by keyboard
await page.getByRole("button", { name: /customise monthly weather/i }).first().focus();
await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Tab"); await page.waitForTimeout(150);
R.disclosureFocus = await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return { label: e.innerText.trim(), outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, boxShadow: cs.boxShadow, focusVisible: e.matches(":focus-visible") }; });
await ctx.close();

// ---- edge 6: worst month and coldest month change ----
{
  const c2 = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
  const p = await c2.newPage();
  await p.goto(URL, { waitUntil: "load" });
  await p.getByRole("button", { name: /customise monthly weather/i }).first().click();
  await solve(p);
  await toggle(p).click(); await p.waitForTimeout(300);
  const temp = (i) => p.getByRole("textbox", { name: `${names[i]} outdoor temperature in degrees Celsius`, exact: true });
  const rh = (i) => p.getByRole("textbox", { name: `${names[i]} outdoor relative humidity in percent`, exact: true });
  R.edge6 = { start: { facts: await pageFacts(p), note: (await lines(p)).filter((l) => /taken from/i.test(l)), sdHead: (await lines(p)).filter((l) => /worst month/i.test(l)), tsi: (await lines(p)).filter((l) => /coldest month/.test(l)) } };
  // make November the worst month: cold and damp November
  await temp(10).fill("-10"); await temp(10).press("Tab"); await rh(10).fill("100"); await rh(10).press("Tab"); await p.waitForTimeout(400);
  await solve(p);
  R.edge6.afterNovember = { facts: await pageFacts(p), note: (await lines(p)).filter((l) => /taken from/i.test(l)), sdHead: (await lines(p)).filter((l) => /worst month/i.test(l)), tsi: (await lines(p)).filter((l) => /coldest month/.test(l)) };
  await p.locator(".worked").screenshot({ path: `${OUT}/worked-e6-november-worst-2x.png` });
  // make March the coldest month
  await temp(2).fill("-25"); await temp(2).press("Tab"); await p.waitForTimeout(400);
  await solve(p);
  R.edge6.afterMarchCold = { facts: await pageFacts(p), note: (await lines(p)).filter((l) => /taken from/i.test(l)), sdHead: (await lines(p)).filter((l) => /worst month/i.test(l)), tsi: (await lines(p)).filter((l) => /coldest month/.test(l)) };
  await p.locator(".worked").screenshot({ path: `${OUT}/worked-e6-march-coldest-2x.png` });
  await c2.close();
}
fs.writeFileSync(`${OUT}/worked-checks.json`, JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
