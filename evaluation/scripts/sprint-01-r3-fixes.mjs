import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const R = { wetLabel: {}, pickerFit: [], gauge: {} };
const browser = await chromium.launch();
try {
const pick = (page, i, label) => page.locator(".layer-table select").nth(i).selectOption({ label });
const cond = (page, i, v) => page.locator(".conditions-row input").nth(i).fill(String(v));
const check = async (page) => { await page.getByRole("button", { name: /check this wall/i }).first().click(); };

// ---- 1. wet label geometry (check 1 + edge case 4) ----
const measureWet = () => {
  const svg = document.querySelector(".drawing-holder svg");
  const sr = svg.getBoundingClientRect();
  const all = (sel) => [...svg.querySelectorAll(sel)];
  const texts = all("text");
  const wet = texts.find((t) => /gets wet here/i.test(t.textContent));
  const ends = texts.filter((t) => /^(Outside|Room)$/.test(t.textContent.trim()));
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; };
  const overlap = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.x, b.x); const h = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y); return w > 0 && h > 0 ? +(w * h).toFixed(2) : 0; };
  if (!wet) return { present: false, texts: texts.map((t) => t.textContent.trim()) };
  const wb = box(wet);
  const wetRect = all("rect").find((r) => (r.getAttribute("fill") || "").includes("sec-wet"));
  const wr = wetRect ? box(wetRect) : null;
  // leader: a line between the label and the wet rect, horizontally near the rect
  const lines = all("line").map(box);
  const leader = wr ? lines.filter((l) => l.x + l.w / 2 > wr.x - 14 && l.x + l.w / 2 < wr.right + 14 && l.y > wb.y - 2 && l.y < wr.bottom + 2) : [];
  const bg = all("rect").find((r) => { const b = box(r); return b.x <= wb.x + 1 && b.right >= wb.right - 1 && b.y <= wb.y && b.bottom >= wb.bottom; });
  const cs = getComputedStyle(wet);
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return +((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2); };
  const bgFill = bg ? getComputedStyle(bg).fill : getComputedStyle(svg.querySelector("rect")).fill;
  const svgBg = getComputedStyle(svg).backgroundColor;
  return {
    present: true, text: wet.textContent.trim(), wet: wb, svg: box(svg),
    ends: ends.map((e) => ({ text: e.textContent.trim(), ...box(e) })),
    overlapEnds: ends.map((e) => ({ text: e.textContent.trim(), px: overlap(wb, box(e)) })),
    leaderCount: leader.length, leader,
    leaderOverlapEnds: leader.map((l) => ends.map((e) => ({ text: e.textContent.trim(), px: overlap(l, box(e)) }))),
    otherTextOverlaps: texts.filter((t) => t !== wet && !/^(Outside|Room)$/.test(t.textContent.trim()) && overlap(wb, box(t)) > 0).map((t) => ({ text: t.textContent.trim(), px: overlap(wb, box(t)) })),
    leaderTextOverlaps: leader.map((l) => texts.filter((t) => overlap(l, box(t)) > 0).map((t) => t.textContent.trim())),
    insideSvg: wb.x >= sr.x - 0.5 && wb.right <= sr.right + 0.5 && wb.y >= sr.y - 0.5 && wb.bottom <= sr.bottom + 0.5,
    clippedBySvg: !(wb.x >= sr.x && wb.right <= sr.right && wb.y >= sr.y && wb.bottom <= sr.bottom),
    fill: cs.fill, fontSize: cs.fontSize, bgFill, svgBg, contrastOnBg: ratio(cs.fill, bgFill), contrastOnSvg: ratio(cs.fill, svgBg),
    textLength: +wet.getComputedTextLength().toFixed(1),
  };
};
const wetStates = async (page, name, viewport) => {
  await page.waitForTimeout(250);
  const a = await page.evaluate(measureWet);
  await page.screenshot({ path: `${OUT}/wet-${name}-${viewport}-250ms.png` });
  await page.waitForTimeout(1250);
  const b = await page.evaluate(measureWet);
  await page.locator(".drawing-holder").screenshot({ path: `${OUT}/wet-${name}-${viewport}-1p5s-2x.png` });
  return { at250ms: a, at1500ms: b, stable: JSON.stringify(a.wet) === JSON.stringify(b.wet) && a.overlapEnds.every((o, i) => o.px === b.overlapEnds[i].px) };
};

for (const [vw, vh] of [[1366, 625], [1440, 900], [390, 760]]) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const tag = `${vw}x${vh}`;
  // bundled example
  await page.goto(URL, { waitUntil: "load" });
  await check(page);
  R.wetLabel[`bundled-${tag}`] = await wetStates(page, "bundled", tag);
  // edge case 4 stack
  await page.goto(URL, { waitUntil: "load" });
  await page.locator(".layer-table input").nth(0).fill("15");
  await pick(page, 0, "Cement-lime render — Baumit");
  await page.locator(".layer-table input").nth(1).fill("50");
  await pick(page, 1, "Wood-fibre board — STEICOinternal");
  await page.locator(".layer-table input").nth(2).fill("12.5");
  await check(page);
  R.wetLabel[`render-${tag}`] = await wetStates(page, "render", tag);
  R.wetLabel[`render-${tag}`].verdict = await page.locator(".verdict-subline").innerText().catch(() => null);
  R.wetLabel[`render-${tag}`].gaugeFlag = await page.locator(".gauge-linear .gauge-flag").innerText().catch(() => null);
  await ctx.close();
}

// ---- 2. picker label fit, all 17 options (check 2) ----
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  const labels = await page.evaluate(() => [...document.querySelectorAll(".layer-table select")[1].options].map((o) => o.textContent));
  R.pickerLabels = labels;
  for (const label of labels) {
    await page.locator(".layer-table select").nth(1).selectOption({ label });
    R.pickerFit.push(await page.evaluate((label) => {
      const s = document.querySelectorAll(".layer-table select")[1];
      const cs = getComputedStyle(s); const c = document.createElement("canvas").getContext("2d"); c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const text = s.selectedOptions[0].textContent; const w = c.measureText(text).width;
      return { label, text, textPx: +w.toFixed(1), clientPx: s.clientWidth, arrowPx: 28, fits: w <= s.clientWidth - 28, sparePx: +(s.clientWidth - 28 - w).toFixed(1) };
    }, label));
  }
  await page.locator(".layer-table select").nth(1).selectOption({ label: "Wood-fibre board — STEICOinternal" });
  await page.locator(".layer-table").screenshot({ path: `${OUT}/picker-row2-STEICOinternal-2x.png` });
  await ctx.close();
}

// ---- 3. gauge (check 3 + edge case 5) ----
const measureGauge = () => {
  const g = document.querySelector(".gauge-linear");
  if (!g) return { linear: false, text: document.querySelector(".verdict-band .gauge")?.innerText };
  const rule = g.querySelector(".gauge-rule").getBoundingClientRect();
  const flag = g.querySelector(".gauge-flag"); const f = flag.getBoundingClientRect();
  const ends = [...g.querySelectorAll(".gauge-ends .data-value")].map((e) => e.textContent.trim());
  const nums = ends.map((t) => parseFloat(t.replace(/[^0-9.]/g, "")));
  const pc = (x) => +((x - rule.x) / rule.width * 100).toFixed(2);
  return { linear: true, ends, lower: nums[0], upper: nums[1], flag: flag.textContent.trim(), pillCentrePct: pc(f.x + f.width / 2), pillLeftPct: pc(f.x), rule: { x: rule.x, w: rule.width }, status: g.closest(".check-row").querySelector(".passfail")?.innerText.trim(), caption: g.querySelector(".gauge-caption")?.innerText.replace(/\s+/g, " ") };
};
const runGauge = async (name, setup) => {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await setup(page);
  await check(page); await page.waitForTimeout(300);
  const m = await page.evaluate(measureGauge);
  const total = parseFloat((m.flag || "").replace(/[^0-9.]/g, ""));
  m.total = total;
  if (m.linear) { m.expectedPct = +((total - m.lower) / (m.upper - m.lower) * 100).toFixed(2); m.deltaPct = +(m.pillCentrePct - m.expectedPct).toFixed(2); }
  R.gauge[name] = m;
  await page.locator(".gauge-linear").screenshot({ path: `${OUT}/gauge-${name}.png` });
  await ctx.close();
};
await runGauge("A-763", async (p) => { await p.locator(".layer-table input").nth(0).fill("215"); await pick(p, 1, "Wood-fibre board — STEICOinternal"); await p.locator(".layer-table input").nth(1).fill("60"); await pick(p, 2, "Lime plaster — Baumit"); await cond(p, 1, "55"); });
await runGauge("B-3334", async (p) => { await pick(p, 2, "Lime plaster — Baumit"); await cond(p, 1, "70"); });
await runGauge("C-5901", async (p) => { await cond(p, 1, "80"); });
await runGauge("D-622-render", async (p) => { await p.locator(".layer-table input").nth(0).fill("15"); await pick(p, 0, "Cement-lime render — Baumit"); await p.locator(".layer-table input").nth(1).fill("50"); await pick(p, 1, "Wood-fibre board — STEICOinternal"); await p.locator(".layer-table input").nth(2).fill("12.5"); });
await runGauge("E-rh85-over-max", async (p) => { await cond(p, 1, "85"); });
await runGauge("F-rh88-over-max", async (p) => { await cond(p, 1, "88"); });
await runGauge("G-small-7", async (p) => { await p.locator(".layer-table input").nth(0).fill("215"); await pick(p, 1, "Blown cellulose — Warmcel"); await pick(p, 2, "OSB sheathing — EGGER"); await cond(p, 1, "60"); });
await runGauge("H-pass-0", async (p) => { await cond(p, 1, "50"); });

fs.writeFileSync(`${OUT}/fix-checks.json`, JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
