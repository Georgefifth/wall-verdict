import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = {};
const browser = await chromium.launch();
try {
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: URL });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
let requests = [];
page.on("request", (r) => requests.push(r.url()));

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const tempInput = (i) => page.getByRole("textbox", { name: `${monthNames[i]} outdoor temperature in degrees Celsius`, exact: true });
const rhInput = (i) => page.getByRole("textbox", { name: `${monthNames[i]} outdoor relative humidity in percent`, exact: true });
const toggle = () => page.getByRole("button", { name: /customise monthly weather/i }).first();
const checkBtn = () => page.getByRole("button", { name: /check this wall/i }).first();
const tag = () => page.locator(".climate-field .example-tag").innerText();
const editorValues = () => page.evaluate(() => [...document.querySelectorAll(".climate-month")].map((m) => [...m.querySelectorAll("input")].map((i) => i.value)));
const editedTags = () => page.evaluate(() => [...document.querySelectorAll(".climate-month")].map((m) => !!m.querySelector(".climate-edited-tag")));
const resultState = () => page.evaluate(() => ({
  verdict: document.querySelector(".verdict-sentence")?.innerText,
  subline: document.querySelector(".verdict-subline")?.innerText,
  months: [...document.querySelectorAll(".verdict-band .month-strip .month-cell")].map((c) => c.getAttribute("aria-label")),
  checks: [...document.querySelectorAll(".verdict-band .check-row")].map((r) => ({ head: r.querySelector(".check-head")?.innerText.replace(/\s+/g, " "), flags: [...r.querySelectorAll(".gauge-flag")].map((f) => f.innerText), status: r.querySelector(".passfail")?.innerText })),
}));
const fieldState = async (loc) => loc.evaluate((el) => ({ value: el.value, ariaInvalid: el.getAttribute("aria-invalid"), cls: el.className, focused: document.activeElement === el, describedBy: el.getAttribute("aria-describedby"), msg: el.getAttribute("aria-describedby") ? document.getElementById(el.getAttribute("aria-describedby"))?.innerText : null, type: el.type, inputMode: el.getAttribute("inputmode"), fontSize: getComputedStyle(el).fontSize, height: el.getBoundingClientRect().height }));
const allTags = () => page.evaluate(() => [...document.querySelectorAll(".example-tag")].map((t) => ({ text: t.innerText, where: t.closest(".climate-field, .comparison, .method-columns, .sources")?.className.split(" ")[0] || t.parentElement.className })));

await page.goto(URL, { waitUntil: "load" });

// ---------- check 4: disclosure ----------
R.check4 = {};
R.check4.beforeExpanded = await toggle().getAttribute("aria-expanded");
await toggle().click();
await page.waitForTimeout(200);
R.check4.afterExpanded = await toggle().getAttribute("aria-expanded");
R.check4.editor = await page.evaluate(() => { const e = document.querySelector("#climate-editor"); const t = document.querySelector(".climate-toggle"); const f = document.querySelector("#wall-form"); const r = e.getBoundingClientRect(); return { present: !!e, visible: r.height > 0, rows: document.querySelectorAll(".climate-month").length, inputs: document.querySelectorAll(".climate-month input").length, nameInputs: [...document.querySelectorAll(".climate-month-name")].map((n) => n.innerText.trim()), dialogOpen: document.querySelectorAll("dialog[open]").length, belowToggle: r.top >= t.getBoundingClientRect().bottom - 1, insideForm: f.contains(e), url: location.href }; });
R.check4.presetValues = await editorValues();
// keyboard: Enter and Space
await toggle().focus();
R.check4.focusRing = await toggle().evaluate((b) => { const cs = getComputedStyle(b); return { outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, boxShadow: cs.boxShadow }; });
await page.keyboard.press("Enter"); await page.waitForTimeout(150);
R.check4.afterEnter = { expanded: await toggle().getAttribute("aria-expanded"), editorVisible: await page.locator("#climate-editor").isVisible().catch(() => false) };
await page.keyboard.press("Space"); await page.waitForTimeout(150);
R.check4.afterSpace = { expanded: await toggle().getAttribute("aria-expanded"), editorVisible: await page.locator("#climate-editor").isVisible().catch(() => false) };
await page.locator(".climate-editor").scrollIntoViewIfNeeded();
await page.locator("#climate-editor").screenshot({ path: `${OUT}/climate-04-editor-expanded-2x.png` });

// ---------- check 5: edit January to -5, offline re-solve ----------
await checkBtn().click(); await page.waitForTimeout(500);
const before = await resultState();
R.check5 = { tagBefore: await tag(), janBefore: before.months[0], sublineBefore: before.subline };
requests = [];
const t0 = Date.now();
await tempInput(0).fill("-5");
await tempInput(0).press("Tab");
await page.locator(".climate-field .example-tag").filter({ hasText: /custom climate/i }).waitFor({ timeout: 2000 });
const tagMs = Date.now() - t0;
await page.waitForFunction((prev) => document.querySelectorAll(".verdict-band .month-strip .month-cell")[0]?.getAttribute("aria-label") !== prev, before.months[0], { timeout: 2000 }).catch(() => {});
const updateMs = Date.now() - t0;
await page.waitForTimeout(300);
const after = await resultState();
R.check5.edit = { tagAfter: await tag(), tagMs, updateMs, janAfter: after.months[0], janChanged: after.months[0] !== before.months[0], sublineAfter: after.subline, sublineChanged: after.subline !== before.subline, requestsDuringEdit: requests, editedTags: await editedTags(), janField: await tempInput(0).inputValue() };
await page.screenshot({ path: `${OUT}/climate-05-after-jan-edit.png` });
await page.locator(".conditions-row").screenshot({ path: `${OUT}/climate-05-tag-custom-2x.png` });
R.check5.requestsDuringEditAll = [...requests];

// ---------- check 7: copied report ----------
await page.getByRole("button", { name: /copy the report/i }).first().click();
await page.waitForTimeout(400);
const clip = await page.evaluate(() => navigator.clipboard.readText());
fs.writeFileSync(`${OUT}/climate-07-clipboard-report.txt`, clip);
const pre = await page.locator("#report-text").innerText();
const pairs = monthNames.map((m) => ({ m, found: new RegExp(`${m}[^\\n]*[-−]?\\d+(\\.\\d+)?\\s*°C[^\\n]*\\d+\\s*%`).test(clip) }));
R.check7 = { chars: clip.length, status: await page.locator(".report-status").innerText(), sameAsPre: clip.trim() === pre.trim(), hasCustomMonthlyClimate: /Custom monthly climate/i.test(clip), hasUserEntered: /user-entered|entered by you|your own/i.test(clip), monthsListed: pairs, editedMarked: clip.split("\n").filter((l) => /edited|changed/i.test(l)), sourceLine: clip.split("\n").filter((l) => /BRE IP 2\/05|Example data|starting point|based on/i.test(l)), lines: clip.split("\n") };

// ---------- check 6: reset ----------
await page.locator(".climate-reset").scrollIntoViewIfNeeded();
await page.locator(".climate-reset").screenshot({ path: `${OUT}/climate-06-reset-button-2x.png` });
await page.locator(".climate-reset").click();
await page.waitForTimeout(400);
const resetState = await resultState();
R.check6 = { tagAfterReset: await tag(), valuesAfterReset: await editorValues(), editedAfterReset: await editedTags(), verdictSame: resetState.verdict === before.verdict, sublineSame: resetState.subline === before.subline, monthsSame: JSON.stringify(resetState.months) === JSON.stringify(before.months), checksSame: JSON.stringify(resetState.checks) === JSON.stringify(before.checks), checksBefore: before.checks, checksAfterReset: resetState.checks, resetVisible: await page.locator(".climate-reset").isVisible().catch(() => false) };

// ---------- edge 1: invalid values ----------
R.edge1 = {};
const lastValid = await resultState();
const tryInvalid = async (key, loc, value, commit) => {
  await loc.scrollIntoViewIfNeeded();
  await loc.fill(value);
  if (commit === "blur") await loc.press("Tab");
  else await loc.press("Enter");
  await page.waitForTimeout(250);
  const st = await fieldState(loc);
  const s = await resultState();
  const monthIdx = (await loc.getAttribute("aria-label")).startsWith(monthNames[0]) || /January/.test(await loc.getAttribute("aria-label")) ? 0 : (await loc.getAttribute("aria-label")).startsWith(monthNames[1]) || /February/.test(await loc.getAttribute("aria-label")) ? 1 : -1;
  const other = await editorValues();
  R.edge1[key] = { value, commit, field: st, solveUnchanged: s.subline === lastValid.subline, tag: await tag(), otherMonthsIntact: JSON.stringify(other.filter((_, i) => i !== monthIdx)) === JSON.stringify(R.check4.presetValues.filter((_, i) => i !== monthIdx)) };
};
await tryInvalid("tempMinus31-blur", tempInput(0), "-31", "blur");
await page.locator(".climate-month").first().screenshot({ path: `${OUT}/climate-e1-temp-minus31-2x.png` });
await tryInvalid("temp46-enter", tempInput(2), "46", "enter");
await tryInvalid("rh9-blur", rhInput(3), "9", "blur");
await tryInvalid("rh101-blur", rhInput(4), "101", "blur");
await page.locator(".climate-month").nth(4).screenshot({ path: `${OUT}/climate-e1-rh101-2x.png` });
// "abc" then press the Check button
await tryInvalid("tempAbc-blur", tempInput(5), "abc", "blur");
R.edge1.tagAfterInvalid = await tag();
// Check button with an invalid value still in a field
await tempInput(6).fill("-40");
await checkBtn().click(); await page.waitForTimeout(300);
R.edge1.checkWithInvalid = { active: await page.evaluate(() => ({ aria: document.activeElement?.getAttribute("aria-label"), cls: document.activeElement?.className })), subline: (await resultState()).subline, unchanged: (await resultState()).subline === lastValid.subline };
await page.screenshot({ path: `${OUT}/climate-e1-check-with-invalid.png` });
// boundary values accepted
const boundaries = {};
for (const [k, loc, v] of [["temp-30", tempInput(6), "-30"], ["temp45", tempInput(6), "45"], ["rh10", rhInput(6), "10"], ["rh100", rhInput(6), "100"]]) { await loc.fill(v); await loc.press("Tab"); await page.waitForTimeout(150); boundaries[k] = await fieldState(loc); }
R.edge1.boundaries = boundaries;
// correct everything back to preset values by resetting
await page.locator(".climate-reset").click(); await page.waitForTimeout(300);
R.edge1.afterReset = { tag: await tag(), invalidFields: await page.locator(".climate-month input[aria-invalid=true]").count() };

// ---------- edge 2: comparison columns ----------
await tempInput(0).fill("-5"); await tempInput(0).press("Tab"); await page.waitForTimeout(300);
await page.getByRole("button", { name: /compare a second build-up/i }).first().click(); await page.waitForTimeout(400);
await page.getByRole("button", { name: /add the un-insulated baseline/i }).first().click(); await page.waitForTimeout(500);
R.edge2 = await page.evaluate(() => ({
  weatherLine: document.querySelector(".comparison-weather")?.innerText.replace(/\s+/g, " "),
  weatherTag: document.querySelector(".comparison-weather .example-tag")?.innerText,
  exampleDataTagsInComparison: [...document.querySelectorAll(".comparison .example-tag")].filter((t) => /example data/i.test(t.innerText)).length,
  sourceLinesInComparison: [...document.querySelectorAll(".comparison *")].filter((e) => e.children.length === 0 && /BRE IP|Example data|published/i.test(e.innerText || "")).map((e) => e.innerText),
  columns: [...document.querySelectorAll(".comparison-column")].map((c) => ({ name: c.getAttribute("aria-label") || c.querySelector("h3")?.innerText, figures: [...c.querySelectorAll(".comparison-figures div")].map((d) => d.innerText.replace(/\s+/g, " ")), months: [...c.querySelectorAll(".month-cell")].map((m) => m.getAttribute("aria-label").replace(/\. Open.*$/, "")) })),
  tagsOnPage: [...document.querySelectorAll(".example-tag")].map((t) => `${t.innerText} @ ${t.closest(".climate-field, .comparison, .method-columns")?.className.split(" ")[0]}`),
  sourcesWeatherLine: [...document.querySelectorAll(".method-columns p")].map((p) => p.innerText.replace(/\s+/g, " ")).find((t) => /Outside weather/i.test(t)),
}));
await page.locator(".comparison").scrollIntoViewIfNeeded();
await page.locator(".comparison").screenshot({ path: `${OUT}/climate-e2-comparison-custom.png` });
R.edge2.mainResult = await resultState();
await page.locator("#sources").scrollIntoViewIfNeeded();
await page.locator(".method-columns").screenshot({ path: `${OUT}/climate-e2-sources-custom.png` });
// reset the climate, read columns again
await page.locator(".climate-reset").click(); await page.waitForTimeout(500);
R.edge2AfterReset = await page.evaluate(() => ({ weatherLine: document.querySelector(".comparison-weather")?.innerText.replace(/\s+/g, " "), columns: [...document.querySelectorAll(".comparison-column")].map((c) => ({ name: c.getAttribute("aria-label") || c.querySelector("h3")?.innerText, figures: [...c.querySelectorAll(".comparison-figures div")].map((d) => d.innerText.replace(/\s+/g, " ")) })) }));
fs.writeFileSync(`${OUT}/climate-e2-clipboard-preset-after-reset.txt`, await (async () => { await page.getByRole("button", { name: /copy the report/i }).first().click(); await page.waitForTimeout(300); return page.evaluate(() => navigator.clipboard.readText()); })());

// ---------- edge 3: pick another preset ----------
await page.goto(URL, { waitUntil: "load" });
await toggle().click(); await checkBtn().click(); await page.waitForTimeout(400);
await tempInput(0).fill("-5"); await tempInput(0).press("Tab"); await page.waitForTimeout(300);
R.edge3 = { tagWithCustom: await tag(), editedBefore: (await editedTags()).filter(Boolean).length };
await page.locator("#climate-select").selectOption({ label: "UK · Edinburgh (Turnhouse)" });
await page.waitForTimeout(500);
R.edge3.after = { tag: await tag(), preset: await page.locator("#climate-select").inputValue(), values: await editorValues(), edited: (await editedTags()).filter(Boolean).length, janTemp: await tempInput(0).inputValue() };
await page.locator(".conditions-row").screenshot({ path: `${OUT}/climate-e3-after-preset-switch-2x.png` });

R.consoleErrors = errors;
fs.writeFileSync(`${OUT}/climate-checks.json`, JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
