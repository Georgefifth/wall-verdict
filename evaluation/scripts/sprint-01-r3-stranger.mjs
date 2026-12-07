import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = {};
const browser = await chromium.launch();
try {
const PITCH = "Wall Verdict tells you which month a wall build-up will get wet inside, and whether it dries out, without any software to install.";

for (const [w, h, tagv] of [[1366, 625, "laptop"], [390, 760, "mobile"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: tagv === "mobile", hasTouch: tagv === "mobile" });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: URL });
  const page = await ctx.newPage();
  const T = []; const t0 = Date.now();
  const log = (step, extra = {}) => T.push({ t: Date.now() - t0, step, ...extra });
  await page.goto(URL, { waitUntil: "commit" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/stranger-${tagv}-01-1p5s.png` });
  log("page opened; first screenshot at 1.5 s", { bodyText: (await page.locator("body").innerText()).slice(0, 160).replace(/\s+/g, " ") });
  await page.waitForTimeout(3500);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}/stranger-${tagv}-02-5s.png` });
  const fold = await page.evaluate(() => { const p = document.querySelector(".pill-primary"); const r = p.getBoundingClientRect(); return { pillTop: Math.round(r.top), pillBottom: Math.round(r.bottom), innerHeight, fullyVisible: r.bottom <= innerHeight, visiblePx: Math.round(Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) }; });
  log("5 s: what is on screen", fold);
  // core task: one obvious action
  const tClick = Date.now();
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.locator(".verdict-sentence").waitFor({ timeout: 10000 });
  await page.waitForTimeout(600);
  log("clicked the dark pill; verdict appeared", { ms: Date.now() - tClick, verdict: await page.locator(".verdict-sentence").innerText(), subline: (await page.locator(".verdict-subline").innerText()).slice(0, 140), scrollY: await page.evaluate(() => Math.round(scrollY)) });
  await page.screenshot({ path: `${OUT}/stranger-${tagv}-03-after-click.png` });
  const inView = await page.evaluate(() => { const v = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }; return { verdict: v(".verdict-sentence"), subline: v(".verdict-subline"), limitation: v(".limitation") || v(".limitation-line") || null, monthStrip: v(".verdict-band .month-strip"), climateToggleOnScreen: !!document.querySelector(".climate-toggle") && document.querySelector(".climate-toggle").getBoundingClientRect().bottom <= innerHeight, eqToggleOnScreen: document.querySelector(".eq-toggle").getBoundingClientRect().top < innerHeight, eqToggleTop: Math.round(document.querySelector(".eq-toggle").getBoundingClientRect().top) }; });
  log("what the stranger sees in the result state", inView);
  // stranger looks for the two new controls
  const pos = await page.evaluate(() => { const o = {}; for (const [k, s] of [["climateToggle", ".climate-toggle"], ["eqToggle", ".eq-toggle"], ["copyReport", ".report-head .pill-primary"]]) { const e = document.querySelector(s); const r = e.getBoundingClientRect(); o[k] = { topInViewport: Math.round(r.top), pxToScroll: Math.round(r.top - innerHeight + r.height), visibleNow: r.top >= 0 && r.bottom <= innerHeight }; } return o; });
  log("where the new controls are relative to the result view", pos);
  // try the custom weather as a stranger: scroll up, open, type a colder January
  await page.locator(".climate-toggle").scrollIntoViewIfNeeded();
  await page.locator(".climate-toggle").click(); await page.waitForTimeout(300);
  const janLabel = await page.locator(".climate-month").first().innerText();
  log("opened 'Customise monthly weather'", { firstRowText: janLabel.replace(/\s+/g, " ") });
  await page.locator(".climate-month").first().locator("input").first().fill("-5");
  await page.locator(".climate-month").first().locator("input").first().press("Tab");
  await page.waitForTimeout(400);
  log("typed -5 into January", { tag: await page.locator(".climate-field .example-tag").innerText(), note: (await page.locator(".climate-editor-note").innerText()).slice(0, 200) });
  await page.screenshot({ path: `${OUT}/stranger-${tagv}-04-after-custom-weather.png` });
  // worked equations
  await page.locator(".eq-toggle").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  log("reached 'Show worked equations'", { label: await page.locator(".eq-toggle").innerText(), visibleText: (await page.locator(".verdict-actions").innerText()).replace(/\s+/g, " ") });
  await page.screenshot({ path: `${OUT}/stranger-${tagv}-05-at-worked-toggle.png` });
  await page.locator(".eq-toggle").click(); await page.waitForTimeout(300);
  log("opened the worked equations", { firstLines: (await page.locator("#worked-equations-panel").innerText()).split("\n").filter(Boolean).slice(0, 4) });
  await page.locator(".worked").screenshot({ path: `${OUT}/stranger-${tagv}-06-worked-open-2x.png` });
  // copy the report
  await page.getByRole("button", { name: /copy the report/i }).first().click(); await page.waitForTimeout(300);
  log("copied the report", { status: await page.locator(".report-status").innerText() });
  R[tagv] = { timeline: T, totalSeconds: Math.round((Date.now() - t0) / 1000) };
  await ctx.close();
}

// ---- extra edge probes on the new controls ----
const E = {};
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e))); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
  await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.locator(".eq-toggle").waitFor(); await page.waitForTimeout(400);
  // double click on the toggle
  await page.locator(".eq-toggle").dblclick(); await page.waitForTimeout(300);
  E.doubleClickToggle = { expanded: await page.locator(".eq-toggle").getAttribute("aria-expanded"), panelVisible: await page.locator("#worked-equations-panel").isVisible().catch(() => false) };
  await page.locator(".eq-toggle").click(); await page.waitForTimeout(200);
  // keyboard only: tab order from the climate select through the editor
  await page.locator(".climate-toggle").click(); await page.waitForTimeout(200);
  await page.locator("#climate-select").focus();
  const order = [];
  for (let i = 0; i < 7; i++) { await page.keyboard.press("Tab"); order.push(await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return `${e.tagName.toLowerCase()}:${(e.getAttribute("aria-label") || e.innerText || "").trim().slice(0, 40)}:${e.getAttribute("aria-expanded") || ""}:outline=${cs.outlineStyle}`; })); }
  E.tabOrderFromClimateSelect = order;
  // reload with a custom climate: is anything persisted? (contract: no localStorage)
  await page.locator(".climate-month").first().locator("input").first().fill("-5"); await page.locator(".climate-month").first().locator("input").first().press("Tab"); await page.waitForTimeout(200);
  const before = await page.locator(".climate-field .example-tag").innerText();
  const storage = await page.evaluate(() => ({ localStorage: Object.keys(localStorage).length, sessionStorage: Object.keys(sessionStorage).length }));
  await page.reload({ waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor(); await page.waitForTimeout(300);
  E.reload = { tagBefore: before, tagAfter: await page.locator(".climate-field .example-tag").innerText(), disclosureAfter: await page.locator(".climate-toggle").getAttribute("aria-expanded"), storage, verdictAfter: await page.locator(".verdict-band").innerText().then((t) => t.slice(0, 80)) };
  // 200 % zoom equivalent: 683 px wide viewport with the editor open
  await ctx.close();
  const z = await browser.newContext({ viewport: { width: 683, height: 313 }, deviceScaleFactor: 2 });
  const zp = await z.newPage(); await zp.goto(URL, { waitUntil: "load" }); await zp.locator(".layer-table select").first().waitFor();
  await zp.locator(".climate-toggle").click(); await zp.waitForTimeout(300);
  await zp.locator("#climate-editor").scrollIntoViewIfNeeded();
  E.zoom200 = await zp.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth, editorWidth: Math.round(document.querySelector("#climate-editor").getBoundingClientRect().width), inputMinHeight: Math.min(...[...document.querySelectorAll(".climate-month input")].map((i) => i.getBoundingClientRect().height)) }));
  await zp.locator("#climate-editor").screenshot({ path: `${OUT}/edge-zoom200-editor-2x.png` });
  await z.close();
  E.consoleErrors = errors;
}
// slow network: does the loading state show while the bundle is delayed?
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  let release; const gate = new Promise((r) => (release = r));
  await page.route("**/assets/*.js", async (route) => { await new Promise((r) => setTimeout(r, 5000)); await route.continue(); });
  const nav = page.goto(URL, { waitUntil: "commit" });
  await page.waitForTimeout(1500);
  const text = await page.locator("body").innerText().catch(() => "");
  await page.screenshot({ path: `${OUT}/edge-slow-network-1p5s.png` });
  await nav; await page.locator(".layer-table select").first().waitFor({ timeout: 30000 });
  E.slowNetwork = { textAt1500ms: text.replace(/\s+/g, " ").slice(0, 120), renderedAfter: true };
  await ctx.close();
}
R.edges = E;
fs.writeFileSync(`${OUT}/stranger-and-edges.json`, JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
