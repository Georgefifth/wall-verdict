import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const R = {};
const log = (k, v) => { R[k] = v; console.log(`== ${k}: ` + (typeof v === "string" ? v : JSON.stringify(v))); };
const browser = await chromium.launch();

// ---------- E6 keyboard only ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.keyboard.press("Tab");
  const seq = [];
  for (let i = 0; i < 26; i++) {
    const d = await page.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null;
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return { tag: e.tagName, name: (e.getAttribute("aria-label") || e.innerText || e.value || "").replace(/\s+/g, " ").trim().slice(0, 60), x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, shadow: cs.boxShadow.slice(0, 60), fw: e.matches(":focus-visible") };
    });
    seq.push(d ?? { tag: "BODY", name: "(no element)", x: 0, y: 0, w: 0, outline: "", fw: false });
    if (i === 0) await page.screenshot({ path: `${OUT}/edge-09-first-tab-focus.png` });
    await page.keyboard.press("Tab");
  }
  // visual order check: sort by y then x and compare
  const sorted = [...seq].sort((a, b) => a.y - b.y || a.x - b.x);
  const orderOk = seq.every((d, i) => sorted[i] === d);
  log("E6 tab order", { orderOk, seq: seq.map((d) => `${d.tag}@${d.x},${d.y} "${d.name}" outline=${d.outline} fw=${d.fw}`) });
  // focus a control and screenshot the ring
  await page.locator(".pill-primary").first().focus();
  await page.screenshot({ path: `${OUT}/edge-10-focus-ring-primary.png`, clip: { x: 100, y: 540, width: 450, height: 70 } });
  // month cells by keyboard
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.waitForTimeout(300);
  const cells = page.locator(".verdict-band .month-strip .month-cell");
  const n = await cells.count();
  const names = [];
  for (let i = 0; i < n; i++) names.push(await cells.nth(i).getAttribute("aria-label"));
  log("E6 month cell names", { count: n, names });
  await cells.nth(2).focus();
  await page.screenshot({ path: `${OUT}/edge-11-month-cell-focus.png` });
  const ring = await cells.nth(2).evaluate((e) => { const cs = getComputedStyle(e); return `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`; });
  log("E6 month cell ring", ring);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  const dlg = await page.evaluate(() => { const d = document.querySelector("[role=dialog]"); return d ? { text: d.innerText.replace(/\s+/g, " ").slice(0, 700), label: d.getAttribute("aria-label"), active: document.activeElement?.innerText?.slice(0, 40) } : null; });
  log("E6 month detail dialog", dlg);
  await page.screenshot({ path: `${OUT}/edge-12-month-detail.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  log("E6 after Escape", await page.evaluate(() => ({ dialogOpen: !!document.querySelector("[role=dialog]"), focused: document.activeElement?.getAttribute("aria-label")?.slice(0, 50) || document.activeElement?.tagName })));
  await ctx.close();
}

// ---------- E3 every picker option shows lambda, mu and a source link ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  const sel = page.locator(".layer-table select").first();
  const n = await sel.locator("option").count();
  const rows = [];
  for (let i = 0; i < n; i++) {
    await sel.selectOption({ index: i });
    await page.waitForTimeout(80);
    const r = await page.evaluate(() => {
      const row = document.querySelector(".layer-table select").closest("tr, [class*=row]");
      const t = row.innerText.replace(/\s+/g, " ");
      const a = row.querySelector("a");
      return { text: t.slice(0, 240), href: a?.getAttribute("href")?.slice(0, 90), title: a?.getAttribute("title")?.slice(0, 100) };
    });
    rows.push(r);
  }
  log("E3 picker rows", rows);
  // the same brick in two build-ups shows the same numbers and source
  await sel.selectOption({ index: 0 });
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.getByRole("button", { name: /compare a second build-up/i }).first().click();
  await page.waitForTimeout(300);
  const seg = page.locator(".segment");
  await page.getByRole("button", { name: /edit this build-up/i }).nth(0).click(); await page.waitForTimeout(150);
  const a = await page.evaluate(() => { const row = [...document.querySelectorAll(".layer-table select")].find((s) => /Solid brick/.test(s.value + s.selectedOptions[0].textContent)).closest("tr, [class*=row]"); return row.innerText.replace(/\s+/g, " ") + " || " + row.querySelector("a")?.href; });
  await page.getByRole("button", { name: /edit this build-up/i }).nth(1).click(); await page.waitForTimeout(150);
  const b = await page.evaluate(() => { const row = [...document.querySelectorAll(".layer-table select")].find((s) => /Solid brick/.test(s.selectedOptions[0].textContent)).closest("tr, [class*=row]"); return row.innerText.replace(/\s+/g, " ") + " || " + row.querySelector("a")?.href; });
  log("E14 same material two build-ups", { a, b, same: a === b });
  await ctx.close();
}

// ---------- zoom 200 % (CSS viewport 683x312) and 360 px ----------
for (const [w, h, tag] of [[683, 313, "zoom200"], [360, 740, "w360"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  const l = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth, primaryY: Math.round(document.querySelector(".pill-primary").getBoundingClientRect().y) }));
  await page.getByRole("button", { name: /check this wall/i }).first().click();
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth, verdictTop: Math.round(document.querySelector(".verdict-panel").getBoundingClientRect().y), limitationVisible: (() => { const b = document.querySelector(".limitation").getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; })(), stripBottom: Math.round(document.querySelector(".month-strip").getBoundingClientRect().bottom), ih: innerHeight }));
  await page.screenshot({ path: `${OUT}/edge-13-${tag}.png` });
  log(`${tag}`, { landing: l, result: r });
  await ctx.close();
}

// ---------- slow network: delay the JS bundle 5 s ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.route("**/assets/*.js", async (route) => { await new Promise((r) => setTimeout(r, 5000)); await route.continue(); });
  const t0 = Date.now();
  await page.goto(URL, { waitUntil: "commit" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/edge-14-slow-network-1.5s.png` });
  const txt = await page.evaluate(() => document.body.innerText.trim().slice(0, 200));
  await page.waitForSelector("h1", { timeout: 15000 });
  log("slow network", { textAt1_5s: txt, h1AfterMs: Date.now() - t0 });
  await ctx.close();
}
fs.writeFileSync(`${OUT}/edge-results-2.json`, JSON.stringify(R, null, 2));
await browser.close();
