import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = { invalid: {}, network: {} };
const browser = await chromium.launch();
try {
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const field = (page, i, kind) => page.getByRole("textbox", { name: `${monthNames[i]} outdoor ${kind === "t" ? "temperature in degrees Celsius" : "relative humidity in percent"}`, exact: true });
const state = (page, loc) => loc.evaluate((el) => ({ value: el.value, ariaInvalid: el.getAttribute("aria-invalid"), cls: el.className, focused: document.activeElement === el, msg: el.getAttribute("aria-describedby") ? document.getElementById(el.getAttribute("aria-describedby"))?.innerText : null }));
const tag = (page) => page.locator(".climate-field .example-tag").innerText();
const subline = (page) => page.locator(".verdict-subline").innerText();
const open = async (page) => { await page.goto(URL, { waitUntil: "load" }); await page.getByRole("button", { name: /customise monthly weather/i }).first().click(); await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(400); };

for (const [key, i, kind, value, mode, commit] of [
  ["jan-t--31-fill-blur", 0, "t", "-31", "fill", "blur"],
  ["mar-t-46-fill-enter", 2, "t", "46", "fill", "enter"],
  ["mar-t-46-typed-enter", 2, "t", "46", "typed", "enter"],
  ["apr-rh-9-typed-blur", 3, "r", "9", "typed", "blur"],
  ["may-rh-101-typed-blur", 4, "r", "101", "typed", "blur"],
  ["jun-t-abc-typed-blur", 5, "t", "abc", "typed", "blur"],
  ["jul-t-abc-fill-blur", 6, "t", "abc", "fill", "blur"],
  ["aug-rh-9-fill-blur", 7, "r", "9", "fill", "blur"],
  ["sep-t-blank-typed-blur", 8, "t", "", "typed-clear", "blur"],
]) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await open(page);
  const loc = field(page, i, kind);
  const before = { subline: await subline(page), tag: await tag(page), others: await page.evaluate(() => [...document.querySelectorAll(".climate-month")].map((m) => [...m.querySelectorAll("input")].map((x) => x.value))) };
  if (mode === "fill") await loc.fill(value);
  else if (mode === "typed") { await loc.click(); await loc.press("Control+a"); await loc.press("Backspace"); await loc.pressSequentially(value); }
  else { await loc.click(); await loc.press("Control+a"); await loc.press("Backspace"); }
  const afterType = await state(page, loc);
  const t0 = Date.now();
  if (commit === "blur") await loc.press("Tab"); else await loc.press("Enter");
  await page.waitForTimeout(60);
  const at60 = await state(page, loc);
  await page.waitForTimeout(400);
  const at450 = await state(page, loc);
  const others = await page.evaluate(() => [...document.querySelectorAll(".climate-month")].map((m) => [...m.querySelectorAll("input")].map((x) => x.value)));
  const errorsOnPage = await page.evaluate(() => [...document.querySelectorAll(".climate-field-error")].map((e) => e.innerText));
  R.invalid[key] = { afterType, at60, at450, errorsOnPage, tag: await tag(page), sublineUnchanged: (await subline(page)) === before.subline, otherMonthsSurvive: JSON.stringify(others.filter((_, k) => k !== i)) === JSON.stringify(before.others.filter((_, k) => k !== i)), ms: Date.now() - t0 };
  if (["mar-t-46-typed-enter", "apr-rh-9-typed-blur", "jun-t-abc-typed-blur"].includes(key)) await page.locator(".climate-month").nth(i).screenshot({ path: `${OUT}/climate-e1-${key}-2x.png` });
  await ctx.close();
}

// second invalid while the first is still invalid; then a VALID edit in another month; then correcting
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await open(page);
  const jan = field(page, 0, "t"); const feb = field(page, 1, "t"); const mar = field(page, 2, "r");
  const S = { subline: await subline(page) };
  await jan.click(); await jan.press("Control+a"); await jan.pressSequentially("-31"); await jan.press("Tab"); await page.waitForTimeout(200);
  S.afterJanInvalid = await state(page, jan);
  await feb.click(); await feb.press("Control+a"); await feb.pressSequentially("46"); await feb.press("Tab"); await page.waitForTimeout(200);
  S.afterFebInvalid = await state(page, feb);
  S.janStillInvalid = await state(page, jan);
  await mar.click(); await mar.press("Control+a"); await mar.pressSequentially("60"); await mar.press("Tab"); await page.waitForTimeout(300);
  S.validEditWhileInvalid = { mar: await state(page, mar), tag: await tag(page), sublineUnchanged: (await subline(page)) === S.subline };
  // correct January
  await jan.click(); await jan.press("Control+a"); await jan.pressSequentially("-5"); await jan.press("Tab"); await page.waitForTimeout(400);
  S.afterCorrectingJan = { jan: await state(page, jan), feb: await state(page, feb), errors: await page.evaluate(() => [...document.querySelectorAll(".climate-field-error")].map((e) => e.innerText)), tag: await tag(page), subline: await subline(page), resolved: (await subline(page)) !== S.subline };
  await page.locator(".climate-months").screenshot({ path: `${OUT}/climate-e1-second-invalid-then-correct-2x.png` });
  // Check button while Feb still invalid
  await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(300);
  S.checkWhileInvalid = { active: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")), subline: await subline(page) };
  await page.screenshot({ path: `${OUT}/climate-e1-check-while-invalid.png` });
  // correct Feb, then Check
  await feb.click(); await feb.press("Control+a"); await feb.pressSequentially("4.7"); await feb.press("Tab"); await page.waitForTimeout(300);
  S.afterCorrectingFeb = { feb: await state(page, feb), tag: await tag(page), subline: await subline(page) };
  R.invalid.sequence = S;
  await ctx.close();
}

// network during the edit, with timestamps
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  const reqs = [];
  page.on("request", (r) => reqs.push({ t: Date.now(), url: r.url(), type: r.resourceType() }));
  page.on("framenavigated", (f) => reqs.push({ t: Date.now(), url: "NAVIGATED " + f.url() }));
  page.on("requestfinished", (r) => { const q = reqs.find((x) => x.url === r.url() && !x.done); if (q) q.done = Date.now(); });
  const wall0 = Date.now();
  await page.goto(URL, { waitUntil: "load" });
  await page.getByRole("button", { name: /customise monthly weather/i }).first().click();
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.waitForTimeout(1500);
  const n0 = reqs.length;
  const sw = await page.evaluate(() => ({ serviceWorker: !!navigator.serviceWorker?.controller, controllers: navigator.serviceWorker ? 1 : 0 }));
  const tEdit = Date.now();
  await field(page, 0, "t").click(); await field(page, 0, "t").press("Control+a"); await field(page, 0, "t").pressSequentially("-5"); await field(page, 0, "t").press("Tab");
  await page.waitForTimeout(1500);
  const sinceEdit = await page.evaluate(() => performance.now()) - (Date.now() - tEdit);
  R.network = { allRequests: reqs.map((q) => ({ ...q, sinceLoad: q.t - wall0, sinceEdit: q.t - tEdit, dur: q.done ? q.done - q.t : null })), requestsAfterSettled: reqs.slice(n0).length, serviceWorker: sw, resourceEntriesAfterEdit: await page.evaluate((t) => performance.getEntriesByType("resource").filter((e) => e.responseEnd > t).map((e) => e.name), sinceEdit), tag: await tag(page) };
  await ctx.close();
}
fs.writeFileSync(`${OUT}/climate-e1-invalid.json`, JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
