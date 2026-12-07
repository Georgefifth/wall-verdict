import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r1";
const W = Number(process.env.W || 1366), H = Number(process.env.H || 625);
const TAG = process.env.TAG || "laptop";
const p = (n) => `${OUT}/${TAG}-${n}.png`;
const R = { tag: TAG, viewport: `${W}x${H}`, steps: [], clicks: 0, fieldEdits: 0, network: [], consoleErrors: [] };
const log = (s) => { R.steps.push(s); console.log(s); };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: URL });
const page = await ctx.newPage();
page.on("console", (m) => m.type() === "error" && R.consoleErrors.push(m.text()));
page.on("pageerror", (e) => R.consoleErrors.push(String(e)));
page.on("request", (r) => R.network.push(r.url()));

const snap = async (n, full = false) => { await page.waitForTimeout(250); await page.screenshot({ path: p(n), fullPage: full }); };
const state = () => page.evaluate(() => ({
  name: document.querySelector(".wall-name")?.value,
  selects: [...document.querySelectorAll(".layer-table select")].map((s) => s.selectedOptions[0]?.textContent),
  inputs: [...document.querySelectorAll(".layer-table input")].map((i) => i.value),
  lambdaMu: [...document.querySelectorAll(".layer-table .layer-row, .layer-table tr")].map((r) => r.innerText.replace(/\s+/g, " ").slice(0, 260)),
  cond: [...document.querySelectorAll(".conditions-row input")].map((i) => i.value),
  climate: document.querySelector(".conditions-row select")?.selectedOptions[0]?.textContent,
  drawing: document.querySelector(".drawing-holder")?.innerText.replace(/\n/g, " | "),
  verdict: document.querySelector(".verdict-sentence")?.innerText,
  subline: document.querySelector(".verdict-subline")?.innerText,
  limitation: document.querySelector(".limitation")?.innerText,
  action: document.querySelector(".verdict-action")?.innerText,
  months: [...document.querySelectorAll(".verdict-band .month-strip .month-cell")].map((c) => c.getAttribute("aria-label")),
  checks: [...document.querySelectorAll(".verdict-band .check-row")].map((r) => r.innerText.replace(/\s+/g, " ").slice(0, 420)),
  cols: [...document.querySelectorAll(".comparison-column")].map((c) => ({
    name: c.getAttribute("aria-label"),
    sentence: c.querySelector(".comparison-sentence")?.innerText,
    months: [...c.querySelectorAll(".month-cell")].map((m) => m.getAttribute("aria-label").replace(/\. Open.*$/, "")),
    foot: c.querySelector(".comparison-foot, .comparison-summary")?.innerText,
    editing: c.classList.contains("editing"),
  })),
  segments: [...document.querySelectorAll(".segment")].map((b) => `${b.innerText.trim()}${b.classList.contains("active") ? "*" : ""}`),
  report: document.querySelector(".report-block pre, .report-block textarea, .report-block .report-text")?.innerText ?? document.querySelector(".report-block")?.innerText,
  reportStatus: document.querySelector(".report-status")?.innerText,
  overflowX: document.documentElement.scrollWidth > window.innerWidth,
  scrollWidth: document.documentElement.scrollWidth,
}));
const click = async (loc, label) => { await loc.click(); R.clicks++; log(`click #${R.clicks}: ${label}`); await page.waitForTimeout(200); };
const edit = async (loc, value, label) => { await loc.fill(""); await loc.fill(value); await loc.press("Tab"); R.fieldEdits++; log(`field edit #${R.fieldEdits}: ${label} -> ${value}`); await page.waitForTimeout(150); };
const thick = (i) => page.locator(".layer-table input").nth(i);
const mat = (i) => page.locator(".layer-table select").nth(i);
const rowText = async (i) => (await page.locator(".layer-table select").nth(i).locator("xpath=ancestor::*[contains(@class,'row') or self::tr][1]").innerText().catch(() => "")).replace(/\s+/g, " ");

await page.goto(URL, { waitUntil: "load" });
await snap("case-00-landing");

// ---------- Build-up B: 215 brick + 60 PIR + 12.5 plasterboard, 20 C / 55 % RH ----------
R.clicks = 0; R.fieldEdits = 0;
await edit(thick(0), "215", "layer 1 thickness");
await mat(1).selectOption({ label: "Rigid foam insulation board (PIR) — Ediltec POLIISO EXTRA" }); R.fieldEdits++; log(`field edit #${R.fieldEdits}: layer 2 material -> PIR`);
await edit(thick(1), "60", "layer 2 thickness");
await edit(page.locator(".conditions-row input").nth(1), "55", "room moisture");
let s = await state();
R.buildupB_input = s; log(`B inputs: ${JSON.stringify(s.selects)} ${JSON.stringify(s.inputs)} cond=${s.cond} drawing=${s.drawing}`);
await snap("case-01-B-entered");
await click(page.getByRole("button", { name: /check this wall/i }).first(), "Check this wall, month by month");
const t0 = Date.now();
await page.waitForFunction(() => !/Your answer will appear here/.test(document.body.innerText), null, { timeout: 3000 });
R.buildupB_solveMs = Date.now() - t0;
s = await state(); R.buildupB = s;
log(`B verdict (${R.buildupB_solveMs} ms): ${s.verdict}\n  subline: ${s.subline}\n  months: ${s.months.map((m) => m.replace(/\. Open.*$/, "")).join(" ; ")}`);
await snap("case-02-B-verdict");

// ---------- Build-up C: 215 brick + 60 wood-fibre + 12.5 lime plaster ----------
await click(page.getByRole("button", { name: /compare a second build-up/i }).first(), "Compare a second build-up");
s = await state(); log(`after compare: editor=${s.name} layers=${JSON.stringify(s.selects)} ${JSON.stringify(s.inputs)} cols=${s.cols.map((c) => c.name)}`);
// move insulation to the inside (it was created outside the brick)
await click(page.getByRole("button", { name: "Move layer 1 towards the room" }), "Move layer 1 towards the room");
s = await state(); log(`after move: layers=${JSON.stringify(s.selects)} ${JSON.stringify(s.inputs)}`);
R.caseClicksToCompare = R.clicks; R.caseEditsToCompare = R.fieldEdits;
await mat(1).selectOption({ label: "Wood-fibre insulation board, for internal walls — STEICOinternal" }); R.fieldEdits++; log(`field edit #${R.fieldEdits}: layer 2 material -> wood-fibre (STEICOinternal)`);
await edit(thick(1), "60", "layer 2 thickness");
await mat(2).selectOption({ label: "Lime plaster — Baumit Klima RK 70 N" }); R.fieldEdits++; log(`field edit #${R.fieldEdits}: layer 3 material -> lime plaster`);
await edit(thick(2), "12.5", "layer 3 thickness");
await edit(page.locator(".wall-name"), "Brick + wood-fibre + lime plaster", "build-up name");
s = await state(); R.buildupC_input = s; log(`C inputs: ${JSON.stringify(s.selects)} ${JSON.stringify(s.inputs)} drawing=${s.drawing}`);
await snap("case-03-C-entered");
await click(page.getByRole("button", { name: /check this wall/i }).first(), "Check this wall, month by month");
s = await state(); R.buildupC = s;
log(`C verdict: ${s.verdict}\n  subline: ${s.subline}\n  months: ${s.months.map((m) => m.replace(/\. Open.*$/, "")).join(" ; ")}`);
await snap("case-04-C-verdict");
await page.locator(".comparison-band").scrollIntoViewIfNeeded();
await snap("case-05-comparison-two");

// ---------- Baseline as third build-up ----------
await click(page.getByRole("button", { name: /add the un-insulated baseline/i }).first(), "Add the un-insulated baseline");
s = await state(); R.baseline = s;
log(`baseline inputs: ${JSON.stringify(s.selects)} ${JSON.stringify(s.inputs)}\n  verdict: ${s.verdict}\n  subline: ${s.subline}\n  months: ${s.months.map((m) => m.replace(/\. Open.*$/, "")).join(" ; ")}`);
R.caseClicksTotal = R.clicks; R.caseEditsTotal = R.fieldEdits;
await snap("case-06-baseline-verdict");
await page.locator(".verdict-band .check-row").nth(2).scrollIntoViewIfNeeded();
await page.locator(".verdict-band .check-row").nth(2).screenshot({ path: p("case-06b-baseline-mould-row") });
R.baselineMouldRow = await page.locator(".verdict-band .check-row").nth(2).evaluate((r) => ({ text: r.innerText.replace(/\s+/g, " "), gauges: [...r.querySelectorAll(".gauge")].map((g) => ({ cls: g.className, flag: g.querySelector(".gauge-flag")?.className, text: g.innerText.replace(/\s+/g, " ") })) }));
await page.locator(".comparison-band").scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
const colBoxes = await page.locator(".comparison-column").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; }));
R.colsThree = s.cols; log("cols: " + JSON.stringify(s.cols, null, 1));
R.columnBoxes = colBoxes; log(`columns: ${JSON.stringify(colBoxes)} overflowX=${s.overflowX} scrollWidth=${s.scrollWidth}`);
await snap("case-07-comparison-three");
await snap("case-08-full-three", true);

// ---------- Climate preset change ----------
const reqBefore = R.network.length;
const before = (await state()).verdict;
await page.locator(".conditions-row select").selectOption("edinburgh"); R.fieldEdits++;
await page.waitForTimeout(300);
s = await state(); R.climateChange = { before, after: s.verdict, subline: s.subline, months: s.months, requestsDuring: R.network.length - reqBefore, climate: s.climate };
log(`climate -> ${s.climate}: requests=${R.network.length - reqBefore}\n  before: ${before}\n  after:  ${s.verdict}`);
await snap("case-09-edinburgh");
await page.locator(".conditions-row select").selectOption("london"); R.fieldEdits++;
await page.waitForTimeout(300);

// ---------- Copy the report ----------
await click(page.getByRole("button", { name: /copy the report/i }), "Copy the report");
await page.waitForTimeout(300);
const clip = await page.evaluate(() => navigator.clipboard.readText());
fs.writeFileSync(`${OUT}/${TAG}-clipboard-report.txt`, clip);
R.clipboard = { chars: clip.length, head: clip.slice(0, 600) };
R.reportStatus = (await state()).reportStatus;
log(`clipboard ${clip.length} chars; status="${R.reportStatus}"`);
await snap("case-10-copy-confirm");

// ---------- Add a fourth layer (exterior render) ----------
await click(page.getByRole("button", { name: /add a layer/i }).first(), "Add a layer");
s = await state(); log(`after add a layer: layers=${JSON.stringify(s.selects)} ${JSON.stringify(s.inputs)}`);
await snap("case-11-add-layer");
const n = s.selects.length;
await mat(n - 1).selectOption({ label: "Cement-lime render, exterior topcoat — Baumit SEP" });
await edit(thick(n - 1), "15", "new layer thickness");
s = await state(); log(`after render: layers=${JSON.stringify(s.selects)} ${JSON.stringify(s.inputs)} drawing=${s.drawing}`);
for (let k = n; k > 1; k--) { await click(page.getByRole("button", { name: `Move layer ${k} towards the outside` }), `Move layer ${k} towards the outside`); }
await click(page.getByRole("button", { name: /check this wall/i }).first(), "Check this wall, month by month");
s = await state(); R.addLayer = { selects: s.selects, inputs: s.inputs, drawing: s.drawing, verdict: s.verdict, months: s.months };
log(`4-layer: ${JSON.stringify(s.selects)} ${JSON.stringify(s.inputs)}\n  drawing=${s.drawing}\n  verdict=${s.verdict}`);
await snap("case-12-four-layer-verdict");
await click(page.getByRole("button", { name: /copy the report/i }), "Copy the report (4 layers)");
await page.waitForTimeout(300);
const clip2 = await page.evaluate(() => navigator.clipboard.readText());
fs.writeFileSync(`${OUT}/${TAG}-clipboard-report-4layer.txt`, clip2);
R.clipboard4 = { hasRender: /Baumit SEP/i.test(clip2), lines: clip2.split("\n").filter((l) => /^\d+\. /.test(l)).map((l) => l.slice(0, 120)) };
log(`4-layer report layer lines: ${JSON.stringify(R.clipboard4)}`);

R.thirdParty = R.network.filter((u) => !u.startsWith(URL));
fs.writeFileSync(`${OUT}/${TAG}-case-results.json`, JSON.stringify(R, null, 2));
await browser.close();
